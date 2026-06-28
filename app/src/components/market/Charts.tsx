"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { heatColor, SECTOR_COLORS } from "@/lib/scoring";
import { COUNTRY_DATA, NET_JOBS, SECTOR_DATA } from "@/lib/content";

const RISK = "#B23A3A";
const SAFE = "#2E7D6B";
const ACCENT = "#1B3A5C";
const GRID = "#E6E0D0";
const MUTED = "#5A6473";

const tooltipStyle = {
  background: "#F6F3EC",
  border: "1px solid #1B3A5C",
  borderRadius: 0,
  fontSize: 12,
  fontFamily: "var(--font-inter)",
  color: "#0E1419",
};

export function NetJobsChart() {
  const data = NET_JOBS.labels.map((l, i) => ({ name: l, v: NET_JOBS.values[i] }));
  const colors = [RISK, SAFE, ACCENT];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 13, fill: MUTED }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(v) => `${v}M`} tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${Math.abs(Number(v))}M jobs`, ""]} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
        <Bar dataKey="v" barSize={64} radius={[2, 2, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={colors[i]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SectorChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart layout="vertical" data={SECTOR_DATA} margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
        <CartesianGrid stroke={GRID} horizontal={false} />
        <XAxis type="number" domain={[0, 50]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="s" width={150} tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}% of sector tasks`, ""]} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
        <Bar dataKey="v" barSize={14} radius={[0, 2, 2, 0]}>
          {SECTOR_DATA.map((d, i) => (
            <Cell key={i} fill={heatColor(d.v * 1.4)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TechChart({ roles }: { roles: { role: string; score: number }[] }) {
  const data = [...roles].sort((a, b) => b.score - a.score);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart layout="vertical" data={data} margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
        <CartesianGrid stroke="rgba(246,243,236,0.08)" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "rgba(246,243,236,0.5)" }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="role" width={210} tick={{ fontSize: 11, fill: "#F6F3EC" }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}/100 replaceability`, ""]} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey="score" barSize={12} radius={[0, 2, 2, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={heatColor(d.score)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CountryChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={COUNTRY_DATA} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="c" tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} interval={0} angle={-30} textAnchor="end" height={70} />
        <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}% of ICT firms using AI`, ""]} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
        <Bar dataKey="v" barSize={26} radius={[2, 2, 0, 0]}>
          {COUNTRY_DATA.map((d, i) => (
            <Cell key={i} fill={d.c === "OECD avg (ICT)" ? RISK : ACCENT} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

type ScatterPoint = { role: string; sector: string; score: number; employment: number; salary: string; growth: string };

export function QuadrantChart({ points }: { points: ScatterPoint[] }) {
  const sectors = [...new Set(points.map((p) => p.sector))].sort();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 12, right: 16, bottom: 28, left: 4 }}>
        <CartesianGrid stroke="rgba(246,243,236,0.08)" />
        <XAxis
          type="number"
          dataKey="employment"
          scale="log"
          domain={[10000, 4000000]}
          ticks={[10000, 30000, 100000, 300000, 1000000, 3000000]}
          tickFormatter={(v) => (v >= 1000000 ? `${v / 1000000}M` : `${v / 1000}K`)}
          tick={{ fontSize: 10, fill: "rgba(246,243,236,0.5)" }}
          tickLine={false}
          name="US employment"
        />
        <YAxis
          type="number"
          dataKey="score"
          domain={[0, 100]}
          tick={{ fontSize: 10, fill: "rgba(246,243,236,0.5)" }}
          tickLine={false}
          name="Replaceability"
        />
        <Tooltip
          contentStyle={tooltipStyle}
          cursor={{ strokeDasharray: "3 3", stroke: "rgba(246,243,236,0.3)" }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const p = payload[0].payload as ScatterPoint;
            return (
              <div style={tooltipStyle as React.CSSProperties} className="p-3">
                <div className="display text-[15px]">{p.role}</div>
                <div className="mt-1 text-[12px]">
                  Sector: {p.sector}
                  <br />
                  Replaceability: {p.score}/100
                  <br />
                  US employment: ~{Math.round(p.employment / 1000)}K
                  <br />
                  Median pay: {p.salary} · Growth: {p.growth}
                </div>
              </div>
            );
          }}
        />
        {sectors.map((s) => (
          <Scatter key={s} name={s} data={points.filter((p) => p.sector === s)} fill={SECTOR_COLORS[s]} />
        ))}
      </ScatterChart>
    </ResponsiveContainer>
  );
}
