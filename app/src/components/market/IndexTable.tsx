"use client";

import { useMemo, useState } from "react";
import { heatColor, riskLabel, riskLevel } from "@/lib/scoring";

export type Occ = {
  role: string;
  sector: string;
  score: number;
  salary: string;
  growth: string;
  horizon: string;
  employment: number;
  summary: string;
  drivers: string[];
  evidence: string;
  isTarget: boolean;
};

type SortKey = "rank" | "role" | "sector" | "score" | "salary" | "growth" | "horizon";

const RISK_BADGE: Record<string, string> = {
  critical: "text-surface bg-risk border-risk",
  risk: "text-risk border-risk",
  watch: "text-watch border-watch",
  safe: "text-safe border-safe",
};

function parseSalary(v: string) {
  if (!v || v === "varies") return 0;
  return parseFloat(v.replace(/[^0-9.]/g, "")) || 0;
}
function parseGrowth(v: string) {
  return parseFloat(v.replace("%", "").replace("+", "")) || 0;
}

export default function IndexTable({ occupations, sectors }: { occupations: Occ[]; sectors: string[] }) {
  const [sector, setSector] = useState("all");
  const [risk, setRisk] = useState("all");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [asc, setAsc] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo(() => {
    const filtered = occupations.filter((o) => {
      if (sector !== "all" && o.sector !== sector) return false;
      if (risk !== "all" && riskLevel(o.score) !== risk) return false;
      if (search && !o.role.toLowerCase().includes(search.toLowerCase()) && !o.sector.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    const sorted = [...filtered].sort((a, b) => {
      let av: number | string, bv: number | string;
      switch (sortKey) {
        case "rank":
        case "score": av = a.score; bv = b.score; break;
        case "salary": av = parseSalary(a.salary); bv = parseSalary(b.salary); break;
        case "growth": av = parseGrowth(a.growth); bv = parseGrowth(b.growth); break;
        case "horizon": { const m: Record<string, number> = { "1y": 1, "5y": 2, "10y": 3 }; av = m[a.horizon]; bv = m[b.horizon]; break; }
        default: av = a[sortKey] as string; bv = b[sortKey] as string;
      }
      if (typeof av === "string") return asc ? av.localeCompare(bv as string) : (bv as string).localeCompare(av);
      return asc ? av - (bv as number) : (bv as number) - av;
    });
    return sorted;
  }, [occupations, sector, risk, search, sortKey, asc]);

  function sortBy(key: SortKey) {
    if (sortKey === key) setAsc(!asc);
    else { setSortKey(key); setAsc(false); }
  }

  const TH = ({ k, label, className = "" }: { k: SortKey; label: string; className?: string }) => (
    <th
      onClick={() => sortBy(k)}
      className={`mono cursor-pointer select-none border-b border-rule bg-paper-2 px-3.5 py-3 text-left text-[10px] uppercase tracking-wider text-muted hover:text-ink ${className}`}
    >
      {label}
      {sortKey === k && <span className="text-accent">{asc ? " ▴" : " ▾"}</span>}
    </th>
  );

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3 border border-rule bg-paper-2 p-4">
        <label className="mono text-[10px] uppercase tracking-wider text-muted">Sector</label>
        <select value={sector} onChange={(e) => setSector(e.target.value)} className="border border-rule bg-paper px-2.5 py-1.5 text-[13px]">
          <option value="all">All sectors</option>
          {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <label className="mono text-[10px] uppercase tracking-wider text-muted">Risk</label>
        <select value={risk} onChange={(e) => setRisk(e.target.value)} className="border border-rule bg-paper px-2.5 py-1.5 text-[13px]">
          <option value="all">All levels</option>
          <option value="critical">Critical (80+)</option>
          <option value="risk">High (60–79)</option>
          <option value="watch">Moderate (35–59)</option>
          <option value="safe">Low (&lt; 35)</option>
        </select>
        <label className="mono text-[10px] uppercase tracking-wider text-muted">Search</label>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. ML engineer, paralegal…" className="min-w-[200px] flex-1 border border-rule bg-paper px-2.5 py-1.5 text-[13px]" />
        <span className="mono text-[11px] tracking-wide text-muted">{rows.length} shown</span>
      </div>

      <div className="overflow-x-auto border border-rule bg-surface">
        <table className="w-full min-w-[880px] border-collapse text-[13px]">
          <thead>
            <tr>
              <TH k="rank" label="#" className="w-12" />
              <TH k="role" label="Occupation" />
              <TH k="sector" label="Sector" />
              <TH k="score" label="Replaceability" />
              <TH k="salary" label="Median pay" />
              <TH k="growth" label="Growth '24–'34" />
              <TH k="horizon" label="Risk level" />
              <th className="w-9 border-b border-rule bg-paper-2" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={8} className="mono p-10 text-center text-[12px] tracking-wider text-muted">No occupations match these filters.</td></tr>
            ) : rows.map((o, i) => {
              const color = heatColor(o.score);
              const lvl = riskLevel(o.score);
              const isOpen = open === o.role;
              return (
                <FragmentRow key={o.role} o={o} i={i} color={color} lvl={lvl} isOpen={isOpen} onToggle={() => setOpen(isOpen ? null : o.role)} />
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 border-l-2 border-accent py-1.5 pl-3.5 text-[12px] text-muted">
        Replaceability is task-weighted, not headcount-weighted. A score of 80+ implies most tasks are automatable now;
        whether headcount actually falls depends on adoption, regulation, and how employers reorganize work.
      </p>
    </div>
  );

  function FragmentRow({ o, i, color, lvl, isOpen, onToggle }: { o: Occ; i: number; color: string; lvl: string; isOpen: boolean; onToggle: () => void }) {
    return (
      <>
        <tr onClick={onToggle} className={`cursor-pointer border-b border-rule-soft transition-colors ${isOpen ? "bg-highlight" : "hover:bg-paper-2"}`}>
          <td className="mono px-3.5 py-3.5 text-muted">{String(i + 1).padStart(2, "0")}</td>
          <td className="px-3.5 py-3.5 font-medium">
            {o.role}
            {o.isTarget && <span className="mono ml-2 border border-indigo px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-indigo">◆ your target</span>}
          </td>
          <td className="mono px-3.5 py-3.5 text-[10px] uppercase tracking-wide text-muted">{o.sector}</td>
          <td className="px-3.5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="h-1.5 w-28 overflow-hidden rounded-sm bg-rule">
                <div className="h-full rounded-sm" style={{ width: `${o.score}%`, background: color }} />
              </div>
              <span className="mono w-7 text-right text-[12px] font-medium">{o.score}</span>
            </div>
          </td>
          <td className="mono px-3.5 py-3.5 text-[12px]">{o.salary}</td>
          <td className="mono px-3.5 py-3.5 text-[12px]" style={{ color: o.growth.includes("-") ? "var(--color-risk)" : "var(--color-safe)" }}>{o.growth}</td>
          <td className="px-3.5 py-3.5">
            <span className={`mono inline-block border px-2 py-0.5 text-[10px] uppercase tracking-wide ${RISK_BADGE[lvl]}`}>{riskLabel(o.score)}</span>
          </td>
          <td className="mono px-3.5 py-3.5 text-right text-[14px] text-muted">{isOpen ? "×" : "+"}</td>
        </tr>
        {isOpen && (
          <tr className="bg-highlight">
            <td colSpan={8} className="px-0 py-0">
              <div className="grid gap-9 p-7 md:grid-cols-[2fr_1fr]">
                <div>
                  <h4 className="display mb-2 text-[22px] font-medium">{o.role}</h4>
                  <p className="mb-3.5 text-[14px] leading-relaxed text-ink-soft">{o.summary}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {o.drivers.map((d) => <span key={d} className="mono border border-ink bg-paper px-2.5 py-1 text-[11px] tracking-wide">{d}</span>)}
                  </div>
                  <p className="mt-4 text-[12px] text-muted"><span className="mono text-[10px] uppercase tracking-wide text-accent">Primary evidence · </span>{o.evidence}</p>
                  {o.isTarget && (
                    <a href="/plan" className="mono mt-4 inline-block bg-indigo px-3 py-1.5 text-[11px] uppercase tracking-wide text-surface hover:bg-indigo-2">
                      This is your target → build your plan
                    </a>
                  )}
                </div>
                <div>
                  <div className="grid grid-cols-2 gap-3.5">
                    <Stat l="Replaceability" v={`${o.score}/100`} color={color} />
                    <Stat l="Time horizon" v={o.horizon === "1y" ? "< 1 yr" : o.horizon === "5y" ? "~5 yr" : "~10 yr"} />
                    <Stat l="US median pay" v={o.salary} small />
                    <Stat l="Growth '24–'34" v={o.growth} small color={o.growth.includes("-") ? "var(--color-risk)" : "var(--color-safe)"} />
                  </div>
                  <div className="mt-3.5 text-[12px] text-muted">Workforce size: ~{o.employment < 100000 ? (o.employment / 1000).toFixed(1) : Math.round(o.employment / 1000)}K U.S.</div>
                </div>
              </div>
            </td>
          </tr>
        )}
      </>
    );
  }
}

function Stat({ l, v, color, small }: { l: string; v: string; color?: string; small?: boolean }) {
  return (
    <div className="border border-rule bg-paper px-3.5 py-3">
      <div className="mono text-[10px] uppercase tracking-wide text-muted">{l}</div>
      <div className="display mt-1" style={{ fontSize: small ? 18 : 22, color }}>{v}</div>
    </div>
  );
}
