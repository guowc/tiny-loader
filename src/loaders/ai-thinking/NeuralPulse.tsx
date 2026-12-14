import { createCanvasLoader, alpha, fibonacciSphere, project, rotX, rotY, TAU, type LoaderMeta, type Vec3 } from '../../lib';

/** Neurons on a slowly turning sphere; signals hop along synapses. */
export const NeuralPulse = createCanvasLoader<{ pts: Vec3[]; edges: [number, number, number][] }>(
  {
    init: ({ rand }) => {
      const pts = fibonacciSphere(28);
      const edges: [number, number, number][] = [];
      pts.forEach((p, i) => {
        // connect to 2 nearest neighbours
        const d = pts
          .map((q, j) => [j, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2] as const)
          .filter(([j]) => j > i)
          .sort((a, b) => a[1] - b[1])
          .slice(0, 2);
        d.forEach(([j]) => edges.push([i, j, rand()]));
      });
      return { pts, edges };
    },
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2, R = w * 0.36;
      const P = s.pts.map((p) => project(rotX(rotY(p, t * 0.5), 0.35), cx, cy, R));
      ctx.lineWidth = Math.max(0.6, w / 160);
      for (const [a, b, ph] of s.edges) {
        const pa = P[a], pb = P[b];
        const depth = (pa[2] + pb[2]) / 2;
        ctx.strokeStyle = alpha(color, 0.08 + 0.25 * (depth - 0.7));
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.stroke();
        const k = (t * 0.9 + ph * 3) % 3;
        if (k < 1) {
          const x = pa[0] + (pb[0] - pa[0]) * k, y = pa[1] + (pb[1] - pa[1]) * k;
          const g = ctx.createRadialGradient(x, y, 0, x, y, w * 0.05);
          g.addColorStop(0, alpha(accent, Math.sin(k * Math.PI) * depth));
          g.addColorStop(1, alpha(accent, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, w * 0.05, 0, TAU);
          ctx.fill();
        }
      }
      P.forEach(([x, y, sc]) => {
        ctx.fillStyle = alpha(color, 0.25 + 0.75 * (sc - 0.7) * 2);
        ctx.beginPath();
        ctx.arc(x, y, (w / 70) * sc, 0, TAU);
        ctx.fill();
      });
    },
  },
  'NeuralPulse',
);

export const neuralPulseMeta: LoaderMeta = {
  id: 'neural-pulse',
  name: 'Neural Pulse',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Neurons on a rotating sphere with signals hopping along synapses.',
  tags: ['neural', 'network', 'sphere', 'glow'],
  component: NeuralPulse,
};
