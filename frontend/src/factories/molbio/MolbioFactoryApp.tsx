import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Bug, Compass, Dna, Layers, Map, Users } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, MOLBIO_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, MolbioCurriculum, MolbioLabAction } from "../../core/types";
import { MOLBIO_CODEX_CHAPTERS } from "./codexData";
import { GelBlotLab } from "./components/GelBlotLab";
import { MicrobeVirusLab } from "./components/MicrobeVirusLab";
import { PedigreeLinkageLab } from "./components/PedigreeLinkageLab";

type MolbioTab =
  | "overview"
  | "codex"
  | "labs"
  | "gel-lab"
  | "pedigree-lab"
  | "micro-lab"
  | "drills"
  | "atlas";

const VALID_TABS: MolbioTab[] = [
  "overview",
  "codex",
  "labs",
  "gel-lab",
  "pedigree-lab",
  "micro-lab",
  "drills",
  "atlas",
];

const TAB_LABELS: Record<MolbioTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "gel-lab": "Gels, Blots & PCR",
  "pedigree-lab": "Pedigrees & Linkage",
  "micro-lab": "Micro & Lac Operon",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, MolbioTab> = {
  "mb1-assays": "gel-lab",
  "mb2-pcr-crispr": "gel-lab",
  "mb3-regulation": "micro-lab",
  "mb4-pedigrees": "pedigree-lab",
  "mb5-micro": "micro-lab",
  "mb6-virology": "micro-lab",
};

export function MolbioFactoryApp({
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
  const [curriculum, setCurriculum] = useState<MolbioCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<MolbioTab>({
    factoryId: "molbio",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "molbio" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("assays");
  const [tutorTopic, setTutorTopic] = useState("Molecular Genetics, Assays & Microbiology");
  const [pendingPrompt, setPendingPrompt] = useState("");

  const [gelMode, setGelMode] = useState<"protein" | "dna">("protein");
  const [proteinPreset, setProteinPreset] = useState<string>("igg_antibody");
  const [pedMode, setPedMode] = useState<"pedigree" | "linkage">("pedigree");
  const [microMode, setMicroMode] = useState<"pathogen" | "operon">("pathogen");
  const [organismId, setOrganismId] = useState<string>("e_coli");
  const [drugId, setDrugId] = useState<string>("vancomycin");

  useEffect(() => {
    Promise.all([cogworksApi.getMolbioCurriculum(), cogworksApi.getLabProgress("molbio")]).then(
      ([curr, labRes]) => {
        setCurriculum(curr);
        setActiveLabId(curr.labs[0]?.id || "");
        setCompletedSteps(labRes.completed_steps || {});
      }
    );
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.molbio?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `molbio-tab-${activeTab}`,
      factoryId: "molbio",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleTourStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, MOLBIO_TOUR_STEPS.length - 1));
      setTourIndex(clamped);
      const step = MOLBIO_TOUR_STEPS[clamped];
      const tab = step?.action?.tab;
      if (tab && VALID_TABS.includes(tab as MolbioTab)) setActiveTab(tab as MolbioTab);
    },
    [setActiveTab]
  );

  const handleNavigate = useCallback(
    (action: MolbioLabAction) => {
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
      if (action.gelMode) setGelMode(action.gelMode);
      if (action.proteinPreset) setProteinPreset(action.proteinPreset);
      if (action.pedMode) setPedMode(action.pedMode);
      if (action.microMode) setMicroMode(action.microMode);
      if (action.organismId) setOrganismId(action.organismId);
      if (action.drugId) setDrugId(action.drugId);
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
      setActiveTab(demo.tab as MolbioTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as MolbioTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as MolbioTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as MolbioTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "gel-lab" as MolbioTab, label: "Gels, Blots & PCR", icon: <Dna className="h-4 w-4" />, tagline: "SDS-PAGE + Digests", badge: "Play · Bench" },
    { id: "pedigree-lab" as MolbioTab, label: "Pedigrees & Linkage", icon: <Users className="h-4 w-4" />, tagline: "Rule-Outs + cM", badge: "Play · Genetics" },
    { id: "micro-lab" as MolbioTab, label: "Micro & Lac Operon", icon: <Bug className="h-4 w-4" />, tagline: "Gram−/Viral + Operon", badge: "Play · Micro" },
    { id: "drills" as MolbioTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as MolbioTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.molbio?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("molbio", activeTab);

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
        id: "assays",
        label: `Bench Assays (${curriculum.assays.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.assays.map((a) => (
              <div key={a.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{a.name}</div>
                <div className="font-mono text-[11px] text-teal-300">{a.target}</div>
                <div className="text-slate-300">{a.meaning}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "drug_targets",
        label: `Antibiotics & Antivirals (${curriculum.drug_targets.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.drug_targets.map((d) => (
              <div key={d.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{d.name}</div>
                <div className="text-emerald-300">{d.mechanism}</div>
                <div className="text-slate-300">{d.note}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "landmarks",
        label: `Landmark Experiments (${curriculum.landmarks.length})`,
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
        id: "library",
        label: `Reading List (${curriculum.library.length})`,
        render: () => (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.library.map((bk) => (
              <div key={bk.title} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
                <div className="font-bold text-white">{bk.title}</div>
                <div className="text-[11px] text-teal-300">{bk.author} · {bk.category}</div>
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
        {tourActive && <GuidedTour stepIndex={tourIndex} steps={MOLBIO_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />}
        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as MolbioLabAction)} onClose={() => setActiveDemoId(null)} />
        )}
        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Molecular Genetics, Lab Methods &amp; Microbiology...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Lore · Chem & Bio · Experimental Bench, Pedigrees & Microbiology"
                headline="Think Like an Experimental Geneticist & Clinician"
                description="Predict disulfide vs non-covalent SDS-PAGE bands & Western blots, map circular vs linear restriction digests + RT-qPCR ΔΔCt, eliminate impossible pedigree modes fast, and match antibiotics/antivirals to pathogen barriers."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Run SDS-PAGE Gel & Disulfide Comparator", subtitle: "See IgG split from 150 kDa into 50 + 25 kDa under DTT reducing buffer", highlight: true, onClick: () => setActiveTab("gel-lab") },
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
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "gel-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="molbio" factoryName={factory.name} factoryAccent={accent} chapters={MOLBIO_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="molbio" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "gel-lab" && <GelBlotLab proteinPresets={curriculum.protein_presets} dnaPresets={curriculum.dna_presets} initialMode={gelMode} initialProteinPreset={proteinPreset} />}
            {activeTab === "pedigree-lab" && <PedigreeLinkageLab cases={curriculum.pedigree_cases} initialMode={pedMode} />}
            {activeTab === "micro-lab" && <MicrobeVirusLab organisms={curriculum.organisms} drugs={curriculum.drugs} initialMode={microMode} initialOrganismId={organismId} initialDrugId={drugId} />}
            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="molbio"
                accentColor={accent}
                quizTitle="MolBio, Assays & Microbiology BBLS Diagnostics"
                rubricTitle="Open-Ended Gels, Pedigrees & Viral Grader"
                rubricPlaceholder="Deduce IgG subunit disulfides, explain CRISPR NHEJ vs HDR, or trace merodiploid lac operon regulation..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="molbio" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter SDS-PAGE, Western Blot, RT-qPCR, CRISPR PAM, Lac Operon, XLR, Gram−..." tutorContextKey="molbio-atlas" tutorTopic={tutorTopic} tutorContext="Molecular Genetics, Assays & Microbiology: Native/SDS-PAGE, SNoW DRoP blots, Restriction Digests, RT-qPCR, CRISPR-Cas9, Lac Operon, Pedigrees/Linkage, Gram+/− Antibiotics & Viruses" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
