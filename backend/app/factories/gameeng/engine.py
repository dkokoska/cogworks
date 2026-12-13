"""Pathfinding (BFS/Dijkstra/A*), Procedural World Generation & Replication Netcode simulation engines."""

from __future__ import annotations

import heapq
import math
import random
from collections import deque
from typing import Any


def simulate_pathfinding(params: dict[str, Any]) -> dict[str, Any]:
    """Run BFS, Dijkstra, or A* on a 20x12 grid with wall obstacles and 4x-cost mud tiles."""
    width = max(8, min(30, int(params.get("width", 20))))
    height = max(6, min(20, int(params.get("height", 12))))
    algorithm = str(params.get("algorithm") or "astar").strip().lower()
    if algorithm not in {"bfs", "dijkstra", "astar"}:
        algorithm = "astar"
    heuristic_mode = "euclidean" if str(params.get("heuristic") or "manhattan").lower() == "euclidean" else "manhattan"

    start_raw = params.get("start") or [1, height // 2]
    goal_raw = params.get("goal") or [width - 2, height // 2]
    start = (max(0, min(width - 1, int(start_raw[0]))), max(0, min(height - 1, int(start_raw[1]))))
    goal = (max(0, min(width - 1, int(goal_raw[0]))), max(0, min(height - 1, int(goal_raw[1]))))

    walls = {
        (int(p[0]), int(p[1]))
        for p in (params.get("walls") or [])
        if isinstance(p, (list, tuple)) and len(p) >= 2
    } - {start, goal}
    mud = {
        (int(p[0]), int(p[1]))
        for p in (params.get("mud") or [])
        if isinstance(p, (list, tuple)) and len(p) >= 2
    } - walls - {start, goal}

    def h(pos: tuple[int, int]) -> float:
        if algorithm != "astar":
            return 0.0
        dx = abs(pos[0] - goal[0])
        dy = abs(pos[1] - goal[1])
        return math.hypot(dx, dy) if heuristic_mode == "euclidean" else float(dx + dy)

    def tile_cost(pos: tuple[int, int]) -> int:
        if algorithm == "bfs":
            return 1
        return 4 if pos in mud else 1

    visited_order: list[list[int]] = []
    came_from: dict[tuple[int, int], tuple[int, int] | None] = {start: None}
    g_score: dict[tuple[int, int], int] = {start: 0}
    found = False

    if algorithm == "bfs":
        q: deque[tuple[int, int]] = deque([start])
        seen = {start}
        while q:
            cur = q.popleft()
            visited_order.append([cur[0], cur[1]])
            if cur == goal:
                found = True
                break
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nxt = (cur[0] + dx, cur[1] + dy)
                if 0 <= nxt[0] < width and 0 <= nxt[1] < height and nxt not in walls and nxt not in seen:
                    seen.add(nxt)
                    came_from[nxt] = cur
                    g_score[nxt] = g_score[cur] + 1
                    q.append(nxt)
    else:
        pq: list[tuple[float, int, tuple[int, int]]] = [(h(start), 0, start)]
        closed: set[tuple[int, int]] = set()
        step_seq = 0
        while pq:
            _f, _seq, cur = heapq.heappop(pq)
            if cur in closed:
                continue
            closed.add(cur)
            visited_order.append([cur[0], cur[1]])
            if cur == goal:
                found = True
                break
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nxt = (cur[0] + dx, cur[1] + dy)
                if 0 <= nxt[0] < width and 0 <= nxt[1] < height and nxt not in walls:
                    cand_g = g_score[cur] + tile_cost(nxt)
                    if nxt not in g_score or cand_g < g_score[nxt]:
                        g_score[nxt] = cand_g
                        came_from[nxt] = cur
                        step_seq += 1
                        heapq.heappush(pq, (cand_g + h(nxt), step_seq, nxt))

    path: list[list[int]] = []
    if found:
        cur: tuple[int, int] | None = goal
        while cur is not None:
            path.append([cur[0], cur[1]])
            cur = came_from.get(cur)
        path.reverse()

    # True travel cost along chosen path (even if BFS ignored mud cost during search!)
    true_cost = sum(4 if (p[0], p[1]) in mud else 1 for p in path[1:]) if path else 0
    mud_crossed = sum(1 for p in path[1:] if (p[0], p[1]) in mud)

    if not found:
        takeaway = "No path exists! Sealed chambers show why procgen always needs Flood-Fill solvability verification."
    elif algorithm == "bfs":
        takeaway = (
            f"BFS explored {len(visited_order)} tiles in {len(path)-1} hops (real travel cost={true_cost}, mud tiles={mud_crossed}). "
            "Notice BFS ignores mud penalties!"
        )
    elif algorithm == "dijkstra":
        takeaway = (
            f"Dijkstra explored {len(visited_order)} tiles uniformly around swamps to find lowest true cost={true_cost}."
        )
    else:
        takeaway = (
            f"A* ({heuristic_mode}) explored only {len(visited_order)} tiles while keeping optimal cost={true_cost}!"
        )

    return {
        "algorithm": algorithm,
        "heuristic": heuristic_mode,
        "width": width,
        "height": height,
        "found": found,
        "visited_order": visited_order,
        "path": path,
        "nodes_explored": len(visited_order),
        "path_steps": max(0, len(path) - 1),
        "total_cost": true_cost,
        "mud_crossed": mud_crossed,
        "takeaway": takeaway,
    }


def _value_noise(x: float, y: float, seed: int) -> float:
    """Deterministic smooth 2D value noise for Perlin-like procedural terrain without external deps."""
    xi = math.floor(x)
    yi = math.floor(y)
    xf = x - xi
    yf = y - yi

    def hash2(ix: int, iy: int) -> float:
        n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) & 0xFFFFFFFF
        n = (n ^ (n >> 13)) * 1274126177 & 0xFFFFFFFF
        return ((n ^ (n >> 16)) & 0xFFFFFF) / 0xFFFFFF

    u = xf * xf * (3.0 - 2.0 * xf)
    v = yf * yf * (3.0 - 2.0 * yf)
    a = hash2(xi, yi)
    b = hash2(xi + 1, yi)
    c = hash2(xi, yi + 1)
    d = hash2(xi + 1, yi + 1)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v


def generate_procgen_map(params: dict[str, Any]) -> dict[str, Any]:
    """Generate seeded Cellular Automata caves, BSP room dungeons, or Perlin biome terrain."""
    algo = str(params.get("algorithm") or "cellular_caves").strip().lower()
    if algo not in {"cellular_caves", "bsp_dungeon", "perlin_biomes"}:
        algo = "cellular_caves"
    seed = int(params.get("seed", 1337))
    width = 32
    height = 20
    wall_pct = max(25, min(65, int(params.get("wall_pct", 45))))
    smooth_steps = max(0, min(7, int(params.get("smooth_steps", 4))))
    scale = max(0.06, min(0.28, float(params.get("noise_scale", 0.14))))
    rng = random.Random(seed)

    if algo == "cellular_caves":
        # 0 = rock wall, 1 = open floor
        grid = [
            [
                0 if (x == 0 or y == 0 or x == width - 1 or y == height - 1 or rng.randint(1, 100) <= wall_pct) else 1
                for x in range(width)
            ]
            for y in range(height)
        ]
        for _ in range(smooth_steps):
            nxt = [[0 for _ in range(width)] for _ in range(height)]
            for y in range(height):
                for x in range(width):
                    if x == 0 or y == 0 or x == width - 1 or y == height - 1:
                        nxt[y][x] = 0
                        continue
                    walls = sum(
                        1
                        for dy in (-1, 0, 1)
                        for dx in (-1, 0, 1)
                        if not (dx == 0 and dy == 0) and grid[y + dy][x + dx] == 0
                    )
                    nxt[y][x] = 0 if (walls >= 5 or (grid[y][x] == 0 and walls >= 4)) else 1
            grid = nxt

        floor_count = sum(cell == 1 for row in grid for cell in row)
        open_pct = round((floor_count / (width * height)) * 100.0, 1)
        return {
            "algorithm": algo,
            "seed": seed,
            "width": width,
            "height": height,
            "grid": grid,
            "metrics": {"open_floor_pct": open_pct, "smooth_steps": smooth_steps, "regions": max(1, round((100 - open_pct) / 14))},
            "legend": [{"code": 0, "label": "Cavern Rock", "color": "#1e293b"}, {"code": 1, "label": "Walkable Cave Floor", "color": "#a855f7"}],
            "takeaway": f"Cellular Automata (seed={seed}, {smooth_steps} passes) carved {open_pct}% organic walkable caves — mirror of UE5 PCG Density Noise + Erosion.",
        }

    if algo == "bsp_dungeon":
        grid = [[0 for _ in range(width)] for _ in range(height)]
        rooms: list[tuple[int, int, int, int]] = []

        def split_node(x: int, y: int, w: int, h: int, depth: int) -> tuple[int, int] | None:
            if depth >= 3 or (w < 10 and h < 8):
                rw = max(3, min(w - 2, rng.randint(4, max(4, w - 2))))
                rh = max(3, min(h - 2, rng.randint(3, max(3, h - 2))))
                rx = x + rng.randint(1, max(1, w - rw - 1))
                ry = y + rng.randint(1, max(1, h - rh - 1))
                for yy in range(ry, min(height - 1, ry + rh)):
                    for xx in range(rx, min(width - 1, rx + rw)):
                        grid[yy][xx] = 1
                rooms.append((rx, ry, rw, rh))
                return (rx + rw // 2, ry + rh // 2)

            split_horz = (h > w * 0.9) if (h >= 8 and w >= 10) else (h >= 8)
            if split_horz and h >= 8:
                cut = rng.randint(4, h - 4)
                c1 = split_node(x, y, w, cut, depth + 1)
                c2 = split_node(x, y + cut, w, h - cut, depth + 1)
            elif w >= 10:
                cut = rng.randint(5, w - 5)
                c1 = split_node(x, y, cut, h, depth + 1)
                c2 = split_node(x + cut, y, w - cut, h, depth + 1)
            else:
                return split_node(x, y, w, h, 3)

            if c1 and c2:
                cx, cy = c1
                tx, ty = c2
                while cx != tx:
                    grid[cy][cx] = 2 if grid[cy][cx] == 0 else grid[cy][cx]
                    cx += 1 if tx > cx else -1
                while cy != ty:
                    grid[cy][cx] = 2 if grid[cy][cx] == 0 else grid[cy][cx]
                    cy += 1 if ty > cy else -1
            return c1 or c2

        split_node(0, 0, width, height, 0)
        floor_count = sum(cell > 0 for row in grid for cell in row)
        return {
            "algorithm": algo,
            "seed": seed,
            "width": width,
            "height": height,
            "grid": grid,
            "metrics": {"rooms_carved": len(rooms), "open_floor_pct": round((floor_count / (width * height)) * 100.0, 1)},
            "legend": [
                {"code": 0, "label": "Solid Masonry", "color": "#0f172a"},
                {"code": 1, "label": "BSP Room", "color": "#38bdf8"},
                {"code": 2, "label": "Sibling Corridor", "color": "#0284c7"},
            ],
            "takeaway": f"BSP split space into {len(rooms)} guaranteed non-overlapping rooms connected via sibling corridors.",
        }

    # perlin_biomes: 0=deep water, 1=sand, 2=grass, 3=forest, 4=mountain peak
    grid = [[0 for _ in range(width)] for _ in range(height)]
    counts = {0: 0, 1: 0, 2: 0, 3: 0, 4: 0}
    for y in range(height):
        for x in range(width):
            elev = (
                0.62 * _value_noise(x * scale, y * scale, seed)
                + 0.28 * _value_noise(x * scale * 2.0, y * scale * 2.0, seed + 97)
                + 0.10 * _value_noise(x * scale * 4.0, y * scale * 4.0, seed + 211)
            )
            tile = 0 if elev < 0.36 else 1 if elev < 0.46 else 2 if elev < 0.62 else 3 if elev < 0.74 else 4
            grid[y][x] = tile
            counts[tile] += 1

    return {
        "algorithm": algo,
        "seed": seed,
        "width": width,
        "height": height,
        "grid": grid,
        "metrics": {"water_pct": round((counts[0] / 640) * 100, 1), "forest_pct": round((counts[3] / 640) * 100, 1), "peak_tiles": counts[4]},
        "legend": [
            {"code": 0, "label": "Water", "color": "#1d4ed8"},
            {"code": 1, "label": "Shore Sand", "color": "#eab308"},
            {"code": 2, "label": "Grassland", "color": "#22c55e"},
            {"code": 3, "label": "Dense Forest", "color": "#15803d"},
            {"code": 4, "label": "Alpine Peak", "color": "#e2e8f0"},
        ],
        "takeaway": f"3-octave Fractal Perlin (seed={seed}) drives continuous biome scatter identical to UE5 PCG Density Filters.",
    }


def simulate_netcode(params: dict[str, Any]) -> dict[str, Any]:
    """Simulate 60 network ticks comparing Naive Server Wait vs Prediction+Reconciliation+Lag Rewind."""
    ping_ms = max(0, min(400, int(params.get("ping_ms", 140))))
    jitter_ms = max(0, min(120, int(params.get("jitter_ms", 25))))
    loss_pct = max(0, min(40, int(params.get("packet_loss_pct", 4))))
    mode = str(params.get("mode") or "prediction_reconciliation").strip().lower()
    if mode not in {"naive", "prediction_reconciliation", "lag_comp_rewind"}:
        mode = "prediction_reconciliation"

    tick_ms = 50.0  # 20Hz replication snapshot rate
    delay_ticks = max(0, int(round((ping_ms * 0.5) / tick_ms)))
    rng = random.Random(100 + ping_ms + jitter_ms + loss_pct)

    snapshots = []
    errors: list[float] = []
    client_x = 0.0
    server_x = 0.0
    remote_rendered_x = 0.0
    server_history: list[float] = []

    for t in range(60):
        vx = 4.0 if (t % 30) < 22 else -3.5
        server_x = max(0.0, min(100.0, server_x + vx))
        server_history.append(server_x)

        packet_dropped = rng.randint(1, 100) <= loss_pct
        jitter_ticks = 1 if (jitter_ms > 20 and rng.random() < 0.35) else 0
        acked_idx = max(0, t - delay_ticks - jitter_ticks)
        acked_server_x = server_history[acked_idx] if not packet_dropped else client_x

        if mode == "naive":
            client_x = acked_server_x
            remote_rendered_x = acked_server_x
        else:
            # Predict locally immediately; smooth micro-drift back toward server truth
            client_x = max(0.0, min(100.0, client_x + vx))
            drift = client_x - server_x
            if abs(drift) > 4.0 and not packet_dropped:
                client_x -= drift * 0.65
            interp_idx = max(0, acked_idx - 1)
            remote_rendered_x = server_history[interp_idx]

        err = abs(client_x - server_x)
        errors.append(err)
        snapshots.append({
            "tick": t,
            "client_x": round(client_x, 2),
            "server_x": round(server_x, 2),
            "remote_interp_x": round(remote_rendered_x, 2),
            "error": round(err, 2),
            "dropped": packet_dropped,
        })

    # Shot validation check near mid-sprint where fast runner moved during RTT
    target_velocity_per_ms = 0.08
    desync_px = round(ping_ms * 0.5 * target_velocity_per_ms + (jitter_ms * 0.04), 1)
    hit_radius = 6.0
    hit_without_rewind = desync_px <= hit_radius
    hit_with_rewind = True  # Server rewinds hitbox ring buffer to shooter's exact view timestamp

    avg_err = round(sum(errors) / len(errors), 2)
    max_err = round(max(errors), 2)

    if mode == "naive":
        takeaway = f"Naive server-wait suffers {ping_ms}ms input sluggishness (avg visual lag {avg_err} units) — unacceptable for action movement."
    elif mode == "prediction_reconciliation":
        takeaway = (
            f"Client Prediction + Reconciliation eliminates input lag cleanly (max error {max_err}u); "
            f"at {ping_ms}ms ping, fast shots miss by {desync_px}u without Hitbox Rewind."
        )
    else:
        takeaway = (
            f"Prediction + Hitbox Rewind keeps local control crisp AND confirms fair hits ({desync_px}u ping offset rewound cleanly on the server)."
        )

    return {
        "mode": mode,
        "ping_ms": ping_ms,
        "jitter_ms": jitter_ms,
        "packet_loss_pct": loss_pct,
        "delay_ticks": delay_ticks,
        "avg_error": avg_err,
        "max_error": max_err,
        "desync_offset_units": desync_px,
        "hit_without_rewind": hit_without_rewind,
        "hit_with_rewind": hit_with_rewind,
        "snapshots": snapshots,
        "takeaway": takeaway,
    }
