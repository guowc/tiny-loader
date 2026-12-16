import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { glow, shadow, sphere } from './_utils';

const P = 2.2;
const N = 3;

/** Three glossy marbles chase each other round the wall of a shallow bowl, bunching up and fanning out. */
export const BowlMarbles = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.37;
      const u = t / P;
      // bowl: lit lower-right inner wall, shaded upper-left (rim casts shadow)
      const bg = ctx.createRadialGradient(cx + R * 0.25, cy + R * 0.3, R * 0.1, cx, cy, R);
      bg.addColorStop(0, alpha(color, 0.03));
      bg.addColorStop(0.7, alpha(color, 0.07));
      bg.addColorStop(1, alpha(color, 0.16));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.fill();
      // inner shadow from the rim, top-left
      const ig = ctx.createLinearGradient(cx - R, cy - R, cx + R * 0.2, cy + R * 0.2);
      ig.addColorStop(0, 'rgba(0,0,0,0.32)');
      ig.addColorStop(0.5, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.clip();
      ctx.strokeStyle = ig;
      ctx.lineWidth = R * 0.22;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();
      ctx.restore();
      // rim lip: lit bottom-right edge
      const lg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      lg.addColorStop(0, alpha(color, 0.05));
      lg.addColorStop(0.5, alpha(color, 0.12));
      lg.addColorStop(1, alpha(color, 0.3));
      ctx.strokeStyle = lg;
      ctx.lineWidth = w * 0.045;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();

      // shared eased motion: surge and brake once per lap
      const lead = TAU * u + 0.55 * Math.sin(TAU * u);
      const speed = (1 + 0.55 * Math.cos(TAU * u)) / 1.55; // 0.29..1
      const gap = 0.42 + 0.45 * speed; // fan out at speed, bunch while braking
      const marbles: { x: number; y: number; r: number; k: number }[] = [];
      for (let i = 0; i < N; i++) {
        const a = lead - i * gap - Math.PI / 2;
        const rr = R * (0.56 + 0.1 * speed); // ride up the wall when fast
        const k = 1 - i / N;
        marbles.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr, r: w * (0.072 + 0.02 * k), k });
      }
      for (const m of marbles) shadow(ctx, m.x + m.r * 0.35, m.y + m.r * 0.55, m.r * 1.25, m.r * 0.8, 0.34);
      const L = marbles[0];
      glow(ctx, L.x, L.y, L.r * (2.4 + 0.5 * speed), accent, 0.35 + 0.3 * speed);
      for (let i = N - 1; i >= 0; i--) {
        const m = marbles[i];
        sphere(ctx, m.x, m.y, m.r, i === 0 ? accent : mix(color, accent, 0.25 * m.k));
      }
    },
  },
  'BowlMarbles',
);

export const bowlMarblesMeta: LoaderMeta = {
  id: 'orbit-bowl-marbles',
  name: 'Bowl Marbles',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three glossy marbles chase round the wall of a shallow bowl, bunching up and fanning out.',
  tags: ['marbles', 'bowl', 'glossy', 'chase', 'spinner'],
  component: BowlMarbles,
};
