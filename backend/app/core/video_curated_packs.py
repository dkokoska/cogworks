"""Curated non-commercial Frontier YouTube video packs for CogWorks Video Studio."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.models import StudioVideo
from app.core.registry import FACTORIES_BY_ID


def _make_item(
    *,
    youtube_id: str,
    title: str,
    channel_name: str,
    factory_id: str,
    context_title: str,
    fmt: str,
    duration_label: str,
    curator_note: str,
) -> dict[str, str]:
    return {
        "youtube_id": youtube_id,
        "url": f"https://www.youtube.com/watch?v={youtube_id}",
        "title": title,
        "channel_name": channel_name,
        "thumbnail_url": f"https://i.ytimg.com/vi/{youtube_id}/hqdefault.jpg",
        "factory_id": factory_id,
        "context_key": "general",
        "context_title": context_title,
        "format": fmt,  # "explainer" | "talk"
        "duration_label": duration_label,
        "curator_note": curator_note,
    }


CURATED_VIDEO_PACKS: list[dict[str, Any]] = [
    {
        "id": "minds-emergence",
        "name": "Minds, Morphogenesis & Emergence",
        "tagline": "Bioelectricity, basal cognition, hippocampal computation, and complex adaptive systems",
        "accent": "emerald",
        "items": [
            _make_item(
                youtube_id="Qp0rCU49lMs",
                title="Michael Levin: Hidden Reality of Alien Intelligence & Biological Life | Lex Fridman Podcast #486",
                channel_name="Lex Fridman",
                factory_id="cellbio",
                context_title="Bioelectricity & Morphogenesis",
                fmt="talk",
                duration_label="3h+",
                curator_note="Push past gene-centric biology into how gap-junction bioelectric networks store anatomical goal states across cells.",
            ),
            _make_item(
                youtube_id="Z0TNfysTazc",
                title="Unveiling the Mind-Blowing Biotech of Regeneration: Michael Levin",
                channel_name="Curt Jaimungal",
                factory_id="cellbio",
                context_title="Regenerative Bioelectric Circuits",
                fmt="talk",
                duration_label="1h 50m",
                curator_note="Technical dialogue on resetting cancer cell signaling, xenobots, and biological problem-solving in morphospace.",
            ),
            _make_item(
                youtube_id="cufOEzoVMVA",
                title="Can We Build an Artificial Hippocampus?",
                channel_name="Artem Kirsanov",
                factory_id="neuro",
                context_title="Hippocampal Memory & Indexing",
                fmt="explainer",
                duration_label="28m",
                curator_note="Crystal-clear mathematical animations connecting biological place cells, sparse coding, and associative memory hardware.",
            ),
            _make_item(
                youtube_id="NNnIGh9g6fA",
                title="1. Introduction to Human Behavioral Biology",
                channel_name="Stanford",
                factory_id="physiology",
                context_title="Multi-Scale Behavioral Biology",
                fmt="talk",
                duration_label="57m",
                curator_note="Robert Sapolsky's classic Stanford opener on dismantling categorical buckets across hormones, neural circuits, and evolution.",
            ),
            _make_item(
                youtube_id="e8qJsk1j2zE",
                title="Joscha Bach: Life, Intelligence, Consciousness, AI & the Future of Humans",
                channel_name="Lex Fridman",
                factory_id="cogpsych",
                context_title="Computational Minds & World Models",
                fmt="talk",
                duration_label="3h+",
                curator_note="Sharp computationalist framing of attention, valence, self-models, and consciousness as browser-like control interfaces.",
            ),
            _make_item(
                youtube_id="1kx8hcELyVw",
                title="Melanie Mitchell on Artificial Intelligence: What We Still Don't Know",
                channel_name="Santa Fe Institute",
                factory_id="systhink",
                context_title="Complexity & Conceptual Abstraction",
                fmt="talk",
                duration_label="1h",
                curator_note="SFI perspective probing analogy-making, robustness gaps, and why scaling curves alone miss physical common sense.",
            ),
        ],
    },
    {
        "id": "physics-reality",
        "name": "Physics, Reality & Cosmology",
        "tagline": "Foundational quantum theory, spacetime geometry, relativistic optics, and consciousness frontiers",
        "accent": "indigo",
        "items": [
            _make_item(
                youtube_id="iO03t21xhdk",
                title='Roger Penrose: "My Crazy Idea That Explains the Universe"',
                channel_name="Curt Jaimungal",
                factory_id="deepdive",
                context_title="CCC, Spinors & Quantum Gravity",
                fmt="talk",
                duration_label="1h 50m",
                curator_note="Sir Roger Penrose walks through twistors, conformal cyclic cosmology, and gravitational state reduction with zero fluff.",
            ),
            _make_item(
                youtube_id="BJlkkOIFjx4",
                title="The Biggest Ideas in the Universe | 7. Quantum Mechanics",
                channel_name="Sean Carroll",
                factory_id="quantum",
                context_title="Hilbert Space & Wavefunctions",
                fmt="talk",
                duration_label="1h 15m",
                curator_note="Sean Carroll builds actual quantum mechanics — wavefunctions, superposition, and operators — cleanly from first principles.",
            ),
            _make_item(
                youtube_id="NnAt8omBUSY",
                title='The universe isn\'t made of "things" | with Carlo Rovelli',
                channel_name="The Royal Institution",
                factory_id="quantum",
                context_title="Relational Quantum Mechanics",
                fmt="talk",
                duration_label="1h",
                curator_note="Loop quantum gravity pioneer Carlo Rovelli on why physical reality is relational interactions rather than isolated particles.",
            ),
            _make_item(
                youtube_id="qBJCCe81OCg",
                title="Relativity 107b: General Relativity Basics - Manifolds, Covariant Derivative, Geodesics",
                channel_name="eigenchris",
                factory_id="relativity",
                context_title="Curved Spacetime Geometry",
                fmt="explainer",
                duration_label="32m",
                curator_note="Unmatched blackboard rigor turning manifolds, parallel transport, and geodesic equations into visual geometric intuition.",
            ),
            _make_item(
                youtube_id="RG5WhPmwGgk",
                title="So You Want To Understand Black Holes...",
                channel_name="PBS Space Time",
                factory_id="astro",
                context_title="Event Horizons & Hawking Thermodynamics",
                fmt="explainer",
                duration_label="24m",
                curator_note="Connects Schwarzschild spacetime curvature, Penrose diagrams, and information paradoxes cleanly without hand-waving.",
            ),
            _make_item(
                youtube_id="KTzGBJPuJwM",
                title="But why would light \"slow down\"? | Visualizing Feynman's lecture on the refractive index",
                channel_name="3Blue1Brown",
                factory_id="em",
                context_title="Wave Interference & Refractive Delay",
                fmt="explainer",
                duration_label="29m",
                curator_note="Brings Richard Feynman's optical derivation alive: oscillating dipoles radiate secondary waves whose phase sum delays propagation.",
            ),
        ],
    },
    {
        "id": "math-dynamics",
        "name": "Visual Math & Dynamical Systems",
        "tagline": "Geometric intuition across calculus, eigenvectors, Riemann zeros, SVD, entropy, and Bayesian belief shifts",
        "accent": "cyan",
        "items": [
            _make_item(
                youtube_id="WUvTyaaNkzM",
                title="The essence of calculus",
                channel_name="3Blue1Brown",
                factory_id="calculus",
                context_title="Visual Area-Slope Duality",
                fmt="explainer",
                duration_label="17m",
                curator_note="Still the single sharpest visual distillation of derivatives, integrals, and the Fundamental Theorem of Calculus.",
            ),
            _make_item(
                youtube_id="PFDu9oVAE-g",
                title="Eigenvectors and eigenvalues | Chapter 14, Essence of linear algebra",
                channel_name="3Blue1Brown",
                factory_id="linalg",
                context_title="Invariant Directions & Eigenbases",
                fmt="explainer",
                duration_label="17m",
                curator_note="Replaces determinant recipes with clear geometric intuition for invariant spans, rotations, and diagonalization.",
            ),
            _make_item(
                youtube_id="sD0NjbwqlYw",
                title="But what is the Riemann hypothesis? Visualizing the zeta function",
                channel_name="3Blue1Brown",
                factory_id="deepdive",
                context_title="Analytic Continuation & Zeta Zeros",
                fmt="explainer",
                duration_label="22m",
                curator_note="Direct companion to the Riemann Deep Dive dossier — watches the complex domain warp cleanly into Re(s) = 1/2.",
            ),
            _make_item(
                youtube_id="gXbThCXjZFM",
                title="Singular Value Decomposition (SVD): Overview",
                channel_name="Steve Brunton",
                factory_id="diffeq",
                context_title="Reduced-Order Modes & SVD",
                fmt="explainer",
                duration_label="16m",
                curator_note="UW Prof. Steve Brunton links SVD directly to dynamical systems, fluid modes, and data-driven reduced-order modeling.",
            ),
            _make_item(
                youtube_id="v68zYyaEmEA",
                title="Solving Wordle using information theory",
                channel_name="3Blue1Brown",
                factory_id="infotheory",
                context_title="Shannon Entropy in Action",
                fmt="explainer",
                duration_label="30m",
                curator_note="Turns Shannon bits of expected surprise from dry log sums into an unforgettable live optimization engine.",
            ),
            _make_item(
                youtube_id="HZGCoVF3YvM",
                title="Bayes theorem, the geometry of changing beliefs",
                channel_name="3Blue1Brown",
                factory_id="probstats",
                context_title="Visualizing Posterior Areas",
                fmt="explainer",
                duration_label="15m",
                curator_note="Builds lasting visual geometry for priors, likelihood ratios, and posterior updates (pairs great with Decision Forge EV Lab).",
            ),
        ],
    },
    {
        "id": "ai-systems",
        "name": "AI, Hardware & From-Scratch Systems",
        "tagline": "Transformers, mechanistic interpretability, LLM internals, 8-bit breadboards, consensus, and FFT algorithms",
        "accent": "violet",
        "items": [
            _make_item(
                youtube_id="7xTGNNLPyMI",
                title="Deep Dive into LLMs like ChatGPT",
                channel_name="Andrej Karpathy",
                factory_id="llm",
                context_title="Pretraining, SFT & RLHF Internals",
                fmt="talk",
                duration_label="3h 30m",
                curator_note="End-to-end engineering tour from tokenization and base pretraining through post-training psychology and reasoning RL.",
            ),
            _make_item(
                youtube_id="eMlx5fFNoYc",
                title="Attention in transformers, step-by-step | Deep Learning Chapter 6",
                channel_name="3Blue1Brown",
                factory_id="ml",
                context_title="Query-Key-Value Geometry",
                fmt="explainer",
                duration_label="26m",
                curator_note="Demystifies Q/K/V projections, dot-product routing, softmax temperature, and multi-head value updates cleanly.",
            ),
            _make_item(
                youtube_id="UGO_Ehywuxc",
                title="The Dark Matter of AI [Mechanistic Interpretability]",
                channel_name="Welch Labs",
                factory_id="deepdive",
                context_title="Superposition & Sparse Features",
                fmt="explainer",
                duration_label="24m",
                curator_note="Visual walkthrough of superposition, toy feature circuits, and dictionary learning — pairs directly with AI Alignment Dossier.",
            ),
            _make_item(
                youtube_id="kRlSFm519Bo",
                title="Astable 555 timer - 8-bit computer clock - part 1",
                channel_name="Ben Eater",
                factory_id="comporg",
                context_title="Hardware Clocks from Silicon Gates",
                fmt="explainer",
                duration_label="18m",
                curator_note="Ben Eater builds digital logic literally wire by wire on a breadboard so abstractions never feel like magic.",
            ),
            _make_item(
                youtube_id="cQP8WApzIQQ",
                title="Lecture 1: Introduction",
                channel_name="MIT 6.824: Distributed Systems",
                factory_id="distsys",
                context_title="Fault Tolerance & MapReduce",
                fmt="talk",
                duration_label="1h 20m",
                curator_note="Robert Morris kicks off MIT 6.824 on replication, consensus boundaries, and why partial network failures break naive designs.",
            ),
            _make_item(
                youtube_id="h7apO7q16V0",
                title="The Fast Fourier Transform (FFT): Most Ingenious Algorithm Ever?",
                channel_name="Reducible",
                factory_id="algorithms",
                context_title="Divide & Conquer Roots of Unity",
                fmt="explainer",
                duration_label="28m",
                curator_note="Takes polynomial evaluation from O(n^2) to O(n log n) via complex roots of unity with crisp, step-by-step geometry.",
            ),
        ],
    },
    {
        "id": "chem-markets-arts",
        "name": "Chemistry, Markets, Music & Philosophy",
        "tagline": "Origin-of-life bioenergetics, quantum chemistry, valuation discipline, harmonic polyrhythms & ethics",
        "accent": "amber",
        "items": [
            _make_item(
                youtube_id="gLcWfecmZhE",
                title="Why is Life the Way it Is? with Nick Lane",
                channel_name="The Royal Institution",
                factory_id="biochem",
                context_title="Proton Gradients & Origin of Life",
                fmt="talk",
                duration_label="1h",
                curator_note="Evolutionary biochemist Nick Lane on why chemiosmotic proton gradients across membranes gate complex eukaryotic life.",
            ),
            _make_item(
                youtube_id="XxRjzphItU0",
                title="1. Quantum Mechanics—Historical Background, Photoelectric Effect, Compton Scattering",
                channel_name="MIT OpenCourseWare",
                factory_id="pchem",
                context_title="Quantum Foundations for Chemistry",
                fmt="talk",
                duration_label="46m",
                curator_note="MIT 5.61 opens physical chemistry straight from experiment: why discrete quanta forced molecular quantum mechanics.",
            ),
            _make_item(
                youtube_id="znmQ7oMiQrM",
                title="Session 1: Introduction to Valuation",
                channel_name="Aswath Damodaran",
                factory_id="quantfin",
                context_title="Intrinsic Value vs Pricing",
                fmt="talk",
                duration_label="55m",
                curator_note="NYU Stern's Dean of Valuation separates cash-flow intrinsic DCF rigor from momentum pricing stories.",
            ),
            _make_item(
                youtube_id="I8gH5bR3clg",
                title="Good Outcome, Bad Decision: How to Know the Difference",
                channel_name="Ben Felix",
                factory_id="finlit",
                context_title="Resulting vs Decision Quality",
                fmt="explainer",
                duration_label="14m",
                curator_note="Non-commercial, evidence-based framing of risk, luck, and expected value discipline in personal finance and markets.",
            ),
            _make_item(
                youtube_id="_gCJHNBEdoc",
                title="Harmonic Polyrhythms Explained! [ AN's Bass Lessons #27 ]",
                channel_name="Adam Neely",
                factory_id="music",
                context_title="Frequency Ratios & Rhythm Geometry",
                fmt="explainer",
                duration_label="11m",
                curator_note="Reveals how rhythmic polyrhythms and harmonic intervals are literally the exact same integer frequency ratios at different speeds.",
            ),
            _make_item(
                youtube_id="kBdfcR-8hEY",
                title='Justice: What\'s The Right Thing To Do? Episode 01 "THE MORAL SIDE OF MURDER"',
                channel_name="Harvard University",
                factory_id="philosophy",
                context_title="Consequentialism vs Categorical Ethics",
                fmt="talk",
                duration_label="55m",
                curator_note="Michael Sandel pressure-tests utilitarian and deontological intuition live in front of 1,000 Harvard undergraduates.",
            ),
        ],
    },
    {
        "id": "frontier-systems",
        "name": "Frontier Dynamics, Control & Quantum",
        "tagline": "Emergence, Fourier signals, feedback control, synchronization, Bayesian inference, topology, quantum algorithms, RL & cryptography",
        "accent": "cyan",
        "items": [
            _make_item(
                youtube_id="R9Plq-D1gEk",
                title="Inventing Game of Life (John Conway) - Numberphile",
                channel_name="Numberphile",
                factory_id="alife",
                context_title="Cellular Automata & Emergence",
                fmt="explainer",
                duration_label="7m",
                curator_note="John Conway explains how four razor-simple local rules spark gliders, universal computation, and open-ended artificial life.",
            ),
            _make_item(
                youtube_id="spUNpyF58BY",
                title="But what is the Fourier Transform? A visual introduction.",
                channel_name="3Blue1Brown",
                factory_id="signals",
                context_title="Fourier Decomposition & Frequency Domain",
                fmt="explainer",
                duration_label="21m",
                curator_note="Wrap signals around a spinning circle and watch center-of-mass peaks unveil hidden frequencies immediately.",
            ),
            _make_item(
                youtube_id="Pi7l8mMjYVE",
                title="Control Bootcamp: Overview",
                channel_name="Steve Brunton",
                factory_id="control",
                context_title="State-Space Feedback & Stability",
                fmt="talk",
                duration_label="16m",
                curator_note="Big-picture roadmap connecting differential equations, observability, controllability, LQR, and Kalman filtering.",
            ),
            _make_item(
                youtube_id="t-_VPRCtiUg",
                title="The Surprising Secret of Synchronization",
                channel_name="Veritasium",
                factory_id="networks",
                context_title="Coupled Oscillators & Kuramoto Sync",
                fmt="explainer",
                duration_label="21m",
                curator_note="From fireflies and metronomes to power grids and Millennium Bridge sway — how weak coupling drives phase locking.",
            ),
            _make_item(
                youtube_id="R13BD8qKeTg",
                title="The Bayesian Trap",
                channel_name="Veritasium",
                factory_id="bayesian",
                context_title="Base Rates & Probabilistic Updating",
                fmt="explainer",
                duration_label="10m",
                curator_note="Shows why ignoring priors breaks medical screening intuition and how Bayes' rule calibrates belief updates cleanly.",
            ),
            _make_item(
                youtube_id="IQqtsm-bBRU",
                title="This open problem taught me what topology is",
                channel_name="3Blue1Brown",
                factory_id="topology",
                context_title="Continuous Deformations & Surfaces",
                fmt="explainer",
                duration_label="20m",
                curator_note="Turns the inscribed square problem into a Möbius strip — making topological reasoning viscerally obvious.",
            ),
            _make_item(
                youtube_id="RQWpF2Gb-gU",
                title="But what is quantum computing? (Grover's Algorithm)",
                channel_name="3Blue1Brown",
                factory_id="qcomp",
                context_title="Amplitude Amplification & Quantum Circuits",
                fmt="explainer",
                duration_label="30m",
                curator_note="Geometric unit-vector walkthrough showing how Grover's phase flip and reflection yield a quadratic speedup.",
            ),
            _make_item(
                youtube_id="JgvyzIkgxF0",
                title="An introduction to Reinforcement Learning",
                channel_name="Arxiv Insights",
                factory_id="rlworld",
                context_title="Policies, Rewards & Value Iteration",
                fmt="explainer",
                duration_label="16m",
                curator_note="Clean visual synthesis of MDPs, exploration vs exploitation, Q-learning, and policy gradients.",
            ),
            _make_item(
                youtube_id="S9JGmA5_unY",
                title="How secure is 256 bit security?",
                channel_name="3Blue1Brown",
                factory_id="zkcrypto",
                context_title="Cryptographic Search Spaces & SHA-256",
                fmt="explainer",
                duration_label="5m",
                curator_note="Puts 2^256 hardness in astronomical scale so cryptographic assumptions click without hand-waving.",
            ),
        ],
    },
    {
        "id": "applied-foundations",
        "name": "Applied Craft, Medicine & Foundations",
        "tagline": "Structural trusses, pharmacogenomics, typography, fractal geometry, CS50 computing & plate tectonics",
        "accent": "amber",
        "items": [
            _make_item(
                youtube_id="Hn_iozUo9m4",
                title="Understanding and Analysing Trusses",
                channel_name="The Efficient Engineer",
                factory_id="architecture",
                context_title="Structural Load Paths & Trusses",
                fmt="explainer",
                duration_label="17m",
                curator_note="Crisp free-body intuition for tension, compression, method of joints, and why triangles dominate civil structures.",
            ),
            _make_item(
                youtube_id="WSXV1XVmG1g",
                title="Pharmacology - PHARMACOGENOMICS (MADE EASY)",
                channel_name="Speed Pharmacology",
                factory_id="pharma",
                context_title="CYP Metabolism & Individual Dosing",
                fmt="explainer",
                duration_label="11m",
                curator_note="Visual walkthrough of how genetic enzyme variants reshape drug clearance, toxicity risk, and therapeutic windows.",
            ),
            _make_item(
                youtube_id="sByzHoiYFX0",
                title="Beginning Graphic Design: Typography",
                channel_name="LearnFree",
                factory_id="design",
                context_title="Typeface Hierarchy, Kerning & Leading",
                fmt="explainer",
                duration_label="6m",
                curator_note="Fast, practical foundation on serif vs sans pairing, visual contrast, hierarchy, and readable line spacing.",
            ),
            _make_item(
                youtube_id="gB9n2gHsHN4",
                title="Fractals are typically not self-similar",
                channel_name="3Blue1Brown",
                factory_id="geometry",
                context_title="Fractal Dimension & Spatial Scaling",
                fmt="explainer",
                duration_label="19m",
                curator_note="Reframes dimension through scaling laws — bridging Euclidean geometry, coastlines, and spatial intuition.",
            ),
            _make_item(
                youtube_id="8mAITcNt710",
                title="Harvard CS50 – Full Computer Science University Course",
                channel_name="freeCodeCamp.org",
                factory_id="coding",
                context_title="How Code Runs: C, Memory & Python",
                fmt="talk",
                duration_label="25h",
                curator_note="Complete CS50 foundation from binary and pointers up through algorithms, data structures, SQL, and web apps.",
            ),
            _make_item(
                youtube_id="ZTRu620bIsE",
                title="Understanding Plate Tectonics",
                channel_name="Mike Sammartano",
                factory_id="geoscience",
                context_title="Plate Boundaries, Mantle & Earthquakes",
                fmt="explainer",
                duration_label="7m",
                curator_note="Concise animated overview of divergent, convergent, and transform boundaries driving quakes, volcanoes, and trenches.",
            ),
        ],
    },
]


def _all_curated_items() -> list[tuple[dict[str, Any], dict[str, str]]]:
    pairs: list[tuple[dict[str, Any], dict[str, str]]] = []
    for pack in CURATED_VIDEO_PACKS:
        for item in pack["items"]:
            pairs.append((pack, item))
    return pairs


def list_curated_packs(pinned_youtube_ids: set[str], factory_id: Optional[str] = None) -> dict[str, Any]:
    """Return all curated Frontier Packs annotated with pin status and studio match flags."""
    packs_out: list[dict[str, Any]] = []
    total_videos = 0
    total_pinned = 0
    studio_match_count = 0

    norm_fid = (factory_id or "").strip()
    if norm_fid in {"", "all", "global"}:
        norm_fid = ""

    for pack in CURATED_VIDEO_PACKS:
        items_out: list[dict[str, Any]] = []
        pack_pinned = 0
        for raw in pack["items"]:
            yt_id = raw["youtube_id"]
            fid = raw["factory_id"]
            spec = FACTORIES_BY_ID.get(fid)
            is_pinned = yt_id in pinned_youtube_ids
            matches_studio = bool(norm_fid and fid == norm_fid)
            if is_pinned:
                pack_pinned += 1
                total_pinned += 1
            if matches_studio:
                studio_match_count += 1
            total_videos += 1
            items_out.append(
                {
                    **raw,
                    "pack_id": pack["id"],
                    "pack_name": pack["name"],
                    "factory_name": spec.name if spec else fid,
                    "already_pinned": is_pinned,
                    "matches_studio": matches_studio,
                }
            )
        packs_out.append(
            {
                "id": pack["id"],
                "name": pack["name"],
                "tagline": pack["tagline"],
                "accent": pack["accent"],
                "total_count": len(items_out),
                "pinned_count": pack_pinned,
                "remaining_count": len(items_out) - pack_pinned,
                "items": items_out,
            }
        )

    return {
        "packs": packs_out,
        "total_videos": total_videos,
        "total_pinned": total_pinned,
        "remaining_total": total_videos - total_pinned,
        "studio_match_count": studio_match_count,
    }


def install_curated_videos(
    db: Session,
    *,
    pack_id: Optional[str] = None,
    youtube_ids: Optional[list[str]] = None,
) -> dict[str, Any]:
    """Idempotently pin selected (or all) curated YouTube videos without external HTTP calls."""
    existing_ids = set(
        db.scalars(select(StudioVideo.youtube_id).where(StudioVideo.youtube_id != "")).all()
    )
    requested_ids = {str(x).strip() for x in (youtube_ids or []) if str(x).strip()}
    target_pack = (pack_id or "").strip()

    candidates: list[dict[str, str]] = []
    for pack, item in _all_curated_items():
        if requested_ids and item["youtube_id"] not in requested_ids:
            continue
        if target_pack and target_pack != "all" and pack["id"] != target_pack:
            continue
        candidates.append(item)

    if (requested_ids or (target_pack and target_pack != "all")) and not candidates:
        raise ValueError("No matching curated videos or pack found.")

    now = datetime.now(timezone.utc)
    inserted_rows: list[StudioVideo] = []
    skipped_count = 0

    for item in candidates:
        yt_id = item["youtube_id"]
        if yt_id in existing_ids:
            skipped_count += 1
            continue
        existing_ids.add(yt_id)
        row = StudioVideo(
            factory_id=item["factory_id"],
            context_key=item["context_key"],
            context_title=item["context_title"],
            kind="youtube",
            title=item["title"][:240],
            description=item["curator_note"],
            source_url=item["url"],
            youtube_id=yt_id,
            channel_name=item["channel_name"],
            thumbnail_url=item["thumbnail_url"],
            start_seconds=0,
            status="ready",
            created_at=now,
            updated_at=now,
        )
        db.add(row)
        inserted_rows.append(row)

    if inserted_rows:
        db.commit()
        for row in inserted_rows:
            db.refresh(row)

    return {
        "inserted_rows": inserted_rows,
        "installed_count": len(inserted_rows),
        "skipped_count": skipped_count,
    }
