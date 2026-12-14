import { createCanvasLoader, alpha, parseColor, smoothstep, TAU, type LoaderMeta } from '../../lib';

const INNER = 11;
const N = INNER + 8;
type Seed = { bx: number; by: number; or: number; sp: number; ph: number };

/** Voronoi cells drift and breathe, a pulse of light rippling outward through the mosaic. */
export const VoronoiPulse = createCanvasLoader<{ seeds: Seed[]; off: HTMLCanvasElement; img: ImageData; res: number; sx: Float32Array; sy: Float32Array }>(
  {
    seed: 3,
    init: ({ w, rand }) => {
      const res = Math.max(24, Math.min(180, Math.round(w * 1.25)));
      const off = document.createElement('canvas');
      off.width = off.height = res;
      const img = off.getContext('2d')!.createImageData(res, res);
      const seeds: Seed[] = [{ bx: 0, by: 0, or: 0.04, sp: 1, ph: 0 }];
      for (let i = 1; i < INNER; i++) {
        const a = (i / (INNER - 1)) * TAU + rand() * 0.4, r = i % 2 ? 0.3 : 0.18 + rand() * 0.06;
        seeds.push({ bx: Math.cos(a) * r, by: Math.sin(a) * r, or: 0.03 + rand() * 0.04, sp: rand() < 0.5 ? 1 : -1, ph: rand() * TAU });
      }
      // outer ring bounds the visible cells so no edge runs off as a long spoke
      for (let i = 0; i < N - INNER; i++) {
        const a = ((i + 0.5) / (N - INNER)) * TAU;
        seeds.push({ bx: Math.cos(a) * 0.47, by: Math.sin(a) * 0.47, or: 0.03, sp: i % 2 ? 1 : -1, ph: rand() * TAU });
      }
      return { seeds, off, img, res, sx: new Float32Array(N), sy: new Float32Array(N) };
    },
    draw: ({ ctx, t, w, color, accent }, st) => {
      const { res, img, sx, sy, seeds } = st;
      const w2 = TAU / 4; // one orbit every 4s (seamless)
      seeds.forEach((s, i) => {
        sx[i] = s.bx + Math.cos(t * w2 * s.sp + s.ph) * s.or;
        sy[i] = s.by + Math.sin(t * w2 * s.sp + s.ph) * s.or;
      });
      const pulse = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const d = Math.hypot(sx[i], sy[i]);
        pulse[i] = Math.pow(0.5 + 0.5 * Math.cos(TAU * (t / 2 - d * 2.2)), 3);
      }
      const [cr, cg, cb] = parseColor(color);
      const [ar, ag, ab] = parseColor(accent);
      const data = img.data;
      const edgeW = 0.022;
      for (let y = 0; y < res; y++) {
        const py = (y + 0.5) / res - 0.5;
        for (let x = 0; x < res; x++) {
          const px = (x + 0.5) / res - 0.5;
          let d1 = 9, d2 = 9, n1 = 0;
          for (let i = 0; i < N; i++) {
            const dx = px - sx[i], dy = py - sy[i];
            const d = dx * dx + dy * dy;
            if (d < d1) { d2 = d1; d1 = d; n1 = i; } else if (d < d2) d2 = d;
          }
          const a1 = Math.sqrt(d1), a2 = Math.sqrt(d2);
          const rr = Math.hypot(px, py);
          const mask = 1 - smoothstep(0.36, 0.45, rr);
          const edge = (1 - smoothstep(0, edgeW, a2 - a1)) * (0.35 + 0.5 * pulse[n1]);
          const fill = pulse[n1] * 0.42 * (1 - smoothstep(0, 0.2, a1) * 0.6);
          // composite edge (color) over fill (accent)
          const ea = edge, fa = fill * (1 - ea);
          const A = (ea + fa) * mask;
          const o = (y * res + x) * 4;
          if (A <= 0.002) { data[o + 3] = 0; continue; }
          const k = 1 / (ea + fa);
          data[o] = (cr * ea + ar * fa) * k;
          data[o + 1] = (cg * ea + ag * fa) * k;
          data[o + 2] = (cb * ea + ab * fa) * k;
          data[o + 3] = A * 255;
        }
      }
      st.off.getContext('2d')!.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(st.off, 0, 0, w, w);
      // seed nuclei
      for (let i = 0; i < INNER; i++) {
        const x = (sx[i] + 0.5) * w, y = (sy[i] + 0.5) * w;
        ctx.fillStyle = alpha(color, 0.4 + 0.6 * pulse[i]);
        ctx.beginPath();
        ctx.arc(x, y, w * (0.01 + 0.01 * pulse[i]), 0, TAU);
        ctx.fill();
      }
    },
  },
  'VoronoiPulse',
);

export const voronoiPulseMeta: LoaderMeta = {
  id: 'voronoi-pulse',
  name: 'Voronoi Pulse',
  category: 'generative',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Drifting Voronoi cells breathe as a pulse of light ripples outward through them.',
  tags: ['voronoi', 'cells', 'mosaic', 'pulse'],
  component: VoronoiPulse,
};
