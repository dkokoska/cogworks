import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { CyberLabAction } from "../../core/types";

export const CYBER_CODEX_CHAPTERS: CodexChapter<CyberLabAction>[] = [
  {
    id: "cyber-ch-1",
    unitId: "c1-cia-threat",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Threat Modeling & Defense in Depth",
    subtitle: "Thinking in Trust Boundaries Instead of Checklists",
    accent: "#f59e0b",
    readMinutes: 4,
    hook: "Most breaches don't smash through encrypted math—they walk cleanly through an unlocked side door where two apps trusted each other blindly.",
    keyTakeaway:
      "Effective security begins by drawing trust boundaries—every line where untrusted user/network data enters a higher-privilege zone—and applying Defense in Depth so no single missed validation or leaked header exposes the crown jewels.",
    labId: "clab-6-threat",
    labTitle: "Lab 6: Threat Modeling & Crypto",
    sections: [
      {
        id: "c1-bounds",
        heading: "Spotting Trust Boundaries & STRIDE",
        body: `Every time bytes cross from browser → API → database → third-party webhook, a **trust boundary** exists. Model what could break across each crossing using **STRIDE**:
- **Spoofing:** Pretending to be someone else
- **Tampering:** Editing payloads or URLs in flight
- **Information Disclosure:** Leaking secrets or neighbor records
- **Elevation of Privilege:** Acting as Admin from a normal session`,
        callout: {
          kind: "analogy",
          title: "Castle Onion Layers, Not a Single Drawbridge",
          body: "Don't rely on one front gate lock. Layer browser headers, verified auth tokens, parameterized queries, and minimal database permissions so breaking one layer stalls at the next.",
        },
        links: [
          {
            label: "Inspect Security Headers Baseline Atlas",
            description: "Review HSTS, CSP, and Cookie flags that harden the browser boundary.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "headers" },
          },
          {
            label: "Open Guided Lab 6: Threat Modeling",
            description: "Practice mapping boundaries and selecting cryptographic primitives.",
            kind: "lab",
            action: { tab: "labs", labId: "clab-6-threat" },
          },
        ],
      },
      {
        id: "c1-headers",
        heading: "Browser Safety Nets: CSP, HSTS & HttpOnly Cookies",
        body: `Even before server code executes, strict HTTP response headers stop entire bug classes: \`HttpOnly\` locks session cookies away from injected JavaScript, \`Strict-Transport-Security\` forbids plaintext HTTP downgrades, and \`Content-Security-Policy\` blocks rogue script domains.`,
      },
      {
        id: "c1-refresh",
        heading: "Practice Defensive Instincts",
        body: `Refresh key CIA triad, defense-in-depth, and boundary concepts anytime in Memory Gym.`,
        links: [
          {
            label: "Quick Refresh: Threat Modeling",
            description: "Browse flashcards on trust boundaries and layered controls.",
            kind: "refresh",
            action: { tab: "drills", unitId: "c1-cia-threat" },
          },
        ],
      },
    ],
  },
  {
    id: "cyber-ch-2",
    unitId: "c2-network-tls",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Network Security & How HTTPS (TLS 1.3) Works",
    subtitle: "Ephemeral ECDHE Keys, Certificates & Forward Secrecy",
    accent: "#06b6d4",
    readMinutes: 4,
    hook: "How your browser and a bank on open coffee-shop Wi-Fi agree on a private encryption key in a single round trip—even while everyone else listens.",
    keyTakeaway:
      "TLS 1.3 locks transport in 1 round-trip using Ephemeral Elliptic-Curve Diffie-Hellman (ECDHE) for Perfect Forward Secrecy, paired with signed X.509 certificates to prove identity and AEAD ciphers to stop silent tampering.",
    labId: "clab-2-tls",
    labTitle: "Lab 2: TLS 1.3 Audit",
    sections: [
      {
        id: "c2-pfs",
        heading: "Why TLS 1.3 Removed Static RSA Key Transport",
        body: `In older TLS versions, encrypting with a bank's long-term static key meant an attacker could record encrypted traffic today, steal the server's private key years later, and decrypt **everything** retroactively!

TLS 1.3 mandates **ephemeral ECDHE**: each connection invents fresh temporary session keys and discards them immediately when the tab closes (**Forward Secrecy**).`,
        links: [
          {
            label: "Audit TLS 1.3 Handshake & Posture Toggles",
            description: "Flip expired certs, TLS 1.0 downgrades, and missing HSTS flags live.",
            kind: "sandbox",
            action: { tab: "crypto-lab" },
          },
          {
            label: "Open Guided Lab 2: TLS Audit",
            description: "Step through all four TLS 1.3 handshake flights cleanly.",
            kind: "lab",
            action: { tab: "labs", labId: "clab-2-tls" },
          },
        ],
      },
      {
        id: "c2-certs",
        heading: "Encryption Without Identity Stops Nothing",
        body: `Diffie-Hellman stops eavesdroppers, *not* an active imposter sitting in the middle unless you verify **who** owns the public key. Signed certificate chains anchored in trusted OS Certificate Authorities bind \`bank.com\` strictly to its genuine public key.`,
        callout: {
          kind: "myth",
          title: "Clicking 'Proceed Anyway' Ignores Identity Proof",
          body: "Ignoring a self-signed or mismatched certificate warning keeps transport scrambled—but potentially encrypted directly to an attacker's proxy!",
        },
      },
      {
        id: "c2-hsts",
        heading: "Defeating SSL Strip Downgrades",
        body: `**HSTS (HTTP Strict Transport Security)** caches a strict browser rule saying: *never connect to this site over unencrypted HTTP again*, closing the first-packet redirect window attackers exploit on public Wi-Fi.`,
        links: [
          {
            label: "Check Security Headers Matrix",
            description: "Verify exact HSTS max-age and preload directives.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "headers" },
          },
        ],
      },
    ],
  },
  {
    id: "cyber-ch-3",
    unitId: "c3-crypto",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Applied Cryptography & Auth Tokens",
    subtitle: "JWT Integrity, PBKDF2 Password Hashing & Key Hygiene",
    accent: "#8b5cf6",
    readMinutes: 5,
    hook: "A 9-character header tweak (`alg: none`) has let real-world attackers forge Admin login tokens without knowing a single secret byte.",
    keyTakeaway:
      "Hashing (one-way verification), encryption (two-way secrecy), and MAC/signatures (integrity proof) solve three distinct problems. Passwords demand slow, salted key derivation (Argon2id/PBKDF2) rather than fast SHA-256, while JWT servers must pin allowed signing algorithms server-side.",
    labId: "clab-1-jwt",
    labTitle: "Lab 1: Breaking & Hardening JWTs",
    featuredDemoId: "cyber-jwt",
    featuredDemoLabel: "Forge a JWT Token Live",
    sections: [
      {
        id: "c3-jwt",
        heading: "Encoding Is Not Encryption: Inside a JWT",
        body: `A JSON Web Token looks like gibberish (\`header.payload.signature\`), yet the first two pieces are just **Base64URL-encoded JSON**—anyone can read \`{"sub":"user42","role":"user"}\` in a browser console!

Only the trailing **HMAC or RSA/ECDSA signature** proves nobody edited the claims since the server issued it.`,
        links: [
          {
            label: "Watch Animated Show Me: JWT Exploit",
            description: "Compare valid, tampered, and alg:none tokens with Story Bubbles.",
            kind: "demo",
            demoId: "cyber-jwt",
          },
          {
            label: "Test Broken alg:none Token Live",
            description: "Inspect how trusting an untrusted token header skips signature verification.",
            kind: "sandbox",
            action: { tab: "crypto-lab", jwtScenario: "alg_none" },
          },
        ],
      },
      {
        id: "c3-pw",
        heading: "Why Fast Hashes Are Terrible for Passwords",
        body: `GPUs crack billions of unsalted fast SHA-256 hashes per second. Password storage specifically needs **deliberately slow, unique-salted functions** like **Argon2id** or high-iteration **PBKDF2** so offline brute-forcing hits a wall.`,
        callout: {
          kind: "rule",
          title: "Pick the Right Primitive Every Time",
          body: "Encryption (AES-GCM) = hide content; Signature/HMAC = prove integrity; Password KDF (Argon2id/PBKDF2) = slow down guessing; CSPRNG = unpredictable random tokens.",
        },
        links: [
          {
            label: "Open Crypto Primitive Selector Atlas",
            description: "Quick cheat-sheet for AES-GCM, Ed25519, Argon2id, and HKDF.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "crypto" },
          },
        ],
      },
      {
        id: "c3-lab",
        heading: "Harden Auth Verification Step-by-Step",
        body: `Practice hardening JWT verifiers (` + "`jwt.decode(..., algorithms=['HS256'])`" + `) and testing salt entropy in Lab 1.`,
        links: [
          {
            label: "Open Guided Lab 1: JWT Security",
            description: "Audit real forged tokens and salt entropy.",
            kind: "lab",
            action: { tab: "labs", labId: "clab-1-jwt" },
          },
        ],
      },
    ],
  },
  {
    id: "cyber-ch-4",
    unitId: "c4-owasp",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Web App & OWASP Top 10 Defense",
    subtitle: "SQL Injection, XSS, IDOR & Parameterized Queries",
    accent: "#ef4444",
    readMinutes: 4,
    hook: "Gluing a user's string directly into a database query remains one of software history's most expensive single-line bugs.",
    keyTakeaway:
      "Injection happens when untrusted data is mixed into an interpreter channel (SQL, HTML DOM, shell, file path) so input escapes into executable commands. Separating data from structure—parameterized queries, contextual HTML escaping, and explicit object ownership checks—eliminates entire bug classes permanently.",
    labId: "clab-3-owasp",
    labTitle: "Lab 3: OWASP Code Patch Bench",
    featuredDemoId: "cyber-owasp",
    featuredDemoLabel: "Inspect Live OWASP Bugs",
    sections: [
      {
        id: "c4-sqli",
        heading: "SQL Injection: Data Escaping Into Code",
        body: `Writing \`f"SELECT * FROM users WHERE name = '{user}'"\` lets an attacker pass \`' OR '1'='1\`, rewriting your query's logic.

**The clean cure:** Always pass bind parameters (\`WHERE name = ?\`) so the database engine compiles the query *before* binding user text strictly as inert string data.`,
        links: [
          {
            label: "Watch Animated Show Me: OWASP Top 10",
            description: "Tour SQLi, Stored XSS, and IDOR flaws interactively.",
            kind: "demo",
            demoId: "cyber-owasp",
          },
          {
            label: "Patch SQL Injection Challenge Live",
            description: "Pick the safe parameterized patch inside Defense Bench.",
            kind: "sandbox",
            action: { tab: "defense-bench", owaspId: "owasp-sqli" },
          },
        ],
      },
      {
        id: "c4-xss",
        heading: "XSS & Path Traversal: Never Trust Browser HTML or Raw Filenames",
        body: `Whenever user text drops unescaped into \`innerHTML\` (**XSS**), attacker JavaScript runs inside victims' active sessions. Similarly, trusting \`?file=../../etc/passwd\` leaks host files unless paths are canonicalized against an allowed root directory.`,
        links: [
          {
            label: "Test XSS Defense Challenge",
            description: "Spot DOM XSS sinks and pick auto-escaped rendering.",
            kind: "sandbox",
            action: { tab: "defense-bench", owaspId: "owasp-xss" },
          },
        ],
      },
      {
        id: "c4-lab",
        heading: "Practice Patching Real Code Snippets",
        body: `Test yourself across all 6 vulnerable snippets (SQLi, XSS, IDOR, SSRF, Path Traversal, Command Injection) in Lab 3.`,
        links: [
          {
            label: "Open Guided Lab 3: OWASP Patching",
            description: "Walk through root causes and clean architectural fixes.",
            kind: "lab",
            action: { tab: "labs", labId: "clab-3-owasp" },
          },
        ],
      },
    ],
  },
  {
    id: "cyber-ch-5",
    unitId: "c5-iam-cloud",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "IAM, Zero Trust & Secrets Hygiene",
    subtitle: "Least Privilege, Object Ownership (BOLA/IDOR) & Short-Lived Keys",
    accent: "#10b981",
    readMinutes: 4,
    hook: "One accidentally committed `.env` API token in a public repo gets swept by automated bots in under 60 seconds.",
    keyTakeaway:
      "Authentication proves *who* someone is; Authorization proves *what* they may touch. Modern Zero Trust combines object-level ownership checks, narrow least-privilege IAM roles, short-lived ephemeral credentials, and automated pre-push secret scanning.",
    labId: "clab-5-iam",
    labTitle: "Lab 5: Cloud IAM & Least Privilege",
    sections: [
      {
        id: "c5-idor",
        heading: "Authentication ≠ Authorization (The IDOR Trap)",
        body: `Checking \`if not current_user: return 401\` only proves the caller logged into *some* account—not that they own invoice #1042! Always enforce object-level ownership right in the database predicate or policy check.`,
        links: [
          {
            label: "Inspect Broken Object Access (IDOR) Bench",
            description: "Review how unscoped primary-key queries leak neighbor accounts.",
            kind: "sandbox",
            action: { tab: "defense-bench", owaspId: "owasp-idor" },
          },
        ],
      },
      {
        id: "c5-secrets",
        heading: "Least Privilege & Secret Hygiene",
        body: `- Never grant \`s3:*\` or \`Admin\` when a worker only needs \`s3:GetObject\` on one prefix.
- Keep secrets in runtime environment managers, never committed source or client JS bundles.
- Prefer short-lived OIDC / STS tokens over static forever-keys.`,
        links: [
          {
            label: "Open Guided Lab 5: Cloud IAM",
            description: "Lock down wildcards and tighten blast radius step by step.",
            kind: "lab",
            action: { tab: "labs", labId: "clab-5-iam" },
          },
        ],
      },
      {
        id: "c5-refresh",
        heading: "Quick Refresh: IAM & Zero Trust",
        body: `Lock in least-privilege and token scoping patterns anytime.`,
        links: [
          {
            label: "Quick Refresh: IAM & Cloud Hygiene",
            description: "Review 4 optional flashcards on Zero Trust & BOLA defense.",
            kind: "refresh",
            action: { tab: "drills", unitId: "c5-iam-cloud" },
          },
        ],
      },
    ],
  },
  {
    id: "cyber-ch-6",
    unitId: "c6-soc-attack",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "SOC Log Triage & MITRE ATT&CK",
    subtitle: "Hunting Intruders Across Auth, WAF & Process Logs",
    accent: "#6366f1",
    readMinutes: 4,
    hook: "How security analysts stitch together one weird PowerShell child process, an odd midnight login, and a burst of 404s to catch an intruder cold.",
    keyTakeaway:
      "Attack timelines follow predictable MITRE ATT&CK phases—Initial Access, Execution, Persistence, Lateral Movement, Exfiltration. Effective triage pairs high-signal Indicators of Compromise (IOCs) with decisive containment (revoke tokens, block edge IPs, preserve forensic artifacts).",
    labId: "clab-4-soc",
    labTitle: "Lab 4: Live SOC Log Hunting",
    sections: [
      {
        id: "c6-mitre",
        heading: "Reading the Kill Chain Across Log Streams",
        body: `Single alerts mislead; **correlated logs** tell the whole story:
1. **Auth Logs:** Sudden impossible travel or 500 failed attempts followed by 1 \`200 OK\`.
2. **WAF / HTTP:** Encoded payloads targeting \`/api/login\` or \`../\`.
3. **EDR / Process:** \`nginx\` or \`excel.exe\` unexpectedly spawning \`bash\` or encoded \`powershell\`.`,
        links: [
          {
            label: "Open MITRE ATT&CK Kill-Chain Atlas",
            description: "Reference attacker tactics, log signals, and fast containment moves.",
            kind: "atlas",
            action: { tab: "atlas", atlasSection: "mitre" },
          },
          {
            label: "Hunt Credential Stuffing SOC Incident",
            description: "Inspect realistic auth & WAF logs and choose the right containment step.",
            kind: "sandbox",
            action: { tab: "defense-bench", socId: "soc-cred-stuffing" },
          },
        ],
      },
      {
        id: "c6-contain",
        heading: "Contain First, Wipe Never (Preserve Evidence!)",
        body: `Never immediately reformat a compromised host before capturing memory/logs or revoking active refresh tokens—you'll erase how the attacker got in and leave the backdoor open on your next deploy!`,
        links: [
          {
            label: "Open Guided Lab 4: SOC Log Triage",
            description: "Trace multi-source IOCs and contain live simulated incidents.",
            kind: "lab",
            action: { tab: "labs", labId: "clab-4-soc" },
          },
        ],
      },
      {
        id: "c6-waf",
        heading: "Practice SQLi WAF Detection",
        body: `Contrast credential stuffing alerts against active SQL injection probing in the Defense Bench.`,
        links: [
          {
            label: "Inspect SQLi WAF Log Scenario",
            description: "Map payload logs to MITRE tactic and block rule.",
            kind: "sandbox",
            action: { tab: "defense-bench", socId: "soc-sqli-waf" },
          },
        ],
      },
    ],
  },
];
