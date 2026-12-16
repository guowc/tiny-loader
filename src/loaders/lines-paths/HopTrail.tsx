import { createCanvasLoader, alpha, fract, TAU, type LoaderMeta } from '../../lib';
import { drawBall, drawTube, makeTube, palette, ribbonPath, type Tube } from './_utils';

const HOP = 0.6; // seconds per hop
const SEQ = [0, 1, 2, 1]; // ping-pong across three posts
const TN = 22;

/** A glossy ball hops between three glossy pillars in ballistic arcs, a soft comet glow trailing each arc. */
export const HopTrail = createCanvasLoader<{ posts: Tube[]; trail: Tube }>(
  {
    init: () => ({ posts: [makeTube(2), makeTube(2), makeTube(2)], trail: makeTube(TN) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const gap = w * 0.3;
      const postX = (i: number) => w / 2 + (i - 1) * gap;
      const top = h * 0.64, foot = h * 0.84;
      const apex = h * 0.34;
      const r = w * 0.07;
      const hop = Math.floor(t / HOP);
      const f = fract(t / HOP);
      const from = (k: number) => SEQ[((k % 4) + 4) % 4];
      const to = (k: number) => SEQ[(((k + 1) % 4) + 4) % 4];
      const arcPt = (k: number, u: number): [number, number] => {
        const x = postX(from(k)) + (postX(to(k)) - postX(from(k))) * u;
        return [x, top - r - apex * 4 * u * (1 - u)];
      };
      // floor shadow
      ctx.save();
      ctx.filter = `blur(${(w * 0.022).toFixed(1)}px)`;
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.beginPath();
      ctx.ellipse(w / 2, foot + w * 0.03, w * 0.4, w * 0.024, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      // pillars dip when landed on
      const landed = to(hop - 1);
      for (let i = 0; i < 3; i++) {
        const sq = i === landed ? Math.exp(-9 * f * HOP) * Math.cos(18 * f * HOP) * (1 - f) : 0;
        const tb = s.posts[i];
        tb.xs[0] = tb.xs[1] = postX(i);
        tb.ys[0] = top + w * 0.045 + w * 0.04 * sq;
        tb.ys[1] = foot;
        tb.ws[0] = tb.ws[1] = w * 0.09;
        tb.n = 2;
        const hit = i === landed ? Math.exp(-5 * f * HOP) : 0;
        drawTube(ctx, tb, w, h, pal, { glow: 0.6 * hit, spec: 0.5 });
      }
      // comet trail: soft accent ribbon tapering behind the ball (glow only, no hard edge)
      const tr = s.trail;
      const len = 0.42;
      for (let i = 0; i < TN; i++) {
        const q = i / (TN - 1);
        let uu = f - len * (1 - q), k = hop;
        if (uu < 0) { uu += 1; k -= 1; }
        const [x, y] = arcPt(k, uu);
        tr.xs[i] = x;
        tr.ys[i] = y;
        tr.ws[i] = r * 1.6 * Math.pow(q, 1.3);
      }
      tr.n = TN;
      ctx.save();
      ctx.filter = `blur(${(w * 0.025).toFixed(1)}px)`;
      const tg = ctx.createLinearGradient(tr.xs[0], tr.ys[0], tr.xs[TN - 1], tr.ys[TN - 1]);
      tg.addColorStop(0, alpha(accent, 0));
      tg.addColorStop(1, alpha(accent, 0.7));
      ctx.fillStyle = tg;
      ctx.beginPath();
      ribbonPath(ctx, tr, 0, TN - 1, 1);
      ctx.fill();
      ctx.restore();
      // the ball with squash & stretch
      const [bx, by] = arcPt(hop, f);
      const vy = Math.abs(1 - 2 * f);
      const land = Math.exp(-14 * f * HOP);
      const sx = 1 + 0.22 * land - 0.08 * vy * (1 - land);
      const sy = 1 - 0.22 * land + 0.1 * vy * (1 - land);
      drawBall(ctx, bx, by + r * (1 - sy), r, pal, { glow: 0.55, sx, sy });
    },
  },
  'HopTrail',
);

export const hopTrailMeta: LoaderMeta = {
  id: 'hop-trail',
  name: 'Hop Trail',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glossy ball hops between three glossy pillars, a soft comet glow trailing each arc.',
  tags: ['hop', 'bounce', 'arc', 'pillars', 'trail'],
  component: HopTrail,
};
