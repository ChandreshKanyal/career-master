import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

/** Global search across occupations, skills, resources, and employers. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ groups: [] });

  const [occupations, skills, resources, employers] = await Promise.all([
    prisma.occupation.findMany({
      where: { OR: [{ role: { contains: q } }, { sector: { contains: q } }] },
      select: { role: true, sector: true, score: true },
      take: 6,
      orderBy: { score: "desc" },
    }),
    prisma.skill.findMany({
      where: { OR: [{ name: { contains: q } }, { description: { contains: q } }] },
      select: { id: true, name: true, layerId: true },
      take: 6,
    }),
    prisma.resource.findMany({
      where: { OR: [{ title: { contains: q } }, { provider: { contains: q } }] },
      select: { title: true, url: true, provider: true, skillId: true },
      take: 6,
    }),
    prisma.employer.findMany({
      where: { name: { contains: q } },
      select: { name: true, role: true, segment: true },
      take: 6,
    }),
  ]);

  const groups = [
    {
      type: "Occupations",
      items: occupations.map((o) => ({
        label: o.role,
        sub: `${o.sector} · replaceability ${o.score}`,
        href: "/market",
      })),
    },
    {
      type: "Skills",
      items: skills.map((s) => ({ label: s.name, sub: "skill", href: `/library?skill=${s.id}` })),
    },
    {
      type: "Resources",
      items: resources.map((r) => ({ label: r.title, sub: r.provider, href: r.url, external: true })),
    },
    {
      type: "Employers",
      items: employers.map((e) => ({ label: e.name, sub: e.role, href: "/salary" })),
    },
  ].filter((g) => g.items.length > 0);

  return NextResponse.json({ groups });
}
