"""Deterministic simulation helpers for Computer Architecture, Memory & C++ Systems."""

from __future__ import annotations

from typing import Any


def inspect_bits_int(value: int = 42, bits: int = 8) -> dict[str, Any]:
    """Return unsigned vs two's-complement interpretation and hexadecimal representation."""
    width = 8 if bits <= 8 else 16
    mask = (1 << width) - 1
    masked = int(value) & mask
    sign_bit = 1 << (width - 1)
    signed = masked - (1 << width) if (masked & sign_bit) else masked
    return {
        "width_bits": width,
        "unsigned": masked,
        "signed_twos": signed,
        "binary": format(masked, f"0{width}b"),
        "hex": f"0x{masked:0{width // 4}X}",
    }


def simulate_cache_traversal(order: str = "row_major", matrix_n: int = 8, line_elems: int = 4) -> dict[str, Any]:
    """Compare L1 spatial cache-line hits between row-major vs column-major matrix scans."""
    n = max(4, min(32, int(matrix_n)))
    line = max(2, min(16, int(line_elems)))
    total_reads = n * n
    if order == "row_major":
        lines_per_row = (n + line - 1) // line
        misses = n * lines_per_row
    else:
        # Column stride jumps across non-adjacent cache lines on every read when line <= n
        misses = total_reads if n >= line else (total_reads + 1) // 2
    hits = max(0, total_reads - misses)
    hit_rate_pct = (hits / max(1, total_reads)) * 100.0
    est_cycles = hits * 4 + misses * 140
    return {
        "order": order,
        "matrix_n": n,
        "line_elems": line,
        "total_reads": total_reads,
        "cache_hits": hits,
        "cache_misses": misses,
        "hit_rate_pct": round(hit_rate_pct, 1),
        "estimated_cycles": est_cycles,
    }


def simulate_frame_pacing(mode: str = "raii_cpp", alloc_kb_per_frame: int = 256) -> dict[str, Any]:
    """Compare C++ RAII deterministic cleanup vs managed Stop-the-World GC pause frames (16.6ms budget)."""
    alloc = max(16, min(4096, int(alloc_kb_per_frame)))
    base_ms = 6.5 if mode == "raii_cpp" else 8.2
    frames = []
    threshold_kb = 1200
    heap_used = 0
    for f in range(1, 31):
        dt_ms = base_ms + ((f * 7) % 5) * 0.35
        gc_pause = False
        if mode != "raii_cpp":
            heap_used += alloc
            if heap_used >= threshold_kb:
                dt_ms += 14.5 + (alloc / 512.0)
                heap_used = 120
                gc_pause = True
        frames.append(
            {
                "frame": f,
                "frame_ms": round(dt_ms, 2),
                "over_16ms": dt_ms > 16.67,
                "gc_pause": gc_pause,
            }
        )
    max_ms = max(x["frame_ms"] for x in frames)
    hitches = sum(1 for x in frames if x["over_16ms"])
    return {
        "mode": mode,
        "alloc_kb_per_frame": alloc,
        "frames": frames,
        "max_frame_ms": round(max_ms, 2),
        "hitches_over_16ms": hitches,
    }
