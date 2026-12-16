import { createCanvasLoader, mix, clamp, noise2, smoothstep, type LoaderMeta } from '../../lib';
import { glow, pill } from './_utils';

const SPACING = 0.092; // in w
const RATE = 4.5; // bars per second

/** A voice-memo waveform scrolls through a playhead; each bar swells as it is played. */
export const MemoWaveform = createCanvasLoader(
  {
    draw: ({ ctx, t, w, h, color, accent }) => {
      const cx = w / 2, cy = h / 2;
      const sp = w * SPACING;
      const scroll = t * RATE;
      const k0 = Math.floor(scroll);
      const frac = scroll - k0;
      const bw = Math.max(1.4, w * 0.045);
      ctx.lineCap = 'round';
      ctx.lineWidth = bw;
      const half = 6;
      for (let j = -half; j <= half + 1; j++) {
        const k = k0 + j;
        const x = cx + (j - frac) * sp;
        const d = (x - cx) / (w * 0.44);
        if (Math.abs(d) > 1) continue;
        const edge = smoothstep(1, 0.7, Math.abs(d));
        // deterministic "speech" height per bar index
        const v = clamp(0.5 + 0.75 * noise2(k * 0.45, 4.2) + 0.25 * noise2(k * 1.7, 9.9), 0.08, 1);
        const near = Math.exp(-Math.pow((x - cx) / (sp * 0.9), 2));
        const hh = h * (0.04 + 0.27 * v) * (1 + 0.28 * near);
        const played = x < cx;
        const base = played ? mix(accent, color, 0.15 * (1 - near)) : color;
        const op = played ? edge * (0.9 + 0.1 * near) : edge * (0.35 + 0.6 * near);
        pill(ctx, x - bw / 2, cy - hh - bw / 2, bw, hh * 2 + bw, base, { a: op });
      }
      // playhead: soft bloom, a solid rounded stem and a glossy knob
      glow(ctx, cx, cy, w * 0.22, accent, 0.3);
      const sw = Math.max(1.2, w * 0.02);
      pill(ctx, cx - sw / 2, cy - h * 0.36, sw, h * 0.72, color, { sheen: 0.3 });
      const kr = Math.max(1.5, w * 0.034);
      pill(ctx, cx - kr, cy - h * 0.36 - kr, kr * 2, kr * 2, mix(color, accent, 0.2));
    },
  },
  'MemoWaveform',
);

export const memoWaveformMeta: LoaderMeta = {
  id: 'memo-waveform',
  name: 'Memo Waveform',
  category: 'waves-voice',
  renderer: 'canvas',
  dimension: '2d',
  description: 'A voice-memo waveform scrolls through a playhead, each bar swelling as it plays.',
  tags: ['waveform', 'voice', 'memo', 'playback', 'bars'],
  component: MemoWaveform,
};
