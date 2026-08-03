import { NextRequest, NextResponse } from "next/server";
import { fetchAllJobs, ROLE_QUERIES, TIMEFRAME_DAYS } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const city = searchParams.get("city") ?? "bangalore";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const noCache = searchParams.has("_t");

  // Validate role + timeframe against whitelists — never pass raw strings from the client
  const roleRaw = searchParams.get("role") ?? "all";
  const role = roleRaw in ROLE_QUERIES ? roleRaw : "all";

  const timeframeRaw = searchParams.get("timeframe") ?? "month";
  const timeframe = timeframeRaw in TIMEFRAME_DAYS ? timeframeRaw : "month";

  // Sanitize keyword: strip special chars, max 80 chars
  const keywords = (searchParams.get("keywords") ?? "")
    .replace(/[^\w\s.#+\-]/g, "")
    .slice(0, 80);

  try {
    const data = await fetchAllJobs(city, role, page, noCache, timeframe, keywords);
    return NextResponse.json(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
