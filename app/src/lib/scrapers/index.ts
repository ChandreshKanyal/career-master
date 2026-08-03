import "dotenv/config";
import { chromium } from "playwright-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import type { Browser } from "playwright";
import { PrismaClient } from "../../generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { extractTags } from "../jobs";
import type { JobListing } from "../jobs";

export type RawScrapedJob = Omit<JobListing, "source" | "snippet" | "description"> & {
  source: "linkedin" | "indeed" | "naukri";
  snippet: string;
  description: string;
  city: string;
  role: string;
};

const CITIES = ["bangalore", "hyderabad", "mumbai", "delhi", "pune", "chennai", "remote"];
const TTL_HOURS = 6;

export function parseRelativeDate(text: string): string {
  const t = text.toLowerCase().trim();
  const now = Date.now();
  if (!t || t.includes("just") || t.includes("today") || t.includes("hour")) {
    return new Date(now - 2 * 3600_000).toISOString();
  }
  const days = t.match(/(\d+)\s*day/);
  if (days) return new Date(now - parseInt(days[1]) * 86_400_000).toISOString();
  const weeks = t.match(/(\d+)\s*week/);
  if (weeks) return new Date(now - parseInt(weeks[1]) * 7 * 86_400_000).toISOString();
  const months = t.match(/(\d+)\s*month/);
  if (months) return new Date(now - parseInt(months[1]) * 30 * 86_400_000).toISOString();
  return new Date(now - 30 * 86_400_000).toISOString();
}

function getPrisma() {
  const url = process.env.DATABASE_URL ?? "file:./dev.db";
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function upsertScrapedJobs(
  prisma: PrismaClient,
  jobs: RawScrapedJob[]
) {
  const expiresAt = new Date(Date.now() + TTL_HOURS * 3_600_000);
  for (const job of jobs) {
    const tags = extractTags(`${job.title} ${job.snippet} ${job.description}`);
    await prisma.scrapedJob.upsert({
      where: { id: job.id },
      create: {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        postedAt: job.postedAt,
        applyUrl: job.applyUrl,
        snippet: job.snippet,
        description: job.description,
        tags: JSON.stringify(tags),
        salaryMin: job.salaryMin ?? null,
        salaryMax: job.salaryMax ?? null,
        source: job.source,
        city: job.city,
        role: job.role,
        expiresAt,
      },
      update: {
        title: job.title,
        company: job.company,
        location: job.location,
        postedAt: job.postedAt,
        snippet: job.snippet,
        description: job.description,
        tags: JSON.stringify(tags),
        expiresAt,
      },
    });
  }
}

export async function scrapeAll(options?: {
  cities?: string[];
  verbose?: boolean;
}): Promise<void> {
  const cities = options?.cities ?? CITIES;
  const log = options?.verbose ? (...a: unknown[]) => console.log(...a) : () => {};

  const prisma = getPrisma();

  // Clear expired cache entries
  const deleted = await prisma.scrapedJob.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });
  log(`[scraper] Cleared ${deleted.count} expired records`);

  chromium.use(StealthPlugin());
  const browser = await chromium.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-blink-features=AutomationControlled",
    ],
  });

  // Lazy imports to keep startup fast when only one source is needed
  const { scrapeLinkedIn } = await import("./linkedin");
  const { scrapeNaukri } = await import("./naukri");

  try {
    for (const city of cities) {
      log(`\n[scraper] ── ${city.toUpperCase()} ──`);

      // LinkedIn
      try {
        const jobs = await scrapeLinkedIn(city, "all", browser);
        await upsertScrapedJobs(prisma, jobs);
        log(`  LinkedIn : ${jobs.length} jobs`);
      } catch (e) {
        console.warn(`  LinkedIn ${city} failed:`, (e as Error).message);
      }
      await sleep(2000 + Math.random() * 2000);

      // Naukri — run 3 role queries to maximise India-specific coverage
      // (Indeed is Cloudflare-blocked; Naukri gives better India coverage anyway)
      let naukriTotal = 0;
      for (const naukriRole of ["all", "ml-engineer", "data-scientist"] as const) {
        try {
          const jobs = await scrapeNaukri(city, naukriRole, browser);
          await upsertScrapedJobs(prisma, jobs);
          naukriTotal += jobs.length;
        } catch (e) {
          console.warn(`  Naukri(${naukriRole}) ${city} failed:`, (e as Error).message);
        }
        await sleep(2000 + Math.random() * 1500);
      }
      log(`  Naukri   : ${naukriTotal} jobs (3 role queries)`);
    }
  } finally {
    await browser.close();
    await prisma.$disconnect();
  }
}
