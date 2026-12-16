import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { disc, glow, sphere } from './_utils';

const P = 3.2;
const FLAT = 0.3; // orbit seen nearly edge-on

/** A moon circles its sun showing true phases — full behind it, a dark disc as it crosses in front and eclipses it. */
export const MoonEclipse = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, R = w * 0.34;
      // slight ease: lingers at the far sides, glides across the front
      const u = t / P;
      const th = TAU * u + 0.18 * Math.sin(TAU * u * 2) + Math.PI;
      const X = Math.cos(th) * R, Z = Math.sin(th) * R; // +Z toward the viewer
      const mx = cx + X, my = cy + Z * FLAT;
      const s = 1 + 0.16 * (Z / R);
      const mr = w * 0.085 * s;
      const sr = w * 0.1;

      // eclipse amount: overlap of moon over sun while in front
      const dd = Math.hypot(mx - cx, my - cy);
      const cover = Z > 0 ? Math.max(0, Math.min(1, (sr + mr - dd) / (2 * mr))) : 0;

      // soft solid lane instead of a hairline orbit
      const lane = ctx.createLinearGradient(0, cy - R * FLAT, 0, cy + R * FLAT);
      lane.addColorStop(0, alpha(color, 0.05));
      lane.addColorStop(1, alpha(color, 0.14));
      ctx.strokeStyle = lane;
      ctx.lineWidth = w * 0.045;
      ctx.beginPath();
      ctx.ellipse(cx, cy, R, R * FLAT, 0, 0, TAU);
      ctx.stroke();

      const drawMoon = () => {
        // phase: light comes from the sun; viewer looks along -Z
        const L = [-X / R, -Z / R]; // moon -> sun direction in (x,z)
        const cosPhi = L[1]; // dot(moon→sun, moon→viewer) sign: +1 full (behind sun), -1 new (in front)
        const al = Math.atan2(cy - my, cx - mx);
        const ax = Math.cos(al), ay = Math.sin(al), px = -ay, py = ax;
        // dark body (cuts what's behind it)
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        disc(ctx, mx, my, mr, '#000');
        ctx.restore();
        const dg = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.35, 0, mx, my, mr);
        dg.addColorStop(0, alpha(color, 0.26));
        dg.addColorStop(1, alpha(color, 0.1));
        disc(ctx, mx, my, mr, dg);
        // lit region: limb half facing the sun + terminator half-ellipse
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const ps = -Math.PI / 2 + (i / 24) * Math.PI;
          ctx.lineTo(mx + (ax * Math.cos(ps) + px * Math.sin(ps)) * mr, my + (ay * Math.cos(ps) + py * Math.sin(ps)) * mr);
        }
        for (let i = 0; i <= 24; i++) {
          const ps = Math.PI / 2 - (i / 24) * Math.PI;
          const k = -cosPhi * Math.cos(ps);
          ctx.lineTo(mx + (ax * k + px * Math.sin(ps)) * mr, my + (ay * k + py * Math.sin(ps)) * mr);
        }
        ctx.closePath();
        const lg = ctx.createLinearGradient(mx + ax * mr, my + ay * mr, mx - ax * mr, my - ay * mr);
        lg.addColorStop(0, mix(color, '#ffffff', 0.75));
        lg.addColorStop(1, mix(color, accent, 0.25));
        ctx.fillStyle = lg;
        ctx.fill();
        // rim light along the limb facing the sun
        ctx.strokeStyle = alpha('#ffffff', 0.45 * Math.max(0, 0.3 + 0.7 * (1 + cosPhi) / 2));
        ctx.lineWidth = Math.max(0.6, mr * 0.12);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(mx, my, mr * 0.9, al - 0.9, al + 0.9);
        ctx.stroke();
      };

      if (Z < 0) drawMoon();
      // sun + corona that flares during totality
      glow(ctx, cx, cy, w * (0.24 + 0.1 * cover), accent, 0.5 + 0.35 * cover);
      ctx.strokeStyle = alpha(mix(accent, '#ffffff', 0.4), 0.55 * cover);
      ctx.lineWidth = w * 0.02;
      ctx.beginPath();
      ctx.arc(cx, cy, sr * 1.08, 0, TAU);
      ctx.stroke();
      sphere(ctx, cx, cy, sr, accent, { light: 0.75, deep: 0.3 });
      if (Z >= 0) drawMoon();
    },
  },
  'MoonEclipse',
);

export const moonEclipseMeta: LoaderMeta = {
  id: 'orbit-moon-eclipse',
  name: 'Moon Eclipse',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A moon circles its sun with true phases, turning dark as it crosses in front and eclipses it.',
  tags: ['moon', 'eclipse', 'phases', 'sun', 'corona'],
  component: MoonEclipse,
};
