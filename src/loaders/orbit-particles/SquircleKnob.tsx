import { createCanvasLoader, alpha, mix, type LoaderMeta } from '../../lib';
import { glow, shadow, sphere, trail } from './_utils';

const P = 2.4;
const A = 0.62; // corner braking

/** A glossy knob glides round a recessed rounded-square track, braking into each corner and surging down the sides. */
export const SquircleKnob = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, L = w * 0.3, rc = w * 0.13;
      const s = L - rc; // half straight
      const straight = 2 * s, arcL = (Math.PI * rc) / 2;
      const seg = straight + arcL, per = seg * 4;
      // perimeter position from a top-left corner centre, clockwise
      const at = (u: number): [number, number] => {
        let d = (((u % 1) + 1) % 1) * per;
        const side = Math.floor(d / seg);
        d -= side * seg;
        let x: number, y: number;
        // local frame: start halfway round the corner arc, then straight, then half arc
        const half = arcL / 2;
        if (d < half) {
          const a = Math.PI * 1.25 + (d / rc);
          x = -s + Math.cos(a) * rc; y = -s + Math.sin(a) * rc;
        } else if (d < half + straight) {
          x = -s + (d - half); y = -L;
        } else {
          const a = Math.PI * 1.5 + (d - half - straight) / rc;
          x = s + Math.cos(a) * rc; y = -s + Math.sin(a) * rc;
        }
        // rotate by side*90°
        for (let i = 0; i < side; i++) [x, y] = [-y, x];
        return [cx + x, cy + y];
      };
      // corners sit at u = k/4: brake there, surge on the straights
      const uAt = (tt: number) => {
        const x = tt / P;
        return x - (A * Math.sin(8 * Math.PI * x)) / (8 * Math.PI);
      };
      const pos = (tt: number) => at(uAt(tt));
      const speed = (1 - A * Math.cos((8 * Math.PI * t) / P)) / (1 + A);

      // recessed track: thick soft band + inner groove shade + lit lower lip
      ctx.lineJoin = 'round';
      ctx.strokeStyle = alpha(color, 0.12);
      ctx.lineWidth = w * 0.1;
      ctx.beginPath();
      ctx.roundRect(cx - L, cy - L, L * 2, L * 2, rc);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = w * 0.045;
      ctx.beginPath();
      ctx.roundRect(cx - L, cy - L - w * 0.006, L * 2, L * 2, rc);
      ctx.stroke();
      const lip = ctx.createLinearGradient(0, cy - L, 0, cy + L);
      lip.addColorStop(0, alpha(color, 0.04));
      lip.addColorStop(1, alpha(color, 0.14));
      ctx.strokeStyle = lip;
      ctx.lineWidth = w * 0.012;
      ctx.beginPath();
      ctx.roundRect(cx - L - w * 0.044, cy - L - w * 0.044, L * 2 + w * 0.088, L * 2 + w * 0.088, rc + w * 0.044);
      ctx.stroke();

      trail(ctx, pos, t, 0.34, w * 0.055, accent, color, 30, 0.55 + 0.35 * speed);
      const [x, y] = pos(t);
      const r = w * 0.08;
      glow(ctx, x, y, w * (0.15 + 0.05 * speed), accent, 0.35 + 0.35 * speed);
      shadow(ctx, x + r * 0.25, y + r * 0.55, r * 1.2, r * 0.75, 0.4);
      sphere(ctx, x, y, r, mix(accent, color, 0.15));
    },
  },
  'SquircleKnob',
);

export const squircleKnobMeta: LoaderMeta = {
  id: 'orbit-squircle-knob',
  name: 'Squircle Knob',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy knob glides round a recessed rounded-square track, braking into corners and surging down the sides.',
  tags: ['knob', 'track', 'squircle', 'glossy', 'spinner'],
  component: SquircleKnob,
};
