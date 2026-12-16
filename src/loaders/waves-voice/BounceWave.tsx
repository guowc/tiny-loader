import { createCanvasLoader, alpha, mix, clamp, fract, TAU, type LoaderMeta } from '../../lib';
import { shadow, sphere } from './_utils';

const P = 1.5; // one bounce
const C = 0.16; // contact share of the cycle
const N = 56;

/** A dot drops onto a taut line and springs back up, launching a wave pulse toward each end. */
export const BounceWave = createCanvasLoader<{ ys: Float32Array }>(
  {
    init: () => ({ ys: new Float32Array(N + 1) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const p = fract(t / P);
      const x0 = w * 0.1, W = w * 0.8, base = h * 0.66;
      const D = h * 0.11; // dip depth
      const r = w * 0.07;
      const press = p < C ? Math.sin((Math.PI * p) / C) : 0;
      const tau = p * P; // time since impact
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const win = Math.sin(Math.PI * u);
        let y = -D * press * Math.exp(-(((u - 0.5) / 0.16) ** 2));
        // two pulses running outward, fading as they go
        const travel = Math.max(0, tau - P * C * 0.5) * 0.55;
        const amp = D * 0.75 * Math.exp(-travel * 3.2) * clamp(travel * 12);
        for (const dir of [-1, 1]) {
          const c = 0.5 + dir * travel;
          y -= amp * Math.exp(-(((u - c) / 0.07) ** 2));
        }
        s.ys[i] = y * win;
      }
      // line: soft accent glow then crisp stroke tinted where it moves
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const X = (i: number) => x0 + (i / N) * W;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(i), base - s.ys[i]);
      ctx.strokeStyle = alpha(accent, 0.25);
      ctx.lineWidth = w * 0.07;
      ctx.stroke();
      ctx.lineWidth = Math.max(1.4, w * 0.032);
      for (let i = 0; i < N; i += 2) {
        const m = clamp((Math.abs(s.ys[i]) + Math.abs(s.ys[i + 2] ?? 0)) / D);
        ctx.strokeStyle = mix(color, accent, clamp(m * 1.4));
        ctx.beginPath();
        ctx.moveTo(X(i), base - s.ys[i]);
        ctx.lineTo(X(i + 1), base - s.ys[i + 1]);
        ctx.lineTo(X(Math.min(N, i + 2)), base - s.ys[Math.min(N, i + 2)]);
        ctx.stroke();
      }
      // rim light along the top of the string
      ctx.beginPath();
      for (let i = 0; i <= N; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(i), base - s.ys[i] - w * 0.008);
      ctx.strokeStyle = alpha('#ffffff', 0.32);
      ctx.lineWidth = Math.max(0.5, w * 0.009);
      ctx.stroke();
      // ball: ballistic flight, squash on contact
      const cx = w / 2;
      const lineY = base - s.ys[N / 2];
      let by: number, sx = 1, sy = 1;
      if (p < C) {
        by = lineY - r * (1 - 0.3 * press);
        sx = 1 + 0.3 * press;
        sy = 1 - 0.3 * press;
      } else {
        const q = (p - C) / (1 - C);
        by = lineY - r - h * 0.42 * 4 * q * (1 - q);
        const v = Math.abs(1 - 2 * q); // speed near contact -> stretch
        sx = 1 - 0.1 * v * v;
        sy = 1 + 0.12 * v * v;
      }
      const air = clamp((lineY - r - by) / (h * 0.42));
      shadow(ctx, cx, lineY + r * 0.15, r * (1.5 - 0.6 * air), r * (0.4 - 0.15 * air), 0.5 - 0.3 * air);
      const g = ctx.createRadialGradient(cx, by, 0, cx, by, r * 2.6);
      g.addColorStop(0, alpha(accent, 0.45 + 0.3 * press));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, by, r * 2.6, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.translate(cx, by + r * (1 - sy));
      ctx.scale(sx, sy);
      sphere(ctx, 0, 0, r, mix(color, accent, 0.3 + 0.5 * press));
      ctx.restore();
    },
  },
  'BounceWave',
);

export const bounceWaveMeta: LoaderMeta = {
  id: 'bounce-wave',
  name: 'Bounce Wave',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A dot drops onto a taut line and springs back up, sending a pulse to each end.',
  tags: ['bounce', 'wave', 'line', 'pulse', 'physics'],
  component: BounceWave,
};
