"""Deterministic JWT inspection, password hash/entropy analysis, and TLS config grading."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import math
from typing import Any


def _b64u_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64u_decode(seg: str) -> bytes:
    pad = "=" * ((4 - len(seg) % 4) % 4)
    return base64.urlsafe_b64decode(seg + pad)


def inspect_jwt_scenario(scenario: str = "valid", custom_secret: str = "cogworks-demo-signing-secret") -> dict[str, Any]:
    """Generate and verify preset JWT security scenarios (valid, alg_none, tampered_role, expired, weak_secret)."""
    sc = scenario.strip().lower()
    secret = (custom_secret or "cogworks-demo-signing-secret").encode("utf-8")

    header: dict[str, Any] = {"alg": "HS256", "typ": "JWT"}
    payload: dict[str, Any] = {
        "sub": "usr_1042",
        "email": "analyst@cogworks.local",
        "role": "student",
        "iat": 1765400000,
        "exp": 1999999999,
    }
    tamper_sig = False
    use_weak_secret = False

    if sc == "alg_none":
        header = {"alg": "none", "typ": "JWT"}
        payload["role"] = "admin"
    elif sc == "tampered_role":
        payload["role"] = "admin"
        tamper_sig = True
    elif sc == "expired":
        payload["exp"] = 1600000000  # 2020-09-13 (expired)
    elif sc == "weak_secret":
        use_weak_secret = True

    h_seg = _b64u_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    p_seg = _b64u_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{h_seg}.{p_seg}".encode("ascii")

    if header["alg"] == "none":
        sig_seg = ""
    else:
        key_bytes = b"secret" if use_weak_secret else secret
        mac = hmac.new(key_bytes, signing_input, hashlib.sha256).digest()
        if tamper_sig:
            # Signature computed before attacker flipped role='student' -> 'admin'
            orig_payload = dict(payload, role="student")
            orig_p = _b64u_encode(json.dumps(orig_payload, separators=(",", ":")).encode("utf-8"))
            mac = hmac.new(key_bytes, f"{h_seg}.{orig_p}".encode("ascii"), hashlib.sha256).digest()
        sig_seg = _b64u_encode(mac)

    token = f"{h_seg}.{p_seg}.{sig_seg}"

    # Run strict server-side verification checks
    findings: list[dict[str, str]] = []
    valid = True

    decoded_header = json.loads(_b64u_decode(h_seg))
    decoded_payload = json.loads(_b64u_decode(p_seg))

    if str(decoded_header.get("alg", "")).lower() != "hs256":
        valid = False
        findings.append({
            "severity": "CRITICAL",
            "detail": f"Header specifies alg='{decoded_header.get('alg')}' — server allowlist requires HS256/RS256.",
        })
    if not sig_seg:
        valid = False
        findings.append({"severity": "CRITICAL", "detail": "Missing cryptographic signature segment."})
    else:
        expected_sig = _b64u_encode(hmac.new(secret, signing_input, hashlib.sha256).digest())
        if not hmac.compare_digest(sig_seg, expected_sig):
            valid = False
            findings.append({
                "severity": "CRITICAL",
                "detail": "HMAC-SHA256 signature mismatch — payload or key does not match trusted server secret.",
            })
        elif use_weak_secret:
            findings.append({
                "severity": "HIGH",
                "detail": "Signed with guessable dictionary secret ('secret') — crackable offline in seconds with hashcat!",
            })

    if int(decoded_payload.get("exp", 0)) < 1700000000:
        valid = False
        findings.append({"severity": "HIGH", "detail": "Token 'exp' timestamp is expired — reject and force re-authentication."})

    if not findings:
        findings.append({"severity": "PASS", "detail": "Strict alg allowlist + HMAC-SHA256 signature + expiration all verified cleanly."})

    remediation = (
        "Enforce explicit algorithms=['HS256'], use >=256-bit random signing secrets, validate exp/iss/aud claims, and never trust header fields before signature verification."
        if not valid or use_weak_secret
        else "Token passes strict server-side verification invariants."
    )

    return {
        "scenario": sc,
        "token": token,
        "valid": valid and not use_weak_secret,
        "signature_verified": valid,
        "header": decoded_header,
        "payload": decoded_payload,
        "findings": findings,
        "remediation": remediation,
    }


def analyze_password_and_hash(password: str, salt: str = "cogworks-salt-01") -> dict[str, Any]:
    """Compare unsalted SHA-256 vs salted PBKDF2-HMAC-SHA256 and estimate brute-force entropy."""
    pw = password or ""
    salt_bytes = (salt or "cogworks-salt-01").encode("utf-8")
    pw_bytes = pw.encode("utf-8")

    sha256_unsalted = hashlib.sha256(pw_bytes).hexdigest()
    pbkdf2_salted = hashlib.pbkdf2_hmac("sha256", pw_bytes, salt_bytes, 100_000).hex()

    pool = 0
    if any(c.islower() for c in pw):
        pool += 26
    if any(c.isupper() for c in pw):
        pool += 26
    if any(c.isdigit() for c in pw):
        pool += 10
    if any(not c.isalnum() for c in pw):
        pool += 33
    pool = max(1, pool)

    entropy_bits = round(len(pw) * math.log2(pool), 1) if pw else 0.0
    common_weak = pw.lower() in {"password", "password123", "123456", "admin", "qwerty", "letmein"}

    if common_weak or entropy_bits < 35:
        tier = "Weak (Instant GPU Crack)"
    elif entropy_bits < 60:
        tier = "Moderate (Use Longer Passphrase)"
    else:
        tier = "Strong Entropy"

    return {
        "length": len(pw),
        "charset_pool": pool,
        "entropy_bits": entropy_bits,
        "strength_tier": tier,
        "common_dictionary_hit": common_weak,
        "sha256_unsalted": sha256_unsalted,
        "pbkdf2_100k_salted": pbkdf2_salted,
        "salt_used": salt,
        "recommendation": "Use a 14+ char random passphrase stored with Argon2id (or 310k+ round PBKDF2-SHA256) and unique 128-bit random salt per user.",
    }


def evaluate_tls_config(
    expired_cert: bool = False,
    self_signed: bool = False,
    legacy_tls10: bool = False,
    missing_hsts: bool = False,
) -> dict[str, Any]:
    """Evaluate TLS posture across certificate trust, protocol version, and HSTS."""
    score = 100
    issues: list[dict[str, str]] = []

    if expired_cert:
        score -= 35
        issues.append({"control": "X.509 Validity", "risk": "HIGH", "msg": "Expired certificate fails client verification and trains users to click past warnings."})
    if self_signed:
        score -= 40
        issues.append({"control": "CA Trust Chain", "risk": "CRITICAL", "msg": "Untrusted self-signed cert cannot prove server identity — active MITM attacker can swap certs silently."})
    if legacy_tls10:
        score -= 30
        issues.append({"control": "Protocol Floor", "risk": "HIGH", "msg": "TLS 1.0/1.1 exposes weak CBC padding / RC4 primitives and enables active downgrade attacks."})
    if missing_hsts:
        score -= 15
        issues.append({"control": "HSTS Header", "risk": "MEDIUM", "msg": "First plain HTTP request can be SSL-stripped by a local network attacker before HTTPS redirect occurs."})

    score = max(0, score)
    grade = "A+" if score == 100 else "A" if score >= 85 else "B" if score >= 70 else "C" if score >= 50 else "F"

    return {
        "score": score,
        "grade": grade,
        "forward_secrecy": not legacy_tls10,
        "issues": issues or [{"control": "TLS 1.3 Baseline", "risk": "OK", "msg": "Modern AEAD + ECDHE Forward Secrecy + trusted CA + HSTS active."}],
    }
