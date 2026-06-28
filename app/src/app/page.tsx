import Link from "next/link";
import { prisma } from "@/lib/db";
import { NAV } from "@/lib/nav";
import { overallReadiness, pathScore, readinessLabel, topGaps, type GapInput } from "@/lib/scoring";
import { ReadinessRing } from "@/components/ui/ReadinessRing";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [profile, layers, steps, projects, paths] = await Promise.all([
    prisma.profile.findFirst({ include: { ratings: true, projects: true, steps: true } }),
    prisma.skillLayer.findMany({ orderBy: { order: "asc" }, include: { skills: { orderBy: { order: "asc" } } } }),
    prisma.roadmapStep.findMany({ orderBy: { order: "asc" } }),
    prisma.project.findMany({ orderBy: { order: "asc" } }),
    prisma.path.findMany({ include: { keys: true } }),
  ]);

  const ratings: Record<string, number> = {};
  for (const r of profile?.ratings ?? []) ratings[r.skillId] = r.value;
  const stepDone = new Set((profile?.steps ?? []).filter((s) => s.done).map((s) => s.stepId));
  const projDone = new Set((profile?.projects ?? []).filter((p) => p.done).map((p) => p.projectId));

  const overall = overallReadiness(layers, ratings);
  const [label, note] = readinessLabel(overall);

  const allSkills: GapInput[] = layers.flatMap((l) =>
    l.skills.map((s) => ({ id: s.id, layerId: s.layerId, weight: s.weight, name: s.name, layerTitle: l.title, gapAction: s.gapAction })),
  );
  const gaps = topGaps(allSkills, ratings, 3);
  const topGap = gaps[0]?.skill ?? null;

  const nextStep = steps.find((s) => !stepDone.has(s.id)) ?? null;
  const shipped = projects.filter((p) => projDone.has(p.id)).length;

  const bestPath = paths
    .map((p) => ({ name: p.name, score: pathScore(Object.fromEntries(p.keys.map((k) => [k.skillId, k.weight])), ratings) }))
    .sort((a, b) => b.score - a.score)[0];

  const primary =
    overall === 0
      ? { text: "Rate your skills to generate your plan", href: "/plan" }
      : nextStep
        ? { text: `Roadmap · ${nextStep.title}`, href: "/plan#assessment" }
        : { text: "You're through the roadmap — start applying", href: "/salary" };

  return (
    <div>
      {/* hero */}
      <div className="border-b border-rule">
        <div className="mx-auto grid max-w-[1240px] gap-8 px-6 py-14 lg:grid-cols-[1.4fr_1fr] lg:items-start lg:py-20">
          <div>
            <p className="mb-4 text-[11px] font-medium uppercase tracking-wide text-muted">
              Assess · Plan · Track · Land the role
            </p>
            <h1 className="display max-w-[18ch] text-[clamp(32px,5.5vw,58px)] font-normal leading-[1.02]">
              Your command center for breaking into{" "}
              <em className="not-italic text-indigo">AI/ML engineering</em>.
            </h1>
            <p className="mt-4 max-w-[58ch] text-[16px] leading-relaxed text-ink-soft">
              A macro view of where AI is reshaping work, fused with your own assessment, salary
              outlook, roadmap, and a curated resource library — all saved to your local database.
            </p>
            <Link
              href={primary.href}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-indigo-2"
            >
              {overall === 0 ? "Start your assessment" : "Continue your plan"}
              <span aria-hidden>→</span>
            </Link>
          </div>

          {/* readiness card */}
          <div className="card p-6">
            <p className="mb-4 text-[11px] font-medium uppercase tracking-wide text-muted">Your readiness · live</p>
            <div className="flex items-center gap-5">
              <ReadinessRing pct={overall} size={112} />
              <div>
                <div className="text-[18px] font-semibold text-ink">{label}</div>
                <p className="mt-1 text-[13px] leading-snug text-muted">{note}</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-rule pt-4">
              <Mini k="Projects shipped" v={`${shipped} / ${projects.length}`} />
              <Mini k="Best-fit path" v={bestPath && bestPath.score > 0 ? `${bestPath.name.split(" ")[0]} · ${bestPath.score}%` : "—"} />
            </div>
          </div>
        </div>
      </div>

      {/* next action */}
      {overall > 0 && (
        <div className="border-b border-rule-soft bg-surface">
          <div className="mx-auto max-w-[1240px] px-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-indigo">Your next move</p>
                <p className="text-[16px] font-medium text-ink">{primary.text}</p>
                {topGap && (
                  <p className="mt-1 text-[13px] text-muted">
                    Biggest gap: <span className="font-medium text-ink-soft">{topGap.name}</span> —{" "}
                    {topGap.gapAction}{" "}
                    <Link href={`/library?skill=${topGap.id}`} className="text-indigo underline underline-offset-2 hover:text-indigo-2">
                      find resources →
                    </Link>
                  </p>
                )}
              </div>
              <Link
                href={primary.href}
                className="rounded-lg border border-indigo px-3.5 py-2 text-[13px] font-medium text-indigo transition-colors hover:bg-indigo hover:text-white"
              >
                Go →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* section nav */}
      <div className="mx-auto max-w-[1240px] px-6 py-12">
        <p className="mb-5 text-[11px] font-medium uppercase tracking-wide text-muted">Explore</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NAV.filter((n) => n.href !== "/").map((n) => (
            <Link key={n.href} href={n.href} className="card group p-5 transition-shadow hover:shadow-[var(--shadow-md)]">
              <p className="text-[11px] font-medium text-muted">{n.tag}</p>
              <p className="mt-2 text-[16px] font-semibold text-ink transition-colors group-hover:text-indigo">{n.label}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function Mini({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-muted">{k}</p>
      <p className="mt-0.5 text-[16px] font-semibold text-ink">{v}</p>
    </div>
  );
}
