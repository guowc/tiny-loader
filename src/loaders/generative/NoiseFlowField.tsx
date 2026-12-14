import { createCanvasLoader, alpha, noise2, TAU, type LoaderMeta } from '../../lib';

const N = 110; // particles
const H = 30; // trail samples per particle
const LB = 3; // life-alpha bins
const TB = 4; // trail-alpha buckets

type St = { px: Float32Array; py: Float32Array; age: Float32Array; life: Float32Array; kind: Uint8Array; head: number; rand: () => number; R: number; paths: Path2D[] };

/** Particles glide through a divergence-free curl-noise field, each trailing a silky tapered wisp. */
export const NoiseFlowField = createCanvasLoader<St>(
  {
    seed: 11,
    init: ({ w, rand }) => {
      const R = w * 0.42;
      const st: St = {
        px: new Float32Array(N * H), py: new Float32Array(N * H), age: new Float32Array(N), life: new Float32Array(N),
        kind: new Uint8Array(N), head: 0, rand, R, paths: [],
      };
      for (let i = 0; i < N; i++) {
        spawn(st, i);
        st.age[i] = rand() * st.life[i];
        st.kind[i] = rand() < 0.35 ? 1 : 0;
      }
      return st;
    },
    draw: ({ ctx, t, dt, w, h, color, accent }, st) => {
      const cx = w / 2, cy = h / 2;
      const f = 3 / w, sp = w * 0.38, z = t * 0.08;
      const pot = (u: number, v: number) => noise2(u + 10 + z, v - z * 0.6) + 0.3 * noise2(u * 2.1 - z, v * 2.1 + 4);
      const prev = st.head;
      if (dt > 0) st.head = (st.head + 1) % H;
      const hd = st.head;
      for (let i = 0; i < N; i++) {
        const o = i * H;
        if (dt > 0) {
          const x = st.px[o + prev], y = st.py[o + prev];
          // curl of a noise potential: never clumps into sinks
          const X = x * f, Y = y * f, e = 0.01;
          let vx = (pot(X, Y + e) - pot(X, Y - e)) / (2 * e), vy = -(pot(X + e, Y) - pot(X - e, Y)) / (2 * e);
          const m = Math.hypot(vx, vy) || 1;
          // curl turbulence riding on a gentle rigid swirl (both divergence-free)
          vx = (vx / m) * 0.75 - (y / st.R) * 1.1;
          vy = (vy / m) * 0.75 + (x / st.R) * 1.1;
          st.px[o + hd] = x + vx * sp * dt;
          st.py[o + hd] = y + vy * sp * dt;
          st.age[i] += dt;
          if (st.age[i] >= st.life[i] || Math.hypot(st.px[o + hd], st.py[o + hd]) > st.R) spawn(st, i);
        }
      }
      const paths = Array.from({ length: LB * TB * 2 }, () => new Path2D());
      for (let i = 0; i < N; i++) {
        const o = i * H;
        const r = Math.hypot(st.px[o + hd], st.py[o + hd]) / st.R;
        const edge = Math.min(1, Math.max(0, (1 - r) / 0.3));
        const life = Math.sin(Math.PI * Math.min(1, st.age[i] / st.life[i])) * edge;
        const lb = Math.min(LB - 1, Math.floor(life * LB));
        for (let k = 0; k < H - 1; k++) {
          const a = (hd - k - 1 + H) % H, b = (hd - k + H) % H;
          const tb = Math.min(TB - 1, Math.floor((k / (H - 1)) * TB));
          const p = paths[(st.kind[i] * LB + lb) * TB + tb];
          p.moveTo(cx + st.px[o + a], cy + st.py[o + a]);
          p.lineTo(cx + st.px[o + b], cy + st.py[o + b]);
        }
      }
      ctx.lineCap = 'round';
      for (let kind = 0; kind < 2; kind++)
        for (let lb = 0; lb < LB; lb++)
          for (let tb = 0; tb < TB; tb++) {
            const la = (lb + 0.5) / LB, ta = 1 - tb / TB;
            ctx.strokeStyle = alpha(kind ? accent : color, Math.min(1, la * 1.25) * ta * (kind ? 1 : 0.8));
            ctx.lineWidth = Math.max(0.6, w * 0.013 * (0.3 + 0.7 * ta));
            ctx.stroke(paths[(kind * LB + lb) * TB + tb]);
          }
    },
  },
  'NoiseFlowField',
);

function spawn(st: St, i: number) {
  const a = st.rand() * TAU, r = Math.sqrt(st.rand()) * st.R * 0.95;
  const x = Math.cos(a) * r, y = Math.sin(a) * r;
  for (let k = 0; k < H; k++) { st.px[i * H + k] = x; st.py[i * H + k] = y; }
  st.age[i] = 0;
  st.life[i] = 1.4 + st.rand() * 1.8;
}

export const noiseFlowFieldMeta: LoaderMeta = {
  id: 'noise-flow-field',
  name: 'Noise Flow Field',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Particles glide through a curl-noise field, each trailing a silky tapered wisp.',
  tags: ['flow field', 'noise', 'particles', 'trails'],
  component: NoiseFlowField,
};
