import { createCanvasLoader, clamp, fract, easeInOutCubic, type LoaderMeta } from '../../lib';
import { catmull, drawBall, drawTube, makeTube, palette, type Tube } from './_utils';

const N = 30;
const P = 2.6;
const PULL = 0.34, REL = 0.4, LAND = 0.84;

/** A rubber band between two posts is drawn back, snaps and flings a glossy ball up, then catches it with a sag. */
export const RubberSlingshot = createCanvasLoader<{ band: Tube; postL: Tube; postR: Tube; stem: Tube }>(
  {
    init: () => ({ band: makeTube(N), postL: makeTube(12), postR: makeTube(12), stem: makeTube(2) }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const pal = palette(color, accent);
      const u = fract(t / P);
      const cx = w / 2;
      const rest = h * 0.56;
      const xL = cx - w * 0.3, xR = cx + w * 0.3;
      const r = w * 0.075;
      // band centre (depth) and ball height
      let by: number, ballY: number, stretch = 0;
      if (u < PULL) {
        const a = easeInOutCubic(u / PULL);
        by = rest + w * 0.22 * a;
        ballY = by - r;
        stretch = a;
      } else if (u < REL) {
        // release: snap back fast past rest
        const a = (u - PULL) / (REL - PULL);
        by = rest + w * 0.22 * (1 - a) * (1 - a) - w * 0.06 * Math.sin(Math.PI * a) * a;
        ballY = by - r;
        stretch = (1 - a) * (1 - a);
      } else {
        // band rings out; ball flies a ballistic arc and lands at LAND
        const tt = (u - REL) * P;
        by = rest - w * 0.07 * Math.exp(-tt * 6) * Math.cos(tt * 26);
        if (u < LAND) {
          const f = (u - REL) / (LAND - REL);
          ballY = rest - r - w * 0.06 - w * 0.4 * 4 * f * (1 - f) + w * 0.06 * f;
        } else {
          const f = (u - LAND) / (1 - LAND);
          const sag = w * 0.05 * Math.exp(-f * 5) * Math.sin(f * Math.PI * 2.4);
          by = rest + sag;
          ballY = by - r;
        }
      }
      // Y-fork: each arm curves from the handle up to its tip
      const top = rest, foot = h * 0.92, fork = h * 0.8;
      const pw = w * 0.065;
      for (const [tb, x] of [[s.postL, xL], [s.postR, xR]] as const) {
        for (let i = 0; i < 12; i++) {
          const v = i / 11;
          // handle → fork joint → arm tip (quadratic through a shoulder)
          const [qx, qy] = catmull([[cx, fork + w * 0.03], [cx + (x - cx) * 0.55, fork - (fork - top) * 0.4], [x, top]], v);
          tb.xs[i] = qx;
          tb.ys[i] = qy;
          tb.ws[i] = pw * (1 - 0.2 * v);
        }
        tb.n = 12;
      }
      // ground shadow
      ctx.save();
      ctx.filter = `blur(${(w * 0.025).toFixed(1)}px)`;
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      ctx.ellipse(cx, foot + w * 0.035, w * 0.16, w * 0.022, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const st = s.stem;
      st.xs[0] = st.xs[1] = cx;
      st.ys[0] = fork;
      st.ys[1] = foot;
      st.ws[0] = st.ws[1] = pw * 1.25;
      st.n = 2;
      drawTube(ctx, s.postL, w, h, pal, { spec: 0.45 });
      drawTube(ctx, s.postR, w, h, pal, { spec: 0.45 });
      drawTube(ctx, st, w, h, pal, { spec: 0.5 });
      // ball behind the band so the band cradles it
      const ballAir = clamp((rest - r - ballY) / (w * 0.08));
      drawBall(ctx, cx, ballY, r, pal, { glow: 0.35 + 0.5 * Math.max(stretch, ballAir) });
      // band: quadratic through (cx, by)
      const tb = s.band;
      const cyc = 2 * by - rest;
      for (let i = 0; i < N; i++) {
        const v = i / (N - 1);
        tb.xs[i] = (1 - v) * (1 - v) * xL + 2 * v * (1 - v) * cx + v * v * xR;
        tb.ys[i] = (1 - v) * (1 - v) * rest + 2 * v * (1 - v) * cyc + v * v * rest;
        tb.ws[i] = w * (0.05 - 0.018 * stretch);
      }
      tb.n = N;
      drawTube(ctx, tb, w, h, pal, { glow: 0.2 + 0.6 * stretch, spec: 0.6 });
      // post knobs
      drawBall(ctx, xL, top, w * 0.045, pal, {});
      drawBall(ctx, xR, top, w * 0.045, pal, {});
    },
  },
  'RubberSlingshot',
);

export const rubberSlingshotMeta: LoaderMeta = {
  id: 'rubber-slingshot',
  name: 'Rubber Slingshot',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A rubber band is drawn back, snaps and flings a glossy ball up, then catches it with a sag.',
  tags: ['rubber band', 'slingshot', 'stretch', 'snap', 'elastic'],
  component: RubberSlingshot,
};
