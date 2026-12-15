import { createCanvasLoader, alpha, mix, clamp, fract, easeInOutCubic, easeInOutSine, TAU, type LoaderMeta } from '../../lib';

const P = 2.6;

/** A slack cable between two nodes snaps taut, a pulse zips across, then it relaxes and the pulse returns. */
export const NodeLink = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cyc = Math.floor(t / P);
      const p = fract(t / P);
      const dir = cyc % 2 === 0 ? 1 : -1;
      const ax = w * 0.16, bx = w * 0.84, y = h * 0.38;
      const S = h * 0.3;
      // sag: slack -> spring snap taut (with overshoot) -> eased relax back to slack
      const ts = p * P - 0.18 * P;
      let sag: number;
      if (ts < 0) sag = S * (1 - 0.06 * Math.sin((p / 0.18) * Math.PI));
      else sag = S * Math.exp(-7 * ts) * Math.cos(15 * ts);
      sag = sag * (1 - smoothIn(p)) + S * smoothIn(p);
      const qx = w / 2, qy = y + sag * 2; // quadratic control => mid sag = sag
      const at = (u: number): [number, number] => {
        const m = 1 - u;
        return [m * m * ax + 2 * m * u * qx + u * u * bx, m * m * y + 2 * m * u * qy + u * u * y];
      };
      const taut = clamp(1 - Math.abs(sag) / S);
      ctx.lineCap = 'round';
      // cable glow + crisp cable
      ctx.beginPath();
      ctx.moveTo(ax, y);
      ctx.quadraticCurveTo(qx, qy, bx, y);
      ctx.strokeStyle = alpha(accent, 0.1 + 0.18 * taut);
      ctx.lineWidth = w * 0.075;
      ctx.stroke();
      ctx.strokeStyle = mix(color, accent, 0.4 * taut);
      ctx.lineWidth = Math.max(1.3, w * 0.03);
      ctx.stroke();
      // pulse zips along once taut
      const zp = clamp((p - 0.3) / 0.28);
      const arrive = p * P - 0.58 * P; // seconds since arrival
      if (zp > 0 && zp < 1) {
        const e = easeInOutCubic(zp);
        const tr = 0.22;
        for (let i = 0; i < 10; i++) {
          const k = i / 9;
          const u0 = clamp(e - tr * (1 - k) * Math.sin(Math.PI * zp));
          const uu = dir > 0 ? u0 : 1 - u0;
          const [x, yy] = at(uu);
          ctx.fillStyle = alpha(mix(color, accent, k), 0.15 + 0.85 * k);
          ctx.beginPath();
          ctx.arc(x, yy, w * (0.012 + 0.03 * k), 0, TAU);
          ctx.fill();
        }
        const [hx, hy] = at(dir > 0 ? e : 1 - e);
        glow(ctx, hx, hy, w * 0.13, accent, 0.6);
        ctx.fillStyle = mix(accent, '#ffffff', 0.4);
        ctx.beginPath();
        ctx.arc(hx, hy, w * 0.036, 0, TAU);
        ctx.fill();
      }
      // nodes; the receiving one flashes on arrival
      for (const side of [-1, 1]) {
        const x = side < 0 ? ax : bx;
        const recv = side === dir;
        const flash = recv && arrive > 0 ? Math.exp(-4 * arrive) : 0;
        const pop = recv && arrive > 0 ? 1 + 0.35 * Math.exp(-6 * arrive) * Math.sin(arrive * 22 + 0.01) : 1;
        if (flash > 0.01) glow(ctx, x, y, w * 0.2, accent, 0.7 * flash);
        ctx.strokeStyle = mix(color, accent, flash);
        ctx.lineWidth = Math.max(1.2, w * 0.03);
        ctx.beginPath();
        ctx.arc(x, y, w * 0.075 * pop, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = mix(color, accent, flash);
        ctx.beginPath();
        ctx.arc(x, y, w * 0.032 * pop, 0, TAU);
        ctx.fill();
      }
    },
  },
  'NodeLink',
);

/** 0 until 0.7, then eases to 1 by the end of the cycle (cable relaxing). */
function smoothIn(p: number) {
  return easeInOutSine(clamp((p - 0.7) / 0.3));
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, a: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(c, a));
  g.addColorStop(1, alpha(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

export const nodeLinkMeta: LoaderMeta = {
  id: 'node-link',
  name: 'Node Link',
  category: 'lines-paths',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A slack cable snaps taut between two nodes and a pulse zips across it.',
  tags: ['cable', 'connect', 'pulse', 'spring', 'nodes'],
  component: NodeLink,
};
