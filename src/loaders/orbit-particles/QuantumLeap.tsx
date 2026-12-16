import { createCanvasLoader, alpha, mix, smoothstep, TAU, type LoaderMeta } from '../../lib';
import { band, glow, sphere, trail } from './_utils';

const L = 3.2; // loop: inner orbit, leap out, outer orbit, fall back (emits a photon)
const R1 = 0.16, R2 = 0.35;
const SAMPLES = 640;
const UP = 0.3, DOWN = 0.78, JUMP = 0.11; // fractions of the loop

// springy radius transition (overshoot then settle)
const spring = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x) * (1 - x));
const radiusAt = (u: number) => {
  const up = spring((u - UP) / JUMP);
  const dn = spring((u - DOWN) / JUMP);
  return R1 + (R2 - R1) * (up - dn);
};

/** A glossy bead orbits its nucleus, springs up to a higher shell, then falls back and fires off a photon ring. */
export const QuantumLeap = createCanvasLoader<{ ang: Float32Array }>(
  {
    init: () => {
      // integrate angular speed ~ r^-1.5 (Kepler), then scale so the loop closes on whole turns
      const ang = new Float32Array(SAMPLES + 1);
      let a = 0;
      for (let i = 1; i <= SAMPLES; i++) {
        const r = radiusAt((i - 0.5) / SAMPLES);
        a += Math.pow(R1 / r, 1.5) / SAMPLES;
        ang[i] = a;
      }
      const turns = 3;
      for (let i = 0; i <= SAMPLES; i++) ang[i] = (ang[i] / a) * TAU * turns;
      return { ang };
    },
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2;
      const angAt = (tt: number) => {
        const v = tt / L;
        const n = Math.floor(v);
        const f = (v - n) * SAMPLES;
        const i = Math.floor(f);
        return n * s.ang[SAMPLES] + s.ang[i] + (s.ang[Math.min(SAMPLES, i + 1)] - s.ang[i]) * (f - i) - Math.PI / 2;
      };
      const pos = (tt: number): [number, number] => {
        const u = tt / L - Math.floor(tt / L);
        const r = radiusAt(u) * w, a = angAt(tt);
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      };
      const u = t / L - Math.floor(t / L);
      const r = radiusAt(u);
      const high = (r - R1) / (R2 - R1);

      // two solid recessed lanes; the occupied one brightens
      band(ctx, cx, cy, R1 * w, w * 0.06, color, 0.09 + 0.08 * (1 - high));
      band(ctx, cx, cy, R2 * w, w * 0.06, color, 0.09 + 0.08 * high);

      // photon ring emitted on the fall
      const pe = (u - DOWN + 1) % 1;
      if (pe < 0.45) {
        const k = pe / 0.45;
        ctx.strokeStyle = alpha(accent, 0.55 * (1 - k) * smoothstep(0, 0.05, k));
        ctx.lineWidth = w * 0.045 * (1 - k * 0.5);
        ctx.beginPath();
        ctx.arc(cx, cy, w * (R2 + 0.02 + 0.08 * Math.pow(k, 0.7)), 0, TAU);
        ctx.stroke();
      }

      // nucleus
      const charge = Math.max(0, 1 - pe / 0.25);
      glow(ctx, cx, cy, w * (0.13 + 0.04 * charge), accent, 0.4 + 0.3 * charge);
      sphere(ctx, cx, cy, w * 0.065, accent, { light: 0.6 + 0.3 * charge });

      trail(ctx, pos, t, 0.22, w * 0.06, mix(color, accent, 0.3 + 0.6 * high), color, 26, 0.85);
      const [x, y] = pos(t);
      glow(ctx, x, y, w * 0.11, accent, 0.35 + 0.35 * high);
      sphere(ctx, x, y, w * 0.05, mix(color, accent, 0.2 + 0.4 * high));
    },
  },
  'QuantumLeap',
);

export const quantumLeapMeta: LoaderMeta = {
  id: 'orbit-quantum-leap',
  name: 'Quantum Leap',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy bead springs up to an outer lane, then drops back and sends out a soft ripple.',
  tags: ['electron', 'quantum', 'shell', 'photon', 'atom'],
  component: QuantumLeap,
};
