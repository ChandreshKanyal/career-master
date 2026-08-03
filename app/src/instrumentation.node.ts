export async function register() {
  const { default: cron } = await import("node-cron");
  const { spawn } = await import("child_process");
  const path = await import("path");

  let running = false;

  const runScraper = () => {
    if (running) {
      console.log("[scraper-cron] Already running — skipping");
      return;
    }
    running = true;
    console.log("[scraper-cron] Starting scheduled scrape…");

    const child = spawn(
      "npx",
      ["tsx", path.join(process.cwd(), "scripts", "scrape-jobs.ts"), "--verbose"],
      {
        env: { ...process.env, NODE_OPTIONS: "--dns-result-order=ipv4first" },
        detached: true,
        stdio: "pipe",
      }
    );

    child.stdout?.on("data", (d: Buffer) => process.stdout.write(d));
    child.stderr?.on("data", (d: Buffer) => process.stderr.write(d));
    child.on("exit", (code) => {
      running = false;
      console.log(`[scraper-cron] Finished with code ${code}`);
    });
    child.on("error", (e) => {
      running = false;
      console.error("[scraper-cron] Error:", e.message);
    });
    child.unref();
  };

  // Scrape once on startup (after 30 s to let the server settle)
  setTimeout(runScraper, 30_000);

  // Then every 6 hours
  cron.schedule("0 */6 * * *", runScraper);
  console.log("[scraper-cron] Scheduled every 6 h (first run in 30 s)");
}
