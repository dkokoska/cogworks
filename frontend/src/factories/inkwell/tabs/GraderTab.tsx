import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCopy,
  Download,
  FileText,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../../../core/api";
import type { InkwellAssignment, InkwellCurriculum, InkwellRubric, InkwellSubmission } from "../../../core/types";
import AiUsageOddsCard from "../components/AiUsageOddsCard";
import { AnnotatedEssayView, type EssayLineEdit } from "../components/AnnotatedEssayView";
import DualJudgeCard from "../components/DualJudgeCard";
import { SendToScoopButton } from "../components/SendToScoopButton";
import type { InkwellReviewHandoff } from "../InkwellFactoryApp";
import {
  downloadCanvasGradebookCsv,
  formatStudentFeedbackText,
  openPrintableStudentReports,
} from "../feedbackExport";

interface BatchItem {
  id: string;
  filename: string;
  title: string;
  student_name: string;
  class_period: string;
  text: string;
  word_count: number;
  status: "ready" | "grading" | "done" | "error";
  error?: string;
  submission?: InkwellSubmission;
}

interface StagedPage {
  id: string;
  file: File;
  previewUrl?: string;
  isImage: boolean;
}

function isImageFile(file: File): boolean {
  return file.type.startsWith("image/") || /\.(png|jpe?g|jfif|webp|bmp|gif|tiff?)$/i.test(file.name);
}

function sortFilesNaturally(files: File[]): File[] {
  return [...files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
}

const GRADE_LEVELS = [
  "Elementary (K-5)",
  "Middle School (6-8)",
  "High School",
  "AP / IB Honors",
  "College / University",
  "Pre-Med / Medical School Admissions",
  "Chem PhD / Graduate Research",
];

const PREMED_RUBRIC_GUIDES: Record<string, string> = {
  premed_amcas_ps: "Target: <= 5,300 characters (~750-850 words) · Narrative clinical arc & motivation ('Why Medicine?').",
  premed_secondary_mme: "Target: 1,325 chars (Most Meaningful) or 250-500 words (Secondary) · Concrete reflection & competency fit.",
  premed_research_abstract: "Target: 250-350 words · Structured Hypothesis -> Controls/Methods -> Effect Size -> Clinical Significance.",
};

const CHEMPHD_RUBRIC_GUIDES: Record<string, string> = {
  chemphd_jacs_manuscript: "Target: JACS Communication / Article · Hypothesis gap, isotope/Hg(0) controls, HRMS/2D NMR proof & ACS style.",
  chemphd_nsf_grfp: "Target: 2-Page Research Plan · Bold testable Aims, fallback plans, analytical milestones & Broader Impacts.",
  chemphd_qual_proposal: "Target: 2nd-Year Candidacy / ORP · Original hypothesis outside PI lab, thermodynamic balancing & falsification experiments.",
};

function isPreMedRubric(r: InkwellRubric): boolean {
  return r.rubric_type === "Pre-Med & Medical School" || r.id.startsWith("premed_");
}

function isChemPhdRubric(r: InkwellRubric): boolean {
  return r.rubric_type === "Chem PhD & Graduate Research" || r.id.startsWith("chemphd_");
}

export function GraderTab({
  curriculum,
  rubrics,
  assignments,
  draftSeed,
  onDraftConsumed,
  onSubmissionCreated,
  onOpenReviewQueue,
}: {
  curriculum: InkwellCurriculum;
  rubrics: InkwellRubric[];
  assignments: InkwellAssignment[];
  draftSeed: { title: string; grade_level: string; rubric_id: string; prompt_text: string; essay_text: string } | null;
  onDraftConsumed: () => void;
  onSubmissionCreated: () => void;
  onOpenReviewQueue?: (handoff: InkwellReviewHandoff) => void;
}) {
  const [title, setTitle] = useState("");
  const [studentName, setStudentName] = useState("");
  const [canvasStudentId, setCanvasStudentId] = useState("");
  const [classPeriod, setClassPeriod] = useState("");
  const [rubricId, setRubricId] = useState(rubrics[0]?.id || "expository");
  const [assignmentId, setAssignmentId] = useState<string>("");
  const [gradeLevel, setGradeLevel] = useState("Middle School (6-8)");
  const [promptText, setPromptText] = useState("");
  const [essayText, setEssayText] = useState("");
  const [forceLocal, setForceLocal] = useState(false);
  const [detectBanner, setDetectBanner] = useState("");

  const [grading, setGrading] = useState(false);
  const [gradingStage, setGradingStage] = useState<"" | "transcribing" | "grading">("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<InkwellSubmission | null>(null);
  const [editingScores, setEditingScores] = useState<Record<string, number>>({});
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const [inputMode, setInputMode] = useState<"single" | "batch">("single");
  const [showOptions, setShowOptions] = useState(false);
  const [draftExpanded, setDraftExpanded] = useState(false);

  const [batchQueue, setBatchQueue] = useState<BatchItem[]>([]);
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchExtractStatus, setBatchExtractStatus] = useState("");
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number; label: string } | null>(null);
  const [resultTab, setResultTab] = useState<"rubric" | "ai" | "essay">("rubric");
  const [appliedEditMsg, setAppliedEditMsg] = useState("");

  const [stagedPages, setStagedPages] = useState<StagedPage[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [pagesCombined, setPagesCombined] = useState(false);

  const dropInputRef = useRef<HTMLInputElement | null>(null);
  const addPageRef = useRef<HTMLInputElement | null>(null);
  const stagedRef = useRef<StagedPage[]>([]);

  useEffect(() => {
    stagedRef.current = stagedPages;
  }, [stagedPages]);

  useEffect(() => {
    return () => {
      for (const p of stagedRef.current) {
        if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
      }
    };
  }, []);

  useEffect(() => {
    if (draftSeed) {
      setTitle(draftSeed.title.includes("(Revision)") ? draftSeed.title : `${draftSeed.title} (Revision)`);
      setGradeLevel(draftSeed.grade_level || "Middle School (6-8)");
      setRubricId(draftSeed.rubric_id || rubrics[0]?.id || "expository");
      setPromptText(draftSeed.prompt_text || "");
      setEssayText(draftSeed.essay_text || "");
      setResult(null);
      setDetectBanner("");
      onDraftConsumed();
    }
  }, [draftSeed, onDraftConsumed, rubrics]);

  const applyResult = (sub: InkwellSubmission) => {
    setResult(sub);
    setResultTab("rubric");
    setAppliedEditMsg("");
    const map: Record<string, number> = {};
    for (const c of sub.criteria_scores || []) map[c.name] = c.score;
    setEditingScores(map);
  };

  const handleLoadSample = () => {
    setTitle(curriculum.sample_draft.title);
    setGradeLevel(curriculum.sample_draft.grade_level);
    setPromptText(curriculum.sample_draft.prompt_text);
    setEssayText(curriculum.sample_draft.essay_text);
    setRubricId("expository");
    setError("");
    setDetectBanner("");
  };

  const applyExtractedMeta = (
    res: {
      text: string;
      detected_title?: string;
      detected_student?: string;
      detected_class_period?: string;
      source_type?: string;
      page_count?: number;
    },
    fallbackFilename: string,
    append = false
  ): { text: string; title: string; studentName: string; classPeriod: string } => {
    const nextText = append && essayText.trim() ? `${essayText.trim()}\n\n${res.text}` : res.text;
    const nextTitle = title.trim() ? title : res.detected_title || fallbackFilename.replace(/\.[^.]+$/, "");
    const nextStudent = studentName.trim() ? studentName : res.detected_student || "";
    const nextPeriod = classPeriod.trim() ? classPeriod : res.detected_class_period || "";

    setEssayText(nextText);
    const detectedParts: string[] = [];
    if (!title.trim()) {
      setTitle(nextTitle);
    }
    if (!studentName.trim() && res.detected_student) {
      setStudentName(res.detected_student);
      detectedParts.push(`Student: ${res.detected_student}`);
    }
    if (!classPeriod.trim() && res.detected_class_period) {
      setClassPeriod(res.detected_class_period);
      detectedParts.push(`Period: ${res.detected_class_period}`);
    }
    const pageTag = res.page_count && res.page_count > 1 ? `${res.page_count} pages combined` : "";
    const ocrTag =
      res.source_type === "multi_image"
        ? "Multi-Image OCR"
        : res.source_type === "multi_file"
        ? "Multi-File Merge"
        : res.source_type === "image" || res.source_type === "pdf" || res.source_type?.includes("ocr")
        ? `OCR (${res.source_type})`
        : "";
    const banner = [pageTag, ocrTag, ...detectedParts].filter(Boolean).join(" · ");
    if (banner) setDetectBanner(banner);
    return { text: nextText, title: nextTitle, studentName: nextStudent, classPeriod: nextPeriod };
  };

  const stageFiles = (rawFiles: File[]) => {
    const sorted = sortFilesNaturally(rawFiles);
    const remaining = Math.max(0, 12 - stagedPages.length);
    if (sorted.length > remaining) {
      setError(`Maximum 12 files per essay upload (kept first ${remaining}).`);
    }
    const toAdd = sorted.slice(0, remaining).map((f) => {
      const img = isImageFile(f);
      return {
        id: `${f.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file: f,
        isImage: img,
        previewUrl: img ? URL.createObjectURL(f) : undefined,
      };
    });
    if (toAdd.length > 0) {
      setStagedPages((prev) => [...prev, ...toAdd]);
      setPagesCombined(false);
    }
  };

  const clearStagedPages = () => {
    for (const p of stagedPages) {
      if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
    }
    setStagedPages([]);
    setPagesCombined(false);
  };

  const removeStagedPage = (id: string) => {
    setStagedPages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
    setPagesCombined(false);
  };

  const moveStagedPage = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    setStagedPages((prev) => {
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
    setPagesCombined(false);
  };

  const handleTranscribeStaged = async (
    append = false
  ): Promise<{ text: string; title: string; studentName: string; classPeriod: string } | null> => {
    if (!stagedPages.length || extracting) return null;
    setExtracting(true);
    setError("");
    try {
      const res = await cogworksApi.extractEssayFiles(stagedPages.map((p) => p.file));
      const applied = applyExtractedMeta(res, stagedPages[0].file.name, append);
      setPagesCombined(true);
      return applied;
    } catch (err) {
      setError((err as Error).message);
      return null;
    } finally {
      setExtracting(false);
    }
  };

  const processBatchFiles = async (files: File[]) => {
    if (!files.length) return;
    setError("");
    const sorted = sortFilesNaturally(files);
    const newItems: BatchItem[] = [];
    for (let idx = 0; idx < sorted.length; idx++) {
      const f = sorted[idx];
      setBatchExtractStatus(`Extracting ${idx + 1} of ${sorted.length} (${f.name})...`);
      try {
        const res = await cogworksApi.extractEssayFile(f);
        newItems.push({
          id: `${f.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          filename: f.name,
          title: res.detected_title || f.name.replace(/\.[^.]+$/, ""),
          student_name: res.detected_student || "",
          class_period: res.detected_class_period || classPeriod,
          text: res.text,
          word_count: res.word_count,
          status: "ready",
        });
      } catch (err) {
        newItems.push({
          id: `${f.name}-${Date.now()}`,
          filename: f.name,
          title: f.name,
          student_name: "",
          class_period: classPeriod,
          text: "",
          word_count: 0,
          status: "error",
          error: (err as Error).message,
        });
      }
    }
    setBatchExtractStatus("");
    setBatchQueue((prev) => [...prev, ...newItems]);
  };

  const handleDropZoneFiles = async (files: File[]) => {
    if (!files.length) return;
    setError("");
    if (inputMode === "batch") {
      await processBatchFiles(files);
      return;
    }
    setDetectBanner("");
    if (files.length > 1 || stagedPages.length > 0) {
      stageFiles(files);
      return;
    }
    const file = files[0];
    setExtracting(true);
    try {
      const res = await cogworksApi.extractEssayFile(file);
      applyExtractedMeta(res, file.name, false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExtracting(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    await handleDropZoneFiles(files);
  };

  const handleAddPagesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setError("");
    stageFiles(files);
  };

  const handleDropFiles = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files || []);
    await handleDropZoneFiles(files);
  };

  const handleQueueCurrentDraft = async () => {
    if (grading || extracting) return;
    setError("");
    let draftText = essayText;
    let draftTitle = title;
    let draftStudent = studentName;
    let draftPeriod = classPeriod;

    if (stagedPages.length > 0 && !pagesCombined) {
      const transcribed = await handleTranscribeStaged(essayText.trim().length > 0);
      if (!transcribed) return;
      draftText = transcribed.text;
      draftTitle = transcribed.title;
      draftStudent = transcribed.studentName;
      draftPeriod = transcribed.classPeriod;
    }

    if (draftText.trim().length < 15) {
      setError("Transcribe or paste an essay draft before queueing.");
      return;
    }
    const cleanText = draftText.trim();
    const item: BatchItem = {
      id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      filename: stagedPages.length > 1 ? `${stagedPages[0].file.name} (+${stagedPages.length - 1})` : draftTitle || "Draft",
      title: draftTitle.trim() || "Untitled Draft",
      student_name: draftStudent.trim(),
      class_period: draftPeriod.trim(),
      text: cleanText,
      word_count: cleanText.split(/\s+/).filter(Boolean).length,
      status: "ready",
    };
    setBatchQueue((prev) => [...prev, item]);
    clearStagedPages();
    setEssayText("");
    setTitle("");
    setStudentName("");
    setDetectBanner("");
    setError("");
    setInputMode("batch");
  };

  const handleCombineBatchAsOne = () => {
    const ready = batchQueue.filter((b) => b.status === "ready");
    if (ready.length < 2) return;
    const combinedText = ready.map((r) => r.text.trim()).filter(Boolean).join("\n\n");
    setEssayText(combinedText);
    if (!title.trim()) setTitle(ready[0].title || ready[0].filename.replace(/\.[^.]+$/, ""));
    const firstStudent = ready.find((r) => r.student_name.trim())?.student_name;
    if (!studentName.trim() && firstStudent) setStudentName(firstStudent);
    const firstPeriod = ready.find((r) => r.class_period.trim())?.class_period;
    if (!classPeriod.trim() && firstPeriod) setClassPeriod(firstPeriod);
    setDetectBanner(`${ready.length} queued items combined into 1 essay`);
    setBatchQueue((prev) => prev.filter((b) => b.status !== "ready"));
    setInputMode("single");
  };

  const handleRunBatch = async () => {
    if (batchRunning) return;
    const readyItems = batchQueue.filter((item) => item.status === "ready");
    if (!readyItems.length) return;
    setBatchRunning(true);
    setError("");
    setBatchProgress({ current: 0, total: readyItems.length, label: "" });
    try {
      for (let i = 0; i < readyItems.length; i++) {
        const item = readyItems[i];
        setBatchProgress({
          current: i + 1,
          total: readyItems.length,
          label: item.student_name.trim() || item.title || item.filename,
        });
        setBatchQueue((prev) => prev.map((x) => (x.id === item.id ? { ...x, status: "grading" } : x)));
        try {
          const sub = await cogworksApi.gradeEssay({
            title: item.title || item.filename,
            student_name: item.student_name,
            class_period: item.class_period || classPeriod,
            rubric_id: rubricId,
            assignment_id: assignmentId ? Number(assignmentId) : null,
            grade_level: gradeLevel,
            prompt_text: promptText,
            essay_text: item.text,
            force_local: forceLocal,
          });
          setBatchQueue((prev) =>
            prev.map((x) => (x.id === item.id ? { ...x, status: "done", submission: sub } : x))
          );
          applyResult(sub);
        } catch (err) {
          setBatchQueue((prev) =>
            prev.map((x) => (x.id === item.id ? { ...x, status: "error", error: (err as Error).message } : x))
          );
        }
      }
      onSubmissionCreated();
    } finally {
      setBatchRunning(false);
      setBatchProgress(null);
    }
  };

  const handleApplyLineEdit = (edit: EssayLineEdit) => {
    const source = essayText || result?.essay_text || "";
    const needle = (edit.original || "").trim();
    if (!source || !needle) return;
    const idx = source.toLowerCase().indexOf(needle.toLowerCase());
    if (idx < 0) {
      setAppliedEditMsg("Original passage was not found verbatim in the current draft (may already be edited).");
      return;
    }
    const nextDraft = `${source.slice(0, idx)}${edit.suggestion}${source.slice(idx + needle.length)}`;
    setEssayText(nextDraft);
    setAppliedEditMsg(`Applied edit to draft: "${edit.suggestion.slice(0, 48)}${edit.suggestion.length > 48 ? "…" : ""}"`);
  };

  const handleGrade = async () => {
    setError("");
    setGrading(true);
    try {
      let draftText = essayText;
      let draftTitle = title;
      let draftStudent = studentName;
      let draftPeriod = classPeriod;

      if (stagedPages.length > 0 && !pagesCombined) {
        setGradingStage("transcribing");
        const transcribed = await handleTranscribeStaged(essayText.trim().length > 0);
        if (!transcribed) return;
        draftText = transcribed.text;
        draftTitle = transcribed.title;
        draftStudent = transcribed.studentName;
        draftPeriod = transcribed.classPeriod;
      }

      if (draftText.trim().length < 15) {
        setError("Paste, upload, or stage essay pages before grading.");
        return;
      }

      setGradingStage("grading");
      const sub = await cogworksApi.gradeEssay({
        title: draftTitle || "Untitled Draft",
        student_name: draftStudent,
        canvas_student_id: canvasStudentId,
        class_period: draftPeriod,
        rubric_id: rubricId,
        assignment_id: assignmentId ? Number(assignmentId) : null,
        grade_level: gradeLevel,
        prompt_text: promptText,
        essay_text: draftText,
        force_local: forceLocal,
      });
      applyResult(sub);
      onSubmissionCreated();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setGrading(false);
      setGradingStage("");
    }
  };

  const handleSaveOverrides = async () => {
    if (!result?.criteria_scores) return;
    const updatedCriteria = result.criteria_scores.map((c) => ({
      ...c,
      score: editingScores[c.name] ?? c.score,
    }));
    const updated = await cogworksApi.overrideInkwellScores(result.id, updatedCriteria);
    applyResult(updated);
    onSubmissionCreated();
  };

  const handleRerunAiCheck = async () => {
    if (!result) return;
    const aiCheck = await cogworksApi.runInkwellAiCheck({
      essay_text: result.essay_text || essayText,
      grade_level: result.grade_level || gradeLevel,
      submission_id: result.id,
    });
    setResult((prev) =>
      prev
        ? {
            ...prev,
            ai_check: aiCheck,
            ai_risk_level: aiCheck.risk_level,
            ai_risk_score: aiCheck.score,
          }
        : null
    );
    onSubmissionCreated();
  };

  const handleDualJudge = async () => {
    if (!result) return;
    const updated = await cogworksApi.runInkwellDualJudge(result.id);
    applyResult(updated);
    onSubmissionCreated();
  };

  const handleCopySpeedGrader = async () => {
    if (!result) return;
    const text = formatStudentFeedbackText(result);
    await navigator.clipboard.writeText(text);
    setCopiedFeedback(true);
    setTimeout(() => setCopiedFeedback(false), 1800);
  };

  const wordCount = essayText.trim() ? essayText.trim().split(/\s+/).length : 0;
  const readyBatchCount = batchQueue.filter((b) => b.status === "ready").length;
  const doneBatchSubs = batchQueue.map((b) => b.submission).filter((x): x is InkwellSubmission => Boolean(x));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Compact Upload / Batch & Draft Input */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!dragActive) setDragActive(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragActive(false);
          }}
          onDrop={handleDropFiles}
          className={`rounded-2xl border p-4 space-y-3 lg:col-span-5 transition ${
            dragActive
              ? inputMode === "batch"
                ? "border-cyan-400 bg-cyan-950/20"
                : "border-purple-400 bg-purple-950/20"
              : "border-slate-800 bg-slate-900/80"
          }`}
        >
          {/* Compact Mode Switcher Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/90 p-1 text-xs">
              <button
                type="button"
                onClick={() => setInputMode("single")}
                className={`min-h-[34px] rounded-lg border px-3 py-1 font-semibold transition ${
                  inputMode === "single"
                    ? "border-purple-400/55 bg-purple-500/20 text-purple-100 shadow-sm"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                Single Essay
              </button>
              <button
                type="button"
                onClick={() => setInputMode("batch")}
                className={`min-h-[34px] rounded-lg border px-3 py-1 font-semibold transition ${
                  inputMode === "batch"
                    ? "border-cyan-400/55 bg-cyan-500/20 text-cyan-100 shadow-sm"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                Batch Queue ({batchQueue.length})
              </button>
            </div>

            {inputMode === "single" && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addPageRef.current?.click()}
                  disabled={extracting}
                  title="Stage 1+ page images to combine into this essay"
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700/90 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-purple-400/50 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5 text-purple-300" />
                  Add Page
                </button>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700/90 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-purple-200 hover:border-purple-400/50"
                >
                  <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                  Sample
                </button>
              </div>
            )}
          </div>

          <input
            ref={dropInputRef}
            type="file"
            multiple
            accept=".txt,.md,.docx,.pdf,.png,.jpg,.jpeg,.jfif,.webp,.bmp,.gif,.tif,.tiff"
            onChange={handleUpload}
            className="hidden"
          />
          <input
            ref={addPageRef}
            type="file"
            multiple
            accept=".txt,.md,.docx,.pdf,.png,.jpg,.jpeg,.jfif,.webp,.bmp,.gif,.tif,.tiff"
            onChange={handleAddPagesSelect}
            className="hidden"
          />

          {/* Shared One-Click Drop Zone */}
          <button
            type="button"
            onClick={() => dropInputRef.current?.click()}
            disabled={extracting || Boolean(batchExtractStatus)}
            className={`flex w-full items-center justify-between gap-3 rounded-xl border border-dashed px-3 py-2 text-left transition disabled:opacity-60 ${
              inputMode === "batch"
                ? "border-cyan-500/35 bg-cyan-950/15 hover:border-cyan-400/70 hover:bg-cyan-950/25"
                : "border-slate-700 bg-slate-950/75 hover:border-purple-400/70 hover:bg-slate-950"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {extracting || batchExtractStatus ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-purple-300" />
              ) : (
                <UploadCloud className={`h-4 w-4 shrink-0 ${inputMode === "batch" ? "text-cyan-300" : "text-purple-300"}`} />
              )}
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  {batchExtractStatus
                    ? batchExtractStatus
                    : extracting && stagedPages.length === 0
                    ? "Extracting text from upload..."
                    : inputMode === "batch"
                    ? "Drop or browse multiple essays into Batch Queue"
                    : "Drop or browse 1 file — or multi-select page photos"}
                </div>
                <div className="text-[10px] text-slate-400">
                  {inputMode === "batch"
                    ? "Each file becomes 1 queued student entry · Or queue multi-page essays from Single Essay"
                    : "Supports .png, .jpg, .jfif, .webp, .bmp, .tiff, .pdf, .docx, .txt, .md"}
                </div>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                inputMode === "batch" ? "bg-cyan-500/20 text-cyan-200" : "bg-purple-500/20 text-purple-200"
              }`}
            >
              Browse
            </span>
          </button>

          {/* Compact Rubric & Assignment Selectors (shared across Single & Batch) */}
          {(() => {
            const preMedRubrics = rubrics.filter(isPreMedRubric);
            const chemPhdRubrics = rubrics.filter(isChemPhdRubric);
            const generalRubrics = rubrics.filter((r) => !isPreMedRubric(r) && !isChemPhdRubric(r) && r.is_builtin);
            const customRubrics = rubrics.filter((r) => !isPreMedRubric(r) && !isChemPhdRubric(r) && !r.is_builtin);
            const activeRubric = rubrics.find((r) => r.id === rubricId);
            const activeIsPreMed = activeRubric ? isPreMedRubric(activeRubric) : false;
            const activeIsChemPhd = activeRubric ? isChemPhdRubric(activeRubric) : false;
            return (
              <>
                <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                  <select
                    value={rubricId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setRubricId(nextId);
                      const picked = rubrics.find((r) => r.id === nextId);
                      if (picked && isPreMedRubric(picked)) {
                        setGradeLevel("Pre-Med / Medical School Admissions");
                      } else if (picked && isChemPhdRubric(picked)) {
                        setGradeLevel("Chem PhD / Graduate Research");
                      }
                    }}
                    aria-label="Rubric"
                    className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  >
                    {generalRubrics.length > 0 && (
                      <optgroup label="General Writing & AP / College">
                        {generalRubrics.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.total_points} pts)
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {preMedRubrics.length > 0 && (
                      <optgroup label="Pre-Med & Medical School Admissions">
                        {preMedRubrics.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.total_points} pts)
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {chemPhdRubrics.length > 0 && (
                      <optgroup label="Chem PhD & Graduate Research">
                        {chemPhdRubrics.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.total_points} pts)
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {customRubrics.length > 0 && (
                      <optgroup label="Custom Rubrics">
                        {customRubrics.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.total_points} pts)
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                  <select
                    value={assignmentId}
                    onChange={(e) => {
                      const aid = e.target.value;
                      setAssignmentId(aid);
                      const found = assignments.find((a) => String(a.id) === aid);
                      if (found) {
                        setRubricId(found.rubric_id);
                        setGradeLevel(found.grade_level || "Middle School (6-8)");
                        if (found.class_period && !classPeriod.trim()) setClassPeriod(found.class_period);
                        if (found.prompt_text) setPromptText(found.prompt_text);
                      }
                    }}
                    aria-label="Assignment"
                    className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  >
                    <option value="">Standalone Practice (No Assignment)</option>
                    {assignments
                      .filter((a) => !a.is_archived)
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                  </select>
                </div>
                {activeIsPreMed && activeRubric && (
                  <div
                    data-inkwell-premed-banner="true"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-500/40 bg-teal-950/25 px-3 py-2 text-[11px] text-teal-100"
                  >
                    <span className="inline-flex items-center gap-1.5 font-bold text-teal-300">
                      PRE-MED / MEDICAL SCHOOL ADMISSIONS
                    </span>
                    <span className="text-slate-200">
                      {PREMED_RUBRIC_GUIDES[activeRubric.id] || activeRubric.description}
                    </span>
                  </div>
                )}
                {activeIsChemPhd && activeRubric && (
                  <div
                    data-inkwell-chemphd-banner="true"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-500/40 bg-orange-950/25 px-3 py-2 text-[11px] text-orange-100"
                  >
                    <span className="inline-flex items-center gap-1.5 font-bold text-orange-300">
                      CHEM PHD / GRADUATE RESEARCH
                    </span>
                    <span className="text-slate-200">
                      {CHEMPHD_RUBRIC_GUIDES[activeRubric.id] || activeRubric.description}
                    </span>
                  </div>
                )}
              </>
            );
          })()}

          {inputMode === "single" ? (
            <>
              {stagedPages.length > 0 && (
                <div className="rounded-xl border border-purple-500/35 bg-slate-950/90 p-2.5 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-purple-200">
                        Single Essay · {stagedPages.length} {stagedPages.length === 1 ? "Page" : "Pages"} Staged
                      </span>
                      {pagesCombined && (
                        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Combined ✓
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        onClick={() => addPageRef.current?.click()}
                        disabled={extracting || stagedPages.length >= 12}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                      >
                        <Plus className="h-3 w-3" />
                        Add
                      </button>
                      <button
                        onClick={() => handleTranscribeStaged(false)}
                        disabled={extracting}
                        className="inline-flex items-center gap-1 rounded-lg bg-purple-600 px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-purple-500 disabled:opacity-50"
                      >
                        {extracting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3" />}
                        {extracting
                          ? "Combining..."
                          : `Transcribe ${stagedPages.length} ${stagedPages.length === 1 ? "Page" : "Pages"}`}
                      </button>
                      {essayText.trim().length > 0 && !pagesCombined && (
                        <button
                          onClick={() => handleTranscribeStaged(true)}
                          disabled={extracting}
                          className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-50"
                        >
                          Append
                        </button>
                      )}
                      <button
                        onClick={clearStagedPages}
                        disabled={extracting}
                        className="rounded-lg border border-slate-700 px-2 py-0.5 text-[11px] text-slate-400 hover:text-white disabled:opacity-50"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {stagedPages.map((p, idx) => (
                      <div key={p.id} className="flex flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
                        <div className="relative h-14 w-full bg-slate-950 flex items-center justify-center">
                          {p.previewUrl ? (
                            <img
                              src={p.previewUrl}
                              alt={p.file.name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <FileText className="h-5 w-5 text-slate-400" />
                          )}
                          <span className="absolute left-1 top-1 rounded bg-black/75 px-1 py-0.5 text-[9px] font-bold text-white">
                            Page {idx + 1}
                          </span>
                          <button
                            onClick={() => removeStagedPage(p.id)}
                            disabled={extracting}
                            aria-label={`Remove ${p.file.name}`}
                            className="absolute right-1 top-1 rounded bg-black/75 p-0.5 text-slate-300 hover:text-rose-300"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-1 px-1.5 py-0.5 text-[10px]">
                          <span className="truncate text-slate-300" title={p.file.name}>
                            {p.file.name}
                          </span>
                          <div className="flex shrink-0 items-center">
                            <button
                              onClick={() => moveStagedPage(idx, -1)}
                              disabled={extracting || idx === 0}
                              title="Move earlier"
                              className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
                            >
                              <ArrowLeft className="h-2.5 w-2.5" />
                            </button>
                            <button
                              onClick={() => moveStagedPage(idx, 1)}
                              disabled={extracting || idx === stagedPages.length - 1}
                              title="Move later"
                              className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-30"
                            >
                              <ArrowRight className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detectBanner && (
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/25 px-3 py-1.5 text-[11px] text-cyan-200">
                  Auto-detected: <span className="font-semibold">{detectBanner}</span>
                </div>
              )}

              {/* Compact Title / Student / Period Row */}
              <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Essay Title"
                  className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Student (optional)"
                  className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
                <input
                  type="text"
                  value={classPeriod}
                  onChange={(e) => setClassPeriod(e.target.value)}
                  placeholder="Period (optional)"
                  className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>

              {/* Collapsible Options (Grade Level, Canvas ID, Prompt, Local AI) */}
              <div className="rounded-xl border border-slate-800/90 bg-slate-950/60">
                <button
                  type="button"
                  onClick={() => setShowOptions((prev) => !prev)}
                  className="flex min-h-[36px] w-full items-center justify-between px-3 py-2 text-xs text-slate-300 hover:text-white"
                >
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {showOptions ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    Grading Options
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {gradeLevel} · {forceLocal ? "Local Ollama" : "Hybrid AI"}
                    {promptText.trim() ? " · Prompt" : ""}
                  </span>
                </button>
                {showOptions && (
                  <div className="border-t border-slate-800/80 p-2.5 space-y-2 text-xs">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <select
                        value={gradeLevel}
                        onChange={(e) => setGradeLevel(e.target.value)}
                        className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                      >
                        {GRADE_LEVELS.map((gl) => (
                          <option key={gl} value={gl}>
                            {gl}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={canvasStudentId}
                        onChange={(e) => setCanvasStudentId(e.target.value)}
                        placeholder="Canvas / SIS ID (optional)"
                        className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                      />
                    </div>
                    <input
                      type="text"
                      value={promptText}
                      onChange={(e) => setPromptText(e.target.value)}
                      placeholder="Assignment prompt / question (optional)"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                    />
                    <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-[11px] text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={forceLocal}
                        onChange={(e) => setForceLocal(e.target.checked)}
                        className="accent-purple-500"
                      />
                      <span>Force Local Ollama (Private / Offline AI)</span>
                    </label>
                  </div>
                )}
              </div>

              {/* Compact Essay Draft Textarea */}
              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Essay Draft</span>
                  <div className="flex items-center gap-2">
                    <span>{wordCount} words</span>
                    <button
                      type="button"
                      onClick={() => setDraftExpanded((prev) => !prev)}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      {draftExpanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                      {draftExpanded ? "Compact" : "Expand"}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={draftExpanded ? 11 : 5}
                  value={essayText}
                  onChange={(e) => setEssayText(e.target.value)}
                  placeholder="Paste essay draft or upload files / multi-page photos above..."
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs leading-relaxed text-white placeholder:text-slate-500"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2 text-xs text-rose-200">{error}</div>
              )}

              {/* Compact Bottom Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-2 text-[11px]">
                  {essayText.trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setEssayText("");
                        setDetectBanner("");
                        setError("");
                      }}
                      className="text-slate-400 hover:text-slate-200"
                    >
                      Clear draft
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleQueueCurrentDraft}
                    disabled={grading || extracting || (essayText.trim().length < 15 && stagedPages.length === 0)}
                    title="Send this draft (or staged pages) to Batch Queue and clear editor for the next student"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Queue
                  </button>
                  <button
                    type="button"
                    onClick={handleGrade}
                    disabled={grading || extracting}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-purple-500 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-400 disabled:opacity-50"
                  >
                    {grading || extracting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                    {gradingStage === "transcribing"
                      ? `Transcribing ${stagedPages.length} ${stagedPages.length === 1 ? "page" : "pages"}...`
                      : gradingStage === "grading"
                      ? "Grading..."
                      : stagedPages.length > 0 && !pagesCombined
                      ? `Transcribe & Grade (${stagedPages.length} ${stagedPages.length === 1 ? "Page" : "Pages"})`
                      : "Grade Essay"}
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Batch Queue Mode */
            <div className="space-y-3 text-xs">
              {error && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2 text-xs text-rose-200">{error}</div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
                  <Layers className="h-3.5 w-3.5" />
                  <span>{batchQueue.length} Queued {batchQueue.length === 1 ? "Essay" : "Essays"}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {doneBatchSubs.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => openPrintableStudentReports(doneBatchSubs)}
                        className="min-h-[30px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        Print ({doneBatchSubs.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadCanvasGradebookCsv(doneBatchSubs)}
                        className="min-h-[30px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        Canvas CSV
                      </button>
                      {onOpenReviewQueue && (
                        <button
                          type="button"
                          data-inkwell-review-batch-btn="true"
                          onClick={() =>
                            onOpenReviewQueue({
                              unreviewedOnly: true,
                              assignmentId: assignmentId || undefined,
                              focusSubmissionId: doneBatchSubs[0]?.id,
                            })
                          }
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-amber-400/55 bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-100 hover:bg-amber-500/30"
                        >
                          Review Batch in Queue →
                        </button>
                      )}
                    </>
                  )}
                  {readyBatchCount >= 2 && (
                    <button
                      type="button"
                      onClick={handleCombineBatchAsOne}
                      disabled={batchRunning}
                      title="Merge ready queue items into a single essay draft"
                      className="min-h-[30px] rounded-lg border border-purple-500/40 bg-purple-500/15 px-2.5 py-1 text-[11px] font-semibold text-purple-200 hover:bg-purple-500/25 disabled:opacity-50"
                    >
                      Combine as 1 Essay
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRunBatch}
                    disabled={batchRunning || readyBatchCount === 0}
                    className="min-h-[30px] rounded-lg bg-cyan-500 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                  >
                    {batchRunning ? "Grading..." : `Grade ${readyBatchCount} Ready`}
                  </button>
                  {batchQueue.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setBatchQueue([])}
                      disabled={batchRunning}
                      className="min-h-[30px] rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {batchRunning && batchProgress && (
                <div
                  data-inkwell-batch-progress="true"
                  className="rounded-xl border border-cyan-500/35 bg-cyan-950/20 p-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-cyan-200 truncate">
                      Grading {batchProgress.current} of {batchProgress.total}
                      {batchProgress.label ? ` — ${batchProgress.label}` : ""}...
                    </span>
                    <span className="font-mono text-cyan-300">
                      {Math.round((batchProgress.current / Math.max(1, batchProgress.total)) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-cyan-400 transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((batchProgress.current / Math.max(1, batchProgress.total)) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {batchQueue.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 py-8 text-center text-xs text-slate-400">
                  No essays queued yet. Drop multiple student files above, or build a multi-page photo essay in <strong className="text-slate-200">Single Essay</strong> and click <strong className="text-cyan-200">+ Queue</strong>.
                </div>
              ) : (
                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                  {batchQueue.map((item) => (
                    <div
                      key={item.id}
                      data-inkwell-batch-item={item.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/85 p-2.5 space-y-1.5"
                    >
                      {item.status === "ready" ? (
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-12 items-center">
                          <input
                            type="text"
                            aria-label="Queued essay title"
                            disabled={batchRunning}
                            value={item.title}
                            onChange={(e) =>
                              setBatchQueue((p) =>
                                p.map((x) => (x.id === item.id ? { ...x, title: e.target.value } : x))
                              )
                            }
                            placeholder="Title"
                            className="sm:col-span-5 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white"
                          />
                          <input
                            type="text"
                            aria-label="Queued student name"
                            disabled={batchRunning}
                            value={item.student_name}
                            onChange={(e) =>
                              setBatchQueue((p) =>
                                p.map((x) => (x.id === item.id ? { ...x, student_name: e.target.value } : x))
                              )
                            }
                            placeholder="Student Name"
                            className="sm:col-span-4 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-white"
                          />
                          <input
                            type="text"
                            aria-label="Queued class period"
                            disabled={batchRunning}
                            value={item.class_period}
                            onChange={(e) =>
                              setBatchQueue((p) =>
                                p.map((x) => (x.id === item.id ? { ...x, class_period: e.target.value } : x))
                              )
                            }
                            placeholder="Period"
                            className="sm:col-span-3 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200"
                          />
                        </div>
                      ) : (
                        <div className="truncate font-semibold text-white">{item.title}</div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span>
                          {item.status === "ready"
                            ? `${item.word_count}w · ${item.filename}`
                            : `${item.student_name || "Unassigned"} · ${item.class_period || "No Period"} · ${item.word_count}w`}
                        </span>
                        <div className="flex items-center gap-2">
                          {item.status === "done" && item.submission ? (
                            <>
                              <button
                                type="button"
                                onClick={() => applyResult(item.submission!)}
                                className="rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300"
                              >
                                {item.submission.letter_grade} ({item.submission.overall_score}%) · View
                              </button>
                              <SendToScoopButton submissionId={item.submission.id} compact />
                            </>
                          ) : (
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                item.status === "grading"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : item.status === "error"
                                  ? "bg-rose-500/20 text-rose-300"
                                  : "bg-slate-800 text-slate-300"
                              }`}
                            >
                              {item.status}
                            </span>
                          )}
                          {!batchRunning && (
                            <button
                              type="button"
                              aria-label={`Remove ${item.title}`}
                              onClick={() => setBatchQueue((p) => p.filter((x) => x.id !== item.id))}
                              className="text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      {item.error && <div className="text-[11px] text-rose-400">{item.error}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Results, AI Usage Odds, Dual-Judge, Exports & Annotated Essay */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {!result ? (
            <div className="flex h-full min-h-[380px] items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
              Grade an essay, upload a batch of drafts, or load the Sample Essay in the editor to inspect rubric trait scoring, Annotated Line Edits, AI Usage Odds, Dual-Judge calibration, and Canvas/SpeedGrader exports.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Score & Export Toolbar */}
              <div className="rounded-2xl border border-purple-500/35 bg-slate-900/90 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-purple-300">
                      {result.rubric_name}
                      {result.student_name ? ` • ${result.student_name}` : ""}
                      {result.class_period ? ` (${result.class_period})` : ""} • {result.model_used}
                    </div>
                    <h3 className="text-xl font-bold text-white">{result.title}</h3>
                    <p className="mt-1 text-xs text-slate-300">{result.summary}</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/30 px-4 py-2 text-center">
                    <div className="text-2xl font-black text-emerald-300">{result.letter_grade}</div>
                    <div className="font-mono text-xs text-slate-200">
                      {result.earned_points} / {result.max_points} ({result.overall_score}%)
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleSaveOverrides}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-semibold text-emerald-200 hover:border-emerald-400/50"
                  >
                    <Save className="h-3.5 w-3.5 text-emerald-400" />
                    Save Overrides
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySpeedGrader}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-semibold text-cyan-200 hover:border-cyan-400/50"
                  >
                    {copiedFeedback ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <ClipboardCopy className="h-3.5 w-3.5 text-cyan-400" />}
                    {copiedFeedback ? "Copied SpeedGrader!" : "Copy SpeedGrader"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openPrintableStudentReports([result])}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-slate-500"
                  >
                    <Printer className="h-3.5 w-3.5 text-slate-400" />
                    Print Sheet
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadCanvasGradebookCsv([result])}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-slate-500"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-400" />
                    Canvas CSV
                  </button>
                  <SendToScoopButton submissionId={result.id} />
                </div>
              </div>

              {/* Result Mode Switcher */}
              <div
                data-inkwell-result-tabs="true"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 p-1.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    data-inkwell-result-tab="rubric"
                    onClick={() => setResultTab("rubric")}
                    className={`min-h-[32px] rounded-lg border px-3 py-1 font-semibold transition ${
                      resultTab === "rubric"
                        ? "border-purple-400/55 bg-purple-500/20 text-purple-100 shadow-sm"
                        : "border-transparent text-slate-300 hover:text-white"
                    }`}
                  >
                    Rubric &amp; Edits ({(result.line_edits || []).length})
                  </button>
                  <button
                    type="button"
                    data-inkwell-result-tab="essay"
                    onClick={() => setResultTab("essay")}
                    className={`min-h-[32px] rounded-lg border px-3 py-1 font-semibold transition ${
                      resultTab === "essay"
                        ? "border-amber-400/55 bg-amber-500/20 text-amber-100 shadow-sm"
                        : "border-transparent text-slate-300 hover:text-white"
                    }`}
                  >
                    Annotated Essay
                  </button>
                  <button
                    type="button"
                    data-inkwell-result-tab="ai"
                    onClick={() => setResultTab("ai")}
                    className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-3 py-1 font-semibold transition ${
                      resultTab === "ai"
                        ? "border-cyan-400/55 bg-cyan-500/20 text-cyan-100 shadow-sm"
                        : "border-transparent text-slate-300 hover:text-white"
                    }`}
                  >
                    <span>AI &amp; Judge</span>
                    {(result.ai_risk_level === "High" || result.ai_risk_level === "Elevated") && (
                      <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                        {Math.round(result.ai_risk_score)}%
                      </span>
                    )}
                  </button>
                </div>
                {appliedEditMsg && (
                  <span className="px-2 text-[11px] font-medium text-emerald-300">{appliedEditMsg}</span>
                )}
              </div>

              {resultTab === "rubric" && (
                <div className="space-y-4">
                  {/* Criterion Scores */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5 text-xs">
                    <div className="font-bold uppercase tracking-wider text-slate-300">
                      Analytic Trait Breakdown (Editable Overrides)
                    </div>
                    {(result.criteria_scores || []).map((c) => (
                      <div key={c.name} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-white">
                            {c.name} <span className="text-purple-300">({c.level_label})</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.5"
                              min={0}
                              max={c.max_points}
                              value={editingScores[c.name] ?? c.score}
                              onChange={(e) => setEditingScores((p) => ({ ...p, [c.name]: Number(e.target.value) }))}
                              className="w-16 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-right font-mono text-white"
                            />
                            <span className="text-slate-400">/ {c.max_points}</span>
                          </div>
                        </div>
                        <p className="mt-1 text-slate-300">{c.feedback}</p>
                      </div>
                    ))}
                  </div>

                  {/* Strengths & Revision Moves */}
                  {((result.strengths?.length || 0) > 0 || (result.improvements?.length || 0) > 0) && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                      <div className="rounded-2xl border border-emerald-500/25 bg-slate-900/80 p-4 space-y-1.5">
                        <div className="font-bold uppercase tracking-wider text-emerald-300">What Worked Well</div>
                        <ul className="space-y-1 text-slate-300 list-disc pl-4">
                          {(result.strengths || []).map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-2xl border border-amber-500/25 bg-slate-900/80 p-4 space-y-1.5">
                        <div className="font-bold uppercase tracking-wider text-amber-300">Next Revision Moves</div>
                        <ul className="space-y-1 text-slate-300 list-disc pl-4">
                          {(result.improvements || []).map((imp, i) => (
                            <li key={i}>{imp}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Line Edits */}
                  {(result.line_edits?.length || 0) > 0 && (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2 text-xs">
                      <div className="font-bold uppercase text-amber-300">Targeted Revision Edits</div>
                      {result.line_edits!.map((le, i) => (
                        <div key={i} className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-rose-300/90 line-through">{le.original}</div>
                            <button
                              type="button"
                              onClick={() => handleApplyLineEdit(le)}
                              className="shrink-0 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                            >
                              Apply to Draft
                            </button>
                          </div>
                          <div className="text-emerald-300">{le.suggestion}</div>
                          <div className="text-slate-400">Why: {le.reason}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Sample Revision Model */}
                  {result.sample_rewrite && (
                    <div className="rounded-2xl border border-purple-500/30 bg-purple-950/20 p-4 space-y-1.5 text-xs">
                      <div className="font-bold uppercase tracking-wider text-purple-300">Sample Revision Model</div>
                      <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{result.sample_rewrite}</p>
                    </div>
                  )}
                </div>
              )}

              {resultTab === "essay" && (
                <AnnotatedEssayView
                  essayText={result.essay_text || essayText}
                  lineEdits={result.line_edits}
                  flaggedExcerpts={result.ai_check?.flagged_excerpts}
                  onApplyLineEdit={handleApplyLineEdit}
                />
              )}

              {resultTab === "ai" && (
                <div className="space-y-4">
                  <AiUsageOddsCard
                    aiCheck={result.ai_check}
                    aiRiskLevel={result.ai_risk_level}
                    aiRiskScore={result.ai_risk_score}
                    onRerun={handleRerunAiCheck}
                  />
                  <DualJudgeCard
                    report={result.dual_judge}
                    onRun={!IS_STANDALONE ? handleDualJudge : undefined}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
