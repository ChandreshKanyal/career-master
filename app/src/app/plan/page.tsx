import { prisma } from "@/lib/db";
import { Chapter, Section } from "@/components/ui/Chapter";
import PlanClient, {
  type LayerData,
  type PathData,
  type ProjectData,
  type StepData,
} from "@/components/plan/PlanClient";

export const metadata = { title: "Your Plan · Assessment & Roadmap" };

export const dynamic = "force-dynamic";

export default async function PlanPage() {
  const [profile, layers, paths, projects, steps, resources] = await Promise.all([
    prisma.profile.findFirst({
      include: { ratings: true, projects: true, steps: true },
    }),
    prisma.skillLayer.findMany({
      orderBy: { order: "asc" },
      include: { skills: { orderBy: { order: "asc" } } },
    }),
    prisma.path.findMany({ include: { keys: true } }),
    prisma.project.findMany({ orderBy: { order: "asc" } }),
    prisma.roadmapStep.findMany({ orderBy: { order: "asc" } }),
    prisma.resource.findMany({ select: { skillId: true, title: true, url: true } }),
  ]);

  const resourcesBySkill: Record<string, { title: string; url: string }[]> = {};
  for (const r of resources) (resourcesBySkill[r.skillId] ??= []).push({ title: r.title, url: r.url });

  const layerData: LayerData[] = layers.map((l) => ({
    id: l.id,
    no: l.no,
    title: l.title,
    tier: l.tier,
    skills: l.skills.map((s) => ({
      id: s.id,
      name: s.name,
      sub: s.sub,
      weight: s.weight,
      layerId: s.layerId,
      layerTitle: l.title,
      gapAction: s.gapAction,
    })),
  }));

  const pathData: PathData[] = paths.map((p) => ({
    id: p.id,
    name: p.name,
    note: p.note,
    keys: Object.fromEntries(p.keys.map((k) => [k.skillId, k.weight])),
  }));

  const projectData: ProjectData[] = projects.map((p) => ({
    id: p.id,
    no: p.no,
    title: p.title,
    market: p.market,
    marketLabel: p.marketLabel,
    description: p.description,
    stack: JSON.parse(p.stack) as string[],
  }));

  const stepData: StepData[] = steps.map((s) => ({
    id: s.id,
    no: s.no,
    title: s.title,
    whenLabel: s.whenLabel,
    description: s.description,
    deliver: s.deliver,
  }));

  const ratings: Record<string, number> = {};
  for (const r of profile?.ratings ?? []) ratings[r.skillId] = r.value;
  const projectDone: Record<string, boolean> = {};
  for (const p of profile?.projects ?? []) projectDone[p.projectId] = p.done;
  const stepDone: Record<string, boolean> = {};
  for (const s of profile?.steps ?? []) stepDone[s.stepId] = s.done;

  return (
    <div>
      {/* hero */}
      <header className="border-b border-rule">
        <div className="mx-auto max-w-[1240px] px-6 py-16">
          <p className="mb-5 text-[11px] font-medium uppercase tracking-wide text-indigo">
            Your command center · breaking into AI/ML
          </p>
          <h1 className="display max-w-[18ch] text-[clamp(34px,5.5vw,60px)] font-normal leading-[1.02]">
            Rate your skills. Get a <em className="font-light text-indigo">plan</em>.
          </h1>
          <p className="mt-5 max-w-[64ch] text-[16px] leading-relaxed text-ink-soft">
            Rate yourself once and this builds a personalized gap analysis against fresher-level AI/ML roles, scores your
            fit across three career paths, and tracks your projects and roadmap — saved as you go. Tuned for Mumbai
            fintech, remote-Bengaluru, and the GenAI track.
          </p>
        </div>
      </header>

      <Section id="assessment">
        <Chapter
          num="CH. 01 / ASSESS"
          title="Skill self-assessment & gap analysis."
          intro={
            <>
              Rate yourself honestly on each skill — the three dots run from <b>learning → confident → job-ready</b>.
              The right panel recomputes live: overall readiness, your top gaps, layer-by-layer strength, and which of
              the three paths you&apos;re closest to today. Everything saves automatically.
            </>
          }
        />
        <PlanClient
          layers={layerData}
          paths={pathData}
          projects={projectData}
          steps={stepData}
          resourcesBySkill={resourcesBySkill}
          initialRatings={ratings}
          initialProjectDone={projectDone}
          initialStepDone={stepDone}
        />
      </Section>
    </div>
  );
}
