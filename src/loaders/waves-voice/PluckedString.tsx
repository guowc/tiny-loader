import { createCanvasLoader, alpha, mix, clamp, fract, smoothstep, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { shadow, sphere } from './_utils';

const P = 2.8;
const REL = 0.34; // release point in the cycle
const MODES = 14;
const N = 64;
const A = 0.36; // pluck position along the string

const B = Array.from({ length: MODES }, (_, k) => {
  const n = k + 1;
  return (2 * Math.sin(n * Math.PI * A)) / (n * n * Math.PI * Math.PI * A * (1 - A));
});

/** A string is drawn back by a glowing fingertip, released, and rings out in decaying harmonics. */
export const PluckedString = createCanvasLoader<{ ys: Float32Array; amp: Float32Array }>(
  {
    init: () => ({ ys: new Float32Array(N + 1), amp: new Float32Array(MODES) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cyc = Math.floor(t / P);
      const p = fract(t / P);
      const sign = cyc % 2 ? -1 : 1;
      const D = h * 0.26 * sign;
      const x0 = w * 0.12, W = w * 0.76, cy = h / 2;
      let pull = 1, tau = 0;
      if (p < REL) pull = easeInOutCubic(p / REL);
      else tau = (p - REL) * P;
      const win = 1 - smoothstep(0.82, 1, p);
      for (let k = 0; k < MODES; k++) {
        const n = k + 1;
        s.amp[k] = p < REL ? B[k] * pull : B[k] * Math.cos(n * TAU * 1.8 * tau) * Math.exp(-(1.2 + 0.4 * n) * tau) * win;
      }
      let energy = 0;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        let y = 0;
        for (let k = 0; k < MODES; k++) y += s.amp[k] * Math.sin((k + 1) * Math.PI * u);
        s.ys[i] = y;
        energy = Math.max(energy, Math.abs(y));
      }
      const tint = clamp(energy * 1.4);
      const path = () => {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const x = x0 + (i / N) * W, y = cy + s.ys[i] * D;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      path();
      ctx.strokeStyle = alpha(accent, 0.12 + 0.35 * tint);
      ctx.lineWidth = w * 0.075;
      ctx.stroke();
      path();
      ctx.strokeStyle = mix(mix(color, '#000000', 0.15), accent, 0.65 * tint);
      ctx.lineWidth = Math.max(1.4, w * 0.032);
      ctx.stroke();
      // rim light riding the top of the string
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const x = x0 + (i / N) * W, y = cy + s.ys[i] * D - w * 0.008;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = alpha('#ffffff', 0.35);
      ctx.lineWidth = Math.max(0.5, w * 0.009);
      ctx.stroke();

      // glossy pegs
      for (const x of [x0, x0 + W]) {
        shadow(ctx, x + w * 0.01, cy + w * 0.03, w * 0.05, w * 0.03, 0.4);
        sphere(ctx, x, cy, Math.max(1.4, w * 0.042), color);
      }
      // fingertip: grips while pulling, springs away after release
      const away = p < REL ? 0 : clamp(tau / 0.22);
      const fa = (p < REL ? clamp(p / 0.08) : 1 - away) * 1;
      if (fa > 0.01) {
        const fx = x0 + A * W;
        const fy = cy + D * pull + Math.sign(D) * (w * 0.045 + w * 0.12 * easeInOutCubic(away));
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, w * 0.12);
        g.addColorStop(0, alpha(accent, 0.6 * fa));
        g.addColorStop(1, alpha(accent, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx, fy, w * 0.12, 0, TAU);
        ctx.fill();
        sphere(ctx, fx, fy, Math.max(1.4, w * 0.045), accent, { a: fa });
      }
    },
  },
  'PluckedString',
);

export const pluckedStringMeta: LoaderMeta = {
  id: 'plucked-string',
  name: 'Plucked String',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A fingertip draws a string back and releases it to ring out in decaying harmonics.',
  tags: ['string', 'pluck', 'vibration', 'harmonics', 'physics'],
  component: PluckedString,
};
