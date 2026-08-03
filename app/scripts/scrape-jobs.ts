#!/usr/bin/env node
/**
 * Standalone scraper CLI
 *
 * Usage:
 *   npx tsx scripts/scrape-jobs.ts                          # all cities
 *   npx tsx scripts/scrape-jobs.ts --city bangalore         # one city
 *   npx tsx scripts/scrape-jobs.ts --city bangalore --city hyderabad
 *   npx tsx scripts/scrape-jobs.ts --verbose
 *
 * Or via npm:
 *   npm run scrape
 *   npm run scrape -- --city bangalore --verbose
 */
import "dotenv/config";
import { scrapeAll } from "../src/lib/scrapers/index";

async function main() {
  const args = process.argv.slice(2);
  const verbose = args.includes("--verbose") || args.includes("-v");

  const cities: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if ((args[i] === "--city" || args[i] === "-c") && args[i + 1]) {
      cities.push(args[++i]);
    }
  }

  const start = Date.now();
  console.log(
    "[scrape-jobs] Starting…",
    cities.length ? `cities: ${cities.join(", ")}` : "all cities"
  );

  try {
    await scrapeAll({ cities: cities.length ? cities : undefined, verbose });
    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    console.log(`[scrape-jobs] Done in ${elapsed}s`);
    process.exit(0);
  } catch (e) {
    console.error("[scrape-jobs] Fatal:", e);
    process.exit(1);
  }
}

main();
