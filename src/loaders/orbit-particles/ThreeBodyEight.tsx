import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { disc, glow, trail } from './_utils';

const P = 2.7;

/** The famous three-body figure-eight: three equal stars chase each other round one ∞, racing through the crossing. */
export const ThreeBodyEight = createCanvasLoader<undefined>(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2, A = w * 0.39, B = w * 0.3;
      const at = (s: number): [number, number] => [cx + A * Math.sin(s), cy + B * Math.sin(s) * Math.cos(s)];
      ctx.strokeStyle = alpha(color, 0.09);
      ctx.lineWidth = w * 0.014;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const [x, y] = at((i / 80) * TAU);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();

      const pts: [number, number][] = [];
      for (let i = 0; i < 3; i++) {
        const pos = (tt: number) => at(TAU * (tt / P + i / 3));
        const lead = i === 0;
        trail(ctx, pos, t, 0.36, w * (lead ? 0.05 : 0.04), lead ? accent : mix(color, accent, 0.25), color, 26, lead ? 0.85 : 0.6);
        pts.push(pos(t));
      }
      // when two bodies pass close, a bright flare sparks between them
      for (let i = 0; i < 3; i++)
        for (let j = i + 1; j < 3; j++) {
          const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) / w;
          const k = Math.pow(Math.max(0, 1 - d / 0.32), 2);
          if (k > 0.01) glow(ctx, (pts[i][0] + pts[j][0]) / 2, (pts[i][1] + pts[j][1]) / 2, w * 0.16, accent, 0.5 * k);
        }
      pts.forEach(([x, y], i) => {
        const lead = i === 0;
        glow(ctx, x, y, w * 0.1, accent, lead ? 0.55 : 0.25);
        disc(ctx, x, y, w * (lead ? 0.048 : 0.04), lead ? mix(accent, '#ffffff', 0.35) : mix(color, '#ffffff', 0.4));
      });
    },
  },
  'ThreeBodyEight',
);

export const threeBodyEightMeta: LoaderMeta = {
  id: 'orbit-three-body-eight',
  name: 'Three-Body Eight',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three equal stars chase each other round the figure-eight choreography, racing through the crossing.',
  tags: ['three-body', 'figure-eight', 'choreography', 'stars', 'gravity'],
  component: ThreeBodyEight,
};
