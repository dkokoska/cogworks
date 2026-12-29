"""Automated cross-factory link integrity, graph coverage, and metadata guard across all studios."""

from __future__ import annotations

import pathlib
import re
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = BACKEND_DIR.parent
FE_DIR = ROOT_DIR / "frontend" / "src"
sys.path.insert(0, str(BACKEND_DIR))

from app.core.registry import REGISTERED_FACTORIES  # noqa: E402


def _parse_valid_tabs() -> dict[str, set[str]]:
    out: dict[str, set[str]] = {}
    for app_file in (FE_DIR / "factories").glob("*/*FactoryApp.tsx"):
        fid = app_file.parent.name
        txt = app_file.read_text(encoding="utf-8")
        tabs: set[str] = set()
        m = re.search(r"VALID_TABS[^=]*=\s*\[([^\]]+)\]", txt, re.S)
        if m:
            tabs.update(re.findall(r'"([a-z0-9_-]+)"', m.group(1)))
        tabs.update(re.findall(r'activeTab\s*===\s*"([a-z0-9_-]+)"', txt))
        tabs.update(re.findall(r'id:\s*"([a-z0-9_-]+)"\s*as\s+\w+Tab', txt))
        out[fid] = tabs
    return out


def _check_tab_pairs(path: Path, pattern: str, factory_tabs: dict[str, set[str]]) -> list[tuple[str, str, str]]:
    txt = path.read_text(encoding="utf-8")
    issues: list[tuple[str, str, str]] = []
    for m in re.finditer(pattern, txt, re.S):
        fid, tab = m.group(1), m.group(2)
        if fid not in factory_tabs:
            issues.append((path.name, fid, f"UNKNOWN_FACTORY:{tab}"))
        elif tab and tab not in factory_tabs[fid]:
            issues.append((path.name, fid, f"BAD_TAB:{tab}"))
    return issues


def test_zero_broken_cross_factory_tab_links():
    factory_tabs = _parse_valid_tabs()
    reg_ids = {f.id for f in REGISTERED_FACTORIES}
    assert set(factory_tabs) >= reg_ids, f"Missing FactoryApp dirs: {reg_ids - set(factory_tabs)}"

    issues: list[tuple[str, str, str]] = []
    issues.extend(_check_tab_pairs(FE_DIR / "core/learningTracks.ts", r'factoryId:\s*"([^"]+)",\s*tab:\s*"([^"]+)"', factory_tabs))
    issues.extend(_check_tab_pairs(FE_DIR / "core/conceptCatalog.ts", r'factoryId:\s*"([^"]+)",\s*tab:\s*"([^"]+)"', factory_tabs))
    issues.extend(_check_tab_pairs(FE_DIR / "core/toyDemos.ts", r'factoryId:\s*"([^"]+)",\s*tab:\s*"([^"]+)"', factory_tabs))
    issues.extend(
        _check_tab_pairs(
            FE_DIR / "core/loreRegistry.ts",
            r'factoryId:\s*"([^"]+)",\s*title:[^\n]+\n[^\n]+\n\s*tab:\s*"([^"]+)"',
            factory_tabs,
        )
    )
    for rel, pat in [
        ("backend/app/factories/deepdive/service.py", r'"factory_id":\s*"([^"]+)",\s*"tab":\s*"([^"]+)"'),
        ("backend/app/factories/deepdive/data.py", r'"factory_id":\s*"([^"]+)",\s*"tab":\s*"([^"]+)"'),
        ("backend/app/factories/feynman/data.py", r'"factory_id":\s*"([^"]+)",\s*"tab":\s*"([^"]+)"'),
        ("backend/app/factories/lsat/data.py", r'"linked_factory":\s*"([^"]+)",\s*"linked_tab":\s*"([^"]+)"'),
        ("backend/app/factories/mcat/data.py", r'"linked_factory":\s*"([^"]+)",\s*"linked_tab":\s*"([^"]+)"'),
        ("backend/app/factories/cissp/data.py", r'"linked_factory":\s*"([^"]+)",\s*"linked_tab":\s*"([^"]+)"'),
        ("backend/app/factories/chemqual/data.py", r'"linked_factory":\s*"([^"]+)",\s*"linked_tab":\s*"([^"]+)"'),
    ]:
        p = ROOT_DIR / rel
        if p.exists():
            issues.extend(_check_tab_pairs(p, pat, factory_tabs))

    # Check conceptBridges.ts inA/inB pairs
    cb_txt = (FE_DIR / "core/conceptBridges.ts").read_text(encoding="utf-8") + "\n" + (
        FE_DIR / "core/conceptBridgesData.ts"
    ).read_text(encoding="utf-8")
    for block in cb_txt.split('id: "')[1:]:
        bid = block.split('"')[0]
        fa = re.search(r'factoryA:\s*"([^"]+)"', block)
        fb = re.search(r'factoryB:\s*"([^"]+)"', block)
        if not (fa and fb):
            continue
        for side, fid in [("inA", fa.group(1)), ("inB", fb.group(1))]:
            tm = re.search(side + r':\s*\{[^}]*tab:\s*"([^"]+)"', block, re.S)
            if tm:
                tab = tm.group(1)
                if fid not in factory_tabs or tab not in factory_tabs[fid]:
                    issues.append(("conceptBridges.ts", f"{bid}.{side}->{fid}", tab))

    assert issues == [], f"Broken cross-factory tab links found: {issues}"


def test_complete_graph_taxonomy_bridges_and_track_coverage():
    reg_ids = {f.id for f in REGISTERED_FACTORIES}
    lore_ids = {f.id for f in REGISTERED_FACTORIES if f.wing == "lore"}

    # 1. All registered factories present in MAP_NODES (curriculumGraph.ts) with 0 grid collisions
    cg_txt = (FE_DIR / "core/curriculumGraph.ts").read_text(encoding="utf-8")
    m_nodes = re.search(r"export const MAP_NODES[^=]*=\s*\[(.*?)\n\];", cg_txt, re.S)
    assert m_nodes is not None
    node_ids: set[str] = set()
    positions: set[tuple[int, int]] = set()
    for block in m_nodes.group(1).split("{")[1:]:
        im = re.search(r'id:\s*"([^"]+)"', block)
        cm = re.search(r"col:\s*(\d+)", block)
        rm = re.search(r"row:\s*(\d+)", block)
        if im and cm and rm:
            nid, pos = im.group(1), (int(cm.group(1)), int(rm.group(1)))
            assert pos not in positions, f"curriculumGraph grid collision at {pos} ({nid})"
            positions.add(pos)
            node_ids.add(nid)
    assert reg_ids <= node_ids, f"Missing from MAP_NODES: {sorted(reg_ids - node_ids)}"

    for u, v in re.findall(r'from:\s*"([^"]+)",\s*to:\s*"([^"]+)"', cg_txt):
        assert u in node_ids and v in node_ids, f"Edge references unknown node: {u} -> {v}"

    # 2. All registered factories present in FACTORY_META_MAP (factoryTaxonomy.ts)
    ft_txt = (FE_DIR / "core/factoryTaxonomy.ts").read_text(encoding="utf-8")
    m_meta = re.search(r"FACTORY_META_MAP[^=]*=\s*\{(.*?)\n\};", ft_txt, re.S)
    assert m_meta is not None
    meta_ids = set(re.findall(r"^\s{2}([a-z0-9_]+):", m_meta.group(1), re.M))
    assert reg_ids <= meta_ids, f"Missing from FACTORY_META_MAP: {sorted(reg_ids - meta_ids)}"

    # 3. Every Lore factory has >= 1 Curated Bridge and >= 1 Guided Track stop
    cb_txt = (FE_DIR / "core/conceptBridges.ts").read_text(encoding="utf-8") + "\n" + (
        FE_DIR / "core/conceptBridgesData.ts"
    ).read_text(encoding="utf-8")
    bridged = set(re.findall(r'factory(?:A|B):\s*"([^"]+)"', cb_txt))
    assert lore_ids <= bridged, f"Lore missing curated bridges: {sorted(lore_ids - bridged)}"

    lt_txt = (FE_DIR / "core/learningTracks.ts").read_text(encoding="utf-8")
    tracked = set(re.findall(r'factoryId:\s*"([^"]+)"', lt_txt))
    assert lore_ids <= tracked, f"Lore missing from Guided Tracks: {sorted(lore_ids - tracked)}"
