import { createCanvasLoader, alpha, fract, mix, noise2, TAU, type LoaderMeta } from '../../lib';

const G = 30; // grid cells per side
const LEVELS = 8;
const STEP = 0.225;

/** Topographic contour lines of a shifting noise terrain, contours rising like a slow tide. */
export const TopoContours = createCanvasLoader<{ f: Float32Array }>(
  {
    init: () => ({ f: new Float32Array((G + 1) * (G + 1)) }),
    draw: ({ ctx, t, w, h, color, accent }, st) => {
      const th = (TAU * t) / 14; // terrain loops every 14s
      const ox = Math.cos(th) * 0.9, oy = Math.sin(th) * 0.9;
      const f = st.f;
      for (let j = 0; j <= G; j++)
        for (let i = 0; i <= G; i++) {
          const x = (i / G) * 2.4, y = (j / G) * 2.4;
          f[j * (G + 1) + i] = noise2(x + ox + 3, y + oy + 7) + 0.45 * noise2(x * 2.1 - oy * 1.3 + 11, y * 2.1 + ox * 1.3 - 5);
        }
      const pad = w * 0.04, cs = (w - pad * 2) / G;
      const drift = fract(t / 3.5) * STEP; // levels rise continuously
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (let l = 0; l < LEVELS; l++) {
        const iso = -0.9 + l * STEP + drift;
        const m = (iso + 0.9) / (LEVELS * STEP); // 0..1 across range
        const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, m)));
        if (fade < 0.01) continue;
        const path = new Path2D();
        for (let j = 0; j < G; j++)
          for (let i = 0; i < G; i++) {
            const a = f[j * (G + 1) + i], b = f[j * (G + 1) + i + 1], c = f[(j + 1) * (G + 1) + i + 1], d = f[(j + 1) * (G + 1) + i];
            const idx = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
            if (idx === 0 || idx === 15) continue;
            const x0 = pad + i * cs, y0 = pad + j * cs;
            const T: [number, number] = [x0 + cs * ((iso - a) / (b - a)), y0];
            const Rr: [number, number] = [x0 + cs, y0 + cs * ((iso - b) / (c - b))];
            const B: [number, number] = [x0 + cs * ((iso - d) / (c - d)), y0 + cs];
            const L: [number, number] = [x0, y0 + cs * ((iso - a) / (d - a))];
            const seg = (p: [number, number], q: [number, number]) => { path.moveTo(p[0], p[1]); path.lineTo(q[0], q[1]); };
            switch (idx) {
              case 1: case 14: seg(L, B); break;
              case 2: case 13: seg(B, Rr); break;
              case 3: case 12: seg(L, Rr); break;
              case 4: case 11: seg(T, Rr); break;
              case 6: case 9: seg(T, B); break;
              case 7: case 8: seg(L, T); break;
              case 5: seg(L, T); seg(B, Rr); break;
              case 10: seg(T, Rr); seg(L, B); break;
            }
          }
        const major = Math.abs(iso) < STEP / 2; // index contour
        ctx.strokeStyle = major ? alpha(accent, 0.95 * fade) : mix(color, accent, m * 0.5, (0.25 + 0.5 * m) * fade);
        ctx.lineWidth = Math.max(0.7, w * (major ? 0.018 : 0.01));
        ctx.stroke(path);
      }
      // soft circular vignette
      ctx.globalCompositeOperation = 'destination-in';
      const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.22, w / 2, h / 2, w * 0.48);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    },
  },
  'TopoContours',
);

export const topoContoursMeta: LoaderMeta = {
  id: 'topo-contours',
  name: 'Topo Contours',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Topographic contour lines of a shifting noise terrain, rising like a slow tide.',
  tags: ['topographic', 'contours', 'noise', 'map'],
  component: TopoContours,
};
