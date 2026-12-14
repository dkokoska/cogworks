import type { ScoopIssue, ScoopStory } from "../../../core/types";

const PAPER_STYLES: Record<
  ScoopIssue["paper_theme"],
  { bg: string; card: string; ink: string; muted: string; border: string }
> = {
  newsprint: {
    bg: "#f4efe4",
    card: "#ebe4d5",
    ink: "#1c1917",
    muted: "#57534e",
    border: "#c5bba4",
  },
  cream: {
    bg: "#faf7f0",
    card: "#f2ede2",
    ink: "#1e293b",
    muted: "#64748b",
    border: "#dfd8c8",
  },
  dark: {
    bg: "#0b1120",
    card: "#111a2e",
    ink: "#e2e8f0",
    muted: "#94a3b8",
    border: "#26334d",
  },
};

function splitParagraphs(body: string): string[] {
  return (body || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function StoryBlock({
  story,
  issue,
  isLead,
  selected,
  palette,
  onSelect,
}: {
  story: ScoopStory;
  issue: ScoopIssue;
  isLead: boolean;
  selected: boolean;
  palette: { bg: string; card: string; ink: string; muted: string; border: string };
  onSelect?: (storyId: number) => void;
}) {
  const paragraphs = splitParagraphs(story.body);
  const accent = issue.accent_color || "#b91c1c";
  const isNewspaper = issue.format_style === "newspaper";
  const isMagazine = issue.format_style === "magazine";

  return (
    <article
      onClick={() => onSelect?.(story.id)}
      style={{
        borderColor: selected ? accent : palette.border,
        boxShadow: selected ? `0 0 0 2px ${accent}55` : undefined,
      }}
      className={`cursor-pointer rounded-lg border-b pb-5 transition ${
        selected ? "ring-1 ring-inset p-3" : "p-2 hover:opacity-95"
      }`}
    >
      {story.kicker && (
        <div
          className="font-sans text-[10px] font-extrabold uppercase tracking-[0.12em]"
          style={{ color: accent }}
        >
          {story.kicker}
          {story.source_kind === "inkwell" ? " · INKWELL" : ""}
        </div>
      )}

      <h2
        className={`mt-1 font-serif font-bold tracking-tight ${
          isLead ? "text-2xl sm:text-3xl leading-tight" : "text-lg sm:text-xl leading-snug"
        }`}
        style={{ color: palette.ink }}
      >
        {story.headline}
      </h2>

      {story.subhead && (
        <p className="mt-1.5 font-serif text-sm italic leading-snug" style={{ color: palette.muted }}>
          {story.subhead}
        </p>
      )}

      <div className="mt-2 font-sans text-[11px]" style={{ color: palette.muted }}>
        By <strong style={{ color: palette.ink }}>{story.byline}</strong> · {story.word_count} words
      </div>

      {story.image_url && (
        <figure className="mt-3">
          <img
            src={story.image_url}
            alt={story.headline}
            className="max-h-72 w-full rounded object-cover"
          />
          {story.image_caption && (
            <figcaption className="mt-1 font-sans text-[10px]" style={{ color: palette.muted }}>
              {story.image_caption}
            </figcaption>
          )}
        </figure>
      )}

      {story.pull_quote && (
        <blockquote
          className="my-3 rounded-r px-3.5 py-2.5 font-serif text-sm italic"
          style={{
            backgroundColor: palette.card,
            borderLeft: `3px solid ${accent}`,
            color: palette.ink,
          }}
        >
          &ldquo;{story.pull_quote}&rdquo;
        </blockquote>
      )}

      <div
        className={`mt-3 space-y-2.5 font-serif text-[13.5px] leading-relaxed ${
          isLead && isNewspaper ? "md:columns-2 md:gap-6" : ""
        }`}
        style={{ color: palette.ink }}
      >
        {paragraphs.map((p, idx) => (
          <p
            key={idx}
            className={
              isLead && isMagazine && idx === 0
                ? "first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.85]"
                : undefined
            }
          >
            {idx === 0 && story.dateline ? (
              <span className="font-sans text-[11px] font-bold uppercase tracking-wider">
                {story.dateline} —{" "}
              </span>
            ) : null}
            {p}
          </p>
        ))}
      </div>
    </article>
  );
}

export function IssuePreviewCanvas({
  issue,
  selectedStoryId,
  onSelectStory,
}: {
  issue: ScoopIssue;
  selectedStoryId?: number | null;
  onSelectStory?: (storyId: number) => void;
}) {
  const palette = PAPER_STYLES[issue.paper_theme] || PAPER_STYLES.newsprint;
  const accent = issue.accent_color || "#b91c1c";
  const ordered = [...(issue.stories || [])].sort((a, b) => a.position - b.position || a.id - b.id);
  const lead = ordered.find((s) => s.slot === "lead") || ordered[0] || null;
  const others = lead ? ordered.filter((s) => s.id !== lead.id) : ordered;

  return (
    <div
      data-scoop-preview="true"
      data-format={issue.format_style}
      data-paper={issue.paper_theme}
      className="rounded-2xl border p-5 sm:p-7 shadow-xl transition-colors"
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.ink,
      }}
    >
      <div className={issue.format_style === "newsletter" ? "mx-auto max-w-2xl" : ""}>
        {/* Masthead */}
        <header
          className={`pb-3.5 mb-5 ${
            issue.format_style === "magazine" ? "border-b-4 text-left" : "border-b-4 border-double text-center"
          }`}
          style={{ borderColor: issue.format_style === "magazine" ? accent : palette.ink }}
        >
          <div className="font-sans text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: accent }}>
            {issue.format_style === "newspaper"
              ? "Broadsheet Edition"
              : issue.format_style === "magazine"
              ? "Feature Magazine"
              : "Reader Newsletter Digest"}
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-black tracking-tight" style={{ color: palette.ink }}>
            {issue.masthead}
          </h1>
          {issue.tagline && (
            <p className="mt-1 font-serif text-sm italic" style={{ color: palette.muted }}>
              {issue.tagline}
            </p>
          )}
          <div
            className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2 font-sans text-[10px] font-semibold uppercase tracking-wider"
            style={{ borderColor: palette.border, color: palette.muted }}
          >
            <span>{issue.issue_label}</span>
            <span>{issue.publish_date}</span>
            <span>
              {ordered.length} {ordered.length === 1 ? "Story" : "Stories"} · {issue.total_words} words
            </span>
          </div>
        </header>

        {/* Newsletter Table of Contents */}
        {issue.format_style === "newsletter" && ordered.length > 0 && (
          <section
            className="mb-5 rounded-lg px-4 py-3"
            style={{ backgroundColor: palette.card, borderLeft: `4px solid ${accent}` }}
          >
            <div className="font-sans text-[10px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>
              In This Issue
            </div>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4 font-sans text-xs">
              {ordered.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onSelectStory?.(s.id)}
                    className="text-left font-semibold hover:underline"
                    style={{ color: palette.ink }}
                  >
                    {s.headline}
                  </button>{" "}
                  <span style={{ color: palette.muted }}>— {s.byline}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Editor's Letter */}
        {issue.editors_letter.trim() && (
          <section
            className="mb-5 rounded-lg px-4 py-3"
            style={{ backgroundColor: palette.card, borderLeft: `4px solid ${accent}` }}
          >
            <div className="font-sans text-[10px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>
              From the Editor
            </div>
            <div className="mt-1.5 space-y-2 font-serif text-xs leading-relaxed" style={{ color: palette.ink }}>
              {splitParagraphs(issue.editors_letter).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        )}

        {/* Stories */}
        {ordered.length === 0 ? (
          <div
            className="rounded-xl border border-dashed p-10 text-center font-sans text-xs"
            style={{ borderColor: palette.border, color: palette.muted }}
          >
            No stories in this edition yet. Pull an essay from Inkwell or write an external story on the left desk.
          </div>
        ) : issue.format_style === "newsletter" ? (
          <div className="space-y-6">
            {ordered.map((s, idx) => (
              <StoryBlock
                key={s.id}
                story={s}
                issue={issue}
                isLead={idx === 0}
                selected={selectedStoryId === s.id}
                palette={palette}
                onSelect={onSelectStory}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {lead && (
              <StoryBlock
                story={lead}
                issue={issue}
                isLead
                selected={selectedStoryId === lead.id}
                palette={palette}
                onSelect={onSelectStory}
              />
            )}
            {others.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {others.map((s) => (
                  <StoryBlock
                    key={s.id}
                    story={s}
                    issue={issue}
                    isLead={false}
                    selected={selectedStoryId === s.id}
                    palette={palette}
                    onSelect={onSelectStory}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <footer
          className="mt-6 border-t pt-3 text-center font-sans text-[10px] uppercase tracking-widest"
          style={{ borderColor: palette.border, color: palette.muted }}
        >
          Typeset with Scoop Publishing Studio · CogWorks
        </footer>
      </div>
    </div>
  );
}
