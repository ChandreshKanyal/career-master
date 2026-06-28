export default function Footer() {
  return (
    <footer className="mt-10 border-t border-rule bg-surface">
      <div className="mx-auto max-w-[1240px] px-6 py-10">
        <div className="text-[14px] font-semibold text-ink">AI/ML Command Center</div>
        <p className="mt-1.5 max-w-[60ch] text-[13px] leading-relaxed text-muted">
          A personal command center for breaking into AI/ML engineering — pairing a macro view
          of where AI is reshaping work with your own assessment, plan, and resources. Progress
          is stored locally in your own database.
        </p>
        <p className="mt-4 text-[11px] text-muted/70">
          Built June 2026 · Sources: NASSCOM · WEF · McKinsey · BLS · OECD · Anthropic Economic Index · CBRE · Naukri · Levels.fyi
        </p>
      </div>
    </footer>
  );
}
