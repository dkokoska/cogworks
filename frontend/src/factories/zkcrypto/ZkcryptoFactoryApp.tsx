import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  BookOpen,
  Compass,
  Film,
  Grid,
  KeyRound,
  Layers,
  Lock,
  Map,
  PictureInPicture2,
  Shield,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, ZKCRYPTO_TOUR_STEPS } from "../../core/components/GuidedTour";
import { LoreCodexTab } from "../../core/components/LoreCodexTab";
import { LoreTabBar } from "../../core/components/LoreTabBar";
import { ToyShowMeOverlay } from "../../core/components/ToyShowMeOverlay";
import { LoreAtlasCoachTab } from "../../core/components/lore/LoreAtlasCoachTab";
import { LoreExploreMapTab } from "../../core/components/lore/LoreExploreMapTab";
import { LoreGuidedLabsTab } from "../../core/components/lore/LoreGuidedLabsTab";
import { LorePracticeTab } from "../../core/components/lore/LorePracticeTab";
import { LORE_FACTORY_CURIOSITY, recordDiscovery } from "../../core/loreCuriosity";
import { useFactoryTab } from "../../core/navigation";
import { getDemoForTab, TOY_DEMOS } from "../../core/toyDemos";
import type { FactoryInfo, StudioVideoItem, ZkcryptoCurriculum, ZkcryptoLabAction } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { ZKCRYPTO_CODEX_CHAPTERS } from "./codexData";
import { EccCurveLab } from "./components/EccCurveLab";
import { LatticeLweLab } from "./components/LatticeLweLab";
import { ShamirSecretLab } from "./components/ShamirSecretLab";
import { ZeroKnowledgeLab } from "./components/ZeroKnowledgeLab";

type ZkcryptoTab =
  | "overview"
  | "codex"
  | "labs"
  | "ecc-lab"
  | "shamir-lab"
  | "zkp-lab"
  | "lwe-lab"
  | "drills"
  | "atlas";

const VALID_TABS: ZkcryptoTab[] = [
  "overview",
  "codex",
  "labs",
  "ecc-lab",
  "shamir-lab",
  "zkp-lab",
  "lwe-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<ZkcryptoTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "ecc-lab": "ECC & ECDH",
  "shamir-lab": "Shamir Secret Sharing",
  "zkp-lab": "Zero-Knowledge 3-Color",
  "lwe-lab": "LWE Lattice & Babai",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, ZkcryptoTab> = {
  "zk1-modular-ecc": "ecc-lab",
  "zk2-ecdh-signatures": "ecc-lab",
  "zk3-shamir-mpc": "shamir-lab",
  "zk4-commitments-merkle": "zkp-lab",
  "zk5-zkp-snarks": "zkp-lab",
  "zk6-lattices-lwe": "lwe-lab",
};

export function ZkcryptoFactoryApp({
  factory,
  showHomeButton,
  initialTour = false,
  initialTab,
  initialDemo,
  onGoHome,
  onOpenAiSettings,
}: {
  factory: FactoryInfo;
  showHomeButton: boolean;
  initialTour?: boolean;
  initialTab?: string;
  initialDemo?: string;
  onGoHome: () => void;
  onOpenAiSettings: () => void;
}) {
  const accent = factory.accent_color || "#e879f9";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<ZkcryptoCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<ZkcryptoTab>({
    factoryId: "zkcrypto",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "zkcrypto" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");

  const [eccPreset, setEccPreset] = useState<string>("ecdh_standard_exchange");
  const [shamirPreset, setShamirPreset] = useState<string>("exact_3_of_5");
  const [zkpPreset, setZkpPreset] = useState<string>("honest_20_rounds");
  const [lwePreset, setLwePreset] = useState<string>("good_basis_goldilocks");

  const [tutorTopic, setTutorTopic] = useState<string>("Elliptic Curves, Shamir Secrets, ZKP & LWE Lattices");
  const [pendingPrompt, setPendingPrompt] = useState<string>("");

  const refreshPins = useCallback(() => {
    cogworksApi.listVideos({ factory_id: "zkcrypto" }).then((r) => setPinnedVideos(r.videos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cogworksApi
      .getZkcryptoCurriculum()
      .then((c) => {
        setCurriculum(c);
        if (c.labs[0]) setActiveLabId(c.labs[0].id);
      })
      .catch(() => {});
    cogworksApi.getLabProgress("zkcrypto").then((r) => setCompletedSteps(r.completed_steps || {})).catch(() => {});
    refreshPins();
    const onVideosChanged = () => refreshPins();
    window.addEventListener("cogworks:videos-changed", onVideosChanged);
    return () => window.removeEventListener("cogworks:videos-changed", onVideosChanged);
  }, [refreshPins]);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.zkcrypto?.sandboxLabels?.[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `zkcrypto-${activeTab}`,
      factoryId: "zkcrypto",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, ZKCRYPTO_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = ZKCRYPTO_TOUR_STEPS[clamped];
      const act = step?.action;
      if (act?.eccPreset) setEccPreset(act.eccPreset);
      if (act?.shamirPreset) setShamirPreset(act.shamirPreset);
      if (act?.zkpPreset) setZkpPreset(act.zkpPreset);
      if (act?.lwePreset) setLwePreset(act.lwePreset);
      if (act?.tab && VALID_TABS.includes(act.tab as ZkcryptoTab)) setActiveTab(act.tab as ZkcryptoTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: ZkcryptoLabAction) => {
      if (action.codexUnitId) {
        setCodexUnitId(action.codexUnitId);
        setActiveTab("codex");
        return;
      }
      if (action.labId) {
        setActiveLabId(action.labId);
        setActiveTab("labs");
        return;
      }
      if (action.eccPreset) setEccPreset(action.eccPreset);
      if (action.shamirPreset) setShamirPreset(action.shamirPreset);
      if (action.zkpPreset) setZkpPreset(action.zkpPreset);
      if (action.lwePreset) setLwePreset(action.lwePreset);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.tab && VALID_TABS.includes(action.tab)) setActiveTab(action.tab);
    },
    [setActiveTab]
  );

  const handleAskTutor = useCallback(
    (nextTopic: string, prompt: string) => {
      setTutorTopic(nextTopic);
      setPendingPrompt(prompt);
      setActiveTab("atlas");
    },
    [setActiveTab]
  );

  const handleStartDemo = useCallback(
    (demoId: string) => {
      const demo = TOY_DEMOS[demoId];
      if (!demo) return;
      setActiveTab(demo.tab as ZkcryptoTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const pinnedByYoutubeId = useMemo(() => {
    const m = new globalThis.Map<string, StudioVideoItem>();
    for (const v of pinnedVideos) {
      if (v.youtube_id) m.set(v.youtube_id, v);
    }
    return m;
  }, [pinnedVideos]);

  const handleWatchFrontierTalk = useCallback(
    (youtubeId: string) => {
      const pinned = pinnedByYoutubeId.get(youtubeId);
      if (pinned) {
        openPiP(pinned, pinned.start_seconds || 0, { dockLeft: true });
      } else {
        openVideoStudio({
          factoryId: "zkcrypto",
          factoryName: factory.name,
          factoryAccent: accent,
          initialTab: "curated",
          libraryMode: true,
        });
      }
    },
    [pinnedByYoutubeId, openPiP, openVideoStudio, factory.name, accent]
  );

  const renderFrontierTalksGrid = useCallback(
    (videos: ZkcryptoCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-fuchsia-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Computerphile, Numberphile &amp; Secret Sharing
            </div>
            <h3 className="text-sm font-bold text-white">
              Elliptic Curve Hops, Visual Shamir Thresholds, Avi Wigderson ZKP &amp; LWE Lattice Talks
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "zkcrypto",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-fuchsia-500/35 bg-fuchsia-500/10 px-3 py-1.5 text-xs font-semibold text-fuchsia-200 hover:bg-fuchsia-500/20"
          >
            Open Frontier Picks
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {videos.map((v) => {
            const pinned = pinnedByYoutubeId.get(v.youtube_id);
            return (
              <button
                key={v.youtube_id}
                type="button"
                onClick={() => handleWatchFrontierTalk(v.youtube_id)}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-fuchsia-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-fuchsia-300">
                    {v.channel} · {v.focus}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-slate-200">
                  <PictureInPicture2 className="h-3 w-3 text-fuchsia-300" />
                  {pinned ? "Watch PiP" : "Pin Talk"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    ),
    [pinnedByYoutubeId, handleWatchFrontierTalk, openVideoStudio, factory.name, accent]
  );

  const navTabs = [
    { id: "overview" as ZkcryptoTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as ZkcryptoTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as ZkcryptoTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "ecc-lab" as ZkcryptoTab,
      label: "ECC & ECDH",
      icon: <Shield className="h-4 w-4" />,
      tagline: "Mod-97 Curves",
      badge: "Play · ECC",
    },
    {
      id: "shamir-lab" as ZkcryptoTab,
      label: "Shamir Vault",
      icon: <KeyRound className="h-4 w-4" />,
      tagline: "Lagrange k-of-n",
      badge: "Play · MPC",
    },
    {
      id: "zkp-lab" as ZkcryptoTab,
      label: "Zero-Knowledge",
      icon: <Lock className="h-4 w-4" />,
      tagline: "3-Coloring (8/9)^R",
      badge: "Play · ZKP",
    },
    {
      id: "lwe-lab" as ZkcryptoTab,
      label: "LWE Lattices",
      icon: <Grid className="h-4 w-4" />,
      tagline: "Babai & ML-KEM",
      badge: "Play · PQC",
    },
    { id: "drills" as ZkcryptoTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as ZkcryptoTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.zkcrypto?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("zkcrypto", activeTab);

  const labsByUnitId = useMemo(() => {
    if (!curriculum) return {};
    const m: Record<string, { id: string; title: string; doneCount: number }> = {};
    for (const l of curriculum.labs) {
      m[l.unit_id] = {
        id: l.id,
        title: l.title,
        doneCount: l.steps.filter((s) => completedSteps[s.id]).length,
      };
    }
    return m;
  }, [curriculum, completedSteps]);

  const atlasSections = useMemo(() => {
    if (!curriculum) return [];
    return [
      {
        id: "landmarks",
        label: `Crypto Milestones (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-fuchsia-300">{lm.finding}</div>
                <div className="text-slate-300">{lm.lesson}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "videos",
        label: `Companion Talks (${curriculum.related_videos.length})`,
        render: () => renderFrontierTalksGrid(curriculum.related_videos),
      },
      {
        id: "library",
        label: `Reading List (${curriculum.library.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.library.map((bk) => (
              <div key={bk.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{bk.title}</div>
                <div className="text-[11px] text-fuchsia-300">
                  {bk.author} · {bk.category}
                </div>
                <div className="text-slate-300">{bk.why}</div>
              </div>
            ))}
          </div>
        ),
      },
    ];
  }, [curriculum, renderFrontierTalksGrid]);

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => {
          setTourActive(true);
          handleTourStep(0);
        }}
        onOpenAiSettings={onOpenAiSettings}
      />

      <div className="mx-auto max-w-[1680px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">
        <LoreTabBar
          tabs={navTabs}
          activeTab={activeTab}
          onSelectTab={(id) => {
            setActiveTab(id);
            if (activeDemo && activeDemo.tab !== id) setActiveDemoId(null);
          }}
          accentColor={accent}
          showMe={{
            visible: Boolean(tabDemo && !activeDemoId),
            label: tabDemo ? `Show Me: ${tabDemo.title}` : "Show Me",
            onClick: () => tabDemo && setActiveDemoId(tabDemo.id),
          }}
        />

        {tourActive && (
          <GuidedTour
            stepIndex={tourIndex}
            steps={ZKCRYPTO_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as ZkcryptoLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Modern Cryptography, Zero-Knowledge &amp; Post-Quantum Lattices...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<Shield className="h-3.5 w-3.5" />}
                  eyebrow="Lore · CS & Cyber · Elliptic Curves, Shamir Secrets, ZKP & Lattices"
                  headline="Prove Secrets Without Leaking Them & Armor Keys Against Quantum Threat"
                  description="Watch elliptic curve ECDH lock matching secrets mod 97, prove Shamir thresholds recover f(0) with k shares yet leak 0 bits at k−1, catch dishonest 3-coloring provers via (8/9)^R, and break skewed lattice bases via Babai rounding."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch Elliptic Curve ECDH Explorer",
                      subtitle: "Trace modular scalar hops & shared secrets over F_97",
                      highlight: true,
                      onClick: () => setActiveTab("ecc-lab"),
                    },
                    ...rabbitHoles.map((rh) => ({
                      title: rh.title,
                      subtitle: rh.why,
                      onClick: () => handleStartDemo(rh.demoId),
                    })),
                  ]}
                  units={curriculum.units.map((u) => ({
                    id: u.id,
                    code: u.code,
                    title: u.title,
                    subtitle: u.subtitle,
                    description: u.description,
                    accent: u.accent,
                    durationMin: u.duration_min,
                    keyConcepts: u.key_concepts,
                  }))}
                  labsByUnitId={labsByUnitId}
                  onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                  onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "ecc-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="zkcrypto"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={ZKCRYPTO_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="zkcrypto"
                factoryName={factory.name}
                accentColor={accent}
                labs={curriculum.labs}
                activeLabId={activeLabId}
                onSelectLab={setActiveLabId}
                completedSteps={completedSteps}
                onStepsUpdated={setCompletedSteps}
                onNavigate={handleNavigate}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
              />
            )}

            {activeTab === "ecc-lab" && (
              <EccCurveLab
                presets={curriculum.ecc_presets}
                initialPreset={eccPreset}
              />
            )}

            {activeTab === "shamir-lab" && (
              <ShamirSecretLab
                presets={curriculum.shamir_presets}
                initialPreset={shamirPreset}
              />
            )}

            {activeTab === "zkp-lab" && (
              <ZeroKnowledgeLab
                presets={curriculum.zkp_presets}
                initialPreset={zkpPreset}
              />
            )}

            {activeTab === "lwe-lab" && (
              <LatticeLweLab
                presets={curriculum.lwe_presets}
                initialPreset={lwePreset}
              />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="zkcrypto"
                accentColor={accent}
                quizTitle="Elliptic Curves, Shamir, ZKP & LWE Recall Checks"
                rubricTitle="Open-Ended Nonce Reuse, Zero-Leakage & Goldilocks Noise Synthesis"
                rubricPlaceholder="Explain why ECDSA nonce reuse leaks signing keys, how k−1 Shamir shares leak 0 bits, or why LWE needs noise between 0 and q/4..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="zkcrypto"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter ECDH, ECDSA, Shamir, Lagrange, Commitment, Fiat–Shamir, ZKP, Babai, LWE, ML-KEM..."
                tutorContextKey="zkcrypto-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices: F_97 Elliptic Curve ECDH, ECDSA Nonce Traps, Mod-257 Shamir Secret Sharing & Lagrange Interpolation, Pedersen Commitments & Fiat–Shamir, 3-Coloring ZKP Soundness & Simulator, Orthogonal vs Skewed Babai CVP & Goldilocks LWE / ML-KEM"
                pendingPrompt={pendingPrompt}
                onConsumedPrompt={() => setPendingPrompt("")}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
