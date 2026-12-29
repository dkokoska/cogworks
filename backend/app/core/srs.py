"""SM-2 Spaced Repetition scheduling engine and mastery metrics."""

from __future__ import annotations

import csv
import html
import io
import json
import math
import re
import sqlite3
import tempfile
import time
import uuid
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Optional, Sequence

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.models import AppSetting, SrsCard, SrsReview

# Standard FSRS-5 19 default weights (open-spaced-repetition)
FSRS5_W: tuple[float, ...] = (
    0.40255, 1.18385, 3.173, 15.69105, 7.1949,
    0.5345, 1.4604, 0.0046, 1.54575, 0.1192,
    1.01925, 1.9395, 0.11, 0.29605, 2.2698,
    0.2315, 2.9898, 0.51655, 0.6621,
)
_FSRS_DECAY = -0.5
_FSRS_FACTOR = 19.0 / 81.0

DEFAULT_SRS_SCHEDULER = "fsrs"
DEFAULT_SRS_RETENTION = 0.90
VALID_SRS_SCHEDULERS = ("fsrs", "sm2")


def _ensure_utc(dt: Optional[datetime]) -> datetime:
    if dt is None:
        return datetime.now(timezone.utc)
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def compute_sm2_next(
    ease_factor: float,
    interval_days: int,
    repetitions: int,
    lapses: int,
    rating: int,
    now: Optional[datetime] = None,
) -> dict[str, Any]:
    """Compute next SM-2 scheduling state for ratings 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)."""
    if rating not in (1, 2, 3, 4):
        raise ValueError("Rating must be 1 (Again), 2 (Hard), 3 (Good), or 4 (Easy).")

    now_utc = _ensure_utc(now)
    ef = max(1.3, float(ease_factor or 2.5))
    prev_interval = max(0, int(interval_days or 0))
    reps = max(0, int(repetitions or 0))
    lapse_count = max(0, int(lapses or 0))

    if rating == 1:
        # Lapse / Again: reset repetitions, show again in 10 minutes
        new_reps = 0
        new_interval = 0
        new_ef = max(1.3, round(ef - 0.20, 2))
        new_lapses = lapse_count + 1
        due_at = now_utc + timedelta(minutes=10)
        state = "learning"
        label = "10m"
    elif rating == 2:
        # Hard: slight ease drop, conservative interval growth
        new_ef = max(1.3, round(ef - 0.14, 2))
        new_lapses = lapse_count
        if reps == 0:
            new_reps = 1
            new_interval = 1
        elif reps == 1:
            new_reps = 2
            new_interval = 3
        else:
            new_reps = reps + 1
            new_interval = max(prev_interval + 1, int(round(prev_interval * 1.2)))
        due_at = now_utc + timedelta(days=new_interval)
        state = "review"
        label = f"{new_interval}d"
    elif rating == 3:
        # Good: classic SM-2 schedule (1d -> 6d -> interval * EF)
        new_ef = max(1.3, round(ef, 2))
        new_lapses = lapse_count
        if reps == 0:
            new_reps = 1
            new_interval = 1
        elif reps == 1:
            new_reps = 2
            new_interval = 6
        else:
            new_reps = reps + 1
            new_interval = max(prev_interval + 1, int(round(prev_interval * new_ef)))
        due_at = now_utc + timedelta(days=new_interval)
        state = "mastered" if new_interval >= 21 else "review"
        label = f"{new_interval}d"
    else:
        # Easy: boost ease and give wider early interval
        new_ef = min(3.2, round(ef + 0.15, 2))
        new_lapses = lapse_count
        if reps == 0:
            new_reps = 1
            new_interval = 4
        elif reps == 1:
            new_reps = 2
            new_interval = 10
        else:
            new_reps = reps + 1
            new_interval = max(prev_interval + 2, int(round(prev_interval * new_ef * 1.3)))
        due_at = now_utc + timedelta(days=new_interval)
        state = "mastered" if new_interval >= 14 else "review"
        label = f"{new_interval}d"

    return {
        "ease_factor": new_ef,
        "interval_days": new_interval,
        "repetitions": new_reps,
        "lapses": new_lapses,
        "state": state,
        "due_at": due_at,
        "label": label,
    }


def _clamp(val: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, val))


def _fsrs_initial_stability(rating: int) -> float:
    return max(0.1, float(FSRS5_W[rating - 1]))


def _fsrs_initial_difficulty(rating: int) -> float:
    d0 = FSRS5_W[4] - math.exp(FSRS5_W[5] * (rating - 1)) + 1.0
    return _clamp(d0, 1.0, 10.0)


def _fsrs_retrievability(elapsed_days: float, stability: float) -> float:
    if stability <= 0.0:
        return 0.0
    return math.pow(1.0 + _FSRS_FACTOR * (max(0.0, elapsed_days) / stability), _FSRS_DECAY)


def _fsrs_next_interval(stability: float, desired_retention: float) -> int:
    r = _clamp(desired_retention, 0.80, 0.97)
    raw = (stability / _FSRS_FACTOR) * (math.pow(r, 1.0 / _FSRS_DECAY) - 1.0)
    return int(max(1, min(36500, round(raw))))


def _fsrs_next_difficulty(d: float, rating: int) -> float:
    delta = -FSRS5_W[6] * (rating - 3)
    d_prime = d + delta * ((10.0 - d) / 9.0)
    d0_easy = _fsrs_initial_difficulty(4)
    reverted = FSRS5_W[7] * d0_easy + (1.0 - FSRS5_W[7]) * d_prime
    return _clamp(reverted, 1.0, 10.0)


def _fsrs_recall_stability(d: float, s: float, r: float, rating: int) -> float:
    hard_penalty = FSRS5_W[15] if rating == 2 else 1.0
    easy_bonus = FSRS5_W[16] if rating == 4 else 1.0
    gain = (
        math.exp(FSRS5_W[8])
        * (11.0 - d)
        * math.pow(max(0.1, s), -FSRS5_W[9])
        * (math.exp(FSRS5_W[10] * (1.0 - r)) - 1.0)
        * hard_penalty
        * easy_bonus
    )
    return max(0.1, s * (1.0 + gain))


def _fsrs_forget_stability(d: float, s: float, r: float) -> float:
    next_s = (
        FSRS5_W[11]
        * math.pow(d, -FSRS5_W[12])
        * (math.pow(max(0.1, s) + 1.0, FSRS5_W[13]) - 1.0)
        * math.exp(FSRS5_W[14] * (1.0 - r))
    )
    return max(0.1, min(s, next_s))


def compute_fsrs_next(
    stability: float,
    difficulty: float,
    elapsed_days: float,
    repetitions: int,
    lapses: int,
    rating: int,
    desired_retention: float = DEFAULT_SRS_RETENTION,
    now: Optional[datetime] = None,
) -> dict[str, Any]:
    """Compute next FSRS-5 DSR scheduling state for ratings 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)."""
    if rating not in (1, 2, 3, 4):
        raise ValueError("Rating must be 1 (Again), 2 (Hard), 3 (Good), or 4 (Easy).")

    now_utc = _ensure_utc(now)
    r_target = _clamp(float(desired_retention or DEFAULT_SRS_RETENTION), 0.80, 0.97)
    s = float(stability or 0.0)
    d = float(difficulty or 0.0)
    reps = max(0, int(repetitions or 0))
    lapse_count = max(0, int(lapses or 0))

    if s <= 0.0 or d <= 0.0 or (reps == 0 and lapse_count == 0):
        new_s = _fsrs_initial_stability(rating)
        new_d = _fsrs_initial_difficulty(rating)
    else:
        r_now = _fsrs_retrievability(max(0.0, elapsed_days), s)
        new_d = _fsrs_next_difficulty(d, rating)
        if rating == 1:
            new_s = _fsrs_forget_stability(d, s, r_now)
        else:
            new_s = _fsrs_recall_stability(d, s, r_now, rating)

    # Sync legacy ease_factor smoothly so older UI metrics stay informative
    synced_ef = round(_clamp(3.2 - (new_d - 1.0) * 0.2, 1.3, 3.2), 2)

    if rating == 1:
        new_reps = 0
        new_lapses = lapse_count + 1
        new_interval = 0
        due_at = now_utc + timedelta(minutes=10)
        state = "learning"
        label = "10m"
    else:
        new_reps = reps + 1
        new_lapses = lapse_count
        new_interval = _fsrs_next_interval(new_s, r_target)
        # Ensure sensible monotone separation on same-day brand-new cards
        if reps == 0 and rating == 2:
            new_interval = max(1, min(new_interval, 2))
        elif reps == 0 and rating == 4:
            new_interval = max(new_interval, 4)
        due_at = now_utc + timedelta(days=new_interval)
        state = "mastered" if new_interval >= 21 else "review"
        label = f"{new_interval}d"

    return {
        "fsrs_stability": round(new_s, 4),
        "fsrs_difficulty": round(new_d, 4),
        "ease_factor": synced_ef,
        "interval_days": new_interval,
        "repetitions": new_reps,
        "lapses": new_lapses,
        "state": state,
        "due_at": due_at,
        "label": label,
    }


def get_srs_settings(db: Session) -> dict[str, Any]:
    """Read persisted SRS scheduler settings (FSRS-5 default or legacy SM-2)."""
    sched_row = db.get(AppSetting, "srs_scheduler")
    ret_row = db.get(AppSetting, "srs_retention")
    scheduler = (sched_row.value if sched_row else DEFAULT_SRS_SCHEDULER).strip().lower()
    if scheduler not in VALID_SRS_SCHEDULERS:
        scheduler = DEFAULT_SRS_SCHEDULER
    raw_ret = ret_row.value if ret_row else str(DEFAULT_SRS_RETENTION)
    try:
        desired_retention = round(_clamp(float(raw_ret), 0.80, 0.97), 2)
    except ValueError:
        desired_retention = DEFAULT_SRS_RETENTION
    return {
        "scheduler": scheduler,
        "desired_retention": desired_retention,
    }


def update_srs_settings(
    db: Session,
    *,
    scheduler: Optional[str] = None,
    desired_retention: Optional[float] = None,
) -> dict[str, Any]:
    """Persist SRS scheduler mode and target retention in AppSetting."""
    if scheduler is not None:
        clean = scheduler.strip().lower()
        if clean not in VALID_SRS_SCHEDULERS:
            raise ValueError("Invalid scheduler. Expected 'fsrs' or 'sm2'.")
        row = db.get(AppSetting, "srs_scheduler")
        if row:
            row.value = clean
        else:
            db.add(AppSetting(key="srs_scheduler", value=clean))
    if desired_retention is not None:
        clamped = round(_clamp(float(desired_retention), 0.80, 0.97), 2)
        row = db.get(AppSetting, "srs_retention")
        if row:
            row.value = f"{clamped:.2f}"
        else:
            db.add(AppSetting(key="srs_retention", value=f"{clamped:.2f}"))
    db.commit()
    return get_srs_settings(db)


def _elapsed_days_for_card(card: SrsCard, now_utc: datetime) -> float:
    if not card.last_reviewed_at:
        return max(0.0, float(card.interval_days or 0))
    last = _ensure_utc(card.last_reviewed_at)
    return max(0.0, (now_utc - last).total_seconds() / 86400.0)


def preview_next_intervals(
    card: SrsCard,
    now: Optional[datetime] = None,
    scheduler: str = "sm2",
    desired_retention: float = DEFAULT_SRS_RETENTION,
) -> dict[str, str]:
    """Return human-readable interval labels for ratings 1..4."""
    now_utc = _ensure_utc(now)
    if (scheduler or "sm2").strip().lower() == "fsrs":
        elapsed = _elapsed_days_for_card(card, now_utc)
        return {
            str(r): compute_fsrs_next(
                getattr(card, "fsrs_stability", 0.0) or 0.0,
                getattr(card, "fsrs_difficulty", 0.0) or 0.0,
                elapsed,
                card.repetitions,
                card.lapses,
                r,
                desired_retention=desired_retention,
                now=now_utc,
            )["label"]
            for r in (1, 2, 3, 4)
        }
    return {
        str(r): compute_sm2_next(
            card.ease_factor,
            card.interval_days,
            card.repetitions,
            card.lapses,
            r,
            now_utc,
        )["label"]
        for r in (1, 2, 3, 4)
    }


def apply_srs_review(db: Session, card: SrsCard, rating: int, now: Optional[datetime] = None) -> SrsCard:
    """Apply a review using the configured scheduler (FSRS-5 or SM-2)."""
    cfg = get_srs_settings(db)
    if cfg["scheduler"] == "sm2":
        return apply_sm2_review(db, card, rating, now=now)

    now_utc = _ensure_utc(now)
    prev_interval = card.interval_days
    elapsed = _elapsed_days_for_card(card, now_utc)
    nxt = compute_fsrs_next(
        getattr(card, "fsrs_stability", 0.0) or 0.0,
        getattr(card, "fsrs_difficulty", 0.0) or 0.0,
        elapsed,
        card.repetitions,
        card.lapses,
        rating,
        desired_retention=cfg["desired_retention"],
        now=now_utc,
    )
    card.fsrs_stability = nxt["fsrs_stability"]
    card.fsrs_difficulty = nxt["fsrs_difficulty"]
    card.ease_factor = nxt["ease_factor"]
    card.interval_days = nxt["interval_days"]
    card.repetitions = nxt["repetitions"]
    card.lapses = nxt["lapses"]
    card.state = nxt["state"]
    card.due_at = nxt["due_at"]
    card.last_reviewed_at = now_utc

    review = SrsReview(
        card_id=card.id,
        factory_id=card.factory_id,
        rating=rating,
        interval_before=prev_interval,
        interval_after=nxt["interval_days"],
        ease_after=nxt["ease_factor"],
        reviewed_at=now_utc,
    )
    db.add(review)
    db.commit()
    db.refresh(card)
    return card


def _strip_html(raw: str) -> str:
    no_tags = re.sub(r"<br\s*/?>", "\n", raw or "", flags=re.IGNORECASE)
    no_tags = re.sub(r"<[^>]+>", "", no_tags)
    return html.unescape(no_tags).strip()


def _clean_tsv_cell(val: str) -> str:
    return (val or "").replace("\t", " ").replace("\r\n", "<br>").replace("\n", "<br>").strip()


def export_anki_tsv(cards: Sequence[SrsCard]) -> str:
    """Export SrsCards as Anki-ready UTF-8 TSV (Front, Back, Tags)."""
    buf = io.StringIO()
    buf.write("#separator:tab\n#html:true\n#tags column:3\n")
    for c in cards:
        back = c.back
        if c.formula_or_smiles:
            back = f"{back}\n[{c.formula_or_smiles}]"
        if c.hint:
            back = f"{back}\nHint: {c.hint}"
        tags = f"cogworks::{c.factory_id} {c.unit_id}".replace(" ", " ")
        buf.write(f"{_clean_tsv_cell(c.front)}\t{_clean_tsv_cell(back)}\t{_clean_tsv_cell(tags)}\n")
    return buf.getvalue()


def export_anki_apkg(cards: Sequence[SrsCard], deck_name: str = "CogWorks") -> bytes:
    """Build a standard Anki .apkg archive containing collection.anki2 and media map."""
    now_ms = int(time.time() * 1000)
    now_sec = int(time.time())
    deck_id = 1700000000001
    model_id = 1700000000002

    models = {
        str(model_id): {
            "id": model_id,
            "name": "CogWorks Basic",
            "type": 0,
            "mod": now_sec,
            "usn": -1,
            "sortf": 0,
            "did": deck_id,
            "tmpls": [
                {
                    "name": "Card 1",
                    "ord": 0,
                    "qfmt": "{{Front}}",
                    "afmt": "{{FrontSide}}<hr id=answer>{{Back}}",
                    "bqfmt": "",
                    "bafmt": "",
                    "did": None,
                }
            ],
            "flds": [
                {"name": "Front", "ord": 0, "sticky": False, "rtl": False, "font": "Arial", "size": 18, "media": []},
                {"name": "Back", "ord": 1, "sticky": False, "rtl": False, "font": "Arial", "size": 16, "media": []},
            ],
            "css": ".card { font-family: system-ui, sans-serif; font-size: 18px; text-align: left; }",
            "latexPre": "",
            "latexPost": "",
            "req": [[0, "all", [0]]],
        }
    }
    decks = {
        "1": {"id": 1, "name": "Default", "mod": now_sec, "usn": 0, "collapsed": False, "dyn": 0, "conf": 1, "desc": ""},
        str(deck_id): {"id": deck_id, "name": deck_name, "mod": now_sec, "usn": -1, "collapsed": False, "dyn": 0, "conf": 1, "desc": "Exported from CogWorks"},
    }
    dconf = {"1": {"id": 1, "name": "Default", "mod": now_sec, "usn": 0, "maxTaken": 60, "autoplay": True, "timer": 0, "replayq": True}}
    conf = {"activeDecks": [deck_id], "curDeck": deck_id, "curModel": str(model_id), "sortType": "noteFld"}

    with tempfile.NamedTemporaryFile(suffix=".anki2", delete=False) as tf:
        db_path = Path(tf.name)
    try:
        conn = sqlite3.connect(str(db_path))
        try:
            conn.executescript(
                """
                CREATE TABLE col (
                    id integer primary key, crt integer not null, mod integer not null, scm integer not null,
                    ver integer not null, dty integer not null, usn integer not null, ls integer not null,
                    conf text not null, models text not null, decks text not null, dconf text not null, tags text not null
                );
                CREATE TABLE notes (
                    id integer primary key, guid text not null, mid integer not null, mod integer not null,
                    usn integer not null, tags text not null, flds text not null, sfld text not null,
                    csum integer not null, flags integer not null, data text not null
                );
                CREATE TABLE cards (
                    id integer primary key, nid integer not null, did integer not null, ord integer not null,
                    mod integer not null, usn integer not null, type integer not null, queue integer not null,
                    due integer not null, ivl integer not null, factor integer not null, reps integer not null,
                    lapses integer not null, left integer not null, odue integer not null, odid integer not null,
                    flags integer not null, data text not null
                );
                CREATE TABLE revlog (
                    id integer primary key, cid integer not null, usn integer not null, ease integer not null,
                    ivl integer not null, lastIvl integer not null, factor integer not null, time integer not null, type integer not null
                );
                CREATE TABLE graves (usn integer not null, oid integer not null, type integer not null);
                """
            )
            conn.execute(
                "INSERT INTO col VALUES (1,?,?,?,?,?,?,?,?,?,?,?,?)",
                (
                    now_sec,
                    now_ms,
                    now_ms,
                    11,
                    0,
                    0,
                    0,
                    json.dumps(conf),
                    json.dumps(models),
                    json.dumps(decks),
                    json.dumps(dconf),
                    "{}",
                ),
            )
            for idx, c in enumerate(cards, start=1):
                nid = now_ms + idx
                cid = now_ms + 100000 + idx
                back_text = c.back
                if c.formula_or_smiles:
                    back_text = f"{back_text}\n[{c.formula_or_smiles}]"
                flds = f"{c.front}\x1f{back_text}"
                tags = f" cogworks::{c.factory_id} {c.unit_id} "
                guid = uuid.uuid5(uuid.NAMESPACE_DNS, f"cogworks:{c.id}").hex[:10]
                csum = abs(hash(c.front)) % 100000000
                conn.execute(
                    "INSERT INTO notes VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                    (nid, guid, model_id, now_sec, -1, tags, flds, c.front, csum, 0, ""),
                )
                conn.execute(
                    "INSERT INTO cards VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                    (cid, nid, deck_id, 0, now_sec, -1, 0, 0, idx, max(0, int(c.interval_days)), int(round((c.ease_factor or 2.5) * 1000)), int(c.repetitions), int(c.lapses), 0, 0, 0, 0, ""),
                )
            conn.commit()
        finally:
            conn.close()

        out_buf = io.BytesIO()
        with zipfile.ZipFile(out_buf, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.write(db_path, arcname="collection.anki2")
            zf.writestr("media", "{}")
        return out_buf.getvalue()
    finally:
        db_path.unlink(missing_ok=True)


def import_anki_payload(
    db: Session,
    factory_id: str,
    unit_id: str,
    filename: str,
    raw_bytes: bytes,
) -> dict[str, Any]:
    """Import flashcards from an Anki .apkg archive or .tsv/.csv/.txt file with deduplication."""
    ext = Path(filename or "").suffix.lower()
    extracted: list[tuple[str, str, str]] = []

    if ext == ".apkg" or raw_bytes[:2] == b"PK":
        MAX_ANKI_DB_BYTES = 50 * 1024 * 1024
        with zipfile.ZipFile(io.BytesIO(raw_bytes), mode="r") as zf:
            names = set(zf.namelist())
            db_name = "collection.anki21" if "collection.anki21" in names else ("collection.anki2" if "collection.anki2" in names else "")
            if not db_name:
                raise ValueError("Invalid .apkg archive: missing collection.anki2 database.")
            info = zf.getinfo(db_name)
            if info.file_size > MAX_ANKI_DB_BYTES:
                raise ValueError("Anki archive database exceeds maximum safe size (50 MB).")
            with tempfile.NamedTemporaryFile(suffix=".anki2", delete=False) as tf:
                tmp_path = Path(tf.name)
                total_read = 0
                with zf.open(db_name, "r") as zstream:
                    while True:
                        chunk = zstream.read(64 * 1024)
                        if not chunk:
                            break
                        total_read += len(chunk)
                        if total_read > MAX_ANKI_DB_BYTES:
                            tmp_path.unlink(missing_ok=True)
                            raise ValueError("Anki archive database exceeds maximum safe size (50 MB).")
                        tf.write(chunk)
            try:
                conn = sqlite3.connect(str(tmp_path))
                try:
                    for (flds, tags) in conn.execute("SELECT flds, tags FROM notes").fetchall():
                        parts = str(flds or "").split("\x1f")
                        if len(parts) < 2:
                            continue
                        front = _strip_html(parts[0])
                        back = _strip_html(parts[1])
                        topic = (str(tags or "").strip().split()[0] if str(tags or "").strip() else "Imported Anki")[:120]
                        if front and back:
                            extracted.append((front, back, topic))
                finally:
                    conn.close()
            finally:
                tmp_path.unlink(missing_ok=True)
    else:
        text = raw_bytes.decode("utf-8", errors="replace")
        lines = [ln for ln in text.splitlines() if ln.strip() and not ln.strip().startswith("#")]
        if not lines:
            raise ValueError("File contains no importable flashcard rows.")
        delimiter = "\t" if "\t" in lines[0] else ","
        reader = csv.reader(lines, delimiter=delimiter)
        for row in reader:
            if len(row) < 2:
                continue
            front = _strip_html(row[0])
            back = _strip_html(row[1])
            topic = (_strip_html(row[2]) if len(row) >= 3 and row[2].strip() else "Imported Deck")[:120]
            if front and back:
                extracted.append((front, back, topic))

    existing_fronts = {
        (f or "").strip().lower()
        for f in db.scalars(select(SrsCard.front).where(SrsCard.factory_id == factory_id)).all()
    }
    imported_cards: list[SrsCard] = []
    skipped = 0
    for front, back, topic in extracted:
        norm = front.strip().lower()
        if norm in existing_fronts:
            skipped += 1
            continue
        existing_fronts.add(norm)
        card_type = "cloze" if "{{c" in front else "imported"
        card = SrsCard(
            id=f"{factory_id}-imp-{uuid.uuid4().hex[:8]}",
            factory_id=factory_id,
            unit_id=unit_id or "imported",
            topic=topic or "Imported Deck",
            difficulty="core",
            card_type=card_type,
            front=front,
            back=back,
            hint="",
            formula_or_smiles="",
        )
        db.add(card)
        imported_cards.append(card)

    if imported_cards:
        db.commit()
        for c in imported_cards:
            db.refresh(c)

    return {
        "imported": len(imported_cards),
        "skipped": skipped,
        "cards": imported_cards,
    }


def apply_sm2_review(db: Session, card: SrsCard, rating: int, now: Optional[datetime] = None) -> SrsCard:
    """Apply an SM-2 rating to an SrsCard and record an SrsReview row."""
    now_utc = _ensure_utc(now)
    prev_interval = card.interval_days
    nxt = compute_sm2_next(
        card.ease_factor,
        card.interval_days,
        card.repetitions,
        card.lapses,
        rating,
        now_utc,
    )
    card.ease_factor = nxt["ease_factor"]
    card.interval_days = nxt["interval_days"]
    card.repetitions = nxt["repetitions"]
    card.lapses = nxt["lapses"]
    card.state = nxt["state"]
    card.due_at = nxt["due_at"]
    card.last_reviewed_at = now_utc

    review = SrsReview(
        card_id=card.id,
        factory_id=card.factory_id,
        rating=rating,
        interval_before=prev_interval,
        interval_after=nxt["interval_days"],
        ease_after=nxt["ease_factor"],
        reviewed_at=now_utc,
    )
    db.add(review)
    db.commit()
    db.refresh(card)
    return card


def _compute_streak_days(
    db: Session,
    factory_id: Optional[str] = None,
    factory_ids: Optional[Sequence[str]] = None,
    now: Optional[datetime] = None,
) -> int:
    now_utc = _ensure_utc(now)
    stmt = select(SrsReview.reviewed_at)
    if factory_ids:
        stmt = stmt.where(SrsReview.factory_id.in_(list(factory_ids)))
    elif factory_id:
        stmt = stmt.where(SrsReview.factory_id == factory_id)
    rows = db.scalars(stmt.order_by(SrsReview.reviewed_at.desc())).all()
    if not rows:
        return 0
    unique_dates = {_ensure_utc(dt).date() for dt in rows if dt is not None}
    today = now_utc.date()
    cursor = today if today in unique_dates else (today - timedelta(days=1))
    if cursor not in unique_dates:
        return 0
    streak = 0
    while cursor in unique_dates:
        streak += 1
        cursor = cursor - timedelta(days=1)
    return streak


def get_due_summary(
    db: Session,
    factory_id: Optional[str] = None,
    factory_ids: Optional[Sequence[str]] = None,
    now: Optional[datetime] = None,
) -> dict[str, Any]:
    """Compute due counts, mastery %, review streak, and unit breakdown."""
    now_utc = _ensure_utc(now)
    stmt = select(SrsCard)
    if factory_ids:
        stmt = stmt.where(SrsCard.factory_id.in_(list(factory_ids)))
    elif factory_id:
        stmt = stmt.where(SrsCard.factory_id == factory_id)
    cards = db.scalars(stmt).all()

    total = len(cards)
    due_now = 0
    new_count = 0
    learning_count = 0
    mastered_count = 0
    by_unit: dict[str, dict[str, int]] = {}

    for c in cards:
        due_dt = _ensure_utc(c.due_at)
        is_due = due_dt <= now_utc
        if is_due:
            due_now += 1
        if c.state == "new":
            new_count += 1
        elif c.state == "learning":
            learning_count += 1
        elif c.state == "mastered" or c.interval_days >= 14 or c.repetitions >= 2:
            mastered_count += 1

        bucket = by_unit.setdefault(
            c.unit_id,
            {"total": 0, "due": 0, "mastered": 0},
        )
        bucket["total"] += 1
        if is_due:
            bucket["due"] += 1
        if c.state == "mastered" or c.interval_days >= 14 or c.repetitions >= 2:
            bucket["mastered"] += 1

    review_stmt = select(func.count(SrsReview.id))
    if factory_ids:
        review_stmt = review_stmt.where(SrsReview.factory_id.in_(list(factory_ids)))
    elif factory_id:
        review_stmt = review_stmt.where(SrsReview.factory_id == factory_id)
    total_reviews = int(db.scalar(review_stmt) or 0)

    mastery_pct = round((mastered_count / total) * 100.0, 1) if total > 0 else 0.0
    streak_days = _compute_streak_days(db, factory_id=factory_id, factory_ids=factory_ids, now=now_utc)

    return {
        "total_cards": total,
        "due_now": due_now,
        "new_count": new_count,
        "learning_count": learning_count,
        "mastered_count": mastered_count,
        "mastery_pct": mastery_pct,
        "total_reviews": total_reviews,
        "streak_days": streak_days,
        "by_unit": by_unit,
    }
