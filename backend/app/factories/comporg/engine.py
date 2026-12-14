"""Deterministic physics & architecture engines for Digital Logic, Silicon & Computer Organization."""

from __future__ import annotations

from typing import Any


def _bit(val: int) -> int:
    return 1 if int(val) else 0


def _eval_gate(gate: str, a: int, b: int) -> tuple[int, int | None]:
    g = gate.upper()
    if g == "NAND":
        return (0 if (a & b) else 1), None
    if g == "NOR":
        return (0 if (a | b) else 1), None
    if g == "AND":
        return (a & b), None
    if g == "OR":
        return (a | b), None
    if g in ("XOR", "NAND_XOR"):
        return (a ^ b), None
    if g == "HALF_ADDER":
        return (a ^ b), (a & b)
    return (0 if (a & b) else 1), None


def simulate_cmos_gate(
    gate: str = "NAND",
    a: int = 1,
    b: int = 1,
    c: int = 0,
    vdd_v: float = 1.0,
    freq_ghz: float = 3.0,
    alpha: float = 0.2,
    cap_ff: float = 4.0,
) -> dict[str, Any]:
    """Evaluate CMOS transistor conduction, truth table, delay & dynamic switching power P = α C V² f."""
    g = (gate or "NAND").upper()
    supported = {"NAND", "NOR", "XOR", "AND", "OR", "HALF_ADDER", "NAND_XOR"}
    if g not in supported:
        g = "NAND"
    a_b = _bit(a)
    b_b = _bit(b)
    c_b = _bit(c)
    vdd = max(0.4, min(3.3, float(vdd_v)))
    freq = max(0.1, min(6.5, float(freq_ghz)))
    act = max(0.01, min(1.0, float(alpha)))
    cap = max(0.5, min(50.0, float(cap_ff)))

    out, carry = _eval_gate(g, a_b, b_b)

    truth_table: list[dict[str, Any]] = []
    for row_a in (0, 1):
        for row_b in (0, 1):
            r_out, r_carry = _eval_gate(g, row_a, row_b)
            truth_table.append(
                {
                    "a": row_a,
                    "b": row_b,
                    "out": r_out,
                    "carry": r_carry,
                    "active": row_a == a_b and row_b == b_b,
                }
            )

    # Transistor-level CMOS network description
    pmos_on = [a_b == 0, b_b == 0]
    nmos_on = [a_b == 1, b_b == 1]

    if g == "NAND":
        pull_up_topology = "Parallel PMOS (P_A || P_B → VDD)"
        pull_down_topology = "Series NMOS (N_A — N_B → GND)"
        nand_equiv = 1
        delay_ps = round(14.0 / max(0.55, vdd), 2)
        transistor_count = 4
    elif g == "NOR":
        pull_up_topology = "Series PMOS (P_A — P_B → VDD)"
        pull_down_topology = "Parallel NMOS (N_A || N_B → GND)"
        nand_equiv = 1
        delay_ps = round(18.0 / max(0.55, vdd), 2)
        transistor_count = 4
    elif g == "AND":
        pull_up_topology = "NAND (2 PMOS || 2 NMOS) + Inverter Stage"
        pull_down_topology = "2-Stage Complementary CMOS"
        nand_equiv = 2
        delay_ps = round(26.0 / max(0.55, vdd), 2)
        transistor_count = 6
    elif g == "OR":
        pull_up_topology = "NOR + Inverter Output Buffer"
        pull_down_topology = "2-Stage Complementary CMOS"
        nand_equiv = 3
        delay_ps = round(29.0 / max(0.55, vdd), 2)
        transistor_count = 6
    elif g == "HALF_ADDER":
        pull_up_topology = "XOR Sum Network + NAND-INV Carry Network"
        pull_down_topology = "Sum = A⊕B | Carry = A·B"
        nand_equiv = 5
        delay_ps = round(38.0 / max(0.55, vdd), 2)
        transistor_count = 16
    elif g == "NAND_XOR":
        pull_up_topology = "4 Universal NANDs: u1=NAND(A,B), u2=NAND(A,u1), u3=NAND(B,u1), out=NAND(u2,u3)"
        pull_down_topology = "100% Universal NAND-only Mesh (16 FETs)"
        nand_equiv = 4
        delay_ps = round(42.0 / max(0.55, vdd), 2)
        transistor_count = 16
    else:  # XOR
        pull_up_topology = "12-FET Static Transmission / Dual-Rail CMOS XOR"
        pull_down_topology = "Balanced Pull-Up & Pull-Down XOR Tree"
        nand_equiv = 4
        delay_ps = round(34.0 / max(0.55, vdd), 2)
        transistor_count = 12

    transistors = [
        {"name": "PMOS_A", "type": "PMOS (Pull-Up)", "conducting": pmos_on[0], "gate_in": a_b},
        {"name": "PMOS_B", "type": "PMOS (Pull-Up)", "conducting": pmos_on[1], "gate_in": b_b},
        {"name": "NMOS_A", "type": "NMOS (Pull-Down)", "conducting": nmos_on[0], "gate_in": a_b},
        {"name": "NMOS_B", "type": "NMOS (Pull-Down)", "conducting": nmos_on[1], "gate_in": b_b},
    ]

    # P_dyn = alpha * C(F) * V^2 * f(Hz) -> in uW:
    # cap(fF)=1e-15 F, freq(GHz)=1e9 Hz => C * f = 1e-6 -> directly uW!
    p_dyn_uw = round(act * cap * (vdd**2) * freq * nand_equiv, 3)
    # Relative energy scaling factor vs 1.0V nominal
    voltage_ratio = round((vdd / 1.0) ** 2, 3)

    if g == "NAND_XOR":
        u1 = 0 if (a_b & b_b) else 1
        u2 = 0 if (a_b & u1) else 1
        u3 = 0 if (b_b & u1) else 1
        nand_chain = {"u1": u1, "u2": u2, "u3": u3, "out": 0 if (u2 & u3) else 1}
    else:
        nand_chain = None

    insight = (
        f"{g}({a_b},{b_b}) = {out}"
        + (f" (Carry={carry})" if carry is not None else "")
        + f". At Vdd={vdd:.2f}V and f={freq:.1f}GHz, dynamic switching power P = α·C·V²·f = {p_dyn_uw:.2f} µW "
        + f"({voltage_ratio:.2f}× quadratic voltage scaling vs 1.0V). Static CMOS draws ~0 steady current because pull-up & pull-down paths never short VDD→GND simultaneously."
    )

    return {
        "gate": g,
        "a": a_b,
        "b": b_b,
        "c": c_b,
        "out": out,
        "carry": carry,
        "truth_table": truth_table,
        "pull_up_topology": pull_up_topology,
        "pull_down_topology": pull_down_topology,
        "transistors": transistors,
        "transistor_count": transistor_count,
        "nand_equiv": nand_equiv,
        "nand_chain": nand_chain,
        "delay_ps": delay_ps,
        "vdd_v": vdd,
        "freq_ghz": freq,
        "alpha": act,
        "cap_ff": cap,
        "power_dyn_uw": p_dyn_uw,
        "voltage_ratio_vs_1v": voltage_ratio,
        "insight": insight,
    }


def _to_signed_4bit(val: int) -> int:
    val &= 0xF
    return val - 16 if (val & 0x8) else val


def simulate_alu_4bit(
    a: int = 7,
    b: int = 1,
    op: str = "ADD",
    signed_mode: bool = True,
) -> dict[str, Any]:
    """Simulate a 4-bit ripple-carry ALU with full-adder trace and Z/N/C/V status flags."""
    operation = (op or "ADD").upper()
    if operation not in {"ADD", "SUB", "AND", "OR", "XOR", "SHL"}:
        operation = "ADD"

    if signed_mode:
        a_clamped = max(-8, min(7, int(a)))
        b_clamped = max(-8, min(7, int(b)))
        a_u = a_clamped & 0xF
        b_u = b_clamped & 0xF
    else:
        a_u = max(0, min(15, int(a)))
        b_u = max(0, min(15, int(b)))

    stages: list[dict[str, int]] = []
    carry_out = 0
    overflow = 0

    if operation in ("ADD", "SUB"):
        is_sub = operation == "SUB"
        cin = 1 if is_sub else 0
        b_eff = (~b_u) & 0xF if is_sub else b_u
        res_u = 0
        c3 = 0
        c4 = 0
        for bit_idx in range(4):
            a_bit = (a_u >> bit_idx) & 1
            b_bit = (b_eff >> bit_idx) & 1
            s_bit = a_bit ^ b_bit ^ cin
            cout = (a_bit & b_bit) | (a_bit & cin) | (b_bit & cin)
            stages.append(
                {
                    "bit": bit_idx,
                    "a_bit": a_bit,
                    "b_eff_bit": b_bit,
                    "cin": cin,
                    "sum_bit": s_bit,
                    "cout": cout,
                }
            )
            res_u |= s_bit << bit_idx
            if bit_idx == 2:
                c3 = cout
            if bit_idx == 3:
                c4 = cout
            cin = cout
        carry_out = c4
        overflow = c3 ^ c4
    elif operation == "AND":
        res_u = a_u & b_u
    elif operation == "OR":
        res_u = a_u | b_u
    elif operation == "XOR":
        res_u = a_u ^ b_u
    else:  # SHL
        carry_out = (a_u >> 3) & 1
        res_u = (a_u << 1) & 0xF
        overflow = ((a_u >> 3) & 1) ^ ((res_u >> 3) & 1)

    if not stages:
        for bit_idx in range(4):
            stages.append(
                {
                    "bit": bit_idx,
                    "a_bit": (a_u >> bit_idx) & 1,
                    "b_eff_bit": (b_u >> bit_idx) & 1,
                    "cin": 0,
                    "sum_bit": (res_u >> bit_idx) & 1,
                    "cout": 0,
                }
            )

    signed_a = _to_signed_4bit(a_u)
    signed_b = _to_signed_4bit(b_u)
    signed_res = _to_signed_4bit(res_u)

    flag_z = 1 if res_u == 0 else 0
    flag_n = 1 if ((res_u >> 3) & 1) else 0
    flag_c = int(carry_out)
    flag_v = int(overflow)

    if flag_v:
        overflow_explanation = (
            f"Signed Two's-Complement OVERFLOW (V = c3 ⊕ c4 = 1)! "
            f"4-bit signed arithmetic wraps inside [-8, +7], so {signed_a} {operation} {signed_b} wraps to {signed_res} (0b{res_u:04b})."
        )
    elif flag_c and operation == "ADD":
        overflow_explanation = (
            f"Unsigned carry-out C=1 occurred (sum > 15 -> wraps mod 16 to {res_u}), "
            f"while signed arithmetic stayed valid (V=0: {signed_a} + {signed_b} = {signed_res})."
        )
    else:
        overflow_explanation = (
            f"No signed overflow (V=0). Signed value: {signed_res} | Unsigned value: {res_u}."
        )

    return {
        "op": operation,
        "signed_mode": signed_mode,
        "a_unsigned": a_u,
        "b_unsigned": b_u,
        "a_signed": signed_a,
        "b_signed": signed_b,
        "a_bin": f"{a_u:04b}",
        "b_bin": f"{b_u:04b}",
        "result_unsigned": res_u,
        "result_signed": signed_res,
        "result_bin": f"{res_u:04b}",
        "flags": {"Z": flag_z, "N": flag_n, "C": flag_c, "V": flag_v},
        "stages": stages,
        "overflow_explanation": overflow_explanation,
        "insight": f"{operation}: 0b{a_u:04b} ({signed_a if signed_mode else a_u}) & 0b{b_u:04b} ({signed_b if signed_mode else b_u}) -> 0b{res_u:04b} (Flags Z={flag_z} N={flag_n} C={flag_c} V={flag_v}).",
    }


_PIPELINE_PROGRAMS: dict[str, dict[str, Any]] = {
    "raw_alu": {
        "label": "RAW ALU→ALU Data Hazard Chain",
        "description": "Every instruction depends immediately on the prior ALU register write (R1 then R4). Hardware EX→EX / MEM→EX forwarding eliminates all pipeline stalls!",
        "instructions": [
            {"id": "I1", "asm": "ADD R1, R2, R3", "rd": "R1", "rs": ["R2", "R3"], "is_load": False, "is_branch": False},
            {"id": "I2", "asm": "SUB R4, R1, R5", "rd": "R4", "rs": ["R1", "R5"], "is_load": False, "is_branch": False},
            {"id": "I3", "asm": "AND R6, R1, R7", "rd": "R6", "rs": ["R1", "R7"], "is_load": False, "is_branch": False},
            {"id": "I4", "asm": "OR  R8, R4, R9", "rd": "R8", "rs": ["R4", "R9"], "is_load": False, "is_branch": False},
        ],
    },
    "load_use": {
        "label": "Load-Use Hazard (Memory Latency Wall)",
        "description": "LW writes R1 only at the end of MEM. Even with full forwarding, the immediately following ADD must inject 1 mandatory Load-Use stall bubble (or compiler schedules independent work).",
        "instructions": [
            {"id": "I1", "asm": "LW  R1, 0(R2)", "rd": "R1", "rs": ["R2"], "is_load": True, "is_branch": False},
            {"id": "I2", "asm": "ADD R3, R1, R4", "rd": "R3", "rs": ["R1", "R4"], "is_load": False, "is_branch": False},
            {"id": "I3", "asm": "SUB R5, R3, R6", "rd": "R5", "rs": ["R3", "R6"], "is_load": False, "is_branch": False},
            {"id": "I4", "asm": "SW  R5, 4(R2)", "rd": None, "rs": ["R5", "R2"], "is_load": False, "is_branch": False},
        ],
    },
    "branch_hazard": {
        "label": "Control Hazard (Taken Branch & Speculative Flush)",
        "description": "BEQ resolves taken in EX (Cycle 3). Without a dynamic Branch Target Buffer (BTB), two wrongly fetched sequential instructions get squashed (FLUSHED)!",
        "instructions": [
            {"id": "I1", "asm": "BEQ R1, R2, +8", "rd": None, "rs": ["R1", "R2"], "is_load": False, "is_branch": True},
            {"id": "I2", "asm": "ADD R3, R4, R5 [seq]", "rd": "R3", "rs": ["R4", "R5"], "is_load": False, "is_branch": False, "speculative": True},
            {"id": "I3", "asm": "SUB R6, R7, R8 [seq]", "rd": "R6", "rs": ["R7", "R8"], "is_load": False, "is_branch": False, "speculative": True},
            {"id": "I4", "asm": "XOR R9, R1, R10 [tgt]", "rd": "R9", "rs": ["R1", "R10"], "is_load": False, "is_branch": False, "is_target": True},
        ],
    },
    "independent": {
        "label": "Ideal Independent Parallel Mix",
        "description": "Zero true RAW register dependencies and zero taken branches—steady-state throughput converges straight toward 1.0 instruction per cycle (CPI = 1.0).",
        "instructions": [
            {"id": "I1", "asm": "ADD R1, R2, R3", "rd": "R1", "rs": ["R2", "R3"], "is_load": False, "is_branch": False},
            {"id": "I2", "asm": "SUB R4, R5, R6", "rd": "R4", "rs": ["R5", "R6"], "is_load": False, "is_branch": False},
            {"id": "I3", "asm": "AND R7, R8, R9", "rd": "R7", "rs": ["R8", "R9"], "is_load": False, "is_branch": False},
            {"id": "I4", "asm": "OR  R10, R11, R12", "rd": "R10", "rs": ["R11", "R12"], "is_load": False, "is_branch": False},
        ],
    },
}


def simulate_risc_pipeline(
    program_id: str = "raw_alu",
    forwarding: bool = True,
    branch_predictor: str = "dynamic",
) -> dict[str, Any]:
    """Simulate a 5-stage RISC pipeline (IF-ID-EX-MEM-WB) with data forwarding and branch speculation."""
    pid = program_id if program_id in _PIPELINE_PROGRAMS else "raw_alu"
    pred = branch_predictor if branch_predictor in {"none", "static_not_taken", "dynamic"} else "dynamic"
    prog = _PIPELINE_PROGRAMS[pid]
    raw_insts = prog["instructions"]

    forwarding_paths: list[dict[str, Any]] = []
    grid_rows: list[dict[str, Any]] = []
    total_stalls = 0
    total_flushes = 0

    if pid == "branch_hazard":
        # Explicit cycle schedule for taken BEQ resolved in Cycle 3 (EX)
        if pred == "dynamic":
            # Correct dynamic prediction: I1 executes, target I4 begins right after in cycle 2!
            executed = [raw_insts[0], raw_insts[3]]
            row0 = ["IF", "ID", "EX", "MEM", "WB", "", ""]
            row1 = ["", "IF", "ID", "EX", "MEM", "WB", ""]
            grid_rows = [
                {"id": raw_insts[0]["id"], "asm": raw_insts[0]["asm"], "status": "Executed", "stages": row0},
                {"id": raw_insts[1]["id"], "asm": raw_insts[1]["asm"], "status": "Skipped (BTB Hit)", "stages": ["", "", "", "", "", "", ""]},
                {"id": raw_insts[2]["id"], "asm": raw_insts[2]["asm"], "status": "Skipped (BTB Hit)", "stages": ["", "", "", "", "", "", ""]},
                {"id": raw_insts[3]["id"], "asm": raw_insts[3]["asm"], "status": "Executed", "stages": row1},
            ]
            total_cycles = 6
            executed_count = len(executed)
            forwarding_paths.append({"cycle": 1, "from_inst": "BTB", "to_inst": "I4", "path": "IF BTB predicted target PC (+8) with 0 squash bubbles"})
        else:
            # Mispredicted (static not taken or none): fetches I2 & I3 speculatively, flushes both at Cycle 3!
            total_flushes = 2
            total_cycles = 8
            executed_count = 2
            grid_rows = [
                {"id": raw_insts[0]["id"], "asm": raw_insts[0]["asm"], "status": "Executed", "stages": ["IF", "ID", "EX", "MEM", "WB", "", "", ""]},
                {"id": raw_insts[1]["id"], "asm": raw_insts[1]["asm"], "status": "Flushed", "stages": ["", "IF", "ID", "FLUSH", "", "", "", ""]},
                {"id": raw_insts[2]["id"], "asm": raw_insts[2]["asm"], "status": "Flushed", "stages": ["", "", "IF", "FLUSH", "", "", "", ""]},
                {"id": raw_insts[3]["id"], "asm": raw_insts[3]["asm"], "status": "Executed", "stages": ["", "", "", "IF", "ID", "EX", "MEM", "WB"]},
            ]
            forwarding_paths.append({"cycle": 3, "from_inst": "I1 (EX)", "to_inst": "I2/I3", "path": "BEQ taken resolved in EX → squashed 2 speculative instructions"})
    else:
        # Cycle-accurate 5-stage scheduler with optional forwarding (EX->EX, MEM->EX)
        n_inst = len(raw_insts)
        id_cycle = [0] * n_inst
        ex_cycle = [0] * n_inst
        mem_cycle = [0] * n_inst
        wb_cycle = [0] * n_inst

        for idx, inst in enumerate(raw_insts):
            if idx == 0:
                if_c = 1
                id_c = 2
            else:
                if_c = id_cycle[idx - 1]
                id_c = max(if_c + 1, ex_cycle[idx - 1])

            # Check RAW dependencies against earlier instructions within hazard window
            extra_stall = 0
            for prev in range(idx):
                rd = raw_insts[prev]["rd"]
                if not rd or rd not in inst["rs"]:
                    continue
                if forwarding:
                    # With EX->EX & MEM->EX forwarding: only Load-Use triggers 1 bubble
                    data_ready_before_ex = mem_cycle[prev] if raw_insts[prev]["is_load"] else ex_cycle[prev]
                    needed_ex_start = data_ready_before_ex + 1
                    candidate_ex = id_c + 1 + extra_stall
                    if candidate_ex < needed_ex_start:
                        extra_stall += needed_ex_start - candidate_ex
                        forwarding_paths.append(
                            {
                                "cycle": data_ready_before_ex + 1,
                                "from_inst": raw_insts[prev]["id"],
                                "to_inst": inst["id"],
                                "path": f"{'MEM→EX' if raw_insts[prev]['is_load'] else 'EX→EX'} Bypass ({rd}) after 1 load-use stall",
                            }
                        )
                    else:
                        forwarding_paths.append(
                            {
                                "cycle": candidate_ex,
                                "from_inst": raw_insts[prev]["id"],
                                "to_inst": inst["id"],
                                "path": f"{'MEM→EX' if raw_insts[prev]['is_load'] else 'EX→EX'} Zero-Stall Forwarding ({rd})",
                            }
                        )
                else:
                    # Without forwarding: consumer ID/RF read must happen in or after WB of producer (write-first / stall until WB completes)
                    needed_ex_start = wb_cycle[prev] + 1
                    candidate_ex = id_c + 1 + extra_stall
                    if candidate_ex < needed_ex_start:
                        extra_stall += needed_ex_start - candidate_ex

            total_stalls += extra_stall
            id_cycle[idx] = id_c
            ex_cycle[idx] = id_c + 1 + extra_stall
            mem_cycle[idx] = ex_cycle[idx] + 1
            wb_cycle[idx] = mem_cycle[idx] + 1

        total_cycles = max(wb_cycle)
        executed_count = n_inst
        for idx, inst in enumerate(raw_insts):
            if_c = 1 if idx == 0 else id_cycle[idx - 1]
            row = [""] * total_cycles
            row[if_c - 1] = "IF"
            for c in range(if_c + 1, ex_cycle[idx]):
                if c == id_cycle[idx]:
                    row[c - 1] = "ID"
                else:
                    row[c - 1] = "STALL"
            row[ex_cycle[idx] - 1] = "EX"
            row[mem_cycle[idx] - 1] = "MEM"
            row[wb_cycle[idx] - 1] = "WB"
            grid_rows.append(
                {
                    "id": inst["id"],
                    "asm": inst["asm"],
                    "status": "Executed",
                    "stages": row,
                }
            )

    cpi = round(total_cycles / max(1, executed_count), 3)
    unpipelined_cycles = 5 * executed_count
    speedup = round(unpipelined_cycles / max(1, total_cycles), 2)

    insight = (
        f"{prog['label']} completed {executed_count} architectural instruction(s) in {total_cycles} cycles "
        f"(CPI={cpi:.2f}, {total_stalls} stall cycle(s), {total_flushes} flush(es)) — {speedup:.2f}× speedup vs {unpipelined_cycles}-cycle unpipelined CPU."
    )

    return {
        "program_id": pid,
        "label": prog["label"],
        "description": prog["description"],
        "forwarding": bool(forwarding),
        "branch_predictor": pred,
        "total_cycles": total_cycles,
        "executed_instructions": executed_count,
        "stalls": total_stalls,
        "flushes": total_flushes,
        "cpi": cpi,
        "unpipelined_cycles": unpipelined_cycles,
        "speedup": speedup,
        "cycle_headers": list(range(1, total_cycles + 1)),
        "grid": grid_rows,
        "forwarding_paths": forwarding_paths,
        "insight": insight,
    }
