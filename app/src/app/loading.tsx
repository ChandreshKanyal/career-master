// Route-level loading fallback — shown while server components stream in.
export default function Loading() {
  return (
    <div className="mx-auto max-w-[1240px] px-6 py-16" aria-busy="true" aria-live="polite">
      <div className="mono mb-6 text-[11px] uppercase tracking-[0.18em] text-muted">Loading…</div>
      <div className="animate-pulse space-y-4">
        <div className="h-12 w-2/3 rounded bg-paper-2" />
        <div className="h-4 w-1/2 rounded bg-paper-2" />
        <div className="mt-8 grid gap-px overflow-hidden border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-surface" />
          ))}
        </div>
      </div>
    </div>
  );
}
