import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FilePlus2,
  Film,
  FlaskConical,
  Globe,
  Layers,
  Loader2,
  MessageSquare,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { ConceptText } from "../../core/components/ConceptPopover";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { DEEPDIVE_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
import { RichTutorText } from "../../core/components/RichTutorText";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { folderTabClass } from "../../core/components/StudioTabs";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import { useVideoStudio } from "../../core/VideoStudioContext";
import type { DeepDiveDossier, FactoryInfo } from "../../core/types";
import {
  buildFrontierCoachContextText,
  buildFrontierCoachStarters,
  type DepthTierKey,
} from "./helpers";
import { AbiogenesisEigenLab } from "./components/AbiogenesisEigenLab";
import { AgingLongevityLab } from "./components/AgingLongevityLab";
import { AiMechInterpLab } from "./components/AiMechInterpLab";
import { ConsciousnessPhiWorkspaceLab } from "./components/ConsciousnessPhiWorkspaceLab";
import { FusionLawsonLab } from "./components/FusionLawsonLab";
import { ProteinFoldingVisualizerLab } from "./components/ProteinFoldingVisualizerLab";
import { PvsNpVisualizerLab } from "./components/PvsNpVisualizerLab";
import { QuantumShorQecLab } from "./components/QuantumShorQecLab";
import { RiemannVisualizerLab } from "./components/RiemannVisualizerLab";

type DeepDiveTab = "brief" | "lab" | "distill" | "coach";
const VALID_TABS: DeepDiveTab[] = ["brief", "lab", "distill", "coach"];
const TAB_LABELS: Record<DeepDiveTab, string> = {
  brief: "Dossier Brief",
  lab: "Interactive Visualizer Lab",
  distill: "Distill Drop",
  coach: "Athena · Frontier",
};

const VISUALIZER_LAB_META: Record<string, { tabLabel: string; ctaLabel: string }> = {
  riemann: { tabLabel: "Riemann Zeta & Prime Lab", ctaLabel: "Open Live Zeta & Prime Visualizer" },
  "p-vs-np": { tabLabel: "3-Coloring & Scaling Lab", ctaLabel: "Open 3-Coloring & Verifier Lab" },
  "protein-folding": { tabLabel: "HP Folding & Energy Funnel Lab", ctaLabel: "Open Protein Folding Simulator" },
  "quantum-shor": { tabLabel: "Shor QFT & QEC Stabilizer Lab", ctaLabel: "Open Shor & QEC Syndrome Lab" },
  consciousness: { tabLabel: "GNW Ignition & IIT Φ Lab", ctaLabel: "Open Consciousness Φ & PCI Simulator" },
  abiogenesis: { tabLabel: "Eigen Error & Vent ΔpH Lab", ctaLabel: "Open Abiogenesis Eigen Cliff Lab" },
  "fusion-lawson": { tabLabel: "Lawson Triple Product Lab", ctaLabel: "Open Fusion Plasma & REBCO Lab" },
  "ai-mechinterp": { tabLabel: "Superposition & SAE Steering", ctaLabel: "Open SAE Superposition & Steering Lab" },
  "aging-hallmarks": { tabLabel: "Gompertz & Reprogramming Lab", ctaLabel: "Open Longevity Survival Simulator" },
};

const HOT_FRONTIER_CHIPS: { topic: string; focus: string }[] = [
  { topic: "Quantum Gravity & Holography", focus: "AdS/CFT duality, ER=EPR entanglement & Planck length" },
  { topic: "CRISPR Base & Prime Editing", focus: "Chemical deamination vs double-strand breaks" },
  { topic: "Lean 4 & Dependent Types", focus: "Curry-Howard proofs, propositions as types & tactics" },
  { topic: "Room-Temp Hydride Superconductors", focus: "BCS electron-phonon pairing & high-pressure anvil limits" },
  { topic: "Black Hole Information Paradox", focus: "Hawking radiation, entropy & Page curve unitarity" },
];

export function DeepDiveFactoryApp({
  factory,
  showHomeButton,
  initialTour,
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
  const { launchFactory } = useNavigation();
  const { openVideoStudio } = useVideoStudio();
  const normalizedInitialTab = initialTab === "riemann-lab" ? "lab" : initialTab;
  const [activeTab, setActiveTab] = useFactoryTab<DeepDiveTab>({
    factoryId: "deepdive",
    validTabs: VALID_TABS,
    defaultTab: "brief",
    initialTab: normalizedInitialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });

  const [dossiers, setDossiers] = useState<DeepDiveDossier[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>(() =>
    initialDemo && initialDemo !== "__new__" ? initialDemo : "riemann-hypothesis"
  );
  const [tier, setTier] = useState<DepthTierKey>("intuition");
  const [loading, setLoading] = useState(true);

  // Launch New Deep Dive form
  const [newOpen, setNewOpen] = useState(() => initialDemo === "__new__");
  const [newTopic, setNewTopic] = useState("");
  const [newFocus, setNewFocus] = useState("");
  const [newSourceText, setNewSourceText] = useState("");
  const [showSourceNotes, setShowSourceNotes] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState("");
  const [refreshingLinks, setRefreshingLinks] = useState(false);

  // Add Equation builder inside Key Equations
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [formulaLabel, setFormulaLabel] = useState("");
  const [formulaLatex, setFormulaLatex] = useState("");
  const [formulaNote, setFormulaNote] = useState("");
  const [addingFormula, setAddingFormula] = useState(false);

  // Distill Drop state
  const [dropUrl, setDropUrl] = useState("");
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [dropHeading, setDropHeading] = useState("");
  const [dropLabel, setDropLabel] = useState("");
  const [dropText, setDropText] = useState("");
  const [distilling, setDistilling] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dropMsg, setDropMsg] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  // SM-2 Minting & Tour
  const [mintingSrs, setMintingSrs] = useState(false);
  const [banner, setBanner] = useState<{
    kind: "success" | "error";
    text: string;
    jumpFactory?: string;
  } | null>(null);
  const [tourStep, setTourStep] = useState<number | null>(initialTour ? 0 : null);

  // Coach state
  const [coachTopic, setCoachTopic] = useState("The Riemann Hypothesis");
  const [coachPrompt, setCoachPrompt] = useState("");

  const loadDossiers = useCallback(async (preferredSlug?: string) => {
    setLoading(true);
    try {
      const list = await cogworksApi.listDeepDiveDossiers();
      setDossiers(list);
      if (preferredSlug && list.some((d) => d.slug === preferredSlug)) {
        setSelectedSlug(preferredSlug);
      } else if (list.length && !list.some((d) => d.slug === selectedSlug)) {
        setSelectedSlug(list[0].slug);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedSlug]);

  useEffect(() => {
    loadDossiers(initialDemo && initialDemo !== "__new__" ? initialDemo : undefined);
  }, []);

  useEffect(() => {
    if (initialDemo === "__new__") {
      setNewOpen(true);
    } else if (initialDemo) {
      setSelectedSlug(initialDemo);
    }
  }, [initialDemo]);

  const activeDossier = dossiers.find((d) => d.slug === selectedSlug) || dossiers[0] || null;
  const visualizerKind = activeDossier?.visualizer_kind || (activeDossier?.has_riemann_lab ? "riemann" : "");
  const hasLab = Boolean(visualizerKind);
  const labMeta = VISUALIZER_LAB_META[visualizerKind] || {
    tabLabel: "Interactive Lab",
    ctaLabel: "Open Live Visualizer",
  };

  useEffect(() => {
    if (activeDossier) {
      setCoachTopic(activeDossier.title);
      if (activeTab === "lab" && !hasLab) {
        setActiveTab("brief");
      }
    }
  }, [activeDossier?.id, hasLab]);

  const handleLaunchTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    setCreating(true);
    setCreateErr("");
    try {
      const created = await cogworksApi.generateDeepDiveDossier({
        topic: newTopic.trim(),
        focus: newFocus.trim(),
        source_text: newSourceText.trim(),
      });
      setNewOpen(false);
      setNewTopic("");
      setNewFocus("");
      setNewSourceText("");
      setShowSourceNotes(false);
      await loadDossiers(created.slug);
      setActiveTab("brief");
    } catch (err) {
      setCreateErr((err as Error).message || "Could not create deep dive.");
    } finally {
      setCreating(false);
    }
  };

  const handleRefreshLoreLinks = async () => {
    if (!activeDossier || refreshingLinks) return;
    setRefreshingLinks(true);
    try {
      const updated = await cogworksApi.refreshDeepDiveLoreLinks(activeDossier.id);
      setDossiers((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    } finally {
      setRefreshingLinks(false);
    }
  };

  const handleAddFormula = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDossier || !formulaLabel.trim() || !formulaLatex.trim()) return;
    setAddingFormula(true);
    try {
      const updated = await cogworksApi.addDeepDiveFormula(activeDossier.id, {
        label: formulaLabel.trim(),
        latex: formulaLatex.trim(),
        note: formulaNote.trim(),
      });
      setDossiers((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      setFormulaOpen(false);
      setFormulaLabel("");
      setFormulaLatex("");
      setFormulaNote("");
    } finally {
      setAddingFormula(false);
    }
  };

  const handleDistillUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeDossier || !e.target.files?.length) return;
    setUploading(true);
    setDropMsg("");
    try {
      const res = await cogworksApi.extractDeepDiveFiles(activeDossier.id, Array.from(e.target.files));
      setDropText((prev) => (prev ? `${prev}\n\n${res.text}` : res.text));
      if (!dropLabel) setDropLabel(res.filename);
      setDropMsg(`Extracted ${res.word_count} words from ${res.filename}. Click Distill into Dossier below.`);
    } catch (err) {
      setDropMsg((err as Error).message || "Upload extraction failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleDistillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDossier || !dropText.trim()) return;
    setDistilling(true);
    setDropMsg("");
    try {
      const updated = await cogworksApi.distillIntoDeepDiveDossier(activeDossier.id, {
        source_text: dropText.trim(),
        source_label: dropLabel.trim() || "Direct Drop",
        custom_heading: dropHeading.trim(),
      });
      setDossiers((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      setDropText("");
      setDropHeading("");
      setDropLabel("");
      setDropMsg("Added distilled update to this dossier!");
      setActiveTab("brief");
    } catch (err) {
      setDropMsg((err as Error).message || "Distillation failed.");
    } finally {
      setDistilling(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!activeDossier) return;
    const updated = await cogworksApi.deleteDeepDiveNote(activeDossier.id, noteId);
    setDossiers((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleDeleteDossier = async (dossier: DeepDiveDossier) => {
    if (dossier.is_builtin) return;
    await cogworksApi.deleteDeepDiveDossier(dossier.id);
    await loadDossiers("riemann-hypothesis");
  };

  const navTabs: { id: DeepDiveTab; label: string; icon: React.ReactNode; show: boolean }[] = [
    { id: "brief", label: "Dossier Brief", icon: <BookOpen className="h-4 w-4" />, show: true },
    {
      id: "lab",
      label: labMeta.tabLabel,
      icon: <Activity className="h-4 w-4" />,
      show: hasLab,
    },
    { id: "distill", label: "Distill Drop", icon: <FilePlus2 className="h-4 w-4" />, show: true },
    { id: "coach", label: "Athena · Frontier", icon: <MessageSquare className="h-4 w-4" />, show: true },
  ];

  const handleTeachBackInFeynman = () => {
    if (!activeDossier) return;
    const payload = {
      concept_title: activeDossier.title,
      source_factory_id: activeDossier.lore_links[0]?.factory_id || "calculus",
    };
    try {
      window.sessionStorage.setItem("cogworks_pending_feynman_topic_v1", JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("cogworks:feynman-load", { detail: payload }));
    launchFactory("feynman", false, "teach");
  };

  const activeTierData = activeDossier?.depth_ladder?.[tier];
  const primaryConceptFactoryId = activeDossier?.lore_links?.[0]?.factory_id || "systhink";

  const coachContextText = useMemo(
    () => buildFrontierCoachContextText(activeDossier, tier),
    [activeDossier, tier]
  );

  const coachStarters = useMemo(
    () => buildFrontierCoachStarters(activeDossier, tier),
    [activeDossier, tier]
  );

  const handleTourSelect = (idx: number) => {
    setTourStep(idx);
    const step = DEEPDIVE_TOUR_STEPS[idx];
    if (step?.action?.tab) {
      if (step.action.tab === "lab" && !hasLab) {
        setActiveTab("brief");
      } else {
        setActiveTab(step.action.tab);
      }
    }
  };

  const handleFetchUrl = async () => {
    if (!activeDossier || !dropUrl.trim()) return;
    setFetchingUrl(true);
    setDropMsg("");
    try {
      const res = await cogworksApi.extractDeepDiveUrl(activeDossier.id, dropUrl.trim());
      setDropText(res.text);
      if (!dropHeading.trim() && res.title) setDropHeading(res.title);
      if (!dropLabel.trim() && res.domain) setDropLabel(res.domain);
      setDropMsg(`Fetched ${res.word_count} words from ${res.domain}. Click Distill into Dossier below.`);
    } catch (err) {
      setDropMsg((err as Error).message || "Could not fetch URL.");
    } finally {
      setFetchingUrl(false);
    }
  };

  const handleMintDossierSrs = async () => {
    if (!activeDossier || mintingSrs) return;
    setMintingSrs(true);
    try {
      const res = await cogworksApi.mintDeepDiveSrs(activeDossier.id, {
        factory_id: primaryConceptFactoryId,
      });
      setBanner({
        kind: "success",
        text: `Minted ${res.minted_now} SM-2 flashcards from "${res.dossier_title}" into ${res.factory_id.toUpperCase()} Proving Grounds.`,
        jumpFactory: res.factory_id,
      });
    } catch (err) {
      setBanner({
        kind: "error",
        text: (err as Error).message || "Could not mint flashcards right now.",
      });
    } finally {
      setMintingSrs(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => setTourStep(0)}
        onOpenAiSettings={onOpenAiSettings}
      />

      {tourStep !== null && (
        <GuidedTour
          stepIndex={tourStep}
          steps={DEEPDIVE_TOUR_STEPS}
          onSelectStep={handleTourSelect}
          onClose={() => setTourStep(null)}
        />
      )}

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
        {newOpen ? (
          <form
            onSubmit={handleLaunchTopic}
            className="mx-auto my-4 max-w-4xl rounded-2xl border border-cyan-500/40 bg-slate-900/90 p-5 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Custom Deep Dive</span>
                </div>
                <h2 className="mt-1 text-base font-bold text-white">Launch a New Target Deep Dive Dossier</h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Generates a 3-tier ladder (Intuition → College → Frontier), key equations &amp; live Lore Lab links
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-white"
              >
                <span>Browse Existing Dossiers ({dossiers.length})</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="Topic (e.g., Lean 4 Theorem Proving, Fusion Tokamaks, Navier-Stokes)"
                required
                className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
              <input
                type="text"
                value={newFocus}
                onChange={(e) => setNewFocus(e.target.value)}
                placeholder="Optional angle (e.g., Mathematical bottleneck or everyday intuition)"
                className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">Hot Frontiers:</span>
              {HOT_FRONTIER_CHIPS.map((chip) => (
                <button
                  key={chip.topic}
                  type="button"
                  onClick={() => {
                    setNewTopic(chip.topic);
                    setNewFocus(chip.focus);
                  }}
                  className="min-h-[32px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-cyan-200 hover:border-cyan-400/50 hover:bg-cyan-500/10"
                >
                  + {chip.topic}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowSourceNotes((v) => !v)}
                className="ml-auto min-h-[32px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-cyan-400/40"
              >
                {showSourceNotes ? "Hide Source Notes" : "+ Attach Source Notes / Abstract"}
              </button>
            </div>
            {showSourceNotes && (
              <textarea
                rows={4}
                value={newSourceText}
                onChange={(e) => setNewSourceText(e.target.value)}
                placeholder="Paste optional paper excerpt, Wikipedia intro, or notes to ground this custom dossier..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            )}
            {createErr && <div className="text-xs text-rose-300">{createErr}</div>}
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="min-h-[38px] rounded-xl border border-slate-700 px-3.5 py-1.5 text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
              >
                {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Generate Dossier
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Top Target Selector Strip */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-800/90 bg-slate-900/70 px-3.5 py-2.5">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Target className="h-4 w-4" />
                  <span>Dossier</span>
                </span>
                <select
                  aria-label="Select Deep Dive Dossier"
                  value={activeDossier?.slug || selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="min-h-[38px] min-w-0 flex-1 max-w-xl rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white focus:border-cyan-400 focus:outline-none"
                >
                  {dossiers.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.title} {d.is_builtin ? "· Flagship" : "· Custom"}
                    </option>
                  ))}
                </select>
                {activeDossier && !activeDossier.is_builtin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteDossier(activeDossier)}
                    title={`Delete ${activeDossier.title}`}
                    aria-label={`Delete ${activeDossier.title}`}
                    className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setNewOpen(true)}
                data-deepdive-launch-btn="true"
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/15 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Deep Dive</span>
              </button>
            </div>

            {/* Prominent Folder-Tab Navigation */}
            <nav className="mb-5 flex flex-wrap items-end gap-1 border-b border-slate-800/90">
          {navTabs
            .filter((t) => t.show)
            .map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={folderTabClass(activeTab === t.id, "cyan")}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
        </nav>

        {banner && (
          <div
            data-deepdive-banner="true"
            className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs ${
              banner.kind === "success"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "border-rose-500/40 bg-rose-500/10 text-rose-200"
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{banner.text}</span>
            </div>
            <div className="flex items-center gap-2">
              {banner.jumpFactory && (
                <button
                  type="button"
                  onClick={() => launchFactory(banner.jumpFactory!, false, "drills")}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-100 hover:bg-emerald-500/30"
                >
                  <span>Open Proving Grounds</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                aria-label="Dismiss banner"
                onClick={() => setBanner(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {loading || !activeDossier ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Target Deep Dive Zone...</div>
        ) : (
          <>
            {activeTab === "brief" && (
              <div className="space-y-6">
                {/* Hero Header */}
                <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-slate-900/95 via-slate-900/85 to-cyan-950/30 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-3xl">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                        <Target className="h-3 w-3" />
                        Living Deep Dive Dossier
                      </div>
                      <h2 className="mt-2 text-2xl font-bold text-white">{activeDossier.title}</h2>
                      <p className="mt-1 text-sm font-medium text-cyan-200">{activeDossier.subtitle}</p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        <ConceptText text={activeDossier.tagline} factoryId={primaryConceptFactoryId} />
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {hasLab && (
                        <button
                          type="button"
                          data-deepdive-open-lab="true"
                          onClick={() => setActiveTab("lab")}
                          className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                        >
                          <Activity className="h-4 w-4" />
                          {labMeta.ctaLabel}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        data-deepdive-feynman-btn="true"
                        onClick={handleTeachBackInFeynman}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-slate-950/80 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:border-emerald-400 hover:bg-emerald-500/15"
                      >
                        <MessageSquareQuote className="h-3.5 w-3.5" />
                        Teach Back in Feynman
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={mintingSrs}
                        data-deepdive-mint-srs="true"
                        onClick={handleMintDossierSrs}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/45 bg-indigo-500/15 px-3.5 py-2 text-xs font-bold text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-60"
                      >
                        {mintingSrs ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Layers className="h-3.5 w-3.5" />}
                        Mint SM-2 Cards
                      </button>
                      <button
                        type="button"
                        data-deepdive-videos-btn="true"
                        onClick={() =>
                          openVideoStudio({
                            factoryId: "deepdive",
                            factoryName: factory.name,
                            factoryAccent: activeDossier.accent_color || factory.accent_color,
                            contextKey: activeDossier.slug,
                            contextTitle: activeDossier.title,
                            sourceText: `${activeDossier.title}: ${activeDossier.subtitle}\n\n${activeDossier.tagline || ""}\n\n${(activeDossier.why_now || [])
                              .map((w) => `${w.title}: ${w.detail}`)
                              .join("\n")}`.slice(0, 3500),
                            libraryMode: false,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
                      >
                        <Film className="h-3.5 w-3.5" />
                        Videos
                      </button>
                    </div>
                  </div>
                </div>

                {/* Why It Matters Now */}
                {activeDossier.why_now.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {activeDossier.why_now.map((item) => (
                      <div key={item.title} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
                        <div className="inline-block rounded-full border border-indigo-500/35 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-300">
                          {item.badge}
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-white">{item.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          <ConceptText text={item.detail} factoryId={primaryConceptFactoryId} />
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* 3-Tier Depth Ladder */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-cyan-400" />
                      <h3 className="text-sm font-bold text-white">3-Tier Depth Ladder</h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ["intuition", "1 · Intuition"],
                          ["college", "2 · College Math"],
                          ["frontier", "3 · Research Frontier"],
                        ] as [DepthTierKey, string][]
                      ).map(([k, lbl]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setTier(k)}
                          data-deepdive-tier={k}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            tier === k
                              ? "border-cyan-500/60 bg-cyan-500/20 text-cyan-100"
                              : "border-slate-800 bg-slate-950/70 text-slate-400 hover:text-white"
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeTierData && (
                    <div className="space-y-3" data-concept-region="true">
                      <div className="text-base font-bold text-cyan-200">{activeTierData.heading}</div>
                      <p className="text-xs italic text-slate-400">
                        <ConceptText text={activeTierData.summary} factoryId={primaryConceptFactoryId} />
                      </p>
                      <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-200">
                        <RichTutorText
                          content={activeTierData.body}
                          conceptFactoryId={primaryConceptFactoryId}
                          onAskCoach={(topic, prompt) => {
                            setCoachTopic(topic);
                            setCoachPrompt(prompt);
                            setActiveTab("coach");
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Key Formulas Strip (Formula Lab Enabled) */}
                {(activeDossier.key_formulas.length > 0 || !activeDossier.is_builtin) && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                        <FlaskConical className="h-4 w-4" />
                        <span>Key Equations · Click any formula for Formula Lab</span>
                      </div>
                      <button
                        type="button"
                        data-deepdive-add-formula="true"
                        onClick={() => setFormulaOpen((v) => !v)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Equation</span>
                      </button>
                    </div>
                    {formulaOpen && (
                      <form onSubmit={handleAddFormula} className="rounded-xl border border-indigo-500/35 bg-slate-950/90 p-3 space-y-2.5 text-xs">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <input
                            type="text"
                            required
                            value={formulaLabel}
                            onChange={(e) => setFormulaLabel(e.target.value)}
                            placeholder="Label (e.g., Bayes Odds Update)"
                            className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                          />
                          <input
                            type="text"
                            required
                            value={formulaLatex}
                            onChange={(e) => setFormulaLatex(e.target.value)}
                            placeholder="Formula / LaTeX (e.g., y = x^3 - 3x)"
                            className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-white"
                          />
                          <input
                            type="text"
                            value={formulaNote}
                            onChange={(e) => setFormulaNote(e.target.value)}
                            placeholder="Short intuition note (optional)"
                            className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setFormulaOpen(false)}
                            className="min-h-[34px] rounded-lg border border-slate-700 px-3 py-1 text-slate-300"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={addingFormula}
                            className="min-h-[34px] rounded-lg bg-indigo-500 px-3 py-1 font-bold text-white hover:bg-indigo-400 disabled:opacity-50"
                          >
                            {addingFormula ? "Adding..." : "Save Equation"}
                          </button>
                        </div>
                      </form>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[220px] flex-1">
                    <Globe className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-400" />
                    <input
                      type="url"
                      value={dropUrl}
                      onChange={(e) => setDropUrl(e.target.value)}
                      data-deepdive-url-input="true"
                      placeholder="Paste public arXiv, Wikipedia, or article URL to fetch..."
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={fetchingUrl || !dropUrl.trim()}
                    data-deepdive-url-btn="true"
                    onClick={handleFetchUrl}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                  >
                    {fetchingUrl ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
                    <span>Fetch URL</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {activeDossier.key_formulas.map((kf, idx) => (
                        <div key={`${kf.label}-${idx}`} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                          <div className="text-[11px] font-semibold text-slate-300">{kf.label}</div>
                          <div className="my-1.5">
                            <RichTutorText
                              content={`$${kf.latex}$`}
                              conceptFactoryId={primaryConceptFactoryId}
                              onAskCoach={(topic, prompt) => {
                                setCoachTopic(topic);
                                setCoachPrompt(prompt);
                                setActiveTab("coach");
                              }}
                            />
                          </div>
                          <div className="text-[11px] text-slate-400">
                            <ConceptText text={kf.note} factoryId={primaryConceptFactoryId} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Lore Bridge Portals + Milestones */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-7">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                        <Compass className="h-4 w-4" />
                        <span>Bridge Portals into CogWorks Lore</span>
                      </div>
                      {!activeDossier.is_builtin && (
                        <button
                          type="button"
                          data-deepdive-refresh-links="true"
                          disabled={refreshingLinks}
                          onClick={handleRefreshLoreLinks}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${refreshingLinks ? "animate-spin" : ""}`} />
                          <span>Refresh Lore Links</span>
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {activeDossier.lore_links.map((lk) => (
                        <button
                          key={`${lk.factory_id}-${lk.title}`}
                          type="button"
                          onClick={() => launchFactory(lk.factory_id, false, lk.tab)}
                          className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-left transition hover:border-emerald-500/45 hover:bg-slate-900"
                        >
                          <div className="flex items-center justify-between text-xs font-bold text-emerald-200">
                            <span>{lk.title}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </div>
                          <div className="mt-1 text-[11px] text-slate-400">{lk.reason}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-5">
                    <div className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-300">
                      Milestone Timeline
                    </div>
                    <div className="space-y-2.5">
                      {activeDossier.milestones.map((ms) => (
                        <div key={`${ms.year}-${ms.title}`} className="flex gap-3 text-xs">
                          <span className="shrink-0 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300 h-fit">
                            {ms.year}
                          </span>
                          <div>
                            <div className="font-semibold text-white">{ms.title}</div>
                            <div className="text-slate-400 leading-snug">
                              <ConceptText text={ms.detail} factoryId={primaryConceptFactoryId} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Distilled Frontier Updates */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                      <Sparkles className="h-4 w-4" />
                      Distilled Updates &amp; Saved Paper Drops ({activeDossier.notes.length})
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("distill")}
                      className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                    >
                      + Drop New Source
                    </button>
                  </div>
                  {activeDossier.notes.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-800 p-4 text-xs text-slate-400">
                      No distilled updates dropped yet. Use <strong>Distill Drop</strong> or send a brief from{" "}
                      <strong>Source Distiller Studio</strong> to grow this living dossier.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeDossier.notes.map((n) => (
                        <div key={n.id} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-white">{n.heading}</div>
                              <div className="text-[10px] text-slate-400">
                                Source: {n.source_label} · {n.model_used}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteNote(n.id)}
                              className="rounded-lg p-1 text-slate-500 hover:bg-rose-950/40 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-2 text-xs text-slate-200">
                            <RichTutorText content={n.body} conceptFactoryId={primaryConceptFactoryId} />
                          </div>
                          {n.takeaway && (
                            <div className="mt-2 rounded-lg border border-cyan-500/25 bg-cyan-950/20 px-2.5 py-1.5 text-[11px] text-cyan-200">
                              <strong>Takeaway:</strong>{" "}
                              <ConceptText text={n.takeaway} factoryId={primaryConceptFactoryId} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "lab" && visualizerKind === "riemann" && <RiemannVisualizerLab />}
            {activeTab === "lab" && visualizerKind === "p-vs-np" && <PvsNpVisualizerLab />}
            {activeTab === "lab" && visualizerKind === "protein-folding" && <ProteinFoldingVisualizerLab />}
            {activeTab === "lab" && visualizerKind === "quantum-shor" && <QuantumShorQecLab />}
            {activeTab === "lab" && visualizerKind === "consciousness" && <ConsciousnessPhiWorkspaceLab />}
            {activeTab === "lab" && visualizerKind === "abiogenesis" && <AbiogenesisEigenLab />}
            {activeTab === "lab" && visualizerKind === "fusion-lawson" && <FusionLawsonLab />}
            {activeTab === "lab" && visualizerKind === "ai-mechinterp" && <AiMechInterpLab />}
            {activeTab === "lab" && visualizerKind === "aging-hallmarks" && <AgingLongevityLab />}

            {activeTab === "distill" && (
              <form onSubmit={handleDistillSubmit} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white">Distill Article, Paper, or Notes into "{activeDossier.title}"</h3>
                    <p className="text-xs text-slate-400">Paste any text or upload PDF / DOCX / TXT / photos; CogWorks turns it into a crisp update.</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/50">
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" /> : <Upload className="h-3.5 w-3.5 text-cyan-400" />}
                    <span>Upload PDF / Images / Doc</span>
                    <input
                      ref={fileRef}
                      type="file"
                      multiple
                      accept=".txt,.md,.docx,.pdf,image/*"
                      onChange={handleDistillUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[220px] flex-1">
                    <Globe className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-400" />
                    <input
                      type="url"
                      value={dropUrl}
                      onChange={(e) => setDropUrl(e.target.value)}
                      data-deepdive-url-input="true"
                      placeholder="Paste public arXiv, Wikipedia, or article URL to fetch..."
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={fetchingUrl || !dropUrl.trim()}
                    data-deepdive-url-btn="true"
                    onClick={handleFetchUrl}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                  >
                    {fetchingUrl ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
                    <span>Fetch URL</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <input
                    type="text"
                    value={dropHeading}
                    onChange={(e) => setDropHeading(e.target.value)}
                    placeholder="Optional update heading (e.g., Guth–Maynard Zero Density)"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={dropLabel}
                    onChange={(e) => setDropLabel(e.target.value)}
                    placeholder="Optional source label (e.g., arXiv 2405.xxxxx)"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <textarea
                  rows={8}
                  value={dropText}
                  onChange={(e) => setDropText(e.target.value)}
                  placeholder="Paste an arXiv abstract, article excerpt, or personal notes here..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />

                {dropMsg && <div className="text-xs text-cyan-200">{dropMsg}</div>}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={distilling || !dropText.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
                  >
                    {distilling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Distill into Dossier
                  </button>
                </div>
              </form>
            )}

            {activeTab === "coach" && (
              <div className="max-w-5xl space-y-4">
                <div
                  data-deepdive-coach-bar="true"
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                        Active Dossier &amp; Depth Tier
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {(
                          [
                            ["intuition", "1 · Intuition"],
                            ["college", "2 · College Math"],
                            ["frontier", "3 · Research Frontier"],
                          ] as [DepthTierKey, string][]
                        ).map(([k, lbl]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setTier(k)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                              tier === k
                                ? "border-cyan-500/55 bg-cyan-500/20 text-cyan-100"
                                : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("brief")}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>Back to Brief</span>
                    </button>
                  </div>

                  {coachStarters.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {coachStarters.map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          data-deepdive-coach-chip={chip.id}
                          onClick={() => {
                            setCoachTopic(activeDossier.title);
                            setCoachPrompt(chip.prompt);
                          }}
                          className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <SocraticTutorPanel
                  factoryId="deepdive"
                  contextKey={`deepdive-${activeDossier.slug}-${tier}`}
                  topic={coachTopic}
                  contextText={coachContextText}
                  pendingPrompt={coachPrompt}
                  onConsumedPrompt={() => setCoachPrompt("")}
                />
              </div>
            )}
          </>
        )}
          </>
        )}
      </div>
    </div>
  );
}
