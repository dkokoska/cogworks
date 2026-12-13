"""FastAPI router and lifecycle hooks for the Inkwell Writing Lab Knowledge Factory."""

from __future__ import annotations

import json
import logging
import uuid
from typing import Any, Optional

from fastapi import APIRouter, Body, Depends, File, HTTPException, Query, UploadFile
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.inkwell.data import (
    DEFAULT_INKWELL_RUBRICS,
    INKWELL_GUIDED_LABS,
    INKWELL_SRS_CARDS,
    get_full_inkwell_curriculum,
)
from app.factories.inkwell.models import InkwellAssignment, InkwellRubric, InkwellSubmission
from app.factories.inkwell.service import (
    _normalize_criteria,
    _slugify,
    extract_essay_from_upload,
    extract_essay_from_uploads,
    extract_rubric_from_upload,
    generate_lesson_plan,
    get_class_insights,
    grade_essay,
    import_from_credenza,
    override_submission_scores,
    probe_credenza_inkwell,
    run_ai_usage_check,
    run_dual_judge_calibration,
    serialize_rubric,
    serialize_submission,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/factories/inkwell", tags=["inkwell"])

MAX_UPLOAD_BYTES = 15 * 1024 * 1024
MAX_MULTI_UPLOAD_FILES = 12
MAX_MULTI_TOTAL_BYTES = 60 * 1024 * 1024


class RubricCreateRequest(BaseModel):
    name: str
    rubric_type: str = "Custom"
    scoring_mode: str = "points"
    grade_level: str = "Middle School (6-8)"
    description: str = ""
    criteria: list[dict[str, Any]] = Field(default_factory=list)


class AssignmentCreateRequest(BaseModel):
    name: str
    rubric_id: str = "expository"
    grade_level: str = "Middle School (6-8)"
    class_period: str = ""
    due_date: str = ""
    prompt_text: str = ""
    is_archived: Optional[bool] = None


class GradeEssayRequest(BaseModel):
    title: str = "Untitled Essay"
    student_name: str = ""
    class_period: str = ""
    canvas_student_id: str = ""
    parent_submission_id: Optional[int] = None
    assignment_id: Optional[int] = None
    assignment_name: str = ""
    grade_level: str = "Middle School (6-8)"
    rubric_id: str = "expository"
    prompt_text: str = ""
    essay_text: str
    force_local: bool = False


class AiCheckRequest(BaseModel):
    essay_text: str
    grade_level: str = "Middle School (6-8)"
    submission_id: Optional[int] = None


class ScoreOverrideRequest(BaseModel):
    criteria_scores: list[dict[str, Any]]


class SubmissionMetaRequest(BaseModel):
    teacher_notes: Optional[str] = None
    is_reviewed: Optional[bool] = None
    title: Optional[str] = None
    student_name: Optional[str] = None
    class_period: Optional[str] = None


class LessonPlanRequest(BaseModel):
    scope: str = "class"
    assignment_id: Optional[int] = None
    class_period: Optional[str] = None
    student_name: Optional[str] = None
    focus_criterion: str = ""
    grade_level: str = "Middle School (6-8)"


def seed_inkwell_data(db: Session, force: bool = False) -> None:
    """Seed built-in rubrics and 20 Writing & Rhetoric SM-2 cards idempotently."""
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "inkwell"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "inkwell"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "inkwell"))
        db.execute(delete(InkwellSubmission))
        db.execute(delete(InkwellAssignment))
        db.execute(delete(InkwellRubric).where(InkwellRubric.is_builtin.is_(False)))
        db.commit()

    existing_rubric_ids = {r for r in db.scalars(select(InkwellRubric.id)).all()}
    for rub in DEFAULT_INKWELL_RUBRICS:
        if rub["id"] not in existing_rubric_ids:
            db.add(
                InkwellRubric(
                    id=rub["id"],
                    name=rub["name"],
                    rubric_type=rub["rubric_type"],
                    scoring_mode=rub["scoring_mode"],
                    total_points=rub["total_points"],
                    grade_level=rub["grade_level"],
                    description=rub["description"],
                    criteria_json=json.dumps(rub["criteria"]),
                    is_builtin=True,
                )
            )

    existing_cards = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "inkwell")).all()
    }
    for item in INKWELL_SRS_CARDS:
        if item["id"] not in existing_cards:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="inkwell",
                    unit_id=item["unit_id"],
                    topic=item["topic"],
                    difficulty=item["difficulty"],
                    card_type=item["card_type"],
                    front=item["front"],
                    back=item["back"],
                    hint=item["hint"],
                    formula_or_smiles=item["formula_or_smiles"],
                )
            )
    db.commit()


def reset_inkwell_progress(db: Session) -> None:
    seed_inkwell_data(db, force=True)


def get_inkwell_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="inkwell")
    rubric_count = len(db.scalars(select(InkwellRubric.id)).all())
    assignment_count = len(db.scalars(select(InkwellAssignment.id)).all())
    sub_risks = db.scalars(select(InkwellSubmission.ai_risk_level)).all()
    sub_count = len(sub_risks)
    ai_flagged = sum(1 for r in sub_risks if r in ("High", "Elevated"))
    total_steps = sum(len(l["steps"]) for l in INKWELL_GUIDED_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "inkwell")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    return {
        "units": 4,
        "assignments": assignment_count,
        "rubrics": rubric_count,
        "submissions": sub_count,
        "ai_flagged": ai_flagged,
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
    }


def export_inkwell_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "inkwell").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "inkwell").order_by(LabProgress.step_id)).all()
    rubrics = [serialize_rubric(r) for r in db.scalars(select(InkwellRubric).order_by(InkwellRubric.id)).all()]
    assignments = [
        {
            "name": a.name,
            "rubric_id": a.rubric_id,
            "grade_level": a.grade_level,
            "class_period": a.class_period,
            "due_date": a.due_date,
            "prompt_text": a.prompt_text,
            "is_archived": a.is_archived,
        }
        for a in db.scalars(select(InkwellAssignment).order_by(InkwellAssignment.id)).all()
    ]
    submissions = [serialize_submission(s) for s in db.scalars(select(InkwellSubmission).order_by(InkwellSubmission.id)).all()]
    return {
        "srs_cards": [
            {
                "id": c.id,
                "unit_id": c.unit_id,
                "topic": c.topic,
                "front": c.front,
                "back": c.back,
                "ease_factor": c.ease_factor,
                "interval_days": c.interval_days,
                "repetitions": c.repetitions,
                "lapses": c.lapses,
                "state": c.state,
                "due_at": c.due_at.isoformat() if c.due_at else None,
            }
            for c in cards
        ],
        "lab_progress": [{"step_id": lp.step_id, "lab_id": lp.lab_id, "completed": lp.completed} for lp in labs],
        "rubrics": rubrics,
        "assignments": assignments,
        "submissions": submissions,
    }


def import_inkwell_snapshot(db: Session, payload: dict[str, Any]) -> None:
    from datetime import datetime

    seed_inkwell_data(db, force=True)
    for item in payload.get("srs_cards", []):
        card = db.get(SrsCard, item.get("id"))
        if card:
            card.ease_factor = float(item.get("ease_factor", 2.5))
            card.interval_days = int(item.get("interval_days", 0))
            card.repetitions = int(item.get("repetitions", 0))
            card.lapses = int(item.get("lapses", 0))
            card.state = str(item.get("state", "new"))
            if item.get("due_at"):
                card.due_at = datetime.fromisoformat(str(item["due_at"]))
    for lp in payload.get("lab_progress", []):
        if lp.get("step_id"):
            db.merge(
                LabProgress(
                    step_id=str(lp["step_id"]),
                    factory_id="inkwell",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for r in payload.get("rubrics", []):
        if r.get("id") and not db.get(InkwellRubric, r["id"]):
            db.add(
                InkwellRubric(
                    id=str(r["id"]),
                    name=str(r["name"]),
                    rubric_type=str(r.get("rubric_type", "Custom")),
                    scoring_mode=str(r.get("scoring_mode", "points")),
                    total_points=float(r.get("total_points", 100.0)),
                    grade_level=str(r.get("grade_level", "Middle School (6-8)")),
                    description=str(r.get("description", "")),
                    criteria_json=json.dumps(r.get("criteria", [])),
                    is_builtin=bool(r.get("is_builtin", False)),
                )
            )
    db.commit()


def _serialize_assignment(db: Session, a: InkwellAssignment) -> dict[str, Any]:
    rub = db.get(InkwellRubric, a.rubric_id)
    subs = db.scalars(select(InkwellSubmission).where(InkwellSubmission.assignment_id == a.id)).all()
    cnt = len(subs)
    scores = [float(s.overall_score) for s in subs]
    earned = [float(s.earned_points or 0.0) for s in subs]
    dist = {"a": 0, "b": 0, "c": 0, "df": 0}
    ai_flagged = 0
    period_buckets: dict[str, list[float]] = {}
    crit_pcts: dict[str, list[float]] = {}

    for s in subs:
        if s.ai_risk_level in {"Elevated", "High"}:
            ai_flagged += 1
        sc = float(s.overall_score)
        if sc >= 90:
            dist["a"] += 1
        elif sc >= 80:
            dist["b"] += 1
        elif sc >= 70:
            dist["c"] += 1
        else:
            dist["df"] += 1
        per = (s.class_period or "").strip()
        if per:
            period_buckets.setdefault(per, []).append(sc)
        for cs in json.loads(s.criteria_scores_json or "[]"):
            if isinstance(cs, dict) and cs.get("name"):
                mp = max(1.0, float(cs.get("max_points") or 100.0))
                crit_pcts.setdefault(str(cs["name"]), []).append((float(cs.get("score") or 0.0) / mp) * 100.0)

    weakest_name = ""
    weakest_pct = None
    if crit_pcts:
        weak_item = min(((k, sum(v) / len(v)) for k, v in crit_pcts.items()), key=lambda x: x[1])
        weakest_name = weak_item[0]
        weakest_pct = round(weak_item[1], 1)

    return {
        "id": a.id,
        "name": a.name,
        "rubric_id": a.rubric_id,
        "rubric_name": rub.name if rub else a.rubric_id,
        "rubric_type": rub.rubric_type if rub else "",
        "rubric_scoring_mode": rub.scoring_mode if rub else "points",
        "rubric_total_points": rub.total_points if rub else 100.0,
        "grade_level": a.grade_level,
        "class_period": a.class_period,
        "due_date": a.due_date,
        "prompt_text": a.prompt_text,
        "is_archived": bool(a.is_archived),
        "submission_count": cnt,
        "avg_score": round(sum(scores) / cnt, 1) if cnt else None,
        "avg_earned_points": round(sum(earned) / cnt, 1) if cnt else None,
        "min_score": round(min(scores), 1) if cnt else None,
        "max_score": round(max(scores), 1) if cnt else None,
        "ai_flagged_count": ai_flagged,
        "weakest_criterion": weakest_name,
        "weakest_criterion_pct": weakest_pct,
        "grade_distribution": dist,
        "period_breakdown": [
            {"period": p, "count": len(vals), "avg_score": round(sum(vals) / len(vals), 1)}
            for p, vals in sorted(period_buckets.items())
        ],
        "created_at": a.created_at.isoformat() if a.created_at else "",
    }


@router.get("/curriculum")
def get_curriculum():
    return get_full_inkwell_curriculum()


@router.get("/rubrics")
def list_rubrics(db: Session = Depends(get_db)):
    rows = db.scalars(select(InkwellRubric).order_by(InkwellRubric.is_builtin.desc(), InkwellRubric.name.asc())).all()
    return [serialize_rubric(r) for r in rows]


@router.post("/rubrics")
def create_rubric(payload: RubricCreateRequest, db: Session = Depends(get_db)):
    try:
        cleaned, total_pts = _normalize_criteria(payload.criteria, payload.scoring_mode)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    rid = f"{_slugify(payload.name)}_{uuid.uuid4().hex[:5]}"
    rub = InkwellRubric(
        id=rid,
        name=payload.name.strip(),
        rubric_type=payload.rubric_type,
        scoring_mode="percentage" if payload.scoring_mode == "percentage" else "points",
        total_points=total_pts,
        grade_level=payload.grade_level,
        description=payload.description.strip(),
        criteria_json=json.dumps(cleaned),
        is_builtin=False,
    )
    db.add(rub)
    db.commit()
    db.refresh(rub)
    return serialize_rubric(rub)


@router.put("/rubrics/{rubric_id}")
def update_rubric(rubric_id: str, payload: RubricCreateRequest, db: Session = Depends(get_db)):
    rub = db.get(InkwellRubric, rubric_id)
    if not rub:
        raise HTTPException(status_code=404, detail="Rubric not found")
    try:
        cleaned, total_pts = _normalize_criteria(payload.criteria, payload.scoring_mode)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    rub.name = payload.name.strip() or rub.name
    rub.rubric_type = payload.rubric_type
    rub.scoring_mode = "percentage" if payload.scoring_mode == "percentage" else "points"
    rub.total_points = total_pts
    rub.grade_level = payload.grade_level
    rub.description = payload.description.strip()
    rub.criteria_json = json.dumps(cleaned)
    db.commit()
    db.refresh(rub)
    return serialize_rubric(rub)


@router.post("/rubrics/extract")
async def extract_rubric(file: UploadFile = File(...), db: Session = Depends(get_db)):
    content = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Uploaded file exceeds 15 MB limit.")
    try:
        return await run_in_threadpool(extract_rubric_from_upload, db, file.filename or "rubric.txt", content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        logger.exception("Inkwell rubric extraction failed")
        raise HTTPException(status_code=400, detail=str(exc))


@router.delete("/rubrics/{rubric_id}")
def delete_rubric(rubric_id: str, db: Session = Depends(get_db)):
    rub = db.get(InkwellRubric, rubric_id)
    if not rub:
        raise HTTPException(status_code=404, detail="Rubric not found")
    if rub.is_builtin:
        raise HTTPException(status_code=400, detail="Built-in rubrics cannot be deleted")
    db.delete(rub)
    db.commit()
    return {"status": "deleted"}


@router.get("/assignments")
def list_assignments(db: Session = Depends(get_db)):
    rows = db.scalars(select(InkwellAssignment).order_by(InkwellAssignment.id.desc())).all()
    return [_serialize_assignment(db, a) for a in rows]


@router.post("/assignments")
def create_assignment(payload: AssignmentCreateRequest, db: Session = Depends(get_db)):
    if not db.get(InkwellRubric, payload.rubric_id):
        raise HTTPException(status_code=400, detail=f"Unknown rubric '{payload.rubric_id}'")
    asgn = InkwellAssignment(
        name=payload.name.strip(),
        rubric_id=payload.rubric_id,
        grade_level=payload.grade_level,
        class_period=payload.class_period,
        due_date=payload.due_date,
        prompt_text=payload.prompt_text.strip(),
        is_archived=bool(payload.is_archived),
    )
    db.add(asgn)
    db.commit()
    db.refresh(asgn)
    return _serialize_assignment(db, asgn)


@router.put("/assignments/{assignment_id}")
def update_assignment(assignment_id: int, payload: AssignmentCreateRequest, db: Session = Depends(get_db)):
    asgn = db.get(InkwellAssignment, assignment_id)
    if not asgn:
        raise HTTPException(status_code=404, detail="Assignment not found")
    asgn.name = payload.name.strip() or asgn.name
    if db.get(InkwellRubric, payload.rubric_id):
        asgn.rubric_id = payload.rubric_id
    asgn.grade_level = payload.grade_level
    asgn.class_period = payload.class_period
    asgn.due_date = payload.due_date
    asgn.prompt_text = payload.prompt_text.strip()
    if payload.is_archived is not None:
        asgn.is_archived = payload.is_archived
    db.commit()
    db.refresh(asgn)
    return _serialize_assignment(db, asgn)


@router.put("/assignments/{assignment_id}/archive")
def archive_assignment(assignment_id: int, payload: dict[str, Any] = Body(default_factory=dict), db: Session = Depends(get_db)):
    asgn = db.get(InkwellAssignment, assignment_id)
    if not asgn:
        raise HTTPException(status_code=404, detail="Assignment not found")
    asgn.is_archived = bool(payload.get("archived", True))
    db.commit()
    db.refresh(asgn)
    return _serialize_assignment(db, asgn)


@router.delete("/assignments/{assignment_id}")
def delete_assignment(assignment_id: int, db: Session = Depends(get_db)):
    asgn = db.get(InkwellAssignment, assignment_id)
    if not asgn:
        raise HTTPException(status_code=404, detail="Assignment not found")
    db.delete(asgn)
    db.commit()
    return {"status": "deleted"}


@router.post("/extract-file")
async def extract_uploaded_essay(file: UploadFile = File(...), db: Session = Depends(get_db)):
    content = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Uploaded file exceeds 15 MB limit.")
    try:
        return await run_in_threadpool(extract_essay_from_upload, db, file.filename or "essay.txt", content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        logger.exception("Inkwell file extraction failed")
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/extract-files")
async def extract_uploaded_essay_pages(files: list[UploadFile] = File(...), db: Session = Depends(get_db)):
    if not files:
        raise HTTPException(status_code=400, detail="Please upload at least one file.")
    if len(files) > MAX_MULTI_UPLOAD_FILES:
        raise HTTPException(status_code=400, detail=f"Maximum {MAX_MULTI_UPLOAD_FILES} files allowed per essay upload.")

    items: list[tuple[str, bytes]] = []
    total_bytes = 0
    for f in files:
        content = await f.read(MAX_UPLOAD_BYTES + 1)
        if len(content) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail=f"File '{f.filename or 'page'}' exceeds 15 MB limit.")
        total_bytes += len(content)
        if total_bytes > MAX_MULTI_TOTAL_BYTES:
            raise HTTPException(status_code=413, detail="Combined upload exceeds 60 MB limit.")
        items.append((f.filename or f"page-{len(items) + 1}", content))

    try:
        return await run_in_threadpool(extract_essay_from_uploads, db, items)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        logger.exception("Inkwell file extraction failed")
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/ai-check")
def check_ai_usage_odds(payload: AiCheckRequest, db: Session = Depends(get_db)):
    try:
        return run_ai_usage_check(db, payload.essay_text, payload.grade_level, payload.submission_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/grade")
def run_essay_grade(payload: GradeEssayRequest, db: Session = Depends(get_db)):
    try:
        sub = grade_essay(db, payload.model_dump())
        return serialize_submission(sub, include_text=True)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/submissions")
def list_submissions(
    assignment_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = select(InkwellSubmission).order_by(InkwellSubmission.created_at.desc(), InkwellSubmission.id.desc())
    if assignment_id is not None:
        stmt = stmt.where(InkwellSubmission.assignment_id == assignment_id)
    rows = db.scalars(stmt).all()
    return [serialize_submission(s, include_text=False) for s in rows]


@router.get("/submissions/{submission_id}")
def get_submission_detail(submission_id: int, db: Session = Depends(get_db)):
    sub = db.get(InkwellSubmission, submission_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")
    return serialize_submission(sub, include_text=True)


@router.put("/submissions/{submission_id}/scores")
def override_scores(submission_id: int, payload: ScoreOverrideRequest, db: Session = Depends(get_db)):
    try:
        sub = override_submission_scores(db, submission_id, payload.criteria_scores)
        return serialize_submission(sub, include_text=True)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.put("/submissions/{submission_id}/meta")
def update_meta(submission_id: int, payload: SubmissionMetaRequest, db: Session = Depends(get_db)):
    sub = db.get(InkwellSubmission, submission_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")
    if payload.teacher_notes is not None:
        sub.teacher_notes = payload.teacher_notes
    if payload.is_reviewed is not None:
        sub.is_reviewed = payload.is_reviewed
    if payload.title is not None:
        sub.title = payload.title.strip() or sub.title
    if payload.student_name is not None:
        sub.student_name = payload.student_name.strip()
    if payload.class_period is not None:
        sub.class_period = payload.class_period.strip()
    db.commit()
    db.refresh(sub)
    return serialize_submission(sub, include_text=True)


@router.post("/submissions/{submission_id}/dual-judge")
def dual_judge(submission_id: int, db: Session = Depends(get_db)):
    try:
        sub = run_dual_judge_calibration(db, submission_id)
        return serialize_submission(sub, include_text=True)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.delete("/submissions/{submission_id}")
def delete_submission(submission_id: int, db: Session = Depends(get_db)):
    sub = db.get(InkwellSubmission, submission_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")
    db.delete(sub)
    db.commit()
    return {"status": "deleted"}


@router.get("/insights")
def read_insights(
    scope: str = Query(default="class"),
    assignment_id: Optional[int] = Query(default=None),
    class_period: Optional[str] = Query(default=None),
    student_name: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    return get_class_insights(db, scope=scope, assignment_id=assignment_id, class_period=class_period, student_name=student_name)


@router.post("/lesson-plan")
def create_lesson_plan(payload: LessonPlanRequest, db: Session = Depends(get_db)):
    return generate_lesson_plan(
        db,
        scope=payload.scope,
        assignment_id=payload.assignment_id,
        class_period=payload.class_period,
        student_name=payload.student_name,
        focus_criterion=payload.focus_criterion,
        grade_level=payload.grade_level,
    )


@router.get("/credenza-status")
def read_credenza_status():
    return probe_credenza_inkwell()


@router.post("/import-credenza")
def trigger_credenza_import(db: Session = Depends(get_db)):
    try:
        return import_from_credenza(db)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
