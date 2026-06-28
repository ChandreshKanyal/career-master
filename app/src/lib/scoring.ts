/**
 * Scoring + color helpers, ported from the two source HTMLs.
 * Pure functions — safe to use on the server or client.
 */

export type SkillLite = { id: string; layerId: string; weight: number };
export type LayerLite = { id: string; skills: SkillLite[] };
export type Ratings = Record<string, number>; // skillId -> 0..3

// Fresher target weights — foundation + core matter most.
const LAYER_WEIGHTS: Record<string, number> = { found: 1.3, core: 1.3, gen: 0.7, ops: 0.7 };
// Gap weighting — foundation/core gaps hurt more.
const GAP_LAYER_WEIGHTS: Record<string, number> = { found: 3, core: 3, gen: 1.4, ops: 1.4 };

export function layerReadiness(skills: SkillLite[], ratings: Ratings): number {
  let got = 0;
  let max = 0;
  for (const s of skills) {
    max += s.weight * 3;
    got += (ratings[s.id] ?? 0) * s.weight;
  }
  return max ? Math.round((got / max) * 100) : 0;
}

export function overallReadiness(layers: LayerLite[], ratings: Ratings): number {
  let got = 0;
  let max = 0;
  for (const l of layers) {
    const lw = LAYER_WEIGHTS[l.id] ?? 1;
    for (const s of l.skills) {
      const w = s.weight * lw;
      max += w * 3;
      got += (ratings[s.id] ?? 0) * w;
    }
  }
  return max ? Math.round((got / max) * 100) : 0;
}

export function pathScore(keys: Record<string, number>, ratings: Ratings): number {
  let got = 0;
  let max = 0;
  for (const [skillId, w] of Object.entries(keys)) {
    max += w * 3;
    got += (ratings[skillId] ?? 0) * w;
  }
  return max ? Math.round((got / max) * 100) : 0;
}

export type GapInput = SkillLite & { name: string; layerTitle: string; gapAction: string };

export function topGaps(skills: GapInput[], ratings: Ratings, limit = 4) {
  return skills
    .map((s) => ({
      skill: s,
      deficit: (3 - (ratings[s.id] ?? 0)) * s.weight * (GAP_LAYER_WEIGHTS[s.layerId] ?? 1),
    }))
    .filter((o) => o.deficit > 0)
    .sort((a, b) => b.deficit - a.deficit)
    .slice(0, limit);
}

export function readinessLabel(p: number): [string, string] {
  if (p === 0) return ["Not started", "Rate your skills to generate your personalized analysis."];
  if (p < 25) return ["Getting started", "Foundation first. Lock Python, SQL and core ML before reaching for GenAI."];
  if (p < 50) return ["Building base", "You're moving. Convert 'learning' skills to 'confident' and start shipping Project 1."];
  if (p < 70) return ["Approaching ready", "Close. A couple of deployed projects and the deployment layer will get you interview-ready."];
  if (p < 88) return ["Interview-ready", "Strong for fresher roles. Polish a deployment + GenAI project and start applying."];
  return ["Job-ready", "You're at the top of the fresher band. Apply broadly — Mumbai fintech + remote-Bengaluru."];
}

// --- Replaceability Index helpers (from the Report) ---

export type RiskLevel = "critical" | "risk" | "watch" | "safe";

export function riskLevel(score: number): RiskLevel {
  if (score >= 80) return "critical";
  if (score >= 60) return "risk";
  if (score >= 35) return "watch";
  return "safe";
}

export function riskLabel(score: number): string {
  if (score >= 80) return "Critical";
  if (score >= 60) return "High";
  if (score >= 35) return "Moderate";
  return "Low";
}

/** Smooth teal → ochre → crimson interpolation for replaceability score. */
export function heatColor(score: number): string {
  if (score < 50) {
    const t = score / 50;
    const r = Math.round(46 + (201 - 46) * t);
    const g = Math.round(125 + (154 - 125) * t);
    const b = Math.round(107 + (59 - 107) * t);
    return `rgb(${r},${g},${b})`;
  }
  const t = (score - 50) / 50;
  const r = Math.round(201 + (178 - 201) * t);
  const g = Math.round(154 + (58 - 154) * t);
  const b = Math.round(59 + (58 - 59) * t);
  return `rgb(${r},${g},${b})`;
}

export const SECTOR_COLORS: Record<string, string> = {
  Tech: "#1B3A5C", Legal: "#7A4D8C", Finance: "#0F6B8A", Healthcare: "#2E7D6B",
  Education: "#5A7A2C", Creative: "#C9542C", Administrative: "#8C5A2E",
  Services: "#B23A3A", Trades: "#3A6E3A", Transport: "#8C7A3C",
  Management: "#3A4F6E", Social: "#7A3C5C", Architecture: "#A87A2C",
};

/** The Hub's target roles — used to tag the Replaceability Index. */
export const TARGET_ROLES = new Set<string>([
  "ML Engineer",
  "AI / ML Research Scientist",
  "AI Safety / Alignment Researcher",
  "Data Engineer",
]);
