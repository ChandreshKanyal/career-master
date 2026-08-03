import * as cheerio from "cheerio";
import type { Browser } from "playwright";
import type { RawScrapedJob } from "./index";
import { parseRelativeDate } from "./index";
import { truncateAtWord } from "./utils";

const NAUKRI_ROLE_SLUGS: Record<string, string> = {
  all: "machine-learning",
  "ml-engineer": "machine-learning-engineer",
  "data-scientist": "data-scientist",
  "ai-engineer": "artificial-intelligence",
  mlops: "mlops",
  "data-engineer": "data-engineer",
  "nlp-cv": "nlp-engineer",
  "ai-research": "machine-learning-researcher",
};

const NAUKRI_CITIES: Record<string, string> = {
  bangalore: "bengaluru",
  hyderabad: "hyderabad",
  mumbai: "mumbai",
  delhi: "delhi-ncr",
  pune: "pune",
  chennai: "chennai",
  remote: "",
};

export async function scrapeNaukri(
  city: string,
  role: string,
  browser: Browser
): Promise<RawScrapedJob[]> {
  const roleSlug = NAUKRI_ROLE_SLUGS[role] ?? "machine-learning";
  const citySlug = NAUKRI_CITIES[city] ?? "";

  const url = citySlug
    ? `https://www.naukri.com/${roleSlug}-jobs-in-${citySlug}?noOfResults=50`
    : `https://www.naukri.com/${roleSlug}-jobs?noOfResults=50`;

  const page = await browser.newPage();
  try {
    await page.setExtraHTTPHeaders({ "Accept-Language": "en-IN,en;q=0.9" });
    await page.setViewportSize({ width: 1280, height: 900 });

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2000);

    // Close login popup if visible
    try {
      const closeBtn = page.locator(
        "button.crossIcon, [class*='modal'] [class*='close'], [class*='popup'] [class*='cross']"
      ).first();
      if (await closeBtn.isVisible({ timeout: 2000 })) await closeBtn.click();
    } catch {
      // No popup
    }

    await page.waitForSelector("div.srp-jobtuple-wrapper", { timeout: 10000 }).catch(() => {});

    const html = await page.content();
    return parseNaukriHtml(html, city, role);
  } finally {
    await page.close();
  }
}

function parseNaukriHtml(html: string, city: string, role: string): RawScrapedJob[] {
  const $ = cheerio.load(html);
  const jobs: RawScrapedJob[] = [];

  $("div.srp-jobtuple-wrapper").each((_, wrapper) => {
    try {
      const card = $(wrapper);

      const titleEl = card.find("h2 > a.title, a.title").first();
      const title = (titleEl.attr("title") ?? titleEl.text()).trim();
      const href = titleEl.attr("href") ?? "";

      const company = card.find("a.comp-name").attr("title")?.trim()
        ?? card.find("a.comp-name").text().trim();

      const location = card.find(".locWdth").attr("title")?.trim()
        ?? card.find(".locWdth").text().trim()
        ?? city;

      const snippetRaw = card.find(".job-desc").text().replace(/\s+/g, " ").trim();
      const tagTexts = card.find("ul.tags-gt li.tag-li").map((_, t) => $(t).text().trim()).get();
      const snippet = truncateAtWord(
        snippetRaw || tagTexts.join(", ") || `${title} at ${company}`,
        300
      );

      const dateText = card.find(".job-post-day").text().trim();
      const postedAt = parseRelativeDate(dateText);

      // ID: trailing digits from href (e.g. "...-200326500889")
      const idMatch = href.match(/(\d{8,})(?:\?|$)/);
      const jobId = idMatch?.[1]
        ?? require("crypto").createHash("md5").update(`${title}|${company}`).digest("hex").slice(0, 12);

      const applyUrl = href.startsWith("http") ? href : `https://www.naukri.com${href}`;

      if (!title || !company) return;

      jobs.push({
        id: `nk_${jobId}`,
        title,
        company,
        location,
        postedAt,
        applyUrl,
        snippet,
        description: snippet,
        tags: tagTexts.slice(0, 8),
        source: "naukri",
        city,
        role,
      });
    } catch {
      // skip malformed card
    }
  });

  return jobs;
}
