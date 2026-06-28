import { prisma } from "@/lib/db";
import { TARGET_ROLES } from "@/lib/scoring";
import { KEY_STATS, TOP_PAYING_AI } from "@/lib/content";
import { Chapter, ChartBlock, Section } from "@/components/ui/Chapter";
import IndexTable, { type Occ } from "@/components/market/IndexTable";
import { CountryChart, NetJobsChart, QuadrantChart, SectorChart, TechChart } from "@/components/market/Charts";
import { Regions, Reskill, Sources, Timeline } from "@/components/market/MarketEditorial";

export const metadata = { title: "The Market · Replaceability Index" };

export default async function MarketPage() {
  const raw = await prisma.occupation.findMany({ orderBy: { score: "desc" } });
  const occupations: Occ[] = raw.map((o) => ({
    role: o.role, sector: o.sector, score: o.score, salary: o.salary, growth: o.growth,
    horizon: o.horizon, employment: o.employment, summary: o.summary,
    drivers: JSON.parse(o.drivers) as string[], evidence: o.evidence,
    isTarget: TARGET_ROLES.has(o.role),
  }));
  const sectors = [...new Set(occupations.map((o) => o.sector))].sort();
  const techRoles = occupations.filter((o) => o.sector === "Tech").map((o) => ({ role: o.role, score: o.score }));
  const scatter = occupations.map((o) => ({ role: o.role, sector: o.sector, score: o.score, employment: o.employment, salary: o.salary, growth: o.growth }));

  return (
    <div>
      {/* hero */}
      <header className="border-b border-rule">
        <div className="mx-auto max-w-[1240px] px-6 py-16">
          <p className="mb-5 text-[11px] font-medium uppercase tracking-wide text-muted">
            Research synthesis · June 2026
          </p>
          <h1 className="display max-w-[15ch] text-[clamp(34px,5.5vw,60px)] font-normal leading-[1.02]">
            Which jobs survive the <em className="font-light text-accent">agentic</em> decade?
          </h1>
          <p className="mt-5 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
            An interactive synthesis of where AI is shifting the labor market — across 98 occupations, 13 sectors, and
            three time horizons. The resilient, high-growth end is exactly where your AI/ML plan is aimed.
          </p>
        </div>
        <div className="mx-auto max-w-[1240px]">
          <div className="grid grid-cols-2 border-t border-rule lg:grid-cols-4">
            {KEY_STATS.map((k, i) => (
              <div key={i} className={`p-8 ${i < 3 ? "border-r border-rule" : ""} ${i < 2 ? "border-b border-rule lg:border-b-0" : ""}`}>
                <div className="display text-[clamp(30px,3.5vw,48px)] font-normal leading-none text-ink">
                  {k.fig}<span className="text-[0.5em] text-muted">{k.unit}</span>
                </div>
                <div className="mt-2.5 text-[12px] leading-snug text-ink-soft">{k.label}</div>
                <div className="mt-2 text-[10px] tracking-wide text-muted">{k.src}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* CH 01 — big picture */}
      <Section id="picture">
        <Chapter num="CH. 01 / SCOPE" title="The story is task displacement, not job destruction."
          intro={<><b>40% of U.S. jobs contain a meaningful share of automatable tasks</b> — a forecast of reshaping, not layoffs. Most occupations lose some tasks to AI and gain new ones; a smaller set shrinks; a smaller set still disappears.</>} />
        <div className="grid gap-9 lg:grid-cols-[2fr_1fr]">
          <ChartBlock title="Where the global workforce nets out by 2030" sub="WEF Future of Jobs 2025 · 1,000+ employers across 55 economies" height={380}>
            <NetJobsChart />
          </ChartBlock>
          <div className="self-center">
            <h3 className="mb-3 text-[18px] font-semibold text-ink">The three lenses</h3>
            <p className="mb-3.5 text-[14px] leading-relaxed text-ink-soft"><b>Task exposure</b> — how much of a job AI can technically do.</p>
            <p className="mb-3.5 text-[14px] leading-relaxed text-ink-soft"><b>Adoption</b> — whether employers actually deploy it. It lags exposure by years.</p>
            <p className="text-[14px] leading-relaxed text-ink-soft"><b>Net displacement</b> — exposure minus what employers redirect into new work. The only number that matters to workers.</p>
          </div>
        </div>
        <ChartBlock title="Sector-level automation potential of current tasks" sub="Goldman Sachs & McKinsey consensus · % of tasks current AI could perform" height={420}>
          <SectorChart />
        </ChartBlock>
        <div className="relative my-9 rounded-[var(--radius-md)] bg-zinc-900 p-10 text-white">
          <blockquote className="display max-w-[70ch] text-[clamp(18px,2vw,26px)] font-light leading-snug">
            Half of all U.S. work hours could already be automated. <em className="text-highlight">Yet that does not mean half of all jobs would disappear</em> — many would change as specific tasks are automated.
          </blockquote>
          <cite className="mt-4 block text-[11px] uppercase tracking-wider text-white/50">— McKinsey Global Institute, Nov 2025</cite>
        </div>
      </Section>

      {/* CH 02 — rankings */}
      <Section id="rankings">
        <Chapter num="CH. 02 / INDEX" title="The Replaceability Index — 98 occupations, scored."
          intro={<>Each occupation scored 0–100, where higher means more task content is automatable within 5 years. Synthesized from Frey & Osborne, Goldman Sachs, McKinsey, the BLS, and Anthropic&apos;s Economic Index. <b>Click any row to expand.</b> Your AI/ML target roles are tagged <span className="text-indigo">◆</span>.</>} />
        <IndexTable occupations={occupations} sectors={sectors} />
      </Section>

      {/* CH 03 — quadrant */}
      <Section id="quadrant">
        <Chapter num="CH. 03 / MAP" title="Map: exposure versus headcount."
          intro={<>Each occupation by replaceability (vertical) and U.S. employment (horizontal, log scale). Color is sector. <b>Hover any point</b> for detail. Top-right is where disruption lands hardest in absolute terms.</>} />
        <div className="my-7 rounded-[var(--radius-md)] bg-zinc-900 p-8 text-white">
          <h3 className="text-[18px] font-semibold text-white">Replaceability vs. workforce size</h3>
          <p className="mb-5 text-[13px] text-white/50">Y: replaceability (0–100) · X: U.S. employment (log scale)</p>
          <div style={{ height: 520 }}><QuadrantChart points={scatter} /></div>
        </div>
      </Section>

      {/* CH 04 — tech deep-dive */}
      <Section id="tech">
        <Chapter num="CH. 04 / SOFTWARE" title="Inside computer science: every role is not the same role."
          intro={<>Coding is 35% of all Claude.ai usage, yet senior engineers, architects, and ML/safety specialists are in the strongest demand of the decade. The collapse is not of &ldquo;software&rdquo; — it is of <i>routine</i> software.</>} />
        <ChartBlock dark title="CS role-by-role exposure within the same field" sub="Replaceability score. Note the 70-point spread between manual QA and AI-safety research." height={560}>
          <TechChart roles={techRoles} />
        </ChartBlock>
        <div className="mt-8 grid gap-9 lg:grid-cols-[2fr_1fr]">
          <div>
            <h3 className="mb-3 text-[20px] font-semibold text-ink">What the early data shows</h3>
            <p className="mb-3.5 text-[15px] leading-relaxed text-ink-soft">Unemployment among 20–30 year-olds in tech-exposed roles rose nearly <b>3 points</b> between Jan 2025 and early 2026 (Goldman Sachs).</p>
            <p className="mb-3.5 text-[15px] leading-relaxed text-ink-soft">Yet the BLS still projects <b>15–17% growth</b> in software-developer employment through 2034. Junior coding work is contracting while the senior side grows.</p>
            <p className="text-[15px] leading-relaxed text-ink-soft">Fastest-growing per WEF: <b>AI & ML specialists</b>, <b>data engineers</b>, <b>fintech engineers</b>, <b>security specialists</b>, <b>software architects</b>. Fastest-shrinking: the generic &ldquo;computer programmer.&rdquo;</p>
          </div>
          <div className="card p-6">
            <h3 className="mb-1 text-[16px] font-semibold text-ink">Top-paying AI roles, 2026</h3>
            <p className="mb-3 text-[12px] text-muted">Median total comp · U.S. · Levels.fyi & BLS</p>
            <ul className="text-[13px]">
              {TOP_PAYING_AI.map((r) => (
                <li key={r.role} className="flex justify-between border-b border-rule-soft py-2.5 last:border-b-0">
                  <span>{r.role}</span><b>{r.pay}</b>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* CH 05 — timeline */}
      <Section id="timeline">
        <Chapter num="CH. 05 / HORIZON" title="Three horizons of disruption."
          intro="The same occupation can be safe today and exposed in five years. Percentages reflect task coverage, not job loss." />
        <Timeline />
      </Section>

      {/* CH 06 — regions */}
      <Section id="regions">
        <Chapter num="CH. 06 / GEOGRAPHY" title="The map is not flat. AI&apos;s impact follows GDP."
          intro={<>Advanced economies have ~60% workforce exposure, emerging markets ~40%, low-income ~26%. For the first time, technology disruption disproportionately hits <i>high-wage, urban</i> work.</>} />
        <Regions />
        <ChartBlock title="AI adoption in firms · selected OECD countries (ICT, 2025)" sub="% of ICT-sector firms using AI · Source: OECD" height={420}>
          <CountryChart />
        </ChartBlock>
      </Section>

      {/* CH 07 — reskill */}
      <Section id="reskill">
        <Chapter num="CH. 07 / PIVOT" title="Career pivots that actually map."
          intro={<>The realistic move is the adjacent one — using domain knowledge to step toward a role that uses AI as leverage. The <span className="text-indigo">highlighted</span> pivot is yours: Junior SWE → ML Engineer, which leads straight into Your Plan.</>} />
        <Reskill />
      </Section>

      {/* CH 08 — sources */}
      <Section id="sources">
        <Chapter num="CH. 08 / METHOD" title="Methodology & sources."
          intro="Replaceability scores are a synthesis, not a single source's number — weighing Frey & Osborne, Felten et al., Goldman Sachs, McKinsey, Anthropic's Economic Index, and BLS projections as a reality check." />
        <Sources />
      </Section>
    </div>
  );
}
