import { prisma } from "@/lib/db";
import { Chapter, Section } from "@/components/ui/Chapter";
import LibraryClient, { type LayerRef, type ResourceItem } from "@/components/library/LibraryClient";

export const metadata = { title: "Library · Resources & Skill Stack" };

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ skill?: string }>;
}) {
  const { skill: initialSkill } = await searchParams;

  const [layers, resources] = await Promise.all([
    prisma.skillLayer.findMany({
      orderBy: { order: "asc" },
      include: { skills: { orderBy: { order: "asc" } } },
    }),
    prisma.resource.findMany({
      include: { skill: { select: { name: true, order: true, layerId: true } } },
    }),
  ]);

  const skillOrder = new Map<string, number>();
  layers.forEach((l, li) => l.skills.forEach((s) => skillOrder.set(s.id, li * 100 + s.order)));

  const resourceItems: ResourceItem[] = resources
    .map((r) => ({
      id: r.id,
      title: r.title,
      url: r.url,
      provider: r.provider,
      skillId: r.skillId,
      skillName: r.skill.name,
      fmt: r.fmt,
      lvl: r.lvl,
      cost: r.cost,
      note: r.note,
    }))
    .sort((a, b) => (skillOrder.get(a.skillId) ?? 0) - (skillOrder.get(b.skillId) ?? 0));

  const layerRefs: LayerRef[] = layers.map((l) => ({
    id: l.id,
    no: l.no,
    title: l.title,
    meta: l.meta,
    tier: l.tier,
    skills: l.skills.map((s) => ({ id: s.id, name: s.name, description: s.description, demand: s.demand })),
  }));

  const skillNames = layers.flatMap((l) => l.skills.map((s) => ({ id: s.id, name: s.name })));

  return (
    <div>
      <header className="border-b border-rule">
        <div className="mx-auto max-w-[1240px] px-6 py-16">
          <p className="mb-5 text-[11px] font-medium uppercase tracking-wide text-indigo">
            Curated · {resourceItems.length} resources · {skillNames.length} skills
          </p>
          <h1 className="display max-w-[18ch] text-[clamp(34px,5.5vw,60px)] font-normal leading-[1.02]">
            Everything you need to <em className="font-light text-indigo">close the gap</em>.
          </h1>
          <p className="mt-5 max-w-[64ch] text-[16px] leading-relaxed text-ink-soft">
            A hand-picked catalog mapped to the exact skill stack hiring loops test in 2026 — filter by skill, format
            and cost. Mostly free. Tap a skill in the stack to filter the catalog to it.
          </p>
        </div>
      </header>

      <Section id="catalog">
        <Chapter
          num="CH. 01 / LEARN"
          title="The resource catalog."
          intro="Filter to a single skill, a format, or just the free material. Deep-links from your gap list and global search land here pre-filtered."
        />
        <LibraryClient
          resources={resourceItems}
          layers={layerRefs}
          skillNames={skillNames}
          initialSkill={initialSkill ?? null}
        />
      </Section>
    </div>
  );
}
