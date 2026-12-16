import { useUid } from '../../lib';

/**
 * Shared SVG material layers (v3 质感 recipe). Every gradient is a colour-neutral white/black overlay in
 * objectBoundingBox units, so it shades any fill — including `currentColor` — painted underneath it.
 */
export type Mat = { shade: string; sphere: string; rim: string; hl: string; glass: string; soft: string; drop: string; bloom: string };

export function useMat(p: string): Mat {
  return {
    shade: useUid(`${p}-shade`),
    sphere: useUid(`${p}-sph`),
    rim: useUid(`${p}-rim`),
    hl: useUid(`${p}-hl`),
    glass: useUid(`${p}-glass`),
    soft: useUid(`${p}-soft`),
    drop: useUid(`${p}-drop`),
    bloom: useUid(`${p}-bloom`),
  };
}

export const url = (id: string) => `url(#${id})`;

export function MatDefs({ m, drop = 2.2, bloom = 3 }: { m: Mat; drop?: number; bloom?: number }) {
  return (
    <>
      {/* body: lit top-left, core shadow bottom-right */}
      <linearGradient id={m.shade} x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
        <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.6" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.5" />
      </linearGradient>
      {/* sphere: offset hotspot, terminator, dark limb */}
      <radialGradient id={m.sphere} cx="0.38" cy="0.34" r="0.7" fx="0.34" fy="0.28">
        <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
        <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.62" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.55" />
      </radialGradient>
      {/* rim light stroke: bright on the lit edge, fading round the back */}
      <linearGradient id={m.rim} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.28" />
      </linearGradient>
      {/* specular hotspot */}
      <radialGradient id={m.hl} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0.3" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      {/* glass: fresnel edges, clear middle */}
      <linearGradient id={m.glass} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
        <stop offset="0.22" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="0.7" stopColor="#fff" stopOpacity="0.02" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.16" />
      </linearGradient>
      <filter id={m.soft} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="1.1" />
      </filter>
      <filter id={m.bloom} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation={bloom} />
      </filter>
      {/* soft drop shadow under the hero, cast down-right from the key light */}
      <filter id={m.drop} x="-30%" y="-30%" width="160%" height="170%">
        <feGaussianBlur in="SourceAlpha" stdDeviation={drop} />
        <feOffset dx={drop * 0.45} dy={drop * 1.15} result="o" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.55" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </>
  );
}
