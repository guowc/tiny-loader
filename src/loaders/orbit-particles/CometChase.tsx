import { createCanvasLoader, alpha, mix, pingPong, TAU, type LoaderMeta } from '../../lib';

const P = 2.4;
const TAIL = 22;

/** Three comets chase each other around a ring, bunching up and spreading out, tails stretching with speed. */
export const CometChase = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.34;
      const theta = (i: number, tt: number) => {
        const u = tt / P;
        const base = TAU * (u + 0.07 * Math.sin(TAU * u));
        const gap = 0.32 + 1.2 * pingPong(u / 2);
        return base - i * gap - Math.PI / 2;
      };
      ctx.strokeStyle = alpha(color, 0.07);
      ctx.lineWidth = Math.max(0.6, w / 140);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      ctx.lineCap = 'round';
      for (let i = 2; i >= 0; i--) {
        const col = i === 0 ? accent : mix(accent, color, i / 2);
        const hw = w * (0.034 - i * 0.006);
        let px = 0, py = 0;
        for (let k = TAIL; k >= 0; k--) {
          const a = theta(i, t - k * 0.016);
          const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
          if (k < TAIL) {
            const f = 1 - k / TAIL;
            ctx.strokeStyle = alpha(col, f * f * 0.9);
            ctx.lineWidth = Math.max(0.5, hw * 2 * (0.15 + 0.85 * f));
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
          }
          px = x; py = y;
        }
        const g = ctx.createRadialGradient(px, py, 0, px, py, hw * 4);
        g.addColorStop(0, alpha(col, 0.5));
        g.addColorStop(1, alpha(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(px, py, hw * 4, 0, TAU); ctx.fill();
        ctx.fillStyle = alpha(i === 0 ? color : col, 1);
        ctx.beginPath(); ctx.arc(px, py, hw * 1.05, 0, TAU); ctx.fill();
      }
    },
  },
  'CometChase',
);

export const cometChaseMeta: LoaderMeta = {
  id: 'comet-chase',
  name: 'Comet Chase',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three comets chase around a ring, bunching and spreading with speed-stretched tails.',
  tags: ['comet', 'orbit', 'trail', 'spinner'],
  component: CometChase,
};
