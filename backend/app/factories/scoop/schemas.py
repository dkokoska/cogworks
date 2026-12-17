"""Pydantic request schemas for Scoop Publishing Studio routes."""

from __future__ import annotations

from typing import Any, Optional

from pydantic import BaseModel, Field


class IssueCreateRequest(BaseModel):
    masthead: str = Field(default="The Inkwell Gazette", min_length=1, max_length=180)
    tagline: str = Field(default="Essays, Dispatches & Ideas Worth Reading", max_length=240)
    issue_label: str = Field(default="Vol. 1 · New Edition", max_length=80)
    publish_date: str = Field(default="", max_length=64)
    format_style: str = Field(default="newspaper", max_length=24)
    paper_theme: str = Field(default="newsprint", max_length=24)
    accent_color: str = Field(default="#b91c1c", max_length=24)
    font_scale: str = Field(default="standard", max_length=16)


class IssueUpdateRequest(BaseModel):
    masthead: Optional[str] = Field(default=None, max_length=180)
    tagline: Optional[str] = Field(default=None, max_length=240)
    issue_label: Optional[str] = Field(default=None, max_length=80)
    publish_date: Optional[str] = Field(default=None, max_length=64)
    format_style: Optional[str] = Field(default=None, max_length=24)
    paper_theme: Optional[str] = Field(default=None, max_length=24)
    accent_color: Optional[str] = Field(default=None, max_length=24)
    font_scale: Optional[str] = Field(default=None, max_length=16)
    editors_letter: Optional[str] = Field(default=None, max_length=8000)
    colophon: Optional[str] = Field(default=None, max_length=240)
    sidebar_widgets: Optional[list[dict[str, Any]]] = None
    cover_page_enabled: Optional[bool] = None
    cover_teasers: Optional[list[dict[str, Any]]] = None


class ImportInkwellRequest(BaseModel):
    submission_ids: list[int] = Field(..., min_length=1, max_length=200)
    slot: str = Field(default="feature", max_length=24)
    kicker: str = Field(default="", max_length=80)
    clean_headers: bool = True
    section_id: Optional[int] = None


class StoryCreateRequest(BaseModel):
    slot: str = Field(default="feature", max_length=24)
    section_id: Optional[int] = None
    editorial_status: str = Field(default="draft", max_length=24)
    target_pages: int = Field(default=0, ge=0, le=200)
    text_columns: int = Field(default=0, ge=0, le=3)
    kicker: str = Field(default="FEATURE", max_length=80)
    headline: str = Field(..., min_length=1, max_length=240)
    subhead: str = Field(default="", max_length=320)
    byline: str = Field(default="Staff Writer", max_length=160)
    dateline: str = Field(default="", max_length=120)
    pull_quote: str = Field(default="", max_length=320)
    body: str = Field(default="", max_length=50000)


class TransferImageRequest(BaseModel):
    target_story_id: int
    mode: str = Field(default="move", pattern="^(move|copy|swap)$")


class DetachImageRequest(BaseModel):
    keep_original: bool = False


class InsertPhotoArtRequest(BaseModel):
    kicker: str = Field(default="PHOTO", max_length=80)
    caption: str = Field(default="", max_length=240)
    credit: str = Field(default="", max_length=160)
    custom_prompt: str = Field(default="", max_length=600)
    col_span: int = Field(default=1, ge=1, le=2)


class StoryUpdateRequest(BaseModel):
    slot: Optional[str] = Field(default=None, max_length=24)
    kicker: Optional[str] = Field(default=None, max_length=80)
    headline: Optional[str] = Field(default=None, max_length=240)
    subhead: Optional[str] = Field(default=None, max_length=320)
    byline: Optional[str] = Field(default=None, max_length=160)
    dateline: Optional[str] = Field(default=None, max_length=120)
    pull_quote: Optional[str] = Field(default=None, max_length=320)
    body: Optional[str] = Field(default=None, max_length=50000)
    image_layout: Optional[str] = Field(default=None, max_length=16)
    image_caption: Optional[str] = Field(default=None, max_length=240)
    image_credit: Optional[str] = Field(default=None, max_length=160)
    image_fit: Optional[str] = Field(default=None, max_length=16)
    image_position: Optional[str] = Field(default=None, max_length=16)
    image_height: Optional[int] = Field(default=None, ge=0, le=560)
    col_span: Optional[int] = Field(default=None, ge=1, le=2)
    text_columns: Optional[int] = Field(default=None, ge=0, le=3)
    box_height: Optional[int] = Field(default=None, ge=0, le=1400)
    page_break_before: Optional[bool] = None
    section_id: Optional[int] = None
    clear_section: Optional[bool] = None
    editorial_status: Optional[str] = Field(default=None, max_length=24)
    target_pages: Optional[int] = Field(default=None, ge=0, le=200)


class SectionCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=180)
    kicker: str = Field(default="SECTION", max_length=80)
    subtitle: str = Field(default="", max_length=320)
    accent_color: str = Field(default="", max_length=24)
    target_pages: int = Field(default=0, ge=0, le=500)
    start_on_recto: bool = False


class SectionUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, max_length=180)
    kicker: Optional[str] = Field(default=None, max_length=80)
    subtitle: Optional[str] = Field(default=None, max_length=320)
    accent_color: Optional[str] = Field(default=None, max_length=24)
    target_pages: Optional[int] = Field(default=None, ge=0, le=500)
    start_on_recto: Optional[bool] = None


class ReorderSectionsRequest(BaseModel):
    section_ids: list[int] = Field(..., min_length=1)


class AiDraftStoryRequest(BaseModel):
    headline: str = Field(..., min_length=3, max_length=240)
    target_words: int = Field(default=300, ge=60, le=1800)
    slot: str = Field(default="feature", max_length=24)
    kicker: str = Field(default="", max_length=80)
    subhead: str = Field(default="", max_length=320)
    angle_notes: str = Field(default="", max_length=1000)


class VideoBriefingRequest(BaseModel):
    voice: str = Field(default="Kore", max_length=40)
    target_slides: int = Field(default=5, ge=3, le=8)


class ReorderStoriesRequest(BaseModel):
    story_ids: list[int] = Field(..., min_length=1)


class GenerateArtRequest(BaseModel):
    custom_prompt: str = Field(default="", max_length=2000)
    style_hint: str = Field(default="", max_length=300)
    caption: str = Field(default="", max_length=240)


class GenerateLogoRequest(BaseModel):
    custom_prompt: str = Field(default="", max_length=600)


class ApplyMediaRequest(BaseModel):
    asset_id: int


class MediaToPhotoBoxRequest(BaseModel):
    col_span: int = Field(default=1, ge=1, le=2)


class AiPolishRequest(BaseModel):
    mode: str = Field(default="headline_pack", max_length=32)
    apply: bool = False


class AutoLayoutRequest(BaseModel):
    keep_current_lead: bool = True


class LayoutSnapshotItem(BaseModel):
    id: int
    position: int
    slot: str
    col_span: int = Field(default=1, ge=1, le=2)
    image_layout: str = Field(default="banner", max_length=16)
    section_id: Optional[int] = None
    page_break_before: bool = False


class RestoreLayoutRequest(BaseModel):
    stories: list[LayoutSnapshotItem] = Field(..., min_length=1)
