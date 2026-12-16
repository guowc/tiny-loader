import { createCanvasLoader, alpha, mix, fract, smoothstep, type LoaderMeta } from '../../lib';
import { glow } from './_utils';
import { contact } from './_material';

const A = 31, B = 15.5, D = 4.5;
const YS = [71, 50, 29];
const P = 2.1;

/** Three isometric layer plates; a pass of light lifts each one in turn with a springy settle. */
export const StackLift = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const k = w / 100;
      const cx = 50 * k;
      ctx.lineJoin = 'round';
      YS.forEach((y0, i) => {
        const p = fract(t / P - i * 0.15);
        let lift = 0;
        if (p < 0.4) lift = 7 * Math.sin(Math.PI * (p / 0.4));
        else if (p < 0.62) lift = -1.6 * Math.sin(Math.PI * ((p - 0.4) / 0.22));
        const act = Math.sin(Math.PI * smoothstep(0, 0.5, p));
        const cy = (y0 - lift) * k;
        const a = A * k, b = B * k, d = D * k;
        // shadow cast below (onto the plate underneath / the floor); softer and wider as the plate lifts
        const restY = y0 * k;
        contact(ctx, cx, restY + b * 0.55 + d + 2 * k, a * (0.92 + 0.012 * lift), b * (0.75 + 0.02 * lift), (i === 0 ? 0.5 : 0.42) - 0.025 * lift);
        if (act > 0.01) glow(ctx, cx, cy, a * 1.15, accent, 0.35 * act);
        // side faces
        ctx.beginPath();
        ctx.moveTo(cx - a, cy);
        ctx.lineTo(cx, cy + b);
        ctx.lineTo(cx + a, cy);
        ctx.lineTo(cx + a, cy + d);
        ctx.lineTo(cx, cy + b + d);
        ctx.lineTo(cx - a, cy + d);
        ctx.closePath();
        ctx.fillStyle = mix(mix(accent, '#000000', 0.55), accent, 0.5 * act, 0.97);
        ctx.fill();
        // top face
        ctx.beginPath();
        ctx.moveTo(cx, cy - b);
        ctx.lineTo(cx + a, cy);
        ctx.lineTo(cx, cy + b);
        ctx.lineTo(cx - a, cy);
        ctx.closePath();
        const g = ctx.createLinearGradient(cx - a, cy - b, cx + a, cy + b);
        g.addColorStop(0, mix(mix(accent, '#000000', 0.35), accent, act, 0.97));
        g.addColorStop(1, mix(mix(accent, '#000000', 0.6), mix(accent, color, 0.3), act, 0.97));
        ctx.fillStyle = g;
        ctx.fill();
        // specular sheen on the far corner of the top face
        ctx.save();
        ctx.clip();
        const sg = ctx.createRadialGradient(cx - a * 0.2, cy - b * 0.55, 0, cx - a * 0.2, cy - b * 0.55, a * 0.75);
        sg.addColorStop(0, `rgba(255,255,255,${(0.32 + 0.2 * act).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(cx - a, cy - b, 2 * a, 2 * b);
        ctx.restore();
        // rim: lit back edges bright, front edges darker
        ctx.lineWidth = w * 0.02;
        ctx.strokeStyle = mix(color, mix(accent, '#ffffff', 0.45), act, 0.55 + 0.45 * act);
        ctx.beginPath();
        ctx.moveTo(cx - a, cy);
        ctx.lineTo(cx, cy - b);
        ctx.lineTo(cx + a, cy);
        ctx.stroke();
        ctx.lineWidth = w * 0.014;
        ctx.strokeStyle = mix(mix(accent, '#ffffff', 0.25), '#ffffff', act * 0.3, 0.35 + 0.3 * act);
        ctx.beginPath();
        ctx.moveTo(cx - a, cy);
        ctx.lineTo(cx, cy + b);
        ctx.lineTo(cx + a, cy);
        ctx.stroke();
        ctx.strokeStyle = alpha(color, 0.18 + 0.2 * act);
        ctx.lineWidth = w * 0.012;
        ctx.beginPath();
        ctx.moveTo(cx - a, cy + d);
        ctx.lineTo(cx, cy + b + d);
        ctx.lineTo(cx + a, cy + d);
        ctx.stroke();
      });
    },
  },
  'StackLift',
);

export const stackLiftMeta: LoaderMeta = {
  id: 'stack-lift',
  name: 'Stack Lift',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three isometric layer plates lift in turn as light passes up the stack.',
  tags: ['layers', 'transformer', 'stack', 'isometric'],
  component: StackLift,
};
