"""Deterministic editorial Auto-Layout engine and atomic snapshot restore for Scoop."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Optional

from sqlalchemy.orm import Session

from app.factories.scoop.constants import ALLOWED_IMAGE_LAYOUTS, ALLOWED_SLOTS, _count_words
from app.factories.scoop.models import ScoopIssue, ScoopStory

_SLOT_WEIGHT = {
    "lead": 4,
    "feature": 3,
    "column": 2,
    "brief": 1,
}
_WIDE_IMAGE_CYCLE = ("banner", "float_right", "float_left")


def snapshot_issue_layout(issue: ScoopIssue) -> list[dict[str, Any]]:
    """Capture a lightweight undo snapshot of story ordering and layout attributes."""
    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    return [
        {
            "id": st.id,
            "position": int(st.position or 0),
            "slot": st.slot,
            "col_span": 2 if int(getattr(st, "col_span", 1) or 1) >= 2 else 1,
            "image_layout": st.image_layout if st.image_layout in ALLOWED_IMAGE_LAYOUTS else "banner",
            "section_id": getattr(st, "section_id", None),
            "page_break_before": bool(getattr(st, "page_break_before", False)),
        }
        for st in ordered
    ]


def _count_leading_dividers_moved(old_bucket: list[ScoopStory], new_bucket: list[ScoopStory]) -> int:
    """Count dividers that were stranded behind non-dividers before auto-layout."""
    seen_non_divider = False
    moved = 0
    for st in old_bucket:
        if st.slot == "section":
            if seen_non_divider:
                moved += 1
        else:
            seen_non_divider = True
    if moved == 0:
        return 0
    # Verify they are now pinned first in new_bucket
    return moved


def auto_layout_issue(
    db: Session,
    issue: ScoopIssue,
    keep_current_lead: bool = True,
) -> dict[str, Any]:
    """Deterministically organize stories, dividers, and artwork for clean editorial rhythm."""
    from app.factories.scoop.service import serialize_issue

    previous_snapshot = snapshot_issue_layout(issue)
    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    if not ordered:
        return {
            "issue": serialize_issue(issue, include_stories=True),
            "summary": "No stories to organize yet.",
            "changed_count": 0,
            "changes": [],
            "previous_snapshot": previous_snapshot,
        }

    # 1. Cover Lead selection
    prose_candidates = [s for s in ordered if s.slot not in {"section", "photo"}]
    lead: Optional[ScoopStory] = None
    if keep_current_lead:
        lead = next((s for s in ordered if s.slot == "lead"), None)
    if lead is None and prose_candidates:
        pos_index = {s.id: idx for idx, s in enumerate(ordered)}
        lead = max(
            prose_candidates,
            key=lambda s: (
                1 if bool(getattr(s, "image_rel_path", "")) else 0,
                int(s.word_count or _count_words(s.body)),
                -pos_index.get(s.id, 0),
            ),
        )

    if lead is not None:
        lead.slot = "lead"
        lead.col_span = 1
        if getattr(lead, "image_rel_path", ""):
            lead.image_layout = "banner"
        for st in ordered:
            if st.id != lead.id and st.slot == "lead":
                st.slot = "feature"

    # 2. Group remaining stories by ordered sections (Front Matter first)
    sections_ordered = sorted(getattr(issue, "sections", None) or [], key=lambda sec: (sec.position, sec.id))
    valid_sec_ids = {sec.id for sec in sections_ordered}
    bucket_keys: list[Optional[int]] = [None] + [sec.id for sec in sections_ordered]
    buckets: dict[Optional[int], list[ScoopStory]] = {k: [] for k in bucket_keys}

    for st in ordered:
        if lead is not None and st.id == lead.id:
            continue
        sec_id = getattr(st, "section_id", None)
        sec_key = sec_id if sec_id in valid_sec_ids else None
        buckets[sec_key].append(st)

    is_newsletter = issue.format_style == "newsletter"
    dividers_pinned = 0
    final_ordered: list[ScoopStory] = [lead] if lead is not None else []

    for sec_key in bucket_keys:
        bucket = buckets[sec_key]
        if not bucket:
            continue

        dividers = [s for s in bucket if s.slot == "section"]
        dividers_pinned += _count_leading_dividers_moved(bucket, dividers)
        non_dividers = [s for s in bucket if s.slot != "section"]
        prose_stories = [s for s in non_dividers if s.slot != "photo"]
        photo_boxes = [s for s in non_dividers if s.slot == "photo"]

        # Sort prose by editorial hierarchy -> illustrated first -> longer word count -> original order
        prose_stories.sort(
            key=lambda s: (
                -_SLOT_WEIGHT.get(s.slot, 2),
                -(1 if bool(getattr(s, "image_rel_path", "")) else 0),
                -int(s.word_count or _count_words(s.body)),
                s.position,
                s.id,
            )
        )

        # Weave standalone Photo Boxes as visual breathers every 2 prose stories
        grid_items: list[ScoopStory] = []
        remaining_photos = list(photo_boxes)
        for idx, st in enumerate(prose_stories):
            grid_items.append(st)
            if (idx + 1) % 2 == 0 and remaining_photos:
                grid_items.append(remaining_photos.pop(0))
        grid_items.extend(remaining_photos)

        if is_newsletter or not grid_items:
            for item in grid_items:
                item.col_span = 1
        elif len(grid_items) % 2 == 1:
            # Promote the strongest prose feature (or first box) to 2-col anchor to eliminate orphan column
            anchor = prose_stories[0] if prose_stories else grid_items[0]
            grid_items = [anchor] + [item for item in grid_items if item.id != anchor.id]
            anchor.col_span = 2
            for item in grid_items[1:]:
                item.col_span = 1
        else:
            for item in grid_items:
                item.col_span = 1

        final_ordered.extend(dividers)
        final_ordered.extend(grid_items)

    # 3. Visual & Photo Cadence across final lineup
    wide_cycle_idx = 0
    for idx, st in enumerate(final_ordered):
        st.position = idx
        if lead is not None and st.id == lead.id:
            continue
        if st.slot == "section":
            continue
        if getattr(st, "image_rel_path", ""):
            if is_newsletter or st.col_span == 2:
                st.image_layout = _WIDE_IMAGE_CYCLE[wide_cycle_idx % len(_WIDE_IMAGE_CYCLE)]
                wide_cycle_idx += 1
            else:
                st.image_layout = "banner"

    # 4. Compute exact diff metrics for summary & undo usefulness
    prev_by_id = {snap["id"]: snap for snap in previous_snapshot}
    reordered_count = 0
    span_changed_count = 0
    image_adjusted_count = 0
    changed_count = 0

    for st in final_ordered:
        prev = prev_by_id.get(st.id)
        if not prev:
            continue
        pos_diff = int(st.position) != int(prev["position"])
        span_diff = int(st.col_span) != int(prev["col_span"])
        img_diff = bool(getattr(st, "image_rel_path", "")) and st.image_layout != prev["image_layout"]
        slot_diff = st.slot != prev["slot"]
        if pos_diff:
            reordered_count += 1
        if span_diff and int(st.col_span) == 2:
            span_changed_count += 1
        if img_diff:
            image_adjusted_count += 1
        if pos_diff or span_diff or img_diff or slot_diff:
            changed_count += 1

    changes: list[str] = []
    if reordered_count > 0:
        changes.append(f"reordered {reordered_count} {'entry' if reordered_count == 1 else 'entries'}")
    if span_changed_count > 0:
        changes.append(
            f"fixed {span_changed_count} orphan {'column' if span_changed_count == 1 else 'columns'}"
        )
    if dividers_pinned > 0:
        changes.append(f"pinned {dividers_pinned} section {'divider' if dividers_pinned == 1 else 'dividers'}")
    if image_adjusted_count > 0:
        changes.append(
            f"balanced {image_adjusted_count} photo {'layout' if image_adjusted_count == 1 else 'layouts'}"
        )

    if changes:
        summary = f"Auto-organized {len(final_ordered)} items: {', '.join(changes)}."
    else:
        summary = "Layout is already cleanly balanced."

    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return {
        "issue": serialize_issue(issue, include_stories=True),
        "summary": summary,
        "changed_count": changed_count,
        "changes": changes,
        "previous_snapshot": previous_snapshot,
    }


def restore_issue_layout(
    db: Session,
    issue: ScoopIssue,
    snapshot: list[dict[str, Any]],
) -> ScoopIssue:
    """Restore a previously captured layout snapshot atomically for 1-click Undo."""
    by_id = {st.id: st for st in (issue.stories or [])}
    valid_sec_ids = {sec.id for sec in (getattr(issue, "sections", None) or [])}

    for item in snapshot:
        sid = int(item.get("id") or 0)
        row = by_id.get(sid)
        if not row:
            continue
        row.position = max(0, int(item.get("position") or 0))
        raw_slot = str(item.get("slot") or row.slot)
        if raw_slot in ALLOWED_SLOTS:
            row.slot = raw_slot
        row.col_span = 2 if int(item.get("col_span") or 1) >= 2 else 1
        raw_img = str(item.get("image_layout") or row.image_layout or "banner")
        if raw_img in ALLOWED_IMAGE_LAYOUTS:
            row.image_layout = raw_img
        sec_id = item.get("section_id")
        row.section_id = sec_id if (sec_id is not None and sec_id in valid_sec_ids) else None
        row.page_break_before = bool(item.get("page_break_before", False))

    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return issue
