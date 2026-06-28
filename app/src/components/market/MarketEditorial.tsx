import Link from "next/link";
import { REGIONS, RESKILL, SOURCES, TIMELINE } from "@/lib/content";

export function Timeline() {
  return (
    <div className="grid border border-rule md:grid-cols-3">
      {TIMELINE.map((col, ci) => (
        <div key={col.year} className={`bg-surface p-7 ${ci < 2 ? "border-b border-rule md:border-b-0 md:border-r" : ""}`}>
          <div className="mb-4 flex items-baseline gap-2.5 border-b border-rule-soft pb-3">
            <div className="display text-[34px] leading-none">{col.year}</div>
            <div className="mono text-[11px] uppercase tracking-wide text-muted">{col.label}</div>
          </div>
          <ul>
            {col.items.map((it) => (
              <li key={it.who} className="grid grid-cols-[1fr_auto] gap-3 border-b border-dashed border-rule-soft py-2.5 text-[13px] last:border-b-0">
                <span className="font-medium">{it.who}</span>
                <span className={`mono text-[12px] ${it.safe ? "text-safe" : "text-risk"}`}>{it.pct}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function Regions() {
  return (
    <div className="grid border border-rule md:grid-cols-3">
      {REGIONS.map((r, i) => (
        <div key={r.name} className={`p-7 ${i < 2 ? "border-b border-rule md:border-b-0 md:border-r" : ""}`}>
          <h4 className="display text-[22px] font-medium">{r.name}</h4>
          <div className="mono mb-4 mt-1 text-[11px] uppercase tracking-wide text-muted">
            Exposure · <b className="text-[14px] text-ink">{r.exposure}</b> of workforce
          </div>
          <p className="text-[13px] leading-relaxed text-ink-soft">{r.body}</p>
          <ul className="mt-2.5 text-[13px]">
            {r.points.map((p) => (
              <li key={p} className="border-b border-dashed border-rule-soft py-1.5 last:border-b-0">{p}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function Reskill() {
  return (
    <div className="grid border border-rule md:grid-cols-2">
      {RESKILL.map((r, i) => {
        const card = (
          <>
            <div className="mono mb-2 flex items-center gap-2 text-[11px] tracking-wide text-muted">
              {r.from} <span className="text-accent">→</span> {r.to}
            </div>
            <h4 className="display mb-2.5 text-[20px] font-medium leading-snug">{r.h}</h4>
            <p className="mb-3 text-[13px] leading-relaxed text-ink-soft">{r.p}</p>
            <div className="flex flex-wrap gap-1.5">
              {r.skills.map((s) => <span key={s} className="mono bg-paper-2 px-2 py-0.5 text-[11px] tracking-wide">{s}</span>)}
            </div>
            {r.target && (
              <div className="mono mt-3 inline-block bg-indigo px-2.5 py-1 text-[10px] uppercase tracking-wide text-surface group-hover:bg-indigo-2">
                Your pivot → open Your Plan
              </div>
            )}
          </>
        );
        const cls = `p-7 ${i % 2 === 0 ? "md:border-r border-rule" : ""} ${i < RESKILL.length - (RESKILL.length % 2 === 0 ? 2 : 1) ? "border-b border-rule" : ""}`;
        return r.target ? (
          <Link key={r.to} href="/plan" className={`group block bg-indigo-soft/40 transition-colors hover:bg-indigo-soft ${cls}`}>{card}</Link>
        ) : (
          <div key={r.to} className={cls}>{card}</div>
        );
      })}
    </div>
  );
}

export function Sources() {
  return (
    <div className="columns-1 gap-8 md:columns-2">
      {SOURCES.map((s) => (
        <div key={s.title} className="mb-0 break-inside-avoid border-b border-rule-soft py-3.5 text-[13px]">
          <div className="mono mb-1 text-[10px] uppercase tracking-wider text-accent">{s.org}</div>
          <div className="font-medium">{s.title}</div>
          <div className="mt-1 text-[12px] text-muted">{s.date}</div>
        </div>
      ))}
    </div>
  );
}
