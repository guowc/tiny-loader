import { mix, createCanvasLoader, alpha, clamp, easeInOutCubic, easeInOutSine, type LoaderMeta } from '../../lib';
import { win } from './_utils';
import { INK, blob } from './_paint';

const CYCLE = 3.5;
const LINE_T = 0.5; // per written line (write + travel)
const NL = 4;
const WRITE = NL * LINE_T; // 2.0
const TURN_A = WRITE + 0.15;
const TURN_D = 1.1;
const H = 1.3; // page height (along spine), width = 1
const ROWS = [0.38, 0.13, -0.12, -0.37];
const LENS = [0.64, 0.56, 0.64, 0.38];
const U0 = 0.16;
const K = 12; // segments across a curled page
const TILT = 0.95;
const FOV = 4.2;

type P2 = [number, number];

/** An open book writes a page line by line, then the page lifts and turns over in perspective. */
export const SigTurningPage = createCanvasLoader({ draw: (f) => {
  const { ctx, t, w, color, accent } = f;
  const c = t % CYCLE;
  const R = w * 0.38;
  const cx = w * 0.5;
  const cy = w * 0.6;
  const ct = Math.cos(TILT), st = Math.sin(TILT);
  const proj = (x: number, y: number, z: number): P2 => {
    const d = y * st - z * ct;
    const s = FOV / (FOV + d);
    return [cx + R * x * s, cy + R * (-y * ct - z * st) * s];
  };
  const lw = w * 0.022;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // turning page shape: angle phi, the free edge lags behind (paper bends)
  const turn = easeInOutCubic(win(c, TURN_A, TURN_D));
  const turning = c >= TURN_A && turn < 1;
  const phi = Math.PI * turn;
  const bend = 0.75 * Math.sin(phi);
  const xs: number[] = [0], zs: number[] = [0];
  for (let j = 1; j <= K; j++) {
    const u = (j - 0.5) / K;
    const a = phi - bend * u;
    xs.push(xs[j - 1] + Math.cos(a) / K);
    zs.push(zs[j - 1] + Math.sin(a) / K);
  }
  // point on the curled page at u (0..1), v (along spine)
  const onTurn = (u: number, v: number): P2 => {
    const k = clamp(u * K, 0, K - 1e-6);
    const j = Math.floor(k), fr = k - j;
    return proj(xs[j] + (xs[j + 1] - xs[j]) * fr, v, zs[j] + (zs[j + 1] - zs[j]) * fr);
  };

  // soft accent glow under the book
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
  const lift = Math.sin(phi);
  g.addColorStop(0, alpha(accent, 0.16 + 0.16 * lift));
  g.addColorStop(1, alpha(accent, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, w);

  const quad = (pts: P2[]) => {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
  };
  // paper: lit outer edge, shaded gutter toward the spine, crisp thin edge
  const paperFill = (from: P2, to: P2, dark: number) => {
    const g = ctx.createLinearGradient(from[0], from[1], to[0], to[1]);
    g.addColorStop(0, mix(color, INK, 0.42 + dark));
    g.addColorStop(0.22, mix(color, INK, 0.12 + dark));
    g.addColorStop(1, mix(color, '#ffffff', 0.25 - dark * 0.5));
    return g;
  };
  const flatPage = (side: number) => {
    const a = proj(0, H / 2, 0), b = proj(side, H / 2, 0), cc = proj(side, -H / 2, 0), d = proj(0, -H / 2, 0);
    quad([a, b, cc, d]);
    ctx.fillStyle = paperFill(proj(0, 0, 0), proj(side, 0, 0), side < 0 ? 0.06 : 0);
    ctx.fill();
    ctx.strokeStyle = alpha(mix(color, '#ffffff', 0.5), 0.55);
    ctx.lineWidth = lw * 0.45;
    ctx.stroke();
  };
  // soft contact shadow under the book
  const base = proj(0, -H * 0.05, -0.12);
  blob(ctx, base[0], base[1] + R * 0.1, R * 1.3, R * 0.42, '#000000', 0.55);
  // hardcover: an accent slab just larger than the pages
  const CV = 1.07, CH = H / 2 + 0.07, CZ = -0.11;
  quad([proj(-CV, CH, CZ), proj(CV, CH, CZ), proj(CV, -CH, CZ), proj(-CV, -CH, CZ)]);
  {
    const p0 = proj(-CV, CH, CZ), p1 = proj(CV, -CH, CZ);
    const g = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
    g.addColorStop(0, mix(accent, '#ffffff', 0.25));
    g.addColorStop(0.5, accent);
    g.addColorStop(1, mix(accent, INK, 0.45));
    ctx.fillStyle = g;
    ctx.fill();
  }
  // cover thickness along the near edge
  quad([proj(-CV, -CH, CZ), proj(CV, -CH, CZ), proj(CV, -CH, CZ - 0.05), proj(-CV, -CH, CZ - 0.05)]);
  ctx.fillStyle = mix(accent, INK, 0.55);
  ctx.fill();
  // page block thickness (stacked paper edge) on the near side
  quad([proj(-1, -H / 2, 0), proj(1, -H / 2, 0), proj(1, -H / 2, CZ), proj(-1, -H / 2, CZ)]);
  {
    const p0 = proj(0, -H / 2, 0), p1 = proj(0, -H / 2, CZ);
    const g = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
    g.addColorStop(0, mix(color, INK, 0.15));
    g.addColorStop(1, mix(color, INK, 0.5));
    ctx.fillStyle = g;
    ctx.fill();
  }
  flatPage(-1);
  flatPage(1);

  const textW = w * 0.034;
  // left page: previously written text (mirrored layout, quieter)
  ctx.strokeStyle = alpha(mix(color, INK, 0.62), 0.6);
  ctx.lineWidth = textW;
  for (let i = 0; i < NL; i++) {
    const a = proj(-(1 - U0 - LENS[i]), ROWS[i], 0), b = proj(-(1 - U0), ROWS[i], 0);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }

  // right page writing progress
  const wp = c < WRITE ? c / LINE_T : NL;
  const written = (i: number) => (c >= TURN_A ? 1 : clamp((wp - i) / 0.8));
  const lineDone = (i: number) => easeInOutSine(written(i));

  const drawFrontText = (on: (u: number, v: number) => P2, a: number) => {
    ctx.strokeStyle = alpha(mix(accent, INK, 0.25), a);
    ctx.lineWidth = textW;
    for (let i = 0; i < NL; i++) {
      const q = lineDone(i);
      if (q <= 0.001) continue;
      const u1 = U0 + LENS[i] * q;
      ctx.beginPath();
      const n = 6;
      for (let s = 0; s <= n; s++) {
        const p = on(U0 + ((u1 - U0) * s) / n, ROWS[i]);
        if (s) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
      }
      ctx.stroke();
    }
  };

  if (!turning && c < TURN_A) {
    drawFrontText((u, v) => proj(u, v, 0), 0.9);
  }

  // pen tip: rides the writing head, hops between lines
  if (c < WRITE + 0.15) {
    const li = Math.min(NL - 1, Math.floor(wp));
    const lf = wp - li;
    let pu: number, pv: number, pz = 0;
    if (lf < 0.8 || li === NL - 1) {
      pu = U0 + LENS[li] * easeInOutSine(clamp(lf / 0.8));
      pv = ROWS[li];
    } else {
      const h = easeInOutCubic((lf - 0.8) / 0.2);
      pu = U0 + LENS[li] * (1 - h);
      pv = ROWS[li] + (ROWS[li + 1] - ROWS[li]) * h;
      pz = Math.sin(Math.PI * h) * 0.12;
    }
    const fade = clamp(c / 0.15) * clamp((WRITE + 0.15 - c) / 0.25);
    const [px, py] = proj(pu, pv, pz);
    const pg = ctx.createRadialGradient(px, py, 0, px, py, w * 0.09);
    pg.addColorStop(0, alpha(accent, 0.75 * fade));
    pg.addColorStop(1, alpha(accent, 0));
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(px, py, w * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = alpha(accent, fade);
    ctx.beginPath(); ctx.arc(px, py, w * 0.028, 0, Math.PI * 2); ctx.fill();
  }

  if (turning) {
    // outline of the curled page
    const top: P2[] = [], bot: P2[] = [];
    for (let j = 0; j <= K; j++) {
      top.push(proj(xs[j], H / 2, zs[j]));
      bot.push(proj(xs[j], -H / 2, zs[j]));
    }
    let area = 0;
    const poly = [...top, ...bot.slice().reverse()];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      area += a[0] * b[1] - b[0] * a[1];
    }
    const front = area < 0;
    ctx.beginPath();
    poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    // the page is opaque: knock out what lies beneath it
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // curled paper: shaded at the bend, catching light as it stands up
    ctx.fillStyle = paperFill(top[0], top[K], front ? 0.08 * lift : 0.1 + 0.08 * lift);
    ctx.fill();
    ctx.fillStyle = alpha(accent, 0.1 * lift);
    ctx.fill();
    ctx.strokeStyle = alpha(mix(color, '#ffffff', 0.5), 0.6);
    ctx.lineWidth = lw * 0.45;
    ctx.stroke();
    // accent on the moving free edge, with a glow
    const e1 = top[K], e2 = bot[K];
    ctx.strokeStyle = alpha(accent, 0.35 * lift);
    ctx.lineWidth = lw * 4;
    ctx.beginPath(); ctx.moveTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.stroke();
    ctx.strokeStyle = alpha(accent, 0.6 + 0.4 * lift);
    ctx.lineWidth = lw * 1.3;
    ctx.beginPath(); ctx.moveTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.stroke();
    if (front) drawFrontText(onTurn, 0.9 - 0.3 * turn);
    else {
      ctx.strokeStyle = alpha(mix(color, INK, 0.62), 0.6);
      ctx.lineWidth = textW;
      for (let i = 0; i < NL; i++) {
        const a = onTurn(1 - U0 - LENS[i], ROWS[i]), b = onTurn(1 - U0, ROWS[i]);
        const m = onTurn(1 - U0 - LENS[i] / 2, ROWS[i]);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(m[0], m[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    }
  }

  // spine
  const s1 = proj(0, H / 2, 0), s2 = proj(0, -H / 2, 0);
  ctx.strokeStyle = alpha(mix(color, INK, 0.55), 0.8);
  ctx.lineWidth = lw * 0.8;
  ctx.beginPath(); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.stroke();
} }, 'SigTurningPage');

export const sigTurningPageMeta: LoaderMeta = {
  id: 'sig-turning-page',
  name: 'Turning Page',
  category: 'signature',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'An open book writes a page line by line, then the page lifts and turns over in perspective.',
  tags: ['book', 'page', 'writing', '3d', 'turn'],
  component: SigTurningPage,
};
