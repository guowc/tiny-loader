import { createCanvasLoader, alpha, fract, easeInOutCubic, clamp, TAU, type LoaderMeta } from '../../lib';
import { drawTube, makeTube, palette, type Tube } from './_utils';

const P = 3;
const K = 14;

/** A glossy roll trundles across the floor laying down a thick ribbon of tape, then rolls back winding it up. */
export const RibbonUnroll = createCanvasLoader<{ tb: Tube }>(
  {
    init: () => ({ tb: makeTube(K) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const u = fract(t / P);
      const floor = h * 0.7;
      const x0 = w * 0.25;
      const Lt = w * 0.5;
      const T = w * 0.065; // tape thickness
      const r0 = w * 0.14, rc = w * 0.06;
      // unroll → short hold → wind back → short hold
      const f = u < 0.46 ? easeInOutCubic(u / 0.46) : u < 0.52 ? 1 : u < 0.96 ? 1 - easeInOutCubic((u - 0.52) / 0.44) : 0;
      const laid = Lt * f;
      const r = Math.sqrt(rc * rc + (r0 * r0 - rc * rc) * (1 - f * 0.75));
      const rx = x0 + laid + r * 0.15, ry = floor - r;
      // contact shadow under roll and tape
      ctx.save();
      ctx.filter = `blur(${(w * 0.02).toFixed(1)}px)`;
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(rx, floor + w * 0.012, r * 0.85, w * 0.022, 0, 0, TAU);
      ctx.fill();
      if (laid > 1) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x0, floor - w * 0.004, laid, w * 0.02);
      }
      ctx.restore();
      // laid tape
      if (laid > w * 0.01) {
        const tb = s.tb;
        for (let i = 0; i < K; i++) {
          tb.xs[i] = x0 + (laid * i) / (K - 1);
          tb.ys[i] = floor - T / 2;
          tb.ws[i] = T;
        }
        tb.n = K;
        drawTube(ctx, tb, w, h, pal, { glow: 0.3, spec: 0.55 });
      }
      // roll (side view): glossy disc, wound-layer rings, core hole
      const spin = -(laid / ((r + rc) / 2));
      const moving = Math.abs(Math.sin(Math.PI * clamp(u / 0.46))) + Math.abs(Math.sin(Math.PI * clamp((u - 0.52) / 0.44)));
      const gl = ctx.createRadialGradient(rx, ry, r * 0.4, rx, ry, r * 1.9);
      gl.addColorStop(0, alpha(accent, 0.35 + 0.25 * Math.min(1, moving)));
      gl.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(rx, ry, r * 1.9, 0, TAU);
      ctx.fill();
      const g = ctx.createRadialGradient(rx - r * 0.4, ry - r * 0.45, r * 0.1, rx, ry, r * 1.05);
      g.addColorStop(0, pal.light);
      g.addColorStop(0.55, pal.mid);
      g.addColorStop(1, pal.deep);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(rx, ry, r, 0, TAU);
      ctx.fill();
      // wound layers: one soft ring at mid-radius
      ctx.strokeStyle = alpha('#0a0614', 0.22);
      ctx.lineWidth = Math.max(0.7, w * 0.008);
      ctx.beginPath();
      ctx.arc(rx, ry, (r + rc) / 2 + w * 0.01, 0, TAU);
      ctx.stroke();
      // core hole
      const hg = ctx.createRadialGradient(rx + rc * 0.25, ry + rc * 0.25, 0, rx, ry, rc);
      hg.addColorStop(0, '#0d0b14');
      hg.addColorStop(1, alpha('#0d0b14', 0.7));
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(rx, ry, rc * 0.62, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = alpha('#ffffff', 0.5);
      ctx.lineWidth = Math.max(0.6, w * 0.01);
      ctx.beginPath();
      ctx.arc(rx, ry, rc * 0.62, 0.1 * Math.PI, 0.6 * Math.PI);
      ctx.stroke();
      // rotating tab: the free end of the tape on the roll, shows the spin
      const ta = spin - Math.PI / 2;
      ctx.fillStyle = alpha('#ffffff', 0.85);
      ctx.beginPath();
      ctx.arc(rx + Math.cos(ta) * (r - w * 0.022), ry + Math.sin(ta) * (r - w * 0.022), w * 0.014, 0, TAU);
      ctx.fill();
      // rim + fixed specular
      ctx.strokeStyle = alpha('#ffffff', 0.4);
      ctx.lineWidth = Math.max(0.7, w * 0.012);
      ctx.beginPath();
      ctx.arc(rx, ry, r * 0.94, Math.PI * 1.05, Math.PI * 1.6);
      ctx.stroke();
      ctx.fillStyle = alpha('#ffffff', 0.6);
      ctx.beginPath();
      ctx.ellipse(rx - r * 0.42, ry - r * 0.48, r * 0.2, r * 0.12, -0.6, 0, TAU);
      ctx.fill();
    },
  },
  'RibbonUnroll',
);

export const ribbonUnrollMeta: LoaderMeta = {
  id: 'ribbon-unroll',
  name: 'Ribbon Unroll',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy roll trundles across the floor laying a thick ribbon of tape, then winds it back up.',
  tags: ['tape', 'roll', 'unroll', 'ribbon', 'progress'],
  component: RibbonUnroll,
};
