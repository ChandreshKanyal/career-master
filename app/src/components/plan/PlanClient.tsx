"use client";

import { useMemo, useState } from "react";
import {
  layerReadiness,
  overallReadiness,
  pathScore,
  readinessLabel,
  topGaps,
  type GapInput,
} from "@/lib/scoring";
import { exportSnapshot } from "./snapshot";
import { ReadinessRing } from "@/components/ui/ReadinessRing";

export type SkillData = {
  id: string;
  name: string;
  sub: string;
  weight: number;
  layerId: string;
  layerTitle: string;
  gapAction: string;
};
export type LayerData = { id: string; no: string; title: string; tier: string; skills: SkillData[] };
export type PathData = { id: string; name: string; note: string; keys: Record<string, number> };
export type ProjectData = {
  id: string;
  no: string;
  title: string;
  market: string;
  marketLabel: string;
  description: string;
  stack: string[];
};
export type StepData = { id: string; no: string; title: string; whenLabel: string; description: string; deliver: string };

type Props = {
  layers: LayerData[];
  paths: PathData[];
  projects: ProjectData[];
  steps: StepData[];
  resourcesBySkill: Record<string, { title: string; url: string }[]>;
  initialRatings: Record<string, number>;
  initialProjectDone: Record<string, boolean>;
  initialStepDone: Record<string, boolean>;
};

const SCALE = [
  { v: 1, label: "Learning" },
  { v: 2, label: "Confident" },
  { v: 3, label: "Job-ready" },
];

export default function PlanClient({
  layers,
  paths,
  projects,
  steps,
  resourcesBySkill,
  initialRatings,
  initialProjectDone,
  initialStepDone,
}: Props) {
  const [ratings, setRatings] = useState<Record<string, number>>(initialRatings);
  const [projectDone, setProjectDone] = useState<Record<string, boolean>>(initialProjectDone);
  const [stepDone, setStepDone] = useState<Record<string, boolean>>(initialStepDone);
  const [saved, setSaved] = useState(true);

  const allSkills = useMemo<GapInput[]>(() => layers.flatMap((l) => l.skills), [layers]);

  const overall = overallReadiness(layers, ratings);
  const [label, note] = readinessLabel(overall);
  const layerPcts = layers.map((l) => ({ ...l, pct: layerReadiness(l.skills, ratings) }));
  const gaps = topGaps(allSkills, ratings, 4);
  const pathFits = paths
    .map((p) => ({ ...p, score: pathScore(p.keys, ratings) }))
    .sort((a, b) => b.score - a.score);
  const lead = Math.max(0, ...pathFits.map((p) => p.score));

  async function persist(url: string, body: unknown) {
    setSaved(false);
    try {
      await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    } finally {
      setSaved(true);
    }
  }

  function rate(skillId: string, v: number) {
    const next = ratings[skillId] === v ? v - 1 : v;
    const value = Math.max(0, next);
    setRatings((r) => ({ ...r, [skillId]: value }));
    void persist("/api/ratings", { skillId, value });
  }

  function toggleProject(id: string) {
    const done = !projectDone[id];
    setProjectDone((p) => ({ ...p, [id]: done }));
    void persist("/api/progress", { kind: "project", id, done });
  }

  function toggleStep(id: string) {
    const done = !stepDone[id];
    setStepDone((s) => ({ ...s, [id]: done }));
    void persist("/api/progress", { kind: "step", id, done });
  }

  const projShipped = projects.filter((p) => projectDone[p.id]).length;

  return (
    <div>
      {/* ============ ASSESSMENT TWO-PANEL ============ */}
      <div className="grid border border-rule bg-surface lg:grid-cols-[1.4fr_1fr]">
        {/* LEFT — rate */}
        <div className="border-rule p-7 lg:border-r">
          <div className="mono mb-5 flex flex-wrap gap-4 text-[11px] text-muted">
            {SCALE.map((s) => (
              <span key={s.v} className="inline-flex items-center gap-1.5">
                <i className="inline-block h-2 w-2 rounded-full bg-indigo" style={{ opacity: s.v / 3 }} />
                {s.label}
              </span>
            ))}
          </div>
          {layers.map((l) => (
            <div key={l.id} className="mb-6">
              <div className="mono mb-2.5 flex justify-between text-[11px] uppercase tracking-[0.08em] text-muted">
                <span>
                  {l.no} · {l.title}
                </span>
                <span>{layerReadiness(l.skills, ratings)}%</span>
              </div>
              {l.skills.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-3 border-t border-rule-soft py-2 first:border-t-0">
                  <div className="text-[13.5px] font-medium">
                    {s.name}
                    <small className="mono block text-[11px] font-normal text-muted">{s.sub}</small>
                  </div>
                  <div className="flex flex-none gap-1.5">
                    {SCALE.map((sc) => {
                      const on = (ratings[s.id] ?? 0) >= sc.v;
                      return (
                        <button
                          key={sc.v}
                          onClick={() => rate(s.id, sc.v)}
                          aria-label={`${s.name} level ${sc.v} — ${sc.label}`}
                          className={`h-4 w-4 rounded-full border transition-colors ${
                            on ? "border-indigo bg-indigo" : "border-rule bg-paper hover:border-indigo-2"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* RIGHT — readiness */}
        <div className="bg-paper-2 p-7">
          {/* ring */}
          <div className="mb-5 flex items-center gap-5">
            <ReadinessRing pct={overall} />
            <div>
              <div className="display text-[20px] font-medium">{label}</div>
              <p className="mt-1 text-[13px] leading-snug text-ink-soft">{note}</p>
            </div>
          </div>

          {/* radar */}
          <div className="mb-4 flex justify-center">
            <Radar layers={layerPcts} />
          </div>

          {/* layer bars */}
          <div className="mb-5 flex flex-col gap-2.5">
            {layerPcts.map((l) => (
              <div key={l.id} className="grid grid-cols-[120px_1fr_36px] items-center gap-2.5">
                <span className="mono text-[11px] text-muted">
                  {l.no} {l.title}
                </span>
                <div className="h-2 overflow-hidden rounded-sm bg-rule">
                  <div className="h-full rounded-sm bg-indigo transition-[width] duration-500" style={{ width: `${l.pct}%` }} />
                </div>
                <span className="mono text-right text-[12px] font-medium">{l.pct}%</span>
              </div>
            ))}
          </div>

          {/* gaps */}
          <div className="border-t border-rule pt-4">
            <h4 className="mono mb-3 text-[12px] uppercase tracking-[0.06em] text-muted">Your top gaps to close</h4>
            {gaps.length === 0 ? (
              <div className="flex items-center gap-2 py-2 text-[13px] text-safe">
                ◆ No major gaps — you&apos;re job-ready across the board. Time to apply.
              </div>
            ) : (
              gaps.map((g, i) => (
                <div key={g.skill.id} className="flex gap-3 border-t border-rule-soft py-2.5 first:border-t-0">
                  <div className="mono flex h-[22px] w-[22px] flex-none items-center justify-center rounded-md bg-risk-soft text-[12px] font-bold text-risk">
                    {i + 1}
                  </div>
                  <div>
                    <div className="text-[13.5px] font-semibold">
                      {g.skill.name} <span className="mono text-[11px] font-normal text-muted">{g.skill.layerTitle}</span>
                    </div>
                    <div className="mt-0.5 text-[12.5px] leading-snug text-ink-soft">{g.skill.gapAction}</div>
                    {(resourcesBySkill[g.skill.id] ?? []).length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {resourcesBySkill[g.skill.id].slice(0, 3).map((r) => (
                          <a
                            key={r.url}
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mono text-[11px] text-indigo underline decoration-dotted underline-offset-2 hover:text-indigo-2"
                          >
                            {r.title} ↗
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* path-fit */}
          <h4 className="mono mb-2 mt-5 text-[12px] uppercase tracking-[0.06em] text-muted">Path fit today</h4>
          <div className="grid gap-px bg-rule sm:grid-cols-3">
            {pathFits.map((p) => {
              const isLead = p.score === lead && lead > 0;
              return (
                <div key={p.id} className={`relative p-3.5 ${isLead ? "bg-indigo-soft" : "bg-paper"}`}>
                  {isLead && (
                    <span className="mono absolute right-2 top-2 text-[9px] uppercase tracking-wide text-indigo">best fit</span>
                  )}
                  <div className="text-[12.5px] font-semibold">{p.name}</div>
                  <div className="display text-[26px]">
                    {p.score}
                    <small className="text-[14px] text-muted">%</small>
                  </div>
                  <div className="text-[11px] leading-snug text-muted">{p.note}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* footer — saved + snapshot */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-t-0 border-rule bg-surface px-6 py-3.5">
        <span className="mono flex items-center gap-2 text-[12px] text-muted">
          <i className={`inline-block h-1.5 w-1.5 rounded-full ${saved ? "bg-safe" : "bg-watch"}`} />
          {saved ? "Saved to your profile" : "Saving…"}
        </span>
        <button
          onClick={() =>
            exportSnapshot({
              overall,
              label,
              note,
              layers: layerPcts.map((l) => ({ no: l.no, title: l.title, pct: l.pct })),
              gaps: gaps.map((g) => ({ name: g.skill.name, action: g.skill.gapAction })),
              bestPath: pathFits[0] ? { name: pathFits[0].name, score: pathFits[0].score } : null,
            })
          }
          className="mono border border-indigo px-3.5 py-1.5 text-[11px] uppercase tracking-wide text-indigo hover:bg-indigo hover:text-surface"
        >
          ↓ Save snapshot
        </button>
      </div>

      {/* ============ PROJECTS ============ */}
      <div className="mt-16">
        <div className="mb-6 grid gap-8 md:grid-cols-[120px_1fr]">
          <div className="mono self-start border-t-2 border-indigo pt-3.5 text-[11px] tracking-[0.2em] text-indigo">CH. 02 / BUILD</div>
          <div>
            <h2 className="display max-w-[22ch] text-[clamp(26px,3.4vw,40px)] font-normal leading-tight">
              The portfolio that gets you hired.
            </h2>
            <p className="mt-3 max-w-[64ch] text-[16px] text-ink-soft">
              Three deployed projects beat ten notebooks. Tick each as you ship it — it syncs with your readiness.{" "}
              <span className="mono text-[13px] text-muted">
                {projShipped} / {projects.length} shipped
                {projShipped >= 3 ? " · you have the canonical trio — start applying" : " · aim for 3 deployed"}
              </span>
            </p>
          </div>
        </div>
        <div className="grid gap-3.5 md:grid-cols-2">
          {projects.map((p) => {
            const done = !!projectDone[p.id];
            return (
              <button
                key={p.id}
                onClick={() => toggleProject(p.id)}
                className={`relative block border p-5 text-left transition-colors ${
                  done ? "border-safe bg-safe-soft" : "border-rule bg-surface hover:border-indigo-2"
                }`}
              >
                <span className="mono absolute right-4 top-4 text-[10px] uppercase tracking-wide text-muted">{p.marketLabel}</span>
                <div className="mb-2 flex items-center gap-2.5">
                  <span className={`flex h-5 w-5 items-center justify-center rounded-sm border text-[12px] ${done ? "border-safe bg-safe text-surface" : "border-rule"}`}>
                    {done ? "✓" : ""}
                  </span>
                  <span className="mono text-[11px] text-muted">{p.no}</span>
                </div>
                <h4 className="display text-[19px] font-medium">{p.title}</h4>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{p.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <span key={s} className="mono border border-rule bg-paper px-2 py-0.5 text-[10px] tracking-wide text-muted">
                      {s}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============ ROADMAP ============ */}
      <div className="mt-16">
        <div className="mb-6 grid gap-8 md:grid-cols-[120px_1fr]">
          <div className="mono self-start border-t-2 border-indigo pt-3.5 text-[11px] tracking-[0.2em] text-indigo">CH. 03 / ROADMAP</div>
          <div>
            <h2 className="display max-w-[22ch] text-[clamp(26px,3.4vw,40px)] font-normal leading-tight">
              Your sequence, at 2–3 focused hours a day.
            </h2>
            <p className="mt-3 max-w-[64ch] text-[16px] text-ink-soft">
              Click a node to mark a stage done — it syncs with your readiness above. The early nodes start pre-marked
              since you have a data-science base.
            </p>
          </div>
        </div>
        <div className="border-l-2 border-rule pl-0">
          {steps.map((s) => {
            const done = !!stepDone[s.id];
            return (
              <div key={s.id} className="relative grid grid-cols-[40px_1fr] gap-4 pb-7 pl-5">
                <button
                  onClick={() => toggleStep(s.id)}
                  aria-label={`${s.title} ${done ? "done" : "not done"}`}
                  className={`-ml-[31px] flex h-9 w-9 flex-none items-center justify-center rounded-full border-2 text-[13px] font-bold transition-colors ${
                    done ? "border-indigo bg-indigo text-surface" : "border-rule bg-paper text-muted hover:border-indigo-2"
                  }`}
                >
                  {done ? "✓" : s.no}
                </button>
                <div>
                  <h4 className="display flex flex-wrap items-center gap-2.5 text-[18px] font-medium">
                    {s.title}
                    <span className="mono text-[11px] font-normal text-muted">{s.whenLabel}</span>
                  </h4>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">{s.description}</p>
                  <div className="mono mt-1.5 flex items-center gap-1.5 text-[12px] text-safe">◆ deliverable · {s.deliver}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Radar({ layers }: { layers: { no: string; pct: number }[] }) {
  const cx = 110;
  const cy = 104;
  const R = 78;
  const N = layers.length;
  const ang = (i: number) => ((-90 + (i * 360) / N) * Math.PI) / 180;
  const pt = (i: number, rad: number): [number, number] => [cx + Math.cos(ang(i)) * rad, cy + Math.sin(ang(i)) * rad];
  const rings = [0.25, 0.5, 0.75, 1].map((g) =>
    Array.from({ length: N }, (_, i) => pt(i, R * g).join(",")).join(" "),
  );
  const dpts = layers.map((l, i) => pt(i, R * (l.pct / 100)).join(",")).join(" ");
  return (
    <svg width="220" height="208" viewBox="0 0 220 208" role="img" aria-label="Readiness radar across skill layers">
      {rings.map((pts, i) => (
        <polygon key={i} points={pts} fill="none" stroke="var(--color-rule)" strokeWidth="1" />
      ))}
      {layers.map((_, i) => {
        const [x, y] = pt(i, R);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--color-rule)" strokeWidth="1" />;
      })}
      <polygon points={dpts} fill="rgba(58,46,171,.16)" stroke="var(--color-indigo)" strokeWidth="2" />
      {layers.map((l, i) => {
        const [x, y] = pt(i, R * (l.pct / 100));
        return <circle key={i} cx={x} cy={y} r="3" fill="var(--color-indigo)" />;
      })}
      {layers.map((l, i) => {
        const [lx, ly] = pt(i, R + 16);
        const anchor = Math.abs(lx - cx) < 5 ? "middle" : lx > cx ? "start" : "end";
        return (
          <text key={i} x={lx} y={ly + 3} fontSize="10" className="mono" fill="var(--color-muted)" textAnchor={anchor}>
            {l.no}
          </text>
        );
      })}
    </svg>
  );
}
