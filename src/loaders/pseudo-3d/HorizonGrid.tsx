import { createCanvasLoader, alpha, smoothstep, fract, easeOutCubic, type LoaderMeta } from '../../lib';

const ROWS = 10;
const COLS = 6;

/** A perspective grid floor gliding toward the viewer beneath a horizon that pulses with light. */
export const HorizonGrid = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const cx = w / 2;
      const hz = w * 0.42; // horizon line
      const camH = w * 0.3; // screen distance from horizon to the nearest row
      const lw = Math.max(0.6, w / 140);
      // sky glow above horizon, breathing
      const pulse = fract(t / 2.4);
      const breath = 0.5 + 0.5 * Math.cos(pulse * Math.PI * 2);
      const dome = ctx.createRadialGradient(cx, hz, 0, cx, hz, w * 0.42);
      dome.addColorStop(0, alpha(accent, 0.28 + 0.18 * breath));
      dome.addColorStop(0.45, alpha(accent, 0.08 + 0.05 * breath));
      dome.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = dome;
      ctx.fillRect(0, 0, w, w);
      // horizontal rows: depth z in (1, ROWS], moving toward viewer
      const scroll = fract(t * 0.55);
      ctx.lineWidth = lw;
      for (let i = 0; i < ROWS; i++) {
        const z = 0.5 + (i + 1 - scroll) * 0.9; // nearest row leaves below the frame before it wraps
        const y = hz + camH / z;
        if (y > w) continue;
        const a0 = smoothstep(ROWS * 0.9 + 0.5, 1.2, z);
        const a = a0 * a0 * 0.85;
        ctx.strokeStyle = alpha(color, a);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // vertical lines converging to the vanishing point
      const vg = ctx.createLinearGradient(0, hz, 0, w);
      vg.addColorStop(0, alpha(color, 0.05));
      vg.addColorStop(0.5, alpha(color, 0.45));
      vg.addColorStop(1, alpha(color, 0.75));
      ctx.strokeStyle = vg;
      ctx.beginPath();
      for (let k = -COLS; k <= COLS; k++) {
        const xb = cx + k * w * 0.16 * 1.0;
        ctx.moveTo(cx + (xb - cx) * 0.02, hz);
        // extend past the bottom edge
        ctx.lineTo(cx + (xb - cx) * 3, hz + camH * 3);
      }
      ctx.stroke();
      // horizon pulse: a bright seam that expands outward from centre
      const e = easeOutCubic(pulse);
      const half = w * (0.06 + 0.5 * e);
      const hg = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
      const ha = 1.1 * (1 - e) * (1 - e);
      // resting horizon seam
      const rg = ctx.createLinearGradient(cx - w * 0.5, 0, cx + w * 0.5, 0);
      rg.addColorStop(0, alpha(color, 0));
      rg.addColorStop(0.5, alpha(color, 0.35));
      rg.addColorStop(1, alpha(color, 0));
      ctx.strokeStyle = rg;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(0, hz);
      ctx.lineTo(w, hz);
      ctx.stroke();
      hg.addColorStop(0, alpha(accent, 0));
      hg.addColorStop(0.5, alpha(color, ha));
      hg.addColorStop(1, alpha(accent, 0));
      ctx.strokeStyle = hg;
      ctx.lineWidth = lw * 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - half, hz);
      ctx.lineTo(cx + half, hz);
      ctx.stroke();
      // contained circular vignette
      ctx.globalCompositeOperation = 'destination-in';
      const m = ctx.createRadialGradient(cx, w * 0.5, w * 0.3, cx, w * 0.5, w * 0.5);
      m.addColorStop(0, 'rgba(0,0,0,1)');
      m.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = m;
      ctx.fillRect(0, 0, w, w);
      ctx.globalCompositeOperation = 'source-over';
    },
  },
  'HorizonGrid',
);

export const horizonGridMeta: LoaderMeta = {
  id: 'horizon-grid',
  name: 'Horizon Grid',
  category: 'pseudo-3d',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A perspective grid floor glides toward you under a softly pulsing horizon.',
  tags: ['grid', 'horizon', 'perspective', 'synthwave'],
  component: HorizonGrid,
};
