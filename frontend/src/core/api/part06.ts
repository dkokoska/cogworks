import { IS_STANDALONE, apiJson } from "./client";
import { offlineStore } from "../../standalone/offlineStore";

export const part06Api = {
  async narrateExplainerVideo(videoId: number): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("Gemini TTS narration requires the local CogWorks server.");
    return apiJson(`/api/videos/${videoId}/explainer/narrate`, { method: "POST" });
  },
  async renderExplainerVideo(videoId: number, sync = false): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("MP4 rendering requires the local CogWorks server.");
    return apiJson(`/api/videos/${videoId}/explainer/render`, {
      method: "POST",
      body: JSON.stringify({ sync }),
    });
  },
  async generateOmniClip(payload: {
    factory_id?: string;
    context_key?: string;
    context_title?: string;
    title: string;
    prompt: string;
    duration_sec?: number;
    resolution?: string;
    aspect_ratio?: string;
    confirm: boolean;
  }): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("Gemini Omni video generation requires the local CogWorks server.");
    return apiJson("/api/videos/omni/generate", { method: "POST", body: JSON.stringify(payload) });
  },

  // ── Scoop Publishing Studio ──
  async listScoopIssues(summary = false): Promise<import("../types").ScoopIssuesResponse> {
    if (IS_STANDALONE) return offlineStore.listScoopIssuesOffline();
    return apiJson(summary ? "/api/factories/scoop/issues?summary=true" : "/api/factories/scoop/issues");
  },
  async createScoopIssue(payload: {
    masthead?: string;
    tagline?: string;
    issue_label?: string;
    publish_date?: string;
    format_style?: "newspaper" | "magazine" | "newsletter";
    paper_theme?: "newsprint" | "cream" | "dark";
    accent_color?: string;
    font_scale?: "compact" | "standard" | "large";
  }): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.createScoopIssueOffline(payload);
    return apiJson("/api/factories/scoop/issues", { method: "POST", body: JSON.stringify(payload) });
  },
  async getScoopIssue(
    issueId: number,
    opts?: { summaryBodies?: boolean; hydrateSectionId?: number | "unassigned" | null }
  ): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.getScoopIssueOffline(issueId);
    const qs = new URLSearchParams();
    if (opts?.summaryBodies) qs.set("summary_bodies", "true");
    if (opts?.hydrateSectionId !== undefined && opts?.hydrateSectionId !== null) {
      qs.set("hydrate_section_id", String(opts.hydrateSectionId));
    }
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiJson(`/api/factories/scoop/issues/${issueId}${suffix}`);
  },
  async getScoopStory(storyId: number): Promise<import("../types").ScoopStory> {
    if (IS_STANDALONE) return offlineStore.getScoopStoryOffline(storyId);
    return apiJson(`/api/factories/scoop/stories/${storyId}`);
  },
  async createScoopSection(
    issueId: number,
    payload: {
      title: string;
      kicker?: string;
      subtitle?: string;
      accent_color?: string;
      target_pages?: number;
      start_on_recto?: boolean;
    }
  ): Promise<{ issue: import("../types").ScoopIssue; section: import("../types").ScoopSection }> {
    if (IS_STANDALONE) return offlineStore.createScoopSectionOffline(issueId, payload);
    return apiJson(`/api/factories/scoop/issues/${issueId}/sections`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async updateScoopSection(
    sectionId: number,
    payload: {
      title?: string;
      kicker?: string;
      subtitle?: string;
      accent_color?: string;
      target_pages?: number;
      start_on_recto?: boolean;
    }
  ): Promise<{ issue: import("../types").ScoopIssue; section: import("../types").ScoopSection }> {
    if (IS_STANDALONE) throw new Error("Section editing requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/sections/${sectionId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async deleteScoopSection(sectionId: number): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.deleteScoopSectionOffline(sectionId);
    return apiJson(`/api/factories/scoop/sections/${sectionId}`, { method: "DELETE" });
  },
  async reorderScoopSections(issueId: number, sectionIds: number[]): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.reorderScoopSectionsOffline(issueId, sectionIds);
    return apiJson(`/api/factories/scoop/issues/${issueId}/sections/reorder`, {
      method: "POST",
      body: JSON.stringify({ section_ids: sectionIds }),
    });
  },
  async updateScoopIssue(
    issueId: number,
    payload: {
      masthead?: string;
      tagline?: string;
      issue_label?: string;
      publish_date?: string;
      format_style?: "newspaper" | "magazine" | "newsletter";
      paper_theme?: "newsprint" | "cream" | "dark";
      accent_color?: string;
      font_scale?: "compact" | "standard" | "large";
      editors_letter?: string;
      colophon?: string;
      cover_page_enabled?: boolean;
      cover_teasers?: import("../types").ScoopCoverTeaser[];
      sidebar_widgets?: import("../types").ScoopSidebarWidget[];
    }
  ): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.updateScoopIssueOffline(issueId, payload);
    return apiJson(`/api/factories/scoop/issues/${issueId}`, { method: "PATCH", body: JSON.stringify(payload) });
  },
  async uploadScoopIssueLogo(issueId: number, file: File): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Masthead logo upload requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/logo`, { method: "POST", body: fd });
    if (!resp.ok) throw new Error(`Logo upload failed (HTTP ${resp.status})`);
    return (await resp.json()) as import("../types").ScoopIssue;
  },
  async uploadScoopIssueCover(issueId: number, file: File): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Cover image upload requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/cover-image`, { method: "POST", body: fd });
    if (!resp.ok) throw new Error(`Cover upload failed (HTTP ${resp.status})`);
    return (await resp.json()) as import("../types").ScoopIssue;
  },
  async deleteScoopIssueCover(issueId: number): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Cover removal requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/cover-image`, { method: "DELETE" });
  },
  async generateScoopIssueLogo(issueId: number, customPrompt = ""): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Gemini crest generation requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/generate-logo`, {
      method: "POST",
      body: JSON.stringify({ custom_prompt: customPrompt }),
    });
  },
  async deleteScoopIssueLogo(issueId: number): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Deleting logo requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/logo`, { method: "DELETE" });
  },
  async uploadScoopIssueMedia(
    issueId: number,
    files: File[],
    credit = ""
  ): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Media Tray upload requires the local CogWorks server.");
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    fd.append("credit", credit);
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/media`, { method: "POST", body: fd });
    if (!resp.ok) throw new Error(`Media upload failed (HTTP ${resp.status})`);
    return (await resp.json()) as import("../types").ScoopIssue;
  },
  async deleteScoopIssueMedia(issueId: number, assetId: number): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Deleting tray media requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/media/${assetId}`, { method: "DELETE" });
  },
  async applyScoopMediaToStory(storyId: number, assetId: number): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Applying tray media requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/apply-media`, {
      method: "POST",
      body: JSON.stringify({ asset_id: assetId }),
    });
  },
  async insertScoopMediaAsPhotoBox(
    issueId: number,
    assetId: number,
    colSpan = 1
  ): Promise<{ issue: import("../types").ScoopIssue; story: import("../types").ScoopStory }> {
    if (IS_STANDALONE) throw new Error("Inserting Photo Box requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/media/${assetId}/to-photo-box`, {
      method: "POST",
      body: JSON.stringify({ col_span: colSpan }),
    });
  },
  async duplicateScoopIssue(issueId: number): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.duplicateScoopIssueOffline(issueId);
    return apiJson(`/api/factories/scoop/issues/${issueId}/duplicate`, { method: "POST" });
  },
  async deleteScoopIssue(issueId: number): Promise<{ ok: boolean; deleted_id: number }> {
    if (IS_STANDALONE) return offlineStore.deleteScoopIssueOffline(issueId);
    return apiJson(`/api/factories/scoop/issues/${issueId}`, { method: "DELETE" });
  },
  async listScoopInkwellCandidates(params?: {
    assignment_id?: number;
    q?: string;
  }): Promise<{ assignments: import("../types").ScoopInkwellAssignment[]; submissions: import("../types").ScoopInkwellCandidate[] }> {
    if (IS_STANDALONE) return { assignments: [], submissions: [] };
    const qs = new URLSearchParams();
    if (params?.assignment_id !== undefined) qs.set("assignment_id", String(params.assignment_id));
    if (params?.q) qs.set("q", params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiJson(`/api/factories/scoop/inkwell/candidates${suffix}`);
  },
  async importScoopFromInkwell(
    issueId: number,
    payload: { submission_ids: number[]; slot?: string; kicker?: string; clean_headers?: boolean; section_id?: number | null }
  ): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Inkwell SQLite import requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/stories/from-inkwell`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async importScoopBulkDocuments(
    issueId: number,
    files: File[],
    opts?: {
      splitMode?: "auto" | "single" | "h1" | "h2";
      createSectionsFromFiles?: boolean;
      sectionId?: number | null;
      byline?: string;
      cleanHeaders?: boolean;
    }
  ): Promise<{ issue: import("../types").ScoopIssue; imported_stories: number; created_sections: number; skipped_files: string[] }> {
    if (IS_STANDALONE) throw new Error("Bulk document import requires the local CogWorks server.");
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    fd.append("split_mode", opts?.splitMode ?? "auto");
    fd.append("create_sections_from_files", opts?.createSectionsFromFiles ? "true" : "false");
    if (opts?.sectionId !== undefined && opts?.sectionId !== null) {
      fd.append("section_id", String(opts.sectionId));
    }
    fd.append("byline", opts?.byline ?? "Staff Writer");
    fd.append("clean_headers", opts?.cleanHeaders === false ? "false" : "true");
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/documents/import-bulk`, {
      method: "POST",
      body: fd,
    });
    if (!resp.ok) {
      let detail = `Bulk import failed (HTTP ${resp.status})`;
      try {
        const j = await resp.json();
        if (j?.detail) detail = String(j.detail);
      } catch {
        // ignore
      }
      throw new Error(detail);
    }
    return (await resp.json()) as {
      issue: import("../types").ScoopIssue;
      imported_stories: number;
      created_sections: number;
      skipped_files: string[];
    };
  },
  async createScoopStory(
    issueId: number,
    payload: {
      slot?: string;
      section_id?: number | null;
      editorial_status?: import("../types").ScoopEditorialStatus;
      target_pages?: number;
      kicker?: string;
      headline: string;
      subhead?: string;
      byline?: string;
      dateline?: string;
      pull_quote?: string;
      body: string;
    }
  ): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.createScoopStoryOffline(issueId, payload);
    return apiJson(`/api/factories/scoop/issues/${issueId}/stories`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async uploadScoopTextStory(
    issueId: number,
    file: File,
    byline = "Guest Contributor",
    cleanHeaders = true
  ): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Document/Photo import requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    const resp = await fetch(
      `/api/factories/scoop/issues/${issueId}/stories/upload-text?byline=${encodeURIComponent(byline)}&clean_headers=${cleanHeaders ? "true" : "false"}`,
      {
        method: "POST",
        body: fd,
      }
    );
    if (!resp.ok) {
      let detail = `Upload failed (HTTP ${resp.status})`;
      try {
        const errJson = (await resp.json()) as { detail?: string };
        if (errJson?.detail) detail = errJson.detail;
      } catch {
        // ignore parse errors
      }
      throw new Error(detail);
    }
    return (await resp.json()) as import("../types").ScoopIssue;
  },
  async updateScoopStory(
    storyId: number,
    payload: {
      slot?: string;
      kicker?: string;
      headline?: string;
      subhead?: string;
      byline?: string;
      dateline?: string;
      pull_quote?: string;
      body?: string;
      image_layout?: "banner" | "float_left" | "float_right" | "bottom";
      image_caption?: string;
      image_credit?: string;
      image_fit?: "cover" | "contain";
      image_position?: "top" | "center" | "bottom";
      image_height?: number;
      col_span?: number;
      text_columns?: number;
      box_height?: number;
      page_break_before?: boolean;
      section_id?: number | null;
      clear_section?: boolean;
      editorial_status?: import("../types").ScoopEditorialStatus;
      target_pages?: number;
    }
  ): Promise<import("../types").ScoopStory> {
    if (IS_STANDALONE) return offlineStore.updateScoopStoryOffline(storyId, payload);
    return apiJson(`/api/factories/scoop/stories/${storyId}`, { method: "PATCH", body: JSON.stringify(payload) });
  },
  async reorderScoopStories(issueId: number, storyIds: number[]): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) return offlineStore.reorderScoopStoriesOffline(issueId, storyIds);
    return apiJson(`/api/factories/scoop/issues/${issueId}/reorder`, {
      method: "POST",
      body: JSON.stringify({ story_ids: storyIds }),
    });
  },
  async autoLayoutScoopIssue(
    issueId: number,
    keepCurrentLead = true
  ): Promise<import("../types").ScoopAutoLayoutResponse> {
    if (IS_STANDALONE) throw new Error("Auto-Layout requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/auto-layout`, {
      method: "POST",
      body: JSON.stringify({ keep_current_lead: keepCurrentLead }),
    });
  },
  async restoreScoopLayout(
    issueId: number,
    stories: import("../types").ScoopLayoutSnapshotItem[]
  ): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Restoring layout requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/restore-layout`, {
      method: "POST",
      body: JSON.stringify({ stories }),
    });
  },
  async deleteScoopStory(storyId: number): Promise<{ ok: boolean }> {
    if (IS_STANDALONE) return offlineStore.deleteScoopStoryOffline(storyId);
    return apiJson(`/api/factories/scoop/stories/${storyId}`, { method: "DELETE" });
  },
  async uploadScoopStoryImage(storyId: number, file: File, caption = ""): Promise<import("../types").ScoopStory> {
    if (IS_STANDALONE) throw new Error("Image upload requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    const resp = await fetch(
      `/api/factories/scoop/stories/${storyId}/image?caption=${encodeURIComponent(caption)}`,
      { method: "POST", body: fd }
    );
    if (!resp.ok) throw new Error(`Image upload failed (HTTP ${resp.status})`);
    return (await resp.json()) as import("../types").ScoopStory;
  },
  async generateScoopStoryArt(
    storyId: number,
    payload: { custom_prompt?: string; style_hint?: string; caption?: string } = {}
  ): Promise<import("../types").ScoopStory> {
    if (IS_STANDALONE) throw new Error("Gemini illustration requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/generate-art`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async deleteScoopStoryImage(storyId: number): Promise<import("../types").ScoopStory> {
    if (IS_STANDALONE) throw new Error("Deleting cached image requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/image`, { method: "DELETE" });
  },
  async insertScoopPhotoBox(
    issueId: number,
    file: File,
    opts: { caption?: string; credit?: string; kicker?: string; col_span?: number } = {}
  ): Promise<{ issue: import("../types").ScoopIssue; story: import("../types").ScoopStory }> {
    if (IS_STANDALONE) throw new Error("Inserting a photo requires the local CogWorks server.");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("caption", opts.caption ?? "");
    fd.append("credit", opts.credit ?? "");
    fd.append("kicker", opts.kicker ?? "PHOTO");
    fd.append("col_span", String(opts.col_span ?? 1));
    const resp = await fetch(`/api/factories/scoop/issues/${issueId}/stories/insert-photo`, {
      method: "POST",
      body: fd,
    });
    if (!resp.ok) {
      let detail = `Photo upload failed (HTTP ${resp.status})`;
      try {
        const j = await resp.json();
        if (j?.detail) detail = String(j.detail);
      } catch {
        // ignore parse failure
      }
      throw new Error(detail);
    }
    return (await resp.json()) as { issue: import("../types").ScoopIssue; story: import("../types").ScoopStory };
  },
  async insertScoopPhotoArtBox(
    issueId: number,
    payload: { kicker?: string; caption?: string; credit?: string; custom_prompt: string; col_span?: number }
  ): Promise<{ issue: import("../types").ScoopIssue; story: import("../types").ScoopStory }> {
    if (IS_STANDALONE) throw new Error("Gemini illustration requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/stories/insert-photo-ai`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async transferScoopStoryImage(
    storyId: number,
    targetStoryId: number,
    mode: "move" | "copy" | "swap" = "move"
  ): Promise<import("../types").ScoopIssue> {
    if (IS_STANDALONE) throw new Error("Moving or copying photos requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/transfer-image`, {
      method: "POST",
      body: JSON.stringify({ target_story_id: targetStoryId, mode }),
    });
  },
  async detachScoopStoryImage(
    storyId: number,
    keepOriginal = false
  ): Promise<{ issue: import("../types").ScoopIssue; story: import("../types").ScoopStory }> {
    if (IS_STANDALONE) throw new Error("Detaching a photo requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/detach-image`, {
      method: "POST",
      body: JSON.stringify({ keep_original: keepOriginal }),
    });
  },
  async aiPolishScoopStory(
    storyId: number,
    payload: { mode?: "headline_pack" | "copy_edit"; apply?: boolean } = {}
  ): Promise<import("../types").ScoopAiPolishResponse> {
    if (IS_STANDALONE) throw new Error("AI Managing Editor requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/stories/${storyId}/ai-polish`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async aiDraftScoopStory(
    issueId: number,
    payload: {
      headline: string;
      target_words?: number;
      slot?: string;
      kicker?: string;
      subhead?: string;
      angle_notes?: string;
    }
  ): Promise<import("../types").ScoopAiStoryDraftResponse> {
    if (IS_STANDALONE) throw new Error("AI Story Writer requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/stories/ai-draft`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async aiDraftScoopEditorsLetter(issueId: number): Promise<{ issue: import("../types").ScoopIssue; model_used: string }> {
    if (IS_STANDALONE) throw new Error("AI Managing Editor requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/ai-editors-letter`, { method: "POST" });
  },
  async exportScoopMarkdown(issueId: number): Promise<{ filename: string; markdown: string }> {
    if (IS_STANDALONE) return offlineStore.exportScoopMarkdownOffline(issueId);
    return apiJson(`/api/factories/scoop/issues/${issueId}/export/markdown`);
  },
  async exportScoopEmailHtml(issueId: number): Promise<{ filename: string; html: string }> {
    if (IS_STANDALONE) return offlineStore.exportScoopEmailHtmlOffline(issueId);
    return apiJson(`/api/factories/scoop/issues/${issueId}/export/email-html`);
  },
  async createScoopVideoBriefing(
    issueId: number,
    payload: { voice?: string; target_slides?: number } = {}
  ): Promise<import("../types").StudioVideoItem> {
    if (IS_STANDALONE) throw new Error("Video Briefing generation requires the local CogWorks server.");
    return apiJson(`/api/factories/scoop/issues/${issueId}/video-briefing`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
