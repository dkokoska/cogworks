import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookMarked, BookOpen, Compass, FlaskConical, Layers, Map, Scale } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, SOCPUB_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, SocpubCurriculum, SocpubLabAction } from "../../core/types";
import { SOCPUB_CODEX_CHAPTERS } from "./codexData";
import { BiostatsLab } from "./components/BiostatsLab";
import { EpiStudyLab } from "./components/EpiStudyLab";
import { SociologyLensLab } from "./components/SociologyLensLab";

type SocpubTab =
  | "overview"
  | "codex"
  | "labs"
  | "biostats-lab"
  | "epi-lab"
  | "lens-lab"
  | "drills"
  | "atlas";

const VALID_TABS: SocpubTab[] = [
  "overview",
  "codex",
  "labs",
  "biostats-lab",
  "epi-lab",
  "lens-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<SocpubTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "biostats-lab": "Biostats & PPV",
  "epi-lab": "Epi & KM Survival",
  "lens-lab": "Sociology & DSM-5",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, SocpubTab> = {
  "soc1-biostats": "biostats-lab",
  "soc2-epi": "epi-lab",
  "soc3-sociology": "lens-lab",
  "soc4-sdoh": "lens-lab",
  "soc5-development": "lens-lab",
  "soc6-clinical": "lens-lab",
};

export function SocpubFactoryApp({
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
  const accent = factory.accent_color || "#06b6d4";
  const [curriculum, setCurriculum] = useState<SocpubCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<SocpubTab>({
    factoryId: "socpub",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "socpub" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("formulas");
  const [tutorTopic, setTutorTopic] = useState("Pre-Med Biostats, Epidemiology & Sociology");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [biostatsPreset, setBiostatsPreset] = useState<string>("hiv_elisa");
  const [epiPreset, setEpiPreset] = useState<string>("statin_rct");
  const [lensMode, setLensMode] = useState<"sdoh" | "cases">("sdoh");
  const [caseId, setCaseId] = useState<string>("uncontrolled_asthma");
  const [paradigm, setParadigm] = useState<"functionalism" | "conflict" | "symbolic" | "constructionism">("conflict");

  useEffect(() => {
    Promise.all([cogworksApi.getSocpubCurriculum(), cogworksApi.getLabProgress("socpub")]).then(
      ([curr, labRes]) => {
        setCurriculum(curr);
        setActiveLabId(curr.labs[0]?.id || "");
        setCompletedSteps(labRes.completed_steps || {});
      }
    );
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.socpub?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `socpub-tab-${activeTab}`,
      factoryId: "socpub",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, SOCPUB_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = SOCPUB_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as SocpubTab)) setActiveTab(tab as SocpubTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: SocpubLabAction) => {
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
      if (action.biostatsPreset) setBiostatsPreset(action.biostatsPreset);
      if (action.epiPreset) setEpiPreset(action.epiPreset);
      if (action.lensMode) setLensMode(action.lensMode);
      if (action.caseId) setCaseId(action.caseId);
      if (action.paradigm) setParadigm(action.paradigm);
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
      setActiveTab(demo.tab as SocpubTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as SocpubTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as SocpubTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as SocpubTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "biostats-lab" as SocpubTab, label: "Biostats & PPV", icon: <FlaskConical className="h-4 w-4" />, tagline: "Bayes 2×2 + NNT", badge: "Play · Stats" },
    { id: "epi-lab" as SocpubTab, label: "Epi & KM Survival", icon: <Activity className="h-4 w-4" />, tagline: "Bias & Kaplan-Meier", badge: "Play · Epi" },
    { id: "lens-lab" as SocpubTab, label: "Sociology & DSM-5", icon: <Scale className="h-4 w-4" />, tagline: "Lenses & SDOH", badge: "Play · Soc/Psych" },
    { id: "drills" as SocpubTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as SocpubTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.socpub?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("socpub", activeTab);

  const labsByUnitId = useMemo(() => {
    if (!curriculum) return {};
    const map: Record<string, { id: string; title: string; doneCount: number }> = {};
    for (const l of curriculum.labs) {
      map[l.unit_id] = { id: l.id, title: l.title, doneCount: l.steps.filter((s) => completedSteps[s.id]).length };
    }
    return map;
  }, [curriculum, completedSteps]);

  const atlasSections = useMemo(() => {
    if (!curriculum) return [];
    return [
      {
        id: "formulas",
        label: `Biostats Formulas (${curriculum.formulas.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.formulas.map((f) => (
              <div key={f.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{f.name}</div>
                <div className="font-mono text-[11px] text-cyan-300">{f.formula}</div>
                <div className="text-slate-300">{f.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "landmarks",
        label: `Landmark Studies (${curriculum.landmarks.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.landmarks.map((lm) => (
              <div key={lm.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{lm.title}</div>
                <div className="text-amber-300">{lm.finding}</div>
                <div className="text-slate-300">{lm.lesson}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "theorists",
        label: `Theorists (${curriculum.theorists.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.theorists.map((t) => (
              <div key={t.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="flex justify-between font-bold text-white"><span>{t.name}</span><span className="text-[11px] text-cyan-300">{t.era}</span></div>
                <div className="text-[11px] text-violet-300">{t.tradition}</div>
                <div className="text-slate-300">{t.core_idea}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "library",
        label: `Reading List (${curriculum.library.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.library.map((bk) => (
              <div key={bk.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{bk.title}</div>
                <div className="text-[11px] text-cyan-300">{bk.author} · {bk.category}</div>
                <div className="text-slate-300">{bk.why}</div>
              </div>
            ))}
          </div>
        ),
      },
    ];
  }, [curriculum]);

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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={SOCPUB_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as SocpubLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Sociology, Behavior &amp; Public Health...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Lore · Pre-Med & Clinical Evidence · Biostats, Epi, Sociology, SDOH & Psych"
                headline="Decode Clinical Evidence & Upstream Social Systems Together"
                description="Master Bayesian screening traps (Sensitivity/Specificity/PPV/NNT), RCT vs Case-Control Kaplan-Meier survival curves, the 4 Sociological Lenses, SDOH equity levers, lifespan development & DSM-5 diagnostics."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Run PPV Prevalence Paradox Lab", subtitle: "Watch 99% Sensitivity yield <20% PPV at low prevalence", highlight: true, onClick: () => setActiveTab("biostats-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "biostats-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="socpub" factoryName={factory.name} factoryAccent={accent} chapters={SOCPUB_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="socpub" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "biostats-lab" && <BiostatsLab presets={curriculum.biostats_presets} initialPreset={biostatsPreset} />}
            {activeTab === "epi-lab" && <EpiStudyLab presets={curriculum.epi_presets} initialPreset={epiPreset} />}
            {activeTab === "lens-lab" && <SociologyLensLab socCases={curriculum.soc_cases} devCases={curriculum.dev_cases} initialMode={lensMode} initialCaseId={caseId} initialParadigm={paradigm} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="socpub"
                accentColor={accent}
                quizTitle="Pre-Med Biostats, Epidemiology & PSBB Diagnostics"
                rubricTitle="Open-Ended Study Design, SDOH & DSM-5 Grader"
                rubricPlaceholder="Explain why low-prevalence screens require confirmatory tests, distinguish confounding from effect modification, or compare Cluster A vs C..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="socpub" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter PPV, Likelihood Ratio, Lead-Time Bias, Sick Role, SDOH, Attribution, Cluster B..." tutorContextKey="socpub-atlas" tutorTopic={tutorTopic} tutorContext="Pre-Med & Clinical Evidence: Sensitivity/Specificity/PPV/NNT, RCT/Cohort/Case-Control, Confounding, Lead-Time Bias, Functionalism/Conflict/Symbolic/Constructionism, SDOH, Piaget/Erikson/Kohlberg & DSM-5" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
