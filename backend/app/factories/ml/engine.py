"""Pure-Python numerical engines for ML & Deep Learning Foundations."""

from __future__ import annotations

import math
from typing import Any


def _surface_loss_and_grad(surface: str, x: float, y: float) -> tuple[float, float, float]:
    """Return (loss, dx, dy) for canonical optimization landscapes."""
    if surface == "convex_bowl":
        loss = x * x + 1.4 * y * y
        return loss, 2.0 * x, 2.8 * y
    if surface == "saddle_point":
        # Non-convex saddle at (0, 0) stabilizing on x^2 - y^2 + 0.08*y^4
        loss = 0.6 * x * x - 0.5 * y * y + 0.08 * (y**4) + 1.0
        dx = 1.2 * x
        dy = -1.0 * y + 0.32 * (y**3)
        return loss, dx, dy
    # Default: ill_conditioned_ravine (elongated valley 10x steeper in y than x)
    loss = 0.5 * (0.2 * x * x + 6.0 * y * y)
    return loss, 0.2 * x, 6.0 * y


def simulate_optimizer(
    surface: str = "ill_conditioned_ravine",
    optimizer: str = "adamw",
    lr: float = 0.15,
    steps: int = 35,
    momentum: float = 0.85,
) -> dict[str, Any]:
    """Run deterministic trajectory steps comparing SGD, Momentum, and AdamW."""
    steps = max(5, min(80, int(steps)))
    lr = max(0.005, min(1.5, float(lr)))
    beta1 = max(0.0, min(0.99, float(momentum)))
    beta2 = 0.99
    eps = 1e-8
    wd = 0.01

    if surface == "saddle_point":
        x, y = 2.6, 0.08
    elif surface == "convex_bowl":
        x, y = 3.2, 2.8
    else:
        surface = "ill_conditioned_ravine"
        x, y = 3.6, 2.1

    vx = vy = 0.0
    mx = my = 0.0
    v2x = v2y = 0.0
    trajectory: list[dict[str, float | int]] = []
    diverged = False

    loss0, _, _ = _surface_loss_and_grad(surface, x, y)
    trajectory.append({"step": 0, "x": round(x, 4), "y": round(y, 4), "loss": round(loss0, 4)})

    for t in range(1, steps + 1):
        loss, gx, gy = _surface_loss_and_grad(surface, x, y)
        if not math.isfinite(loss) or abs(x) > 50 or abs(y) > 50:
            diverged = True
            break

        if optimizer == "sgd":
            x -= lr * gx
            y -= lr * gy
        elif optimizer == "momentum":
            vx = beta1 * vx + gx
            vy = beta1 * vy + gy
            x -= lr * vx
            y -= lr * vy
        else:
            optimizer = "adamw"
            mx = 0.9 * mx + 0.1 * gx
            my = 0.9 * my + 0.1 * gy
            v2x = beta2 * v2x + (1.0 - beta2) * (gx * gx)
            v2y = beta2 * v2y + (1.0 - beta2) * (gy * gy)
            mx_hat = mx / (1.0 - 0.9**t)
            my_hat = my / (1.0 - 0.9**t)
            vx_hat = v2x / (1.0 - beta2**t)
            vy_hat = v2y / (1.0 - beta2**t)
            x = x * (1.0 - lr * wd) - lr * mx_hat / (math.sqrt(vx_hat) + eps)
            y = y * (1.0 - lr * wd) - lr * my_hat / (math.sqrt(vy_hat) + eps)

        nloss, _, _ = _surface_loss_and_grad(surface, x, y)
        if not math.isfinite(nloss) or abs(x) > 50 or abs(y) > 50:
            diverged = True
            break
        trajectory.append({"step": t, "x": round(x, 4), "y": round(y, 4), "loss": round(nloss, 4)})

    final_loss = float(trajectory[-1]["loss"]) if trajectory else loss0
    if diverged:
        takeaway = (
            f"Step size η={lr} exceeded the local curvature limit (2/L_max) on {surface.replace('_', ' ')}, causing oscillation divergence."
        )
    elif optimizer == "adamw" and surface == "ill_conditioned_ravine":
        takeaway = "AdamW rescales per-coordinate step sizes via sqrt(v_t), damping y-axis zigzagging while accelerating down the flat x-valley."
    elif optimizer == "momentum":
        takeaway = f"Momentum (β={beta1}) cancels orthogonal oscillations across steps and accelerates along consistent ravine directions."
    else:
        takeaway = (
            f"{optimizer.upper()} moved from loss {loss0:.3f} to {final_loss:.3f} over {len(trajectory) - 1} steps."
        )

    return {
        "surface": surface,
        "optimizer": optimizer,
        "lr": lr,
        "steps": steps,
        "diverged": diverged,
        "initial_loss": round(loss0, 4),
        "final_loss": round(final_loss, 4),
        "trajectory": trajectory,
        "takeaway": takeaway,
    }


def step_backprop_graph(
    activation: str = "sigmoid",
    depth: int = 8,
    init_scale: float = 1.0,
    residual: bool = False,
) -> dict[str, Any]:
    """Simulate layer-by-layer forward activation norm and backward gradient magnitude."""
    depth = max(2, min(14, int(depth)))
    init_scale = max(0.2, min(2.5, float(init_scale)))
    act = activation if activation in {"sigmoid", "tanh", "relu", "gelu"} else "sigmoid"

    # Expected Jacobian spectral factor per layer under given activation & init scale
    deriv_gain = {"sigmoid": 0.25, "tanh": 0.65, "relu": 0.72, "gelu": 0.78}[act]
    fwd_gain = {"sigmoid": 0.62, "tanh": 0.78, "relu": 0.98, "gelu": 0.96}[act]

    layers: list[dict[str, float | int]] = []
    act_norm = 1.0
    act_norms: list[float] = []
    for l in range(1, depth + 1):
        step_factor = fwd_gain * init_scale
        if residual:
            # Residual skip: y = x + f(x) keeps signal floor well-conditioned
            act_norm = min(25.0, act_norm * (0.94 + 0.14 * min(1.5, step_factor)))
        else:
            act_norm = max(1e-6, min(1e4, act_norm * step_factor))
        act_norms.append(act_norm)

    grad_norm = 1.0
    grad_norms: list[float] = [0.0] * depth
    for idx in range(depth - 1, -1, -1):
        grad_norms[idx] = grad_norm
        jac = deriv_gain * init_scale
        if residual:
            # Jacobian of (I + J_f) prevents multiplicative collapse to 0
            grad_norm = max(1e-5, min(1e4, grad_norm * (0.88 + 0.25 * jac)))
        else:
            grad_norm = max(1e-9, min(1e5, grad_norm * jac))

    for idx in range(depth):
        layers.append(
            {
                "layer": idx + 1,
                "activation_norm": round(act_norms[idx], 5),
                "grad_norm": round(grad_norms[idx], 6),
            }
        )

    early_grad = grad_norms[0]
    if early_grad < 0.02:
        status = "Vanishing"
        takeaway = (
            f"Layer-1 gradient collapsed to {early_grad:.2e} ({act}, no residual). Early weights stop learning unless residual skips or proper init/activation are used."
        )
    elif early_grad > 12.0 or act_norms[-1] > 50.0:
        status = "Exploding"
        takeaway = (
            f"Init scale {init_scale}x amplified gradients to {early_grad:.2f}; Xavier/He scaling or gradient clipping is needed."
        )
    else:
        status = "Healthy"
        takeaway = (
            f"Gradient magnitude stayed well-conditioned down to Layer 1 ({early_grad:.3f}), preserving early-layer feature learning."
        )

    return {
        "activation": act,
        "depth": depth,
        "init_scale": init_scale,
        "residual": residual,
        "status": status,
        "early_grad_norm": round(early_grad, 6),
        "layers": layers,
        "takeaway": takeaway,
    }


def _solve_linear_system(a: list[list[float]], b: list[float]) -> list[float]:
    """Solve Ax = b via partial-pivoting Gaussian elimination."""
    n = len(b)
    mat = [row[:] + [b[i]] for i, row in enumerate(a)]
    for col in range(n):
        piv = max(range(col, n), key=lambda r: abs(mat[r][col]))
        mat[col], mat[piv] = mat[piv], mat[col]
        denom = mat[col][col] if abs(mat[col][col]) > 1e-12 else 1e-12
        for j in range(col, n + 1):
            mat[col][j] /= denom
        for r in range(n):
            if r != col and abs(mat[r][col]) > 1e-12:
                factor = mat[r][col]
                for j in range(col, n + 1):
                    mat[r][j] -= factor * mat[col][j]
    return [mat[i][n] for i in range(n)]


def simulate_bias_variance(
    degree: int = 3,
    reg_lambda: float = 0.01,
    noise: float = 0.25,
) -> dict[str, Any]:
    """Fit Ridge polynomial regression on a noisy sine target to visualize underfit vs overfit."""
    degree = max(1, min(12, int(degree)))
    reg_lambda = max(0.0, min(10.0, float(reg_lambda)))
    noise = max(0.0, min(0.8, float(noise)))

    # Deterministic pseudo-noise offsets over 14 training samples in [-1, 1]
    raw_offsets = [-0.4, 0.7, -0.2, 0.9, -0.8, 0.3, 0.5, -0.6, 0.2, -0.9, 0.6, -0.3, 0.8, -0.5]
    train_pts = []
    for i, off in enumerate(raw_offsets):
        x = -0.95 + (1.9 * i) / (len(raw_offsets) - 1)
        y = math.sin(math.pi * x) + noise * off
        train_pts.append({"x": round(x, 3), "y": round(y, 4)})

    val_offsets = [0.5, -0.4, 0.6, -0.7, 0.3, -0.2, 0.8, -0.5, 0.4, -0.6]
    val_pts = []
    for i, off in enumerate(val_offsets):
        x = -0.88 + (1.76 * i) / (len(val_offsets) - 1)
        y = math.sin(math.pi * x) + noise * 0.75 * off
        val_pts.append({"x": round(x, 3), "y": round(y, 4)})

    dim = degree + 1
    xtx = [[0.0] * dim for _ in range(dim)]
    xty = [0.0] * dim
    for pt in train_pts:
        xv = float(pt["x"])
        yv = float(pt["y"])
        phi = [xv**p for p in range(dim)]
        for i in range(dim):
            xty[i] += phi[i] * yv
            for j in range(dim):
                xtx[i][j] += phi[i] * phi[j]
    # Apply L2 Ridge penalty to non-intercept weights
    for i in range(1, dim):
        xtx[i][i] += max(1e-6, reg_lambda)

    weights = _solve_linear_system(xtx, xty)

    def predict(xv: float) -> float:
        return sum(weights[p] * (xv**p) for p in range(dim))

    train_mse = sum((pt["y"] - predict(pt["x"])) ** 2 for pt in train_pts) / len(train_pts)
    val_mse = sum((pt["y"] - predict(pt["x"])) ** 2 for pt in val_pts) / len(val_pts)

    grid_n = 41
    true_curve = []
    fit_curve = []
    for i in range(grid_n):
        xv = -1.0 + (2.0 * i) / (grid_n - 1)
        true_curve.append({"x": round(xv, 3), "y": round(math.sin(math.pi * xv), 4)})
        fit_curve.append({"x": round(xv, 3), "y": round(max(-2.5, min(2.5, predict(xv))), 4)})

    if degree <= 2 or reg_lambda >= 3.0:
        regime = "Underfitting (High Bias)"
        takeaway = "Model lacks curvature capacity (or L2 penalty is too strong), missing the true sine wave shape on both train & validation."
    elif val_mse > train_mse * 2.2 and degree >= 6 and reg_lambda < 0.05:
        regime = "Overfitting (High Variance)"
        takeaway = f"Degree-{degree} unregularized fit chases training noise (train MSE {train_mse:.3f} vs val MSE {val_mse:.3f}). Add L2 λ or reduce degree."
    else:
        regime = "Balanced Generalization"
        takeaway = f"Degree-{degree} with λ={reg_lambda} matches the underlying signal closely while controlling variance (val MSE {val_mse:.3f})."

    return {
        "degree": degree,
        "reg_lambda": reg_lambda,
        "noise": noise,
        "train_mse": round(train_mse, 4),
        "val_mse": round(val_mse, 4),
        "regime": regime,
        "train_points": train_pts,
        "val_points": val_pts,
        "true_curve": true_curve,
        "fit_curve": fit_curve,
        "takeaway": takeaway,
    }


def evaluate_threshold_metrics(
    threshold: float = 0.5,
    prevalence: float = 0.15,
    separation: float = 1.6,
) -> dict[str, Any]:
    """Compute binary classifier confusion matrix + ROC/PR curves on imbalanced cohorts."""
    threshold = max(0.05, min(0.95, float(threshold)))
    prevalence = max(0.02, min(0.5, float(prevalence)))
    separation = max(0.5, min(3.2, float(separation)))

    total_n = 1000
    n_pos = max(5, round(total_n * prevalence))
    n_neg = total_n - n_pos

    def _cdf(z: float) -> float:
        return 0.5 * (1.0 + math.erf(z / math.sqrt(2.0)))

    def _rates(th: float) -> tuple[float, float]:
        # Logit-threshold mapped to z-scores around negative (0) and positive (+separation) Gaussians
        z_cut = math.log(th / (1.0 - th)) * 0.85 + separation * 0.5
        tpr = max(0.0, min(1.0, 1.0 - _cdf(z_cut - separation)))
        fpr = max(0.0, min(1.0, 1.0 - _cdf(z_cut)))
        return tpr, fpr

    tpr_now, fpr_now = _rates(threshold)
    tp = round(n_pos * tpr_now)
    fn = n_pos - tp
    fp = round(n_neg * fpr_now)
    tn = n_neg - fp

    precision = tp / max(1, tp + fp)
    recall = tp / max(1, tp + fn)
    f1 = (2 * precision * recall) / max(1e-9, precision + recall)
    accuracy = (tp + tn) / total_n

    roc_curve = [{"fpr": 0.0, "tpr": 0.0}]
    pr_curve = []
    for k in range(19, 0, -1):
        th_k = k * 0.05
        t_k, f_k = _rates(th_k)
        roc_curve.append({"fpr": round(f_k, 4), "tpr": round(t_k, 4)})
        tp_k = n_pos * t_k
        fp_k = n_neg * f_k
        prec_k = tp_k / max(1e-6, tp_k + fp_k)
        pr_curve.append({"recall": round(t_k, 4), "precision": round(min(1.0, prec_k), 4)})
    roc_curve.append({"fpr": 1.0, "tpr": 1.0})
    roc_curve.sort(key=lambda p: p["fpr"])
    pr_curve.sort(key=lambda p: p["recall"])

    roc_auc = 0.0
    for i in range(1, len(roc_curve)):
        roc_auc += (roc_curve[i]["fpr"] - roc_curve[i - 1]["fpr"]) * (
            roc_curve[i]["tpr"] + roc_curve[i - 1]["tpr"]
        ) * 0.5

    pr_auc = 0.0
    for i in range(1, len(pr_curve)):
        pr_auc += abs(pr_curve[i]["recall"] - pr_curve[i - 1]["recall"]) * (
            pr_curve[i]["precision"] + pr_curve[i - 1]["precision"]
        ) * 0.5

    takeaway = (
        f"At {int(prevalence*100)}% positive prevalence and threshold {threshold:.2f}, accuracy is {accuracy:.1%} "
        f"while Precision={precision:.1%}, Recall={recall:.1%} (F1={f1:.3f}). Notice PR-AUC ({pr_auc:.2f}) exposes false-positive cost under class imbalance."
    )

    return {
        "threshold": round(threshold, 2),
        "prevalence": round(prevalence, 2),
        "separation": round(separation, 2),
        "tp": tp,
        "fp": fp,
        "tn": tn,
        "fn": fn,
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1": round(f1, 4),
        "accuracy": round(accuracy, 4),
        "fpr": round(fpr_now, 4),
        "roc_auc": round(min(0.999, roc_auc), 3),
        "pr_auc": round(min(0.999, pr_auc), 3),
        "roc_curve": roc_curve,
        "pr_curve": pr_curve,
        "takeaway": takeaway,
    }
