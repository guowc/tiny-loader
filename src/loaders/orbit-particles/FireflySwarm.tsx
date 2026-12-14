import { createCanvasLoader, alpha, mix, noise2, TAU, type LoaderMeta } from '../../lib';

const N = 18;

/** A loose swarm of fireflies drifts as one flock, each blinking on its own rhythm. */
export const FireflySwarm = createCanvasLoader<{ seed: number[]; blink: number[]; rate: number[]; hue: number[] }>(
  {
    init: ({ rand }) => ({
      seed: Array.from({ length: N }, () => rand() * 100),
      blink: Array.from({ length: N }, () => rand() * TAU),
      rate: Array.from({ length: N }, () => 1.4 + rand() * 1.6),
      hue: Array.from({ length: N }, () => rand()),
    }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2;
      // flock centre drifts on a slow lissajous; members wander around it with cohesion
      const fx = cx + Math.sin(t * 0.7) * w * 0.08;
      const fy = cy + Math.sin(t * 0.9 + 1) * w * 0.06;
      const posAt = (i: number, tt: number): [number, number] => {
        const k = s.seed[i];
        const ox = noise2(k, tt * 0.35) + 0.5 * noise2(k + 17, tt * 0.9);
        const oy = noise2(k + 40, tt * 0.35) + 0.5 * noise2(k + 57, tt * 0.9);
        return [fx + ox * w * 0.26, fy + oy * w * 0.26];
      };
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < N; i++) {
        const [x, y] = posAt(i, t);
        const [px, py] = posAt(i, t - 0.12);
        const b = Math.pow(0.5 + 0.5 * Math.sin(t * s.rate[i] + s.blink[i]), 3);
        const col = mix(color, accent, s.hue[i]);
        const R = w * (0.05 + 0.06 * b);
        const g = ctx.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, alpha(col, 0.15 + 0.55 * b));
        g.addColorStop(1, alpha(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
        ctx.strokeStyle = alpha(col, 0.15 + 0.3 * b);
        ctx.lineWidth = Math.max(0.6, w * 0.014);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = alpha(color, 0.35 + 0.65 * b);
        ctx.beginPath(); ctx.arc(x, y, Math.max(0.7, w * (0.011 + 0.008 * b)), 0, TAU); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    },
  },
  'FireflySwarm',
);

export const fireflySwarmMeta: LoaderMeta = {
  id: 'firefly-swarm',
  name: 'Firefly Swarm',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A loose flock of fireflies drifts together, each blinking on its own rhythm.',
  tags: ['fireflies', 'swarm', 'glow', 'organic', 'particles'],
  component: FireflySwarm,
};
