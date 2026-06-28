"use client";

import { useMemo, useState } from "react";

export type ResourceItem = {
  id: number;
  title: string;
  url: string;
  provider: string;
  skillId: string;
  skillName: string;
  fmt: string;
  lvl: string;
  cost: string;
  note: string;
};
export type SkillRef = { id: string; name: string; description: string; demand: number };
export type LayerRef = { id: string; no: string; title: string; meta: string; tier: string; skills: SkillRef[] };

const COST_BADGE: Record<string, string> = {
  free: "text-safe border-safe",
  freemium: "text-watch border-watch",
  paid: "text-muted border-rule",
};

export default function LibraryClient({
  resources,
  layers,
  skillNames,
  initialSkill,
}: {
  resources: ResourceItem[];
  layers: LayerRef[];
  skillNames: { id: string; name: string }[];
  initialSkill: string | null;
}) {
  const [skill, setSkill] = useState(initialSkill && skillNames.some((s) => s.id === initialSkill) ? initialSkill : "all");
  const [fmt, setFmt] = useState("all");
  const [cost, setCost] = useState("all");
  const [search, setSearch] = useState("");

  const fmts = useMemo(() => [...new Set(resources.map((r) => r.fmt))].sort(), [resources]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return resources.filter((r) => {
      if (skill !== "all" && r.skillId !== skill) return false;
      if (fmt !== "all" && r.fmt !== fmt) return false;
      if (cost !== "all" && r.cost !== cost) return false;
      if (q && !r.title.toLowerCase().includes(q) && !r.provider.toLowerCase().includes(q) && !r.note.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [resources, skill, fmt, cost, search]);

  return (
    <div>
      {/* filter bar */}
      <div className="mb-5 flex flex-wrap items-center gap-3 border border-rule bg-paper-2 p-4">
        <label className="mono text-[10px] uppercase tracking-wider text-muted">Skill</label>
        <select value={skill} onChange={(e) => setSkill(e.target.value)} className="border border-rule bg-paper px-2.5 py-1.5 text-[13px]">
          <option value="all">All skills</option>
          {skillNames.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <label className="mono text-[10px] uppercase tracking-wider text-muted">Format</label>
        <select value={fmt} onChange={(e) => setFmt(e.target.value)} className="border border-rule bg-paper px-2.5 py-1.5 text-[13px]">
          <option value="all">All formats</option>
          {fmts.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <label className="mono text-[10px] uppercase tracking-wider text-muted">Cost</label>
        <select value={cost} onChange={(e) => setCost(e.target.value)} className="border border-rule bg-paper px-2.5 py-1.5 text-[13px]">
          <option value="all">Any cost</option>
          <option value="free">Free</option>
          <option value="freemium">Freemium</option>
          <option value="paid">Paid</option>
        </select>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="e.g. PyTorch, Kaggle, fast.ai…"
          className="min-w-[180px] flex-1 border border-rule bg-paper px-2.5 py-1.5 text-[13px]"
        />
        <span className="mono text-[11px] tracking-wide text-muted">{filtered.length} shown</span>
        {(skill !== "all" || fmt !== "all" || cost !== "all" || search) && (
          <button
            onClick={() => {
              setSkill("all");
              setFmt("all");
              setCost("all");
              setSearch("");
            }}
            className="mono text-[11px] text-indigo underline underline-offset-2 hover:text-indigo-2"
          >
            clear
          </button>
        )}
      </div>

      {/* resource cards */}
      {filtered.length === 0 ? (
        <p className="mono border border-rule bg-surface p-10 text-center text-[12px] tracking-wider text-muted">
          No resources match these filters.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <a
              key={r.id}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col border border-rule bg-surface p-4 transition-colors hover:border-indigo-2"
            >
              <div className="mb-1.5 flex items-center gap-2">
                <span className="mono border border-rule px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-muted">{r.skillName}</span>
                <span className={`mono border px-1.5 py-0.5 text-[9px] uppercase tracking-wide ${COST_BADGE[r.cost] ?? ""}`}>{r.cost}</span>
              </div>
              <h4 className="text-[14.5px] font-semibold leading-snug group-hover:text-indigo">{r.title} ↗</h4>
              <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-ink-soft">{r.note}</p>
              <div className="mono mt-2.5 flex items-center justify-between text-[10px] uppercase tracking-wide text-muted">
                <span>{r.provider}</span>
                <span>
                  {r.fmt} · {r.lvl}
                </span>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* skill stack reference */}
      <h3 className="display mt-14 mb-2 text-[26px] font-normal">The skill stack, bottom-up.</h3>
      <p className="mb-6 max-w-[64ch] text-[15px] text-ink-soft">
        The reference behind your assessment. Hiring loops test SQL and a debugger before transformers. Dots show how
        often each skill appears in 2026 job descriptions.
      </p>
      <div className="flex flex-col gap-3">
        {layers.map((l) => (
          <div key={l.id} className="border border-rule bg-surface">
            <div className="flex flex-wrap items-center gap-3 border-b border-rule bg-paper-2 px-5 py-3">
              <span className="mono text-[12px] text-indigo">{l.no}</span>
              <h4 className="display text-[18px] font-medium">{l.title}</h4>
              <span className="mono text-[11px] text-muted">{l.meta}</span>
            </div>
            <div className="grid gap-2.5 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {l.skills.map((s) => {
                const active = s.id === skill;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSkill(active ? "all" : s.id)}
                    className={`block border p-3 text-left transition-colors ${
                      active ? "border-indigo bg-indigo-soft" : "border-rule-soft bg-paper hover:border-indigo-2"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold">{s.name}</span>
                      <span className="flex gap-0.5" title={`demand ${s.demand}/5`}>
                        {[1, 2, 3, 4, 5].map((k) => (
                          <i key={k} className={`h-1.5 w-1.5 rounded-full ${k <= s.demand ? "bg-indigo" : "bg-rule"}`} />
                        ))}
                      </span>
                    </div>
                    <div className="mt-1 text-[12px] leading-snug text-ink-soft">{s.description}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
