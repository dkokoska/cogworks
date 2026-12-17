import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Compass, Layers, Map, Orbit, Sparkles, Telescope } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { ASTRO_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { AstroCurriculum, AstroLabAction, FactoryInfo } from "../../core/types";
import { ASTRO_CODEX_CHAPTERS } from "./codexData";
import { HrStarForgeLab } from "./components/HrStarForgeLab";
import { KeplerOrbitCanvasLab } from "./components/KeplerOrbitCanvasLab";
import { RedshiftBlackHoleLab } from "./components/RedshiftBlackHoleLab";

type AstroTab = "overview" | "codex" | "labs" | "orbit-lab" | "star-lab" | "cosmos-lab" | "drills" | "atlas";
const VALID_TABS: AstroTab[] = ["overview", "codex", "labs", "orbit-lab", "star-lab", "cosmos-lab", "drills", "atlas"];
const TAB_LABELS: Record<AstroTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "orbit-lab": "Kepler Orbits",
  "star-lab": "H-R Star Forge",
  "cosmos-lab": "Redshift & Horizons",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, AstroTab> = {
  "ast1-orbits": "orbit-lab",
  "ast2-light": "star-lab",
  "ast3-stars": "star-lab",
  "ast4-exoplanets": "orbit-lab",
  "ast5-galaxies": "cosmos-lab",
  "ast6-blackholes": "cosmos-lab",
};

export function AstroFactoryApp({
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
  const accent = factory.accent_color || "#818cf8";
  const [curriculum, setCurriculum] = useState<AstroCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<AstroTab>({
    factoryId: "astro",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "astro" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("orbits");
  const [orbitPreset, setOrbitPreset] = useState<{ mass_solar: number; semi_major_au: number; eccentricity: number } | undefined>(undefined);
  const [massSolar, setMassSolar] = useState(1.0);
  const [cosmosPreset, setCosmosPreset] = useState<{ distance_mpc: number; bh_mass_solar: number; radius_ratio: number } | undefined>(undefined);
  const [tutorTopic, setTutorTopic] = useState("Astronomy, Orbits & Astrophysics");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getAstroCurriculum(), cogworksApi.getLabProgress("astro")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.astro?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `astro-tab-${activeTab}`,
      factoryId: "astro",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: AstroLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.orbitPreset) setOrbitPreset(action.orbitPreset);
      if (action.massSolar !== undefined) setMassSolar(action.massSolar);
      if (action.cosmosPreset) setCosmosPreset(action.cosmosPreset);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = ASTRO_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as AstroLabAction);
    },
    [handleNavigate]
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
      setActiveTab(demo.tab as AstroTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as AstroTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as AstroTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as AstroTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "orbit-lab" as AstroTab, label: "Kepler Orbits", icon: <Orbit className="h-4 w-4" />, tagline: "Equal-areas slingshots & escape speed", badge: "Play · Orbits" },
    { id: "star-lab" as AstroTab, label: "H-R Star Forge", icon: <Sparkles className="h-4 w-4" />, tagline: "M^3.5 burn rates, Wien color & remnants", badge: "Play · Stars" },
    { id: "cosmos-lab" as AstroTab, label: "Redshift & Horizons", icon: <Telescope className="h-4 w-4" />, tagline: "Hubble z shifter & time dilation", badge: "Play · Rel" },
    { id: "drills" as AstroTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as AstroTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.astro?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("astro", activeTab);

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
        id: "orbits",
        label: "Orbital Equations",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.orbits.map((o) => (
              <div key={o.law} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{o.law}</div>
                <div className="mt-0.5 font-mono text-indigo-300">{o.eq}</div>
                <div className="mt-0.5 text-slate-400">{o.insight}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "stars",
        label: "Stellar Fate Ladder",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.stars.map((s) => (
              <div key={s.type} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white"><span>{s.type}</span><span className="font-mono text-amber-300">{s.life}</span></div>
                <div className="mt-0.5 text-slate-400">{s.temp} — End state: {s.fate}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "cosmology",
        label: "Relativity & Horizons",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.cosmology.map((c) => (
              <div key={c.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{c.concept}</div>
                <div className="mt-0.5 font-mono text-rose-300">{c.eq}</div>
                <div className="mt-0.5 text-slate-400">{c.note}</div>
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

        {tourActive && (
          <GuidedTour stepIndex={tourIndex} steps={ASTRO_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as AstroLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Astronomy, Orbits &amp; Astrophysics...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Physics, Space & Cyber · Gravity, Stars & Spacetime"
                headline="Slingshot Eccentric Comets, Forge Massive Stars & Stretch Cosmic Starlight"
                description="Combine orbital equal-area laws, H-R stellar M^3.5 lifetimes, exoplanet transit depths, and Schwarzschild black-hole dilation interactively."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Launch Live Kepler Comet Slingshot", subtitle: "Raise orbital eccentricity to watch speed spike past perihelion", highlight: true, onClick: () => setActiveTab("orbit-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "orbit-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="astro" factoryName={factory.name} factoryAccent={accent} chapters={ASTRO_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="astro" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "orbit-lab" && <KeplerOrbitCanvasLab initialPreset={orbitPreset} />}
            {activeTab === "star-lab" && <HrStarForgeLab initialMassSolar={massSolar} />}
            {activeTab === "cosmos-lab" && <RedshiftBlackHoleLab initialPreset={cosmosPreset} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="astro" accentColor={accent} quizTitle="Astronomy & Astrophysics Diagnostics" rubricTitle="Open-Ended Astrophysics Grader" rubricPlaceholder="Explain Kepler perihelion acceleration, stellar M^3.5 burn rate, or flat rotation curves..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="astro" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter space & relativity terms..." tutorContextKey="astro-atlas" tutorTopic={tutorTopic} tutorContext="Kepler Orbits, Blackbodies & Spectra, H-R Diagram, Exoplanet Transits, Dark Matter, Hubble Redshift & Schwarzschild Horizons" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
