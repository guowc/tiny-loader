import { createCanvasLoader, alpha, mix, TAU, type LoaderMeta } from '../../lib';
import { contact } from './_material';

const STEPS = 64;

/** A voice-assistant orb: a smooth glassy sphere breathing while two light lobes swirl inside it. */
export const BreathingOrb = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const breath = 0.5 - 0.5 * Math.cos((t * TAU) / 3);
      const R = w * (0.27 + 0.03 * breath);
      // floor shadow: tightens as the orb swells (it sinks a touch)
      contact(ctx, cx, cy + w * 0.36, R * (0.95 + 0.1 * breath), w * 0.035, 0.38 + 0.1 * breath);
      // halo
      let g = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.7);
      g.addColorStop(0, alpha(accent, 0.28 + 0.14 * breath));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // gently liquid silhouette (low-frequency, never noisy)
      const shape = () => {
        ctx.beginPath();
        for (let i = 0; i <= STEPS; i++) {
          const a = (i / STEPS) * TAU;
          const r = R * (1 + 0.03 * Math.sin(3 * a + t * 1.4) * breath + 0.022 * Math.sin(2 * a - t * 1.1));
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.closePath();
      };
      ctx.save();
      shape();
      g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R * 1.05);
      g.addColorStop(0, mix(accent, color, 0.45));
      g.addColorStop(0.6, alpha(accent, 0.9));
      g.addColorStop(1, mix(accent, '#000000', 0.45));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.clip();
      // swirling lobes
      ctx.globalCompositeOperation = 'lighter';
      const lobe = (ang: number, d: number, rad: number, c: string, a: number) => {
        const x = cx + Math.cos(ang) * R * d, y = cy + Math.sin(ang) * R * d;
        const lg = ctx.createRadialGradient(x, y, 0, x, y, R * rad);
        lg.addColorStop(0, alpha(c, a));
        lg.addColorStop(1, alpha(c, 0));
        ctx.fillStyle = lg;
        ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
      };
      lobe(t * 1.1, 0.5, 0.85, color, 0.5);
      lobe(-t * 0.8 + 2.4, 0.55, 0.9, accent, 0.7);
      lobe(t * 0.6 + 4.2, 0.35, 0.6, mix(color, accent, 0.4), 0.35);
      ctx.restore();
      // specular sheen
      const hx = cx - R * 0.34, hy = cy - R * 0.4;
      g = ctx.createRadialGradient(hx, hy, 0, hx, hy, R * 0.55);
      g.addColorStop(0, 'rgba(255,255,255,0.38)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, R * 0.55, 0, TAU);
      ctx.fill();
      // crisp specular hotspot
      const px = cx - R * 0.42, py = cy - R * 0.5;
      g = ctx.createRadialGradient(px, py, 0, px, py, R * 0.2);
      g.addColorStop(0, 'rgba(255,255,255,0.85)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(px, py, R * 0.2, R * 0.13, -0.7, 0, TAU);
      ctx.fill();
      // rim: light on the lit edge, accent bounce light on the lower edge, dark silhouette between
      ctx.lineWidth = Math.max(1, w * 0.014);
      const rg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      rg.addColorStop(0, 'rgba(255,255,255,0.6)');
      rg.addColorStop(0.4, alpha(color, 0.12));
      rg.addColorStop(0.75, alpha('#000000', 0.25));
      rg.addColorStop(1, alpha(mix(accent, '#ffffff', 0.4), 0.55 + 0.2 * breath));
      ctx.strokeStyle = rg;
      shape();
      ctx.stroke();
    },
  },
  'BreathingOrb',
);

export const breathingOrbMeta: LoaderMeta = {
  id: 'breathing-orb',
  name: 'Breathing Orb',
  category: 'ai-thinking',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A glassy voice-assistant orb breathing while light lobes swirl inside.',
  tags: ['orb', 'voice', 'gradient', 'breathing', 'siri'],
  component: BreathingOrb,
};
