import { createCanvasLoader, alpha, mix, pingPong, project, rotX, rotZ, TAU, type LoaderMeta, type Vec3 } from '../../lib';

type Petal = { phi: number; len: number; wid: number; layer: number };
const SAMPLES = 9;

/** A 3D flower opens petal by petal, then folds back into a bud. */
export const PetalBloom = createCanvasLoader<{ petals: Petal[]; poly: Float32Array[] ; order: number[]; zs: number[]; nz: number[] }>(
  {
    init: () => {
      const petals: Petal[] = [];
      for (let i = 0; i < 7; i++) petals.push({ phi: (i / 7) * TAU, len: 1, wid: 0.42, layer: 0 });
      for (let i = 0; i < 5; i++) petals.push({ phi: ((i + 0.5) / 5) * TAU, len: 0.72, wid: 0.36, layer: 1 });
      return {
        petals,
        poly: petals.map(() => new Float32Array((SAMPLES * 2 + 2) * 2)),
        order: petals.map((_, i) => i),
        zs: petals.map(() => 0),
        nz: petals.map(() => 0),
      };
    },
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h * 0.53, R = w * 0.4;
      const spin = t * 0.35;
      const view = (p: Vec3) => rotX(rotZ(p, spin), -1.0);
      s.petals.forEach((pt, i) => {
        // staggered bloom: outer petals lead, inner follow
        const ph = pingPong(t / 5 - pt.layer * 0.07 - (i % 7) * 0.012);
        const open = pt.layer ? 0.12 + 0.95 * ph : 0.28 + 1.1 * ph; // angle from axis
        const cphi = Math.cos(pt.phi), sphi = Math.sin(pt.phi);
        const ca = Math.cos(open), sa = Math.sin(open);
        // petal frame: dir (along petal), side (across)
        const dir: Vec3 = [cphi * sa, sphi * sa, -ca];
        const side: Vec3 = [-sphi, cphi, 0];
        const nrm: Vec3 = [cphi * ca, sphi * ca, sa]; // faces inward/up
        const poly = s.poly[i];
        let k = 0;
        let zsum = 0;
        const put = (u: number, v: number) => {
          const wdt = pt.wid * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)), 0.7) * (0.6 + 0.4 * u);
          const cup = 0.14 * v * v * pt.len * (wdt / pt.wid); // cupped petal
          const L = u * pt.len;
          const p: Vec3 = [
            dir[0] * L + side[0] * v * wdt + nrm[0] * cup,
            dir[1] * L + side[1] * v * wdt + nrm[1] * cup,
            dir[2] * L + side[2] * v * wdt + nrm[2] * cup,
          ];
          const q = project(view(p), cx, cy, R, 3);
          poly[k++] = q[0];
          poly[k++] = q[1];
          zsum += q[3];
        };
        put(0, 0);
        for (let j = 1; j <= SAMPLES; j++) put(j / SAMPLES, -1);
        put(1, 0);
        for (let j = SAMPLES; j >= 1; j--) put(j / SAMPLES, 1);
        s.zs[i] = zsum / (SAMPLES * 2 + 2);
        s.nz[i] = view(nrm)[2];
      });
      s.order.sort((a, b) => s.zs[b] - s.zs[a]);
      // soft halo
      const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.05);
      hg.addColorStop(0, alpha(accent, 0.18));
      hg.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(0.5, w / 200);
      for (const i of s.order) {
        const poly = s.poly[i];
        const pt = s.petals[i];
        const facing = -s.nz[i]; // >0 when the inner face looks at us
        const lit = 0.55 + 0.45 * Math.abs(facing);
        const tipX = poly[(SAMPLES + 1) * 2], tipY = poly[(SAMPLES + 1) * 2 + 1];
        const g = ctx.createLinearGradient(poly[0], poly[1], tipX, tipY);
        const base = pt.layer ? accent : mix(accent, color, 0.25);
        g.addColorStop(0, alpha(base, 0.95));
        g.addColorStop(1, facing > 0 ? mix(color, accent, 0.15 + (1 - lit) * 0.5, 0.92 * lit) : mix(accent, color, 0.35, 0.8 * lit));
        ctx.fillStyle = g;
        ctx.strokeStyle = alpha(color, 0.18);
        ctx.beginPath();
        ctx.moveTo(poly[0], poly[1]);
        for (let j = 2; j < poly.length; j += 2) ctx.lineTo(poly[j], poly[j + 1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // stamens
      const c0 = project(view([0, 0, -0.05]), cx, cy, R, 3);
      const cg = ctx.createRadialGradient(c0[0], c0[1], 0, c0[0], c0[1], w * 0.06);
      cg.addColorStop(0, mix(color, '#ffffff', 0.5));
      cg.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(c0[0], c0[1], w * 0.06, 0, TAU);
      ctx.fill();
    },
  },
  'PetalBloom',
);

export const petalBloomMeta: LoaderMeta = {
  id: 'petal-bloom',
  name: 'Petal Bloom',
  category: 'fluid-organic',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A 3D flower opens petal by petal, then folds back into a bud.',
  tags: ['flower', 'bloom', '3d', 'petals', 'organic'],
  component: PetalBloom,
};
