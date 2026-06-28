import { ReactNode } from "react";

export function Chapter({ num, title, intro }: { num: string; title: string; intro: ReactNode }) {
  return (
    <div className="mb-10 grid gap-8 md:grid-cols-[100px_1fr]">
      <div className="self-start pt-1 text-[11px] font-medium text-muted">{num}</div>
      <div>
        <h2 className="display max-w-[22ch] text-[clamp(24px,3vw,36px)] font-normal leading-tight text-ink">{title}</h2>
        <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-ink-soft">{intro}</p>
      </div>
    </div>
  );
}

export function Section({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <section id={id} className="border-b border-rule-soft py-20">
      <div className="mx-auto max-w-[1240px] px-6">{children}</div>
    </section>
  );
}

export function ChartBlock({ title, sub, dark, height = 420, children }: { title: string; sub: string; dark?: boolean; height?: number; children: ReactNode }) {
  const base = dark
    ? "my-7 rounded-[var(--radius-md)] bg-zinc-900 p-6 text-white"
    : "card my-7 p-6";
  return (
    <div className={base}>
      <h3 className={`text-[18px] font-semibold ${dark ? "text-white" : "text-ink"}`}>{title}</h3>
      <p className={`mb-5 text-[13px] ${dark ? "text-white/50" : "text-muted"}`}>{sub}</p>
      <div style={{ height }}>{children}</div>
    </div>
  );
}
