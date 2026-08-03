import * as cheerio from "cheerio";
import type { Browser } from "playwright";
import type { RawScrapedJob } from "./index";
import { truncateAtWord } from "./utils";

const INDEED_LOCATIONS: Record<string, string> = {
  bangalore: "Bengaluru%2C+Karnataka",
  hyderabad: "Hyderabad%2C+Telangana",
  mumbai: "Mumbai%2C+Maharashtra",
  delhi: "Delhi",
  pune: "Pune%2C+Maharashtra",
  chennai: "Chennai%2C+Tamil+Nadu",
  remote: "",
};

const ROLE_QUERIES: Record<string, string> = {
  all: "machine+learning+OR+artificial+intelligence",
  "ml-engineer": "machine+learning+engineer",
  "data-scientist": "data+scientist",
  "ai-engineer": "AI+engineer",
  mlops: "MLOps+engineer",
  "data-engineer": "data+engineer",
  "nlp-cv": "NLP+deep+learning",
  "ai-research": "AI+research+scientist",
};

// Indeed exposes an RSS feed that bypasses Cloudflare bot detection.
// _browser is kept in the signature so all scrapers share the same interface.
export async function scrapeIndeed(
  city: string,
  role: string,
  _browser: Browser
): Promise<RawScrapedJob[]> {
  const query = ROLE_QUERIES[role] ?? ROLE_QUERIES["all"];
  const location = INDEED_LOCATIONS[city] ?? "";

  let rssUrl = `https://in.indeed.com/rss?q=${query}&sort=date&fromage=30`;
  if (location) rssUrl += `&l=${location}`;

  try {
    const res = await fetch(rssUrl, {
      headers: {
        "Accept": "application/rss+xml, application/xml, text/xml, */*",
        "Accept-Language": "en-IN,en;q=0.9",
        "User-Agent":
          "Mozilla/5.0 (compatible; Feedfetcher-Google; +http://www.google.com/feedfetcher.html)",
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      console.warn(`  [indeed] RSS ${city} HTTP ${res.status} — skipping`);
      return [];
    }

    const xml = await res.text();
    if (!xml.includes("<item>")) {
      console.warn(`  [indeed] RSS ${city} returned no items`);
      return [];
    }

    return parseIndeedRss(xml, city, role);
  } catch (e) {
    console.warn(`  [indeed] RSS ${city} failed:`, (e as Error).message);
    return [];
  }
}

function parseIndeedRss(xml: string, city: string, role: string): RawScrapedJob[] {
  const $ = cheerio.load(xml, { xmlMode: true });
  const jobs: RawScrapedJob[] = [];

  $("item").each((_, el) => {
    try {
      const item = $(el);

      const rawTitle = item.find("title").first().text().trim();
      // RSS title is often "Job Title - Company" — split on " - " from the right
      const dashIdx = rawTitle.lastIndexOf(" - ");
      const title = dashIdx > 0 ? rawTitle.slice(0, dashIdx).trim() : rawTitle;
      const companyFromTitle = dashIdx > 0 ? rawTitle.slice(dashIdx + 3).trim() : "";

      const link = item.find("link").text().trim() || item.find("guid").text().trim();
      const jkMatch = link.match(/[?&]jk=([a-f0-9]+)/i);
      const jk = jkMatch?.[1] ?? "";
      if (!jk) return;

      // description is HTML-in-CDATA; parse with cheerio
      const descHtml = item.find("description").text();
      const $desc = cheerio.load(descHtml);

      const company =
        companyFromTitle ||
        $desc("b").filter((_, e) => $desc(e).text().toLowerCase().includes("company")).next().text().trim() ||
        $desc("td").eq(1).text().trim() ||
        "";

      const location =
        $desc("td")
          .filter((_, e) => $desc(e).text().toLowerCase().includes("location"))
          .next()
          .text()
          .trim() ||
        (city !== "remote" ? city : "Remote");

      const snippetRaw = $desc.text().replace(/\s+/g, " ").trim();
      const snippet = truncateAtWord(snippetRaw || `${title} at ${company}`, 300);

      const pubDate = item.find("pubDate").text().trim();
      const postedAt = pubDate ? new Date(pubDate).toISOString() : new Date().toISOString();

      const applyUrl = `https://in.indeed.com/viewjob?jk=${jk}`;

      if (!title) return;

      jobs.push({
        id: `in_${jk}`,
        title,
        company: company || "Unknown Company",
        location,
        postedAt,
        applyUrl,
        snippet,
        description: snippet,
        tags: [],
        source: "indeed",
        city,
        role,
      });
    } catch {
      // skip malformed item
    }
  });

  return jobs;
}
