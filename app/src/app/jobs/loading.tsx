export default function Loading() {
  return (
    <div className="mx-auto max-w-[1240px] px-6 py-16" aria-busy="true" aria-live="polite">
      <div className="mono mb-6 text-[11px] uppercase tracking-[0.18em] text-muted">Loading…</div>
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-1/2 rounded bg-paper-2" />
        <div className="h-4 w-1/3 rounded bg-paper-2" />
        <div className="flex gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-8 w-24 rounded bg-paper-2" />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-7 w-20 rounded bg-paper-2" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 rounded bg-paper-2" />
          ))}
        </div>
      </div>
    </div>
  );
}
