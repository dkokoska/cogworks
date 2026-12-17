import { useCallback, useEffect, useMemo, useState } from "react";
import { AudioWaveform, BookMarked, BookOpen, Compass, Disc, Layers, Map, Music2 } from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, MUSIC_TOUR_STEPS } from "../../core/components/GuidedTour";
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
import type { FactoryInfo, MusicCurriculum, MusicLabAction } from "../../core/types";
import { MUSIC_CODEX_CHAPTERS } from "./codexData";
import { EuclideanRhythmLab } from "./components/EuclideanRhythmLab";
import { HarmonicSynthLab } from "./components/HarmonicSynthLab";
import { IntervalChordLab } from "./components/IntervalChordLab";

type MusicTab = "overview" | "codex" | "labs" | "wave-lab" | "chord-lab" | "rhythm-lab" | "drills" | "atlas";
const VALID_TABS: MusicTab[] = ["overview", "codex", "labs", "wave-lab", "chord-lab", "rhythm-lab", "drills", "atlas"];
const TAB_LABELS: Record<MusicTab, string> = {
  overview: "Explore Map",
  codex: "Codex",
  labs: "Guided Labs",
  "wave-lab": "Harmonic Synth",
  "chord-lab": "Intervals & Chords",
  "rhythm-lab": "Euclidean Wheel",
  drills: "Proving Grounds",
  atlas: "Atlas & Coach",
};

const UNIT_TO_LAB_TAB: Record<string, MusicTab> = {
  "mus1-harmonics": "wave-lab",
  "mus2-intervals": "chord-lab",
  "mus3-chords": "chord-lab",
  "mus4-scales": "chord-lab",
  "mus5-rhythm": "rhythm-lab",
  "mus6-acoustics": "wave-lab",
};

export function MusicFactoryApp({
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
  const accent = factory.accent_color || "#d946ef";
  const [curriculum, setCurriculum] = useState<MusicCurriculum | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useFactoryTab<MusicTab>({
    factoryId: "music",
    validTabs: VALID_TABS,
    defaultTab: "overview",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });
  const [activeDemoId, setActiveDemoId] = useState<string | null>(() =>
    initialDemo && TOY_DEMOS[initialDemo]?.factoryId === "music" ? initialDemo : null
  );
  const [tourActive, setTourActive] = useState(initialTour);
  const [tourIndex, setTourIndex] = useState(0);

  const [codexUnitId, setCodexUnitId] = useState<string | undefined>(undefined);
  const [activeLabId, setActiveLabId] = useState<string>("");
  const [drillUnitId, setDrillUnitId] = useState<string>("ALL");
  const [atlasSection, setAtlasSection] = useState<string>("intervals");
  const [wavePreset, setWavePreset] = useState<"sine" | "triangle" | "saw" | "square">("saw");
  const [semitones, setSemitones] = useState(4);
  const [chordId, setChordId] = useState("major");
  const [rhythmPreset, setRhythmPreset] = useState<"tresillo" | "3v4" | "bembe">("tresillo");
  const [tutorTopic, setTutorTopic] = useState("Music Theory, Acoustics & Sound Synthesis");
  const [pendingPrompt, setPendingPrompt] = useState("");

  useEffect(() => {
    Promise.all([cogworksApi.getMusicCurriculum(), cogworksApi.getLabProgress("music")]).then(([curr, labRes]) => {
      setCurriculum(curr);
      setActiveLabId(curr.labs[0]?.id || "");
      setCompletedSteps(labRes.completed_steps || {});
    });
  }, []);

  useEffect(() => {
    const label = LORE_FACTORY_CURIOSITY.music?.sandboxLabels[activeTab];
    if (!label) return;
    recordDiscovery({
      id: `music-tab-${activeTab}`,
      factoryId: "music",
      factoryName: factory.name,
      title: label.title,
      detail: label.detail,
      accent: factory.accent_color,
      tab: activeTab,
    });
  }, [activeTab, factory.accent_color, factory.name]);

  const handleNavigate = useCallback(
    (action: MusicLabAction) => {
      setActiveTab(action.tab);
      if (action.codexUnitId) setCodexUnitId(action.codexUnitId);
      if (action.labId) setActiveLabId(action.labId);
      if (action.unitId) setDrillUnitId(action.unitId);
      if (action.wavePreset) setWavePreset(action.wavePreset);
      if (action.semitones !== undefined) setSemitones(action.semitones);
      if (action.chordId) setChordId(action.chordId);
      if (action.rhythmPreset) setRhythmPreset(action.rhythmPreset);
      if (action.atlasSection) setAtlasSection(action.atlasSection);
      if (action.tutorTopic) setTutorTopic(action.tutorTopic);
      if (action.tutorPrompt) setPendingPrompt(action.tutorPrompt);
    },
    [setActiveTab]
  );

  const handleTourStep = useCallback(
    (idx: number) => {
      setTourIndex(idx);
      const step = MUSIC_TOUR_STEPS[idx];
      if (step?.action) handleNavigate(step.action as MusicLabAction);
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
      setActiveTab(demo.tab as MusicTab);
      setActiveDemoId(demoId);
    },
    [setActiveTab]
  );

  const navTabs = [
    { id: "overview" as MusicTab, label: "Explore Map", icon: <Map className="h-4 w-4" /> },
    { id: "codex" as MusicTab, label: "Codex", icon: <BookMarked className="h-4 w-4" /> },
    { id: "labs" as MusicTab, label: "Guided Labs", icon: <Compass className="h-4 w-4" /> },
    { id: "wave-lab" as MusicTab, label: "Harmonic Synth", icon: <AudioWaveform className="h-4 w-4" />, tagline: "8-partial WebAudio timbre & centroid", badge: "Play · Synth" },
    { id: "chord-lab" as MusicTab, label: "Intervals & Chords", icon: <Music2 className="h-4 w-4" />, tagline: "Hear Just 5:4 vs 12-TET beats & triads", badge: "Play · Ratios" },
    { id: "rhythm-lab" as MusicTab, label: "Euclidean Wheel", icon: <Disc className="h-4 w-4" />, tagline: "Spin Tresillo, 3:4 & Bembé cycles", badge: "Play · Wheel" },
    { id: "drills" as MusicTab, label: "Proving Grounds", icon: <Layers className="h-4 w-4" /> },
    { id: "atlas" as MusicTab, label: "Atlas & Coach", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const exploredCount = Object.values(completedSteps).filter(Boolean).length;
  const rabbitHoles = LORE_FACTORY_CURIOSITY.music?.rabbitHoles || [];
  const activeDemo = activeDemoId ? TOY_DEMOS[activeDemoId] : undefined;
  const tabDemo = getDemoForTab("music", activeTab);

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
        id: "intervals",
        label: "Just Ratios vs 12-TET",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.intervals.map((r) => (
              <div key={r.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white"><span>{r.name}</span><span className="font-mono text-fuchsia-300">{r.ratio} · {r.cents}</span></div>
                <div className="mt-0.5 text-slate-400">{r.feel}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "chords",
        label: "Chords & Tension",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.chords.map((c) => (
              <div key={c.chord} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-bold text-white"><span>{c.chord}</span><span className="font-mono text-violet-300">[{c.semitones}]</span></div>
                <div className="mt-0.5 text-slate-400">{c.tension} — {c.use}</div>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "acoustics",
        label: "Decibels & Room Modes",
        render: () => (
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
            {curriculum.atlas.acoustics.map((a) => (
              <div key={a.concept} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{a.concept}</div>
                <div className="mt-0.5 font-mono text-amber-300">{a.math}</div>
                <div className="mt-0.5 text-slate-400">{a.effect}</div>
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
          <GuidedTour stepIndex={tourIndex} steps={MUSIC_TOUR_STEPS} onSelectStep={handleTourStep} onClose={() => setTourActive(false)} />
        )}

        {activeDemo && activeDemo.tab === activeTab && (
          <ToyShowMeOverlay demo={activeDemo} onApplyAction={(a) => handleNavigate(a as MusicLabAction)} onClose={() => setActiveDemoId(null)} />
        )}

        {!curriculum ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Music Theory, Acoustics &amp; Sound Synthesis...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <LoreExploreMapTab
                accentColor={accent}
                eyebrow="Core Ideas & Culture · Harmonics, Tuning & Rhythm"
                headline="Hear Overtones Shape Timbre, Catch 12-TET Beats & Spin Euclidean Wheels"
                description="Bridge wave acoustics, simple harmonic integer ratios, V7 tritone gravity, and world Euclidean rhythms inside interactive sound labs."
                exploredCount={exploredCount}
                heroActions={[
                  { title: "Sculpt Overtones Live in Harmonic Synth", subtitle: "Compare flute sine waves, odd-harmonic clarinets, and bright sawtooths", highlight: true, onClick: () => setActiveTab("wave-lab") },
                  ...rabbitHoles.map((rh) => ({ title: rh.title, subtitle: rh.why, onClick: () => handleStartDemo(rh.demoId) })),
                ]}
                units={curriculum.units.map((u) => ({ id: u.id, code: u.code, title: u.title, subtitle: u.subtitle, description: u.description, accent: u.accent, durationMin: u.duration_min, keyConcepts: u.key_concepts }))}
                labsByUnitId={labsByUnitId}
                onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })}
                onOpenLab={(lid) => handleNavigate({ tab: "labs", labId: lid })}
                onOpenSandboxUnit={(uid) => handleNavigate({ tab: UNIT_TO_LAB_TAB[uid] || "wave-lab" })}
              />
            )}
            {activeTab === "codex" && <LoreCodexTab factoryId="music" factoryName={factory.name} factoryAccent={accent} chapters={MUSIC_CODEX_CHAPTERS} initialUnitId={codexUnitId} onNavigate={handleNavigate} onStartDemo={handleStartDemo} onAskTutor={handleAskTutor} />}
            {activeTab === "labs" && <LoreGuidedLabsTab factoryId="music" factoryName={factory.name} accentColor={accent} labs={curriculum.labs} activeLabId={activeLabId} onSelectLab={setActiveLabId} completedSteps={completedSteps} onStepsUpdated={setCompletedSteps} onNavigate={handleNavigate} onOpenCodexUnit={(uid) => handleNavigate({ tab: "codex", codexUnitId: uid })} />}
            {activeTab === "wave-lab" && <HarmonicSynthLab initialPreset={wavePreset} />}
            {activeTab === "chord-lab" && <IntervalChordLab initialSemitones={semitones} initialChordId={chordId} />}
            {activeTab === "rhythm-lab" && <EuclideanRhythmLab initialPreset={rhythmPreset} />}
            {activeTab === "drills" && <LorePracticeTab factoryId="music" accentColor={accent} quizTitle="Music Theory & Acoustics Diagnostics" rubricTitle="Open-Ended Acoustic Synthesis Grader" rubricPlaceholder="Explain odd clarinet harmonics, 12-TET Major 3rd beats, or Euclidean E(3,8)..." units={curriculum.units} quizQuestions={curriculum.quiz_questions} rubricChallenges={curriculum.rubric_challenges} selectedUnitId={drillUnitId} onSelectUnit={setDrillUnitId} />}
            {activeTab === "atlas" && <LoreAtlasCoachTab factoryId="music" accentColor={accent} sections={atlasSections} activeSection={atlasSection} onSelectSection={setAtlasSection} glossary={curriculum.glossary} glossaryPlaceholder="Filter acoustics & music terms..." tutorContextKey="music-atlas" tutorTopic={tutorTopic} tutorContext="Harmonic Series, Just Intonation vs 12-TET, Chords & Voice Leading, Modes, Euclidean Rhythms & Room Acoustics" pendingPrompt={pendingPrompt} onConsumedPrompt={() => setPendingPrompt("")} />}
          </>
        )}
      </div>
    </div>
  );
}
