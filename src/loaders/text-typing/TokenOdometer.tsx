import { createCanvasLoader, alpha, mix, clamp, type LoaderMeta } from '../../lib';
import { backOut, glow, MONO } from './_utils';
import { groove } from './_material';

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
      // housing the drums sit in
      groove(ctx, cx - 41 * u, cy - 21 * u, 82 * u, 42 * u, 10 * u, color, 0.07);
      for (let i = 0; i < 3; i++) {
        const x = cx + (i - 1) * pitch;
        const e = backOut(clamp((f - i * LAG) / 0.42), 1.9);
        const move = Math.sin(Math.PI * clamp((f - i * LAG) / 0.42));
        glow(ctx, x, cy, 20 * u, accent, 0.08 + 0.32 * move);
        // drum window: solid body with a soft mid-band
        const wb = ctx.createLinearGradient(0, cy - sh / 2, 0, cy + sh / 2);
        wb.addColorStop(0, mix(color, accent, 0.25 * move, 0.1));
        wb.addColorStop(0.5, mix(color, accent, 0.3 * move, 0.17 + 0.06 * move));
        wb.addColorStop(1, mix(color, accent, 0.25 * move, 0.1));
        ctx.fillStyle = wb;
        ctx.beginPath();
        ctx.roundRect(x - sw / 2, cy - sh / 2, sw, sh, 5.5 * u);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x - sw / 2, cy - sh / 2, sw, sh, 5.5 * u);
        ctx.clip();
        const a = WORDS[k % WORDS.length][i], b = WORDS[(k + 1) % WORDS.length][i];
        const draw = (ch: string, dy: number) => {
          const v = clamp(1 - Math.abs(dy) / (LH * 0.75));
          if (v <= 0) return;
          const c = mix(color, accent, move * 0.85);
          const lg = ctx.createLinearGradient(0, cy + dy - 10 * u, 0, cy + dy + 10 * u);
          lg.addColorStop(0, mix(c, '#ffffff', 0.4, 0.15 + 0.85 * v));
          lg.addColorStop(1, mix(c, '#000000', 0.2, 0.15 + 0.85 * v));
          ctx.fillStyle = lg;
          ctx.fillText(ch, x, cy + dy + u);
        };
        draw(a, -e * LH);
        draw(b, (1 - e) * LH);
        // cylinder shading: glyphs roll away into shadow at the top and bottom of the drum
        const cs = ctx.createLinearGradient(0, cy - sh / 2, 0, cy + sh / 2);
        cs.addColorStop(0, 'rgba(0,0,0,0.6)');
        cs.addColorStop(0.28, 'rgba(0,0,0,0)');
        cs.addColorStop(0.42, 'rgba(255,255,255,0.05)');
        cs.addColorStop(0.72, 'rgba(0,0,0,0)');
        cs.addColorStop(1, 'rgba(0,0,0,0.6)');
        ctx.fillStyle = cs;
        ctx.fillRect(x - sw / 2, cy - sh / 2, sw, sh);
        ctx.restore();
        // rim: bright upper lip, dark lower lip
        const rg = ctx.createLinearGradient(0, cy - sh / 2, 0, cy + sh / 2);
        rg.addColorStop(0, alpha('#ffffff', 0.32));
        rg.addColorStop(0.3, alpha('#ffffff', 0));
        rg.addColorStop(1, alpha(color, 0.2));
        ctx.strokeStyle = rg;
        ctx.lineWidth = 1.3 * u;
        ctx.beginPath();
        ctx.roundRect(x - sw / 2 + 0.65 * u, cy - sh / 2 + 0.65 * u, sw - 1.3 * u, sh - 1.3 * u, 4.9 * u);
        ctx.stroke();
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
