import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutGrid,
  Loader2,
  Maximize2,
  MessageSquare,
  Minimize2,
  Newspaper,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { folderTabClass } from "../../core/components/StudioTabs";
import { useFactoryTab } from "../../core/navigation";
import { useVideoStudio } from "../../core/VideoStudioContext";
import type {
  FactoryInfo,
  ScoopCoverTeaser,
  ScoopInkwellAssignment,
  ScoopInkwellCandidate,
  ScoopIssue,
  ScoopLayoutSnapshotItem,
  ScoopSection,
  ScoopSidebarWidget,
  ScoopStory,
} from "../../core/types";
import { SCOOP_FOCUS_STORAGE_KEY } from "../inkwell/components/SendToScoopButton";
import { IssuePreviewCanvas } from "./components/IssuePreviewCanvas";
import { ScoopAddContentTab } from "./components/ScoopAddContentTab";
import { ScoopControlStrip } from "./components/ScoopControlStrip";
import { ScoopFlatplanView } from "./components/ScoopFlatplanView";
import { ScoopInkwellPoolView } from "./components/ScoopInkwellPicker";
import { ScoopMastheadTab, type MastheadDraftState } from "./components/ScoopMastheadTab";
import { ScoopStoryEditorPanel, type StoryUndoEntry } from "./components/ScoopStoryEditorPanel";
import { computeFlatplan } from "./flatplan";
import { computeScoopPreflight, type PreflightFixAction } from "./preflight";
import { applyMarkdownFormat, type RichFormatKind } from "./utils/richText";

type ScoopTab = "newsroom" | "inkwell" | "coach";
const VALID_TABS: ScoopTab[] = ["newsroom", "inkwell", "coach"];
const TAB_LABELS: Record<ScoopTab, string> = {
  newsroom: "Newsroom & Layout",
  inkwell: "Inkwell Essay Pool",
  coach: "Editorial Coach",
};

function consumeScoopFocusTarget(): { issueId?: number; storyId?: number | null } | null {
  try {
    const raw = window.sessionStorage.getItem(SCOOP_FOCUS_STORAGE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(SCOOP_FOCUS_STORAGE_KEY);
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.issueId === "number") {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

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
  const [mobilePane, setMobilePane] = useState<"desk" | "proof">("desk");
  const [sheetMode, setSheetMode] = useState(false);
  const [inkSaverPreview, setInkSaverPreview] = useState(false);
  const [previewViewMode, setPreviewViewMode] = useState<"proof" | "flatplan">("proof");
  const [activeSectionScope, setActiveSectionScope] = useState<"all" | "unassigned" | number>("all");
  const [dropTargetScopeKey, setDropTargetScopeKey] = useState<string | null>(null);
  const [deskTab, setDeskTab] = useState<"stories" | "add" | "masthead">("stories");

  // New Issue inline modal
  const [newIssueOpen, setNewIssueOpen] = useState(false);
  const [newMasthead, setNewMasthead] = useState("");
  const [newTagline, setNewTagline] = useState("Student Essays, Ideas & Dispatches");
  const [newIssueLabel, setNewIssueLabel] = useState("Vol. 1 · Edition");
  const [creatingIssue, setCreatingIssue] = useState(false);

  // Masthead & Sidebar Widgets local drafts
  const [mastheadDraft, setMastheadDraft] = useState<MastheadDraftState>({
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
  const [uploadingCover, setUploadingCover] = useState(false);
  const [generatingLogo, setGeneratingLogo] = useState(false);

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
  const [inkChecked, setInkChecked] = useState<number[]>([]);
  const [importingInk, setImportingInk] = useState(false);

  // Add External Story / Photo Box / Section Divider state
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

  // Story Editor local draft & media controls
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
  const [sectionDividerTargetId, setSectionDividerTargetId] = useState<number | "">("");
  const [addingSection, setAddingSection] = useState(false);
  const [bulkPanelOpen, setBulkPanelOpen] = useState(false);
  const [bulkFiles, setBulkFiles] = useState<File[]>([]);
  const [bulkSplitMode, setBulkSplitMode] = useState<"auto" | "single" | "h1" | "h2">("auto");
  const [bulkCreateSections, setBulkCreateSections] = useState(false);
  const [bulkTargetSectionId, setBulkTargetSectionId] = useState<number | "">("");
  const [bulkByline, setBulkByline] = useState("Staff Writer");
  const [importingBulkDocs, setImportingBulkDocs] = useState(false);
  const [uploadingMediaTray, setUploadingMediaTray] = useState(false);
  const [applyingMediaId, setApplyingMediaId] = useState<number | null>(null);
  const [polishingMode, setPolishingMode] = useState<"headline_pack" | "copy_edit" | null>(null);
  const [mdCopied, setMdCopied] = useState(false);

  // Per-story, Editor's Letter & Auto-Layout undo stacks
  const [storyUndoMap, setStoryUndoMap] = useState<Record<number, StoryUndoEntry[]>>({});
  const [letterUndoMap, setLetterUndoMap] = useState<Record<number, string[]>>({});
  const [layoutUndoMap, setLayoutUndoMap] = useState<Record<number, ScoopLayoutSnapshotItem[][]>>({});
  const [undoingStory, setUndoingStory] = useState(false);
  const [undoingLetter, setUndoingLetter] = useState(false);
  const [autoLayoutRunning, setAutoLayoutRunning] = useState(false);
  const [restoringLayout, setRestoringLayout] = useState(false);

  const [deskWidthPct, setDeskWidthPct] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem("cogworks_scoop_desk_width_pct"));
      if (Number.isFinite(saved) && saved >= 26 && saved <= 62) return saved;
    } catch {
      // ignore storage errors
    }
    return 41;
  });
  const [resizingPanes, setResizingPanes] = useState(false);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const storyDraftRef = useRef<ScoopStory | null>(null);
  const storyDirtyRef = useRef(false);
  const prevSyncedStoryIdRef = useRef<number | null>(null);
  const prevSyncedStoryUpdatedRef = useRef<string | null>(null);
  const lastSelfSavedStoryIdRef = useRef<number | null>(null);
  const mastheadDraftRef = useRef(mastheadDraft);
  const mastheadDirtyRef = useRef(false);
  const prevSyncedIssueIdRef = useRef<number | null>(null);
  const lastSelfSavedIssueIdRef = useRef<number | null>(null);
  const hydratingStoryIdRef = useRef<number | null>(null);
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

  const replaceIssueInList = useCallback((updated: ScoopIssue) => {
    setIssues((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  }, []);

  const replaceStoryInIssue = useCallback((updatedStory: ScoopStory) => {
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
  }, []);

  const refreshActiveIssue = useCallback(
    async (
      issueId: number,
      scope: "all" | "unassigned" | number = "all",
      storyCountHint?: number
    ) => {
      try {
        const useLazy = (storyCountHint ?? 0) > 25;
        const fresh = await cogworksApi.getScoopIssue(
          issueId,
          useLazy
            ? {
                summaryBodies: true,
                hydrateSectionId: scope === "all" ? null : scope,
              }
            : undefined
        );
        replaceIssueInList(fresh);
        return fresh;
      } catch {
        return null;
      }
    },
    [replaceIssueInList]
  );

  const loadIssues = useCallback(async (preferIssueId?: number) => {
    setLoading(true);
    const focusTarget = consumeScoopFocusTarget();
    try {
      const res = await cogworksApi.listScoopIssues(true);
      const loaded = res.issues || [];
      setIssues(loaded);
      setHasGeminiKey(Boolean(res.capabilities?.has_gemini_key));
      setInkwellCount(res.inkwell_count || 0);
      const targetIssueId = focusTarget?.issueId ?? preferIssueId;
      const chosenIssue =
        (targetIssueId && loaded.find((i) => i.id === targetIssueId)) || loaded[0] || null;

      setSelectedIssueId((prev) => {
        if (targetIssueId && loaded.some((i) => i.id === targetIssueId)) return targetIssueId;
        if (prev && loaded.some((i) => i.id === prev)) return prev;
        return loaded[0]?.id ?? null;
      });

      if (chosenIssue) {
        const fresh = await cogworksApi.getScoopIssue(
          chosenIssue.id,
          chosenIssue.story_count > 25 ? { summaryBodies: true } : undefined
        );
        setIssues((prev) => prev.map((i) => (i.id === fresh.id ? fresh : i)));
        if (focusTarget?.issueId && fresh.id === focusTarget.issueId) {
          if (focusTarget.storyId && fresh.stories.some((s) => s.id === focusTarget.storyId)) {
            setSelectedStoryId(focusTarget.storyId);
          }
          setActiveTab("newsroom");
          setDeskTab("stories");
          setStatusMsg(`Loaded essay sent from Inkwell into "${fresh.masthead || "Scoop"}".`);
        }
      }
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [setActiveTab]);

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
    if (activeTab === "inkwell") {
      loadInkwellCandidates();
    }
  }, [activeTab, loadInkwellCandidates]);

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
    } else if (
      prevSyncedStoryUpdatedRef.current !== (activeStory.updated_at || null) ||
      (activeStory.body_loaded !== false && storyDraft?.body_loaded === false)
    ) {
      prevSyncedStoryUpdatedRef.current = activeStory.updated_at || null;
      setStoryDraft({ ...activeStory });
    }

    if (!IS_STANDALONE && activeStory.body_loaded === false && hydratingStoryIdRef.current !== activeStory.id) {
      hydratingStoryIdRef.current = activeStory.id;
      void cogworksApi
        .getScoopStory(activeStory.id)
        .then((hydrated) => {
          replaceStoryInIssue(hydrated);
        })
        .catch(() => {
          // ignore transient fetch errors
        })
        .finally(() => {
          if (hydratingStoryIdRef.current === activeStory.id) {
            hydratingStoryIdRef.current = null;
          }
        });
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
      setActiveSectionScope("all");
      setBulkTargetSectionId("");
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
      if (
        !IS_STANDALONE &&
        activeIssue.story_count > 0 &&
        activeIssue.stories.length === 0
      ) {
        void refreshActiveIssue(activeIssue.id, "all", activeIssue.story_count);
      }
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
    if (storyDraft.body_loaded === false) return false;
    return (
      storyDraft.slot !== activeStory.slot ||
      (storyDraft.section_id ?? null) !== (activeStory.section_id ?? null) ||
      (storyDraft.editorial_status || "draft") !== (activeStory.editorial_status || "draft") ||
      (storyDraft.target_pages || 0) !== (activeStory.target_pages || 0) ||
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
      (storyDraft.text_columns || 0) !== (activeStory.text_columns || 0) ||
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

  storyDirtyRef.current = storyDirty;
  mastheadDirtyRef.current = mastheadDirty;

  const previewIssue = useMemo(() => {
    if (!activeIssue) return null;
    const liveStories = (activeIssue.stories || []).map((s) => {
      if (storyDraft && s.id === storyDraft.id) {
        const words =
          storyDraft.slot === "photo" || storyDraft.slot === "section"
            ? 0
            : storyDraft.body_loaded === false
            ? s.word_count || 0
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
      total_words: totalWords || activeIssue.total_words || 0,
    };
  }, [activeIssue, storyDraft, mastheadDraft, widgetsDraft]);

  const flatplanSummary = useMemo(() => computeFlatplan(previewIssue), [previewIssue]);

  const orderedSections = useMemo(
    () => [...(previewIssue?.sections || [])].sort((a, b) => a.position - b.position || a.id - b.id),
    [previewIssue?.sections]
  );

  const activeSectionLabel = useMemo(() => {
    if (activeSectionScope === "all") return undefined;
    if (activeSectionScope === "unassigned") return "Front Matter & Features";
    return orderedSections.find((s) => s.id === activeSectionScope)?.title || "Section";
  }, [activeSectionScope, orderedSections]);

  const scopedPreviewIssue = useMemo(() => {
    if (!previewIssue || activeSectionScope === "all") return previewIssue;
    const validSecIds = new Set((previewIssue.sections || []).map((s) => s.id));
    const filtered = (previewIssue.stories || []).filter((st) => {
      const sid = st.section_id !== undefined && st.section_id !== null && validSecIds.has(st.section_id) ? st.section_id : null;
      return activeSectionScope === "unassigned" ? sid === null : sid === activeSectionScope;
    });
    return {
      ...previewIssue,
      stories: filtered,
    };
  }, [previewIssue, activeSectionScope]);

  const preflightCheck = useMemo(() => computeScoopPreflight(previewIssue), [previewIssue]);

  const handleSelectSectionScope = useCallback(
    (scope: "all" | "unassigned" | number) => {
      setActiveSectionScope(scope);
      if (activeIssue && !IS_STANDALONE && activeIssue.story_count > 25 && scope !== "all") {
        const needsHydration = activeIssue.stories.some((st) => {
          const matches = scope === "unassigned" ? !st.section_id : st.section_id === scope;
          return matches && st.body_loaded === false;
        });
        if (needsHydration) {
          void refreshActiveIssue(activeIssue.id, scope, activeIssue.story_count);
        }
      }
    },
    [activeIssue, refreshActiveIssue]
  );

  const handlePreflightFix = (action?: PreflightFixAction) => {
    if (!action) return;
    if (action.type === "select_story") {
      const target = activeIssue?.stories.find((s) => s.id === action.storyId);
      if (target && activeSectionScope !== "all") {
        setActiveSectionScope(target.section_id ?? "unassigned");
      }
      setPreviewViewMode("proof");
      selectStoryWithFlush(action.storyId);
      setDeskTab("stories");
    } else if (action.type === "open_masthead") {
      flushPendingEdits();
      setDeskTab("masthead");
    } else if (action.type === "open_flatplan") {
      flushPendingEdits();
      setPreviewViewMode("flatplan");
    }
    setPreflightOpen(false);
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
  }, [activeIssue?.id, replaceIssueInList]);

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
      setInkChecked([]);
      setActiveTab("newsroom");
      setDeskTab("stories");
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
        section_id: typeof activeSectionScope === "number" ? activeSectionScope : undefined,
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

  const handleImportBulkDocs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIssue || bulkFiles.length === 0) return;
    setImportingBulkDocs(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await cogworksApi.importScoopBulkDocuments(activeIssue.id, bulkFiles, {
        splitMode: bulkSplitMode,
        createSectionsFromFiles: bulkCreateSections,
        sectionId: bulkTargetSectionId === "" ? null : bulkTargetSectionId,
        byline: bulkByline.trim() || "Staff Writer",
        cleanHeaders: inkCleanHeaders,
      });
      replaceIssueInList(res.issue);
      const lastStory = res.issue.stories[res.issue.stories.length - 1];
      if (lastStory) setSelectedStoryId(lastStory.id);
      setBulkFiles([]);
      setBulkPanelOpen(false);
      if (res.created_sections > 0 || (res.issue.sections?.length || 0) > 1) {
        setPreviewViewMode("flatplan");
      }
      setDeskTab("stories");
      const skipNote = res.skipped_files.length > 0 ? ` (${res.skipped_files.length} skipped)` : "";
      setStatusMsg(
        `Assembled ${res.imported_stories} stories across ${res.created_sections} new sections${skipNote}.`
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setImportingBulkDocs(false);
    }
  };

  const handleCreateSection = async (payload: {
    title: string;
    kicker: string;
    target_pages: number;
    start_on_recto: boolean;
  }) => {
    if (!activeIssue) return;
    setErrorMsg("");
    try {
      const res = await cogworksApi.createScoopSection(activeIssue.id, payload);
      replaceIssueInList(res.issue);
      setStatusMsg(`Added section "${res.section.title}".`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleMoveSection = async (sectionId: number, dir: -1 | 1) => {
    if (!activeIssue) return;
    const secs = [...(activeIssue.sections || [])].sort((a, b) => a.position - b.position || a.id - b.id);
    const idx = secs.findIndex((s) => s.id === sectionId);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= secs.length) return;
    [secs[idx], secs[swapIdx]] = [secs[swapIdx], secs[idx]];
    try {
      const updated = await cogworksApi.reorderScoopSections(
        activeIssue.id,
        secs.map((s) => s.id)
      );
      replaceIssueInList(updated);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleDeleteSection = async (sectionId: number) => {
    if (!activeIssue) return;
    try {
      const updated = await cogworksApi.deleteScoopSection(sectionId);
      replaceIssueInList(updated);
      if (activeSectionScope === sectionId) {
        setActiveSectionScope("all");
      }
      setStatusMsg("Removed section (stories moved to Front Matter).");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleToggleSectionRecto = async (sec: ScoopSection) => {
    try {
      const res = await cogworksApi.updateScoopSection(sec.id, {
        start_on_recto: !sec.start_on_recto,
      });
      replaceIssueInList(res.issue);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleMoveStoryToSection = async (storyId: number, targetSectionId: number | null) => {
    if (!activeIssue) return;
    setErrorMsg("");
    try {
      const patch =
        targetSectionId === null
          ? { clear_section: true }
          : { section_id: targetSectionId };
      const updated = await cogworksApi.updateScoopStory(storyId, patch);
      replaceStoryInIssue(updated);
      const secTitle =
        targetSectionId === null
          ? "Front Matter & Features"
          : activeIssue.sections?.find((s) => s.id === targetSectionId)?.title || "Section";
      setStatusMsg(`Moved "${updated.headline}" to ${secTitle}.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleDropStoryInFlatplan = async (
    draggedStoryId: number,
    target: { targetStoryId?: number | null; targetSectionId: number | null; promoteToCover?: boolean }
  ) => {
    if (!activeIssue) return;
    const dragged = activeIssue.stories.find((s) => s.id === draggedStoryId);
    if (!dragged) return;
    flushPendingEdits();
    setErrorMsg("");

    const currentSecId = dragged.section_id ?? null;
    const nextSecId = target.targetSectionId ?? null;

    try {
      if (target.promoteToCover) {
        const ordered = [...activeIssue.stories].sort((a, b) => a.position - b.position || a.id - b.id);
        const isEditorialStory = dragged.slot !== "photo" && dragged.slot !== "section";
        if (isEditorialStory) {
          for (const s of ordered) {
            if (s.slot === "lead" && s.id !== draggedStoryId) {
              await cogworksApi.updateScoopStory(s.id, { slot: "feature" });
            }
          }
          const promotePatch: Parameters<typeof cogworksApi.updateScoopStory>[1] =
            currentSecId !== null ? { slot: "lead", clear_section: true } : { slot: "lead" };
          await cogworksApi.updateScoopStory(draggedStoryId, promotePatch);
        } else if (currentSecId !== null) {
          await cogworksApi.updateScoopStory(draggedStoryId, { clear_section: true });
        }

        const nextIds = [draggedStoryId, ...ordered.filter((s) => s.id !== draggedStoryId).map((s) => s.id)];
        const reorderedIssue = await cogworksApi.reorderScoopStories(activeIssue.id, nextIds);
        replaceIssueInList(reorderedIssue);
        setStatusMsg(
          isEditorialStory
            ? `Set "${dragged.headline}" as Front Cover lead.`
            : `Moved "${dragged.headline}" to Front Cover.`
        );
        return;
      }

      if (currentSecId !== nextSecId) {
        const updatedStory = await cogworksApi.updateScoopStory(
          draggedStoryId,
          nextSecId === null ? { clear_section: true } : { section_id: nextSecId }
        );
        replaceStoryInIssue(updatedStory);
      }

      if (target.targetStoryId && target.targetStoryId !== draggedStoryId) {
        const ordered = [...activeIssue.stories].sort((a, b) => a.position - b.position || a.id - b.id);
        const fromIdx = ordered.findIndex((s) => s.id === draggedStoryId);
        const toIdx = ordered.findIndex((s) => s.id === target.targetStoryId);
        if (fromIdx >= 0 && toIdx >= 0) {
          const next = [...ordered];
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
          const reorderedIssue = await cogworksApi.reorderScoopStories(
            activeIssue.id,
            next.map((s) => s.id)
          );
          replaceIssueInList(reorderedIssue);
        } else {
          await refreshActiveIssue(activeIssue.id);
        }
      } else if (currentSecId !== nextSecId) {
        await refreshActiveIssue(activeIssue.id);
      }

      const secTitle =
        nextSecId === null
          ? "Front Matter & Features"
          : activeIssue.sections?.find((s) => s.id === nextSecId)?.title || "Section";
      setStatusMsg(
        currentSecId !== nextSecId
          ? `Moved "${dragged.headline}" to ${secTitle}.`
          : `Reordered "${dragged.headline}" in Flatplan.`
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
      await refreshActiveIssue(activeIssue.id);
    }
  };

  const saveStorySnapshot = useCallback(
    async (draft: ScoopStory, silent = false) => {
      setSavingStory(true);
      setErrorMsg("");
      const stillActive = () => storyDraftRef.current?.id === draft.id;
      try {
        if (stillActive()) {
          lastSelfSavedStoryIdRef.current = draft.id;
        }
        const patchPayload: Parameters<typeof cogworksApi.updateScoopStory>[1] = {
          slot: draft.slot,
          kicker: draft.kicker,
          headline: draft.headline,
          subhead: draft.subhead,
          byline: draft.byline,
          dateline: draft.dateline,
          pull_quote: draft.pull_quote,
          image_layout: draft.image_layout || "banner",
          image_caption: draft.image_caption,
          image_credit: draft.image_credit || "",
          image_fit: draft.image_fit || "cover",
          image_position: draft.image_position || "center",
          image_height: draft.image_height || 0,
          page_break_before: Boolean(draft.page_break_before),
          text_columns: draft.text_columns || 0,
          editorial_status: draft.editorial_status || "draft",
          target_pages: draft.target_pages || 0,
        };
        if (draft.section_id === null || draft.section_id === undefined) {
          patchPayload.clear_section = true;
        } else {
          patchPayload.section_id = draft.section_id;
        }
        if (draft.body_loaded !== false) {
          patchPayload.body = draft.body;
        }
        const updated = await cogworksApi.updateScoopStory(draft.id, patchPayload);
        replaceStoryInIssue(updated);
        setLastSavedMode(silent ? "auto" : "manual");
        if (!silent) setStatusMsg("Saved story edits.");
      } catch (err) {
        if (lastSelfSavedStoryIdRef.current === draft.id) {
          lastSelfSavedStoryIdRef.current = null;
        }
        setErrorMsg((err as Error).message);
      } finally {
        setSavingStory(false);
      }
    },
    [replaceStoryInIssue]
  );

  const handleSaveStory = useCallback(
    async (silent = false) => {
      const draft = storyDraftRef.current;
      if (!draft) return;
      await saveStorySnapshot(draft, silent);
    },
    [saveStorySnapshot]
  );

  const flushStoryDraft = useCallback(async () => {
    const draft = storyDraftRef.current;
    if (storyDirtyRef.current && draft && draft.body_loaded !== false) {
      await saveStorySnapshot({ ...draft }, true);
    }
  }, [saveStorySnapshot]);

  const selectStoryWithFlush = useCallback(
    (nextStoryId: number | null) => {
      const cur = storyDraftRef.current;
      if (storyDirtyRef.current && cur && cur.body_loaded !== false && cur.id !== nextStoryId) {
        const snapshot: ScoopStory = { ...cur };
        replaceStoryInIssue(snapshot);
        void saveStorySnapshot(snapshot, true);
      }
      setSelectedStoryId(nextStoryId);
    },
    [replaceStoryInIssue, saveStorySnapshot]
  );

  const flushPendingEdits = useCallback(() => {
    const cur = storyDraftRef.current;
    if (storyDirtyRef.current && cur && cur.body_loaded !== false) {
      const snapshot: ScoopStory = { ...cur };
      replaceStoryInIssue(snapshot);
      void saveStorySnapshot(snapshot, true);
    }
    if (mastheadDirtyRef.current) {
      void handleSaveMasthead(true);
    }
  }, [replaceStoryInIssue, saveStorySnapshot, handleSaveMasthead]);

  useEffect(() => {
    if (IS_STANDALONE || !storyDirty || savingStory || !storyDraft || storyDraft.body_loaded === false) return;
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
        if (deskTab === "masthead" && mastheadDirty) {
          e.preventDefault();
          void handleSaveMasthead(false);
        } else if (storyDirty && storyDraft) {
          e.preventDefault();
          void handleSaveStory(false);
        } else if (mastheadDirty) {
          e.preventDefault();
          void handleSaveMasthead(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, deskTab, storyDirty, storyDraft, mastheadDirty, handleSaveStory, handleSaveMasthead]);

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

  const handleDropStoryToProofCanvas = async (storyId: number) => {
    if (!activeIssue || !storyId) return;
    if (activeSectionScope !== "all") {
      const targetSecId = activeSectionScope === "unassigned" ? null : activeSectionScope;
      await handleMoveStoryToSection(storyId, targetSecId);
      setSelectedStoryId(storyId);
      setDeskTab("stories");
    } else {
      setSelectedStoryId(storyId);
      setDeskTab("stories");
    }
  };

  const handleDropStoryOnPreview = async (draggedId: number, targetId: number, promoteToLead = false) => {
    if (!activeIssue || draggedId === targetId) return;
    if (promoteToLead) {
      await handlePromoteToLead(draggedId);
      return;
    }
    const ordered = [...activeIssue.stories].sort((a, b) => a.position - b.position || a.id - b.id);
    const dragged = ordered.find((s) => s.id === draggedId);
    const target = ordered.find((s) => s.id === targetId);
    const fromIdx = ordered.findIndex((s) => s.id === draggedId);
    const toIdx = ordered.findIndex((s) => s.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;

    const desiredSecId =
      activeSectionScope !== "all"
        ? activeSectionScope === "unassigned"
          ? null
          : activeSectionScope
        : target
        ? target.section_id ?? null
        : dragged?.section_id ?? null;
    const needsSectionMove = dragged && (dragged.section_id ?? null) !== desiredSecId;

    const next = [...ordered];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);

    replaceIssueInList({
      ...activeIssue,
      stories: next.map((s, idx) =>
        s.id === draggedId ? { ...s, section_id: desiredSecId, position: idx } : { ...s, position: idx }
      ),
    });
    try {
      if (needsSectionMove) {
        await cogworksApi.updateScoopStory(
          draggedId,
          desiredSecId === null ? { clear_section: true } : { section_id: desiredSecId }
        );
      }
      const updated = await cogworksApi.reorderScoopStories(
        activeIssue.id,
        next.map((s) => s.id)
      );
      replaceIssueInList(updated);
      setSelectedStoryId(draggedId);
      setStatusMsg(needsSectionMove ? "Moved story to section & reordered." : "Reordered story in edition.");
    } catch (err) {
      setErrorMsg((err as Error).message);
      replaceIssueInList(activeIssue);
    }
  };

  const handleResizeStory = async (
    storyId: number,
    patch: { col_span?: number; box_height?: number; text_columns?: number }
  ) => {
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
        patch.box_height === 0 &&
          (patch.col_span === undefined || patch.col_span === 1) &&
          (patch.text_columns === undefined || patch.text_columns === 0)
          ? "Reset article box to Auto layout."
          : patch.text_columns !== undefined
          ? `Set story prose to ${patch.text_columns === 0 ? "Auto" : `${patch.text_columns} column${patch.text_columns === 1 ? "" : "s"}`}.`
          : "Updated article box size."
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
      if (existing) replaceStoryInIssue(existing);
    }
  };

  const startPaneResize = (e: React.PointerEvent<HTMLDivElement>) => {
    const container = splitContainerRef.current;
    if (!container) return;
    e.preventDefault();
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return;
    setResizingPanes(true);
    let latestPct = deskWidthPct;

    const onMove = (ev: PointerEvent) => {
      const rawPct = ((ev.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.round(Math.max(26, Math.min(62, rawPct)) * 10) / 10;
      latestPct = clamped;
      setDeskWidthPct(clamped);
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setResizingPanes(false);
      try {
        window.localStorage.setItem("cogworks_scoop_desk_width_pct", String(latestPct));
      } catch {
        // ignore storage errors
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleDeleteStory = async (storyId: number) => {
    if (!activeIssue) return;
    try {
      await cogworksApi.deleteScoopStory(storyId);
      const remaining = activeIssue.stories.filter((s) => s.id !== storyId);
      replaceIssueInList({ ...activeIssue, stories: remaining });
      if (selectedStoryId === storyId) {
        setSelectedStoryId(remaining[0]?.id ?? null);
      }
      await refreshActiveIssue(activeIssue.id);
      setStatusMsg("Removed story from issue.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleUploadStoryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeStory || !activeIssue) return;
    setUploadingImg(true);
    setErrorMsg("");
    try {
      await flushStoryDraft();
      const updated = await cogworksApi.uploadScoopStoryImage(activeStory.id, file);
      replaceStoryInIssue(updated);
      await refreshActiveIssue(activeIssue.id);
      setStatusMsg("Story artwork uploaded.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  };

  const handleGenerateArt = async () => {
    if (!activeStory || !activeIssue) return;
    setGeneratingArt(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      await flushStoryDraft();
      const updated = await cogworksApi.generateScoopStoryArt(activeStory.id, {
        custom_prompt: artPrompt.trim(),
      });
      replaceStoryInIssue(updated);
      await refreshActiveIssue(activeIssue.id);
      setArtPrompt("");
      setStatusMsg("Generated editorial illustration with Gemini Nano Banana.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setGeneratingArt(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!activeStory || !activeIssue) return;
    try {
      await flushStoryDraft();
      const updated = await cogworksApi.deleteScoopStoryImage(activeStory.id);
      replaceStoryInIssue(updated);
      await refreshActiveIssue(activeIssue.id);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleInsertPhotoUpload = async (e: React.FormEvent, resetInput?: () => void) => {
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
      if (typeof activeSectionScope === "number" && res.story?.id) {
        const moved = await cogworksApi.updateScoopStory(res.story.id, { section_id: activeSectionScope });
        replaceStoryInIssue(moved);
      }
      setSelectedStoryId(res.story.id);
      setDeskTab("stories");
      setPhotoFile(null);
      setPhotoCaption("");
      setPhotoCredit("");
      resetInput?.();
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
      if (typeof activeSectionScope === "number" && res.story?.id) {
        const moved = await cogworksApi.updateScoopStory(res.story.id, { section_id: activeSectionScope });
        replaceStoryInIssue(moved);
      }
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

  const handleExtractPullQuote = () => {
    if (!storyDraft) return;
    const el = bodyTextareaRef.current;
    const bodyText = storyDraft.body || "";
    let picked = "";
    if (el && el.selectionEnd > el.selectionStart) {
      picked = bodyText.slice(el.selectionStart, el.selectionEnd).replace(/\s+/g, " ").trim();
    }
    if (!picked) {
      const cleaned = bodyText.replace(/^#{1,3}\s+/gm, "").replace(/^>\s?/gm, "").replace(/\s+/g, " ").trim();
      const sentences = cleaned.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 24);
      picked =
        sentences.find((s) => {
          const wc = s.trim().split(/\s+/).length;
          return wc >= 10 && wc <= 28;
        }) ||
        sentences[0] ||
        cleaned;
    }
    const cleanQuote = picked.trim().slice(0, 300);
    if (!cleanQuote) {
      setErrorMsg("Write a few sentences in Body Copy before extracting a pull quote.");
      return;
    }
    setErrorMsg("");
    setStoryDraft({ ...storyDraft, pull_quote: cleanQuote });
    setStatusMsg("Updated Pull Quote from body copy.");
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

  const handleUploadCoverImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeIssue) return;
    setUploadingCover(true);
    setErrorMsg("");
    try {
      const updated = await cogworksApi.uploadScoopIssueCover(activeIssue.id, file);
      replaceIssueInList(updated);
      setStatusMsg("Uploaded magazine front cover artwork.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  };

  const handleRemoveCoverImage = async () => {
    if (!activeIssue) return;
    setErrorMsg("");
    try {
      const updated = await cogworksApi.deleteScoopIssueCover(activeIssue.id);
      replaceIssueInList(updated);
      setStatusMsg("Removed custom cover artwork (using Lead Story art if present).");
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleSaveCoverTeasers = async (teasers: ScoopCoverTeaser[]) => {
    if (!activeIssue) return;
    setErrorMsg("");
    try {
      const updated = await cogworksApi.updateScoopIssue(activeIssue.id, { cover_teasers: teasers });
      replaceIssueInList(updated);
      setStatusMsg("Saved magazine cover teaser lines.");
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
      const normalizedTitle = sectionTitle.trim().toLowerCase();
      const matchedSecId =
        sectionDividerTargetId !== ""
          ? Number(sectionDividerTargetId)
          : (activeIssue.sections || []).find((s) => s.title.trim().toLowerCase() === normalizedTitle)?.id;

      let updated = await cogworksApi.createScoopStory(activeIssue.id, {
        slot: "section",
        section_id: matchedSecId ?? undefined,
        kicker: sectionKicker.trim() || "SECTION",
        headline: sectionTitle.trim(),
        subhead: sectionSubhead.trim(),
        byline: "",
        body: "",
      });
      const added = updated.stories[updated.stories.length - 1];
      if (added && matchedSecId) {
        const ordered = [...updated.stories].sort((a, b) => a.position - b.position || a.id - b.id);
        const firstIdx = ordered.findIndex((s) => s.id !== added.id && s.section_id === matchedSecId);
        if (firstIdx >= 0) {
          const reordered = ordered.filter((s) => s.id !== added.id);
          reordered.splice(firstIdx, 0, added);
          updated = await cogworksApi.reorderScoopStories(
            activeIssue.id,
            reordered.map((s) => s.id)
          );
        }
      }
      replaceIssueInList(updated);
      if (added) setSelectedStoryId(added.id);
      setSectionTitle("");
      setSectionSubhead("");
      setSectionDividerTargetId("");
      setSectionPanelOpen(false);
      setDeskTab("stories");
      setStatusMsg("Inserted Section Divider into edition.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setAddingSection(false);
    }
  };

  const handleAutoLayout = async () => {
    if (!activeIssue || IS_STANDALONE) return;
    flushPendingEdits();
    setAutoLayoutRunning(true);
    setErrorMsg("");
    try {
      const res = await cogworksApi.autoLayoutScoopIssue(activeIssue.id, true);
      replaceIssueInList(res.issue);
      if (res.changed_count > 0 && res.previous_snapshot.length > 0) {
        setLayoutUndoMap((prev) => ({
          ...prev,
          [activeIssue.id]: [...(prev[activeIssue.id] || []), res.previous_snapshot].slice(-5),
        }));
      }
      setStatusMsg(res.summary);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setAutoLayoutRunning(false);
    }
  };

  const handleUndoAutoLayout = async () => {
    if (!activeIssue || IS_STANDALONE) return;
    const stack = layoutUndoMap[activeIssue.id] || [];
    const lastSnapshot = stack[stack.length - 1];
    if (!lastSnapshot) return;
    flushPendingEdits();
    setRestoringLayout(true);
    setErrorMsg("");
    try {
      const restored = await cogworksApi.restoreScoopLayout(activeIssue.id, lastSnapshot);
      replaceIssueInList(restored);
      setLayoutUndoMap((prev) => ({
        ...prev,
        [activeIssue.id]: stack.slice(0, -1),
      }));
      setStatusMsg("Restored previous edition layout.");
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setRestoringLayout(false);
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

      <main className="mx-auto max-w-[1680px] px-4 py-3 sm:px-6 space-y-3">
        {/* Top Tab Strip */}
        <div className="flex flex-wrap lg:flex-nowrap items-end justify-between gap-3 border-b border-slate-800/90">
          <div className="flex shrink-0 flex-wrap items-end gap-1">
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
                onClick={() => {
                  flushPendingEdits();
                  setActiveTab(t.id);
                }}
                className={folderTabClass(activeTab === t.id, "amber")}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {(statusMsg || errorMsg) && (
            <div className="flex min-w-0 max-w-full lg:max-w-md xl:max-w-xl items-center gap-1.5 pb-1.5 text-xs">
              <span
                title={errorMsg || statusMsg}
                className={`min-w-0 truncate ${errorMsg ? "text-rose-300" : "text-emerald-300"}`}
              >
                {errorMsg || statusMsg}
              </span>
              <button
                type="button"
                aria-label="Dismiss status message"
                onClick={() => {
                  setStatusMsg("");
                  setErrorMsg("");
                }}
                className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {/* ── TAB 1: NEWSROOM & LAYOUT ── */}
        {activeTab === "newsroom" && (
          <>
            <div className="sticky top-[53px] z-20 bg-[#090d16]/95 py-1 backdrop-blur-sm">
              <ScoopControlStrip
                issues={issues}
                activeIssue={activeIssue}
                onSelectIssue={(id) => {
                  flushPendingEdits();
                  setSelectedIssueId(id);
                }}
                newIssueOpen={newIssueOpen}
                setNewIssueOpen={setNewIssueOpen}
                newMasthead={newMasthead}
                setNewMasthead={setNewMasthead}
                newTagline={newTagline}
                setNewTagline={setNewTagline}
                newIssueLabel={newIssueLabel}
                setNewIssueLabel={setNewIssueLabel}
                creatingIssue={creatingIssue}
                onCreateIssue={handleCreateIssue}
                duplicatingIssue={duplicatingIssue}
                onDuplicateIssue={handleDuplicateIssue}
                deletingIssue={deletingIssue}
                confirmDeleteIssue={confirmDeleteIssue}
                setConfirmDeleteIssue={setConfirmDeleteIssue}
                onDeleteIssue={handleDeleteIssue}
                onIssuePatch={handleIssuePatch}
                preflightCheck={preflightCheck}
                preflightOpen={preflightOpen}
                setPreflightOpen={setPreflightOpen}
                onPreflightFix={handlePreflightFix}
                displayEstPages={flatplanSummary.estPages}
                emailCopied={emailCopied}
                onCopyEmailHtml={handleCopyEmailHtml}
                creatingVideo={creatingVideo}
                onCreateVideoBriefing={handleCreateVideoBriefing}
                mdCopied={mdCopied}
                onCopyMarkdown={handleCopyMarkdown}
              />
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16 text-xs text-slate-400">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-amber-400" />
                Loading Scoop newsroom...
              </div>
            ) : activeIssue ? (
              <>
                {!focusPreview && (
                  <div
                    data-scoop-mobile-switcher="true"
                    className="lg:hidden sticky top-[54px] z-20 grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/95 p-1.5 text-xs font-bold shadow-lg backdrop-blur"
                  >
                    <button
                      type="button"
                      data-scoop-mobile-pane="desk"
                      onClick={() => setMobilePane("desk")}
                      className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 transition ${
                        mobilePane === "desk"
                          ? "bg-amber-400 text-slate-950 shadow-sm"
                          : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Editorial Desk ({activeIssue.stories.length})</span>
                    </button>
                    <button
                      type="button"
                      data-scoop-mobile-pane="proof"
                      onClick={() => setMobilePane("proof")}
                      className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 transition ${
                        mobilePane === "proof"
                          ? "bg-amber-400 text-slate-950 shadow-sm"
                          : "text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span>Live Page Proof &amp; Flatplan</span>
                    </button>
                  </div>
                )}
                <div
                  ref={splitContainerRef}
                  className="flex flex-col gap-5 lg:flex-row lg:gap-0"
                >
                  {/* Left: Editorial Desk */}
                  {!focusPreview && (
                    <div
                      style={{ ["--scoop-desk-w" as string]: `${deskWidthPct}%` }}
                      className={`space-y-3 lg:w-[var(--scoop-desk-w)] lg:shrink-0 lg:h-[calc(100vh-13rem)] lg:overflow-y-auto lg:pr-1 ${
                        mobilePane === "proof" ? "hidden lg:block" : ""
                      }`}
                    >
                      {/* 3-Tab Editorial Desk Switcher */}
                      <div
                        data-scoop-desk-tabs="true"
                        className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1.5 text-[11px] font-bold"
                      >
                        <button
                          type="button"
                          data-scoop-desk-tab="stories"
                          onClick={() => {
                            flushPendingEdits();
                            setDeskTab("stories");
                          }}
                          className={`flex min-h-[30px] items-center justify-center gap-1.5 rounded-lg border px-2 py-1 transition ${
                            deskTab === "stories"
                              ? "border-amber-400/55 bg-amber-500/20 text-amber-100 shadow-sm"
                              : "border-transparent text-slate-300 hover:bg-slate-800/80 hover:text-white"
                          }`}
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>Stories ({activeIssue.stories.length})</span>
                        </button>
                        <button
                          type="button"
                          data-scoop-desk-tab="add"
                          onClick={() => {
                            flushPendingEdits();
                            setDeskTab("add");
                          }}
                          className={`flex min-h-[30px] items-center justify-center gap-1.5 rounded-lg border px-2 py-1 transition ${
                            deskTab === "add"
                              ? "border-emerald-400/55 bg-emerald-500/20 text-emerald-100 shadow-sm"
                              : "border-transparent text-slate-300 hover:bg-slate-800/80 hover:text-white"
                          }`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Content</span>
                        </button>
                        <button
                          type="button"
                          data-scoop-desk-tab="masthead"
                          onClick={() => {
                            flushPendingEdits();
                            setDeskTab("masthead");
                          }}
                          className={`flex min-h-[30px] items-center justify-center gap-1.5 rounded-lg border px-2 py-1 transition ${
                            deskTab === "masthead"
                              ? "border-cyan-400/55 bg-cyan-500/20 text-cyan-100 shadow-sm"
                              : "border-transparent text-slate-300 hover:bg-slate-800/80 hover:text-white"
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
                      <ScoopMastheadTab
                        activeIssue={activeIssue}
                        mastheadDraft={mastheadDraft}
                        setMastheadDraft={setMastheadDraft}
                        mastheadDirty={mastheadDirty}
                        savingMasthead={savingMasthead}
                        onSaveMasthead={(silent) => void handleSaveMasthead(silent)}
                        hasGeminiKey={hasGeminiKey}
                        logoPrompt={logoPrompt}
                        setLogoPrompt={setLogoPrompt}
                        uploadingLogo={uploadingLogo}
                        generatingLogo={generatingLogo}
                        onUploadLogo={handleUploadLogo}
                        onGenerateLogo={handleGenerateLogo}
                        onRemoveLogo={handleRemoveLogo}
                        draftingLetter={draftingLetter}
                        undoingLetter={undoingLetter}
                        letterUndoCount={letterUndoMap[activeIssue.id]?.length || 0}
                        onDraftLetter={handleDraftLetter}
                        onUndoEditorsLetter={handleUndoEditorsLetter}
                        widgetsDraft={widgetsDraft}
                        setWidgetsDraft={setWidgetsDraft}
                        savingWidgets={savingWidgets}
                        onAddWidget={handleAddWidget}
                        onSaveWidgets={(next) => void handleSaveWidgets(next)}
                        uploadingCover={uploadingCover}
                        onToggleCoverPage={() =>
                          void handleIssuePatch({ cover_page_enabled: !activeIssue.cover_page_enabled })
                        }
                        onUploadCoverImage={handleUploadCoverImage}
                        onRemoveCoverImage={() => void handleRemoveCoverImage()}
                        onSaveCoverTeasers={(nextTeasers) => void handleSaveCoverTeasers(nextTeasers)}
                      />
                    )}

                    {deskTab === "add" && (
                      <ScoopAddContentTab
                        activeIssue={activeIssue}
                        activeStory={activeStory}
                        hasGeminiKey={hasGeminiKey}
                        onOpenInkwellModal={() => setActiveTab("inkwell")}
                        extOpen={extOpen}
                        setExtOpen={setExtOpen}
                        photoPanelOpen={photoPanelOpen}
                        setPhotoPanelOpen={setPhotoPanelOpen}
                        sectionPanelOpen={sectionPanelOpen}
                        setSectionPanelOpen={setSectionPanelOpen}
                        uploadingTextStory={uploadingTextStory}
                        onUploadTextFile={handleUploadTextFile}
                        bulkPanelOpen={bulkPanelOpen}
                        setBulkPanelOpen={setBulkPanelOpen}
                        bulkFiles={bulkFiles}
                        setBulkFiles={setBulkFiles}
                        bulkSplitMode={bulkSplitMode}
                        setBulkSplitMode={setBulkSplitMode}
                        bulkCreateSections={bulkCreateSections}
                        setBulkCreateSections={setBulkCreateSections}
                        bulkTargetSectionId={bulkTargetSectionId}
                        setBulkTargetSectionId={setBulkTargetSectionId}
                        bulkByline={bulkByline}
                        setBulkByline={setBulkByline}
                        importingBulkDocs={importingBulkDocs}
                        onImportBulkDocs={handleImportBulkDocs}
                        extHeadline={extHeadline}
                        setExtHeadline={setExtHeadline}
                        extSubhead={extSubhead}
                        setExtSubhead={setExtSubhead}
                        extByline={extByline}
                        setExtByline={setExtByline}
                        extKicker={extKicker}
                        setExtKicker={setExtKicker}
                        extSlot={extSlot}
                        setExtSlot={setExtSlot}
                        extBody={extBody}
                        setExtBody={setExtBody}
                        extTargetWords={extTargetWords}
                        setExtTargetWords={setExtTargetWords}
                        extAngleNotes={extAngleNotes}
                        setExtAngleNotes={setExtAngleNotes}
                        draftingStory={draftingStory}
                        addingExt={addingExt}
                        onAiWriteStory={handleAiWriteStory}
                        onAddExternal={handleAddExternal}
                        photoTab={photoTab}
                        setPhotoTab={setPhotoTab}
                        photoFile={photoFile}
                        setPhotoFile={setPhotoFile}
                        photoCaption={photoCaption}
                        setPhotoCaption={setPhotoCaption}
                        photoCredit={photoCredit}
                        setPhotoCredit={setPhotoCredit}
                        photoKicker={photoKicker}
                        setPhotoKicker={setPhotoKicker}
                        photoColSpan={photoColSpan}
                        setPhotoColSpan={setPhotoColSpan}
                        photoAiPrompt={photoAiPrompt}
                        setPhotoAiPrompt={setPhotoAiPrompt}
                        insertingPhoto={insertingPhoto}
                        transferringPhoto={transferringPhoto}
                        onInsertPhotoUpload={handleInsertPhotoUpload}
                        onInsertPhotoArt={handleInsertPhotoArt}
                        onDetachPhoto={handleDetachPhoto}
                        sectionKicker={sectionKicker}
                        setSectionKicker={setSectionKicker}
                        sectionTitle={sectionTitle}
                        setSectionTitle={setSectionTitle}
                        sectionSubhead={sectionSubhead}
                        setSectionSubhead={setSectionSubhead}
                        sectionDividerTargetId={sectionDividerTargetId}
                        setSectionDividerTargetId={setSectionDividerTargetId}
                        addingSection={addingSection}
                        onInsertSectionDivider={handleInsertSectionDivider}
                        uploadingMediaTray={uploadingMediaTray}
                        applyingMediaId={applyingMediaId}
                        onUploadMediaTray={handleUploadMediaTray}
                        onDeleteMediaAsset={handleDeleteMediaAsset}
                        onApplyMediaToStory={handleApplyMediaToStory}
                        onInsertMediaPhotoBox={handleInsertMediaPhotoBox}
                      />
                    )}

                    {deskTab === "stories" && (
                      <ScoopStoryEditorPanel
                        activeIssue={activeIssue}
                        activeStory={activeStory}
                        storyDraft={storyDraft}
                        setStoryDraft={setStoryDraft}
                        storyDirty={storyDirty}
                        savingStory={savingStory}
                        lastSavedMode={lastSavedMode}
                        onSaveStory={(silent) => void handleSaveStory(silent)}
                        onSelectStory={selectStoryWithFlush}
                        onMoveStory={handleMoveStory}
                        onDeleteStory={handleDeleteStory}
                        onDropStoryOnPreview={handleDropStoryOnPreview}
                        onQuickAddStory={() => {
                          flushPendingEdits();
                          setDeskTab("add");
                          setExtOpen(true);
                          setPhotoPanelOpen(false);
                        }}
                        bodyTextareaRef={bodyTextareaRef}
                        onFormatBody={handleFormatBody}
                        onExtractPullQuote={handleExtractPullQuote}
                        hasGeminiKey={hasGeminiKey}
                        uploadingImg={uploadingImg}
                        generatingArt={generatingArt}
                        artPrompt={artPrompt}
                        setArtPrompt={setArtPrompt}
                        onUploadStoryImage={handleUploadStoryImage}
                        onGenerateArt={handleGenerateArt}
                        onRemoveImage={handleRemoveImage}
                        photoTargetStoryId={photoTargetStoryId}
                        setPhotoTargetStoryId={setPhotoTargetStoryId}
                        photoSourceStoryId={photoSourceStoryId}
                        setPhotoSourceStoryId={setPhotoSourceStoryId}
                        transferringPhoto={transferringPhoto}
                        onTransferPhoto={handleTransferPhoto}
                        onDetachPhoto={handleDetachPhoto}
                        applyingMediaId={applyingMediaId}
                        onApplyMediaToStory={handleApplyMediaToStory}
                        polishingMode={polishingMode}
                        undoingStory={undoingStory}
                        storyUndoStack={storyDraft ? storyUndoMap[storyDraft.id] || [] : []}
                        onAiPolish={handleAiPolish}
                        onUndoStoryAi={handleUndoStoryAi}
                      />
                    )}
                  </div>
                )}

                {!focusPreview && (
                  <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize Editorial Desk and Live Canvas panes"
                    data-scoop-pane-resizer="true"
                    title="Drag to resize window split (double-click to reset)"
                    onPointerDown={startPaneResize}
                    onDoubleClick={() => {
                      setDeskWidthPct(41);
                      try {
                        window.localStorage.setItem("cogworks_scoop_desk_width_pct", "41");
                      } catch {
                        // ignore storage errors
                      }
                    }}
                    className={`hidden lg:flex w-4 shrink-0 cursor-col-resize items-center justify-center group select-none ${
                      mobilePane === "desk" || mobilePane === "proof" ? "" : ""
                    }`}
                  >
                    <div
                      className={`h-24 w-1.5 rounded-full transition ${
                        resizingPanes
                          ? "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.65)]"
                          : "bg-slate-700/85 group-hover:bg-amber-400/90"
                      }`}
                    />
                  </div>
                )}

                {/* Right: Live Publication Canvas / Flatplan Ladder */}
                <div
                  className={`min-w-0 flex-1 space-y-3 ${
                    focusPreview
                      ? "w-full"
                      : `lg:h-[calc(100vh-13rem)] lg:overflow-y-auto lg:pr-1 ${mobilePane === "desk" ? "hidden lg:block" : ""}`
                  }`}
                >
                  <div
                    data-scoop-sticky-proof-bar="true"
                    className={`sticky z-20 -mx-1 bg-[#090d16]/95 px-1 pb-2 pt-0 backdrop-blur-sm ${
                      focusPreview ? "top-[106px]" : "top-0"
                    }`}
                  >
                  <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        data-scoop-view-mode="true"
                        className="inline-flex items-center gap-0.5 rounded-lg border border-slate-800 bg-slate-950/90 p-0.5 text-xs"
                      >
                        <button
                          type="button"
                          data-scoop-mode-btn="proof"
                          onClick={() => setPreviewViewMode("proof")}
                          className={`inline-flex min-h-[26px] items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-semibold transition ${
                            previewViewMode === "proof"
                              ? "border-amber-400/55 bg-amber-500/20 text-amber-100"
                              : "border-transparent text-slate-300 hover:text-white"
                          }`}
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>Page Proof</span>
                        </button>
                        <button
                          type="button"
                          data-scoop-mode-btn="flatplan"
                          onClick={() => setPreviewViewMode("flatplan")}
                          className={`inline-flex min-h-[26px] items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-semibold transition ${
                            previewViewMode === "flatplan"
                              ? "border-amber-400/55 bg-amber-500/20 text-amber-100"
                              : "border-transparent text-slate-300 hover:text-white"
                          }`}
                        >
                          <LayoutGrid className="h-3.5 w-3.5" />
                          <span>Flatplan ({flatplanSummary.estPages} pp)</span>
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {!IS_STANDALONE && activeIssue.stories.length > 1 && (
                        <>
                          <button
                            type="button"
                            data-scoop-auto-layout="true"
                            disabled={autoLayoutRunning || restoringLayout}
                            onClick={() => void handleAutoLayout()}
                            title="Organize section grouping, pin dividers, balance 2-col parity, and vary artwork while keeping your Cover Lead"
                            className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-amber-400/55 hover:text-amber-100 disabled:opacity-45 transition"
                          >
                            {autoLayoutRunning ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-300" />
                            ) : (
                              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                            )}
                            <span>{autoLayoutRunning ? "Organizing..." : "Auto-Layout"}</span>
                          </button>
                          {(layoutUndoMap[activeIssue.id]?.length || 0) > 0 && (
                            <button
                              type="button"
                              data-scoop-undo-layout="true"
                              disabled={restoringLayout || autoLayoutRunning}
                              onClick={() => void handleUndoAutoLayout()}
                              title="Undo last Auto-Layout change"
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-amber-400/55 disabled:opacity-45 transition"
                            >
                              {restoringLayout ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <RotateCcw className="h-3 w-3 text-amber-300" />
                              )}
                              <span>Undo Layout</span>
                            </button>
                          )}
                        </>
                      )}
                      {previewViewMode === "proof" && (
                        <>
                          <button
                            type="button"
                            data-scoop-sheet-mode="true"
                            onClick={() => setSheetMode((v) => !v)}
                            className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                              sheetMode
                                ? "border-sky-400/55 bg-sky-500/20 text-sky-100"
                                : "border-slate-700/80 bg-slate-950/85 text-slate-200 hover:border-sky-400/50"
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
                              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                                inkSaverPreview
                                  ? "border-emerald-400/55 bg-emerald-500/20 text-emerald-100"
                                  : "border-slate-700/80 bg-slate-950/85 text-slate-300 hover:border-emerald-400/50"
                              }`}
                            >
                              <Printer className="h-3.5 w-3.5 text-emerald-400" />
                              <span>{inkSaverPreview ? "White Paper: ON" : "White Paper Ink-Saver"}</span>
                            </button>
                          )}
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setFocusPreview((v) => !v)}
                        className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition"
                      >
                        {focusPreview ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                        <span>{focusPreview ? "Show Desk" : "Full-Width Proof"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Section Scope Navigation Strip for long magazines */}
                  {previewIssue &&
                    previewViewMode === "proof" &&
                    (orderedSections.length > 0 || (previewIssue.story_count ?? previewIssue.stories.length) > 8) && (
                      <div
                        data-scoop-section-scope-strip="true"
                        className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 px-2.5 py-1.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSelectSectionScope("all")}
                            className={`min-h-[28px] rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                              activeSectionScope === "all"
                                ? "border-amber-400/55 bg-amber-500/20 text-amber-100"
                                : "border-slate-800 bg-slate-950/85 text-slate-300 hover:border-slate-600 hover:text-white"
                            }`}
                          >
                            All ({previewIssue.story_count ?? previewIssue.stories.length})
                          </button>
                          {flatplanSummary.sections.map((sec) => {
                            const scopeVal: "unassigned" | number = sec.id === null ? "unassigned" : sec.id;
                            const scopeKey = String(scopeVal);
                            const isActive = activeSectionScope === scopeVal;
                            const isDropHover = dropTargetScopeKey === scopeKey;
                            return (
                              <button
                                key={sec.id ?? "unassigned"}
                                type="button"
                                data-scoop-section-pill={scopeKey}
                                title={`Click to view ${sec.title}, or drop a story here to move it into ${sec.title}`}
                                onClick={() => handleSelectSectionScope(scopeVal)}
                                onDragOver={(e) => {
                                  if (
                                    !e.dataTransfer.types.includes("application/x-scoop-story") &&
                                    !e.dataTransfer.types.includes("text/plain")
                                  ) {
                                    return;
                                  }
                                  e.preventDefault();
                                  e.dataTransfer.dropEffect = "move";
                                  if (dropTargetScopeKey !== scopeKey) setDropTargetScopeKey(scopeKey);
                                }}
                                onDragLeave={() => {
                                  if (dropTargetScopeKey === scopeKey) setDropTargetScopeKey(null);
                                }}
                                onDrop={(e) => {
                                  setDropTargetScopeKey(null);
                                  const raw =
                                    e.dataTransfer.getData("application/x-scoop-story") ||
                                    e.dataTransfer.getData("text/plain");
                                  const droppedId = Number(raw);
                                  if (!droppedId || !Number.isFinite(droppedId)) return;
                                  e.preventDefault();
                                  void handleMoveStoryToSection(droppedId, sec.id);
                                }}
                                className={`inline-flex min-h-[28px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                                  isDropHover
                                    ? "border-amber-400 bg-amber-500/35 text-white ring-1 ring-amber-400"
                                    : isActive
                                    ? "border-amber-400/55 bg-amber-500/20 text-amber-100"
                                    : "border-slate-800 bg-slate-950/85 text-slate-300 hover:border-slate-600 hover:text-white"
                                }`}
                              >
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{ backgroundColor: sec.accentColor }}
                                />
                                <span>{sec.title}</span>
                                <span className="text-[10px] text-slate-400">
                                  pp.{sec.startPage}–{sec.endPage}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {orderedSections.length > 0 && (
                            <>
                              <button
                                type="button"
                                data-scoop-section-prev="true"
                                title="Previous Section"
                                onClick={() => {
                                  const scopes: Array<"unassigned" | number> = flatplanSummary.sections.map((s) =>
                                    s.id === null ? "unassigned" : s.id
                                  );
                                  if (scopes.length === 0) return;
                                  const idx = activeSectionScope === "all" ? 0 : scopes.indexOf(activeSectionScope);
                                  handleSelectSectionScope(scopes[Math.max(0, idx - 1)]);
                                }}
                                className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-amber-400/55 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-100 shadow-sm hover:bg-amber-500/25 transition"
                              >
                                <ChevronLeft className="h-4 w-4" />
                                <span>Prev</span>
                              </button>
                              <button
                                type="button"
                                data-scoop-section-next="true"
                                title="Next Section"
                                onClick={() => {
                                  const scopes: Array<"unassigned" | number> = flatplanSummary.sections.map((s) =>
                                    s.id === null ? "unassigned" : s.id
                                  );
                                  if (scopes.length === 0) return;
                                  const idx = activeSectionScope === "all" ? -1 : scopes.indexOf(activeSectionScope);
                                  handleSelectSectionScope(scopes[Math.min(scopes.length - 1, idx + 1)]);
                                }}
                                className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-amber-400/55 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-100 shadow-sm hover:bg-amber-500/25 transition"
                              >
                                <span>Next</span>
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {!IS_STANDALONE && activeSectionScope !== "all" && (
                            <a
                              href={`/api/factories/scoop/issues/${previewIssue.id}/export/html?section_id=${activeSectionScope}&embed_images=false`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-[28px] items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:border-sky-400/55 hover:text-sky-100 transition"
                            >
                              <Printer className="h-3 w-3" />
                              <span>Print Section</span>
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  </div>

                  <div className="relative isolate z-0 space-y-3">
                  {previewIssue && previewViewMode === "flatplan" && (
                    <ScoopFlatplanView
                      issue={previewIssue}
                      onOpenSectionProof={(scope) => {
                        handleSelectSectionScope(scope);
                        setPreviewViewMode("proof");
                      }}
                      onSelectStoryInProof={(storyId, sectionId) => {
                        handleSelectSectionScope(sectionId === null ? "unassigned" : sectionId);
                        selectStoryWithFlush(storyId);
                        setDeskTab("stories");
                        setPreviewViewMode("proof");
                      }}
                      onCreateSection={handleCreateSection}
                      onMoveSection={handleMoveSection}
                      onDeleteSection={handleDeleteSection}
                      onToggleSectionRecto={handleToggleSectionRecto}
                      onMoveStoryToSection={handleMoveStoryToSection}
                      onDropStoryInFlatplan={handleDropStoryInFlatplan}
                    />
                  )}

                  {scopedPreviewIssue && previewViewMode === "proof" && (
                    <IssuePreviewCanvas
                      issue={scopedPreviewIssue}
                      selectedStoryId={activeStory?.id}
                      sheetMode={sheetMode}
                      inkSaverPreview={sheetMode && inkSaverPreview}
                      sectionScoped={activeSectionScope !== "all"}
                      activeSectionLabel={activeSectionLabel}
                      onSelectStory={(sid) => {
                        selectStoryWithFlush(sid);
                        setDeskTab("stories");
                      }}
                      onDropStory={handleDropStoryOnPreview}
                      onDropStoryToCanvas={(sid) => void handleDropStoryToProofCanvas(sid)}
                      onMoveStory={handleMoveStory}
                      onPromoteToLead={handlePromoteToLead}
                      onResizeStory={handleResizeStory}
                      onTransferPhoto={handleTransferPhoto}
                    />
                  )}
                  </div>
                </div>
              </div>
              </>
            ) : null}
          </>
        )}

        {/* ── TAB 2: INKWELL ESSAY POOL ── */}
        {activeTab === "inkwell" && (
          <ScoopInkwellPoolView
            activeIssue={activeIssue}
            inkAssignments={inkAssignments}
            inkSubs={inkSubs}
            inkQuery={inkQuery}
            setInkQuery={setInkQuery}
            inkAssignFilter={inkAssignFilter}
            setInkAssignFilter={setInkAssignFilter}
            inkCleanHeaders={inkCleanHeaders}
            setInkCleanHeaders={setInkCleanHeaders}
            existingInkwellIds={existingInkwellIds}
            importingInk={importingInk}
            inkChecked={inkChecked}
            setInkChecked={setInkChecked}
            onImportInkwell={handleImportInkwell}
          />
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
    </div>
  );
}
