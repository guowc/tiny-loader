import { createCanvasLoader, fract, lerp, easeInOutCubic, type LoaderMeta } from '../../lib';
import { easeOutBack, win } from './_utils';
import { LX, LY, contactShadow, glow, shade, sphere, tint } from './_material';

const PERIOD = 2.6;
const RR = 26;
const N = 48;

/** A glossy tube curls into a ring until its bead ends click together, then uncurls a quarter turn on. */
export const BendRing = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const sc = w / 100;
      const c = t / PERIOD;
      const k = Math.floor(c);
      const p = fract(c);
      const curl = easeOutBack(win(p, 0.05, 0.4), 1.3);
      const uncurl = easeInOutCubic(win(p, 0.62, 0.34));
      const s = Math.max(0, curl * (1 - uncurl));
      const L = lerp(62, Math.PI * 2 * RR, Math.min(1, s));
      const rot = ((k + easeInOutCubic(win(p, 0.4, 0.55))) * Math.PI) / 2;
      const kap = s / RR;
      const sweep = L * kap;
      const midY = kap > 1e-4 ? (-(1 / kap) * (1 - Math.cos(Math.min(Math.PI, sweep / 2)))) / 2 : 0;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const pts: [number, number][] = [];
      for (let i = 0; i <= N; i++) {
        const u = (i / N - 0.5) * L;
        let x: number, y: number;
        if (kap < 1e-4) { x = u; y = 0; } else { const a = u * kap; x = Math.sin(a) / kap; y = (1 - Math.cos(a)) / kap; }
        y += midY;
        pts.push([(50 + x * cr - y * sr) * sc, (48 + x * sr + y * cr) * sc]);
      }
      const line = (ox = 0, oy = 0) => {
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + ox, y + oy) : ctx.moveTo(x + ox, y + oy)));
      };
      const lw = 9 * sc;
      const flash = Math.max(0, 1 - Math.abs(p - 0.42) / 0.12) * (s > 0.97 ? 1 : 0.4);
      contactShadow(ctx, 50 * sc, 88 * sc, 30 * sc, 4 * sc, 0.28);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // glow
      ctx.save();
      ctx.filter = `blur(${(3 * sc).toFixed(2)}px)`;
      ctx.globalAlpha = 0.35 + 0.35 * s;
      ctx.strokeStyle = accent;
      ctx.lineWidth = lw * 1.2;
      line();
      ctx.stroke();
      ctx.restore();
      // tube body, lit from the top-left in world space
      const g = ctx.createLinearGradient(18 * sc, 16 * sc, 82 * sc, 80 * sc);
      g.addColorStop(0, tint(accent, 0.45));
      g.addColorStop(0.5, accent);
      g.addColorStop(1, shade(accent, 0.4));
      ctx.strokeStyle = g;
      ctx.lineWidth = lw;
      line();
      ctx.stroke();
      ctx.save();
      ctx.filter = `blur(${(0.6 * sc).toFixed(2)}px)`;
      ctx.lineWidth = lw * 0.22;
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      line(-LX * lw * 0.22, -LY * lw * 0.22);
      ctx.stroke();
      ctx.lineWidth = lw * 0.26;
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      line(LX * lw * 0.2, LY * lw * 0.2);
      ctx.stroke();
      ctx.restore();
      const mx = (pts[0][0] + pts[N][0]) / 2, my = (pts[0][1] + pts[N][1]) / 2;
      glow(ctx, mx, my, (8 + 12 * flash) * sc, accent, 0.8 * flash);
      const er = (4.4 + 1.4 * flash) * sc;
      sphere(ctx, pts[0][0], pts[0][1], er, tint(color, 0.1), 0.75);
      sphere(ctx, pts[N][0], pts[N][1], er, tint(color, 0.1), 0.75);
    },
  },
  'BendRing',
);

export const bendRingMeta: LoaderMeta = {
  id: 'geo-bend-ring',
  name: 'Bend Ring',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy tube curls into a ring until its bead ends click together, then uncurls a quarter turn on.',
  tags: ['tube', 'ring', 'curl', 'bend'],
  component: BendRing,
};
