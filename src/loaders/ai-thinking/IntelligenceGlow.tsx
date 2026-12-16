import { createCanvasLoader, alpha, mix, pingPong, type LoaderMeta } from '../../lib';
import { glow } from './_utils';

/** Point where the ray at angle a from the centre meets a rounded square (half-size S, corner rr). */
function edgePoint(a: number, cx: number, cy: number, S: number, rr: number): [number, number] {
  const dx = Math.cos(a), dy = Math.sin(a);
  const sd = (x: number, y: number) => {
    const qx = Math.abs(x) - (S - rr), qy = Math.abs(y) - (S - rr);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr;
  };
  let lo = 0, hi = S * 1.5;
  for (let i = 0; i < 18; i++) {
    const m = (lo + hi) / 2;
    if (sd(dx * m, dy * m) < 0) lo = m;
    else hi = m;
  }
  return [cx + dx * lo, cy + dy * lo];
}

/** An Apple-Intelligence-style edge glow: a luminous gradient sweeps around a squircle that breathes toward a circle. */
export const IntelligenceGlow = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2, cy = w / 2;
      const S = w * 0.32;
      const m = pingPong(t / 6);
      const rr = S * (0.42 + 0.58 * m);
      const shape = () => {
        ctx.beginPath();
        ctx.roundRect(cx - S, cy - S, S * 2, S * 2, rr);
      };
      // eased head angle: speeds through, lingers slightly
      const th = t * 2.4 + 0.55 * Math.sin(t * 1.2);
      const cg = (a: number, soft = false) => {
        const g = ctx.createConicGradient(th + 0.05, cx, cy);
        g.addColorStop(0, alpha(accent, 0));
        g.addColorStop(0.35, alpha(accent, 0));
        g.addColorStop(0.62, alpha(color, 0.35 * a));
        if (soft) {
          // wide bloom layers taper off before the seam so no hard edge shows at the head
          g.addColorStop(0.9, alpha(accent, a));
          g.addColorStop(0.985, alpha(accent, a * 0.5));
          g.addColorStop(1, alpha(accent, 0));
        } else {
          g.addColorStop(0.9, alpha(accent, a));
          g.addColorStop(0.995, mix(accent, '#ffffff', 0.6, a));
          g.addColorStop(1, alpha(accent, 0));
        }
        return g;
      };
      // glass tile: soft vertical body gradient + top sheen
      const body = ctx.createLinearGradient(cx - S, cy - S, cx + S * 0.4, cy + S);
      body.addColorStop(0, alpha(mix(color, accent, 0.3), 0.14));
      body.addColorStop(1, alpha(mix(accent, '#000000', 0.5), 0.2));
      ctx.fillStyle = body;
      shape();
      ctx.fill();
      ctx.save();
      shape();
      ctx.clip();
      const sh = ctx.createLinearGradient(0, cy - S, 0, cy);
      sh.addColorStop(0, 'rgba(255,255,255,0.12)');
      sh.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sh;
      ctx.fillRect(cx - S, cy - S, S * 2, S);
      ctx.restore();
      // solid track: low-contrast band with darker inner edge
      ctx.lineWidth = w * 0.06;
      ctx.strokeStyle = alpha(color, 0.1);
      shape();
      ctx.stroke();
      const ts = ctx.createLinearGradient(0, cy - S, 0, cy + S);
      ts.addColorStop(0, 'rgba(0,0,0,0.3)');
      ts.addColorStop(0.5, 'rgba(0,0,0,0.05)');
      ts.addColorStop(1, alpha(color, 0.1));
      ctx.strokeStyle = ts;
      ctx.lineWidth = w * 0.03;
      shape();
      ctx.stroke();
      // soft wide glow layers
      ctx.lineJoin = 'round';
      ctx.strokeStyle = cg(0.18, true);
      ctx.lineWidth = w * 0.14;
      shape();
      ctx.stroke();
      ctx.strokeStyle = cg(0.35, true);
      ctx.lineWidth = w * 0.07;
      shape();
      ctx.stroke();
      // inner light near head
      const hr = S * (0.9 + 0.1 * m);
      glow(ctx, cx + Math.cos(th) * hr * 0.8, cy + Math.sin(th) * hr * 0.8, w * 0.26, accent, 0.28);
      // crisp edge + hot white core along the head
      ctx.strokeStyle = cg(1);
      ctx.lineWidth = w * 0.04;
      shape();
      ctx.stroke();
      const core = ctx.createConicGradient(th + 0.05, cx, cy);
      core.addColorStop(0, 'rgba(255,255,255,0)');
      core.addColorStop(0.8, 'rgba(255,255,255,0)');
      core.addColorStop(0.99, 'rgba(255,255,255,0.75)');
      core.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = core;
      ctx.lineWidth = w * 0.014;
      shape();
      ctx.stroke();
      // rounded, glowing head (hides the conic seam)
      const [ex, ey] = edgePoint(th + 0.03, cx, cy, S, rr);
      glow(ctx, ex, ey, w * 0.11, accent, 0.55);
      ctx.fillStyle = mix(accent, '#ffffff', 0.6);
      ctx.beginPath();
      ctx.arc(ex, ey, w * 0.02, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  'IntelligenceGlow',
);

export const intelligenceGlowMeta: LoaderMeta = {
  id: 'intelligence-glow',
  name: 'Intelligence Glow',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A luminous gradient sweeps around a squircle that slowly breathes toward a circle.',
  tags: ['glow', 'edge', 'apple-intelligence', 'gradient'],
  component: IntelligenceGlow,
};
