import { createCanvasLoader, alpha, project, rotX, rotZ, TAU, type LoaderMeta, type Vec3 } from '../../lib';

const SEG = 56;
type Item = { z: number; k: 0 | 1; a: number; b: number; c: number; d: number; al: number; lw: number; acc: boolean };

/** Three tilted electron shells around a glowing nucleus; electrons pass behind it with true depth ordering. */
export const AtomOrbit = createCanvasLoader<{ items: Item[] }>(
  {
    init: () => ({ items: [] }),
    draw: ({ ctx, t, w, h, color, accent }, s) => {
      const cx = w / 2, cy = h / 2, R = w * 0.36;
      const spin = t * 0.25;
      const items = s.items;
      items.length = 0;
      const lw = Math.max(0.7, w / 110);
      const pt = (orb: number, a: number): [number, number, number, number] => {
        let p: Vec3 = [Math.cos(a), 0, Math.sin(a)];
        p = rotX(p, 0.5);
        p = rotZ(p, orb * (TAU / 3) + spin);
        return project(p, cx, cy, R, 3.2);
      };
      for (let o = 0; o < 3; o++) {
        const ea = t * (1.9 + o * 0.17) + o * 2.1; // electron angle
        let prev = pt(o, 0);
        for (let i = 1; i <= SEG; i++) {
          const a = (i / SEG) * TAU;
          const p = pt(o, a);
          // distance behind the electron (trail)
          const d = ((ea - a) % TAU + TAU) % TAU;
          const trail = Math.exp(-d * 2.4);
          const z = (prev[3] + p[3]) / 2;
          const depth = 0.55 + 0.45 * (0.5 - z) ;
          items.push({ z, k: 0, a: prev[0], b: prev[1], c: p[0], d: p[1], al: (0.14 + 0.8 * trail) * depth, lw: lw * (0.7 + trail * 0.9) * p[2], acc: trail > 0.05 });
          prev = p;
        }
        const e = pt(o, ea);
        items.push({ z: e[3], k: 1, a: e[0], b: e[1], c: e[2], d: 0, al: 0.6 + 0.4 * (0.5 - e[3]), lw: 0, acc: true });
      }
      items.sort((p, q) => q.z - p.z);
      const drawNucleus = () => {
        const pulse = 1 + 0.08 * Math.sin(t * 3);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.16 * pulse);
        g.addColorStop(0, alpha(accent, 0.55));
        g.addColorStop(0.35, alpha(accent, 0.16));
        g.addColorStop(1, alpha(accent, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, w * 0.16 * pulse, 0, TAU); ctx.fill();
        ctx.fillStyle = alpha(color, 0.95);
        ctx.beginPath(); ctx.arc(cx, cy, w * 0.045 * pulse, 0, TAU); ctx.fill();
      };
      let nucleusDone = false;
      ctx.lineCap = 'round';
      for (const it of items) {
        if (!nucleusDone && it.z < 0) { drawNucleus(); nucleusDone = true; }
        if (it.k === 0) {
          ctx.strokeStyle = it.acc ? alpha(accent, it.al) : alpha(color, it.al);
          ctx.lineWidth = it.lw;
          ctx.beginPath(); ctx.moveTo(it.a, it.b); ctx.lineTo(it.c, it.d); ctx.stroke();
        } else {
          const r = w * 0.026 * it.c;
          const g = ctx.createRadialGradient(it.a, it.b, 0, it.a, it.b, r * 2.6);
          g.addColorStop(0, alpha(accent, 0.6 * it.al));
          g.addColorStop(1, alpha(accent, 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(it.a, it.b, r * 2.6, 0, TAU); ctx.fill();
          ctx.fillStyle = alpha(color, it.al);
          ctx.beginPath(); ctx.arc(it.a, it.b, r, 0, TAU); ctx.fill();
        }
      }
      if (!nucleusDone) drawNucleus();
    },
  },
  'AtomOrbit',
);

export const atomOrbitMeta: LoaderMeta = {
  id: 'atom-orbit',
  name: 'Atom Orbit',
  category: 'orbit-particles',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'Electrons trace three tilted shells and pass behind a glowing nucleus.',
  tags: ['atom', 'orbit', 'electron', '3d', 'science'],
  component: AtomOrbit,
};
