import { createCanvasLoader, alpha, mix, project, rotX, smoothstep, type LoaderMeta, type Vec3 } from '../../lib';

const ROWS = 13;
const COLS = 34;

/** A perspective field of lines rolls with interfering sine waves, like sound flowing toward you. */
export const WaveTerrain = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h * 0.5, R = w * 0.46;
      const height = (x: number, z: number) => {
        const r = Math.hypot(x * 0.9, z);
        return (
          0.16 * Math.sin(x * 3.2 + t * 2.1) * Math.cos(z * 2.4 - t * 1.4) +
          0.1 * Math.sin(r * 6 - t * 3.2) * Math.exp(-r * 1.2)
        );
      };
      ctx.lineJoin = 'round';
      for (let j = 0; j < ROWS; j++) {
        const zf = j / (ROWS - 1); // 0 far .. 1 near
        const z = 0.9 - zf * 1.8;
        const depthA = smoothstep(0, 0.35, zf) * (1 - smoothstep(0.85, 1, zf) * 0.5);
        ctx.strokeStyle = alpha(mix(accent, color, zf), 0.18 + 0.75 * depthA);
        ctx.beginPath();
        let lwSum = 0;
        for (let i = 0; i <= COLS; i++) {
          const x = -1 + (i / COLS) * 2;
          const edge = Math.sin(Math.PI * (i / COLS));
          let p: Vec3 = [x * 0.9, -height(x, z) * edge, z];
          p = rotX(p, 0.62);
          const [sx, sy, sc] = project(p, cx, cy, R, 2.6);
          lwSum += sc;
          if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy);
        }
        ctx.lineWidth = Math.max(0.6, (w / 120) * (lwSum / (COLS + 1)));
        ctx.stroke();
      }
    },
  },
  'WaveTerrain',
);

export const waveTerrainMeta: LoaderMeta = {
  id: 'wave-terrain',
  name: 'Wave Terrain',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A perspective field of lines rolls with interfering sine waves.',
  tags: ['3d', 'terrain', 'grid', 'wave', 'perspective'],
  component: WaveTerrain,
};
