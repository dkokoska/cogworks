import { useCallback, useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpen, Layers, Lock, Map, Shield, Sparkles, Terminal } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { CYBER_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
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
import type { CyberCurriculum, CyberLabAction, FactoryInfo } from "../../core/types";
import { CYBER_CODEX_CHAPTERS } from "./codexData";
import { PacketFirewallLab } from "./components/PacketFirewallLab";
import { CryptoProtocolTab } from "./tabs/CryptoProtocolTab";
import { DefenseBenchTab } from "./tabs/DefenseBenchTab";

type CyberTab = "overview" | "codex" | "labs" | "packet-lab" | "crypto-lab" | "defense-bench" | "drills" | "atlas";
const VALID_CYBER_TABS: CyberTab[] = ["overview", "codex", "labs", "packet-lab", "crypto-lab", "defense-bench", "drills", "atlas"];
const CYBER_TAB_LABELS: Record<CyberTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "packet-lab": "Packet & Firewall Arena",
  "crypto-lab": "Protocol & Crypto",
  "defense-bench": "Defense Bench",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

export function CyberFactoryApp({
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
  const accent = factory.accent_color || "#f59e0b";
  const [curriculum, setCurriculum] = useState<CyberCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<CyberTab>({
    factoryId: "cyber",
    validTabs: VALID_CYBER_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: CYBER_TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "cyber" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState("");
  const [jwtScenario, setJwtScenario] = useState<string | undefined>();
  const [owaspId, setOwaspId] = useState<string | undefined>();
  const [socId, setSocId] = useState<string | undefined>();
  const [drillUnitId, setDrillUnitId] = useState("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("crypto");
  const [tutorTopic, setTutorTopic] = useState("Cybersecurity");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getCyberCurriculum(), cogworksApi.getLabProgress("cyber")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.cyber?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `cyber-tab-${activeTab}`,
      factoryId: "cyber",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: CyberLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.jwtScenario) setJwtScenario(action.jwtScenario);
      if (action.owaspId) setOwaspId(action.owaspId);
      if (action.socId) setSocId(action.socId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = CYBER_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action);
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
      setActiveTab(demo.tab as CyberTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as CyberTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as CyberTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as CyberTab, label: "Guided Labs", icon: <Sparkles className="h-4 w-4" /> },
    { id: "packet-lab" as CyberTab, label: "Packet & Firewall Arena", badge: "New · Canvas", tagline: "Watch live packets & block SYN/SSH attacks", icon: <Shield className="h-4 w-4" /> },
    { id: "crypto-lab" as CyberTab, label: "Protocol & Crypto", tagline: "Inspect TLS 1.3 & tamper JWT tokens", icon: <Lock className="h-4 w-4" /> },
    { id: "defense-bench" as CyberTab, label: "Defense Bench", tagline: "Patch OWASP flaws & triage SOC logs", icon: <Terminal className="h-4 w-4" /> },
    { id: "drills" as CyberTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as CyberTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.cyber?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("cyber", activeTab);

  const labsByUnitId = useMemo(() => {
    if (!curriculum) return {};
    const map: Record<string, { id: string; title: string; doneCount: number }> = {};
    for (const l of curriculum.labs) {
      map[l.unit_id] = {
        id: l.id,
        title: l.title,
        doneCount: l.steps.filter((s) => completedSteps[s.id]).length,
      };
    }
    return map;
  }, [curriculum, completedSteps]);

  const atlasSections = useMemo(() => {
    if (!curriculum) return [];
    return [
      {
        id: "crypto",
        label: "Crypto Selector",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.crypto_matrix.map((c) => (
              <div key={c.need} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{c.need}</div>
                <div className="mt-1 text-emerald-300">Use: {c.choose}</div>
                <div className="text-rose-300/80">Avoid: {c.avoid}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "headers",
        label: "HTTP Headers",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.headers.map((h) => (
              <div key={h.header} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex flex-wrap justify-between font-semibold">
                  <span className="text-white">{h.header}</span>
                  <code className="text-amber-300">{h.value}</code>
                </div>
                <div className="mt-1 text-slate-400">{h.protects}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "mitre",
        label: "MITRE ATT&CK",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.mitre_flow.map((m) => (
              <div key={m.tactic} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-rose-300">{m.tactic}</div>
                <div className="mt-1 text-slate-300">Signal: {m.signal}</div>
                <div className="text-emerald-300/90">Defense: {m.defense}</div>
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

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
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
          <GuidedTour stepIndex={tourIndex} steps={CYBER_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as CyberLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Cybersecurity Knowledge Factory...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrowIcon={<Shield className="h-4 w-4" />}
                eyebrow="Security Playground & Threat Defense"
                headline="Think in Trust Boundaries, Not Security Checklists"
                description="Block live SSH and SYN floods in the firewall arena, audit TLS 1.3 and JWT signatures, patch real OWASP bugs, and hunt IOCs in SOC logs."
                exploredCount={exploredCount}
                heroActions={[
                  {
                    title: "Live Packet & Firewall Arena",
                    subtitle: "Block SSH floods & SYN DDoS without breaking :443",
                    highlight: true,
                    onClick: () => handleNavigate({ tab: "packet-lab" }),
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
                  durationMin: u.estimated_minutes,
                  keyConcepts: u.key_concepts,
                }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => {
                  const labActionTab = curriculum.labs.find((l) => l.unit_id === uid)?.steps.find((s) => s.action)?.action?.tab;
                  handleNavigate({ tab: labActionTab || "packet-lab" });
                }}
              />
            )}

            {activeTab === "codex" && (
              <LoreCodexTab
                factoryId="cyber"
                factoryName={factory.name}
                factoryAccent={accent}
                chapters={CYBER_CODEX_CHAPTERS}
                initialUnitId={codexUnitId}
                onNavigate={handleNavigate}
                onStartDemo={handleStartDemo}
                onAskTutor={handleAskTutor}
              />
            )}

            {activeTab === "labs" && (
              <LoreGuidedLabsTab
                factoryId="cyber"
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

            {activeTab === "packet-lab" && <PacketFirewallLab />}
            {activeTab === "crypto-lab" && <CryptoProtocolTab curriculum={curriculum} initialJwtScenario={jwtScenario} />}
            {activeTab === "defense-bench" && <DefenseBenchTab curriculum={curriculum} initialOwaspId={owaspId} initialSocId={socId} />}

            {activeTab === "drills" && (
              <LorePracticeTab
                factoryId="cyber"
                accentColor={accent}
                quizTitle="Security Quiz & AI Generator"
                rubricTitle="Architecture Defense Rubric"
                rubricPlaceholder="Explain the threat boundary and layered defenses..."
                units={curriculum.units}
                quizQuestions={curriculum.quiz_questions}
                rubricChallenges={curriculum.rubric_challenges}
                selectedUnitId={drillUnitId}
                onSelectUnit={setDrillUnitId}
              />
            )}

            {activeTab === "atlas" && (
              <LoreAtlasCoachTab
                factoryId="cyber"
                accentColor={accent}
                sections={atlasSections}
                activeSection={atlasSection}
                onSelectSection={setAtlasSection}
                glossary={curriculum.glossary}
                glossaryPlaceholder="Search security terms..."
                onGlossaryAction={(act) => handleNavigate(act as CyberLabAction)}
                tutorContextKey="cyber-general"
                tutorTopic={tutorTopic}
                tutorContext="Trust Boundaries, TLS 1.3, Cryptography, OWASP Patching & SOC Triage"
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
