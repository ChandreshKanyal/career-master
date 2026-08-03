import { spawn } from "child_process";
import path from "path";
import { NextResponse } from "next/server";

let isRunning = false;

export async function GET() {
  return NextResponse.json({ running: isRunning });
}

export async function POST() {
  if (isRunning) {
    return NextResponse.json({ ok: false, message: "Scraper already running" }, { status: 409 });
  }

  const appDir = path.resolve(process.cwd());
  const scriptPath = path.join(appDir, "scripts", "scrape-jobs.ts");

  isRunning = true;
  const child = spawn(
    "npx",
    ["tsx", scriptPath, "--verbose"],
    {
      cwd: appDir,
      env: { ...process.env, NODE_OPTIONS: "--dns-result-order=ipv4first" },
      detached: true,
      stdio: "ignore",
    }
  );
  child.unref();

  child.on("exit", () => { isRunning = false; });
  child.on("error", () => { isRunning = false; });

  return NextResponse.json({ ok: true, message: "Scraper started" }, { status: 202 });
}
