import { SvgLoader, useUid, pingPong, type LoaderMeta, type LoaderProps } from '../../lib';
import { GooGlowFilter } from './_utils';

const BUBBLES = [
  { r: 8, ph: 0.0, per: 4.8, x: -2 },
  { r: 6.4, ph: 0.4, per: 4.0, x: 4 },
  { r: 7, ph: 0.72, per: 5.6, x: 0 },
];
const TOP = 22, BOT = 78;

/** Lava-lamp wax bubbles rise, stretch and melt back into the pools. */
export function LavaLamp(props: LoaderProps) {
  const id = useUid('lava');
  return (
    <SvgLoader
      {...props}
      onFrame={(t, _dt, svg) => {
        svg.querySelectorAll<SVGCircleElement>('[data-b]').forEach((c, i) => {
          const b = BUBBLES[i];
          const u = pingPong(t / b.per + b.ph);
          const y = BOT - 4 - u * (BOT - TOP - 8);
          const x = 50 + b.x + 2.5 * Math.sin(t * 0.9 + i * 1.7);
          c.setAttribute('cx', x.toFixed(2));
          c.setAttribute('cy', y.toFixed(2));
          // squash at the pools, round in the middle
          const sq = 1 + 0.18 * Math.sin(Math.PI * u);
          c.setAttribute('r', (b.r * sq * 0.92).toFixed(2));
        });
        const wob = (k: number) => 1 + 0.08 * Math.sin(t * 1.3 + k);
        svg.querySelector('[data-pb]')!.setAttribute('rx', (17 * wob(0)).toFixed(2));
        svg.querySelector('[data-pt]')!.setAttribute('rx', (12 * wob(2)).toFixed(2));
      }}
    >
      {({ color, accent }) => (
        <>
          <defs>
            <GooGlowFilter id={`${id}-f`} blur={3} sharp={20} shift={-8} glow={3.5} glowColor={accent} glowOpacity={0.55} />
            <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="0" y2="20">
              <stop offset="0" stopColor={accent} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
            <clipPath id={`${id}-c`}>
              <rect x="31" y="12" width="38" height="76" rx="19" />
            </clipPath>
          </defs>
          <rect x="31" y="12" width="38" height="76" rx="19" fill={accent} fillOpacity={0.06} stroke={color} strokeOpacity={0.5} strokeWidth="2.8" />
          <g clipPath={`url(#${id}-c)`}>
            <g filter={`url(#${id}-f)`} fill={`url(#${id}-g)`}>
              <ellipse data-pb="" cx="50" cy={BOT + 6} rx="17" ry="9" />
              <ellipse data-pt="" cx="50" cy={TOP - 6} rx="12" ry="6" />
              {BUBBLES.map((_, i) => (
                <circle key={i} data-b="" cx="50" cy="50" r="5" />
              ))}
            </g>
          </g>
          <path d="M37 22 Q35 32 35.5 44" fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}
    </SvgLoader>
  );
}

export const lavaLampMeta: LoaderMeta = {
  id: 'lava-lamp',
  name: 'Lava Lamp',
  category: 'fluid-organic',
  renderer: 'svg',
  dimension: '2d',
  description: 'Lava-lamp wax bubbles rise, stretch and melt back into the pools.',
  tags: ['lava', 'goo', 'bubbles', 'liquid', 'retro'],
  component: LavaLamp,
};
