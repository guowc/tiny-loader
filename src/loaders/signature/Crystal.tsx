import { createCanvasLoader, alpha, mix, fract, clamp, easeInOutCubic, project, type LoaderMeta, type Vec3 } from '../../lib';
import { easeOutBack, win } from './_utils';
import { INK, blob } from './_paint';

const P = 4;
const TIP = 1.3;
const EQ: Vec3[] = [[1.1, 0, 0], [0, 0, 1.1], [-1.1, 0, 0], [0, 0, -1.1]];
const LIGHT: Vec3 = (() => {
  const v: Vec3 = [-0.45, -0.75, -0.5];
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
})();

type Item = { kind: 0 | 1 | 2; pts: number[][]; z: number; lit: number; front: boolean };

const rot = (p: Vec3, yaw: number, tilt: number): Vec3 => {
  let [x, y, z] = p;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  [x, z] = [x * c + z * s, -x * s + z * c];
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  [y, z] = [y * ct - z * st, y * st + z * ct];
  return [x, y, z];
};
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A glassy octahedron turns, splits at its equator to reveal a glowing core, then clicks shut. */
export const Crystal = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const p = fract(t / P);
      const open = easeOutBack(win(p, 0.22, 0.26), 1.6) * (1 - easeInOutCubic(win(p, 0.7, 0.2)));
      const click = Math.exp(-Math.pow((p - 0.91) / 0.035, 2));
      const cx = w / 2, cy = w * 0.46, R = w * 0.215;
      const yaw = t * 0.7;
      const tilt = -0.32;
      const gap = 0.36 * open;
      const twist = 0.5 * open;
      const items: Item[] = [];
      const core = clamp(open);

      for (const half of [-1, 1]) {
        const off = half * gap; // -1 = top half (negative y is up)
        const tw = half * twist * -1;
        const tip = rot([0, half * TIP + off, 0], yaw + tw, tilt);
        const ring = EQ.map((e) => rot([e[0], off, e[2]], yaw + tw, tilt));
        const mid = rot([0, off + half * 0.4, 0], yaw + tw, tilt);
        const proj = (v: Vec3) => project(v, cx, cy, R, 4);
        for (let i = 0; i < 4; i++) {
          const a = ring[i], b = ring[(i + 1) % 4];
          let nrm = cross(sub(a, tip), sub(b, tip));
          const cen: Vec3 = [(a[0] + b[0] + tip[0]) / 3, (a[1] + b[1] + tip[1]) / 3, (a[2] + b[2] + tip[2]) / 3];
          if (dot(nrm, sub(cen, mid)) < 0) nrm = [-nrm[0], -nrm[1], -nrm[2]];
          const l = Math.hypot(...nrm);
          nrm = [nrm[0] / l, nrm[1] / l, nrm[2] / l];
          items.push({ kind: 0, pts: [proj(tip), proj(a), proj(b)], z: cen[2], lit: -dot(nrm, LIGHT), front: nrm[2] < 0 });
        }
        // the cut face, lit from the core when open
        const cz = ring.reduce((s, v) => s + v[2], 0) / 4;
        items.push({ kind: 1, pts: ring.map(proj), z: cz, lit: 0, front: true });
      }
      items.push({ kind: 2, pts: [[cx, cy]], z: 0.0001, lit: 0, front: true });
      items.sort((a, b) => b.z - a.z);

      // ambient halo
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.5);
      halo.addColorStop(0, alpha(accent, 0.18 + 0.3 * core + 0.3 * click));
      halo.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, w);
      // contact shadow + light pool on the floor (tightens when the halves close)
      blob(ctx, cx, w * 0.9, R * (0.9 + 0.2 * core), R * 0.16, '#000000', 0.55);
      blob(ctx, cx, w * 0.9, R * 1.1, R * 0.2, accent, 0.18 + 0.3 * core);

      ctx.lineJoin = 'round';
      const lw = w * 0.02;
      for (const it of items) {
        if (it.kind === 2) {
          const r = w * (0.06 + 0.12 * core);
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.6);
          g.addColorStop(0, alpha('#ffffff', 0.4 + 0.6 * core));
          g.addColorStop(0.3, alpha(accent, 0.3 + 0.7 * core));
          g.addColorStop(1, alpha(accent, 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx, cy, r * 1.6, 0, Math.PI * 2); ctx.fill();
          continue;
        }
        ctx.beginPath();
        it.pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
        ctx.closePath();
        if (it.kind === 1) {
          if (core < 0.02) continue;
          ctx.fillStyle = alpha(accent, 0.55 * core);
          ctx.fill();
          ctx.strokeStyle = alpha(mix(accent, color, 0.6), 0.8 * core);
          ctx.lineWidth = lw * 0.8;
          ctx.stroke();
          continue;
        }
        const l = clamp(it.lit * 0.5 + 0.5);
        if (!it.front) {
          // far facets seen through the glass: deep, saturated, no outline
          ctx.fillStyle = alpha(mix(accent, INK, 0.45), 0.85);
          ctx.fill();
          continue;
        }
        // near facets: lit glass with a light-direction gradient and a bright fresnel edge
        const base = mix(accent, color, 0.1 + 0.75 * l * l);
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const q of it.pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
        const fg = ctx.createLinearGradient(x0, y0, x1, y1);
        fg.addColorStop(0, mix(base, '#ffffff', 0.3 + 0.3 * l, 0.62 + 0.3 * l));
        fg.addColorStop(0.55, mix(base, base, 0, 0.5 + 0.35 * l));
        fg.addColorStop(1, mix(base, INK, 0.35, 0.6 + 0.3 * l));
        ctx.fillStyle = fg;
        ctx.fill();
        ctx.strokeStyle = alpha(mix(color, '#ffffff', 0.5), 0.3 + 0.55 * l);
        ctx.lineWidth = lw * 0.62;
        ctx.stroke();
      }
      // glint on the crown as the halves click shut
      blob(ctx, cx - R * 0.3, cy - R * 0.62, R * 0.32, R * 0.18, '#ffffff', 0.2 + 0.6 * click);
    },
  },
  'Crystal',
);

export const crystalMeta: LoaderMeta = {
  id: 'sig-crystal',
  name: 'Crystal',
  category: 'signature',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A glassy octahedron turns, splits at its equator to reveal a glowing core, then clicks shut.',
  tags: ['crystal', 'octahedron', 'core', 'reveal', '3d'],
  component: Crystal,
};
