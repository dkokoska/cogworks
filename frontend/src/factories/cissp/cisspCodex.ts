import type { CodexChapter } from "../../core/components/LoreCodexTab";

export interface CisspLabAction {
  tab: "cat" | "dilemmas" | "labs" | "codex" | "recall";
  catDomainId?: string;
  dilemmaId?: string;
  labSection?: "risk-bcp" | "security-models" | "matrices";
  securityModelPreset?: {
    model: "bell_lapadula" | "biba" | "clark_wilson" | "brewer_nash";
    action: "read" | "write";
    subject_level: string;
    object_level: string;
  };
  tutorTopic?: string;
  tutorPrompt?: string;
}

export const CISSP_CODEX_CHAPTERS: CodexChapter<CisspLabAction>[] = [
  {
    id: "cissp-ch1-risk",
    unitId: "d1-risk",
    chapterNum: 1,
    code: "Domain 1 · 16%",
    title: "Security & Risk Management",
    subtitle: "Ethics, Governance, ALE Math & Business Continuity",
    accent: "#f59e0b",
    readMinutes: 7,
    hook: "The highest-weighted domain (16%) is where technical instincts get punished—CISSP tests whether you protect society, respect legal governance, and quantify business risk before touching a keyboard.",
    keyTakeaway: "Canon 1 > Law/Policy > Risk & BIA > Process > Technology. Always compute ROI = (ALE_before - ALE_after) - ACS and verify RTO + WRT <= MTD.",
    sections: [
      {
        id: "d1-ethics",
        heading: "1. ISC2 Code of Ethics, Due Diligence vs Due Care",
        body: "When two duties collide, the ISC2 Canons always rank top-to-bottom: **(1)** Protect society, the common good, and critical infrastructure; **(2)** Act honorably, honestly, justly, responsibly, and legally; **(3)** Provide diligent, competent service to principals; **(4)** Advance and protect the profession.\n\nDistinguish **Due Diligence** (*Do Detect*: risk assessments, vendor audits, benchmarking) from **Due Care** (*Do Correct*: patching, MFA rollout, prudent safeguard enforcement).",
        callout: {
          kind: "rule",
          title: "Never Bury a Statutory Breach",
          body: "An executive asking you to conceal a reportable data breach fails Canon 1 & Canon 2 immediately—escalate through General Counsel and compliance governance.",
        },
        links: [
          {
            label: "Play Ethics Dilemma",
            description: "Practice CFO breach-delay pressure in the Manager Arena",
            kind: "lab",
            action: { tab: "dilemmas", dilemmaId: "dilemma-01-ransom-ethics" },
          },
        ],
      },
      {
        id: "d1-quant",
        heading: "2. Quantitative Risk & BIA Continuity Math",
        body: "Translate technical threats straight into executive finance:\n\n| Metric | Formula / Constraint | Decision Meaning |\n| :--- | :--- | :--- |\n| **SLE** | `Asset Value (AV) × Exposure Factor (EF)` | Dollar damage from 1 single incident |\n| **ALE** | `SLE × Annualized Rate of Occurrence (ARO)` | Expected yearly loss before controls |\n| **Control ROI** | `(ALE_before - ALE_after) - ACS` | Never spend `$200k` guarding a `$30k` ALE asset! |\n| **BCP Window** | `RTO + WRT <= MTD` (plus `RPO` backup age) | Tech restore + business verification must beat MTD |",
        callout: {
          kind: "myth",
          title: "Trap: Cyber Insurance Zeroes Out Risk",
          body: "Risk transference offsets financial loss ONLY—ultimate legal accountability and reputation risk stay as **Residual Risk** owned by senior management.",
        },
        links: [
          {
            label: "Open Risk & BCP Lab",
            description: "Test live AV/EF/ARO/ACS sliders and MTD >= RTO + WRT",
            kind: "sandbox",
            action: { tab: "labs", labSection: "risk-bcp" },
          },
        ],
      },
      {
        id: "d1-gov-traps",
        heading: "3. Policy Hierarchy & Exam Manager Lens",
        body: "- **Policies** sit mandatory at the top (high-level management intent), **Standards** pin mandatory specifics (e.g. `AES-256`), **Baselines** set minimum configs, **Procedures** give step-by-step runbooks, and **Guidelines** remain optional advice.\n- **Stop to scope before acting:** On 'FIRST/BEST' questions, identify asset value, business owner sign-off, or legal obligations before deploying technical blocks.",
        links: [
          {
            label: "Drill Domain 1 CAT",
            description: "Run a targeted 6-question adaptive drill on Risk Management",
            kind: "lab",
            action: { tab: "cat", catDomainId: "d1-risk" },
          },
        ],
      },
    ],
  },
  {
    id: "cissp-ch2-asset",
    unitId: "d2-asset",
    chapterNum: 2,
    code: "Domain 2 · 10%",
    title: "Asset Security",
    subtitle: "Classification, Roles, Retention & NIST 800-88 Sanitization",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Knowing who owns risk versus who administers ACLs—and why magnetic degaussers bounce harmlessly off modern NVMe SSDs—turns Domain 2 into easy points.",
    keyTakeaway: "Data Owner classifies & accepts risk; Custodian implements controls; SSDs require Physical Destruction or Crypto-Erase (never degaussing).",
    sections: [
      {
        id: "d2-roles",
        heading: "1. Owner vs Custodian vs Controller vs Processor",
        body: "Inside an enterprise, the **Data Owner** (senior business executive) assigns classification labels, approves retention rules, and accepts residual risk. The **Data Custodian** (SysAdmin/DBA) implements backups, encryption keys, and daily ACLs.\n\nUnder privacy laws like GDPR, the **Data Controller** decides *why and how* personal data is processed, whereas a **Data Processor** (SaaS payroll/cloud vendor) handles records strictly on the Controller's instructions.",
        callout: {
          kind: "analogy",
          title: "Executive vs Bank Vault Guard",
          body: "The Data Owner decides which jewels require which vault tier; the Data Custodian runs the locks, cameras, and daily vault patrols.",
        },
      },
      {
        id: "d2-sanitize",
        heading: "2. NIST SP 800-88 Sanitization & Media Matrix",
        body: "| Method | Strength | Works on Magnetic HDD? | Works on NVMe SSD? | Primary Use |\n| :--- | :---: | :---: | :---: | :--- |\n| **Clear** | Logical overwrite | Yes | Unreliable (wear leveling!) | Internal reuse within same org |\n| **Purge (Degauss)** | Magnetic erase | Yes | **NO (Solid-state)** | Decommissioning spinning platters |\n| **Purge (Crypto Erase)** | Destroy KMS/SED keys | Yes | **Yes** | Fast sanitization of encrypted SSD/cloud |\n| **Destroy** | Shred / Melt / Pulverize | Yes | Yes | Top-secret / hardware leaving custody |",
      },
      {
        id: "d2-lifecycle",
        heading: "3. Data Scoping, Remanence & Retention Discipline",
        body: "- **Retain ONLY per legal/business mandate:** Hoarding stale 12-year PII increases breach blast radius cleanly—automate defensible expiration.\n- **Cloud backups stay live across regions:** Confirm cryptographic erasure covers immutable snapshots and DR replicas when offboarding SaaS providers.",
        links: [
          {
            label: "Drill Domain 2 CAT",
            description: "Practice asset classification, GDPR roles, and scoping",
            kind: "lab",
            action: { tab: "cat", catDomainId: "d2-asset" },
          },
          {
            label: "Cloud Exit Dilemma",
            description: "Verify third-party multi-tenant storage decommissioning",
            kind: "lab",
            action: { tab: "dilemmas", dilemmaId: "dilemma-04-backup-decommission" },
          },
        ],
      },
    ],
  },
  {
    id: "cissp-ch3-arch",
    unitId: "d3-arch",
    chapterNum: 3,
    code: "Domain 3 · 13%",
    title: "Security Architecture & Engineering",
    subtitle: "Bell-LaPadula, Biba, Clark-Wilson, TPMs, AEAD & Life Safety",
    accent: "#8b5cf6",
    readMinutes: 7,
    hook: "Almost every candidate mixes up Bell-LaPadula vs Biba or Fail-Safe vs Fail-Secure once under timer pressure. Anchor the simple physical direction of each model.",
    keyTakeaway: "Bell-LaPadula = Confidentiality (No Read Up / No Write Down). Biba = Integrity (No Read Down / No Write Up). Life Safety egress MUST be Fail-Safe.",
    sections: [
      {
        id: "d3-models",
        heading: "1. Four Formal Security Models You Must Cold-Recognize",
        body: "• **Bell-LaPadula (Confidentiality):** Simple Security (`No Read Up`) + `*-Property` (`No Write Down`) stops classified leaks.\n• **Biba (Integrity):** Simple Integrity (`No Read Down`) + `*-Integrity` (`No Write Up`) stops untrusted low data corrupting high records.\n• **Clark-Wilson (Commercial Integrity):** Subjects touch Constrained Data Items (`CDIs`) ONLY via certified Transformation Procedures (`TPs`) enforcing Separation of Duties.\n• **Brewer-Nash (Chinese Wall):** Dynamically bars consultants from reading competing companies inside the same Conflict-of-Interest class.",
        callout: {
          kind: "rule",
          title: "2-Second Exam Flip Test",
          body: "Ask: 'Is the scenario preventing a SECRET from leaking (**Bell-LaPadula**) or preventing UNTRUSTED input from corrupting a database (**Biba / Clark-Wilson**)?'",
        },
        links: [
          {
            label: "Test Bell-LaPadula Live",
            description: "Try a Secret -> Unclassified write in the Security Model Sandbox",
            kind: "sandbox",
            action: {
              tab: "labs",
              labSection: "security-models",
              securityModelPreset: { model: "bell_lapadula", action: "write", subject_level: "secret", object_level: "unclassified" },
            },
          },
          {
            label: "Test Biba Write-Up Trap",
            description: "See Low Integrity writing to High Integrity blocked live",
            kind: "sandbox",
            action: {
              tab: "labs",
              labSection: "security-models",
              securityModelPreset: { model: "biba", action: "write", subject_level: "low", object_level: "high" },
            },
          },
        ],
      },
      {
        id: "d3-crypto-phys",
        heading: "2. Hardware Roots, AEAD Cryptography & Key Sizing",
        body: "**TPM 2.0** binds disk encryption keys to measured UEFI/kernel PCR boot hashes on the motherboard, whereas an **HSM** provides dedicated FIPS 140-3 network key-vault signing.\n\n| Algorithm Family | Standard Picks | Primary Job | Critical Rule |\n| :--- | :--- | :--- | :--- |\n| **AEAD Symmetric** | `AES-GCM`, `ChaCha20-Poly1305` | Confidentiality + Integrity | Never reuse nonce/IV under same key! |\n| **Key Exchange** | `ECDHE` / `DHE` | Session key agreement | Ephemeral keys deliver **Forward Secrecy** |\n| **Password KDF** | `Argon2id`, `bcrypt` | Slow salted password hashing | Never store passwords with raw `SHA-256`! |",
      },
      {
        id: "d3-safety",
        heading: "3. Physical Life Safety, CPTED & ICS Separation",
        body: "- **People ALWAYS outrank hardware:** Emergency egress doors MUST **fail-safe** (unlock cleanly on fire or outage); server rooms only fail-secure if safe human panic-bar egress remains unobstructed.\n- **CPTED & Fire Suppression:** Prune shrubbery near entryways, enforce mantraps against tailgating, and prefer clean-agent Halon replacements over wet sprinklers inside live rack rooms.",
        links: [
          {
            label: "Open Crypto Matrix",
            description: "Compare AES-GCM, RSA, ECC, SHA-3 & Argon2 exam traps",
            kind: "atlas",
            action: { tab: "labs", labSection: "matrices" },
          },
        ],
      },
    ],
  },
  {
    id: "cissp-ch4-net",
    unitId: "d4-net",
    chapterNum: 4,
    code: "Domain 4 · 13%",
    title: "Communication & Network Security",
    subtitle: "Zero Trust Micro-Segmentation, IPsec, 802.1X, WPA3 & DNSSEC",
    accent: "#06b6d4",
    readMinutes: 6,
    hook: "Perimeter firewalls alone died years ago. Modern CISSP scenarios test east-west lateral containment, protocol boundaries (AH vs ESP, DNSSEC vs DoT), and clean NAC.",
    keyTakeaway: "Site-to-site VPN = IPsec ESP Tunnel. NAC = 802.1X (Supplicant/Authenticator/RADIUS). DNSSEC signs integrity only—use DoH/DoT for privacy.",
    sections: [
      {
        id: "d4-protocols",
        heading: "1. IPsec AH vs ESP, Tunnel vs Transport",
        body: "Always separate **what gets protected** from **how packets travel**:\n- **AH (Authentication Header):** Signs integrity/origin INCLUDING outer IP headers—zero encryption, and **breaks behind NAT**!\n- **ESP (Encapsulating Security Payload):** Delivers both **encryption + integrity**, compatible cleanly with NAT-T (`UDP 4500`).\n- **Tunnel Mode** encapsulates the entire original IP packet inside new gateway headers (site-to-site VPNs); **Transport Mode** protects payload directly host-to-host.",
        callout: {
          kind: "rule",
          title: "Zero Trust Micro-Segmentation",
          body: "Assume breach inside internal VLANs too—verify device identity, mTLS certificates, and least-privilege east-west flows per workload.",
        },
      },
      {
        id: "d4-nac-wireless",
        heading: "2. 802.1X NAC Roles & Modern Protocol Distinctions",
        body: "| Protocol / Control | Components or Mechanism | Security Guarantee | Common Exam Trap |\n| :--- | :--- | :--- | :--- |\n| **IEEE 802.1X** | Supplicant + Authenticator + RADIUS | Port-level NAC authentication | Unauthenticated clients stay in quarantine VLAN |\n| **WPA3 Personal** | SAE (Dragonfly) | Stops offline PMKID cracking | Hidden SSIDs / MAC filters are NOT real security |\n| **DNSSEC** | Asymmetric `RRSIG` zones | DNS **Integrity & Origin** | Does NOT encrypt queries (use DoT/DoH for privacy!) |",
      },
      {
        id: "d4-defenses",
        heading: "3. BGP, SD-WAN & Perimeter Edge Traps",
        body: "- **Split-tunnel vs Full-tunnel VPN:** Split tunneling saves corporate bandwidth, yet opens an unmonitored backdoor straight from coffee-shop Wi-Fi onto corporate endpoints.\n- **DDoS Mitigation:** Volumetric floods (SYN/DNS amplification) must be scrubbed upstream at ISP/CDN scrubbing centers—not by resizing your internal office firewall.",
        links: [
          {
            label: "Drill Domain 4 CAT",
            description: "Practice OSI layers, Zero Trust, IPsec & DNSSEC",
            kind: "lab",
            action: { tab: "cat", catDomainId: "d4-net" },
          },
          {
            label: "VPN Zero-Day Dilemma",
            description: "Handle an unpatched VPN concentrator RCE as a manager",
            kind: "lab",
            action: { tab: "dilemmas", dilemmaId: "dilemma-03-zero-day-firewall" },
          },
        ],
      },
    ],
  },
  {
    id: "cissp-ch5-iam",
    unitId: "d5-iam",
    chapterNum: 5,
    code: "Domain 5 · 13%",
    title: "Identity & Access Management (IAM)",
    subtitle: "Kerberos 5, OIDC vs SAML, ABAC, Biometric CER & JML Automation",
    accent: "#3b82f6",
    readMinutes: 7,
    hook: "Access governance lives or dies on Joiner-Mover-Leaver automation and distinguishing Authentication (OIDC/SAML/Kerberos) from Authorization (OAuth 2.0).",
    keyTakeaway: "OAuth 2.0 is Authorization ONLY; OIDC adds JWT ID-token Authentication. Lower biometric CER = better. Context rules (time/geo/MDM) -> ABAC.",
    sections: [
      {
        id: "d5-kerb-fed",
        heading: "1. Kerberos 5 Tickets & Replay Prevention",
        body: "Kerberos never sends plaintext passwords across the wire: **AS** issues a **TGT** + TGS session key, **TGS** mints a **Service Ticket** encrypted for the target server, and encrypted timestamped **Authenticators** prevent ticket replay (demanding clock sync `<= 5 minutes`!).",
        callout: {
          kind: "analogy",
          title: "Theme Park Ticket Booth vs Ride Pass",
          body: "Your Driver's License (**AS**) buys a wristband (**TGT**); you flash that wristband at booths (**TGS**) to get ride-specific **Service Tickets** without showing your ID again.",
        },
        links: [
          {
            label: "Step Through Kerberos 5",
            description: "Walk all 6 AS/TGS/AP ticket exchanges & traps interactively",
            kind: "sandbox",
            action: { tab: "labs", labSection: "security-models" },
          },
        ],
      },
      {
        id: "d5-fed-models",
        heading: "2. Federation Standards & Access Control Models",
        body: "| Protocol / Model | Core Purpose | Format / Rule Style | Exam Distinction |\n| :--- | :--- | :--- | :--- |\n| **SAML 2.0** | Enterprise browser SSO | Signed **XML** assertions | IdP verifies user, SP grants app session |\n| **OAuth 2.0** | Delegated API **Authorization** | Scoped Access Tokens | **NOT** authentication! |\n| **OpenID Connect (OIDC)** | Mobile/Modern **Authentication** | JSON **JWT ID Token** atop OAuth | Use OIDC when apps need 'Sign In With...' |\n| **ABAC** | Dynamic context access | `Role + Geo + Device + Time` | Beats static RBAC when environment matters |",
      },
      {
        id: "d5-jml-bio",
        heading: "3. Biometric CER & Hostile Offboarding Order",
        body: "- **Biometric Crossover Error Rate (CER):** Lower CER where False Reject Rate equals False Accept Rate means a higher-accuracy system.\n- **Joiner-Mover-Leaver Hygiene:** Watch *Privilege Creep* when employees transfer departments—enforce periodic access recertification—and coordinate HR + IAM atomic revocation BEFORE termination meetings.",
        links: [
          {
            label: "Hostile Admin Offboarding",
            description: "Coordinate HR & atomic secret revocation before 2:00 PM",
            kind: "lab",
            action: { tab: "dilemmas", dilemmaId: "dilemma-05-insider-hr" },
          },
        ],
      },
    ],
  },
  {
    id: "cissp-ch6-assess",
    unitId: "d6-assess",
    chapterNum: 6,
    code: "Domain 6 · 12%",
    title: "Security Assessment & Testing",
    subtitle: "SOC 1/2/3 Audits, Rules of Engagement, Scans & KPI/KRI",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Assessments aren't just running Nessus—they require signed authorization first, choosing SOC 2 Type II over Type I for continuous assurance, and reading coverage depth.",
    keyTakeaway: "Signed RoE precedes testing. SaaS vendor trust = SOC 2 Type II. Credentialed scans cut false positives. Condition/Branch Coverage > Statement Coverage.",
    sections: [
      {
        id: "d6-audits",
        heading: "1. SOC Reports: Picking Type I vs Type II for Vendor Risk",
        body: "**SOC 1** examines controls affecting **financial reporting (ICFR)**; **SOC 2** audits Security/Availability/Privacy Trust Services Criteria under **NDA**; **SOC 3** summarizes SOC 2 cleanly for public website trust badges.\n\nAlways insist on **Type II** (`operating effectiveness tested across 6–12 months`), never merely Type I (`one single day snapshot`)!",
        callout: {
          kind: "rule",
          title: "Never Run Active Exploits Without Signed RoE",
          body: "Both legal liability and cloud AUP require written **Rules of Engagement (RoE)** defining IP scope, blackout windows, and emergency stop contacts first.",
        },
      },
      {
        id: "d6-scans-cov",
        heading: "2. Scanning Fidelity, Code Coverage & Metrics",
        body: "| Assessment Tool / Metric | Key Advantage | Watchout / Exam Contrast |\n| :--- | :--- | :--- |\n| **Credentialed Vuln Scan** | Inspects local patches & config accurately | Far fewer false positives than uncredentialed network scans |\n| **Pen Test vs Vuln Scan** | Actively chains exploits to prove business impact | Vuln scan finds known flaws passively without exploiting |\n| **Branch / Condition Coverage** | Tests BOTH `true` and `false` logic edges | Stronger than shallow Statement Coverage |\n| **KRI vs KPI** | Early risk-appetite warning (`unpatched criticals > 5`) | KPI measures operational SLA throughput (`MTTR`) |",
      },
      {
        id: "d6-traps",
        heading: "3. Log Reviews, Regression & Third-Party Scope",
        body: "- **Red/Blue/Purple Teams:** Purple teaming turns adversarial findings directly into SIEM detection signatures.\n- **Prioritize CVEs by exploitability + asset exposure:** Blindly auto-rebooting 1,400 servers breaks SLA; fix internet-facing known-exploited (KEV) flaws immediately cleanly.",
        links: [
          {
            label: "Compare SOC Audits Live",
            description: "Open the SOC 1/2/3 & Type I vs II decision table",
            kind: "atlas",
            action: { tab: "labs", labSection: "matrices" },
          },
          {
            label: "1,400 CVEs Dilemma",
            description: "Choose risk-ranked patching over cowboy auto-reboots",
            kind: "lab",
            action: { tab: "dilemmas", dilemmaId: "dilemma-02-scanner-vulns" },
          },
        ],
      },
    ],
  },
  {
    id: "cissp-ch7-ops",
    unitId: "d7-ops",
    chapterNum: 7,
    code: "Domain 7 · 13%",
    title: "Security Operations",
    subtitle: "PICERL IR, RFC 3227 Forensics, Parallel DR Tests & Change Control",
    accent: "#ef4444",
    readMinutes: 7,
    hook: "When an incident hits in Domain 7, panic invites two fatal mistakes: pulling power plugs (wiping RAM) or re-imaging compromised boxes before containment and forensic capture.",
    keyTakeaway: "Capture volatile RAM first (RFC 3227), Contain BEFORE Eradication/Recovery, test DR safely via Parallel Tests, and never bypass Change Management.",
    sections: [
      {
        id: "d7-ir-dr",
        heading: "1. PICERL Incident Response & RFC 3227 Volatility Order",
        body: "**RFC 3227** requires capturing forensic evidence from most fleeting to most persistent: `Registers/Cache -> Live RAM & Network Sockets -> Swap/Temp -> Local Disk -> Remote Syslogs -> Cold Backup Tapes` — always computing cryptographic hashes and logging **Chain of Custody** transfers.\n\nFollow the 7 NIST/ISC2 Incident steps strictly: `Detection -> Response/Triage -> Mitigation & Containment -> Reporting -> Recovery -> Remediation -> Lessons Learned`.",
        callout: {
          kind: "myth",
          title: "Never Wipe & Re-Image Before Forensic Triage",
          body: "Re-imaging immediately destroys root-cause malware in RAM and leaves attacker persistence backdoors untouched across sibling accounts!",
        },
      },
      {
        id: "d7-dr-tests",
        heading: "2. Five Disaster Recovery Testing Tiers",
        body: "| DR Test Type | Realism Level | Production Disruption? | Primary Value |\n| :--- | :---: | :---: | :--- |\n| **Checklist / Walkthrough** | Low | None | Verify call trees & missing playbooks |\n| **Simulation (Tabletop)** | Medium | None | Stress-test cross-team incident roles |\n| **Parallel Test** | **High** | **None** | Run live workloads on DR standby safely |\n| **Full Interruption** | Maximum | **Cuts Prod Offline** | Only after executive approval in maintenance windows |",
      },
      {
        id: "d7-ops-controls",
        heading: "3. Change Management & Insider Fraud Controls",
        body: "- **Change Advisory Board (CAB):** Even emergency patches require documented peer review, rollback scripts, and post-emergency ratification.\n- **Separation of Duties + Dual Control + Mandatory Vacations:** Splitting release approval from developers and rotating operators catches hidden embezzlement or unauthorized cron scripts fast.",
        links: [
          {
            label: "Inspect 7-Step IR Sequence",
            description: "Review PICERL order in Security Models & Lifecycles Lab",
            kind: "sandbox",
            action: { tab: "labs", labSection: "security-models" },
          },
          {
            label: "Drill Domain 7 CAT",
            description: "Test Forensics, DR Tests & CAB governance",
            kind: "lab",
            action: { tab: "cat", catDomainId: "d7-ops" },
          },
        ],
      },
    ],
  },
  {
    id: "cissp-ch8-sdlc",
    unitId: "d8-sdlc",
    chapterNum: 8,
    code: "Domain 8 · 10%",
    title: "Software Development Security",
    subtitle: "Shift-Left Threat Modeling, SAST/DAST/IAST/SCA, Polyinstantiation",
    accent: "#14b8a6",
    readMinutes: 6,
    hook: "Fixing design bugs after release costs 30x–100x more than catching them during Requirements & Architecture—plus modern exams emphasize SBOMs, API input separation, and MLS DBs.",
    keyTakeaway: "Threat model in Phase 1-2; use Parameterized Queries (never blocklists); track OSS CVEs via SBOM + SCA; forbid raw prod PII in Dev/Staging.",
    sections: [
      {
        id: "d8-devsecops",
        heading: "1. Shift-Left AppSec Gates (SAST, DAST, IAST, SCA)",
        body: "Catch flaws before production deploy by matching each testing scanner cleanly to its SDLC phase:\n\n| Scanner Type | Visibility | Pipeline Stage | Best Strength |\n| :--- | :---: | :--- | :--- |\n| **SAST** | White-box source | PR / IDE build | Spots SQLi, hard-coded secrets & unsafe calls early |\n| **SCA + SBOM** | Third-party dependencies | CI Build (CycloneDX/SPDX) | Flags vulnerable Log4j / OpenSSL transitive libs |\n| **DAST** | Black-box running HTTP | Staging / QA | Catches missing CORS/headers & live auth bypasses |\n| **IAST** | Instrumented runtime agent | Automated QA | Pinpoints exact line numbers with minimal false noise |",
      },
      {
        id: "d8-db-api",
        heading: "2. Database Polyinstantiation & Injection Immunity",
        body: "In **Multi-Level Secure (MLS)** databases, **Polyinstantiation** keeps multiple rows sharing the same primary key at different clearance levels—preventing covert *inference* where a `'Duplicate Primary Key'` database error betrays a Top-Secret project name to an Unclassified clerk!\n\nLikewise, defeat SQL Injection completely with **Parameterized Prepared Statements** (separating code structure from untrusted input parameters)—never flaky regex character blocklists.",
        callout: {
          kind: "rule",
          title: "Never Copy Raw Prod PII Into Dev or QA",
          body: "Development/staging boxes lack production monitoring & tight ACLs—always seed with **synthetic** or cryptographically **tokenized/masked** datasets.",
        },
      },
      {
        id: "d8-traps",
        heading: "3. Threat Modeling (STRIDE) & Supply-Chain Governance",
        body: "- **Threat model during Requirements/Design:** Fixing an architectural auth flaw costs `30x–100x` less pre-code than post-release.\n- **Protect CI/CD runners & signing keys:** Verify artifact checksums, lock branch protection rules, and scan PR diffs automatically for leaked cloud credentials.",
        links: [
          {
            label: "Open SDLC Testing Matrix",
            description: "Compare SAST, DAST, IAST, SCA & Fuzzing side by side",
            kind: "atlas",
            action: { tab: "labs", labSection: "matrices" },
          },
          {
            label: "Leaked GitHub Key Dilemma",
            description: "Handle exposed IAM credentials in the Manager Arena",
            kind: "lab",
            action: { tab: "dilemmas", dilemmaId: "dilemma-07-dev-secrets" },
          },
        ],
      },
    ],
  },
];
