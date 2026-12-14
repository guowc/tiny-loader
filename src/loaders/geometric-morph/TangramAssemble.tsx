import { createCanvasLoader, alpha, mix, clamp, easeInOutCubic, fract, type LoaderMeta } from '../../lib';

type Piece = { pts: [number, number][]; cx: number; cy: number; dx: number; dy: number; spin: number; delay: number; tone: number };

// Classic seven-piece tangram in a unit square (y down)
const PIECES: [number, number][][] = [
  [[0, 0], [1, 0], [0.5, 0.5]], // large
  [[0, 0], [0.5, 0.5], [0, 1]], // large
  [[1, 0.5], [1, 1], [0.5, 1]], // medium
  [[0.5, 0.5], [0.75, 0.25], [1, 0.5], [0.75, 0.75]], // square
  [[0.75, 0.25], [1, 0], [1, 0.5]], // small
  [[0.5, 0.5], [0.75, 0.75], [0.25, 0.75]], // small
  [[0, 1], [0.25, 0.75], [0.75, 0.75], [0.5, 1]], // parallelogram
];
const TONES = [0.15, 0.4, 0.95, 0.75, 1, 0.55, 0.3];
const PERIOD = 4.2;

/** The seven tangram pieces drift apart, tumble, and click back together into a perfect square. */
export const TangramAssemble = createCanvasLoader<{ pieces: Piece[] }>(
  {
    init: ({ rand }) => {
      const pieces = PIECES.map((pts, i) => {
        const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
        const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
        const a = Math.atan2(cy - 0.5, cx - 0.5) + (rand() - 0.5) * 0.5;
        const dist = 0.11 + rand() * 0.07;
        return {
          pts: pts.map(([x, y]) => [cx + (x - cx) * 0.93, cy + (y - cy) * 0.93] as [number, number]),
          cx, cy,
          dx: Math.cos(a) * dist,
          dy: Math.sin(a) * dist,
          spin: (rand() < 0.5 ? -1 : 1) * (Math.PI / 2) * (rand() < 0.5 ? 1 : 0.5),
          delay: i * 0.025 + rand() * 0.03,
          tone: TONES[i],
        };
      });
      return { pieces };
    },
    draw: ({ ctx, t, w, h, color, accent }, { pieces }) => {
      const side = w * 0.48;
      const ox = (w - side) / 2, oy = (h - side) / 2;
      const p = fract(t / PERIOD);
      // assembled glow: strongest right after pieces lock in
      let lockAll = 1;
      for (const pc of pieces) {
        const out = easeInOutCubic(clamp((p - 0.14 - pc.delay) / 0.28));
        const back = easeInOutCubic(clamp((p - 0.46 - pc.delay) / 0.28));
        const e = out * (1 - back);
        lockAll = Math.min(lockAll, 1 - e);
        const float = Math.sin(p * Math.PI * 2 + pc.delay * 40) * 0.015 * e;
        const tx = pc.dx * e, ty = pc.dy * e + float;
        const rot = pc.spin * e;
        const c = Math.cos(rot), s = Math.sin(rot);
        ctx.beginPath();
        pc.pts.forEach(([x, y], k) => {
          const lx = x - pc.cx, ly = y - pc.cy;
          const sx = ox + (pc.cx + tx + lx * c - ly * s) * side;
          const sy = oy + (pc.cy + ty + lx * s + ly * c) * side;
          if (k) ctx.lineTo(sx, sy);
          else ctx.moveTo(sx, sy);
        });
        ctx.closePath();
        ctx.fillStyle = mix(color, accent, pc.tone, 0.55 + 0.35 * (1 - e * 0.4));
        ctx.fill();
      }
      // glint + frame when assembled
      const g = lockAll ** 3;
      if (g > 0.01) {
        const sweep = clamp(fract(p - 0.93) / 0.2);
        const gx = ox - side * 0.5 + sweep * side * 2;
        const lg = ctx.createLinearGradient(gx - side * 0.25, oy, gx + side * 0.25, oy + side * 0.5);
        lg.addColorStop(0, alpha('#ffffff', 0));
        lg.addColorStop(0.5, alpha('#ffffff', 0.35 * g));
        lg.addColorStop(1, alpha('#ffffff', 0));
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = lg;
        ctx.fillRect(ox, oy, side, side);
        ctx.globalCompositeOperation = 'source-over';
        const pad = side * 0.07;
        ctx.lineWidth = Math.max(0.8, w / 120);
        ctx.strokeStyle = alpha(accent, 0.4 * g);
        ctx.beginPath();
        ctx.roundRect(ox - pad, oy - pad, side + pad * 2, side + pad * 2, side * 0.08);
        ctx.stroke();
      }
    },
  },
  'TangramAssemble',
);

export const tangramAssembleMeta: LoaderMeta = {
  id: 'geo-tangram-assemble',
  name: 'Tangram Assemble',
  category: 'geometric-morph',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Seven tangram pieces drift apart, tumble, and lock back into a perfect square.',
  tags: ['tangram', 'puzzle', 'assemble', 'pieces'],
  component: TangramAssemble,
};
