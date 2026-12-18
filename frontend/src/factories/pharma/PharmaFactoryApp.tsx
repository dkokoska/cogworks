import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookMarked,
  BookOpen,
  Compass,
  Film,
  GitMerge,
  HeartPulse,
  Layers,
  Map,
  PictureInPicture2,
  Shield,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, PHARMA_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, PharmaCurriculum, PharmaLabAction, StudioVideoItem } from "../../core/types";
import { useVideoStudio } from "../../core/VideoStudioContext";
import { PHARMA_CODEX_CHAPTERS } from "./codexData";
import { AdaptiveImmunityLab } from "./components/AdaptiveImmunityLab";
import { PkDosingLab } from "./components/PkDosingLab";
import { ReceptorPdLab } from "./components/ReceptorPdLab";
import { ResistanceEvoLab } from "./components/ResistanceEvoLab";

type PharmaTab =
  | "overview"
  | "codex"
  | "labs"
  | "pk-lab"
  | "receptor-lab"
  | "immunity-lab"
  | "resistance-lab"
  | "drills"
  | "atlas";

const VALID_TABS: PharmaTab[] = [
  "overview",
  "codex",
  "labs",
  "pk-lab",
  "receptor-lab",
  "immunity-lab",
  "resistance-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<PharmaTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "pk-lab": "PK & Dosing",
  "receptor-lab": "Receptor PD",
  "immunity-lab": "Immunity",
  "resistance-lab": "AMR Evolution",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, PharmaTab> = {
  "ph1-pk-adme": "pk-lab",
  "ph2-loading-renal": "pk-lab",
  "ph3-receptor-pd": "receptor-lab",
  "ph4-innate-adaptive": "immunity-lab",
  "ph5-memory-vaccines": "immunity-lab",
  "ph6-amr-evolution": "resistance-lab",
};

export function PharmaFactoryApp({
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
  const accent = factory.accent_color || "#14b8a6";
  const { openPiP, openVideoStudio } = useVideoStudio();

  const [curriculum, setCurriculum] = useState<PharmaCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [pinnedVideos, setPinnedVideos] = useState<StudioVideoItem[]>([]);
  const [activeTab, setActiveTab] = useFactoryTab<PharmaTab>({
    factoryId: "pharma",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "pharma" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("landmarks");

  const [pkPreset, setPkPreset] = useState<string>("standard_maintenance");
  const [receptorPreset, setReceptorPreset] = useState<string>("competitive_shift_right");
  const [immunityPreset, setImmunityPreset] = useState<string>("primary_naive_infection");
  const [resistancePreset, setResistancePreset] = useState<string>("mutant_selection_window");

  const [tutorTopic, setTutorTopic] = useState<string>(
    "Pharmacokinetics, Receptor Hill PD, Adaptive Immunity & Antibiotic Resistance"
  );
  const [pendingPrompt, setPendingPrompt] = useState<string>("");

  const refreshPins = useCallback(() => {
    cogworksApi.listVideos({ factory_id: "pharma" }).then((r) => setPinnedVideos(r.videos || [])).catch(() => {});
  }, []);

  useEffect(() => {
    cogworksApi
      .getPharmaCurriculum()
      .then((c) => {
        setCurriculum(c);
        if (c.labs[0]) setActiveLabId(c.labs[0].id);
      })
      .catch(() => {});
    cogworksApi.getLabProgress("pharma").then((r) => setCompletedSteps(r.completed_steps || {})).catch(() => {});
    refreshPins();
    const onVideosChanged = () => refreshPins();
    window.addEventListener("cogworks:videos-changed", onVideosChanged);
    return () => window.removeEventListener("cogworks:videos-changed", onVideosChanged);
  }, [refreshPins]);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.pharma?.sandboxLabels?.[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `pharma-${activeTab}`,
      factoryId: "pharma",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, PHARMA_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = PHARMA_TOUR_STEPS[clamped];
      const act = step?.action;
      if (act?.pkPreset) setPkPreset(act.pkPreset);
      if (act?.receptorPreset) setReceptorPreset(act.receptorPreset);
      if (act?.immunityPreset) setImmunityPreset(act.immunityPreset);
      if (act?.resistancePreset) setResistancePreset(act.resistancePreset);
      if (act?.tab && VALID_TABS.includes(act.tab as PharmaTab)) setActiveTab(act.tab as PharmaTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: PharmaLabAction) => {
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
      if (action.pkPreset) setPkPreset(action.pkPreset);
      if (action.receptorPreset) setReceptorPreset(action.receptorPreset);
      if (action.immunityPreset) setImmunityPreset(action.immunityPreset);
      if (action.resistancePreset) setResistancePreset(action.resistancePreset);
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
      setActiveTab(demo.tab as PharmaTab);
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
          factoryId: "pharma",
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
    (videos: PharmaCurriculum["related_videos"]) => (
      <div className="rounded-2xl border border-teal-500/25 bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-400 inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              Companion Video Library · Pharmacology &amp; Immunology Talks
            </div>
            <h3 className="text-sm font-bold text-white">
              PK/ADME Half-Life, Receptor Hill Curves, Adaptive Immune Defense &amp; Antibiotic Stewardship
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              openVideoStudio({
                factoryId: "pharma",
                factoryName: factory.name,
                factoryAccent: accent,
                initialTab: "curated",
                libraryMode: true,
              })
            }
            className="rounded-xl border border-teal-500/35 bg-teal-500/10 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-500/20"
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
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-teal-500/45 hover:bg-slate-900"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-bold text-white leading-snug">{v.title}</div>
                  <div className="text-[11px] text-teal-300">
                    {v.channel} · {v.focus}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10.5px] font-semibold text-slate-200">
                  <PictureInPicture2 className="h-3 w-3 text-teal-300" />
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
    { id: "overview" as PharmaTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as PharmaTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as PharmaTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    {
      id: "pk-lab" as PharmaTab,
      label: "PK & Dosing",
      icon: <Activity className="h-4 w-4" />,
      tagline: "72h Sawtooth Window",
      badge: "Play · PK",
    },
    {
      id: "receptor-lab" as PharmaTab,
      label: "Receptor PD",
      icon: <GitMerge className="h-4 w-4" />,
      tagline: "EC50 & Emax Sigmoids",
      badge: "Play · Hill",
    },
    {
      id: "immunity-lab" as PharmaTab,
      label: "Immunity",
      icon: <Shield className="h-4 w-4" />,
      tagline: "Naive vs IgG Memory",
      badge: "Play · B/Ab",
    },
    {
      id: "resistance-lab" as PharmaTab,
      label: "AMR Evolution",
      icon: <AlertTriangle className="h-4 w-4" />,
      tagline: "MSW & Dual Combo",
      badge: "Play · AMR",
    },
    { id: "drills" as PharmaTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as PharmaTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.pharma?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("pharma", activeTab);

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
        label: `Clinical & Discovery Landmarks (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-teal-300">{lm.finding}</div>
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
                <div className="text-[11px] text-teal-300">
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
            steps={PHARMA_TOUR_STEPS}
            onSelectStep={handleTourStep}
            onClose={() => setTourActive(false)}
          />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay
            demo={activeDemo}
            onApplyAction={(a) => handleNavigate(a as PharmaLabAction)}
            onClose={() => setActiveDemoId(null)}
          />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">
            Loading Pharmacology, Dosing &amp; Immunology...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-5">
                <LoreExploreMapTab
                  accentColor={accent}
                  eyebrowIcon={<HeartPulse className="h-3.5 w-3.5" />}
                  eyebrow="Lore · Pharmacology & Immunology · PK/PD, Receptors, Memory & AMR"
                  headline="Dose Inside the Window, Shape Receptors & Outrace Resistance"
                  description="Simulate 72-hour ADME sawtooth plateaus and urgent ICU loading boluses, contrast surmountable vs irreversible Hill antagonists, extinguish pathogens early with vaccine memory, and crush superbugs outside the Mutant Selection Window."
                  exploredCount={exploredCount}
                  heroActions={[
                    {
                      title: "Launch 72h PK & Dosing Simulator",
                      subtitle: "Test loading boluses & renal clearance toxicity creep live",
                      highlight: true,
                      onClick: () => setActiveTab("pk-lab"),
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
                  onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "pk-lab" })}
                />
                {curriculum.related_videos.length > 0 && renderFrontierTalksGrid(curriculum.related_videos)}
              </div>
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="pharma"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={PHARMA_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="pharma"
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

            {activeTab === "pk-lab" && (
              <PkDosingLab presets={curriculum.pk_presets} initialPreset={pkPreset} />
            )}

            {activeTab === "receptor-lab" && (
              <ReceptorPdLab presets={curriculum.receptor_presets} initialPreset={receptorPreset} />
            )}

            {activeTab === "immunity-lab" && (
              <AdaptiveImmunityLab presets={curriculum.immunity_presets} initialPreset={immunityPreset} />
            )}

            {activeTab === "resistance-lab" && (
              <ResistanceEvoLab presets={curriculum.resistance_presets} initialPreset={resistancePreset} />
            )}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="pharma"
                accentColor={accent}
                quizTitle="PK/PD, Receptors, Vaccine Memory & Antimicrobial Stewardship Checks"
                rubricTitle="Open-Ended Clinical Dosing, Receptor Theory & Evolution Synthesis"
                rubricPlaceholder="Explain why renal failure spares loading doses, how competitive vs non-competitive antagonists alter Hill curves, or why MSW dosing selects superbugs..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="pharma"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Filter ADME, Half-Life, Loading Dose, MEC, MTC, EC50, Emax, Competitive Antagonist, Clonal Selection, MHC, IgG, MIC, MPC, MSW..."
                tutorContextKey="pharma-atlas"
                tutorTopic={tutorTopic}
                tutorContext="Pharmacology, Dosing & Immunology: First-order ADME & 4-5 half-lives to steady state, V_d loading doses vs CL maintenance cuts, Hill EC50/Emax agonist-antagonist pharmacology, MHC I/II clonal selection & memory IgG kinetics, MIC/MPC Mutant Selection Windows & Dual Combination Synergy"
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
