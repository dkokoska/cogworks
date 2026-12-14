"""Factory plugin specification dataclass for CogWorks."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Callable, Optional

from sqlalchemy.orm import Session


@dataclass(frozen=True)
class FactorySpec:
    """Declarative metadata + lifecycle hooks for each CogWorks Knowledge Factory."""

    id: str
    name: str
    subtitle: str
    domain: str
    description: str
    accent_color: str
    icon: str
    wing: str = "lore"  # lore | forge | press | missions
    status: str = "active"  # active | roadmap
    tags: list[str] = field(default_factory=list)
    highlights: list[str] = field(default_factory=list)
    has_playbook: bool = False
    has_portable: bool = False
    summary_metrics_fn: Optional[Callable[[Session], dict[str, Any]]] = None
    export_snapshot_fn: Optional[Callable[[Session], dict[str, Any]]] = None
    import_snapshot_fn: Optional[Callable[[Session, dict[str, Any]], None]] = None
    reset_progress_fn: Optional[Callable[[Session], None]] = None
    render_playbook_fn: Optional[Callable[[], str]] = None
    router: Optional[Any] = None
    seed_fn: Optional[Callable[..., None]] = None
