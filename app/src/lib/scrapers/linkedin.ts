import * as cheerio from "cheerio";
import type { Browser } from "playwright";
import type { RawScrapedJob } from "./index";
import { parseRelativeDate } from "./index";
import { truncateAtWord } from "./utils";

const LINKEDIN_LOCATIONS: Record<string, string> = {
  bangalore: "Bengaluru, Karnataka, India",
  hyderabad: "Hyderabad, Telangana, India",
  mumbai: "Mumbai, Maharashtra, India",
  delhi: "New Delhi, Delhi, India",
  pune: "Pune, Maharashtra, India",
  chennai: "Chennai, Tamil Nadu, India",
  remote: "India",
};

const ROLE_QUERIES: Record<string, string> = {
  all: "machine learning OR artificial intelligence OR data scientist",
  "ml-engineer": "machine learning engineer",
  "data-scientist": "data scientist",
  "ai-engineer": "AI engineer",
  mlops: "MLOps",
  "data-engineer": "data engineer",
  "nlp-cv": "NLP computer vision",
  "ai-research": "AI research scientist",
};

export async function scrapeLinkedIn(
  city: string,
  role: string,
  browser: Browser
): Promise<RawScrapedJob[]> {
  const location = LINKEDIN_LOCATIONS[city] ?? "India";
  const query = ROLE_QUERIES[role] ?? ROLE_QUERIES["all"];

  const url = new URL("https://www.linkedin.com/jobs/search/");
  url.searchParams.set("keywords", query);
  url.searchParams.set("location", location);
  url.searchParams.set("f_TPR", "r2592000"); // past 30 days
  url.searchParams.set("start", "0");

  const page = await browser.newPage();
  try {
    await page.setExtraHTTPHeaders({ "Accept-Language": "en-US,en;q=0.9" });
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto(url.toString(), { waitUntil: "domcontentloaded", timeout: 30_000 });

    // Dismiss sign-in/cookie modal if it appears
    try {
      await page.waitForSelector(".modal__overlay, .sign-in-modal", { timeout: 3000 });
      await page.keyboard.press("Escape");
    } catch {
      // No modal — that's fine
    }

    await page.waitForSelector("ul.jobs-search__results-list", { timeout: 15_000 });

    const html = await page.content();
    return parseLinkedInHtml(html, city, role);
  } catch (e) {
    // If results list never appeared, try parsing whatever we have
    try {
      const html = await page.content();
      const results = parseLinkedInHtml(html, city, role);
      if (results.length > 0) return results;
    } catch {
      // ignore
    }
    throw e;
  } finally {
    await page.close();
  }
}

function parseLinkedInHtml(html: string, city: string, role: string): RawScrapedJob[] {
  const $ = cheerio.load(html);
  const jobs: RawScrapedJob[] = [];

  $("ul.jobs-search__results-list > li").each((_, el) => {
    try {
      const card = $(el).find(".base-search-card");
      if (!card.length) return;

      const urn = card.attr("data-entity-urn") ?? "";
      const jobIdFromUrn = urn.split(":").pop() ?? "";
      const hrefRaw = card.find("a.base-card__full-link").attr("href") ?? "";
      const jobIdFromHref = hrefRaw.match(/\/jobs\/view\/(\d+)/)?.[1] ?? "";
      const jobId = jobIdFromUrn || jobIdFromHref;
      if (!jobId) return;

      const title = card.find("h3.base-search-card__title").text().trim();
      const company = card.find("h4.base-search-card__subtitle").text().trim();
      const location = card.find(".job-search-card__location").text().trim();

      const datetime = card.find("time").attr("datetime");
      const dateText = card.find("time").text().trim();
      const postedAt = datetime
        ? new Date(datetime).toISOString()
        : parseRelativeDate(dateText);

      // LinkedIn job page URL — the Apply button is accessible from there
      const applyUrl = `https://www.linkedin.com/jobs/view/${jobId}/`;
      const snippet = truncateAtWord(`${title} at ${company}. ${location}.`, 300);

      if (!title || !company) return;

      jobs.push({
        id: `li_${jobId}`,
        title,
        company,
        location: location || city,
        postedAt,
        applyUrl,
        snippet,
        description: snippet,
        tags: [],
        source: "linkedin",
        city,
        role,
      });
    } catch {
      // skip malformed card
    }
  });

  return jobs;
}
