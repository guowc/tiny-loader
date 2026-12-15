import { createCanvasLoader, alpha, mix, clamp, noise2, smoothstep, TAU, type LoaderMeta } from '../../lib';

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
        ctx.strokeStyle = played
          ? mix(accent, color, 0.15 * (1 - near), edge * (0.9 + 0.1 * near))
          : alpha(color, edge * (0.35 + 0.6 * near));
        ctx.beginPath();
        ctx.moveTo(x, cy - hh);
        ctx.lineTo(x, cy + hh);
        ctx.stroke();
      }
      // playhead
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.2);
      g.addColorStop(0, alpha(accent, 0.3));
      g.addColorStop(1, alpha(accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(cx - w * 0.2, cy - w * 0.2, w * 0.4, w * 0.4);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy - h * 0.36, Math.max(1, w * 0.025), 0, TAU);
      ctx.fill();
      ctx.strokeStyle = alpha(color, 0.85);
      ctx.lineWidth = Math.max(0.8, w * 0.012);
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 0.36);
      ctx.lineTo(cx, cy + h * 0.36);
      ctx.stroke();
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
