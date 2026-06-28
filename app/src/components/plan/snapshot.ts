/** Render a readiness summary to a PNG and trigger a download. Canvas-only, no deps. */

type Layer = { no: string; title: string; pct: number };
type Gap = { name: string; action: string };

export function exportSnapshot(opts: {
  overall: number;
  label: string;
  note: string;
  layers: Layer[];
  gaps: Gap[];
  bestPath: { name: string; score: number } | null;
}) {
  const { overall, label, note, layers, gaps, bestPath } = opts;
  const W = 1080;
  const H = 1350;
  const scale = 2;
  const c = document.createElement("canvas");
  c.width = W * scale;
  c.height = H * scale;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);

  const INK = "#0e1419";
  const SOFT = "#2a2f38";
  const MUTED = "#5a6473";
  const INDIGO = "#3a2eab";
  const RULE = "#d9d2c2";
  const PAPER = "#f6f3ec";

  // background
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  const PX = 92;
  let y = 140;

  ctx.fillStyle = INDIGO;
  ctx.font = "600 18px 'JetBrains Mono', monospace";
  ctx.fillText("AI/ML READINESS · SNAPSHOT", PX, y);
  y += 18;
  ctx.fillStyle = MUTED;
  ctx.font = "14px 'JetBrains Mono', monospace";
  ctx.fillText(new Date().toLocaleDateString(), PX, y + 8);

  // ring
  const cx = W - PX - 90;
  const cy = 200;
  const r = 76;
  ctx.lineWidth = 16;
  ctx.strokeStyle = RULE;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = INDIGO;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * overall) / 100);
  ctx.stroke();
  ctx.lineCap = "butt";
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = "600 46px 'Fraunces', Georgia, serif";
  ctx.fillText(`${overall}%`, cx, cy + 10);
  ctx.font = "13px 'JetBrains Mono', monospace";
  ctx.fillStyle = MUTED;
  ctx.fillText("ready", cx, cy + 30);
  ctx.textAlign = "left";

  // label + note
  y = 300;
  ctx.fillStyle = INK;
  ctx.font = "600 40px 'Fraunces', Georgia, serif";
  ctx.fillText(label, PX, y);
  y += 34;
  ctx.fillStyle = SOFT;
  ctx.font = "17px Inter, system-ui, sans-serif";
  wrap(ctx, note, PX, y, W - PX * 2 - 40, 24);
  y += 90;

  if (bestPath && bestPath.score > 0) {
    ctx.fillStyle = INDIGO;
    ctx.font = "600 16px 'JetBrains Mono', monospace";
    ctx.fillText(`BEST-FIT PATH · ${bestPath.name.toUpperCase()} · ${bestPath.score}%`, PX, y);
    y += 36;
  }

  // layer bars
  ctx.fillStyle = MUTED;
  ctx.font = "600 14px 'JetBrains Mono', monospace";
  ctx.fillText("LAYER STRENGTH", PX, y);
  y += 24;
  const barW = W - PX * 2 - 70;
  for (const l of layers) {
    ctx.fillStyle = SOFT;
    ctx.font = "15px Inter, system-ui, sans-serif";
    ctx.fillText(`${l.no} ${l.title}`, PX, y);
    y += 12;
    ctx.fillStyle = "#efebe0";
    ctx.fillRect(PX, y, barW, 10);
    ctx.fillStyle = INDIGO;
    ctx.fillRect(PX, y, (barW * l.pct) / 100, 10);
    ctx.fillStyle = MUTED;
    ctx.font = "13px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${l.pct}%`, W - PX, y + 10);
    ctx.textAlign = "left";
    y += 30;
  }

  y += 14;
  ctx.fillStyle = MUTED;
  ctx.font = "600 14px 'JetBrains Mono', monospace";
  ctx.fillText("TOP GAPS TO CLOSE", PX, y);
  y += 28;
  if (gaps.length === 0) {
    ctx.fillStyle = "#2e7d6b";
    ctx.font = "16px Inter, system-ui, sans-serif";
    ctx.fillText("◆ No major gaps — you're job-ready across the board.", PX, y);
  } else {
    gaps.forEach((g, i) => {
      ctx.fillStyle = INDIGO;
      ctx.font = "700 15px 'JetBrains Mono', monospace";
      ctx.fillText(`${i + 1}`, PX, y);
      ctx.fillStyle = INK;
      ctx.font = "600 16px Inter, system-ui, sans-serif";
      ctx.fillText(g.name, PX + 28, y);
      y += 20;
      ctx.fillStyle = MUTED;
      ctx.font = "14px Inter, system-ui, sans-serif";
      y = wrap(ctx, g.action, PX + 28, y, barW - 28, 20);
      y += 16;
    });
  }

  ctx.fillStyle = MUTED;
  ctx.font = "13px 'JetBrains Mono', monospace";
  ctx.fillText("AI/ML Career Hub · personal readiness", PX, H - 84);

  const url = c.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = `ai-ml-readiness-${overall}pct.png`;
  a.click();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(" ");
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = w;
      y += lh;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lh;
  }
  return y;
}
