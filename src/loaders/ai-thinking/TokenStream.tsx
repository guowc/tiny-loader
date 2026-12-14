import { createCanvasLoader, alpha, mix, project, rotX, smoothstep, fract, TAU, type LoaderMeta, type Vec3 } from '../../lib';

interface Tok { ph: number; a0: number; y: number; len: number; x: number; sy: number; s: number; z: number; u: number; a: number }

/** Tokens spiral inward on a tilted 3D vortex and are absorbed by a glowing core. */
export const TokenStream = createCanvasLoader<Tok[]>(
  {
    init: ({ rand }) =>
      Array.from({ length: 34 }, (_, i) => ({ ph: i / 34 + rand() * 0.02, a0: rand() * TAU, y: (rand() - 0.5) * 0.18, len: 0.6 + rand() * 0.8, x: 0, sy: 0, s: 1, z: 0, u: 0, a: 0 })),
    draw: ({ ctx, t, w, h, color, accent }, toks) => {
      const cx = w / 2, cy = h / 2, R = w * 0.42;
      const tilt = 1.12;
      const spin = t * 0.35;
      // faint orbit guides
      ctx.lineWidth = Math.max(0.5, w / 220);
      for (const rr of [0.95, 0.62]) {
        ctx.strokeStyle = alpha(color, 0.07);
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * rr * 0.97, R * rr * 0.97 * Math.cos(tilt) * 1.05, 0, 0, TAU);
        ctx.stroke();
      }
      for (const k of toks) {
        const u = fract(t / 2.6 + k.ph);
        const r = 1 - Math.pow(u, 1.6) * 0.92;
        const ang = k.a0 + spin + u * 2.4;
        const p: Vec3 = [Math.cos(ang) * r, k.y * r, Math.sin(ang) * r];
        const [x, y, s, z] = project(rotX(p, tilt), cx, cy, R, 3.2);
        k.x = x; k.sy = y; k.s = s; k.z = z; k.u = u;
        k.a = smoothstep(0, 0.18, u) * (1 - smoothstep(0.82, 0.98, u));
      }
      const drawTok = (k: Tok) => {
        const { x, sy: y, s, u, a } = k;
        const pw = w * 0.06 * k.len * s * (1 - u * 0.55), ph = w * 0.026 * s * (1 - u * 0.45);
        ctx.fillStyle = mix(color, accent, smoothstep(0.3, 0.9, u), 0.85 * a * Math.min(1, 0.45 + 0.55 * (s - 0.7) * 2.2));
        ctx.beginPath();
        ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
        ctx.fill();
      };
      for (const k of toks) if (k.z > 0) drawTok(k);
      // core
      const pulse = 0.5 + 0.5 * Math.sin(t * TAU / 1.3);
      const cr = w * (0.1 + 0.012 * pulse);
      let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr * 3.2);
      g.addColorStop(0, alpha(accent, 0.45 + 0.15 * pulse));
      g.addColorStop(0.35, alpha(accent, 0.14));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, cr * 3.2, 0, TAU);
      ctx.fill();
      g = ctx.createRadialGradient(cx - cr * 0.3, cy - cr * 0.35, 0, cx, cy, cr);
      g.addColorStop(0, mix(color, '#ffffff', 0.6, 0.95));
      g.addColorStop(0.55, mix(color, accent, 0.55, 0.9));
      g.addColorStop(1, alpha(accent, 0.75));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, TAU);
      ctx.fill();
      for (const k of toks) if (k.z <= 0) drawTok(k);
    },
  },
  'TokenStream',
);

export const tokenStreamMeta: LoaderMeta = {
  id: 'token-stream',
  name: 'Token Stream',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Token pills spiral down a tilted 3D vortex into a glowing core.',
  tags: ['tokens', 'vortex', 'core', '3d', 'glow'],
  component: TokenStream,
};
