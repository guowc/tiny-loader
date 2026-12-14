import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';

const ARC = 28; // samples per arc

/** Boundary of a Reuleaux triangle (width 1) rotated by `th`, recentered so it touches all four sides of a unit square. */
function reuleaux(th: number, out: Float32Array) {
  const r = 1 / Math.sqrt(3); // circumradius for width 1
  const V = [0, 1, 2].map((j) => [Math.cos(th + (j * TAU) / 3 - Math.PI / 2) * r, Math.sin(th + (j * TAU) / 3 - Math.PI / 2) * r]);
  let k = 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let j = 0; j < 3; j++) {
    // arc centered at V[j] from V[j+1] to V[j+2]
    const c = V[j], a = V[(j + 1) % 3];
    const a0 = Math.atan2(a[1] - c[1], a[0] - c[0]);
    for (let i = 0; i < ARC; i++) {
      const ang = a0 + (i / ARC) * (Math.PI / 3);
      const x = c[0] + Math.cos(ang), y = c[1] + Math.sin(ang);
      out[k++] = x;
      out[k++] = y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return [(minX + maxX) / 2, (minY + maxY) / 2, V[0][0], V[0][1]];
}

/** A Reuleaux triangle rotates snugly inside a square, always touching all four sides, while an inner point traces a rosette. */
export const ReuleauxRoll = createCanvasLoader<{ buf: Float32Array }>(
  {
    init: () => ({ buf: new Float32Array(ARC * 3 * 2) }),
    draw: ({ ctx, t, w, h, color, accent }, { buf }) => {
      const W = w * 0.58;
      const cx = w / 2, cy = h / 2;
      const th = t * 1.2;
      const lw = Math.max(0.8, w / 90);

      // square
      ctx.lineWidth = lw * 0.8;
      ctx.strokeStyle = alpha(color, 0.18);
      ctx.strokeRect(cx - W / 2 - lw * 0.6, cy - W / 2 - lw * 0.6, W + lw * 1.2, W + lw * 1.2);

      // a point halfway between centroid and a vertex traces a looping rosette
      const STEPS = 30;
      let prev: number[] | null = null;
      ctx.lineCap = 'round';
      for (let i = STEPS; i >= 0; i--) {
        const [ox, oy, vx, vy] = reuleaux(th - i * 0.075, buf);
        const px = cx + (vx * 0.55 - ox) * W, py = cy + (vy * 0.55 - oy) * W;
        if (prev) {
          const k = 1 - i / STEPS;
          ctx.strokeStyle = alpha(accent, 0.9 * k * k);
          ctx.lineWidth = lw * (0.5 + 1.1 * k);
          ctx.beginPath();
          ctx.moveTo(prev[0], prev[1]);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
        prev = [px, py];
      }

      // the triangle itself (buf now holds the current frame)
      const [ox, oy] = reuleaux(th, buf);
      ctx.beginPath();
      for (let i = 0; i < buf.length; i += 2) {
        const x = cx + (buf[i] - ox) * W, y = cy + (buf[i + 1] - oy) * W;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
      const g = ctx.createLinearGradient(cx - W / 2, cy - W / 2, cx + W / 2, cy + W / 2);
      g.addColorStop(0, alpha(color, 0.3));
      g.addColorStop(1, mix(color, accent, 0.6, 0.14));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = lw * 1.4;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = alpha(color, 0.92);
      ctx.stroke();

      // the four touch points glow on the square
      let mnx = 0, mxx = 0, mny = 0, mxy = 0;
      for (let i = 2; i < buf.length; i += 2) {
        if (buf[i] < buf[mnx]) mnx = i;
        if (buf[i] > buf[mxx]) mxx = i;
        if (buf[i + 1] < buf[mny + 1]) mny = i;
        if (buf[i + 1] > buf[mxy + 1]) mxy = i;
      }
      for (const i of [mnx, mxx, mny, mxy]) {
        const x = cx + (buf[i] - ox) * W, y = cy + (buf[i + 1] - oy) * W;
        const rg = ctx.createRadialGradient(x, y, 0, x, y, lw * 4);
        rg.addColorStop(0, alpha(accent, 0.9));
        rg.addColorStop(1, alpha(accent, 0));
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(x, y, lw * 4, 0, TAU);
        ctx.fill();
      }
      // the tracing point
      const [, , vx, vy] = reuleaux(th, buf);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(cx + (vx * 0.55 - ox) * W, cy + (vy * 0.55 - oy) * W, lw * 1.5, 0, TAU);
      ctx.fill();
    },
  },
  'ReuleauxRoll',
);

export const reuleauxRollMeta: LoaderMeta = {
  id: 'geo-reuleaux-roll',
  name: 'Reuleaux Roll',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A constant-width Reuleaux triangle spins inside a square, touching every side while an inner point traces a glowing path.',
  tags: ['reuleaux', 'constant-width', 'math', 'rotor'],
  component: ReuleauxRoll,
};
