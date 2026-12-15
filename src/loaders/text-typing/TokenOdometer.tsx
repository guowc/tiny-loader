import { createCanvasLoader, alpha, mix, clamp, type LoaderMeta } from '../../lib';
import { backOut, glow, MONO } from './_utils';

const WORDS = ['ASK', 'NEW', 'WAY', 'FOR', 'ALL', 'YOU'];
const STEP = 1.1;
const LAG = 0.09;

/** Three glyph wheels roll to the next word like an odometer, one after another, settling with a springy click. */
export const TokenOdometer = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const u = w / 100;
      const cx = w / 2, cy = h / 2;
      const s = t / STEP + WORDS.length * 50;
      const k = Math.floor(s), f = s - k;
      const sw = 22 * u, sh = 32 * u, pitch = 25 * u, LH = 30 * u;
      ctx.font = `650 ${24 * u}px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 3; i++) {
        const x = cx + (i - 1) * pitch;
        const e = backOut(clamp((f - i * LAG) / 0.42), 1.9);
        const move = Math.sin(Math.PI * clamp((f - i * LAG) / 0.42));
        glow(ctx, x, cy, 20 * u, accent, 0.08 + 0.32 * move);
        ctx.fillStyle = mix(color, accent, 0.25 * move, 0.07 + 0.05 * move);
        ctx.beginPath();
        ctx.roundRect(x - sw / 2, cy - sh / 2, sw, sh, 5.5 * u);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - sw / 2, cy - sh / 2, sw, sh);
        ctx.clip();
        const a = WORDS[k % WORDS.length][i], b = WORDS[(k + 1) % WORDS.length][i];
        const draw = (ch: string, dy: number) => {
          const v = clamp(1 - Math.abs(dy) / (LH * 0.75));
          if (v <= 0) return;
          ctx.fillStyle = mix(color, accent, move * 0.85, 0.15 + 0.85 * v);
          ctx.fillText(ch, x, cy + dy + u);
        };
        draw(a, -e * LH);
        draw(b, (1 - e) * LH);
        ctx.restore();
        // window edges: soft top/bottom fade lines
        ctx.fillStyle = alpha(color, 0.18);
        ctx.fillRect(x - sw * 0.3, cy - sh / 2, sw * 0.6, 1.2 * u);
        ctx.fillRect(x - sw * 0.3, cy + sh / 2 - 1.2 * u, sw * 0.6, 1.2 * u);
      }
    },
  },
  'TokenOdometer',
);

export const tokenOdometerMeta: LoaderMeta = {
  id: 'token-odometer',
  name: 'Token Odometer',
  category: 'text-typing',
  renderer: 'canvas',
  dimension: '2d',
  description: 'Three glyph wheels roll to the next word like an odometer, settling with a springy click.',
  tags: ['odometer', 'letters', 'tokens', 'roll', 'mono'],
  component: TokenOdometer,
};
