import { createCanvasLoader, alpha, mix, clamp, noise2, type LoaderMeta } from '../../lib';

const N = 72;

/** Three translucent mirrored lobes drift and swell along a line, blending like an assistant listening. */
export const AssistantLobes = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cy = h / 2, x0 = w * 0.08, W = w * 0.84, H = h * 0.36;
      const env = 0.45 + 0.55 * clamp(0.5 + 0.9 * noise2(t * 0.9, 5.1));
      const lobes = [
        { c: 0.5 + 0.2 * Math.sin(t * 0.9), s: 0.2, a: 0.55 + 0.45 * Math.sin(t * 1.7), col: accent, op: 0.75 },
        { c: 0.5 + 0.22 * Math.sin(t * 0.9 + 2.1), s: 0.16, a: 0.55 + 0.45 * Math.sin(t * 1.7 + 2.2), col: mix(accent, color, 0.5), op: 0.6 },
        { c: 0.5 + 0.2 * Math.sin(t * 0.9 + 4.2), s: 0.18, a: 0.55 + 0.45 * Math.sin(t * 1.7 + 4.4), col: color, op: 0.45 },
      ];
      ctx.globalCompositeOperation = 'lighter';
      for (const L of lobes) {
        const amp = H * env * (0.35 + 0.65 * L.a);
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const z = (u - L.c) / L.s;
          const y = amp * Math.exp(-z * z) * Math.sin(Math.PI * u);
          const x = x0 + u * W;
          if (i) ctx.lineTo(x, cy - y);
          else ctx.moveTo(x, cy - y);
        }
        for (let i = N; i >= 0; i--) {
          const u = i / N;
          const z = (u - L.c) / L.s;
          const y = amp * Math.exp(-z * z) * Math.sin(Math.PI * u);
          ctx.lineTo(x0 + u * W, cy + y);
        }
        ctx.closePath();
        const g = ctx.createLinearGradient(0, cy - amp, 0, cy + amp);
        g.addColorStop(0, alpha(L.col, 0.05));
        g.addColorStop(0.5, alpha(L.col, L.op));
        g.addColorStop(1, alpha(L.col, 0.05));
        ctx.fillStyle = g;
        ctx.fill();
        // glossy rim along the lobe's upper contour
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const z = (u - L.c) / L.s;
          const y = amp * Math.exp(-z * z) * Math.sin(Math.PI * u);
          const x = x0 + u * W;
          if (i) ctx.lineTo(x, cy - y);
          else ctx.moveTo(x, cy - y);
        }
        ctx.strokeStyle = mix(L.col, '#ffffff', 0.6, 0.35 * L.op);
        ctx.lineWidth = Math.max(0.6, w * 0.01);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalCompositeOperation = 'source-over';
      // crisp core line, fading to the edges
      const lg = ctx.createLinearGradient(x0, 0, x0 + W, 0);
      lg.addColorStop(0, alpha(color, 0));
      lg.addColorStop(0.5, mix(color, '#ffffff', 0.5, 1));
      lg.addColorStop(1, alpha(color, 0));
      ctx.strokeStyle = lg;
      ctx.lineWidth = Math.max(1.2, w * 0.022);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, cy);
      ctx.lineTo(x0 + W, cy);
      ctx.stroke();
    },
  },
  'AssistantLobes',
);

export const assistantLobesMeta: LoaderMeta = {
  id: 'assistant-lobes',
  name: 'Assistant Lobes',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three translucent mirrored lobes drift and swell along a line, blending as they cross.',
  tags: ['voice', 'assistant', 'siri', 'lobes', 'glow'],
  component: AssistantLobes,
};
