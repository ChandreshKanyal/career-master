import Link from "next/link";
import { NAV } from "@/lib/nav";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1240px] px-6 py-24">
      <div className="mono mb-4 text-[11px] uppercase tracking-[0.18em] text-accent">Error · 404</div>
      <h1 className="display max-w-[18ch] text-[clamp(30px,5vw,52px)] font-normal leading-tight">
        That page isn&apos;t part of the plan.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[16px] text-ink-soft">
        The link may be stale. Here&apos;s everything in the command center:
      </p>
      <div className="mt-8 grid gap-px overflow-hidden border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-5">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="group bg-surface p-6 transition-colors hover:bg-paper-2">
            <div className="mono text-[11px] text-muted">{n.tag}</div>
            <div className="display mt-2 text-[20px] group-hover:text-accent">{n.label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
