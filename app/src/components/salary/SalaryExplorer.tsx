"use client";

import { useState } from "react";
import { ROLE_LABELS, SALARY_LEVERS, SALARY_MAX } from "@/lib/content";

export type CityBand = {
  city: string;
  label: string;
  col: number;
  edge: string;
  bands: Record<string, [number, number]>; // exp -> [low, high]
};

const EXP = [
  { id: "fresher", label: "Fresher · 0–2 yr" },
  { id: "mid", label: "Mid · 3–6 yr" },
  { id: "senior", label: "Senior · 7+ yr" },
];

export default function SalaryExplorer({ cities }: { cities: CityBand[] }) {
  const [cityId, setCityId] = useState(cities[0]?.city ?? "blr");
  const [exp, setExp] = useState("fresher");
  const [col, setCol] = useState(false);

  const city = cities.find((c) => c.city === cityId) ?? cities[0];
  const [rawLow, rawHigh] = city.bands[exp] ?? [0, 0];
  const f = col ? 1 / city.col : 1;
  const low = Math.round(rawLow * f);
  const high = Math.round(rawHigh * f);
  const left = Math.min((low / SALARY_MAX) * 100, 100);
  const width = Math.min((high / SALARY_MAX) * 100 - left, 100 - left);

  return (
    <div className="border border-rule bg-surface">
      {/* controls */}
      <div className="grid gap-px bg-rule md:grid-cols-2">
        <Control label="City / market">
          <Seg options={cities.map((c) => ({ id: c.city, label: c.label }))} value={cityId} onChange={setCityId} />
        </Control>
        <Control label="Experience">
          <Seg options={EXP} value={exp} onChange={setExp} />
        </Control>
      </div>

      {/* result */}
      <div className="p-7">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div className="text-[14px] text-ink-soft">
            CTC for <b>{ROLE_LABELS[exp]}</b> in <b>{city.label}</b>
          </div>
          <div className="mono display text-[28px] text-indigo">
            ₹{low}–{high} <small className="text-[15px] text-muted">LPA</small>
          </div>
        </div>

        <label className="mb-3 flex cursor-pointer items-center gap-2.5 text-[13px] text-ink-soft">
          <input type="checkbox" checked={col} onChange={(e) => setCol(e.target.checked)} className="h-4 w-4 accent-indigo" />
          Show cost-of-living adjusted (real purchasing power vs Bengaluru)
        </label>

        <div className="relative h-2.5 overflow-hidden rounded-sm bg-paper-2">
          <div
            className="absolute h-full rounded-sm bg-indigo transition-all duration-500"
            style={{ left: `${left}%`, width: `${Math.max(width, 1)}%` }}
          />
        </div>
        <div className="mono mt-1.5 flex justify-between text-[10px] text-muted">
          <span>₹0</span>
          <span>₹20</span>
          <span>₹40</span>
          <span>₹60</span>
          <span>₹80L</span>
        </div>
        <div className="mono mt-1 text-[11px] text-muted">
          {col ? "cost-of-living adjusted · purchasing power vs Bengaluru" : "annual total compensation (LPA)"}
        </div>

        <div className="mt-5 grid gap-px bg-rule sm:grid-cols-2">
          <Note k="What lifts you to the top of the band" v={SALARY_LEVERS[exp]} />
          <Note k="Local edge" v={city.edge} />
        </div>
      </div>
    </div>
  );
}

function Control({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface p-4">
      <label className="mono mb-2 block text-[10px] uppercase tracking-wider text-muted">{label}</label>
      {children}
    </div>
  );
}

function Seg({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            aria-pressed={active}
            className={`mono border px-2.5 py-1.5 text-[12px] transition-colors ${
              active ? "border-indigo bg-indigo text-surface" : "border-rule bg-paper text-ink-soft hover:border-indigo-2"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Note({ k, v }: { k: string; v: string }) {
  return (
    <div className="bg-paper-2 p-4">
      <div className="mono mb-1.5 text-[10px] uppercase tracking-wider text-muted">{k}</div>
      <div className="text-[13px] leading-relaxed text-ink-soft">{v}</div>
    </div>
  );
}
