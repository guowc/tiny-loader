import { createCanvasLoader, mix, clamp, fract, easeInOutCubic, easeInOutQuint, TAU, type LoaderMeta } from '../../lib';
import { contactShadow, glossy, glow, shade, sphere, tint } from './_material';

const P = 1.9;

/** A glossy pie timer: an accent slice sweeps open, lifts off the disc on its shadow, then sweeps shut a turn further on. */
export const PieSweep = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const sc = w / 100, cx = 50 * sc, cy = 47 * sc, R = 32 * sc;
      const k = Math.floor(t / P), p = fract(t / P);
      const head = easeInOutQuint(clamp(p / 0.55));
      const tail = easeInOutCubic(clamp((p - 0.45) / 0.55));
      const base = k * 0.25 + p * 0.25; // the whole pie drifts a quarter per cycle
      const a0 = (base + tail * 0.78) * TAU - Math.PI / 2;
      const a1 = (base + head * 0.78) * TAU - Math.PI / 2;
      const span = a1 - a0;
      const lift = Math.sin(Math.PI * clamp(p / 0.9)) * clamp(span / 1.2);
      const mid = (a0 + a1) / 2;
      const ox = Math.cos(mid) * 3.2 * sc * lift, oy = Math.sin(mid) * 3.2 * sc * lift;
      contactShadow(ctx, cx, 89 * sc, 28 * sc, 4.5 * sc, 0.32);
      // base disc: dark glossy plate with a recessed look
      const disc = () => {
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
      };
      glossy(ctx, disc, cx - R, cy - R, 2 * R, 2 * R, mix(shade(color, 0.6), accent, 0.18), { spec: 0.25, rim: 0.5, depth: 0.5, lift: 0.25, rimW: 1.2 * sc });
      ctx.save();
      disc();
      ctx.clip();
      const inner = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R);
      inner.addColorStop(0, 'rgba(0,0,0,0)');
      inner.addColorStop(1, 'rgba(0,0,0,0.3)');
      ctx.fillStyle = inner;
      ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      ctx.restore();
      if (span > 0.02) {
        const slice = (dx = 0, dy = 0, r = R * 0.94) => () => {
          ctx.beginPath();
          ctx.moveTo(cx + ox + dx, cy + oy + dy);
          ctx.arc(cx + ox + dx, cy + oy + dy, r, a0, a1);
          ctx.closePath();
        };
        glow(ctx, cx + Math.cos(mid) * R * 0.5, cy + Math.sin(mid) * R * 0.5, R * 1.1, accent, 0.2 + 0.3 * lift);
        // the lifted slice casts a soft shadow on the plate
        ctx.save();
        ctx.filter = `blur(${(2 * sc).toFixed(2)}px)`;
        slice(1.2 * sc * lift, 2.6 * sc * lift)();
        ctx.fillStyle = `rgba(0,0,0,${(0.2 + 0.25 * lift).toFixed(3)})`;
        ctx.fill();
        ctx.restore();
        ctx.lineJoin = 'round';
        glossy(ctx, slice(), cx - R, cy - R, 2 * R, 2 * R, accent, { spec: 0.55, rim: 0.6, depth: 0.42, lift: 0.4, rimW: 1.1 * sc });
      }
      // centre hub
      sphere(ctx, cx + ox * 0.3, cy + oy * 0.3, 4 * sc, tint(color, 0.15), 0.7);
    },
  },
  'PieSweep',
);

export const pieSweepMeta: LoaderMeta = {
  id: 'geo-pie-sweep',
  name: 'Pie Sweep',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy pie timer whose accent slice sweeps open, lifts off the plate on its shadow, then sweeps shut.',
  tags: ['pie', 'slice', 'timer', 'sector'],
  component: PieSweep,
};
