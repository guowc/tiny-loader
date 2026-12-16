import { SvgLoader, useUid, fract, easeInOutSine, clamp, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter, BodyStops, ShadowBlur, attrs, qa } from './_utils';

const L = 1.9;
const GROW = 0.42, HIT = 0.7;
const POOL = 80;

/** A drop swells from a spout, snaps free, falls and splashes into the pool — throwing a crown and a rebound droplet. */
export function DripSplash(props: LoaderProps) {
  const fid = useUid('drip-f');
  const gid = useUid('drip-g');
  const sid = useUid('drip-s');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        const u = fract(t / L);
        const drop = svg.querySelector('[data-drop]');
        const neck = svg.querySelector('[data-neck]');
        const lip = svg.querySelector('[data-lip]');
        // 1. swell & hang
        let cy: number, rx: number, ry: number, nry: number, ncy: number;
        if (u < GROW) {
          const g = easeInOutSine(u / GROW);
          const r = 2.5 + 4 * g;
          cy = 17 + r * 0.7 + 7 * g * g;
          rx = r * (1 - 0.06 * g);
          ry = r * (1 + 0.12 * g);
          ncy = (16 + cy) / 2;
          nry = (cy - 16) / 2;
        } else if (u < HIT) {
          // 2. free fall (accelerating), stretching with speed; the neck snaps back into the spout
          const f = (u - GROW) / (HIT - GROW);
          const y0 = 17 + 6.5 * 0.7 + 7;
          cy = y0 + (POOL + 2 - y0) * f * f;
          rx = 6.5 * (1 - 0.16 * f);
          ry = 6.5 * (1 + 0.32 * f);
          const snap = clamp(f * 3.5);
          nry = ((y0 - 16) / 2) * (1 - snap);
          ncy = 16 + nry;
        } else {
          // 3. swallowed by the pool
          cy = POOL + 5;
          rx = ry = 3;
          nry = 0;
          ncy = 16;
        }
        attrs(drop, { cy, rx, ry });
        attrs(neck, { cy: ncy, ry: Math.max(0.01, nry), rx: 2.4 });
        // spout recoils after the snap
        const rec = u > GROW && u < GROW + 0.25 ? Math.sin(((u - GROW) / 0.25) * Math.PI) : 0;
        attrs(lip, { height: 5.5 - 1.5 * rec });

        // splash
        const b = u >= HIT ? (u - HIT) / (1 - HIT) : 0;
        const bump = u >= HIT ? Math.sin(Math.PI * clamp(b / 0.4)) * (1 - 0.4 * b) : 0;
        attrs(svg.querySelector('[data-bump]'), { ry: 2 + 7 * bump, rx: 9 + 3 * bump });
        qa(svg, '[data-crown]').forEach((c, i) => {
          const s = clamp(b / 0.8);
          const dir = i ? 1 : -1;
          attrs(c, { cx: 50 + dir * 24 * s, cy: POOL + 3 - 26 * 4 * s * (1 - s), r: 3.4 * (1 - 0.25 * Math.sin(Math.PI * s)) });
        });
        const q = clamp((b - 0.3) / 0.6);
        attrs(svg.querySelector('[data-rebound]'), { cy: POOL + 3 - 22 * 4 * q * (1 - q), r: 3.6 * (b > 0.3 && b < 0.95 ? 1 : 0.6) });
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <linearGradient id={gid} x1="30" y1="8" x2="70" y2="92" gradientUnits="userSpaceOnUse">
              <BodyStops color={color} accent={accent} />
            </linearGradient>
            <GooGlowFilter id={fid} blur={2.6} glow={4} glowColor={accent} glowOpacity={0.45} bump={2.2} />
            <ShadowBlur id={sid} blur={2} />
          </defs>
          <ellipse cx="50" cy={POOL + 11} rx="32" ry="2.6" fill="#000" opacity="0.4" filter={`url(#${sid})`} />
          <rect x="38" y="9" width="24" height="7" rx="3.5" fill={color} opacity="0.9" />
          <g filter={`url(#${fid})`} fill={`url(#${gid})`}>
            <rect data-lip="" x="41" y="12" width="18" height="5" rx="2.5" />
            <ellipse data-neck="" cx="50" cy="16" rx="2.4" ry="0.01" />
            <ellipse data-drop="" cx="50" cy="20" rx="3" ry="3" />
            <rect x="16" y={POOL} width="68" height="9" rx="4.5" />
            <ellipse data-bump="" cx="50" cy={POOL + 1} rx="9" ry="2" />
            <circle data-crown="" cx="50" cy={POOL + 3} r="3" />
            <circle data-crown="" cx="50" cy={POOL + 3} r="3" />
            <circle data-rebound="" cx="50" cy={POOL + 3} r="3" />
          </g>
        </>
      )}
    </SvgLoader>
  );
}

export const dripSplashMeta: LoaderMeta = {
  id: 'fluid-drip-splash',
  name: 'Drip Splash',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'A drop swells, snaps free and splashes into a pool, throwing a crown and a rebound droplet.',
  tags: ['drip', 'drop', 'splash', 'goo', 'liquid'],
  component: DripSplash,
};
