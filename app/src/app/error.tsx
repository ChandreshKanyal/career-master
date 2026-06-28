"use client";

// Route-level error boundary. Catches render/data errors in any page below the root layout.
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-[1240px] px-6 py-24">
      <div className="mono mb-4 text-[11px] uppercase tracking-[0.18em] text-risk">
        <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-risk align-middle" />
        Something broke
      </div>
      <h1 className="display max-w-[18ch] text-[clamp(30px,5vw,52px)] font-normal leading-tight">
        This page hit an error.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[16px] text-ink-soft">
        The data layer or a component failed to render. Your saved progress is safe in the local database — try again,
        and if it persists, restart the dev server.
      </p>
      {error.digest && <p className="mono mt-3 text-[11px] text-muted">ref · {error.digest}</p>}
      <div className="mt-7 flex flex-wrap gap-3">
        <button
          onClick={reset}
          className="mono border border-indigo bg-indigo px-4 py-2 text-[12px] uppercase tracking-wide text-surface hover:bg-indigo-2"
        >
          ↻ Try again
        </button>
        <a
          href="/"
          className="mono border border-rule px-4 py-2 text-[12px] uppercase tracking-wide text-ink-soft hover:border-indigo-2"
        >
          ← Dashboard
        </a>
      </div>
    </div>
  );
}
