import cogworksIcon from "../../assets/cogworks-icon.png";

export function CogWorksBrandEmblem({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <img
      src={cogworksIcon}
      alt="CogWorks"
      className={`shrink-0 rounded-2xl object-contain drop-shadow-[0_4px_14px_rgba(56,189,248,0.26)] ${className}`}
    />
  );
}

export function LoreWingEmblem({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cogworks-lore-grad" x1="2" y1="3" x2="22" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#2dd4bf" />
        </linearGradient>
      </defs>
      {/* Open geometric lens / pages */}
      <path
        d="M12 9.2C9.5 7.7 6.2 7.4 3.5 8.4V19.6C6.2 18.6 9.5 18.9 12 20.4C14.5 18.9 17.8 18.6 20.5 19.6V8.4C17.8 7.4 14.5 7.7 12 9.2Z"
        stroke="url(#cogworks-lore-grad)"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#10b981"
        fillOpacity="0.12"
      />
      <path d="M12 9.2V20.4" stroke="url(#cogworks-lore-grad)" strokeWidth="1.6" strokeLinecap="round" />
      {/* Centered curiosity spark above spine */}
      <path d="M12 2L12.9 4.1L15 5L12.9 5.9L12 8L11.1 5.9L9 5L11.1 4.1L12 2Z" fill="#6ee7b7" />
    </svg>
  );
}

export function ForgeWingEmblem({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cogworks-forge-grad" x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z"
        stroke="url(#cogworks-forge-grad)"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#a855f7"
        fillOpacity="0.14"
      />
      <path
        d="M13.2 6.5L8.2 12.6H12L10.8 17.5L15.8 11.4H12L13.2 6.5Z"
        fill="url(#cogworks-forge-grad)"
      />
    </svg>
  );
}

export const WieldWingEmblem = ForgeWingEmblem;

export function PressWingEmblem({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cogworks-press-grad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>
      <rect
        x="3.5"
        y="4.5"
        width="17"
        height="15"
        rx="2.5"
        stroke="url(#cogworks-press-grad)"
        strokeWidth="1.8"
        fill="#f43f5e"
        fillOpacity="0.14"
      />
      <path d="M7 8.5H17M7 12H13M7 15.5H12" stroke="url(#cogworks-press-grad)" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M16.5 11.5L18.5 13.5L15 17H13.5V15.5L16.5 11.5Z" fill="#fda4af" />
    </svg>
  );
}

export function MissionsWingEmblem({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cogworks-missions-grad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="8.5" stroke="url(#cogworks-missions-grad)" strokeWidth="1.8" fill="#f59e0b" fillOpacity="0.12" />
      <circle cx="12" cy="12" r="4.5" stroke="url(#cogworks-missions-grad)" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="1.6" fill="#22d3ee" />
    </svg>
  );
}

export function PreferencesWingEmblem({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cogworks-prefs-grad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="8.5" stroke="url(#cogworks-prefs-grad)" strokeWidth="1.7" fill="#6366f1" fillOpacity="0.12" />
      <path d="M7.5 9.5H16.5M7.5 14.5H16.5" stroke="url(#cogworks-prefs-grad)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10.2" cy="9.5" r="1.9" fill="#0f172a" stroke="#a5b4fc" strokeWidth="1.5" />
      <circle cx="14.2" cy="14.5" r="1.9" fill="#0f172a" stroke="#67e8f9" strokeWidth="1.5" />
    </svg>
  );
}

type CodexArtTheme =
  | "systems"
  | "physics"
  | "chemlife"
  | "math"
  | "neural"
  | "silicon"
  | "dialectics"
  | "harmonics";

const CODEX_ART_THEME_MAP: Record<string, CodexArtTheme> = {
  systhink: "systems",
  distsys: "systems",
  economics: "systems",
  geopolitics: "systems",
  physics: "physics",
  em: "physics",
  relativity: "physics",
  astro: "physics",
  quantum: "physics",
  matfluid: "physics",
  genchem: "chemlife",
  orgo: "chemlife",
  cellbio: "chemlife",
  biochem: "chemlife",
  physiology: "chemlife",
  earthlife: "chemlife",
  culinary: "chemlife",
  mcat: "chemlife",
  socpub: "chemlife",
  molbio: "chemlife",
  alife: "chemlife",
  pchem: "chemlife",
  inorg: "chemlife",
  analyt: "chemlife",
  algebra: "math",
  calculus: "math",
  linalg: "math",
  probstats: "math",
  diffeq: "math",
  infotheory: "math",
  quantfin: "math",
  finlit: "math",
  ml: "neural",
  llm: "neural",
  agents: "neural",
  neuro: "neural",
  cogpsych: "neural",
  algorithms: "silicon",
  comporg: "silicon",
  systems: "silicon",
  networking: "silicon",
  cyber: "silicon",
  cissp: "silicon",
  gamedesign: "silicon",
  gameeng: "silicon",
  philosophy: "dialectics",
  religion: "dialectics",
  logic: "dialectics",
  lawhist: "dialectics",
  rhetoric: "dialectics",
  lsat: "dialectics",
  chemqual: "chemlife",
  music: "harmonics",
  lingart: "harmonics",
  signals: "harmonics",
  control: "physics",
  networks: "systems",
  bayesian: "neural",
  topology: "math",
  qcomp: "physics",
  rlworld: "neural",
  zkcrypto: "silicon",
  architecture: "systems",
  pharma: "chemlife",
  design: "harmonics",
  geometry: "math",
  coding: "silicon",
  geoscience: "physics",
};

export function CodexHeroArt({
  factoryId,
  accent,
  className = "h-auto w-full",
}: {
  factoryId: string;
  accent: string;
  className?: string;
}) {
  const safeId = factoryId.replace(/[^a-z0-9_-]/gi, "_");
  const glowId = `codex-glow-${safeId}`;
  const gradId = `codex-grad-${safeId}`;
  const gridId = `codex-grid-${safeId}`;
  const theme = CODEX_ART_THEME_MAP[factoryId] || "dialectics";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 168"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="65%" stopColor={accent} stopOpacity="0.06" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gradId} x1="20" y1="16" x2="220" y2="152" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.65" />
        </linearGradient>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" stroke="#1e293b" strokeWidth="0.7" strokeOpacity="0.55" />
        </pattern>
      </defs>

      <rect x="0" y="0" width="240" height="168" rx="14" fill={`url(#${gridId})`} />
      <circle cx="120" cy="84" r="78" fill={`url(#${glowId})`} />

      {theme === "systems" && (
        <g>
          {/* Ripple backdrop + Stock tank */}
          <circle cx="164" cy="54" r="34" stroke={accent} strokeOpacity="0.2" strokeDasharray="3 3" />
          <circle cx="164" cy="54" r="20" stroke={accent} strokeOpacity="0.32" />
          <rect x="94" y="68" width="52" height="32" rx="6" fill="#0f172a" stroke={accent} strokeWidth="1.8" />
          <path d="M 102 84 H 138" stroke={accent} strokeOpacity="0.35" strokeWidth="1.2" />
          {/* Reinforcing & Balancing Feedback Loops */}
          <path
            d="M 94 79 C 46 66, 46 112, 94 94"
            stroke={`url(#${gradId})`}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M 88 91 L 95 94 L 91 101" stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M 146 78 C 194 64, 196 116, 146 95"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Delay hash marks on feedback arc */}
          <path d="M 176 78 L 184 84 M 179 88 L 187 94" stroke="#f8fafc" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="62" cy="84" r="10" fill="#090d16" stroke={accent} strokeWidth="1.3" />
          <text x="62" y="87.5" textAnchor="middle" fill={accent} fontSize="9.5" fontWeight="700">R+</text>
          <circle cx="164" cy="54" r="4.5" fill={accent} />
          <circle cx="120" cy="128" r="3.5" fill="#94a3b8" fillOpacity="0.6" />
          <path d="M 120 100 V 124" stroke="#475569" strokeWidth="1.4" strokeDasharray="3 2" />
        </g>
      )}

      {theme === "physics" && (
        <g>
          {/* Keplerian orbits & standing wave crest */}
          <ellipse
            cx="120"
            cy="84"
            rx="82"
            ry="32"
            transform="rotate(-18 120 84)"
            stroke={accent}
            strokeOpacity="0.55"
            strokeWidth="1.6"
          />
          <ellipse
            cx="120"
            cy="84"
            rx="66"
            ry="24"
            transform="rotate(24 120 84)"
            stroke="#94a3b8"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
          <path
            d="M 28 124 Q 60 98 92 124 T 156 124 T 212 124"
            stroke={accent}
            strokeOpacity="0.7"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Core & Orbiting Body + Tangent Vector */}
          <circle cx="120" cy="84" r="12" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.8" />
          <circle cx="120" cy="84" r="4.5" fill={accent} />
          <circle cx="182" cy="56" r="5" fill="#f8fafc" stroke={accent} strokeWidth="1.8" />
          <path d="M 182 56 L 204 42" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M 197 41 L 205 41.5 L 202 49" stroke={accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {theme === "chemlife" && (
        <g>
          {/* Hexagonal aromatic ring */}
          <polygon
            points="78,44 106,60 106,92 78,108 50,92 50,60"
            fill={accent}
            fillOpacity="0.1"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="78" cy="76" r="16" stroke={accent} strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="3 3" />
          <path d="M 106 60 L 128 48 M 106 92 L 130 106" stroke="#94a3b8" strokeOpacity="0.6" strokeWidth="1.6" />
          {/* Flowing double helix */}
          <path d="M 134 36 C 176 54, 146 114, 192 132" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 192 36 C 146 54, 176 114, 134 132" stroke="#94a3b8" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M 148 52 H 178 M 156 84 H 170 M 148 116 H 178" stroke={accent} strokeOpacity="0.55" strokeWidth="1.4" />
          <circle cx="78" cy="44" r="3.5" fill={accent} />
          <circle cx="106" cy="92" r="3.5" fill="#f8fafc" />
          <circle cx="192" cy="36" r="3.5" fill={accent} />
          <circle cx="134" cy="132" r="3.5" fill={accent} />
        </g>
      )}

      {theme === "math" && (
        <g>
          {/* Axes */}
          <path d="M 36 132 H 208 M 44 28 V 140" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
          {/* Shaded integral slice */}
          <path
            d="M 92 132 L 92 72 C 110 50, 134 46, 152 68 L 152 132 Z"
            fill={accent}
            fillOpacity="0.16"
          />
          {/* Smooth analytic curve */}
          <path
            d="M 44 122 C 66 118, 78 86, 102 60 C 122 38, 144 46, 162 82 C 178 112, 192 94, 206 54"
            stroke={accent}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Tangent slope line */}
          <path d="M 76 80 L 146 36" stroke="#f8fafc" strokeOpacity="0.75" strokeWidth="1.4" strokeDasharray="4 3" />
          <circle cx="110" cy="58" r="4.5" fill={accent} />
          <circle cx="162" cy="82" r="3.5" fill="#94a3b8" />
          <circle cx="202" cy="60" r="3.5" fill={accent} />
        </g>
      )}

      {theme === "neural" && (
        <g>
          {/* Layered synaptic / attention connections */}
          <path d="M 52 50 L 120 42 M 52 50 L 120 84 M 52 84 L 120 42 M 52 84 L 120 126 M 52 118 L 120 84 M 52 118 L 120 126" stroke="#475569" strokeWidth="1.3" />
          <path d="M 120 42 L 188 66 M 120 84 L 188 66 M 120 84 L 188 106 M 120 126 L 188 106" stroke="#475569" strokeWidth="1.3" />
          {/* Highlighted active inference pathway */}
          <path d="M 52 84 L 120 84 L 188 66" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 52 50 L 120 42 L 188 66" stroke={accent} strokeOpacity="0.45" strokeWidth="1.5" />
          {[50, 84, 118].map((y) => (
            <circle key={`in-${y}`} cx="52" cy={y} r="6.5" fill="#0f172a" stroke={y === 84 ? accent : "#64748b"} strokeWidth="1.7" />
          ))}
          {[42, 84, 126].map((y) => (
            <circle key={`mid-${y}`} cx="120" cy={y} r="7.5" fill="#0f172a" stroke={y === 84 ? accent : "#94a3b8"} strokeWidth="1.8" />
          ))}
          <circle cx="188" cy="66" r="8.5" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2" />
          <circle cx="188" cy="66" r="3.5" fill={accent} />
          <circle cx="188" cy="106" r="7" fill="#0f172a" stroke="#64748b" strokeWidth="1.6" />
        </g>
      )}

      {theme === "silicon" && (
        <g>
          {/* Circuit traces radiating from core die */}
          <path d="M 86 58 H 52 L 38 44 M 86 84 H 34 M 86 110 H 52 L 38 124" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 154 58 H 188 L 202 44 M 154 84 H 206 M 154 110 H 188 L 202 124" stroke={accent} strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 104 50 V 26 M 136 50 V 26 M 104 118 V 142 M 136 118 V 142" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
          {/* Central processor die */}
          <rect x="86" y="50" width="68" height="68" rx="10" fill="#0f172a" stroke={accent} strokeWidth="1.8" />
          <rect x="98" y="62" width="44" height="44" rx="6" fill={accent} fillOpacity="0.14" stroke={accent} strokeOpacity="0.5" strokeWidth="1.3" />
          <path d="M 108 84 H 132 M 120 72 V 96" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="38" cy="44" r="3" fill="#94a3b8" />
          <circle cx="202" cy="44" r="3.5" fill={accent} />
          <circle cx="206" cy="84" r="3.5" fill={accent} />
          <circle cx="38" cy="124" r="3" fill="#94a3b8" />
        </g>
      )}

      {theme === "dialectics" && (
        <g>
          {/* Astrolabe rings & overlapping dialectical lenses */}
          <circle cx="120" cy="84" r="56" stroke="#334155" strokeWidth="1.3" strokeDasharray="4 4" />
          <circle cx="120" cy="84" r="42" stroke="#475569" strokeWidth="1.2" />
          <circle cx="98" cy="84" r="32" fill={accent} fillOpacity="0.08" stroke={accent} strokeWidth="1.7" />
          <circle cx="142" cy="84" r="32" fill="#94a3b8" fillOpacity="0.06" stroke="#94a3b8" strokeOpacity="0.7" strokeWidth="1.6" />
          <path d="M 120 20 V 148 M 56 84 H 184" stroke="#475569" strokeOpacity="0.6" strokeWidth="1.1" />
          <circle cx="120" cy="84" r="4.5" fill={accent} />
          <circle cx="120" cy="28" r="3" fill={accent} />
          <circle cx="120" cy="140" r="3" fill="#94a3b8" />
        </g>
      )}

      {theme === "harmonics" && (
        <g>
          {/* Harmonic overtones + perspective grid */}
          <path d="M 30 130 L 120 42 L 210 130" stroke="#334155" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 52 130 H 188 M 74 108 H 166" stroke="#334155" strokeWidth="1.1" />
          <path d="M 32 84 Q 76 34, 120 84 T 208 84" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <path d="M 32 84 Q 54 54, 76 84 T 120 84 T 164 84 T 208 84" stroke="#94a3b8" strokeOpacity="0.65" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="32" cy="84" r="3.5" fill={accent} />
          <circle cx="120" cy="84" r="4" fill="#f8fafc" stroke={accent} strokeWidth="1.5" />
          <circle cx="208" cy="84" r="3.5" fill={accent} />
        </g>
      )}
    </svg>
  );
}
