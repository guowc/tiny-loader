import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { disc, glow, keplerE } from './_utils';

const P = 2.6;
const E = 0.22;
const INC = 0.5; // orbit seen from slightly above: y squashed
const N = 48;

/** A moon circles a liquid planet whose oceans heave into tidal bulges that chase it, swelling at close approach. */
export const TidalMoon = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, a = w * 0.36, b = a * Math.sqrt(1 - E * E);
      const moon = (tt: number) => {
        const Ea = keplerE(TAU * (tt / P), E);
        const x = a * (Math.cos(Ea) - E), z = b * Math.sin(Ea);
        // rotate the ellipse a bit so perigee is lower-left
        const r = 2.4;
        const X = x * Math.cos(r) - z * Math.sin(r), Z = x * Math.sin(r) + z * Math.cos(r);
        return { x: cx + X, y: cy + Z * INC, z: Z, d: Math.hypot(X, Z) };
      };
      const m = moon(t);
      const dist = m.d / (a * (1 + E));
      const tide = 0.05 + 0.13 * Math.pow((1 - E) / (1 + E) / dist, 2.2);
      const R = w * 0.15;
      // bulge lags the moon slightly (ocean inertia)
      const m2 = moon(t - 0.12);
      const phi = Math.atan2(m2.y - cy, m2.x - cx);

      // orbit guide
      ctx.strokeStyle = alpha(color, 0.09);
      ctx.lineWidth = w * 0.012;
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const Ea = (i / 64) * TAU;
        const x = a * (Math.cos(Ea) - E), z = b * Math.sin(Ea);
        const X = x * Math.cos(2.4) - z * Math.sin(2.4), Z = x * Math.sin(2.4) + z * Math.cos(2.4);
        if (i) ctx.lineTo(cx + X, cy + Z * INC);
        else ctx.moveTo(cx + X, cy + Z * INC);
      }
      ctx.stroke();

      const drawMoon = () => {
        const s = 1 + 0.12 * (m.z / a);
        glow(ctx, m.x, m.y, w * 0.1 * s, accent, 0.45);
        disc(ctx, m.x, m.y, w * 0.045 * s, mix(color, '#ffffff', 0.55, m.z < 0 ? 0.75 : 1));
      };
      if (m.z < 0) drawMoon();

      // liquid planet
      glow(ctx, cx, cy, R * 1.9, accent, 0.3 + tide);
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const th = (i / N) * TAU;
        const rr = R * (1 + tide * Math.cos(2 * (th - phi)) + 0.015 * Math.sin(3 * th + t * 2.4));
        const x = cx + Math.cos(th) * rr, y = cy + Math.sin(th) * rr;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
      const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, 0, cx, cy, R * 1.25);
      g.addColorStop(0, mix(accent, '#ffffff', 0.45));
      g.addColorStop(0.55, accent);
      g.addColorStop(1, mix(accent, '#000000', 0.35));
      ctx.fillStyle = g;
      ctx.fill();

      if (m.z >= 0) drawMoon();
    },
  },
  'TidalMoon',
);

export const tidalMoonMeta: LoaderMeta = {
  id: 'orbit-tidal-moon',
  name: 'Tidal Moon',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A moon circles a liquid planet whose oceans heave into tidal bulges that chase it.',
  tags: ['moon', 'tide', 'planet', 'liquid', 'orbit'],
  component: TidalMoon,
};
