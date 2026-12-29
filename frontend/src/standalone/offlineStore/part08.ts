import type { OfflineStoreSelf } from "./selfType";
import {
  embedded,
  evaluateBooleanBranch,
  evaluateCallStack,
  evaluateCarbonThermohaline,
  evaluateCollectionOps,
  evaluateConic,
  evaluateCoriolisWeather,
  evaluateExecutionTrace,
  evaluatePlateTectonics,
  evaluateSeismicWaves,
  evaluateSpatial3D,
  evaluateTriangle,
  evaluateUnitCircle,
} from "./core";

export function makeOfflineStorePart08(_self: () => OfflineStoreSelf) {
  return {
  checkDesignQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getDesignCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getGeometryCurriculum(): import("../../core/types").GeometryCurriculum {
    const emb = (embedded as Record<string, any>).geometry?.curriculum;
    if (emb) return emb as import("../../core/types").GeometryCurriculum;
    return {
      factory_id: "geometry",
      title: "Visual Geometry, Trigonometry & Spatial Intuition",
      subtitle: "",
      units: [],
      labs: [],
      unit_circle_presets: [],
      triangle_presets: [],
      conics_presets: [],
      spatial_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateGeometryUnitCircleOffline(payload?: { angle_deg?: number; radius?: number; freq?: number }): import("../../core/types").GeometryUnitCircleResult {
    return evaluateUnitCircle({
      angleDeg: payload?.angle_deg,
      radius: payload?.radius,
      freq: payload?.freq,
    });
  },
  evaluateGeometryTriangleOffline(payload?: { side_a?: number; side_b?: number; angle_c_deg?: number }): import("../../core/types").GeometryTriangleResult {
    return evaluateTriangle({
      sideA: payload?.side_a,
      sideB: payload?.side_b,
      angleCDeg: payload?.angle_c_deg,
    });
  },
  evaluateGeometryConicsOffline(payload?: { eccentricity?: number; semi_latus?: number }): import("../../core/types").GeometryConicResult {
    return evaluateConic({
      eccentricity: payload?.eccentricity,
      semiLatus: payload?.semi_latus,
    });
  },
  evaluateGeometrySpatialOffline(payload?: { shape?: "cube" | "sphere" | "cone" | "pyramid"; scale_k?: number; yaw_deg?: number; pitch_deg?: number }): import("../../core/types").GeometrySpatialResult {
    return evaluateSpatial3D({
      shape: payload?.shape,
      scaleK: payload?.scale_k,
      yawDeg: payload?.yaw_deg,
      pitchDeg: payload?.pitch_deg,
    });
  },
  checkGeometryQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getGeometryCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getCodingCurriculum(): import("../../core/types").CodingCurriculum {
    const emb = (embedded as Record<string, any>).coding?.curriculum;
    if (emb) return emb as import("../../core/types").CodingCurriculum;
    return {
      factory_id: "coding",
      title: "Programming Foundations & How Code Runs",
      subtitle: "",
      units: [],
      labs: [],
      exec_presets: [],
      stack_presets: [],
      logic_presets: [],
      collections_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateCodingExecOffline(payload?: { program_id?: "sum_loop" | "alias_mutation" | "fizz_filter" | "binary_halving"; n_value?: number; step_limit?: number }): import("../../core/types").CodingExecResult {
    return evaluateExecutionTrace({
      programId: payload?.program_id,
      nValue: payload?.n_value,
      stepLimit: payload?.step_limit,
    });
  },
  evaluateCodingStackOffline(payload?: { mode?: "factorial" | "fibonacci" | "countdown_bug" | "power_fast"; n_arg?: number; memoize?: boolean }): import("../../core/types").CodingStackResult {
    return evaluateCallStack({
      mode: payload?.mode,
      nArg: payload?.n_arg,
      memoize: payload?.memoize,
    });
  },
  evaluateCodingLogicOffline(payload?: { cond_a?: boolean; cond_b?: boolean; cond_c?: boolean; op_mode?: "and_guard" | "or_fallback" | "demorgan_not" | "nested_elif" }): import("../../core/types").CodingLogicResult {
    return evaluateBooleanBranch({
      condA: payload?.cond_a,
      condB: payload?.cond_b,
      condC: payload?.cond_c,
      opMode: payload?.op_mode,
    });
  },
  evaluateCodingCollectionsOffline(payload?: { structure?: "array" | "hashmap" | "linked_list"; size_n?: number; lookup_mode?: "by_index" | "by_value_search" | "insert_front" | "key_lookup" }): import("../../core/types").CodingCollectionResult {
    return evaluateCollectionOps({
      structure: payload?.structure,
      sizeN: payload?.size_n,
      lookupMode: payload?.lookup_mode,
    });
  },
  checkCodingQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getCodingCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getGeoscienceCurriculum(): import("../../core/types").GeoscienceCurriculum {
    const emb = (embedded as Record<string, any>).geoscience?.curriculum;
    if (emb) return emb as import("../../core/types").GeoscienceCurriculum;
    return {
      factory_id: "geoscience",
      title: "Earth Science, Geology & Weather Systems",
      subtitle: "",
      units: [],
      labs: [],
      plate_presets: [],
      seismic_presets: [],
      atmosphere_presets: [],
      climate_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateGeosciencePlatesOffline(payload?: { boundary_type?: "convergent_subduction" | "convergent_collision" | "divergent_ridge" | "transform_fault"; speed_cm_yr?: number; age_myr?: number }): import("../../core/types").GeosciencePlateResult {
    return evaluatePlateTectonics({
      boundaryType: payload?.boundary_type,
      speedCmYr: payload?.speed_cm_yr,
      ageMyr: payload?.age_myr,
    });
  },
  evaluateGeoscienceSeismicOffline(payload?: { epicenter_km?: number; magnitude_mw?: number; core_angle_deg?: number }): import("../../core/types").GeoscienceSeismicResult {
    return evaluateSeismicWaves({
      epicenterKm: payload?.epicenter_km,
      magnitudeMw: payload?.magnitude_mw,
      coreAngleDeg: payload?.core_angle_deg,
    });
  },
  evaluateGeoscienceAtmosphereOffline(payload?: { latitude_deg?: number; wind_speed_ms?: number; mountain_height_km?: number; sea_temp_c?: number }): import("../../core/types").GeoscienceAtmosphereResult {
    return evaluateCoriolisWeather({
      latitudeDeg: payload?.latitude_deg,
      windSpeedMs: payload?.wind_speed_ms,
      mountainHeightKm: payload?.mountain_height_km,
      seaTempC: payload?.sea_temp_c,
    });
  },
  evaluateGeoscienceClimateOffline(payload?: { co2_ppm?: number; albedo?: number; freshwater_melt?: number }): import("../../core/types").GeoscienceClimateResult {
    return evaluateCarbonThermohaline({
      co2Ppm: payload?.co2_ppm,
      albedo: payload?.albedo,
      freshwaterMelt: payload?.freshwater_melt,
    });
  },
  checkGeoscienceQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getGeoscienceCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  listVideosOffline(params?: { factory_id?: string; context_key?: string; kind?: string; q?: string }): import("../../core/types").VideoListResponse {
    const key = "cogworks_offline_videos_v1";
    let items: import("../../core/types").StudioVideoItem[] = [];
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) items = JSON.parse(raw) || [];
    } catch {
      items = [];
    }
    const counts: Record<string, number> = {};
    for (const v of items) counts[v.factory_id] = (counts[v.factory_id] || 0) + 1;
    let filtered = items;
    if (params?.factory_id && params.factory_id !== "all") filtered = filtered.filter((v) => v.factory_id === params.factory_id);
    if (params?.context_key && params.context_key !== "all") filtered = filtered.filter((v) => v.context_key === params.context_key);
    if (params?.kind && params.kind !== "all") filtered = filtered.filter((v) => v.kind === params.kind);
    if (params?.q) {
      const q = params.q.toLowerCase();
      filtered = filtered.filter((v) => v.title.toLowerCase().includes(q) || v.description.toLowerCase().includes(q));
    }
    return {
      videos: filtered,
      counts_by_factory: counts,
      total: items.length,
      capabilities: {
        has_gemini_key: false,
        has_ffmpeg: false,
        tts_model: "gemini-3.8-flash-tts",
        tts_voices: ["Kore", "Puck", "Charon", "Fenrir", "Aoede", "Leda"],
        omni_model: "gemini-omni-1.2-flash",
      },
    };
  },
  getVideoOffline(videoId: number): import("../../core/types").StudioVideoItem {
    const found = _self().listVideosOffline().videos.find((v) => v.id === videoId);
    if (!found) throw new Error("Video not found in offline cache.");
    return found;
  },
  addYoutubeVideoOffline(payload: { url: string; factory_id?: string; context_key?: string; context_title?: string; title?: string; notes?: string; start_seconds?: number }): import("../../core/types").StudioVideoItem {
    const m = payload.url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|^)([A-Za-z0-9_-]{11})/);
    if (!m) throw new Error("Invalid YouTube URL or ID.");
    const ytId = m[1];
    const items = _self().listVideosOffline().videos;
    const now = new Date().toISOString();
    const item: import("../../core/types").StudioVideoItem = {
      id: Date.now(),
      factory_id: payload.factory_id || "global",
      factory_name: payload.factory_id || "Media Library",
      context_key: payload.context_key || "general",
      context_title: payload.context_title || "",
      kind: "youtube",
      title: (payload.title || "").trim() || `YouTube Video (${ytId})`,
      description: payload.notes || "",
      source_url: `https://www.youtube.com/watch?v=${ytId}`,
      youtube_id: ytId,
      channel_name: "",
      thumbnail_url: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
      start_seconds: payload.start_seconds || 0,
      duration_seconds: 0,
      status: "ready",
      error_message: "",
      model_used: "",
      media_url: "",
      bookmarks: [],
      study: {},
      storyboard: {},
      youtube_meta: {},
      clip_config: {},
      created_at: now,
      updated_at: now,
    };
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify([item, ...items]));
    return item;
  },
  updateVideoOffline(videoId: number, patch: any): import("../../core/types").StudioVideoItem {
    const items = _self().listVideosOffline().videos;
    const idx = items.findIndex((v) => v.id === videoId);
    if (idx < 0) throw new Error("Video not found.");
    items[idx] = { ...items[idx], ...patch, updated_at: new Date().toISOString() };
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify(items));
    return items[idx];
  },
  deleteVideoOffline(videoId: number): { ok: boolean; deleted_id: number } {
    const items = _self().listVideosOffline().videos.filter((v) => v.id !== videoId);
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify(items));
    return { ok: true, deleted_id: videoId };
  },
  addVideoBookmarkOffline(videoId: number, payload: { seconds: number; label: string; note?: string }): import("../../core/types").StudioVideoItem {
    const items = _self().listVideosOffline().videos;
    const idx = items.findIndex((v) => v.id === videoId);
    if (idx < 0) throw new Error("Video not found.");
    const mins = Math.floor(payload.seconds / 60);
    const secs = payload.seconds % 60;
    const bm = { id: String(Date.now()), seconds: payload.seconds, timestamp: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`, label: payload.label, note: payload.note || "" };
    items[idx].bookmarks = [...items[idx].bookmarks, bm].sort((a, b) => a.seconds - b.seconds);
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify(items));
    return items[idx];
  },
  deleteVideoBookmarkOffline(videoId: number, bookmarkId: string): import("../../core/types").StudioVideoItem {
    const items = _self().listVideosOffline().videos;
    const idx = items.findIndex((v) => v.id === videoId);
    if (idx < 0) throw new Error("Video not found.");
    items[idx].bookmarks = items[idx].bookmarks.filter((b) => b.id !== bookmarkId);
    window.localStorage.setItem("cogworks_offline_videos_v1", JSON.stringify(items));
    return items[idx];
  },
  listScoopIssuesOffline(): import("../../core/types").ScoopIssuesResponse {
    const key = "cogworks_offline_scoop_v1";
    let issues: import("../../core/types").ScoopIssue[] = [];
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) issues = JSON.parse(raw) || [];
    } catch {
      issues = [];
    }
    if (issues.length === 0) {
      const now = new Date().toISOString();
      issues = [
        {
          id: 1,
          masthead: "The CogWorks Dispatch",
          tagline: "Essays, Dispatches & Ideas Worth Reading",
          issue_label: "Vol. 1 · Offline Edition",
          publish_date: new Date().toLocaleDateString(),
          format_style: "newspaper",
          paper_theme: "newsprint",
          accent_color: "#b91c1c",
          font_scale: "standard",
          editors_letter: "Run the local CogWorks server to pull essays straight from Inkwell and export print-ready HTML/PDF editions.",
          logo_url: "",
          colophon: "",
          sidebar_widgets: [],
          media_assets: [],
          is_builtin: true,
          story_count: 1,
          total_words: 32,
          stories: [
            {
              id: 101,
              issue_id: 1,
              source_kind: "external",
              inkwell_submission_id: null,
              slot: "lead",
              position: 0,
              kicker: "EDITORIAL DESK",
              headline: "Portable Broadsheet Preview Ready",
              subhead: "Compose newspapers, magazines, and newsletters anywhere.",
              byline: "Scoop Editorial Desk",
              dateline: "PORTABLE",
              pull_quote: "Great writing deserves a format readers want to linger in.",
              body: "This standalone preview lets you test Broadsheet Newspaper, Editorial Magazine, and Newsletter layouts offline.",
              image_url: "",
              image_layout: "banner",
              image_caption: "",
              image_credit: "",
              image_fit: "cover",
              image_position: "center",
              image_height: 0,
              col_span: 1,
              box_height: 0,
              page_break_before: false,
              word_count: 18,
              created_at: now,
              updated_at: now,
            },
          ],
          created_at: now,
          updated_at: now,
        },
      ];
      window.localStorage.setItem(key, JSON.stringify(issues));
    }
    return { issues, inkwell_count: 0, capabilities: { has_gemini_key: false, image_model: "gemini-nano-banana-2.1" } };
  },
  createScoopIssueOffline(payload: any): import("../../core/types").ScoopIssue {
    const issues = _self().listScoopIssuesOffline().issues;
    const now = new Date().toISOString();
    const created: import("../../core/types").ScoopIssue = {
      id: Date.now(),
      masthead: payload.masthead || "New Edition",
      tagline: payload.tagline || "",
      issue_label: payload.issue_label || "Vol. 1",
      publish_date: payload.publish_date || new Date().toLocaleDateString(),
      format_style: payload.format_style || "newspaper",
      paper_theme: payload.paper_theme || "newsprint",
      accent_color: payload.accent_color || "#b91c1c",
      font_scale: payload.font_scale || "standard",
      editors_letter: "",
      logo_url: "",
      colophon: "",
      sidebar_widgets: [],
      media_assets: [],
      is_builtin: false,
      story_count: 0,
      total_words: 0,
      stories: [],
      created_at: now,
      updated_at: now,
    };
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify([created, ...issues]));
    return created;
  },
  getScoopIssueOffline(issueId: number): import("../../core/types").ScoopIssue {
    const found = _self().listScoopIssuesOffline().issues.find((i) => i.id === issueId);
    if (!found) throw new Error("Issue not found.");
    return found;
  },
  updateScoopIssueOffline(issueId: number, patch: any): import("../../core/types").ScoopIssue {
    const issues = _self().listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    issues[idx] = { ...issues[idx], ...patch, updated_at: new Date().toISOString() };
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return issues[idx];
  },
  duplicateScoopIssueOffline(issueId: number): import("../../core/types").ScoopIssue {
    const issues = _self().listScoopIssuesOffline().issues;
    const src = issues.find((i) => i.id === issueId);
    if (!src) throw new Error("Issue not found.");
    const now = new Date().toISOString();
    const cloneId = Date.now();
    const cloned: import("../../core/types").ScoopIssue = {
      ...src,
      id: cloneId,
      issue_label: `${src.issue_label} (Copy)`,
      is_builtin: false,
      stories: (src.stories || []).map((st, idx) => ({ ...st, id: cloneId + idx + 1, issue_id: cloneId })),
      created_at: now,
      updated_at: now,
    };
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify([cloned, ...issues]));
    return cloned;
  },
  deleteScoopIssueOffline(issueId: number): { ok: boolean; deleted_id: number } {
    const issues = _self().listScoopIssuesOffline().issues.filter((i) => i.id !== issueId);
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return { ok: true, deleted_id: issueId };
  },
  createScoopStoryOffline(issueId: number, payload: any): import("../../core/types").ScoopIssue {
    const issues = _self().listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    const now = new Date().toISOString();
    const st: import("../../core/types").ScoopStory = {
      id: Date.now(),
      issue_id: issueId,
      source_kind: "external",
      inkwell_submission_id: null,
      slot: payload.slot || "feature",
      position: issues[idx].stories.length,
      kicker: payload.kicker || "FEATURE",
      headline: payload.headline,
      subhead: payload.subhead || "",
      byline: payload.byline || "Staff Writer",
      dateline: payload.dateline || "",
      pull_quote: payload.pull_quote || "",
      body: payload.body,
      image_url: "",
      image_layout: "banner",
      image_caption: "",
      image_credit: "",
      image_fit: "cover",
      image_position: "center",
      image_height: 0,
      col_span: 1,
      box_height: 0,
      page_break_before: false,
      word_count: (payload.body || "").split(/\s+/).filter(Boolean).length,
      created_at: now,
      updated_at: now,
    };
    issues[idx].stories = [...issues[idx].stories, st];
    issues[idx].story_count = issues[idx].stories.length;
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return issues[idx];
  },
  updateScoopStoryOffline(storyId: number, patch: any): import("../../core/types").ScoopStory {
    const issues = _self().listScoopIssuesOffline().issues;
    for (const iss of issues) {
      const idx = iss.stories.findIndex((s) => s.id === storyId);
      if (idx >= 0) {
        iss.stories[idx] = { ...iss.stories[idx], ...patch, updated_at: new Date().toISOString() };
        window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
        return iss.stories[idx];
      }
    }
    throw new Error("Story not found.");
  },
  getScoopStoryOffline(storyId: number): import("../../core/types").ScoopStory {
    const issues = _self().listScoopIssuesOffline().issues;
    for (const iss of issues) {
      const found = iss.stories.find((s) => s.id === storyId);
      if (found) return found;
    }
    throw new Error("Story not found.");
  },
  createScoopSectionOffline(
    issueId: number,
    payload: { title: string; kicker?: string; subtitle?: string; accent_color?: string; target_pages?: number; start_on_recto?: boolean }
  ): { issue: import("../../core/types").ScoopIssue; section: import("../../core/types").ScoopSection } {
    const issues = _self().listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    const existing = issues[idx].sections || [];
    const now = new Date().toISOString();
    const sec: import("../../core/types").ScoopSection = {
      id: Date.now(),
      issue_id: issueId,
      title: payload.title,
      kicker: payload.kicker || "SECTION",
      subtitle: payload.subtitle || "",
      position: existing.length,
      accent_color: payload.accent_color || "",
      target_pages: payload.target_pages || 0,
      start_on_recto: Boolean(payload.start_on_recto),
      created_at: now,
      updated_at: now,
    };
    issues[idx].sections = [...existing, sec];
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return { issue: issues[idx], section: sec };
  },
  deleteScoopSectionOffline(sectionId: number): import("../../core/types").ScoopIssue {
    const issues = _self().listScoopIssuesOffline().issues;
    for (const iss of issues) {
      if ((iss.sections || []).some((s) => s.id === sectionId)) {
        iss.sections = (iss.sections || []).filter((s) => s.id !== sectionId);
        iss.stories = iss.stories.map((st) => (st.section_id === sectionId ? { ...st, section_id: null } : st));
        window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
        return iss;
      }
    }
    throw new Error("Section not found.");
  },
  reorderScoopSectionsOffline(issueId: number, sectionIds: number[]): import("../../core/types").ScoopIssue {
    const issues = _self().listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    const byId = new Map((issues[idx].sections || []).map((s) => [s.id, s]));
    issues[idx].sections = sectionIds.map((id, pos) => ({ ...byId.get(id)!, position: pos })).filter(Boolean);
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return issues[idx];
  },
  reorderScoopStoriesOffline(issueId: number, storyIds: number[]): import("../../core/types").ScoopIssue {
    const issues = _self().listScoopIssuesOffline().issues;
    const idx = issues.findIndex((i) => i.id === issueId);
    if (idx < 0) throw new Error("Issue not found.");
    const byId = new Map(issues[idx].stories.map((s) => [s.id, s]));
    const ordered = storyIds.map((id, pos) => ({ ...byId.get(id)!, position: pos })).filter(Boolean);
    issues[idx].stories = ordered;
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return issues[idx];
  },
  deleteScoopStoryOffline(storyId: number): { ok: boolean } {
    const issues = _self().listScoopIssuesOffline().issues;
    for (const iss of issues) {
      iss.stories = iss.stories.filter((s) => s.id !== storyId);
      iss.story_count = iss.stories.length;
    }
    window.localStorage.setItem("cogworks_offline_scoop_v1", JSON.stringify(issues));
    return { ok: true };
  },
  exportScoopMarkdownOffline(issueId: number): { filename: string; markdown: string } {
    const iss = _self().getScoopIssueOffline(issueId);
    const md = `# ${iss.masthead}\n*${iss.tagline}*\n\n` + iss.stories.map((s) => `## ${s.headline}\n*By ${s.byline}*\n\n${s.body}`).join("\n\n---\n\n");
    return { filename: "scoop_issue.md", markdown: md };
  },
  exportScoopEmailHtmlOffline(issueId: number): { filename: string; html: string } {
    const iss = _self().getScoopIssueOffline(issueId);
    const body = iss.stories.map((s) => `<h2>${s.headline}</h2><p><em>By ${s.byline}</em></p><p>${s.body}</p>`).join("<hr/>");
    return { filename: "scoop_email.html", html: `<div style="max-width:600px;margin:0 auto;font-family:Georgia,serif;"><h1>${iss.masthead}</h1>${body}</div>` };
  },
  getPchemCurriculum(): import("../../core/types").PchemCurriculum {
    const emb = (embedded as Record<string, any>).pchem?.curriculum;
    if (emb) return emb as import("../../core/types").PchemCurriculum;
    return { factory_id: "pchem", title: "Physical Chemistry: Stat Mech, Quantum MOs & Dynamics", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], equations: [], thinkers: [], library: [] };
  },
  analyzePchemStatMechOffline(): import("../../core/types").PchemStatMechResult {
    return {
      molecule_id: "n2",
      molecule_name: "Nitrogen (N2)",
      temp_k: 300,
      pressure_atm: 1,
      q_trans_density_sci: "2.41e+25 m^-3",
      q_rot: 52.1,
      q_vib: 1.0,
      cv_trans_r: 1.5,
      cv_rot_r: 1.0,
      cv_vib_r: 0.0,
      cv_total_r: 2.5,
      classical_limit_r: 3.5,
      entropy_j_mol_k: 191.5,
      molar_volume_l: 24.6,
      lowest_theta_vib: 3374,
      vib_populations: [{ v: 0, energy_kj: 0, pct: 100 }],
      cv_curve: [],
      activation_dh_kj: 65,
      activation_ds_j: -45,
      activation_dg_kj: 78.5,
      eyring_prefactor_sci: "6.25e+12 s^-1",
      k_eyring_sci: "1.34e-01 s^-1",
      eyring_curve: [],
      intuition: "Run live CogWorks backend for full canonical partition curves and Eyring sweeps.",
    };
  },
  analyzePchemQuantumMoOffline(payload?: { mode?: "huckel" | "morse"; system_id?: string }): import("../../core/types").PchemQuantumMoResult {
    if (payload?.mode === "morse") {
      return { mode: "morse", de_ev: 4.5, alpha_a: 1.9, r_eq_a: 1.13, delta_r_a: 0.16, omega_e_ev: 0.25, anharmonicity_xe: 0.014, zpe_ev: 0.12, d0_ev: 4.38, bound_levels: [], potential_curve: [], fc_vertical_peak_v: 1, intuition: "Run live CogWorks backend for interactive Morse anharmonic levels." };
    }
    return { mode: "huckel", system_id: payload?.system_id || "benzene", system_name: "Benzene (C6H6)", n_atoms: 6, n_electrons: 6, cyclic: true, smiles: "c1ccccc1", aromaticity: "Aromatic (4n+2 = 6 pi e-)", total_pi_energy_beta: 8.0, delocalization_beta: 2.0, homo_lumo_gap_beta: 2.0, unpaired_electrons: 0, orbitals: [], intuition: "Run live CogWorks backend for full Huckel Frost circles & 2D structures." };
  },
  analyzePchemPhaseDynamicsOffline(payload?: { mode?: "phase" | "marcus" }): import("../../core/types").PchemPhaseDynamicsResult {
    if (payload?.mode === "marcus") {
      return { mode: "marcus", dg0_ev: -0.8, lambda_ev: 1.0, temp_et_k: 298, dg_act_ev: 0.01, q_star: 0.1, rel_log10_k: -0.17, regime: "Marcus Normal Region", parabolas: [], marcus_rate_curve: [], intuition: "Run live CogWorks backend for interactive Marcus parabola sweeps." };
    }
    return { mode: "phase", system_id: "eutectic_sn_pb", system_name: "Binary Eutectic Solder (Sn / Pb)", t_min: 410, t_max: 620, x_b: 0.65, temp_k: 490, region: "Two-Phase: Liquid + Solid beta", tie_line_left: 0.5, tie_line_right: 0.98, frac_left_pct: 68.8, frac_right_pct: 31.2, left_phase: "Liquid", right_phase: "Solid beta", curves: [], intuition: "Run live CogWorks backend for interactive binary phase tie-line computation." };
  },
  getInorgCurriculum(): import("../../core/types").InorgCurriculum {
    const emb = (embedded as Record<string, any>).inorg?.curriculum;
    if (emb) return emb as import("../../core/types").InorgCurriculum;
    return { factory_id: "inorg", title: "Inorganic, Symmetry & Organometallic Chemistry", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], equations: [], thinkers: [], library: [] };
  },
  analyzeInorgSymmetryOffline(): import("../../core/types").InorgSymmetryResult {
    return {
      molecule_id: "h2o",
      molecule_name: "Water (H2O)",
      formula: "H2O",
      point_group: "C2v",
      order_h: 4,
      elements: ["E", "C2(z)", "sigma_v(xz)", "sigma_v'(yz)"],
      has_inversion: false,
      is_polar: true,
      is_chiral: false,
      mutual_exclusion: false,
      ir_active_modes: "3 (2 A1 + 1 B2)",
      raman_active_modes: "3 (2 A1 + 1 B2)",
      flow_path: ["Non-linear", "Principal C2", "2 sigma_v -> C2v"],
      character_table: { classes: ["E", "C2", "sigma_v", "sigma_v'"], rows: [] },
      intuition: "Run live CogWorks backend for full character table projections.",
    };
  },
  analyzeInorgCftOffline(): import("../../core/types").InorgCftResult {
    return {
      d_electrons: 6,
      geometry: "octahedral",
      ligand_id: "cn",
      ligand_label: "CN- / CO (strong pi-acceptor)",
      ligand_class: "Strong pi-Acceptor",
      delta_cm1: 28500,
      pairing_p_cm1: 18000,
      spin_state: "Low-Spin (Delta_o > P)",
      cfse_delta: -2.4,
      cfse_kj_mol: -818.1,
      unpaired_electrons: 0,
      mu_eff_bm: 0,
      jahn_teller: "None",
      lambda_abs_nm: 351,
      absorbed_color: "UV",
      observed_color: "Pale Yellow",
      observed_hex: "#fef08a",
      levels: [],
      intuition: "Run live CogWorks backend for interactive CFT orbital splitting & magnetism.",
    };
  },
  analyzeInorgOrganometallicOffline(payload?: { mode?: "count" | "cycle" }): import("../../core/types").InorgOrganometResult {
    if (payload?.mode === "cycle") {
      return { mode: "cycle", cycle_id: "suzuki", cycle_name: "Suzuki-Miyaura Coupling", summary: "Run live backend for interactive catalytic steps.", step_index: 0, total_steps: 4, steps: [] };
    }
    return { mode: "count", preset_id: "wilkinson", complex_name: "Wilkinson's Catalyst: RhCl(PPh3)3", metal_group: 9, oxidation_state: 1, d_count: 8, l_ligands: 3, x_ligands: 1, cp_ligands: 0, total_ve: 16, stability_class: "16e- Square Planar Active Catalyst", co_ir_shift_note: "Run live backend for interactive electron counting.", intuition: "" };
  },
  getAnalytCurriculum(): import("../../core/types").AnalytCurriculum {
    const emb = (embedded as Record<string, any>).analyt?.curriculum;
    if (emb) return emb as import("../../core/types").AnalytCurriculum;
    return { factory_id: "analyt", title: "Analytical Chemistry & Structure Elucidation", subtitle: "", units: [], labs: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], glossary: [], equations: [], thinkers: [], library: [] };
  },
  analyzeAnalytSpecOffline(payload?: { mode?: "unknown" | "hrms" }): import("../../core/types").AnalytSpecResult {
    return {
      mode: payload?.mode === "hrms" ? "hrms" : "unknown",
      unknowns: [{ id: "4_bromoacetophenone", code: "Unknown #2", formula: "C8H7BrO" }],
      unknown: {
        id: "4_bromoacetophenone",
        code: "Unknown #2",
        formula: "C8H7BrO",
        exact_mass: 197.968027,
        nominal_m: 198,
        ihd: 5,
        nitrogen_rule: "Even nominal M+ (198) -> 0 Nitrogens",
        isotope_bars: [{ mz: 197.97, label: "M+", intensity: 100 }, { mz: 199.97, label: "M+2 (81Br)", intensity: 97.9 }],
        ir_bands: ["1685 cm^-1 (conjugated aryl ketone C=O)"],
        h1_nmr: ["7.82 ppm (d, 2H)", "7.61 ppm (d, 2H)", "2.58 ppm (s, 3H)"],
        c13_nmr: ["197.0 (C=O)", "26.6 (CH3)"],
        twod_clues: ["1:1 M:M+2 proves 1 Br; para doublets + HMBC methyl->C=O"],
        candidates: [{ id: "4_bromoacetophenone", label: "4-Bromoacetophenone" }],
      },
      verdict: "unsolved",
      feedback: "Run live CogWorks backend for interactive 6-unknown detection, RDKit 2D structure reveal & binomial HRMS calculator.",
      revealed_name: null,
      revealed_smiles: null,
      structure_svg: null,
      hrms_calc: { formula: "C8H7BrO", monoisotopic_mass: 197.968027, esi_mh_plus: 198.975303, nominal_mass: 198, ihd: 5, nitrogen_rule: "Even nominal mass -> 0 N", isotope_summary: "M : M+2 = 100.0% : 97.9%", isotope_bars: [{ mz: 197.97, label: "M+", intensity: 100 }, { mz: 199.97, label: "M+2", intensity: 97.9 }] },
    };
  },
  analyzeAnalytChromatographyOffline(payload?: { column_id?: string; flow_rate?: number }): import("../../core/types").AnalytChromResult {
    return {
      columns: [{ id: "hplc_5um", label: "5.0 um C18 HPLC" }, { id: "uhplc_1_7um", label: "1.7 um BEH C18 UHPLC" }],
      column_id: payload?.column_id || "hplc_5um",
      column_label: "5.0 um C18 HPLC",
      column_note: "Run live CogWorks backend for Van Deemter curve sweeps and Gaussian dual-peak traces.",
      flow_unit: "mL/min",
      flow_min: 0.2,
      flow_max: 3.0,
      flow_rate: payload?.flow_rate ?? 1.0,
      length_mm: 150,
      alpha: 1.2,
      k2: 4.0,
      k1: 3.33,
      u_opt: 0.616,
      h_min_um: 17.1,
      h_curr_um: 18.0,
      a_um: 10.0,
      b_term_um: 2.2,
      c_term_um: 5.8,
      plates_n: 8333,
      plates_opt: 8772,
      resolution_rs: 3.04,
      baseline_resolved: true,
      status_label: "Baseline Separated (Rs = 3.04)",
      van_deemter_curve: [],
      chromatogram_profile: [],
    };
  },
  analyzeAnalytElectrochemOffline(payload?: { mode?: "cv" | "calib" }): import("../../core/types").AnalytElectroCalibResult {
    return {
      mode: payload?.mode === "calib" ? "calib" : "cv",
      cv: { n_electrons: 1, scan_rate_mv_s: 100, k0_cm_s: 0.05, conc_mm: 2.0, ip_ua: 32.3, ip_ratio: 1.0, delta_ep_nernst_mv: 59.2, delta_ep_mv: 59.2, e_pa_mv: 279.6, e_pc_mv: 220.4, psi: 21.8, regime: "Nernstian Reversible", cv_points: [], randles_sevcik_series: [] },
      calibration: { points: [], slope: 1.4, intercept: 0.08, r_squared: 0.999, s_yx: 0.09, lod_mm: 0.21, loq_mm: 0.64, replicates: [10.12, 10.18, 10.09, 10.15, 10.14], rep_mean: 10.136, rep_sd: 0.033, suspect_value: 10.09, grubbs_g_calc: 1.37, grubbs_g_crit: 1.715, outlier_rejected: false, grubbs_verdict: "Run live backend for interactive CV duck curve & Grubbs calculation." },
    };
  },
  getChemQualCurriculum(): import("../../core/types").ChemQualCurriculum {
    const emb = (embedded as Record<string, any>).chemqual?.curriculum;
    if (emb) return emb as import("../../core/types").ChemQualCurriculum;
    return { factory_id: "chemqual", title: "Chem PhD Quals & Oral Committee Defense", subtitle: "", divisions: [], tracks: [], questions: [], question_count: 24, oral_cases: [], chalk_talks: [], srs_cards: [] };
  },
  getChemQualReadinessOffline(): import("../../core/types").ChemQualReadinessResponse {
    return { latest_score_pct: 0, latest_band: "Ready", attempts_count: 0, srs_due: 24, srs_total: 24, srs_mastery_pct: 0, divisions: {}, attempts: [] };
  },
  startChemQualExamOffline(payload: { track?: string; division_filter?: string }): import("../../core/types").ChemQualExamAttempt {
    const curr = _self().getChemQualCurriculum();
    return { id: 1, track: payload.track || "broad_core", division_filter: payload.division_filter || "", status: "active", target_questions: 6, questions_answered: 0, correct_count: 0, score_pct: 0, band: "In Progress", division_scores: {}, history: [], next_question: curr.questions[0] || null, created_at: null, completed_at: null };
  },
  answerChemQualQuestionOffline() {
    const curr = _self().getChemQualCurriculum();
    return {
      attempt: _self().startChemQualExamOffline({}),
      review: { question_id: "cq-01", is_correct: true, correct_index: 1, selected_index: 1, trap_note: "Run live server for persistent grading.", explanation: curr.questions[0]?.explanation || "", linked_factory: "orgo", linked_tab: "physorg-lab" },
    };
  },
  evaluateChemQualOralOffline(payload: { case_id: string }): import("../../core/types").ChemQualOralResult {
    return { case_id: payload.case_id, score_100: 78, band: "Committee Pass", word_count: 60, pillars_covered: ["Experimental Controls"], pillars_missed: [], committee_feedback: "Run live server for full multi-pillar oral evaluation.", professor_followup: "Verify Hg(0) amalgamation vs Maitlis filtration.", ai_committee_note: "", rubric_criteria: [], model_defense: "", linked_factory: "inorg", linked_tab: "organomet-lab" };
  },
  checkChemQualChalkTalkOffline(payload: { drill_id: string; selected_index: number }): import("../../core/types").ChemQualChalkResult {
    return { drill_id: payload.drill_id, is_correct: true, correct_index: 0, chalkboard_steps: ["Run live server for chalk-talk grading."], linked_factory: "orgo", linked_tab: "physorg-lab" };
  },
  };
}
