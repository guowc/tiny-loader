import { createCanvasLoader, alpha, mix, fract, smoothstep, easeOutCubic, TAU, type LoaderMeta } from '../../lib';
import { hash, MONO } from './_utils';

const POOL = '01#%&$@<>/\\{}=+*?ABCDEFGHJKMNPRSTXZ';
const TARGET = ['A', 'I'];
const P = 3.4;

/** Scrambled glyphs flicker and decode into "AI", hold with a scanning underline, then dissolve. */
export const DecodeGlyphs = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const p = fract(t / P);
      const cyc = Math.floor(t / P);
      const step = Math.floor(t * 16);
      const fs = w * 0.36;
      ctx.font = `700 ${fs}px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const locks = [
        [0.28, 0.9],
        [0.42, 0.84],
      ];
      let solved = 1;
      TARGET.forEach((ch, i) => {
        const x = cx + (i ? 1 : -1) * fs * 0.33;
        const y = cy - w * 0.03;
        const [lin, lout] = locks[i];
        const locked = p >= lin && p < lout;
        if (!locked) solved = 0;
        if (locked) {
          const k = easeOutCubic(smoothstep(lin, lin + 0.1, p));
          const out = smoothstep(lout - 0.05, lout, p);
          const s = 1 + 0.12 * (1 - k);
          const g = ctx.createLinearGradient(x - fs * 0.3, y - fs * 0.4, x + fs * 0.3, y + fs * 0.4);
          g.addColorStop(0, mix(color, accent, 0.25, 1 - out * 0.5));
          g.addColorStop(1, alpha(accent, 1 - out * 0.5));
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(s, s);
          ctx.fillStyle = g;
          ctx.fillText(ch, 0, 0);
          ctx.restore();
          // lock flash
          const fl = 1 - k;
          if (fl > 0.01) {
            const rg = ctx.createRadialGradient(x, y, 0, x, y, fs * 0.6);
            rg.addColorStop(0, alpha(accent, 0.35 * fl));
            rg.addColorStop(1, alpha(accent, 0));
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(x, y, fs * 0.6, 0, TAU);
            ctx.fill();
          }
        } else {
          const gi = Math.floor(hash(i * 7 + cyc, step) * POOL.length);
          // brighten as the lock approaches
          const near = p < lin ? smoothstep(lin - 0.25, lin, p) : 0;
          ctx.fillStyle = alpha(color, 0.3 + 0.3 * near + 0.15 * hash(i, step + 1));
          ctx.fillText(POOL[gi], x, y);
        }
      });
      // underline: scanning while decoding, full while solved
      const uy = cy + fs * 0.52, uw = fs * 1.25;
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1, w * 0.018);
      ctx.strokeStyle = alpha(color, 0.12);
      ctx.beginPath();
      ctx.moveTo(cx - uw / 2, uy);
      ctx.lineTo(cx + uw / 2, uy);
      ctx.stroke();
      const sx = cx - uw / 2 + uw * (0.5 + 0.5 * Math.sin(t * 4.2));
      const seg = uw * 0.22;
      const sol = solved ? smoothstep(0.42, 0.52, p) * (1 - smoothstep(0.78, 0.84, p)) : 0;
      ctx.strokeStyle = alpha(accent, 0.85);
      ctx.beginPath();
      const a0 = Math.max(cx - uw / 2, sx - seg / 2) * (1 - sol) + (cx - uw / 2) * sol;
      const a1 = Math.min(cx + uw / 2, sx + seg / 2) * (1 - sol) + (cx + uw / 2) * sol;
      ctx.moveTo(a0, uy);
      ctx.lineTo(a1, uy);
      ctx.stroke();
    },
  },
  'DecodeGlyphs',
);

export const decodeGlyphsMeta: LoaderMeta = {
  id: 'decode-glyphs',
  name: 'Decode Glyphs',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Scrambled glyphs flicker and decode into "AI", hold, then dissolve back.',
  tags: ['scramble', 'decode', 'glyphs', 'text', 'ai'],
  component: DecodeGlyphs,
};
