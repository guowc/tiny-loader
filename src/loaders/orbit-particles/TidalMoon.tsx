import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { glow, keplerE, sphere } from './_utils';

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
      const R = w * 0.17;
      // bulge lags the moon slightly (ocean inertia)
      const m2 = moon(t - 0.12);
      const phi = Math.atan2(m2.y - cy, m2.x - cx);

      const drawMoon = () => {
        const s = 1 + 0.12 * (m.z / a);
        glow(ctx, m.x, m.y, w * 0.11 * s, accent, 0.4);
        sphere(ctx, m.x, m.y, w * 0.05 * s, mix(color, accent, 0.15), { a: m.z < 0 ? 0.8 : 1 });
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
      // liquid gloss: rim light on the lit edge, specular pool, bounce light below
      ctx.save();
      ctx.clip();
      ctx.lineCap = 'round';
      ctx.strokeStyle = alpha('#ffffff', 0.4);
      ctx.lineWidth = w * 0.014;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.9, Math.PI * 1.05, Math.PI * 1.55);
      ctx.stroke();
      ctx.strokeStyle = alpha(mix(accent, '#ffffff', 0.5), 0.3);
      ctx.lineWidth = w * 0.02;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.92, Math.PI * 0.15, Math.PI * 0.65);
      ctx.stroke();
      const sx = cx - R * 0.38 + Math.cos(phi) * R * 0.08, sy = cy - R * 0.42 + Math.sin(phi) * R * 0.08;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R * 0.36);
      sg.addColorStop(0, alpha('#ffffff', 0.7));
      sg.addColorStop(1, alpha('#ffffff', 0));
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(sx, sy, R * 0.36, R * 0.22, -0.7, 0, TAU);
      ctx.fill();
      ctx.restore();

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
