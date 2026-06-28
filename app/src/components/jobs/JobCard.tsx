import type { JobListing } from "@/lib/jobs";

export function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diffMs / 3_600_000);
  if (h < 1) return "< 1h ago";
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? "1d ago" : `${d}d ago`;
}

export function freshnessClass(iso: string): { border: string; badge: string } {
  const h = Math.floor((Date.now() - new Date(iso).getTime()) / 3_600_000);
  if (h < 24) return { border: "border-l-4 border-l-safe", badge: "text-safe" };
  if (h < 168) return { border: "border-l-4 border-l-watch", badge: "text-watch" };
  return { border: "", badge: "text-muted" };
}

function normalizeSalary(min?: number, max?: number): string | null {
  if (!min && !max) return null;
  const toLPA = (n: number): string | null => {
    if (n <= 0) return null;
    if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`;
    if (n >= 5_000) return `₹${Math.round(n / 1000)}K/mo`;
    return null;
  };
  const minS = min ? toLPA(min) : null;
  const maxS = max ? toLPA(max) : null;
  if (minS && maxS) return `${minS} – ${maxS}`;
  if (maxS) return `up to ${maxS}`;
  if (minS) return `from ${minS}`;
  return null;
}

function matchColor(score: number): string {
  if (score >= 70) return "bg-safe-soft text-safe";
  if (score >= 40) return "bg-watch-soft text-watch";
  return "bg-paper-2 text-muted";
}

type JobCardProps = {
  job: JobListing;
  expanded: boolean;
  onToggle: () => void;
  matchScore?: number;
  saved: boolean;
  onSave: () => void;
  view?: "grid" | "list";
};

export default function JobCard({
  job,
  expanded,
  onToggle,
  matchScore,
  saved,
  onSave,
  view = "grid",
}: JobCardProps) {
  const salary = normalizeSalary(job.salaryMin, job.salaryMax);
  const { border, badge } = freshnessClass(job.postedAt);
  const time = relativeTime(job.postedAt);

  if (view === "list") {
    return (
      <div
        className={`flex items-center gap-3 border-b border-rule px-2 py-2.5 transition-colors hover:bg-paper-2 ${border}`}
      >
        <button
          onClick={onSave}
          title={saved ? "Unsave" : "Save"}
          className="shrink-0 text-[14px] leading-none transition-opacity hover:opacity-70"
        >
          {saved ? "♥" : "♡"}
        </button>
        <div className="min-w-0 flex-1">
          <span className="display text-[14px] font-normal text-ink">{job.title}</span>
          <span className="mx-2 text-muted">·</span>
          <span className="mono text-[12px] text-ink-soft">{job.company}</span>
          <span className="mx-2 text-muted">·</span>
          <span className="mono text-[11px] text-muted">{job.location}</span>
        </div>
        {matchScore !== undefined && (
          <span className={`mono shrink-0 rounded-sm px-2 py-0.5 text-[10px] ${matchColor(matchScore)}`}>
            {matchScore}%
          </span>
        )}
        {salary && (
          <span className="mono shrink-0 text-[11px] text-safe">{salary}</span>
        )}
        <span className={`mono shrink-0 text-[10px] ${badge}`}>{time}</span>
        <a
          href={job.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mono shrink-0 text-[11px] text-indigo hover:underline"
        >
          Apply →
        </a>
      </div>
    );
  }

  return (
    <article
      className={`flex flex-col rounded-sm border border-rule bg-surface transition-shadow hover:shadow-md ${border}`}
    >
      {/* card header — always visible */}
      <div className="flex flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="display text-[17px] font-normal leading-snug text-ink">
            {job.title}
          </h3>
          <div className="flex shrink-0 items-center gap-2">
            {matchScore !== undefined && (
              <span
                className={`mono rounded-sm px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${matchColor(matchScore)}`}
                title="Skill match based on your Plan ratings"
              >
                {matchScore}% match
              </span>
            )}
            <span className={`mono text-[10px] uppercase tracking-[0.12em] ${badge}`}>
              {time}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="mono rounded-sm bg-paper-2 px-2 py-0.5 text-[11px] text-ink-soft">
            {job.company}
          </span>
          <span className="mono rounded-sm bg-paper-2 px-2 py-0.5 text-[11px] text-muted">
            {job.location}
          </span>
          {salary && (
            <span className="mono rounded-sm bg-safe-soft px-2 py-0.5 text-[11px] text-safe">
              {salary}
            </span>
          )}
        </div>

        {/* tech tags */}
        {job.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {job.tags.slice(0, 8).map((tag) => (
              <span
                key={tag}
                className="mono rounded-sm bg-indigo-soft px-1.5 py-0.5 text-[10px] text-indigo"
              >
                {tag}
              </span>
            ))}
            {job.tags.length > 8 && (
              <span className="mono text-[10px] text-muted">+{job.tags.length - 8}</span>
            )}
          </div>
        )}

        {/* description — clamped or full */}
        {job.snippet && (
          <p
            className={`text-[13px] leading-relaxed text-muted ${expanded ? "" : "line-clamp-3"}`}
          >
            {expanded ? job.description : job.snippet}
          </p>
        )}
      </div>

      {/* card footer */}
      <div className="mt-auto flex items-center justify-between border-t border-rule px-5 py-3">
        <div className="flex items-center gap-3">
          <a
            href={job.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm bg-indigo px-4 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-indigo-2"
          >
            Apply →
          </a>
          <button
            onClick={onSave}
            title={saved ? "Unsave" : "Save job"}
            className={`mono rounded-sm border px-3 py-1.5 text-[11px] transition-colors ${
              saved
                ? "border-risk bg-risk-soft text-risk hover:bg-surface"
                : "border-rule text-muted hover:border-indigo hover:text-indigo"
            }`}
          >
            {saved ? "♥ Saved" : "♡ Save"}
          </button>
        </div>
        <button
          onClick={onToggle}
          className="mono text-[11px] text-muted transition-colors hover:text-accent"
          aria-expanded={expanded}
        >
          {expanded ? "▲ Less" : "▼ More"}
        </button>
      </div>
    </article>
  );
}
