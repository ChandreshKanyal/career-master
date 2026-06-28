import { fetchJobs } from "@/lib/jobs";
import { prisma } from "@/lib/db";
import JobsClient from "@/components/jobs/JobsClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Jobs Today · India AI/ML" };

export default async function JobsPage() {
  let initialJobs: Awaited<ReturnType<typeof fetchJobs>>["jobs"] = [];
  let initialTotal = 0;
  let initialError: string | null = null;

  // Fetch initial jobs + user skill ratings + initial saved job IDs in parallel
  const [jobsResult, skillRatings, savedJobs] = await Promise.allSettled([
    fetchJobs("bangalore", "all", 1),
    prisma.skillRating.findMany({
      where: { profileId: 1, value: { gt: 0 } },
      include: { skill: { select: { name: true } } },
    }),
    prisma.savedJob.findMany({
      where: { profileId: 1 },
      select: { jobId: true, status: true },
    }),
  ]);

  if (jobsResult.status === "fulfilled") {
    initialJobs = jobsResult.value.jobs;
    initialTotal = jobsResult.value.total;
  } else {
    initialError =
      jobsResult.reason instanceof Error
        ? jobsResult.reason.message
        : "Failed to load jobs";
  }

  // Build skill map: lowercase name → rating (1-3) for match scoring
  const userSkills: Record<string, number> =
    skillRatings.status === "fulfilled"
      ? Object.fromEntries(
          skillRatings.value.map((r) => [r.skill.name.toLowerCase(), r.value])
        )
      : {};

  // Initial saved state: jobId → status
  const initialSaved: Record<string, string> =
    savedJobs.status === "fulfilled"
      ? Object.fromEntries(savedJobs.value.map((s) => [s.jobId, s.status]))
      : {};

  return (
    <div>
      {/* hero */}
      <header className="border-b border-rule">
        <div className="mx-auto max-w-[1240px] px-6 py-14">
          <div className="mono mb-5 text-[11px] uppercase tracking-[0.18em] text-accent">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-safe align-middle" />
            Live · India AI/ML market
          </div>
          <h1 className="display max-w-[18ch] text-[clamp(32px,5vw,60px)] font-normal leading-[1.0]">
            Jobs posted <em className="font-light text-accent">today</em>
          </h1>
          <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-ink-soft">
            Live AI/ML job listings across India&apos;s major tech hubs — Bangalore, Hyderabad,
            Delhi NCR, Mumbai, Pune, Chennai, and remote — updated hourly from Adzuna.
          </p>
        </div>
      </header>

      <JobsClient
        initialJobs={initialJobs}
        initialTotal={initialTotal}
        initialError={initialError}
        userSkills={userSkills}
        initialSaved={initialSaved}
      />
    </div>
  );
}
