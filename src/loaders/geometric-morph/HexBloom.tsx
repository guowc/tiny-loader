import { createCanvasLoader, alpha, mix, fract, smoothstep, TAU, type LoaderMeta } from '../../lib';

type Hex = { q: number; r: number; ring: number; ang: number };
const PERIOD = 2.4;

/** Pulse that rises then falls within the first `wdt` of the cycle and rests at 0 otherwise (seamless). */
const bump = (q: number, wdt: number) => (q < wdt ? Math.sin((Math.PI * q) / wdt) ** 2 : 0);

/** A honeycomb that blooms ring by ring from its center, each cell swelling and turning as the wave passes. */
export const HexBloom = createCanvasLoader<{ hexes: Hex[] }>(
  {
    init: () => {
      const hexes: Hex[] = [];
      for (let q = -2; q <= 2; q++)
        for (let r = -2; r <= 2; r++) {
          const s = -q - r;
          const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(s));
          if (ring > 2) continue;
          hexes.push({ q, r, ring, ang: Math.atan2(r * 1.5, Math.sqrt(3) * (q + r / 2)) });
        }
      return { hexes };
    },
    draw: ({ ctx, t, w, h, color, accent }, { hexes }) => {
      const cx = w / 2, cy = h / 2;
      const s = w * 0.098;
      const spin = t * 0.25;
      const cs = Math.cos(spin), sn = Math.sin(spin);
      const p = t / PERIOD;

      // soft core glow follows the center pulse
      const core = bump(fract(p), 0.55);
      const gR = w * (0.22 + 0.12 * core);
      const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, gR);
      gl.addColorStop(0, alpha(accent, 0.18 + 0.25 * core));
      gl.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(cx, cy, gR, 0, TAU);
      ctx.fill();

      ctx.lineJoin = 'round';
      for (const hx of hexes) {
        const lx = s * Math.sqrt(3) * (hx.q + hx.r / 2);
        const ly = s * 1.5 * hx.r;
        // slight angular lag on outer rings gives a swirl as the bloom travels
        const v = bump(fract(p - hx.ring * 0.13 - Math.sin(hx.ang * 3) * 0.015 * hx.ring), 0.55);
        const push = 1 + 0.08 * v * hx.ring;
        const x = cx + (lx * cs - ly * sn) * push;
        const y = cy + (lx * sn + ly * cs) * push;
        const sz = s * (0.52 + 0.4 * v);
        const rot = spin + Math.PI / 6 + v * (Math.PI / 3) * (hx.ring % 2 ? -1 : 1) * smoothstep(0, 1, v);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = rot + (k * TAU) / 6;
          const px = x + Math.cos(a) * sz, py = y + Math.sin(a) * sz;
          if (k) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.closePath();
        const fade = 1 - hx.ring * 0.18;
        ctx.fillStyle = mix(color, accent, v * 0.85, (0.14 + 0.7 * v) * fade + 0.06);
        ctx.fill();
        ctx.lineWidth = Math.max(0.5, w / 180);
        ctx.strokeStyle = alpha(color, (0.18 + 0.5 * v) * fade);
        ctx.stroke();
      }
    },
  },
  'HexBloom',
);

export const hexBloomMeta: LoaderMeta = {
  id: 'geo-hex-bloom',
  name: 'Hex Bloom',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A slowly turning honeycomb that blooms ring by ring from its glowing core.',
  tags: ['hexagon', 'tessellation', 'bloom', 'honeycomb'],
  component: HexBloom,
};
