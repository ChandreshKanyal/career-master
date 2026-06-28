/** Overall-readiness donut. Pure/presentational — works in server or client components. */
export function ReadinessRing({ pct, size = 104 }: { pct: number; size?: number }) {
  const stroke = size * 0.087;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - pct / 100);
  return (
    <div className="relative flex-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Overall readiness ${pct} percent`}>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="var(--color-rule)" strokeWidth={stroke} />
        <circle
          cx={cx}
          cy={cx}
          r={r}
          fill="none"
          stroke="var(--color-indigo)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          transform={`rotate(-90 ${cx} ${cx})`}
          style={{ transition: "stroke-dashoffset .7s cubic-bezier(.2,.7,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <b className="font-semibold leading-none text-ink" style={{ fontSize: size * 0.25 }}>
          {pct}
          <span className="font-normal text-muted" style={{ fontSize: size * 0.13 }}>%</span>
        </b>
        <span className="mono text-muted" style={{ fontSize: size * 0.1 }}>
          ready
        </span>
      </div>
    </div>
  );
}
