import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

/** Toggle a project or roadmap-step completion. Body: { kind: "project"|"step", id, done }. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const kind = body?.kind;
  const id = typeof body?.id === "string" ? body.id : null;
  const done = Boolean(body?.done);

  if (!id || (kind !== "project" && kind !== "step")) {
    return NextResponse.json({ error: 'kind ("project"|"step") and id (string) required' }, { status: 400 });
  }

  const profile = await prisma.profile.findFirst({ select: { id: true } });
  if (!profile) return NextResponse.json({ error: "no profile" }, { status: 500 });

  if (kind === "project") {
    const exists = await prisma.project.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return NextResponse.json({ error: "unknown project" }, { status: 404 });
    await prisma.projectStatus.upsert({
      where: { profileId_projectId: { profileId: profile.id, projectId: id } },
      create: { profileId: profile.id, projectId: id, done },
      update: { done },
    });
  } else {
    const exists = await prisma.roadmapStep.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return NextResponse.json({ error: "unknown step" }, { status: 404 });
    await prisma.stepStatus.upsert({
      where: { profileId_stepId: { profileId: profile.id, stepId: id } },
      create: { profileId: profile.id, stepId: id, done },
      update: { done },
    });
  }

  return NextResponse.json({ ok: true, kind, id, done });
}
