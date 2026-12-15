import { createCanvasLoader, alpha, mix, fract, clamp, lerp, TAU, type LoaderMeta } from '../../lib';
import { easeOutBack, glow, tracePoly } from './_utils';

const MAX = 3;
const SEGS = 3 * 4 ** MAX; // 192

/** Koch snowflake of a given level as a closed vertex list on a unit circumradius (pointing up). */
function koch(level: number): [number, number][] {
  let pts: [number, number][] = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i * TAU) / 3;
    return [Math.cos(a), Math.sin(a)];
  });
  for (let l = 0; l < level; l++) {
    const next: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % pts.length];
      const dx = (bx - ax) / 3, dy = (by - ay) / 3;
      const p1: [number, number] = [ax + dx, ay + dy];
      const p2: [number, number] = [ax + 2 * dx, ay + 2 * dy];
      // outward bump (vertices run clockwise on screen, so rotate -60°)
      const c = Math.cos(-Math.PI / 3), s = Math.sin(-Math.PI / 3);
      const tip: [number, number] = [p1[0] + dx * c - dy * s, p1[1] + dx * s + dy * c];
      next.push([ax, ay], p1, tip, p2);
    }
    pts = next;
  }
  return pts;
}
/** Every level resampled onto the level-3 vertex count so levels can be morphed vertex for vertex. */
const LEVELS: Float32Array[] = Array.from({ length: MAX + 1 }, (_, l) => {
  const src = koch(l);
  const per = SEGS / src.length;
  const out = new Float32Array(SEGS * 2);
  for (let i = 0; i < SEGS; i++) {
    const j = Math.floor(i / per), f = (i % per) / per;
    const a = src[j], b = src[(j + 1) % src.length];
    out[i * 2] = lerp(a[0], b[0], f);
    out[i * 2 + 1] = lerp(a[1], b[1], f);
  }
  return out;
});
// level schedule: 0 →1 →2 →3 (hold) →2 →1 →0 (hold); each step 0.55s eased with a little spring
const SCHED = [0, 1, 2, 3, 3, 2, 1, 0, 0];
const STEP = 0.62;

/** A triangle blooms into a Koch snowflake one level at a time with a springy settle, then folds back. */
export const KochBloom = createCanvasLoader<{ buf: Float32Array }>(
  {
    init: () => ({ buf: new Float32Array(SEGS * 2) }),
    draw: ({ ctx, t, w, color, accent }, s) => {
      const cx = w / 2, cy = w / 2 + w * 0.02;
      const n = SCHED.length - 1;
      const st = fract(t / (STEP * n)) * n;
      const i = Math.floor(st);
      const e = easeOutBack(clamp((st - i) / 0.75), 1.4);
      const A = LEVELS[SCHED[i]], B = LEVELS[SCHED[i + 1]];
      const R = w * 0.38;
      const rot = t * 0.25;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      for (let v = 0; v < SEGS; v++) {
        const x = lerp(A[v * 2], B[v * 2], e), y = lerp(A[v * 2 + 1], B[v * 2 + 1], e);
        s.buf[v * 2] = cx + (x * cr - y * sr) * R;
        s.buf[v * 2 + 1] = cy + (x * sr + y * cr) * R;
      }
      const lvl = lerp(SCHED[i], SCHED[i + 1], clamp(e));
      glow(ctx, cx, cy, w * 0.46, accent, 0.16 + 0.08 * lvl);
      ctx.lineJoin = 'round';
      tracePoly(ctx, s.buf, SEGS, true);
      ctx.fillStyle = alpha(accent, 0.1 + 0.04 * lvl);
      ctx.fill();
      ctx.lineWidth = w * 0.07;
      ctx.strokeStyle = alpha(accent, 0.12);
      ctx.stroke();
      ctx.lineWidth = Math.max(1.1, w * (0.03 - 0.003 * lvl));
      ctx.strokeStyle = mix(color, accent, 0.12 * lvl);
      ctx.stroke();
    },
  },
  'KochBloom',
);

export const kochBloomMeta: LoaderMeta = {
  id: 'koch-bloom',
  name: 'Koch Bloom',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A triangle springs into a Koch snowflake level by level, then folds back down.',
  tags: ['koch', 'snowflake', 'fractal', 'morph'],
  component: KochBloom,
};
