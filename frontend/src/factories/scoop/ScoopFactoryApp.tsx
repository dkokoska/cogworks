import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  Bold,
  BookOpen,
  BookOpenCheck,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  CopyPlus,
  Download,
  FileText,
  Film,
  GripVertical,
  Heading2,
  ImagePlus,
  Images,
  Italic,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  Mail,
  Maximize2,
  MessageSquare,
  Minimize2,
  Minus,
  Newspaper,
  PenTool,
  Plus,
  Printer,
  Quote,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { useFactoryTab } from "../../core/navigation";
import { useVideoStudio } from "../../core/VideoStudioContext";
import type {
  FactoryInfo,
  ScoopInkwellAssignment,
  ScoopInkwellCandidate,
  ScoopIssue,
  ScoopSidebarWidget,
  ScoopStory,
} from "../../core/types";
import { IssuePreviewCanvas } from "./components/IssuePreviewCanvas";
import { applyMarkdownFormat, type RichFormatKind } from "./utils/richText";

type ScoopTab = "newsroom" | "inkwell" | "coach";
const VALID_TABS: ScoopTab[] = ["newsroom", "inkwell", "coach"];
const TAB_LABELS: Record<ScoopTab, string> = {
  newsroom: "Newsroom & Layout",
  inkwell: "Inkwell Essay Pool",
  coach: "Editorial Coach",
};

const ACCENT_SWATCHES = ["#b91c1c", "#d97706", "#0f766e", "#1d4ed8", "#7c3aed", "#be123c"];

export function ScoopFactoryApp({
  factory,
  showHomeButton,
  initialTab,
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
  const [activeTab, setActiveTab] = useFactoryTab<ScoopTab>({
    factoryId: "scoop",
    validTabs: VALID_TABS,
    defaultTab: "newsroom",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });

  const [issues, setIssues] = useState<ScoopIssue[]>([]);
  const [selectedIssueId, setSelectedIssueId] = useState<number | null>(null);
  const [selectedStoryId, setSelectedStoryId] = useState<number | null>(null);
  const [hasGeminiKey, setHasGeminiKey] = useState(false);
  const [inkwellCount, setInkwellCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [focusPreview, setFocusPreview] = useState(false);
  const [sheetMode, setSheetMode] = useState(false);
  const [inkSaverPreview, setInkSaverPreview] = useState(false);
  const [deskTab, setDeskTab] = useState<"stories" | "add" | "masthead">("stories");

  // New Issue inline modal
  const [newIssueOpen, setNewIssueOpen] = useState(false);
  const [newMasthead, setNewMasthead] = useState("");
  const [newTagline, setNewTagline] = useState("Student Essays, Ideas & Dispatches");
  const [newIssueLabel, setNewIssueLabel] = useState("Vol. 1 · Edition");
  const [creatingIssue, setCreatingIssue] = useState(false);

  // Masthead & Sidebar Widgets local drafts
  const [mastheadOpen, setMastheadOpen] = useState(false);
  const [mastheadDraft, setMastheadDraft] = useState({
    masthead: "",
    tagline: "",
    issue_label: "",
    publish_date: "",
    editors_letter: "",
    colophon: "",
  });
  const [savingMasthead, setSavingMasthead] = useState(false);
  const [draftingLetter, setDraftingLetter] = useState(false);
  const [logoPrompt, setLogoPrompt] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [generatingLogo, setGeneratingLogo] = useState(false);

  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [widgetsDraft, setWidgetsDraft] = useState<ScoopSidebarWidget[]>([]);
  const [savingWidgets, setSavingWidgets] = useState(false);

  // Edition Duplicate/Delete, Pre-flight & Distribution states
  const [duplicatingIssue, setDuplicatingIssue] = useState(false);
  const [confirmDeleteIssue, setConfirmDeleteIssue] = useState(false);
  const [deletingIssue, setDeletingIssue] = useState(false);
  const [preflightOpen, setPreflightOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [creatingVideo, setCreatingVideo] = useState(false);
  const [uploadingTextStory, setUploadingTextStory] = useState(false);
  const { openVideoStudio, refreshVideoCounts } = useVideoStudio();

  // Inkwell Pool state
  const [inkAssignments, setInkAssignments] = useState<ScoopInkwellAssignment[]>([]);
  const [inkSubs, setInkSubs] = useState<ScoopInkwellCandidate[]>([]);
  const [inkQuery, setInkQuery] = useState("");
  const [inkAssignFilter, setInkAssignFilter] = useState<string>("all");
  const [inkCleanHeaders, setInkCleanHeaders] = useState(true);
  const [inkModalOpen, setInkModalOpen] = useState(false);
  const [inkChecked, setInkChecked] = useState<number[]>([]);
  const [importingInk, setImportingInk] = useState(false);

  // Add External Story modal
  const [extOpen, setExtOpen] = useState(false);
  const [extHeadline, setExtHeadline] = useState("");
  const [extSubhead, setExtSubhead] = useState("");
  const [extByline, setExtByline] = useState("Staff Writer");
  const [extKicker, setExtKicker] = useState("DISPATCH");
  const [extSlot, setExtSlot] = useState<"lead" | "feature" | "column" | "brief">("feature");
  const [extPullQuote, setExtPullQuote] = useState("");
  const [extBody, setExtBody] = useState("");
  const [extTargetWords, setExtTargetWords] = useState(300);
  const [extAngleNotes, setExtAngleNotes] = useState("");
  const [draftingStory, setDraftingStory] = useState(false);
  const [addingExt, setAddingExt] = useState(false);

  // Story Editor local draft
  const [storyDraft, setStoryDraft] = useState<ScoopStory | null>(null);
  const [savingStory, setSavingStory] = useState(false);
  const [artPrompt, setArtPrompt] = useState("");
  const [generatingArt, setGeneratingArt] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [photoPanelOpen, setPhotoPanelOpen] = useState(false);
  const [photoTab, setPhotoTab] = useState<"upload" | "ai" | "from_edition">("upload");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoCaption, setPhotoCaption] = useState("");
  const [photoCredit, setPhotoCredit] = useState("");
  const [photoKicker, setPhotoKicker] = useState("PHOTO");
  const [photoColSpan, setPhotoColSpan] = useState<1 | 2>(1);
  const [photoAiPrompt, setPhotoAiPrompt] = useState("");
  const [insertingPhoto, setInsertingPhoto] = useState(false);
  const [photoTargetStoryId, setPhotoTargetStoryId] = useState<number | "">("");
  const [photoSourceStoryId, setPhotoSourceStoryId] = useState<number | "">("");
  const [transferringPhoto, setTransferringPhoto] = useState(false);
  const [sectionPanelOpen, setSectionPanelOpen] = useState(false);
  const [sectionKicker, setSectionKicker] = useState("SECTION");
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionSubhead, setSectionSubhead] = useState("");
  const [addingSection, setAddingSection] = useState(false);
  const [uploadingMediaTray, setUploadingMediaTray] = useState(false);
  const [applyingMediaId, setApplyingMediaId] = useState<number | null>(null);
  const [polishingMode, setPolishingMode] = useState<"headline_pack" | "copy_edit" | null>(null);
  const [mdCopied, setMdCopied] = useState(false);

  // Per-story & Editor's Letter undo stacks + lineup drag state
  const [storyUndoMap, setStoryUndoMap] = useState<
    Record<
      number,
      {
        label: string;
        snapshot: Pick<ScoopStory, "kicker" | "headline" | "subhead" | "pull_quote" | "body">;
      }[]
    >
  >({});
  const [letterUndoMap, setLetterUndoMap] = useState<Record<number, string[]>>({});
  const [undoingStory, setUndoingStory] = useState(false);
  const [undoingLetter, setUndoingLetter] = useState(false);
  const [lineupDragId, setLineupDragId] = useState<number | null>(null);

  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const insertPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const mediaTrayInputRef = useRef<HTMLInputElement | null>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const txtInputRef = useRef<HTMLInputElement | null>(null);
  const storyDraftRef = useRef<ScoopStory | null>(null);
  const prevSyncedStoryIdRef = useRef<number | null>(null);
  const prevSyncedStoryUpdatedRef = useRef<string | null>(null);
  const lastSelfSavedStoryIdRef = useRef<number | null>(null);
  const mastheadDraftRef = useRef(mastheadDraft);
  const prevSyncedIssueIdRef = useRef<number | null>(null);
  const lastSelfSavedIssueIdRef = useRef<number | null>(null);
  const [lastSavedMode, setLastSavedMode] = useState<"manual" | "auto">("manual");

  storyDraftRef.current = storyDraft;
  mastheadDraftRef.current = mastheadDraft;

  const activeIssue = useMemo(
    () => issues.find((i) => i.id === selectedIssueId) || issues[0] || null,
    [issues, selectedIssueId]
  );

  const activeStory = useMemo(() => {
    if (!activeIssue?.stories?.length) return null;
    return activeIssue.stories.find((s) => s.id === selectedStoryId) || activeIssue.stories[0] || null;
  }, [activeIssue, selectedStoryId]);

  const loadIssues = useCallback(async (preferIssueId?: number) => {
    setLoading(true);
    try {
      const res = await cogworksApi.listScoopIssues();
      setIssues(res.issues || []);
      setHasGeminiKey(Boolean(res.capabilities?.has_gemini_key));
      setInkwellCount(res.inkwell_count || 0);
      setSelectedIssueId((prev) => {
        if (preferIssueId && res.issues.some((i) => i.id === preferIssueId)) return preferIssueId;
        if (prev && res.issues.some((i) => i.id === prev)) return prev;
        return res.issues[0]?.id ?? null;
      });
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadInkwellCandidates = useCallback(async () => {
    try {
      const res = await cogworksApi.listScoopInkwellCandidates({
        assignment_id: inkAssignFilter === "all" ? undefined : Number(inkAssignFilter),
        q: inkQuery.trim() || undefined,
      });
      setInkAssignments(res.assignments || []);
      setInkSubs(res.submissions || []);
    } catch {
      // ignore if offline
    }
  }, [inkAssignFilter, inkQuery]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  useEffect(() => {
    if (activeTab === "inkwell" || inkModalOpen) {
      loadInkwellCandidates();
    }
  }, [activeTab, inkModalOpen, loadInkwellCandidates]);

  useEffect(() => {
    if (!activeStory) {
      prevSyncedStoryIdRef.current = null;
      prevSyncedStoryUpdatedRef.current = null;
      setStoryDraft(null);
      setArtPrompt("");
      setPhotoTargetStoryId("");
      setPhotoSourceStoryId("");
      return;
    }

    const storyChanged = prevSyncedStoryIdRef.current !== activeStory.id;
    const isSelfSave = lastSelfSavedStoryIdRef.current === activeStory.id;
    if (storyChanged) {
      prevSyncedStoryIdRef.current = activeStory.id;
      prevSyncedStoryUpdatedRef.current = activeStory.updated_at || null;
      lastSelfSavedStoryIdRef.current = null;
      setStoryDraft({ ...activeStory });
      setArtPrompt("");
    } else if (isSelfSave) {
      lastSelfSavedStoryIdRef.current = null;
      prevSyncedStoryUpdatedRef.current = activeStory.updated_at || null;
    } else if (prevSyncedStoryUpdatedRef.current !== (activeStory.updated_at || null)) {
      prevSyncedStoryUpdatedRef.current = activeStory.updated_at || null;
      setStoryDraft({ ...activeStory });
    }

    if (activeIssue?.stories) {
      const others = activeIssue.stories.filter((s) => s.id !== activeStory.id);
      setPhotoTargetStoryId((prev) =>
        prev && others.some((s) => s.id === Number(prev)) ? prev : others[0]?.id ?? ""
      );
      const othersWithImg = others.filter((s) => Boolean(s.image_url));
      setPhotoSourceStoryId((prev) =>
        prev && othersWithImg.some((s) => s.id === Number(prev)) ? prev : othersWithImg[0]?.id ?? ""
      );
    } else {
      setPhotoTargetStoryId("");
      setPhotoSourceStoryId("");
    }
  }, [activeStory, activeIssue?.stories]);

  useEffect(() => {
    if (!activeIssue) return;
    const issueChanged = prevSyncedIssueIdRef.current !== activeIssue.id;
    const isSelfSave = lastSelfSavedIssueIdRef.current === activeIssue.id;
    if (issueChanged) {
      prevSyncedIssueIdRef.current = activeIssue.id;
      lastSelfSavedIssueIdRef.current = null;
      setMastheadDraft({
        masthead: activeIssue.masthead,
        tagline: activeIssue.tagline,
        issue_label: activeIssue.issue_label,
        publish_date: activeIssue.publish_date,
        editors_letter: activeIssue.editors_letter,
        colophon: activeIssue.colophon || "",
      });
      setWidgetsDraft(activeIssue.sidebar_widgets || []);
      setConfirmDeleteIssue(false);
    } else if (isSelfSave) {
      lastSelfSavedIssueIdRef.current = null;
      setWidgetsDraft(activeIssue.sidebar_widgets || []);
    } else {
      setMastheadDraft({
        masthead: activeIssue.masthead,
        tagline: activeIssue.tagline,
        issue_label: activeIssue.issue_label,
        publish_date: activeIssue.publish_date,
        editors_letter: activeIssue.editors_letter,
        colophon: activeIssue.colophon || "",
      });
      setWidgetsDraft(activeIssue.sidebar_widgets || []);
    }
  }, [activeIssue?.id, activeIssue?.updated_at]);

  const storyDirty = useMemo(() => {
    if (!storyDraft || !activeStory || storyDraft.id !== activeStory.id) return false;
    return (
      storyDraft.slot !== activeStory.slot ||
      storyDraft.kicker !== activeStory.kicker ||
      storyDraft.headline !== activeStory.headline ||
      storyDraft.subhead !== activeStory.subhead ||
      storyDraft.byline !== activeStory.byline ||
      storyDraft.dateline !== activeStory.dateline ||
      storyDraft.pull_quote !== activeStory.pull_quote ||
      storyDraft.body !== activeStory.body ||
      (storyDraft.image_layout || "banner") !== (activeStory.image_layout || "banner") ||
      storyDraft.image_caption !== activeStory.image_caption ||
      (storyDraft.image_credit || "") !== (activeStory.image_credit || "") ||
      (storyDraft.image_fit || "cover") !== (activeStory.image_fit || "cover") ||
      (storyDraft.image_position || "center") !== (activeStory.image_position || "center") ||
      (storyDraft.image_height || 0) !== (activeStory.image_height || 0) ||
      Boolean(storyDraft.page_break_before) !== Boolean(activeStory.page_break_before)
    );
  }, [storyDraft, activeStory]);

  const mastheadDirty = useMemo(() => {
    if (!activeIssue) return false;
    return (
      mastheadDraft.masthead !== activeIssue.masthead ||
      mastheadDraft.tagline !== activeIssue.tagline ||
      mastheadDraft.issue_label !== activeIssue.issue_label ||
      mastheadDraft.publish_date !== activeIssue.publish_date ||
      mastheadDraft.editors_letter !== activeIssue.editors_letter ||
      mastheadDraft.colophon !== (activeIssue.colophon || "")
    );
  }, [mastheadDraft, activeIssue]);

  const previewIssue = useMemo(() => {
    if (!activeIssue) return null;
    const liveStories = (activeIssue.stories || []).map((s) => {
      if (storyDraft && s.id === storyDraft.id) {
        const words =
          storyDraft.slot === "photo" || storyDraft.slot === "section"
            ? 0
            : (storyDraft.body || "").trim().split(/\s+/).filter(Boolean).length;
        return { ...storyDraft, word_count: words };
      }
      return s;
    });
    const totalWords = liveStories.reduce(
      (acc, s) => acc + (s.slot === "section" ? 0 : s.word_count || 0),
      0
    );
    return {
      ...activeIssue,
      masthead: mastheadDraft.masthead || activeIssue.masthead,
      tagline: mastheadDraft.tagline,
      issue_label: mastheadDraft.issue_label,
      publish_date: mastheadDraft.publish_date,
      editors_letter: mastheadDraft.editors_letter,
      colophon: mastheadDraft.colophon,
      sidebar_widgets: widgetsDraft,
      stories: liveStories,
      total_words: totalWords,
    };
  }, [activeIssue, storyDraft, mastheadDraft, widgetsDraft]);

  const preflightCheck = useMemo(() => {
    if (!previewIssue) return { estPages: 1, warnings: [] as { id: string; text: string; onFix?: () => void }[] };
    const stories = previewIssue.stories || [];
    const wordsPerPage = previewIssue.font_scale === "compact" ? 560 : previewIssue.font_scale === "large" ? 360 : 450;
    const estPages = Math.max(1, Math.ceil((previewIssue.total_words + (previewIssue.editors_letter ? 100 : 0)) / wordsPerPage));
    const warnings: { id: string; text: string; onFix?: () => void }[] = [];
    if (stories.length === 0) {
      warnings.push({ id: "empty", text: "Edition has 0 stories yet." });
    } else {
      const lead = stories.find((s) => s.slot === "lead") || stories[0];
      if (lead && !lead.image_url) {
        warnings.push({
          id: "lead-art",
          text: `Lead story "${lead.headline.slice(0, 34)}" has no illustration or photo.`,
          onFix: () => {
            setSelectedStoryId(lead.id);
            setPreflightOpen(false);
          },
        });
      }
      for (const st of stories) {
        const b = (st.byline || "").trim();
        if (!b || /^(n\/?a|none|unknown|staff writer)$/i.test(b)) {
          warnings.push({
            id: `byline-${st.id}`,
            text: `Check author byline ("${b || "Empty"}") on "${st.headline.slice(0, 30)}".`,
            onFix: () => {
              setSelectedStoryId(st.id);
              setPreflightOpen(false);
            },
          });
        }
        if (!(st.pull_quote || "").trim()) {
          warnings.push({
            id: `pq-${st.id}`,
            text: `Missing pull quote on "${st.headline.slice(0, 32)}".`,
            onFix: () => {
              setSelectedStoryId(st.id);
              setPreflightOpen(false);
            },
          });
        }
      }
    }
    if (!previewIssue.editors_letter.trim()) {
      warnings.push({
        id: "letter",
        text: "Editor's Letter is blank (optional welcome note).",
        onFix: () => {
          setMastheadOpen(true);
          setPreflightOpen(false);
        },
      });
    }
    return { estPages, warnings };
  }, [previewIssue]);

  const replaceIssueInList = (updated: ScoopIssue) => {
    setIssues((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  const replaceStoryInIssue = (updatedStory: ScoopStory) => {
    setIssues((prev) =>
      prev.map((iss) =>
        iss.id !== updatedStory.issue_id
          ? iss
          : {
              ...iss,
              stories: iss.stories.map((s) => (s.id === updatedStory.id ? updatedStory : s)),
            }
      )
    );
  };

  const handleIssuePatch = async (patch: Parameters<typeof cogworksApi.updateScoopIssue>[1]) => {
    if (!activeIssue) return;
    setErrorMsg("");
    try {
      const updated = await cogworksApi.updateScoopIssue(activeIssue.id, patch);
      replaceIssueInList(updated);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleSaveMasthead = useCallback(async (silent = false) => {
    if (!activeIssue) return;
    setSavingMasthead(true);
    setErrorMsg("");
    try {
      lastSelfSavedIssueIdRef.current = activeIssue.id;
      const updated = await cogworksApi.updateScoopIssue(activeIssue.id, mastheadDraftRef.current);
      replaceIssueInList(updated);
      if (!silent) setStatusMsg("Saved masthead & Editor's Letter.");
    } catch (err) {
      lastSelfSavedIssueIdRef.current = null;
      setErrorMsg((err as Error).message);
    } finally {
      setSavingMasthead(false);
    }
  }, [activeIssue?.id]);

  const handleDuplicateIssue = async () => {
    if (!activeIssue) return;
    setDuplicatingIssue(true);
    setErrorMsg("");
    try {
      const cloned = await cogworksApi.duplicateScoopIssue(activeIssue.id);
      setIssues((prev) => [cloned, ...prev]);
      setSelectedIssueId(cloned.id);
      setStatusMsg(`Duplicated "${activeIssue.masthead}" as "${cloned.issue_label}".`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setDuplicatingIssue(false);
    }
  };

  const handleDeleteIssue = async () => {
    if (!activeIssue || issues.length <= 1) return;
    if (!confirmDeleteIssue) {
      setConfirmDeleteIssue(true);
      return;
    }
    setDeletingIssue(true);
    setErrorMsg("");
    try {
      const deletedId = activeIssue.id;
      await cogworksApi.deleteScoopIssue(deletedId);
      const remaining = issues.filter((i) => i.id !== deletedId);
      setIssues(remaining);
      setSelectedIssueId(remaining[0]?.id ?? null);
      setConfirmDeleteIssue(false);
      setStatusMsg(`Deleted edition "${activeIssue.masthead}".`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setDeletingIssue(false);
    }
  };

  const handleSaveWidgets = async (nextWidgets: ScoopSidebarWidget[] = widgetsDraft) => {
    if (!activeIssue) return;
    setSavingWidgets(true);
    try {
      await handleIssuePatch({ sidebar_widgets: nextWidgets });
      setStatusMsg("Updated sidebar callout widgets.");
    } finally {
      setSavingWidgets(false);
    }
  };

  const handleAddWidget = async (kind: ScoopSidebarWidget["kind"]) => {
    const preset: ScoopSidebarWidget =
      kind === "facts"
        ? { id: `w-${Date.now()}`, kind: "facts", title: "Fast Facts", items: ["350+ words of original student reporting", "Curated in CogWorks Press"] }
        : kind === "quote"
        ? { id: `w-${Date.now()}`, kind: "quote", title: "Quote of the Issue", items: ["Good writing turns private questions into shared insight.", "Editorial Desk"] }
        : { id: `w-${Date.now()}`, kind: "announcement", title: "Next Edition", items: ["Submit essays in Inkwell by Friday", "Open to interviews & lab dispatches"] };
    const next = [...widgetsDraft, preset].slice(0, 6);
    setWidgetsDraft(next);
    setWidgetsOpen(true);
    await handleSaveWidgets(next);
  };

  const handleCreateIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMasthead.trim()) return;
    setCreatingIssue(true);
    setErrorMsg("");
    try {
      const created = await cogworksApi.createScoopIssue({
        masthead: newMasthead.trim(),
        tagline: newTagline.trim(),
        issue_label: newIssueLabel.trim(),
        format_style: activeIssue?.format_style || "newspaper",
        paper_theme: activeIssue?.paper_theme || "newsprint",
      });
      setIssues((prev) => [created, ...prev]);
      setSelectedIssueId(created.id);
      setNewIssueOpen(false);
      setNewMasthead("");
      setStatusMsg(`Created new edition "${created.masthead}".`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setCreatingIssue(false);
    }
  };

  const handleImportInkwell = async (ids: number[]) => {
    if (!activeIssue || ids.length === 0) return;
    setImportingInk(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const prevCount = activeIssue.stories.length;
      const updated = await cogworksApi.importScoopFromInkwell(activeIssue.id, {
        submission_ids: ids,
        clean_headers: inkCleanHeaders,
      });
      replaceIssueInList(updated);
      if (updated.stories.length > prevCount) {
        setSelectedStoryId(updated.stories[updated.stories.length - 1].id);
      }
      setInkModalOpen(false);
      setInkChecked([]);
      setActiveTab("newsroom");
      setStatusMsg(`Pulled ${ids.length} Inkwell ${ids.length === 1 ? "essay" : "essays"} into "${updated.masthead}".`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setImportingInk(false);
    }
  };

  const handleAddExternal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIssue || !extHeadline.trim() || !extBody.trim()) return;
    setAddingExt(true);
    setErrorMsg("");
    try {
      const updated = await cogworksApi.createScoopStory(activeIssue.id, {
        slot: extSlot,
        kicker: extKicker.trim(),
        headline: extHeadline.trim(),
        subhead: extSubhead.trim(),
        byline: extByline.trim() || "Staff Writer",
        pull_quote: extPullQuote.trim(),
        body: extBody.trim(),
      });
      replaceIssueInList(updated);
      const added = updated.stories[updated.stories.length - 1];
      if (added) setSelectedStoryId(added.id);
      setExtOpen(false);
      setDeskTab("stories");
      setExtHeadline("");
      setExtSubhead("");
      setExtPullQuote("");
      setExtAngleNotes("");
      setExtBody("");
      setStatusMsg("Added story to edition.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setAddingExt(false);
    }
  };

  const handleAiWriteStory = async () => {
    if (!activeIssue || !extHeadline.trim()) return;
    setDraftingStory(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await cogworksApi.aiDraftScoopStory(activeIssue.id, {
        headline: extHeadline.trim(),
        target_words: extTargetWords,
        slot: extSlot,
        kicker: extKicker.trim(),
        subhead: extSubhead.trim(),
        angle_notes: extAngleNotes.trim(),
      });
      setExtBody(res.draft.body);
      if (res.draft.subhead) setExtSubhead(res.draft.subhead);
      if (res.draft.kicker) setExtKicker(res.draft.kicker);
      if (res.draft.pull_quote) setExtPullQuote(res.draft.pull_quote);
      setStatusMsg(`Drafted ${res.draft.word_count}-word story from headline (${res.model_used}). Review & click Add to Edition.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setDraftingStory(false);
    }
  };

  const handleUploadTextFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeIssue) return;
    setUploadingTextStory(true);
    setErrorMsg("");
    try {
      const updated = await cogworksApi.uploadScoopTextStory(activeIssue.id, file, "Guest Contributor", inkCleanHeaders);
      replaceIssueInList(updated);
      const added = updated.stories[updated.stories.length - 1];
      if (added) setSelectedStoryId(added.id);
      setDeskTab("stories");
      setStatusMsg(`Imported "${file.name}" into edition.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setUploadingTextStory(false);
      e.target.value = "";
    }
  };

  const handleSaveStory = useCallback(async (silent = false) => {
    const draft = storyDraftRef.current;
    if (!draft) return;
    setSavingStory(true);
    setErrorMsg("");
    try {
      lastSelfSavedStoryIdRef.current = draft.id;
      const updated = await cogworksApi.updateScoopStory(draft.id, {
        slot: draft.slot,
        kicker: draft.kicker,
        headline: draft.headline,
        subhead: draft.subhead,
        byline: draft.byline,
        dateline: draft.dateline,
        pull_quote: draft.pull_quote,
        body: draft.body,
        image_layout: draft.image_layout || "banner",
        image_caption: draft.image_caption,
        image_credit: draft.image_credit || "",
        image_fit: draft.image_fit || "cover",
        image_position: draft.image_position || "center",
        image_height: draft.image_height || 0,
        page_break_before: Boolean(draft.page_break_before),
      });
      replaceStoryInIssue(updated);
      setLastSavedMode(silent ? "auto" : "manual");
      if (!silent) setStatusMsg("Saved story edits.");
    } catch (err) {
      lastSelfSavedStoryIdRef.current = null;
      setErrorMsg((err as Error).message);
    } finally {
      setSavingStory(false);
    }
  }, []);

  const flushStoryDraft = useCallback(async () => {
    if (storyDirty && storyDraftRef.current) {
      await handleSaveStory(true);
    }
  }, [storyDirty, handleSaveStory]);

  useEffect(() => {
    if (IS_STANDALONE || !storyDirty || savingStory || !storyDraft) return;
    const timer = window.setTimeout(() => {
      void handleSaveStory(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [storyDirty, savingStory, storyDraft, handleSaveStory]);

  useEffect(() => {
    if (IS_STANDALONE || !mastheadDirty || savingMasthead || !activeIssue) return;
    const timer = window.setTimeout(() => {
      void handleSaveMasthead(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [mastheadDirty, savingMasthead, mastheadDraft, activeIssue, handleSaveMasthead]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && activeTab === "newsroom") {
        if (storyDirty && storyDraft) {
          e.preventDefault();
          void handleSaveStory(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, storyDirty, storyDraft, handleSaveStory]);

  const handleMoveStory = async (storyId: number, dir: -1 | 1) => {
    if (!activeIssue) return;
    const ordered = [...activeIssue.stories].sort((a, b) => a.position - b.position || a.id - b.id);
    const idx = ordered.findIndex((s) => s.id === storyId);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= ordered.length) return;
    [ordered[idx], ordered[swapIdx]] = [ordered[swapIdx], ordered[idx]];
    try {
      const updated = await cogworksApi.reorderScoopStories(
        activeIssue.id,
        ordered.map((s) => s.id)
      );
      replaceIssueInList(updated);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handlePromoteToLead = async (storyId: number) => {
    if (!activeIssue) return;
    const ordered = [...activeIssue.stories].sort((a, b) => a.position - b.position || a.id - b.id);
    const target = ordered.find((s) => s.id === storyId);
    if (!target) return;
    const currentLead = ordered.find((s) => s.slot === "lead");
    setErrorMsg("");
    try {
      if (currentLead && currentLead.id !== storyId) {
        await cogworksApi.updateScoopStory(currentLead.id, { slot: "feature" });
      }
      if (target.slot !== "lead") {
        await cogworksApi.updateScoopStory(storyId, { slot: "lead" });
      }
      const nextOrder = [storyId, ...ordered.filter((s) => s.id !== storyId).map((s) => s.id)];
      const updated = await cogworksApi.reorderScoopStories(activeIssue.id, nextOrder);
      replaceIssueInList(updated);
      setSelectedStoryId(storyId);
      setStatusMsg(`Promoted "${target.headline}" to Lead Story.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleDropStoryOnPreview = async (draggedId: number, targetId: number, promoteToLead = false) => {
    if (!activeIssue || draggedId === targetId) return;
    if (promoteToLead) {
      await handlePromoteToLead(draggedId);
      return;
    }
    const ordered = [...activeIssue.stories].sort((a, b) => a.position - b.position || a.id - b.id);
    const fromIdx = ordered.findIndex((s) => s.id === draggedId);
    const toIdx = ordered.findIndex((s) => s.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;

    const next = [...ordered];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);

    // Optimistic preview update
    replaceIssueInList({
      ...activeIssue,
      stories: next.map((s, idx) => ({ ...s, position: idx })),
    });
    try {
      const updated = await cogworksApi.reorderScoopStories(
        activeIssue.id,
        next.map((s) => s.id)
      );
      replaceIssueInList(updated);
      setSelectedStoryId(draggedId);
      setStatusMsg("Reordered story in edition.");
    } catch (err) {
      setErrorMsg((err as Error).message);
      replaceIssueInList(activeIssue);
    }
  };

  const handleResizeStory = async (storyId: number, patch: { col_span?: number; box_height?: number }) => {
    if (!activeIssue) return;
    const existing = activeIssue.stories.find((s) => s.id === storyId);
    if (existing) {
      replaceStoryInIssue({ ...existing, ...patch });
    }
    if (storyDraft && storyDraft.id === storyId) {
      setStoryDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    }
    try {
      const updated = await cogworksApi.updateScoopStory(storyId, patch);
      replaceStoryInIssue(updated);
      setStatusMsg(
        patch.box_height === 0 && (patch.col_span === undefined || patch.col_span === 1)
          ? "Reset article box to Auto size."
          : "Updated article box size."
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
      if (existing) replaceStoryInIssue(existing);
    }
  };

  const handleDeleteStory = async (storyId: number) => {
    if (!activeIssue) return;
    try {
      await cogworksApi.deleteScoopStory(storyId);
      const next = {
        ...activeIssue,
        stories: activeIssue.stories.filter((s) => s.id !== storyId),
      };
      replaceIssueInList(next);
      if (selectedStoryId === storyId) {
        setSelectedStoryId(next.stories[0]?.id ?? null);
      }
      setStatusMsg("Removed story from issue.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleUploadStoryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeStory) return;
    setUploadingImg(true);
    setErrorMsg("");
    try {
      await flushStoryDraft();
      const updated = await cogworksApi.uploadScoopStoryImage(activeStory.id, file);
      replaceStoryInIssue(updated);
      setStatusMsg("Story artwork uploaded.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  };

  const handleGenerateArt = async () => {
    if (!activeStory) return;
    setGeneratingArt(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      await flushStoryDraft();
      const updated = await cogworksApi.generateScoopStoryArt(activeStory.id, {
        custom_prompt: artPrompt.trim(),
      });
      replaceStoryInIssue(updated);
      setArtPrompt("");
      setStatusMsg("Generated editorial illustration with Gemini Nano Banana.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setGeneratingArt(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!activeStory) return;
    try {
      await flushStoryDraft();
      const updated = await cogworksApi.deleteScoopStoryImage(activeStory.id);
      replaceStoryInIssue(updated);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleInsertPhotoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIssue || !photoFile) return;
    setInsertingPhoto(true);
    setErrorMsg("");
    try {
      const res = await cogworksApi.insertScoopPhotoBox(activeIssue.id, photoFile, {
        caption: photoCaption.trim(),
        credit: photoCredit.trim(),
        kicker: photoKicker.trim() || "PHOTO",
        col_span: photoColSpan,
      });
      replaceIssueInList(res.issue);
      setSelectedStoryId(res.story.id);
      setDeskTab("stories");
      setPhotoFile(null);
      setPhotoCaption("");
      setPhotoCredit("");
      if (insertPhotoInputRef.current) insertPhotoInputRef.current.value = "";
      setPhotoPanelOpen(false);
      setStatusMsg("Inserted standalone Photo Box into edition.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setInsertingPhoto(false);
    }
  };

  const handleInsertPhotoArt = async () => {
    if (!activeIssue) return;
    const promptVal = photoAiPrompt.trim() || photoCaption.trim();
    if (!promptVal) return;
    setInsertingPhoto(true);
    setErrorMsg("");
    try {
      const res = await cogworksApi.insertScoopPhotoArtBox(activeIssue.id, {
        kicker: photoKicker.trim() || "PHOTO",
        caption: photoCaption.trim(),
        credit: photoCredit.trim(),
        custom_prompt: promptVal,
        col_span: photoColSpan,
      });
      replaceIssueInList(res.issue);
      setSelectedStoryId(res.story.id);
      setDeskTab("stories");
      setPhotoAiPrompt("");
      setPhotoCaption("");
      setPhotoCredit("");
      setPhotoPanelOpen(false);
      setStatusMsg("Generated & inserted standalone Photo Box.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setInsertingPhoto(false);
    }
  };

  const handleTransferPhoto = async (
    srcId: number,
    targetId: number,
    mode: "move" | "copy" | "swap" = "move"
  ) => {
    if (!activeIssue || !srcId || !targetId || srcId === targetId) return;
    setTransferringPhoto(true);
    setErrorMsg("");
    try {
      await flushStoryDraft();
      const updated = await cogworksApi.transferScoopStoryImage(srcId, targetId, mode);
      replaceIssueInList(updated);
      setSelectedStoryId(targetId);
      setDeskTab("stories");
      setStatusMsg(
        mode === "copy"
          ? "Copied photo to selected story."
          : mode === "swap"
          ? "Swapped photos between stories."
          : "Moved photo to selected story."
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setTransferringPhoto(false);
    }
  };

  const handleDetachPhoto = async (srcId: number, keepOriginal = false) => {
    if (!activeIssue || !srcId) return;
    setTransferringPhoto(true);
    setErrorMsg("");
    try {
      await flushStoryDraft();
      const res = await cogworksApi.detachScoopStoryImage(srcId, keepOriginal);
      replaceIssueInList(res.issue);
      setSelectedStoryId(res.story.id);
      setDeskTab("stories");
      setPhotoPanelOpen(false);
      setStatusMsg(
        keepOriginal
          ? "Copied photo into its own standalone Photo Box."
          : "Moved photo into its own standalone Photo Box."
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setTransferringPhoto(false);
    }
  };

  const handleFormatBody = (kind: RichFormatKind) => {
    if (!storyDraft) return;
    const { nextValue, selStart, selEnd } = applyMarkdownFormat(
      bodyTextareaRef.current,
      storyDraft.body || "",
      kind
    );
    setStoryDraft({ ...storyDraft, body: nextValue });
    window.requestAnimationFrame(() => {
      const el = bodyTextareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(selStart, selEnd);
      }
    });
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeIssue) return;
    setUploadingLogo(true);
    setErrorMsg("");
    try {
      const updated = await cogworksApi.uploadScoopIssueLogo(activeIssue.id, file);
      replaceIssueInList(updated);
      setStatusMsg("Uploaded publication masthead logo.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  };

  const handleGenerateLogo = async () => {
    if (!activeIssue) return;
    setGeneratingLogo(true);
    setErrorMsg("");
    try {
      const updated = await cogworksApi.generateScoopIssueLogo(activeIssue.id, logoPrompt.trim());
      replaceIssueInList(updated);
      setLogoPrompt("");
      setStatusMsg("Generated publication masthead crest.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setGeneratingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (!activeIssue) return;
    setErrorMsg("");
    try {
      const updated = await cogworksApi.deleteScoopIssueLogo(activeIssue.id);
      replaceIssueInList(updated);
      setStatusMsg("Removed publication logo.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleInsertSectionDivider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIssue || !sectionTitle.trim()) return;
    setAddingSection(true);
    setErrorMsg("");
    try {
      const updated = await cogworksApi.createScoopStory(activeIssue.id, {
        slot: "section",
        kicker: sectionKicker.trim() || "SECTION",
        headline: sectionTitle.trim(),
        subhead: sectionSubhead.trim(),
        byline: "",
        body: "",
      });
      replaceIssueInList(updated);
      const added = updated.stories[updated.stories.length - 1];
      if (added) setSelectedStoryId(added.id);
      setSectionTitle("");
      setSectionSubhead("");
      setSectionPanelOpen(false);
      setDeskTab("stories");
      setStatusMsg("Inserted Section Divider into edition.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setAddingSection(false);
    }
  };

  const handleUploadMediaTray = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || !activeIssue) return;
    setUploadingMediaTray(true);
    setErrorMsg("");
    try {
      const updated = await cogworksApi.uploadScoopIssueMedia(activeIssue.id, Array.from(fileList));
      replaceIssueInList(updated);
      setStatusMsg(`Added ${fileList.length} image${fileList.length === 1 ? "" : "s"} to Edition Media Tray.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setUploadingMediaTray(false);
      e.target.value = "";
    }
  };

  const handleDeleteMediaAsset = async (assetId: number) => {
    if (!activeIssue) return;
    setErrorMsg("");
    try {
      const updated = await cogworksApi.deleteScoopIssueMedia(activeIssue.id, assetId);
      replaceIssueInList(updated);
      setStatusMsg("Removed image from Edition Media Tray.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleApplyMediaToStory = async (assetId: number, storyId?: number) => {
    const tgtId = storyId ?? activeStory?.id;
    if (!tgtId) return;
    setApplyingMediaId(assetId);
    setErrorMsg("");
    try {
      await flushStoryDraft();
      const updated = await cogworksApi.applyScoopMediaToStory(tgtId, assetId);
      replaceIssueInList(updated);
      setSelectedStoryId(tgtId);
      setDeskTab("stories");
      setStatusMsg("Applied photo from Edition Media Tray.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setApplyingMediaId(null);
    }
  };

  const handleInsertMediaPhotoBox = async (assetId: number, colSpan = 1) => {
    if (!activeIssue) return;
    setApplyingMediaId(assetId);
    setErrorMsg("");
    try {
      const res = await cogworksApi.insertScoopMediaAsPhotoBox(activeIssue.id, assetId, colSpan);
      replaceIssueInList(res.issue);
      setSelectedStoryId(res.story.id);
      setDeskTab("stories");
      setStatusMsg("Inserted Photo Box from Edition Media Tray.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setApplyingMediaId(null);
    }
  };

  const handleAiPolish = async (mode: "headline_pack" | "copy_edit") => {
    if (!activeStory) return;
    await flushStoryDraft();
    const cur = storyDraftRef.current || activeStory;
    const prevSnapshot = {
      kicker: cur.kicker,
      headline: cur.headline,
      subhead: cur.subhead,
      pull_quote: cur.pull_quote,
      body: cur.body,
    };
    const label = mode === "headline_pack" ? "Headline Polish" : "Copy-Edit";
    setPolishingMode(mode);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await cogworksApi.aiPolishScoopStory(activeStory.id, { mode, apply: true });
      setStoryUndoMap((prev) => ({
        ...prev,
        [activeStory.id]: [...(prev[activeStory.id] || []).slice(-4), { label, snapshot: prevSnapshot }],
      }));
      replaceStoryInIssue(res.story);
      setStatusMsg(`${res.suggestion.editor_note} (${res.model_used})`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setPolishingMode(null);
    }
  };

  const handleUndoStoryAi = async () => {
    if (!activeStory) return;
    const stack = storyUndoMap[activeStory.id] || [];
    if (stack.length === 0) return;
    const latest = stack[stack.length - 1];
    setUndoingStory(true);
    setErrorMsg("");
    try {
      const updated = await cogworksApi.updateScoopStory(activeStory.id, latest.snapshot);
      setStoryUndoMap((prev) => ({
        ...prev,
        [activeStory.id]: (prev[activeStory.id] || []).slice(0, -1),
      }));
      replaceStoryInIssue(updated);
      setStoryDraft(updated);
      setStatusMsg(`Reverted last ${latest.label}.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setUndoingStory(false);
    }
  };

  const handleDraftLetter = async () => {
    if (!activeIssue) return;
    const prevLetter = activeIssue.editors_letter || "";
    setDraftingLetter(true);
    setErrorMsg("");
    try {
      const res = await cogworksApi.aiDraftScoopEditorsLetter(activeIssue.id);
      setLetterUndoMap((prev) => ({
        ...prev,
        [activeIssue.id]: [...(prev[activeIssue.id] || []).slice(-4), prevLetter],
      }));
      replaceIssueInList(res.issue);
      setStatusMsg(`Drafted Editor's Letter (${res.model_used}).`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setDraftingLetter(false);
    }
  };

  const handleUndoEditorsLetter = async () => {
    if (!activeIssue) return;
    const stack = letterUndoMap[activeIssue.id] || [];
    if (stack.length === 0) return;
    const prevLetter = stack[stack.length - 1];
    setUndoingLetter(true);
    setErrorMsg("");
    try {
      await handleIssuePatch({ editors_letter: prevLetter });
      setLetterUndoMap((prev) => ({
        ...prev,
        [activeIssue.id]: (prev[activeIssue.id] || []).slice(0, -1),
      }));
      setStatusMsg("Reverted previous Editor's Letter.");
    } finally {
      setUndoingLetter(false);
    }
  };

  const handleCopyMarkdown = async () => {
    if (!activeIssue) return;
    try {
      const res = await cogworksApi.exportScoopMarkdown(activeIssue.id);
      await navigator.clipboard?.writeText(res.markdown);
      setMdCopied(true);
      window.setTimeout(() => setMdCopied(false), 2000);
      setStatusMsg("Copied Newsletter Markdown to clipboard.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleCopyEmailHtml = async () => {
    if (!activeIssue) return;
    setErrorMsg("");
    try {
      const res = await cogworksApi.exportScoopEmailHtml(activeIssue.id);
      if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
        const htmlBlob = new Blob([res.html], { type: "text/html" });
        const textBlob = new Blob([res.html], { type: "text/plain" });
        await navigator.clipboard.write([
          new ClipboardItem({ "text/html": htmlBlob, "text/plain": textBlob }),
        ]);
      } else {
        await navigator.clipboard?.writeText(res.html);
      }
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2200);
      setStatusMsg("Copied Email-Safe HTML (ready to paste into Gmail, Outlook, or Substack).");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleCreateVideoBriefing = async () => {
    if (!activeIssue) return;
    setCreatingVideo(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const video = await cogworksApi.createScoopVideoBriefing(activeIssue.id, { target_slides: 5 });
      await refreshVideoCounts();
      openVideoStudio({
        factoryId: "scoop",
        factoryName: factory.name,
        factoryAccent: factory.accent_color,
        contextKey: `issue-${activeIssue.id}`,
        contextTitle: `${activeIssue.masthead} · ${activeIssue.issue_label}`,
        sourceText: `${activeIssue.masthead}: ${activeIssue.tagline}`,
        initialTab: "explainer",
        libraryMode: false,
        initialVideoId: video.id,
      });
      setStatusMsg(`Drafted "${video.title}" in Video Studio.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setCreatingVideo(false);
    }
  };

  const existingInkwellIds = useMemo(
    () =>
      new Set(
        (activeIssue?.stories || [])
          .map((s) => s.inkwell_submission_id)
          .filter((x): x is number => x !== null && x !== undefined)
      ),
    [activeIssue?.stories]
  );

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => setActiveTab("newsroom")}
        onOpenAiSettings={onOpenAiSettings}
      />

      <main className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6 space-y-5">
        {/* Top Tab Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "newsroom", label: "Newsroom & Layout", icon: <Newspaper className="h-3.5 w-3.5" /> },
                { id: "inkwell", label: `Inkwell Essay Pool (${inkwellCount})`, icon: <BookOpen className="h-3.5 w-3.5" /> },
                { id: "coach", label: "Editorial Coach", icon: <MessageSquare className="h-3.5 w-3.5" /> },
              ] as { id: ScoopTab; label: string; icon: React.ReactNode }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                data-scoop-tab={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === t.id
                    ? "border-amber-500/60 bg-amber-500/20 text-amber-100"
                    : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {(statusMsg || errorMsg) && (
            <div className="text-xs">
              {statusMsg && <span className="text-emerald-300">{statusMsg}</span>}
              {errorMsg && <span className="text-rose-300">{errorMsg}</span>}
            </div>
          )}
        </div>

        {/* ── TAB 1: NEWSROOM & LAYOUT ── */}
        {activeTab === "newsroom" && (
          <>
            {/* Control Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Select Scoop Edition"
                  value={activeIssue?.id || ""}
                  onChange={(e) => setSelectedIssueId(Number(e.target.value))}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-bold text-white"
                >
                  {issues.map((iss) => (
                    <option key={iss.id} value={iss.id}>
                      {iss.masthead} — {iss.issue_label} ({iss.stories.length})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setNewIssueOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Edition
                </button>
                {activeIssue && (
                  <>
                    <button
                      type="button"
                      data-scoop-duplicate-issue="true"
                      disabled={duplicatingIssue}
                      onClick={handleDuplicateIssue}
                      title="Clone this edition & all stories as a new issue"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/50 disabled:opacity-45"
                    >
                      {duplicatingIssue ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CopyPlus className="h-3.5 w-3.5 text-amber-300" />}
                      <span>Duplicate</span>
                    </button>
                    {issues.length > 1 && (
                      <button
                        type="button"
                        data-scoop-delete-issue="true"
                        disabled={deletingIssue}
                        onClick={handleDeleteIssue}
                        onBlur={() => setConfirmDeleteIssue(false)}
                        title="Delete this edition"
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                          confirmDeleteIssue
                            ? "border-rose-400 bg-rose-500/25 text-rose-100"
                            : "border-slate-700 bg-slate-950 text-rose-300 hover:border-rose-500/50"
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{confirmDeleteIssue ? "Confirm Delete?" : "Delete"}</span>
                      </button>
                    )}
                  </>
                )}
              </div>

              {activeIssue && (
                <div className="flex flex-wrap items-center gap-2">
                  {/* Format Switcher */}
                  <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-xs">
                    {(["newspaper", "magazine", "newsletter"] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        data-scoop-format={fmt}
                        onClick={() => handleIssuePatch({ format_style: fmt })}
                        className={`rounded-lg px-2.5 py-1 font-semibold capitalize transition ${
                          activeIssue.format_style === fmt
                            ? "bg-amber-500/25 text-amber-100"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>

                  {/* Paper Stock Switcher */}
                  <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-xs">
                    {(
                      [
                        ["newsprint", "Newsprint"],
                        ["cream", "Cream"],
                        ["dark", "Dark"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        data-scoop-theme={id}
                        onClick={() => handleIssuePatch({ paper_theme: id })}
                        className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                          activeIssue.paper_theme === id
                            ? "bg-cyan-500/25 text-cyan-100"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Font Scale Switcher */}
                  <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-xs">
                    {(
                      [
                        ["compact", "Compact"],
                        ["standard", "Standard"],
                        ["large", "Large"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        data-scoop-scale={id}
                        onClick={() => handleIssuePatch({ font_scale: id })}
                        className={`rounded-lg px-2 py-1 font-semibold transition ${
                          (activeIssue.font_scale || "standard") === id
                            ? "bg-purple-500/25 text-purple-100"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Accent Swatches */}
                  <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-2 py-1">
                    {ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => handleIssuePatch({ accent_color: hex })}
                        aria-label={`Accent ${hex}`}
                        className={`h-4 w-4 rounded-full border ${
                          activeIssue.accent_color === hex ? "border-white scale-110" : "border-slate-700 opacity-75"
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>

                  {/* Pre-Flight Readiness Pill */}
                  <div className="relative">
                    <button
                      type="button"
                      data-scoop-preflight="true"
                      onClick={() => setPreflightOpen((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                        preflightCheck.warnings.length === 0
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                          : "border-amber-500/40 bg-amber-500/15 text-amber-200"
                      }`}
                    >
                      {preflightCheck.warnings.length === 0 ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                      )}
                      <span>
                        ~{preflightCheck.estPages} pp ·{" "}
                        {preflightCheck.warnings.length === 0
                          ? "Print Ready"
                          : `${preflightCheck.warnings.length} Check${preflightCheck.warnings.length === 1 ? "" : "s"}`}
                      </span>
                    </button>

                    {preflightOpen && (
                      <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-slate-700 bg-[#0c1220] p-3.5 text-xs shadow-2xl space-y-2">
                        <div className="flex items-center justify-between font-bold text-white">
                          <span>Pre-Flight Edition Check</span>
                          <span className="font-mono text-[11px] text-slate-400">
                            ~{preflightCheck.estPages} print {preflightCheck.estPages === 1 ? "page" : "pages"}
                          </span>
                        </div>
                        {preflightCheck.warnings.length === 0 ? (
                          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-200">
                            All stories have clean bylines, pull quotes, and lead art. Ready for Print or Distribution!
                          </div>
                        ) : (
                          <div className="space-y-1.5 max-h-56 overflow-y-auto">
                            {preflightCheck.warnings.map((w) => (
                              <button
                                key={w.id}
                                type="button"
                                onClick={() => w.onFix?.()}
                                className="flex w-full items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-2 text-left text-[11px] text-amber-200 hover:border-amber-400/50"
                              >
                                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                                <span>{w.text}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Export & Distribution Buttons */}
                  {!IS_STANDALONE && (
                    <>
                      <a
                        href={`/api/factories/scoop/issues/${activeIssue.id}/export/html`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Print / PDF
                      </a>
                      <a
                        href={`/api/factories/scoop/issues/${activeIssue.id}/export/booklet`}
                        target="_blank"
                        rel="noreferrer"
                        data-scoop-export-booklet="true"
                        title="Open 2-up Folded Half-Letter / Zine Print View"
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                      >
                        <BookOpenCheck className="h-3.5 w-3.5" />
                        Booklet / Zine
                      </a>
                      <a
                        href={`/api/factories/scoop/issues/${activeIssue.id}/export/html?download=true`}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/50"
                      >
                        <Download className="h-3.5 w-3.5 text-cyan-400" />
                        HTML
                      </a>
                      <button
                        type="button"
                        data-scoop-copy-email="true"
                        onClick={handleCopyEmailHtml}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-rose-400/50"
                        title="Copy Gmail / Outlook / Substack inline HTML"
                      >
                        {emailCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Mail className="h-3.5 w-3.5 text-rose-400" />}
                        <span>{emailCopied ? "Email Copied" : "Email HTML"}</span>
                      </button>
                      <button
                        type="button"
                        data-scoop-video-briefing="true"
                        disabled={creatingVideo || activeIssue.stories.length === 0}
                        onClick={handleCreateVideoBriefing}
                        className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-45"
                        title="Generate a narrated Video Briefing slide deck + MP4 in Video Studio"
                      >
                        {creatingVideo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Film className="h-3.5 w-3.5" />}
                        <span>Video Briefing</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyMarkdown}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
                  >
                    {mdCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-emerald-400" />}
                    <span>{mdCopied ? "Copied" : "Markdown"}</span>
                  </button>
                </div>
              )}
            </div>

            {newIssueOpen && (
              <form onSubmit={handleCreateIssue} className="grid grid-cols-1 gap-2.5 rounded-2xl border border-amber-500/40 bg-slate-900 p-4 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  value={newMasthead}
                  onChange={(e) => setNewMasthead(e.target.value)}
                  placeholder="Publication Masthead (e.g. Oakridge Chronicle)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newTagline}
                  onChange={(e) => setNewTagline(e.target.value)}
                  placeholder="Tagline"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newIssueLabel}
                  onChange={(e) => setNewIssueLabel(e.target.value)}
                  placeholder="Issue Label (e.g. Vol. 2 · Spring)"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={creatingIssue}
                    className="flex-1 rounded-xl bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                  >
                    {creatingIssue ? "Creating..." : "Create Edition"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewIssueOpen(false)}
                    className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-16 text-xs text-slate-400">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-amber-400" />
                Loading Scoop newsroom...
              </div>
            ) : activeIssue ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left: Editorial Desk */}
                {!focusPreview && (
                  <div className="space-y-4 lg:col-span-5">
                    {/* 3-Tab Editorial Desk Switcher */}
                    <div
                      data-scoop-desk-tabs="true"
                      className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1 text-[11px] font-bold"
                    >
                      <button
                        type="button"
                        data-scoop-desk-tab="stories"
                        onClick={() => setDeskTab("stories")}
                        className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 transition ${
                          deskTab === "stories"
                            ? "bg-amber-400 text-slate-950 shadow-sm"
                            : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Stories ({activeIssue.stories.length})</span>
                      </button>
                      <button
                        type="button"
                        data-scoop-desk-tab="add"
                        onClick={() => setDeskTab("add")}
                        className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 transition ${
                          deskTab === "add"
                            ? "bg-emerald-400 text-slate-950 shadow-sm"
                            : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Content</span>
                      </button>
                      <button
                        type="button"
                        data-scoop-desk-tab="masthead"
                        onClick={() => setDeskTab("masthead")}
                        className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 transition ${
                          deskTab === "masthead"
                            ? "bg-cyan-400 text-slate-950 shadow-sm"
                            : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <Newspaper className="h-3.5 w-3.5" />
                        <span>Masthead</span>
                        {mastheadDirty && (
                          <span className="h-2 w-2 rounded-full bg-amber-400" title="Auto-saving..." />
                        )}
                      </button>
                    </div>

                    {deskTab === "masthead" && (
                      <>
                        {/* Masthead & Editor's Letter */}
                        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
                          <div className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-amber-300">
                            <span>Masthead &amp; Editor&apos;s Letter</span>
                            <span
                              data-scoop-masthead-save-state="true"
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold normal-case ${
                                savingMasthead
                                  ? "bg-amber-500/20 text-amber-200"
                                  : mastheadDirty
                                  ? "bg-amber-500/20 text-amber-200"
                                  : "bg-emerald-500/15 text-emerald-300"
                              }`}
                            >
                              {savingMasthead ? "Saving..." : mastheadDirty ? "Auto-saving..." : "Saved"}
                            </span>
                          </div>
                          <div className="space-y-2.5 text-xs">
                            <input
                              type="text"
                              value={mastheadDraft.masthead}
                              onChange={(e) => setMastheadDraft({ ...mastheadDraft, masthead: e.target.value })}
                              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                              placeholder="Masthead Title"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={mastheadDraft.issue_label}
                                onChange={(e) => setMastheadDraft({ ...mastheadDraft, issue_label: e.target.value })}
                                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                                placeholder="Vol / Issue"
                              />
                              <input
                                type="text"
                                value={mastheadDraft.publish_date}
                                onChange={(e) => setMastheadDraft({ ...mastheadDraft, publish_date: e.target.value })}
                                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                                placeholder="Publish Date"
                              />
                            </div>
                            <input
                              type="text"
                              value={mastheadDraft.tagline}
                              onChange={(e) => setMastheadDraft({ ...mastheadDraft, tagline: e.target.value })}
                              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                              placeholder="Tagline"
                            />
                            <textarea
                              rows={4}
                              value={mastheadDraft.editors_letter}
                              onChange={(e) => setMastheadDraft({ ...mastheadDraft, editors_letter: e.target.value })}
                              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
                              placeholder="Optional From the Editor note..."
                            />
                            <input
                              type="text"
                              data-scoop-colophon-input="true"
                              value={mastheadDraft.colophon}
                              onChange={(e) => setMastheadDraft({ ...mastheadDraft, colophon: e.target.value })}
                              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200"
                              placeholder="Footer / Colophon (e.g. Oakridge Student Press · Weekly Edition)"
                            />
                            {!IS_STANDALONE && (
                              <div
                                data-scoop-logo-controls="true"
                                className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5"
                              >
                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                                  <span>Publication Logo / Crest</span>
                                  {activeIssue.logo_url && (
                                    <button
                                      type="button"
                                      onClick={handleRemoveLogo}
                                      className="text-[10px] font-semibold text-rose-300 hover:text-rose-200"
                                    >
                                      Remove Logo
                                    </button>
                                  )}
                                </div>
                                <input
                                  ref={logoInputRef}
                                  type="file"
                                  accept="image/*"
                                  onChange={handleUploadLogo}
                                  className="hidden"
                                />
                                <div className="flex flex-wrap items-center gap-2">
                                  {activeIssue.logo_url && (
                                    <img
                                      src={activeIssue.logo_url}
                                      alt="Publication logo"
                                      className="h-10 w-10 rounded border border-slate-700 bg-white/95 object-contain p-0.5"
                                    />
                                  )}
                                  <button
                                    type="button"
                                    disabled={uploadingLogo}
                                    onClick={() => logoInputRef.current?.click()}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-400/50"
                                  >
                                    <ImagePlus className="h-3 w-3 text-cyan-400" />
                                    <span>{uploadingLogo ? "Uploading..." : "Upload Logo"}</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={generatingLogo || !hasGeminiKey}
                                    onClick={handleGenerateLogo}
                                    title={hasGeminiKey ? "Generate publication emblem with Gemini" : "Configure Gemini API key"}
                                    className="inline-flex items-center gap-1 rounded-lg border border-purple-500/40 bg-purple-500/15 px-2.5 py-1 text-[11px] font-semibold text-purple-200 hover:bg-purple-500/25 disabled:opacity-45"
                                  >
                                    {generatingLogo ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3" />}
                                    <span>Gemini Crest</span>
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={logoPrompt}
                                  onChange={(e) => setLogoPrompt(e.target.value)}
                                  placeholder="Optional crest motif prompt (e.g. classic owl & quill engraving)..."
                                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-200"
                                />
                              </div>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                disabled={!mastheadDirty || savingMasthead}
                                onClick={() => handleSaveMasthead(false)}
                                className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45"
                              >
                                <Save className="h-3.5 w-3.5" />
                                <span>{savingMasthead ? "Saving..." : "Save Masthead"}</span>
                              </button>
                              {!IS_STANDALONE && (
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={draftingLetter}
                                    onClick={handleDraftLetter}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                                  >
                                    {draftingLetter ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                                    <span>Draft Letter with AI</span>
                                  </button>
                                  {(letterUndoMap[activeIssue.id]?.length || 0) > 0 && (
                                    <button
                                      type="button"
                                      disabled={undoingLetter}
                                      onClick={handleUndoEditorsLetter}
                                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/50"
                                    >
                                      <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
                                      <span>Undo ({letterUndoMap[activeIssue.id].length})</span>
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Editorial Sidebar Callout Widgets */}
                        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
                          <div className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-cyan-300">
                            <span className="flex items-center gap-1.5">
                              <LayoutGrid className="h-3.5 w-3.5" />
                              <span>Sidebar Callout Boxes ({widgetsDraft.length})</span>
                            </span>
                          </div>
                          <div className="space-y-3 text-xs">
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleAddWidget("facts")}
                                className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 font-semibold text-cyan-200 hover:bg-cyan-500/20"
                              >
                                + Fast Facts
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddWidget("quote")}
                                className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-200 hover:bg-amber-500/20"
                              >
                                + Quote Box
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddWidget("announcement")}
                                className="rounded-lg border border-purple-500/40 bg-purple-500/10 px-2.5 py-1 font-semibold text-purple-200 hover:bg-purple-500/20"
                              >
                                + Announcement
                              </button>
                            </div>

                            {widgetsDraft.map((w, idx) => (
                              <div key={w.id} className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={w.title}
                                    onChange={(e) => {
                                      const next = [...widgetsDraft];
                                      next[idx] = { ...w, title: e.target.value };
                                      setWidgetsDraft(next);
                                    }}
                                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-white font-semibold"
                                    placeholder="Box Title"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = widgetsDraft.filter((_, i) => i !== idx);
                                      setWidgetsDraft(next);
                                      void handleSaveWidgets(next);
                                    }}
                                    className="rounded p-1 text-slate-400 hover:text-rose-400"
                                    title="Delete callout box"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <textarea
                                  rows={2}
                                  value={w.items.join("\n")}
                                  onChange={(e) => {
                                    const next = [...widgetsDraft];
                                    next[idx] = { ...w, items: e.target.value.split("\n") };
                                    setWidgetsDraft(next);
                                  }}
                                  placeholder={w.kind === "quote" ? "Line 1: Quote\nLine 2: Attribution" : "One item per line..."}
                                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200"
                                />
                              </div>
                            ))}

                            {widgetsDraft.length > 0 && (
                              <button
                                type="button"
                                disabled={savingWidgets}
                                onClick={() => handleSaveWidgets(widgetsDraft)}
                                className="inline-flex items-center gap-1 rounded-xl bg-cyan-500 px-3 py-1.5 font-bold text-slate-950 hover:bg-cyan-400"
                              >
                                <Save className="h-3.5 w-3.5" />
                                <span>{savingWidgets ? "Saving..." : "Save Sidebar Boxes"}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </>
                    )}

                    {deskTab === "add" && (
                      <>
                        {/* Add Story / Picture Action Strip */}
                        <div className="flex flex-wrap gap-2">
                          {!IS_STANDALONE && (
                            <button
                              type="button"
                              onClick={() => setInkModalOpen(true)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/45 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              Pull from Inkwell
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setExtOpen((v) => !v);
                              setPhotoPanelOpen(false);
                              setSectionPanelOpen(false);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                          >
                            <PenTool className="h-3.5 w-3.5" />
                            Write Story
                          </button>
                          {!IS_STANDALONE && (
                            <button
                              type="button"
                              data-scoop-insert-picture="true"
                              onClick={() => {
                                setPhotoPanelOpen((v) => !v);
                                setExtOpen(false);
                                setSectionPanelOpen(false);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/45 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
                            >
                              <Camera className="h-3.5 w-3.5" />
                              Insert Picture
                            </button>
                          )}
                          <button
                            type="button"
                            data-scoop-add-section="true"
                            onClick={() => {
                              setSectionPanelOpen((v) => !v);
                              setExtOpen(false);
                              setPhotoPanelOpen(false);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                          >
                            <Layers className="h-3.5 w-3.5" />
                            Section Divider
                          </button>
                      {!IS_STANDALONE && (
                        <>
                          <input
                            ref={txtInputRef}
                            type="file"
                            accept=".txt,.md,.docx,.pdf,image/png,image/jpeg,image/webp,image/gif,image/bmp,image/tiff,.jfif"
                            onChange={handleUploadTextFile}
                            className="hidden"
                          />
                          <button
                            type="button"
                            disabled={uploadingTextStory}
                            onClick={() => txtInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 disabled:opacity-50"
                          >
                            {uploadingTextStory ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                            ) : (
                              <Upload className="h-3.5 w-3.5 text-cyan-400" />
                            )}
                            <span>{uploadingTextStory ? "Extracting..." : "Upload Doc / PDF / Photo"}</span>
                          </button>
                        </>
                      )}
                    </div>

                    {extOpen && (
                      <form onSubmit={handleAddExternal} className="space-y-2.5 rounded-2xl border border-emerald-500/35 bg-slate-900 p-4 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-emerald-300">Write External / Original Story</span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {extBody.trim() ? extBody.trim().split(/\s+/).length : 0} words
                          </span>
                        </div>
                        <input
                          type="text"
                          required
                          data-scoop-ext-headline="true"
                          value={extHeadline}
                          onChange={(e) => setExtHeadline(e.target.value)}
                          placeholder="Headline (required — also powers AI Write below)"
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                        />

                        {!IS_STANDALONE && (
                          <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-2.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                                <Sparkles className="h-3.5 w-3.5" />
                                AI Write from Headline
                              </span>
                              <div className="flex flex-wrap items-center gap-1">
                                {(
                                  [
                                    [120, "Brief 120w"],
                                    [250, "Short 250w"],
                                    [500, "Feature 500w"],
                                    [900, "Long 900w"],
                                  ] as const
                                ).map(([words, label]) => (
                                  <button
                                    key={words}
                                    type="button"
                                    onClick={() => setExtTargetWords(words)}
                                    className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition ${
                                      extTargetWords === words
                                        ? "bg-amber-400 text-slate-950"
                                        : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-amber-400/50"
                                    }`}
                                  >
                                    {label}
                                  </button>
                                ))}
                                <input
                                  type="number"
                                  min={60}
                                  max={1800}
                                  step={1}
                                  aria-label="Target story word length"
                                  data-scoop-ai-length="true"
                                  value={extTargetWords}
                                  onChange={(e) => setExtTargetWords(Math.max(60, Math.min(1800, Number(e.target.value) || 300)))}
                                  className="w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 py-0.5 text-right font-mono text-[11px] text-white"
                                />
                                <span className="text-[10px] text-slate-400">words</span>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <input
                                type="text"
                                data-scoop-ai-angle="true"
                                value={extAngleNotes}
                                onChange={(e) => setExtAngleNotes(e.target.value)}
                                placeholder="Optional angle, key facts, or tone notes for AI..."
                                className="min-w-[180px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-200"
                              />
                              <button
                                type="button"
                                data-scoop-ai-write="true"
                                disabled={!extHeadline.trim() || draftingStory}
                                onClick={handleAiWriteStory}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45"
                              >
                                {draftingStory ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                                <span>{draftingStory ? "Drafting..." : "AI Write"}</span>
                              </button>
                            </div>
                          </div>
                        )}

                        <input
                          type="text"
                          value={extSubhead}
                          onChange={(e) => setExtSubhead(e.target.value)}
                          placeholder="Subhead / Dek (optional)"
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={extByline}
                            onChange={(e) => setExtByline(e.target.value)}
                            placeholder="Byline"
                            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                          />
                          <input
                            type="text"
                            value={extKicker}
                            onChange={(e) => setExtKicker(e.target.value)}
                            placeholder="Kicker"
                            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                          />
                          <select
                            value={extSlot}
                            onChange={(e) => setExtSlot(e.target.value as any)}
                            className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1.5 text-white"
                          >
                            <option value="lead">Lead</option>
                            <option value="feature">Feature</option>
                            <option value="column">Column</option>
                            <option value="brief">Brief</option>
                            <option value="photo">Photo Box</option>
                            <option value="section">Section Divider</option>
                          </select>
                        </div>
                        <textarea
                          rows={5}
                          required
                          value={extBody}
                          onChange={(e) => setExtBody(e.target.value)}
                          placeholder="Paste, write, or click AI Write above to draft story paragraphs..."
                          className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={addingExt}
                            className="rounded-xl bg-emerald-500 px-3.5 py-1.5 font-bold text-slate-950 hover:bg-emerald-400"
                          >
                            {addingExt ? "Adding..." : "Add to Edition"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setExtOpen(false)}
                            className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    {photoPanelOpen && !IS_STANDALONE && (
                      <div
                        data-scoop-photo-panel="true"
                        className="space-y-3 rounded-2xl border border-sky-500/35 bg-slate-900 p-4 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-bold text-sky-300">
                            <Camera className="h-3.5 w-3.5" />
                            Insert Standalone Picture Box
                          </span>
                          <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                            {(
                              [
                                ["upload", "Upload File"],
                                ["ai", "Gemini Art"],
                                ["from_edition", "From Edition"],
                              ] as const
                            ).map(([tid, label]) => (
                              <button
                                key={tid}
                                type="button"
                                data-scoop-photo-tab={tid}
                                onClick={() => setPhotoTab(tid)}
                                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                                  photoTab === tid ? "bg-sky-500/25 text-sky-100" : "text-slate-400 hover:text-white"
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {photoTab === "upload" && (
                          <form onSubmit={handleInsertPhotoUpload} className="space-y-2">
                            <input
                              ref={insertPhotoInputRef}
                              type="file"
                              accept="image/*"
                              data-scoop-insert-photo-file="true"
                              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200 file:mr-2.5 file:rounded-lg file:border-0 file:bg-sky-500/20 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-sky-200"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={photoKicker}
                                onChange={(e) => setPhotoKicker(e.target.value)}
                                placeholder="Kicker (e.g. PHOTO)"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                              />
                              <button
                                type="button"
                                onClick={() => setPhotoColSpan((v) => (v === 2 ? 1 : 2))}
                                className={`rounded-xl border px-2.5 py-1.5 font-semibold ${
                                  photoColSpan === 2
                                    ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                                    : "border-slate-700 bg-slate-950 text-slate-300"
                                }`}
                              >
                                {photoColSpan === 2 ? "Width: Full Width (2-Col)" : "Width: 1-Column"}
                              </button>
                            </div>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                type="text"
                                value={photoCaption}
                                onChange={(e) => setPhotoCaption(e.target.value)}
                                placeholder="Caption (optional)"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                              />
                              <input
                                type="text"
                                value={photoCredit}
                                onChange={(e) => setPhotoCredit(e.target.value)}
                                placeholder="Credit (optional)"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                              />
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="submit"
                                data-scoop-insert-photo-submit="true"
                                disabled={!photoFile || insertingPhoto}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-1.5 font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45"
                              >
                                {insertingPhoto ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                                <span>{insertingPhoto ? "Uploading..." : "Insert Photo Box"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setPhotoPanelOpen(false)}
                                className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
                              >
                                Close
                              </button>
                            </div>
                          </form>
                        )}

                        {photoTab === "ai" && (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={photoAiPrompt}
                              onChange={(e) => setPhotoAiPrompt(e.target.value)}
                              placeholder="Describe editorial photo / illustration scene..."
                              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={photoKicker}
                                onChange={(e) => setPhotoKicker(e.target.value)}
                                placeholder="Kicker (e.g. PHOTO)"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                              />
                              <button
                                type="button"
                                onClick={() => setPhotoColSpan((v) => (v === 2 ? 1 : 2))}
                                className={`rounded-xl border px-2.5 py-1.5 font-semibold ${
                                  photoColSpan === 2
                                    ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                                    : "border-slate-700 bg-slate-950 text-slate-300"
                                }`}
                              >
                                {photoColSpan === 2 ? "Width: Full Width (2-Col)" : "Width: 1-Column"}
                              </button>
                            </div>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                type="text"
                                value={photoCaption}
                                onChange={(e) => setPhotoCaption(e.target.value)}
                                placeholder="Caption (optional)"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                              />
                              <input
                                type="text"
                                value={photoCredit}
                                onChange={(e) => setPhotoCredit(e.target.value)}
                                placeholder="Credit (optional)"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                              />
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={!hasGeminiKey || !(photoAiPrompt.trim() || photoCaption.trim()) || insertingPhoto}
                                onClick={handleInsertPhotoArt}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-purple-500 px-3.5 py-1.5 font-bold text-white hover:bg-purple-400 disabled:opacity-45"
                              >
                                {insertingPhoto ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                                <span>{insertingPhoto ? "Generating..." : "Generate & Insert"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setPhotoPanelOpen(false)}
                                className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
                              >
                                Close
                              </button>
                            </div>
                          </div>
                        )}

                        {photoTab === "from_edition" && (
                          <div className="space-y-2">
                            <p className="text-[11px] text-slate-400">
                              Turn any article image into its own movable Photo Box, or drag photos directly between boxes in the preview.
                            </p>
                            {activeIssue.stories.filter((s) => Boolean(s.image_url)).length === 0 ? (
                              <div className="rounded-xl border border-dashed border-slate-700 p-4 text-center text-[11px] text-slate-400">
                                No stories in this edition currently have a picture attached.
                              </div>
                            ) : (
                              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                {activeIssue.stories
                                  .filter((s) => Boolean(s.image_url))
                                  .map((st) => (
                                    <div
                                      key={st.id}
                                      className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950 p-2"
                                    >
                                      <img
                                        src={st.image_url}
                                        alt={st.headline}
                                        className="h-11 w-14 shrink-0 rounded object-cover"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <div className="truncate font-semibold text-white">{st.headline}</div>
                                        <div className="truncate text-[10px] text-slate-400">
                                          {st.slot.toUpperCase()} · {st.image_caption || "No caption"}
                                        </div>
                                      </div>
                                      <div className="flex shrink-0 flex-col gap-1">
                                        <button
                                          type="button"
                                          disabled={transferringPhoto}
                                          onClick={() => handleDetachPhoto(st.id, false)}
                                          className="rounded-lg bg-sky-500/20 px-2 py-1 text-[10px] font-bold text-sky-200 hover:bg-sky-500/30 disabled:opacity-45"
                                        >
                                          Move to Box
                                        </button>
                                        <button
                                          type="button"
                                          disabled={transferringPhoto}
                                          onClick={() => handleDetachPhoto(st.id, true)}
                                          className="rounded-lg border border-slate-700 px-2 py-1 text-[10px] font-semibold text-slate-300 hover:border-sky-400/50 disabled:opacity-45"
                                        >
                                          Copy to Box
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            )}
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => setPhotoPanelOpen(false)}
                                className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
                              >
                                Close
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                        {sectionPanelOpen && (
                          <form
                            data-scoop-section-panel="true"
                            onSubmit={handleInsertSectionDivider}
                            className="space-y-2.5 rounded-2xl border border-amber-500/35 bg-slate-900 p-4 text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
                                <Layers className="h-3.5 w-3.5" />
                                Insert Editorial Section Divider
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {["FRONT PAGE", "ARTS & CULTURE", "SCIENCE DESK", "OPINION", "SPORTS", "BACK PAGE"].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setSectionTitle(preset)}
                                  className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold text-slate-300 hover:border-amber-400/60 hover:text-amber-200"
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={sectionKicker}
                                onChange={(e) => setSectionKicker(e.target.value)}
                                placeholder="Section Label"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                              />
                              <input
                                type="text"
                                required
                                value={sectionTitle}
                                onChange={(e) => setSectionTitle(e.target.value)}
                                placeholder="Section Title (e.g. ARTS & CULTURE)"
                                className="col-span-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                              />
                            </div>
                            <input
                              type="text"
                              value={sectionSubhead}
                              onChange={(e) => setSectionSubhead(e.target.value)}
                              placeholder="Optional section subtitle..."
                              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200"
                            />
                            <div className="flex gap-2">
                              <button
                                type="submit"
                                disabled={addingSection || !sectionTitle.trim()}
                                className="rounded-xl bg-amber-400 px-3.5 py-1.5 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45"
                              >
                                {addingSection ? "Adding..." : "Insert Divider"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setSectionPanelOpen(false)}
                                className="rounded-xl border border-slate-700 px-3 py-1.5 text-slate-300"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}

                        {!extOpen && !photoPanelOpen && !sectionPanelOpen && (
                          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
                            Choose <strong className="text-slate-200">Pull from Inkwell</strong>,{" "}
                            <strong className="text-emerald-300">Write Story</strong>,{" "}
                            <strong className="text-sky-300">Insert Picture</strong>, or{" "}
                            <strong className="text-amber-300">Section Divider</strong> above.
                          </div>
                        )}

                        {/* Edition Media Tray */}
                        {!IS_STANDALONE && (
                          <div
                            data-scoop-media-tray="true"
                            className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-sky-300 text-[11px]">
                                <Images className="h-3.5 w-3.5" />
                                Edition Media Tray ({activeIssue.media_assets?.length || 0})
                              </span>
                              <input
                                ref={mediaTrayInputRef}
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleUploadMediaTray}
                                className="hidden"
                              />
                              <button
                                type="button"
                                disabled={uploadingMediaTray}
                                onClick={() => mediaTrayInputRef.current?.click()}
                                className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-45"
                              >
                                {uploadingMediaTray ? <Loader2 className="h-3 w-3 animate-spin" /> : <ImagePlus className="h-3 w-3" />}
                                <span>{uploadingMediaTray ? "Uploading..." : "Batch Upload"}</span>
                              </button>
                            </div>
                            {!activeIssue.media_assets || activeIssue.media_assets.length === 0 ? (
                              <div className="rounded-xl border border-dashed border-slate-800 p-3 text-center text-[11px] text-slate-500">
                                Uploaded &amp; AI-generated photos stay saved here so you can reuse or swap them anytime.
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                                {activeIssue.media_assets.map((asset) => (
                                  <div
                                    key={asset.id}
                                    className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-2"
                                  >
                                    <div className="relative">
                                      <img
                                        src={asset.url}
                                        alt={asset.label || "Edition media"}
                                        className="h-20 w-full rounded object-cover"
                                      />
                                      {asset.in_use && (
                                        <span className="absolute top-1 left-1 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                          In Use
                                        </span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteMediaAsset(asset.id)}
                                        title="Permanently remove from Media Tray"
                                        className="absolute top-1 right-1 rounded bg-slate-950/80 p-1 text-slate-300 hover:text-rose-400"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    </div>
                                    <div className="truncate text-[10px] font-semibold text-slate-200">
                                      {asset.label || "Edition Photo"}
                                    </div>
                                    <div className="flex gap-1">
                                      {activeStory && activeStory.slot !== "section" && (
                                        <button
                                          type="button"
                                          disabled={applyingMediaId === asset.id}
                                          onClick={() => handleApplyMediaToStory(asset.id, activeStory.id)}
                                          className="flex-1 rounded bg-sky-500/20 px-1.5 py-1 text-[10px] font-bold text-sky-200 hover:bg-sky-500/30 disabled:opacity-45"
                                        >
                                          Use on Story
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        disabled={applyingMediaId === asset.id}
                                        onClick={() => handleInsertMediaPhotoBox(asset.id, 1)}
                                        className="rounded border border-slate-700 px-1.5 py-1 text-[10px] font-semibold text-slate-300 hover:border-sky-400/50 disabled:opacity-45"
                                      >
                                        + Box
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {deskTab === "stories" && (
                      <>
                        {/* Story Lineup */}
                        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            <span>Issue Lineup ({activeIssue.stories.length})</span>
                            <div className="flex items-center gap-2">
                              <span className="hidden sm:inline text-[10px] font-normal normal-case text-slate-500">
                                Drag or arrows
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setDeskTab("add");
                                  setExtOpen(true);
                                  setPhotoPanelOpen(false);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold normal-case text-emerald-200 hover:bg-emerald-500/25"
                              >
                                <Plus className="h-3 w-3" />
                                Add
                              </button>
                            </div>
                          </div>
                      {activeIssue.stories.map((st, idx) => {
                        const selected = activeStory?.id === st.id;
                        return (
                          <div
                            key={st.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.effectAllowed = "move";
                              e.dataTransfer.setData("text/plain", String(st.id));
                              setLineupDragId(st.id);
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = "move";
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              const srcId = Number(e.dataTransfer.getData("text/plain")) || lineupDragId;
                              setLineupDragId(null);
                              if (srcId && srcId !== st.id) handleDropStoryOnPreview(srcId, st.id, false);
                            }}
                            onDragEnd={() => setLineupDragId(null)}
                            className={`flex cursor-grab items-center gap-2 rounded-xl border p-2 transition active:cursor-grabbing ${
                              selected
                                ? "border-amber-500/60 bg-amber-500/10"
                                : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
                            } ${lineupDragId === st.id ? "opacity-50" : ""}`}
                          >
                            <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                            <button
                              type="button"
                              onClick={() => setSelectedStoryId(st.id)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <div className="truncate text-xs font-bold text-white">{st.headline}</div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                                  <span className="uppercase text-amber-300">{st.slot}</span>
                                  {st.image_url && (
                                    <span className="rounded bg-sky-500/20 px-1 text-sky-200">IMG</span>
                                  )}
                                  {st.byline && <span>· {st.byline}</span>}
                                  {st.source_kind === "inkwell" && (
                                    <span className="rounded bg-purple-500/20 px-1 text-purple-200">Inkwell</span>
                                  )}
                                </div>
                            </button>
                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveStory(st.id, -1)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === activeIssue.stories.length - 1}
                                onClick={() => handleMoveStory(st.id, 1)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteStory(st.id)}
                                className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Selected Story Editor */}
                    {storyDraft && (
                      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold uppercase tracking-wider text-amber-300">
                              Story Editor
                            </span>
                            <span
                              data-scoop-save-state="true"
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                                savingStory
                                  ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                                  : storyDirty
                                  ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                                  : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                              }`}
                            >
                              {savingStory
                                ? "Saving..."
                                : storyDirty
                                ? "Auto-saving..."
                                : lastSavedMode === "auto"
                                ? "Auto-saved"
                                : "Saved"}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={savingStory || !storyDirty}
                            onClick={() => handleSaveStory(false)}
                            className="rounded-xl bg-amber-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-45"
                          >
                            {savingStory ? "Saving..." : storyDirty ? "Save Now" : "Saved"}
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={storyDraft.kicker}
                            onChange={(e) => setStoryDraft({ ...storyDraft, kicker: e.target.value })}
                            placeholder="Kicker"
                            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                          />
                          <select
                            value={storyDraft.slot}
                            onChange={(e) => setStoryDraft({ ...storyDraft, slot: e.target.value as any })}
                            className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1.5 text-white"
                          >
                            <option value="lead">Lead</option>
                            <option value="feature">Feature</option>
                            <option value="column">Column</option>
                            <option value="brief">Brief</option>
                            <option value="photo">Photo Box</option>
                            <option value="section">Section Divider</option>
                          </select>
                          <input
                            type="text"
                            value={storyDraft.dateline}
                            onChange={(e) => setStoryDraft({ ...storyDraft, dateline: e.target.value })}
                            placeholder="Dateline"
                            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                          />
                        </div>

                        <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] text-slate-300">
                          <input
                            type="checkbox"
                            data-scoop-page-break-toggle="true"
                            checked={Boolean(storyDraft.page_break_before)}
                            onChange={(e) => setStoryDraft({ ...storyDraft, page_break_before: e.target.checked })}
                            className="rounded border-slate-600 bg-slate-950 text-amber-400"
                          />
                          <span>Start this story on a new printed page</span>
                        </label>

                        <input
                          type="text"
                          value={storyDraft.headline}
                          onChange={(e) => setStoryDraft({ ...storyDraft, headline: e.target.value })}
                          placeholder={
                            storyDraft.slot === "section"
                              ? "Section Title (e.g. ARTS & CULTURE)"
                              : storyDraft.slot === "photo"
                              ? "Optional photo title"
                              : "Headline"
                          }
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 font-semibold text-white"
                        />
                        {storyDraft.slot === "section" && (
                          <input
                            type="text"
                            value={storyDraft.subhead}
                            onChange={(e) => setStoryDraft({ ...storyDraft, subhead: e.target.value })}
                            placeholder="Optional section subtitle..."
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200"
                          />
                        )}
                        {storyDraft.slot !== "photo" && storyDraft.slot !== "section" && (
                          <>
                            <input
                              type="text"
                              value={storyDraft.subhead}
                              onChange={(e) => setStoryDraft({ ...storyDraft, subhead: e.target.value })}
                              placeholder="Subhead / Dek"
                              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200"
                            />
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                type="text"
                                value={storyDraft.byline}
                                onChange={(e) => setStoryDraft({ ...storyDraft, byline: e.target.value })}
                                placeholder="Author Byline"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                              />
                              <input
                                type="text"
                                value={storyDraft.pull_quote}
                                onChange={(e) => setStoryDraft({ ...storyDraft, pull_quote: e.target.value })}
                                placeholder="Pull quote"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-200"
                              />
                            </div>
                            {/* Mini Rich Formatting Toolbar */}
                            <div
                              data-scoop-format-toolbar="true"
                              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/90 px-2 py-1"
                            >
                              {(
                                [
                                  ["bold", "Bold", Bold],
                                  ["italic", "Italic", Italic],
                                  ["heading", "H2", Heading2],
                                  ["bullets", "List", List],
                                  ["quote", "Quote", Quote],
                                  ["rule", "Rule", Minus],
                                ] as const
                              ).map(([fmtId, label, Icon]) => (
                                <button
                                  key={fmtId}
                                  type="button"
                                  data-scoop-format-btn={fmtId}
                                  onClick={() => handleFormatBody(fmtId)}
                                  title={`Insert ${label}`}
                                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
                                >
                                  <Icon className="h-3 w-3 text-amber-300" />
                                  <span>{label}</span>
                                </button>
                              ))}
                            </div>
                            <textarea
                              ref={bodyTextareaRef}
                              rows={6}
                              value={storyDraft.body}
                              onChange={(e) => setStoryDraft({ ...storyDraft, body: e.target.value })}
                              className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
                            />
                          </>
                        )}

                        {/* Artwork & Photo Controls */}
                        {!IS_STANDALONE && storyDraft.slot !== "section" && (
                          <div className="space-y-2 border-t border-slate-800 pt-3">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Photos &amp; Editorial Artwork
                            </div>
                            <input
                              ref={imgInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleUploadStoryImage}
                              className="hidden"
                            />
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={uploadingImg}
                                onClick={() => imgInputRef.current?.click()}
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 font-semibold text-slate-200 hover:border-cyan-500/50"
                              >
                                <ImagePlus className="h-3.5 w-3.5 text-cyan-400" />
                                <span>{uploadingImg ? "Uploading..." : "Upload Photo"}</span>
                              </button>
                              <button
                                type="button"
                                disabled={generatingArt || !hasGeminiKey}
                                onClick={handleGenerateArt}
                                title={
                                  hasGeminiKey
                                    ? "Generate editorial illustration matching this format using Gemini Nano Banana 2.1"
                                    : "Add a Gemini API key in AI Settings to generate artwork"
                                }
                                className="inline-flex items-center gap-1 rounded-xl border border-purple-500/45 bg-purple-500/15 px-3 py-1.5 font-semibold text-purple-200 hover:bg-purple-500/25 disabled:opacity-45"
                              >
                                {generatingArt ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                                <span>Gemini Art</span>
                              </button>
                              {storyDraft.image_url && (
                                <button
                                  type="button"
                                  onClick={handleRemoveImage}
                                  className="inline-flex items-center gap-1 rounded-xl border border-rose-500/35 px-2.5 py-1.5 text-rose-300 hover:bg-rose-500/15"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  Remove Image
                                </button>
                              )}
                            </div>
                            <input
                              type="text"
                              value={artPrompt}
                              onChange={(e) => setArtPrompt(e.target.value)}
                              placeholder="Optional custom Gemini illustration scene prompt..."
                              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200"
                            />
                            {storyDraft.image_url && (
                              <div className="space-y-2 pt-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] font-semibold text-slate-400">Image Placement</span>
                                  <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                                    {(
                                      [
                                        ["banner", "Banner"],
                                        ["float_left", "Float Left"],
                                        ["float_right", "Float Right"],
                                        ["bottom", "Bottom"],
                                      ] as const
                                    ).map(([layoutId, label]) => (
                                      <button
                                        key={layoutId}
                                        type="button"
                                        data-scoop-img-layout={layoutId}
                                        onClick={() => setStoryDraft({ ...storyDraft, image_layout: layoutId })}
                                        className={`rounded-lg px-2 py-1 font-semibold transition ${
                                          (storyDraft.image_layout || "banner") === layoutId
                                            ? "bg-cyan-500/25 text-cyan-100"
                                            : "text-slate-400 hover:text-white"
                                        }`}
                                      >
                                        {label}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                {/* Photo Framing & Focal Point */}
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] font-semibold text-slate-400">Framing &amp; Crop</span>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                                      {(
                                        [
                                          ["cover", "Fill"],
                                          ["contain", "Fit"],
                                        ] as const
                                      ).map(([fitId, label]) => (
                                        <button
                                          key={fitId}
                                          type="button"
                                          data-scoop-fit-btn={fitId}
                                          onClick={() => setStoryDraft({ ...storyDraft, image_fit: fitId })}
                                          className={`rounded-lg px-2 py-0.5 font-semibold transition ${
                                            (storyDraft.image_fit || "cover") === fitId
                                              ? "bg-sky-500/25 text-sky-100"
                                              : "text-slate-400 hover:text-white"
                                          }`}
                                        >
                                          {label}
                                        </button>
                                      ))}
                                    </div>
                                    <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                                      {(
                                        [
                                          ["top", "Top"],
                                          ["center", "Center"],
                                          ["bottom", "Bottom"],
                                        ] as const
                                      ).map(([posId, label]) => (
                                        <button
                                          key={posId}
                                          type="button"
                                          data-scoop-pos-btn={posId}
                                          disabled={(storyDraft.image_fit || "cover") === "contain"}
                                          onClick={() => setStoryDraft({ ...storyDraft, image_position: posId })}
                                          className={`rounded-lg px-2 py-0.5 font-semibold transition disabled:opacity-35 ${
                                            (storyDraft.image_position || "center") === posId
                                              ? "bg-amber-500/25 text-amber-100"
                                              : "text-slate-400 hover:text-white"
                                          }`}
                                        >
                                          {label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                {/* Photo Height Control */}
                                <div
                                  data-scoop-img-height-row="true"
                                  className="flex flex-wrap items-center justify-between gap-2"
                                >
                                  <span className="text-[11px] font-semibold text-slate-400">Photo Height</span>
                                  <div className="flex flex-1 items-center justify-end gap-2">
                                    <input
                                      type="range"
                                      data-scoop-img-height="true"
                                      min={120}
                                      max={520}
                                      step={10}
                                      aria-label="Photo height in pixels"
                                      value={
                                        storyDraft.image_height && storyDraft.image_height >= 120
                                          ? storyDraft.image_height
                                          : 260
                                      }
                                      onChange={(e) =>
                                        setStoryDraft({ ...storyDraft, image_height: Number(e.target.value) })
                                      }
                                      className="w-32 accent-sky-400"
                                    />
                                    <span className="w-12 text-right font-mono text-[11px] text-slate-300">
                                      {storyDraft.image_height && storyDraft.image_height >= 120
                                        ? `${storyDraft.image_height}px`
                                        : "Auto"}
                                    </span>
                                    {storyDraft.image_height && storyDraft.image_height >= 120 ? (
                                      <button
                                        type="button"
                                        data-scoop-img-height-reset="true"
                                        onClick={() => setStoryDraft({ ...storyDraft, image_height: 0 })}
                                        className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold text-slate-300 hover:border-sky-400/50"
                                      >
                                        Auto
                                      </button>
                                    ) : null}
                                  </div>
                                </div>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  <input
                                    type="text"
                                    value={storyDraft.image_caption}
                                    onChange={(e) => setStoryDraft({ ...storyDraft, image_caption: e.target.value })}
                                    placeholder="Image caption..."
                                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200"
                                  />
                                  <input
                                    type="text"
                                    value={storyDraft.image_credit || ""}
                                    onChange={(e) => setStoryDraft({ ...storyDraft, image_credit: e.target.value })}
                                    placeholder="Photo / illustration credit..."
                                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200"
                                  />
                                </div>
                                {activeStory &&
                                  activeIssue.stories.some((s) => s.id !== activeStory.id) && (
                                    <div
                                      data-scoop-photo-transfer="true"
                                      className="mt-2 space-y-2 rounded-xl border border-sky-500/30 bg-sky-500/5 p-2.5"
                                    >
                                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-sky-300">
                                        <span className="inline-flex items-center gap-1">
                                          <ArrowRightLeft className="h-3.5 w-3.5" />
                                          Move / Reuse Photo
                                        </span>
                                        <span className="text-[10px] font-normal text-slate-400">
                                          Or drag photo on preview
                                        </span>
                                      </div>
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <select
                                          data-scoop-photo-target="true"
                                          value={photoTargetStoryId}
                                          onChange={(e) => setPhotoTargetStoryId(e.target.value ? Number(e.target.value) : "")}
                                          className="min-w-[140px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-white"
                                        >
                                          {activeIssue.stories
                                            .filter((s) => s.id !== activeStory.id)
                                            .map((s) => (
                                              <option key={s.id} value={s.id}>
                                                {s.headline.slice(0, 42)} ({s.image_url ? "has photo" : "empty"})
                                              </option>
                                            ))}
                                        </select>
                                        {(() => {
                                          const tgt = activeIssue.stories.find(
                                            (s) => s.id === Number(photoTargetStoryId)
                                          );
                                          const tgtHasImg = Boolean(tgt?.image_url);
                                          return (
                                            <>
                                              <button
                                                type="button"
                                                data-scoop-photo-move="true"
                                                disabled={!tgt || transferringPhoto}
                                                onClick={() =>
                                                  tgt && handleTransferPhoto(activeStory.id, tgt.id, tgtHasImg ? "swap" : "move")
                                                }
                                                className="rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45"
                                              >
                                                {tgtHasImg ? "Swap" : "Move"}
                                              </button>
                                              <button
                                                type="button"
                                                data-scoop-photo-copy="true"
                                                disabled={!tgt || transferringPhoto}
                                                onClick={() => tgt && handleTransferPhoto(activeStory.id, tgt.id, "copy")}
                                                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400/50 disabled:opacity-45"
                                              >
                                                Copy
                                              </button>
                                            </>
                                          );
                                        })()}
                                        {activeStory.slot !== "photo" && (
                                          <button
                                            type="button"
                                            data-scoop-photo-detach="true"
                                            disabled={transferringPhoto}
                                            onClick={() => handleDetachPhoto(activeStory.id, false)}
                                            className="rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-45"
                                          >
                                            Detach as Photo Box
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  )}
                              </div>
                            )}
                            {!storyDraft.image_url &&
                              activeStory &&
                              activeIssue.stories.some((s) => s.id !== activeStory.id && Boolean(s.image_url)) && (
                                <div
                                  data-scoop-photo-pull="true"
                                  className="mt-2 space-y-2 rounded-xl border border-sky-500/30 bg-sky-500/5 p-2.5"
                                >
                                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300">
                                    <ArrowRightLeft className="h-3.5 w-3.5" />
                                    Pull Photo from Another Story
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <select
                                      data-scoop-photo-source="true"
                                      value={photoSourceStoryId}
                                      onChange={(e) => setPhotoSourceStoryId(e.target.value ? Number(e.target.value) : "")}
                                      className="min-w-[140px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-white"
                                    >
                                      {activeIssue.stories
                                        .filter((s) => s.id !== activeStory.id && Boolean(s.image_url))
                                        .map((s) => (
                                          <option key={s.id} value={s.id}>
                                            {s.headline.slice(0, 48)}
                                          </option>
                                        ))}
                                    </select>
                                    <button
                                      type="button"
                                      data-scoop-photo-pull-move="true"
                                      disabled={!photoSourceStoryId || transferringPhoto}
                                      onClick={() =>
                                        photoSourceStoryId &&
                                        handleTransferPhoto(Number(photoSourceStoryId), activeStory.id, "move")
                                      }
                                      className="rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45"
                                    >
                                      Move Here
                                    </button>
                                    <button
                                      type="button"
                                      data-scoop-photo-pull-copy="true"
                                      disabled={!photoSourceStoryId || transferringPhoto}
                                      onClick={() =>
                                        photoSourceStoryId &&
                                        handleTransferPhoto(Number(photoSourceStoryId), activeStory.id, "copy")
                                      }
                                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-400/50 disabled:opacity-45"
                                    >
                                      Copy Here
                                    </button>
                                  </div>
                                </div>
                              )}
                            {(activeIssue.media_assets?.length || 0) > 0 && activeStory && (
                              <div
                                data-scoop-story-media-tray="true"
                                className="mt-2 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/75 p-2"
                              >
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  <span className="inline-flex items-center gap-1">
                                    <Images className="h-3 w-3 text-sky-400" />
                                    Edition Media Tray (click to apply)
                                  </span>
                                  <span>{activeIssue.media_assets?.length || 0} saved</span>
                                </div>
                                <div className="flex gap-2 overflow-x-auto pb-1">
                                  {(activeIssue.media_assets || []).map((asset) => (
                                    <button
                                      key={asset.id}
                                      type="button"
                                      disabled={applyingMediaId === asset.id}
                                      onClick={() => handleApplyMediaToStory(asset.id, activeStory.id)}
                                      title={`Apply "${asset.label || "photo"}" to this story`}
                                      className="group/thumb relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-700 hover:border-sky-400"
                                    >
                                      <img
                                        src={asset.url}
                                        alt={asset.label || "Tray photo"}
                                        className="h-full w-full object-cover"
                                      />
                                      {asset.in_use && (
                                        <span className="absolute bottom-0.5 right-0.5 rounded bg-emerald-600/90 px-1 text-[8px] font-bold text-white">
                                          Used
                                        </span>
                                      )}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* AI Managing Editor */}
                        {!IS_STANDALONE && storyDraft.slot !== "photo" && storyDraft.slot !== "section" && (
                          <div className="space-y-2.5 border-t border-slate-800 pt-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                                AI Managing Editor
                              </div>
                              {(storyUndoMap[storyDraft.id]?.length || 0) > 0 && (
                                <button
                                  type="button"
                                  data-scoop-undo-ai="true"
                                  disabled={undoingStory}
                                  onClick={handleUndoStoryAi}
                                  className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/15"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  <span>
                                    Undo {storyUndoMap[storyDraft.id][storyUndoMap[storyDraft.id].length - 1].label} (
                                    {storyUndoMap[storyDraft.id].length})
                                  </span>
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 gap-2">
                              <button
                                type="button"
                                data-scoop-ai-polish="headline_pack"
                                disabled={polishingMode !== null}
                                onClick={() => handleAiPolish("headline_pack")}
                                className="flex flex-col items-start rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-left transition hover:bg-amber-500/20 disabled:opacity-50"
                              >
                                <div className="flex items-center gap-1.5 font-semibold text-amber-200">
                                  {polishingMode === "headline_pack" ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Sparkles className="h-3.5 w-3.5" />
                                  )}
                                  <span>Polish Headline &amp; Pull Quote</span>
                                </div>
                                <span className="mt-0.5 text-[11px] font-normal text-slate-300">
                                  Rewrites kicker, headline, subhead &amp; pull quote for print impact. Leaves the author&apos;s essay body untouched.
                                </span>
                              </button>

                              <button
                                type="button"
                                data-scoop-ai-polish="copy_edit"
                                disabled={polishingMode !== null}
                                onClick={() => handleAiPolish("copy_edit")}
                                className="flex flex-col items-start rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-left transition hover:bg-cyan-500/20 disabled:opacity-50"
                              >
                                <div className="flex items-center gap-1.5 font-semibold text-cyan-200">
                                  {polishingMode === "copy_edit" ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <FileText className="h-3.5 w-3.5" />
                                  )}
                                  <span>Copy-Edit Prose</span>
                                </div>
                                <span className="mt-0.5 text-[11px] font-normal text-slate-300">
                                  Tightens grammar, pacing &amp; sentence clarity while preserving the author&apos;s voice, plus refreshes headline &amp; pull quote.
                                </span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                      </>
                    )}
                  </div>
                )}

                {/* Right: Live Publication Canvas */}
                <div className={`space-y-3 ${focusPreview ? "lg:col-span-12" : "lg:col-span-7"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Live Edition Preview
                      </span>
                      <span className="ml-2 hidden sm:inline text-[11px] text-slate-500">
                        Drag stories directly on the page to reorder, or drop onto Lead to promote
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-scoop-sheet-mode="true"
                        onClick={() => setSheetMode((v) => !v)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                          sheetMode
                            ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                            : "border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-400/50"
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 text-sky-400" />
                        <span>{sheetMode ? "Sheet View: ON" : "Letter Sheet View"}</span>
                      </button>
                      {sheetMode && (
                        <button
                          type="button"
                          data-scoop-ink-saver="true"
                          onClick={() => setInkSaverPreview((v) => !v)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition ${
                            inkSaverPreview
                              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                              : "border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-400/50"
                          }`}
                        >
                          <Printer className="h-3.5 w-3.5 text-emerald-400" />
                          <span>{inkSaverPreview ? "White Paper: ON" : "White Paper Ink-Saver"}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setFocusPreview((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-amber-400/50"
                      >
                        {focusPreview ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                        <span>{focusPreview ? "Show Desk" : "Full-Width Proof"}</span>
                      </button>
                    </div>
                  </div>
                  {previewIssue && (
                    <IssuePreviewCanvas
                      issue={previewIssue}
                      selectedStoryId={activeStory?.id}
                      sheetMode={sheetMode}
                      inkSaverPreview={sheetMode && inkSaverPreview}
                      onSelectStory={(sid) => {
                        setSelectedStoryId(sid);
                        setDeskTab("stories");
                      }}
                      onDropStory={handleDropStoryOnPreview}
                      onMoveStory={handleMoveStory}
                      onPromoteToLead={handlePromoteToLead}
                      onResizeStory={handleResizeStory}
                      onTransferPhoto={handleTransferPhoto}
                    />
                  )}
                </div>
              </div>
            ) : null}
          </>
        )}

        {/* ── TAB 2: INKWELL ESSAY POOL ── */}
        {activeTab === "inkwell" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div>
                <h2 className="text-sm font-bold text-white">Inkwell Essay Pool</h2>
                <p className="text-xs text-slate-400">
                  Pull graded student essays directly into <strong>{activeIssue?.masthead || "Scoop"}</strong> with full bylines (editable anytime).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-200">
                  <input
                    type="checkbox"
                    checked={inkCleanHeaders}
                    onChange={(e) => setInkCleanHeaders(e.target.checked)}
                    className="rounded border-slate-600 bg-slate-900 text-amber-400"
                  />
                  <span>Auto-clean classroom headers</span>
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={inkQuery}
                    onChange={(e) => setInkQuery(e.target.value)}
                    placeholder="Search essays or authors..."
                    className="rounded-xl border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white"
                  />
                </div>
                <select
                  value={inkAssignFilter}
                  onChange={(e) => setInkAssignFilter(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                >
                  <option value="all">All Assignments</option>
                  {inkAssignments.map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {inkSubs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 p-10 text-center text-xs text-slate-400">
                No Inkwell essays match your filter yet. Submit or sample-grade an essay in Inkwell to pull it here!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {inkSubs.map((sub) => {
                  const alreadyIn = existingInkwellIds.has(sub.id);
                  return (
                    <div
                      key={sub.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                          <span className="font-bold uppercase tracking-wider text-purple-300">
                            {sub.assignment_name || sub.grade_level}
                          </span>
                          <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-slate-300">
                            {sub.letter_grade} · {sub.overall_score} · {sub.word_count}w
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-white">{sub.title}</h3>
                        <div className="text-xs text-amber-300 font-semibold">By {sub.student_name}</div>
                        <p className="text-xs leading-relaxed text-slate-400 line-clamp-3">{sub.excerpt}</p>
                      </div>
                      <button
                        type="button"
                        disabled={!activeIssue || importingInk}
                        onClick={() => handleImportInkwell([sub.id])}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                          alreadyIn
                            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                            : "bg-amber-400 text-slate-950 hover:bg-amber-300"
                        }`}
                      >
                        {alreadyIn ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        <span>{alreadyIn ? "In Issue (Pull Again)" : "Add to Current Issue"}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── TAB 3: EDITORIAL COACH ── */}
        {activeTab === "coach" && (
          <SocraticTutorPanel
            factoryId="scoop"
            contextKey={activeIssue ? `issue-${activeIssue.id}` : "general"}
            topic={activeIssue ? `${activeIssue.masthead} (${activeIssue.format_style})` : "Editorial Publishing"}
            contextText={
              activeIssue
                ? `Masthead: ${activeIssue.masthead}\nStories: ${activeIssue.stories.map((s) => s.headline).join("; ")}`
                : "Newspaper, magazine, and newsletter editing."
            }
          />
        )}
      </main>

      {/* Quick Inkwell Picker Modal */}
      {inkModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setInkModalOpen(false);
          }}
        >
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-700 bg-[#0c1220] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white">Pull Essays from Inkwell</h3>
              </div>
              <button
                type="button"
                onClick={() => setInkModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {inkSubs.map((sub) => {
                const checked = inkChecked.includes(sub.id);
                return (
                  <label
                    key={sub.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs transition ${
                      checked
                        ? "border-purple-500/60 bg-purple-500/15"
                        : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setInkChecked((prev) =>
                          prev.includes(sub.id) ? prev.filter((x) => x !== sub.id) : [...prev, sub.id]
                        )
                      }
                      className="mt-1 rounded border-slate-600 bg-slate-950 text-purple-500"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-white">{sub.title}</span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {sub.letter_grade} · {sub.word_count}w
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-amber-300">By {sub.student_name}</div>
                      <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{sub.excerpt}</p>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 px-5 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-400">{inkChecked.length} selected</span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-300">
                  <input
                    type="checkbox"
                    checked={inkCleanHeaders}
                    onChange={(e) => setInkCleanHeaders(e.target.checked)}
                    className="rounded border-slate-600 bg-slate-900 text-purple-400"
                  />
                  <span>Auto-clean headers &amp; N/A bylines</span>
                </label>
              </div>
              <button
                type="button"
                disabled={inkChecked.length === 0 || importingInk}
                onClick={() => handleImportInkwell(inkChecked)}
                className="rounded-xl bg-purple-500 px-4 py-2 text-xs font-bold text-white hover:bg-purple-400 disabled:opacity-45"
              >
                {importingInk ? "Importing..." : `Import ${inkChecked.length || ""} Selected`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
