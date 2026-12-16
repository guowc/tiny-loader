import { createCanvasLoader, alpha, mix, fract, easeInOutCubic, TAU, type LoaderMeta } from '../../lib';
import { win } from './_utils';
import { INK, blob, extruded, poly, squircle } from './_paint';

const P = 2.4;
/** Underdamped release: leaves at rest, overshoots ~20%, wobbles and settles by u = 1. */
const settle = (u: number) => {
  if (u >= 1) return 1;
  const a = 6.2, w = 13;
  return 1 - Math.exp(-a * u) * (Math.cos(w * u) + (a / w) * Math.sin(w * u));
};

/** A glossy jelly key sinks into its glass well with a flash of light, then springs back with a wobble. */
export const SigJellyButton = createCanvasLoader(
  {
    draw: ({ ctx, t, w, color, accent }) => {
      const p = fract(t / P);
      // 0 = up, 1 = fully pressed; negative while it overshoots on release
      const dn = p < 0.2 ? -0.06 * Math.sin(Math.PI * win(p, 0.06, 0.14)) // anticipation lift
        : p < 0.32 ? easeInOutCubic(win(p, 0.2, 0.12))
        : p < 0.42 ? 1
        : 1 - settle(win(p, 0.42, 0.58));
      const flash = Math.exp(-Math.pow((p - 0.36) / 0.07, 2));
      const cx = w / 2, cyP = w * 0.56;
      const pa = w * 0.4, pb = w * 0.19, pt = w * 0.05;
      const H0 = w * 0.115;
      const hgt = H0 * (1 - 0.74 * dn);
      const sx = 1 + 0.085 * dn; // jelly: wider when squashed, narrower when it pops
      const ba = w * 0.265 * sx, bb = w * 0.13 * sx;
      const topY = cyP - hgt;

      // floor shadow + plate (dark glass slab)
      blob(ctx, cx, cyP + pb + pt * 1.2, pa * 1.15, pb * 0.55, '#000000', 0.55);
      let g = ctx.createLinearGradient(cx - pa, 0, cx + pa, 0);
      g.addColorStop(0, mix(color, INK, 0.62));
      g.addColorStop(0.5, mix(color, INK, 0.78));
      g.addColorStop(1, mix(color, INK, 0.88));
      ctx.fillStyle = g;
      poly(ctx, extruded(cx, cyP, pa, pb, pt));
      ctx.fill();
      g = ctx.createLinearGradient(cx - pa, cyP - pb, cx + pa * 0.6, cyP + pb);
      g.addColorStop(0, mix(color, INK, 0.7));
      g.addColorStop(1, mix(color, INK, 0.9));
      ctx.fillStyle = g;
      const plateTop = squircle(cx, cyP, pa, pb);
      poly(ctx, plateTop);
      ctx.fill();
      // lit lip on the plate's top-left edge
      g = ctx.createLinearGradient(cx - pa, cyP - pb, cx + pa, cyP + pb);
      g.addColorStop(0, alpha('#ffffff', 0.38));
      g.addColorStop(0.5, alpha('#ffffff', 0.04));
      g.addColorStop(1, alpha('#ffffff', 0.12));
      ctx.strokeStyle = g;
      ctx.lineWidth = w * 0.012;
      ctx.stroke();

      // light pooled in the well, flaring on the press
      blob(ctx, cx, cyP + bb * 0.2, pa * 0.95, pb * 1.05, accent, 0.28 + 0.55 * flash);
      // ambient occlusion where the key meets the plate
      blob(ctx, cx, cyP + bb * 0.35, ba * 1.12, bb * 1.15, '#000000', 0.55 - 0.2 * flash);

      // key body (side wall)
      g = ctx.createLinearGradient(cx - ba, 0, cx + ba, 0);
      g.addColorStop(0, mix(accent, '#ffffff', 0.12));
      g.addColorStop(0.45, mix(accent, INK, 0.3));
      g.addColorStop(1, mix(accent, INK, 0.62));
      ctx.fillStyle = g;
      poly(ctx, extruded(cx, topY, ba, bb, hgt));
      ctx.fill();
      // translucent jelly: light glows through the lower wall
      g = ctx.createLinearGradient(0, topY, 0, cyP + bb);
      g.addColorStop(0, alpha(accent, 0));
      g.addColorStop(1, alpha(mix(accent, '#ffffff', 0.35), 0.35 + 0.4 * flash));
      ctx.fillStyle = g;
      ctx.fill();

      // key top face
      const top = squircle(cx, topY, ba, bb);
      g = ctx.createLinearGradient(cx - ba, topY - bb, cx + ba * 0.7, topY + bb);
      g.addColorStop(0, mix(accent, '#ffffff', 0.5));
      g.addColorStop(0.5, mix(accent, '#ffffff', 0.12));
      g.addColorStop(1, mix(accent, INK, 0.12));
      ctx.fillStyle = g;
      poly(ctx, top);
      ctx.fill();
      // bevel: bright rim on the lit edge, soft on the far edge
      g = ctx.createLinearGradient(cx - ba, topY - bb, cx + ba, topY + bb);
      g.addColorStop(0, alpha('#ffffff', 0.85));
      g.addColorStop(0.55, alpha('#ffffff', 0.12));
      g.addColorStop(1, alpha('#ffffff', 0.3));
      ctx.strokeStyle = g;
      ctx.lineWidth = w * 0.012;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // specular sheen across the top
      const hs = squircle(cx - ba * 0.14, topY - bb * 0.32, ba * 0.62, bb * 0.42, 3.2, 32);
      g = ctx.createLinearGradient(0, topY - bb * 0.75, 0, topY + bb * 0.1);
      g.addColorStop(0, alpha('#ffffff', 0.6));
      g.addColorStop(1, alpha('#ffffff', 0));
      ctx.fillStyle = g;
      poly(ctx, hs);
      ctx.fill();

      // embossed sparkle glyph lying on the face, brightening as the key fires
      const gs = w * 0.105 * (1 + 0.12 * flash);
      const star = (ox: number, oy: number, c: string) => {
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU - Math.PI / 2;
          const r = k % 2 ? gs * 0.2 : gs;
          const x = cx + ox + Math.cos(a) * r, y = topY + oy + Math.sin(a) * r * (bb / ba) * 1.25;
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = c;
        ctx.fill();
      };
      blob(ctx, cx, topY, gs * 2, gs * 1.1, '#ffffff', 0.15 + 0.5 * flash);
      star(w * 0.006, w * 0.008, alpha(mix(accent, INK, 0.5), 0.5));
      star(0, 0, alpha(mix(accent, '#ffffff', 0.85), 0.92));
    },
  },
  'SigJellyButton',
);

export const sigJellyButtonMeta: LoaderMeta = {
  id: 'sig-jelly-button',
  name: 'Jelly Button',
  category: 'signature',
  renderer: 'canvas',
  dimension: 'pseudo-3d',
  description: 'A glossy jelly key sinks into its glass well with a flash of light, then springs back with a wobble.',
  tags: ['button', 'press', 'jelly', 'spring', 'glossy'],
  component: SigJellyButton,
};
