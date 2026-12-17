"""Knowledge Factory registry facade and suite metadata for CogWorks."""

from __future__ import annotations

from app.core.registry_wings.forge_press import FORGE_PRESS_FACTORIES
from app.core.registry_wings.lore_humanities import LORE_HUMANITIES_FACTORIES
from app.core.registry_wings.lore_stem import LORE_STEM_FACTORIES
from app.core.registry_wings.missions import MISSION_FACTORIES
from app.core.spec import FactorySpec

SUITE_META: dict[str, str] = {
    "id": "cogworks",
    "name": "CogWorks",
    "tagline": "Forge (Tools & Craft), Press (Writing & Publishing), Lore (University Disciplines) & Missions (Deep Dives & Exams)",
    "version": "3.4.0",
}

REGISTERED_FACTORIES: list[FactorySpec] = [
    *LORE_STEM_FACTORIES,
    *LORE_HUMANITIES_FACTORIES,
    *FORGE_PRESS_FACTORIES,
    *MISSION_FACTORIES,
]

FACTORIES_BY_ID: dict[str, FactorySpec] = {f.id: f for f in REGISTERED_FACTORIES}
ACTIVE_FACTORIES: list[FactorySpec] = [f for f in REGISTERED_FACTORIES if f.status == "active"]
