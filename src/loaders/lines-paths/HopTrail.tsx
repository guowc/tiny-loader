import { createCanvasLoader, alpha, mix, clamp, fract, TAU, type LoaderMeta } from '../../lib';

const HOP = 0.6; // seconds per hop
const SEQ = [0, 1, 2, 1]; // ping-pong across three posts

/** A dot hops between three posts in ballistic arcs, each arc lingering as a fading trail. */
export const HopTrail = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const gap = w * 0.3;
      const postX = (i: number) => w / 2 + (i - 1) * gap;
      const top = h * 0.66, postH = h * 0.14;
      const apex = h * 0.36;
      const hop = Math.floor(t / HOP);
      const f = fract(t / HOP);
      const from = (k: number) => SEQ[((k % 4) + 4) % 4];
      const to = (k: number) => SEQ[(((k + 1) % 4) + 4) % 4];
      const lw = Math.max(1.2, w * 0.028);
      const arcPt = (k: number, u: number): [number, number] => {
        const x = postX(from(k)) + (postX(to(k)) - postX(from(k))) * u;
        return [x, top - w * 0.06 - apex * 4 * u * (1 - u)];
      };
      const strokeArc = (k: number, u0: number, u1: number, a: number, width: number, c: string) => {
        if (u1 - u0 < 0.005 || a < 0.01) return;
        ctx.strokeStyle = alpha(c, a);
        ctx.lineWidth = width;
        ctx.beginPath();
        const n = 24;
        for (let i = 0; i <= n; i++) {
          const [x, y] = arcPt(k, u0 + ((u1 - u0) * i) / n);
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // trails: the previous two arcs fade out, the current one draws behind the dot
      for (const back of [2, 1]) {
        const age = back - 1 + f; // hops since that arc finished
        const a = Math.pow(clamp(1 - age / 2), 1.6);
        strokeArc(hop - back, 0, 1, 0.45 * a, lw, color);
      }
      strokeArc(hop, 0, f, 0.18, lw * 2.6, accent);
      strokeArc(hop, 0, f, 0.55, lw, accent);
      // posts squash when landed on / pushed off
      for (let i = 0; i < 3; i++) {
        let sq = 0;
        if (to(hop - 1) === i) sq = Math.exp(-9 * f * HOP) * Math.cos(18 * f * HOP) * (1 - f) ; // just landed
        const press = sq * 0.22;
        const x = postX(i), yTop = top + postH * press;
        const hit = to(hop - 1) === i ? Math.exp(-5 * f * HOP) : 0;
        ctx.strokeStyle = mix(color, accent, hit);
        ctx.lineWidth = Math.max(1.6, w * 0.05);
        ctx.beginPath();
        ctx.moveTo(x, yTop + w * 0.035);
        ctx.lineTo(x, top + postH);
        ctx.stroke();
      }
      // the hopping dot with squash & stretch
      const [bx, by] = arcPt(hop, f);
      const vy = Math.abs(1 - 2 * f); // vertical speed proxy
      const land = Math.exp(-14 * f * HOP);
      const sx = 1 + 0.25 * land - 0.1 * vy * (1 - land);
      const sy = 1 - 0.25 * land + 0.12 * vy * (1 - land);
      const r = w * 0.055;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, w * 0.16);
      g.addColorStop(0, alpha(accent, 0.55));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, w * 0.16, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(accent, '#ffffff', 0.35);
      ctx.beginPath();
      ctx.ellipse(bx, by - r * (sy - 1), r * sx, r * sy, 0, 0, TAU);
      ctx.fill();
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
  description: 'A dot hops between three posts, each ballistic arc lingering as a fading trail.',
  tags: ['hop', 'arc', 'bounce', 'trail', 'posts'],
  component: HopTrail,
};
