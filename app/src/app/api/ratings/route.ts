import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

/** Upsert a single skill rating for the local profile. Body: { skillId, value }. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const skillId = typeof body?.skillId === "string" ? body.skillId : null;
  const value = Number(body?.value);

  if (!skillId || !Number.isInteger(value) || value < 0 || value > 3) {
    return NextResponse.json({ error: "skillId (string) and value (0–3) required" }, { status: 400 });
  }

  const profile = await prisma.profile.findFirst({ select: { id: true } });
  if (!profile) return NextResponse.json({ error: "no profile" }, { status: 500 });

  const skill = await prisma.skill.findUnique({ where: { id: skillId }, select: { id: true } });
  if (!skill) return NextResponse.json({ error: "unknown skill" }, { status: 404 });

  await prisma.skillRating.upsert({
    where: { profileId_skillId: { profileId: profile.id, skillId } },
    create: { profileId: profile.id, skillId, value },
    update: { value },
  });

  return NextResponse.json({ ok: true, skillId, value });
}
