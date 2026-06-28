import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const PROFILE_ID = 1;

export async function GET() {
  const saved = await prisma.savedJob.findMany({
    where: { profileId: PROFILE_ID },
    orderBy: { savedAt: "desc" },
  });
  return NextResponse.json(saved);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { jobId, title, company, location, applyUrl, postedAt, snippet, tags } = body;

  if (!jobId || !title) {
    return NextResponse.json({ error: "jobId and title required" }, { status: 400 });
  }

  const saved = await prisma.savedJob.upsert({
    where: { profileId_jobId: { profileId: PROFILE_ID, jobId } },
    create: {
      profileId: PROFILE_ID,
      jobId,
      title,
      company: company ?? "",
      location: location ?? "",
      applyUrl: applyUrl ?? "",
      postedAt: postedAt ?? "",
      snippet: snippet ?? "",
      tags: JSON.stringify(tags ?? []),
    },
    update: {},
  });

  return NextResponse.json(saved);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const jobId = searchParams.get("jobId");

  if (!jobId) {
    return NextResponse.json({ error: "jobId required" }, { status: 400 });
  }

  await prisma.savedJob.deleteMany({
    where: { profileId: PROFILE_ID, jobId },
  });

  return NextResponse.json({ ok: true });
}

export async function PATCH(request: NextRequest) {
  const { jobId, status } = await request.json();
  const VALID = ["interested", "applied", "interview", "offer", "rejected"];

  if (!jobId || !VALID.includes(status)) {
    return NextResponse.json({ error: "invalid jobId or status" }, { status: 400 });
  }

  const updated = await prisma.savedJob.update({
    where: { profileId_jobId: { profileId: PROFILE_ID, jobId } },
    data: { status },
  });

  return NextResponse.json(updated);
}
