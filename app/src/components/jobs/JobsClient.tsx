"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import type { JobListing } from "@/lib/jobs";
import JobCard from "./JobCard";

export const CITIES = [
  { label: "Bangalore", value: "bangalore" },
  { label: "Hyderabad", value: "hyderabad" },
  { label: "Delhi NCR", value: "delhi" },
  { label: "Mumbai", value: "mumbai" },
  { label: "Pune", value: "pune" },
  { label: "Chennai", value: "chennai" },
  { label: "Remote", value: "remote" },
] as const;

export const TIMEFRAMES = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 3 days", value: "3days" },
  { label: "Last week", value: "week" },
  { label: "Last 2 weeks", value: "2weeks" },
  { label: "Last month", value: "month" },
] as const;

export const ROLES = [
  { label: "All AI/ML", value: "all" },
  { label: "ML Engineer", value: "ml-engineer" },
  { label: "Data Scientist", value: "data-scientist" },
  { label: "AI Engineer", value: "ai-engineer" },
  { label: "MLOps", value: "mlops" },
  { label: "Data Engineer", value: "data-engineer" },
  { label: "NLP / CV", value: "nlp-cv" },
  { label: "AI Research", value: "ai-research" },
] as const;

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  interested: { label: "Interested", color: "text-indigo", bg: "bg-indigo-soft" },
  applied: { label: "Applied", color: "text-accent", bg: "bg-paper-2" },
  interview: { label: "Interview", color: "text-watch", bg: "bg-watch-soft" },
  offer: { label: "Offer", color: "text-safe", bg: "bg-safe-soft" },
  rejected: { label: "Rejected", color: "text-risk", bg: "bg-risk-soft" },
};

type SavedJobRow = {
  id: number;
  jobId: string;
  title: string;
  company: string;
  location: string;
  applyUrl: string;
  postedAt: string;
  snippet: string;
  tags: string;
  savedAt: string;
  status: string;
};

type Props = {
  initialJobs: JobListing[];
  initialTotal: number;
  initialError: string | null;
  userSkills: Record<string, number>;
  initialSaved: Record<string, string>; // jobId → status
};

function computeMatch(tags: string[], userSkills: Record<string, number>): number | undefined {
  if (tags.length === 0) return undefined;
  const matched = tags.filter((t) => (userSkills[t.toLowerCase()] ?? 0) > 0).length;
  return Math.round((matched / tags.length) * 100);
}

type Mode = "browse" | "saved" | "pipeline";

export default function JobsClient({
  initialJobs,
  initialTotal,
  initialError,
  userSkills,
  initialSaved,
}: Props) {
  const [mode, setMode] = useState<Mode>("browse");

  // Browse state
  const [activeCity, setActiveCity] = useState("bangalore");
  const [activeRole, setActiveRole] = useState("all");
  const [activeTimeframe, setActiveTimeframe] = useState("month");
  const [keywords, setKeywords] = useState("");
  const [pendingKeywords, setPendingKeywords] = useState("");
  const [jobs, setJobs] = useState<JobListing[]>(initialJobs);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "list">("grid");

  // Saved/pipeline state
  const [saved, setSaved] = useState<Record<string, string>>(initialSaved); // jobId → status
  const [savedRows, setSavedRows] = useState<SavedJobRow[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);

  // Persist view preference
  useEffect(() => {
    const stored = localStorage.getItem("jobs-view");
    if (stored === "list" || stored === "grid") setView(stored);
  }, []);

  function toggleView(v: "grid" | "list") {
    setView(v);
    localStorage.setItem("jobs-view", v);
  }

  // Debounce ref for keyword input
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(
    async (
      city: string,
      role: string,
      timeframe: string,
      kw: string,
      pg: number,
      append: boolean,
      bust?: boolean
    ) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ city, role, timeframe, page: String(pg) });
        if (kw.trim()) params.set("keywords", kw.trim());
        if (bust) params.set("_t", String(Date.now()));
        const res = await fetch(`/api/jobs?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load jobs");
        setTotal(data.total);
        setPage(pg);
        setJobs((prev) => {
          if (!append) return data.jobs;
          const seen = new Set(prev.map((j: JobListing) => j.id));
          return [...prev, ...data.jobs.filter((j: JobListing) => !seen.has(j.id))];
        });
        setLastUpdated(new Date());
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load jobs");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  async function loadSaved() {
    setSavedLoading(true);
    try {
      const res = await fetch("/api/jobs/save");
      const data = await res.json();
      setSavedRows(data);
    } finally {
      setSavedLoading(false);
    }
  }

  useEffect(() => {
    if (mode === "saved" || mode === "pipeline") loadSaved();
  }, [mode]);

  function handleCity(city: string) {
    setActiveCity(city);
    setPage(1);
    load(city, activeRole, activeTimeframe, keywords, 1, false);
  }

  function handleRole(role: string) {
    setActiveRole(role);
    setPage(1);
    load(activeCity, role, activeTimeframe, keywords, 1, false);
  }

  function handleTimeframe(timeframe: string) {
    setActiveTimeframe(timeframe);
    setPage(1);
    load(activeCity, activeRole, timeframe, keywords, 1, false);
  }

  function handleKeywordInput(val: string) {
    setPendingKeywords(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setKeywords(val);
      setPage(1);
      load(activeCity, activeRole, activeTimeframe, val, 1, false);
    }, 600);
  }

  function handleKeywordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setKeywords(pendingKeywords);
    setPage(1);
    load(activeCity, activeRole, activeTimeframe, pendingKeywords, 1, false);
  }

  function handleLoadMore() {
    load(activeCity, activeRole, activeTimeframe, keywords, page + 1, true);
  }

  function handleRefresh() {
    setPage(1);
    load(activeCity, activeRole, activeTimeframe, keywords, 1, false, true);
  }

  async function handleSave(job: JobListing) {
    const isSaved = job.id in saved;
    // Optimistic update
    setSaved((prev) => {
      const next = { ...prev };
      if (isSaved) delete next[job.id];
      else next[job.id] = "interested";
      return next;
    });
    try {
      if (isSaved) {
        await fetch(`/api/jobs/save?jobId=${encodeURIComponent(job.id)}`, { method: "DELETE" });
      } else {
        await fetch("/api/jobs/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jobId: job.id,
            title: job.title,
            company: job.company,
            location: job.location,
            applyUrl: job.applyUrl,
            postedAt: job.postedAt,
            snippet: job.snippet,
            tags: job.tags,
          }),
        });
      }
    } catch {
      // Revert on failure
      setSaved((prev) => {
        const next = { ...prev };
        if (isSaved) next[job.id] = "interested";
        else delete next[job.id];
        return next;
      });
    }
  }

  async function handleStatusChange(jobId: string, status: string) {
    setSavedRows((prev) =>
      prev.map((r) => (r.jobId === jobId ? { ...r, status } : r))
    );
    setSaved((prev) => ({ ...prev, [jobId]: status }));
    await fetch("/api/jobs/save", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId, status }),
    });
  }

  const hasMore = jobs.length < total && jobs.length > 0;

  // Pipeline groups
  const pipelineGroups = Object.keys(STATUS_META).map((s) => ({
    status: s,
    ...STATUS_META[s],
    rows: savedRows.filter((r) => r.status === s),
  }));

  return (
    <div className="mx-auto max-w-[1240px] px-6 py-10">
      {/* mode tabs */}
      <div className="mb-8 flex gap-1 border-b border-rule pb-0">
        {(["browse", "saved", "pipeline"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`mono -mb-px rounded-t-sm border-x border-t px-5 py-2 text-[12px] capitalize transition-colors ${
              mode === m
                ? "border-rule bg-surface text-ink"
                : "border-transparent text-muted hover:text-accent"
            }`}
          >
            {m === "saved" ? `Saved (${Object.keys(saved).length})` : m.charAt(0).toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>

      {/* ── BROWSE MODE ── */}
      {mode === "browse" && (
        <>
          {/* controls bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mono text-[11px] uppercase tracking-[0.14em] text-muted">
                {loading ? "Loading…" : `${total.toLocaleString()} results`}
              </p>
              <p className="mono text-[10px] text-muted/60">
                updated {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* view toggle */}
              <div className="mono flex overflow-hidden rounded-sm border border-rule text-[11px]">
                <button
                  onClick={() => toggleView("grid")}
                  className={`px-2.5 py-1.5 transition-colors ${view === "grid" ? "bg-accent text-white" : "text-muted hover:text-accent"}`}
                  title="Grid view"
                >
                  ⊞
                </button>
                <button
                  onClick={() => toggleView("list")}
                  className={`border-l border-rule px-2.5 py-1.5 transition-colors ${view === "list" ? "bg-accent text-white" : "text-muted hover:text-accent"}`}
                  title="List view"
                >
                  ☰
                </button>
              </div>
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="mono flex items-center gap-1.5 rounded-sm border border-rule bg-surface px-3 py-1.5 text-[11px] text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
              >
                ↻ Refresh
              </button>
            </div>
          </div>

          {/* city tabs */}
          <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
            {CITIES.map((c) => (
              <button
                key={c.value}
                onClick={() => handleCity(c.value)}
                className={`mono shrink-0 rounded-sm px-4 py-1.5 text-[12px] transition-colors ${
                  activeCity === c.value
                    ? "bg-accent text-white"
                    : "border border-rule bg-surface text-muted hover:border-accent hover:text-accent"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* timeframe */}
          <div className="mb-4 flex items-center gap-3">
            <span className="mono shrink-0 text-[10px] uppercase tracking-[0.14em] text-muted">Posted</span>
            <div className="flex flex-wrap gap-1.5">
              {TIMEFRAMES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => handleTimeframe(t.value)}
                  className={`mono shrink-0 rounded-sm px-3 py-1 text-[11px] transition-colors ${
                    activeTimeframe === t.value
                      ? "bg-watch text-white"
                      : "border border-rule bg-surface text-muted hover:border-watch hover:text-watch"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* role chips */}
          <div className="mb-4 flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <button
                key={r.value}
                onClick={() => handleRole(r.value)}
                className={`mono shrink-0 rounded-sm px-3 py-1 text-[11px] transition-colors ${
                  activeRole === r.value
                    ? "bg-indigo text-white"
                    : "border border-rule bg-surface text-muted hover:border-indigo hover:text-indigo"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* keyword search */}
          <form onSubmit={handleKeywordSubmit} className="mb-8 flex gap-2">
            <input
              type="text"
              value={pendingKeywords}
              onChange={(e) => handleKeywordInput(e.target.value)}
              placeholder="Filter by keyword — e.g. PyTorch, LangChain, RAG…"
              className="mono flex-1 rounded-sm border border-rule bg-surface px-3 py-2 text-[12px] text-ink placeholder:text-muted focus:border-indigo focus:outline-none"
            />
            {pendingKeywords && (
              <button
                type="button"
                onClick={() => { setPendingKeywords(""); handleKeywordInput(""); }}
                className="mono rounded-sm border border-rule bg-surface px-3 py-2 text-[11px] text-muted hover:text-risk"
              >
                ✕ Clear
              </button>
            )}
          </form>

          {/* error */}
          {error && (
            <div className="mb-8 rounded-sm border border-risk-soft bg-risk-soft p-6">
              <p className="mono mb-1 text-[11px] uppercase tracking-[0.14em] text-risk">Error</p>
              <p className="text-[14px] text-ink">{error}</p>
              {error.includes("ADZUNA") && (
                <p className="mt-2 text-[13px] text-muted">
                  Add your Adzuna API credentials to{" "}
                  <code className="rounded bg-paper-2 px-1 py-0.5 text-[12px]">app/.env</code>
                </p>
              )}
            </div>
          )}

          {/* loading skeleton */}
          {loading && jobs.length === 0 && (
            <div className={`animate-pulse ${view === "grid" ? "grid gap-4 sm:grid-cols-2" : "space-y-2"}`}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`rounded-sm border border-rule bg-paper-2 ${view === "grid" ? "h-48" : "h-10"}`} />
              ))}
            </div>
          )}

          {/* list view */}
          {jobs.length > 0 && view === "list" && (
            <div className={`border-t border-rule ${loading ? "opacity-60" : ""}`}>
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  view="list"
                  expanded={false}
                  onToggle={() => {}}
                  matchScore={computeMatch(job.tags, userSkills)}
                  saved={job.id in saved}
                  onSave={() => handleSave(job)}
                />
              ))}
            </div>
          )}

          {/* grid view */}
          {jobs.length > 0 && view === "grid" && (
            <div className={`grid gap-4 sm:grid-cols-2 ${loading ? "opacity-60" : ""}`}>
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  view="grid"
                  expanded={expandedId === job.id}
                  onToggle={() => setExpandedId(expandedId === job.id ? null : job.id)}
                  matchScore={computeMatch(job.tags, userSkills)}
                  saved={job.id in saved}
                  onSave={() => handleSave(job)}
                />
              ))}
            </div>
          )}

          {/* load more */}
          {hasMore && (
            <div className="mt-8 text-center">
              <button
                onClick={handleLoadMore}
                disabled={loading}
                className="mono rounded-sm border border-rule bg-surface px-8 py-2.5 text-[12px] text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
              >
                {loading ? "Loading…" : `Load more (${total - jobs.length} remaining)`}
              </button>
            </div>
          )}

          {/* empty */}
          {!loading && !error && jobs.length === 0 && (
            <div className="py-20 text-center">
              <p className="mono text-[11px] uppercase tracking-[0.18em] text-muted">No results</p>
              <p className="mt-2 text-[14px] text-muted">
                No jobs found — try a different city, role, or timeframe.
              </p>
            </div>
          )}
        </>
      )}

      {/* ── SAVED MODE ── */}
      {mode === "saved" && (
        <div>
          {savedLoading && (
            <div className="animate-pulse space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 rounded-sm bg-paper-2" />
              ))}
            </div>
          )}
          {!savedLoading && savedRows.length === 0 && (
            <div className="py-20 text-center">
              <p className="mono text-[11px] uppercase tracking-[0.18em] text-muted">Nothing saved yet</p>
              <p className="mt-2 text-[14px] text-muted">
                Click ♡ Save on any job in Browse to bookmark it here.
              </p>
            </div>
          )}
          {!savedLoading && savedRows.length > 0 && (
            <div className="space-y-3">
              {savedRows.map((row) => (
                <div
                  key={row.jobId}
                  className="flex items-start gap-4 rounded-sm border border-rule bg-surface p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="display text-[15px] font-normal text-ink">{row.title}</p>
                    <p className="mono mt-0.5 text-[12px] text-muted">
                      {row.company} · {row.location}
                    </p>
                    {row.snippet && (
                      <p className="mt-1.5 line-clamp-2 text-[12px] text-muted">{row.snippet}</p>
                    )}
                    {/* tags */}
                    {(() => {
                      try {
                        const tags: string[] = JSON.parse(row.tags);
                        return tags.length > 0 ? (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {tags.slice(0, 6).map((t) => (
                              <span key={t} className="mono rounded-sm bg-indigo-soft px-1.5 py-0.5 text-[10px] text-indigo">
                                {t}
                              </span>
                            ))}
                          </div>
                        ) : null;
                      } catch { return null; }
                    })()}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <select
                      value={row.status}
                      onChange={(e) => handleStatusChange(row.jobId, e.target.value)}
                      className={`mono rounded-sm border border-rule px-2 py-1 text-[11px] focus:outline-none ${STATUS_META[row.status]?.bg ?? ""} ${STATUS_META[row.status]?.color ?? ""}`}
                    >
                      {Object.entries(STATUS_META).map(([v, m]) => (
                        <option key={v} value={v}>{m.label}</option>
                      ))}
                    </select>
                    <a
                      href={row.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mono text-[11px] text-indigo hover:underline"
                    >
                      Apply →
                    </a>
                    <button
                      onClick={async () => {
                        setSavedRows((prev) => prev.filter((r) => r.jobId !== row.jobId));
                        setSaved((prev) => { const n = { ...prev }; delete n[row.jobId]; return n; });
                        await fetch(`/api/jobs/save?jobId=${encodeURIComponent(row.jobId)}`, { method: "DELETE" });
                      }}
                      className="mono text-[10px] text-muted hover:text-risk"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── PIPELINE MODE ── */}
      {mode === "pipeline" && (
        <div>
          {savedLoading ? (
            <div className="animate-pulse grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-40 rounded-sm bg-paper-2" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {pipelineGroups.map((g) => (
                <div key={g.status} className="flex flex-col gap-2">
                  <div className={`mono rounded-sm px-3 py-1.5 text-[11px] font-medium ${g.color} ${g.bg}`}>
                    {g.label}
                    <span className="ml-1.5 opacity-60">({g.rows.length})</span>
                  </div>
                  {g.rows.length === 0 && (
                    <p className="mono text-[10px] text-muted/50 px-1">Empty</p>
                  )}
                  {g.rows.map((row) => (
                    <div
                      key={row.jobId}
                      className="rounded-sm border border-rule bg-surface p-3 text-[12px]"
                    >
                      <p className="font-medium text-ink leading-snug">{row.title}</p>
                      <p className="mono mt-1 text-[11px] text-muted">{row.company}</p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <select
                          value={row.status}
                          onChange={(e) => handleStatusChange(row.jobId, e.target.value)}
                          className="mono w-full rounded-sm border border-rule px-1.5 py-0.5 text-[10px] focus:outline-none"
                        >
                          {Object.entries(STATUS_META).map(([v, m]) => (
                            <option key={v} value={v}>{m.label}</option>
                          ))}
                        </select>
                      </div>
                      <a
                        href={row.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mono mt-1.5 block text-[10px] text-indigo hover:underline"
                      >
                        Apply →
                      </a>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
          {!savedLoading && savedRows.length === 0 && (
            <p className="mt-8 text-center text-[14px] text-muted">
              Save jobs from Browse to track them in your pipeline.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
