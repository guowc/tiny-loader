import { noise2, mix, TAU } from '../../lib';

/** SVG "goo" filter: blur then sharpen alpha so nearby shapes melt together. Units are viewBox units. */
export function GooFilter({ id, blur = 3.5, sharp = 18, shift = -7 }: { id: string; blur?: number; sharp?: number; shift?: number }) {
  return (
    <filter id={id} x="-10" y="-10" width="120" height="120" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" />
      <feColorMatrix in="b" mode="matrix" values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${sharp} ${shift}`} result="g" />
      <feComposite in="SourceGraphic" in2="g" operator="atop" />
    </filter>
  );
}

/** Smooth closed path through points (Catmull-Rom → cubic Bézier). pts = [x0,y0,x1,y1,...] */
export function closedSmoothPath(pts: ArrayLike<number>) {
  const n = pts.length / 2;
  const X = (i: number) => pts[((i + n) % n) * 2], Y = (i: number) => pts[((i + n) % n) * 2 + 1];
  let d = `M${X(0).toFixed(2)} ${Y(0).toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const c1x = X(i) + (X(i + 1) - X(i - 1)) / 6, c1y = Y(i) + (Y(i + 1) - Y(i - 1)) / 6;
    const c2x = X(i + 1) - (X(i + 2) - X(i)) / 6, c2y = Y(i + 1) - (Y(i + 2) - Y(i)) / 6;
    d += `C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${X(i + 1).toFixed(2)} ${Y(i + 1).toFixed(2)}`;
  }
  return d + 'Z';
}

/** Noise that loops seamlessly in time: samples 2D noise along a circle of radius `r`. period in seconds. */
export function loopNoise(seed: number, t: number, period: number, r = 1.2) {
  const a = (t / period) * TAU;
  return noise2(seed * 13.37 + Math.cos(a) * r, seed * 7.31 + Math.sin(a) * r);
}

/**
 * Liquid material layers, appended after a filter has produced `src` (the shape, coloured) .
 * Adds: inner shade on the far (bottom-right) edge, a crisp rim light on the lit (top-left) edge,
 * a true specular highlight from a blurred-alpha bump map, and an accent halo underneath.
 */
function MaterialLayers({
  src,
  glow,
  glowColor,
  glowOpacity,
  spec,
  bump,
  rim,
  shade,
  core,
  coreColor,
}: {
  src: string;
  core: number;
  coreColor: string;
  glow: number;
  glowColor: string;
  glowOpacity: number;
  spec: number;
  bump: number;
  rim: number;
  shade: number;
}) {
  return (
    <>
      {/* bump map → specular */}
      <feGaussianBlur in={src} stdDeviation={bump} result="bm" />
      <feSpecularLighting in="bm" surfaceScale={bump * 2.2} specularConstant={spec} specularExponent="28" lightingColor="#ffffff" result="sp">
        <feDistantLight azimuth="225" elevation="48" />
      </feSpecularLighting>
      <feComposite in="sp" in2={src} operator="in" result="spc" />
      {/* inner shade: far edge */}
      <feOffset in="bm" dx={-bump * 0.9} dy={-bump * 0.9} result="o1" />
      <feComposite in={src} in2="o1" operator="out" result="c1" />
      <feGaussianBlur in="c1" stdDeviation={bump * 0.45} result="c1b" />
      <feFlood floodColor="#05030c" floodOpacity={shade} />
      <feComposite in2="c1b" operator="in" result="sh0" />
      <feComposite in="sh0" in2={src} operator="in" result="sh" />
      {/* rim light: lit edge */}
      <feOffset in={src} dx="0.9" dy="0.9" result="o2" />
      <feComposite in={src} in2="o2" operator="out" result="c2" />
      <feFlood floodColor="#ffffff" floodOpacity={rim} />
      <feComposite in2="c2" operator="in" result="rm" />
      {/* inner light: translucent core glowing from within, sunk toward the bottom */}
      <feOffset in="bm" dx="0" dy={bump * 0.7} result="bo" />
      <feComponentTransfer in="bo" result="core0">
        <feFuncA type="linear" slope="3" intercept="-1.95" />
      </feComponentTransfer>
      <feGaussianBlur in="core0" stdDeviation={bump * 0.8} result="core1" />
      <feFlood floodColor={coreColor} floodOpacity={core} />
      <feComposite in2="core1" operator="in" result="core2" />
      <feComposite in="core2" in2={src} operator="in" result="cr" />
      {/* halo */}
      <feGaussianBlur in={src} stdDeviation={glow} result="gb" />
      <feFlood floodColor={glowColor} floodOpacity={glowOpacity} />
      <feComposite in2="gb" operator="in" result="halo" />
      <feMerge>
        <feMergeNode in="halo" />
        <feMergeNode in={src} />
        <feMergeNode in="cr" />
        <feMergeNode in="sh" />
        <feMergeNode in="rm" />
        <feMergeNode in="spc" />
      </feMerge>
    </>
  );
}

export interface MaterialOpts {
  glow?: number;
  glowColor: string;
  glowOpacity?: number;
  /** specular strength (0 = off) */
  spec?: number;
  /** bump softness in viewBox units — bigger = rounder, softer highlight */
  bump?: number;
  rim?: number;
  shade?: number;
  /** inner-light strength (translucency) */
  core?: number;
  coreColor?: string;
}

/**
 * Goo + glossy liquid material in one filter: blur → sharpen alpha (shapes melt together, crisp edge),
 * then specular highlight, rim light, inner shade and an accent halo. Units are viewBox units.
 */
export function GooGlowFilter({
  id,
  blur = 3,
  sharp = 20,
  shift = -8,
  glow = 4,
  glowColor,
  glowOpacity = 0.5,
  spec = 1.1,
  bump = 2.6,
  rim = 0.5,
  shade = 0.35,
  core = 0.35,
  coreColor = '#ffffff',
}: { id: string; blur?: number; sharp?: number; shift?: number } & MaterialOpts) {
  return (
    <filter id={id} x="-20" y="-20" width="140" height="140" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" />
      <feColorMatrix in="b" mode="matrix" values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${sharp} ${shift}`} result="goo0" />
      <feComposite in="SourceGraphic" in2="goo0" operator="atop" result="goo" />
      <MaterialLayers src="goo" glow={glow} glowColor={glowColor} glowOpacity={glowOpacity} spec={spec} bump={bump} rim={rim} shade={shade} core={core} coreColor={coreColor} />
    </filter>
  );
}

/** Glossy material for non-goo shapes (apply on an untransformed group so the light stays top-left). */
export function GlowFilter({
  id,
  glow = 4,
  glowColor,
  glowOpacity = 0.5,
  spec = 1.1,
  bump = 2.6,
  rim = 0.5,
  shade = 0.35,
  core = 0.3,
  coreColor = '#ffffff',
}: { id: string } & MaterialOpts) {
  return (
    <filter id={id} x="-20" y="-20" width="140" height="140" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
      <feOffset in="SourceGraphic" dx="0" dy="0" result="s0" />
      <MaterialLayers src="s0" glow={glow} glowColor={glowColor} glowOpacity={glowOpacity} spec={spec} bump={bump} rim={rim} shade={shade} core={core} coreColor={coreColor} />
    </filter>
  );
}

/** Soft contact shadow ellipse filter (blurred). */
export function ShadowBlur({ id, blur = 2 }: { id: string; blur?: number }) {
  return (
    <filter id={id} x="-20" y="-20" width="140" height="140" filterUnits="userSpaceOnUse">
      <feGaussianBlur stdDeviation={blur} />
    </filter>
  );
}

/** Liquid body stops: primary colour at the very lit edge → pale tint of the accent (lit side) → accent → deep shade (far side). */
export function BodyStops({ color, accent, light = 0.42, dark = 0.42 }: { color: string; accent: string; light?: number; dark?: number }) {
  return (
    <>
      <stop offset="0" stopColor={color} />
      <stop offset="0.16" stopColor={mix(accent, '#ffffff', light)} />
      <stop offset="0.5" stopColor={accent} />
      <stop offset="1" stopColor={mix(accent, '#0a0614', dark)} />
    </>
  );
}

/** querySelectorAll as an array. */
export const qa = <T extends Element = SVGElement>(root: Element, sel: string) => Array.from(root.querySelectorAll<T>(sel));

/** Set numeric attributes in one go. */
export function attrs(el: Element | null | undefined, a: Record<string, number | string>) {
  if (!el) return;
  for (const k in a) {
    const v = a[k];
    el.setAttribute(k, typeof v === 'number' ? v.toFixed(2) : v);
  }
}

/** easeOutBack-style overshoot. */
export const easeOutBack = (x: number, s = 1.7) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
/** Damped spring settle 0→1 with a wobble. */
export const springTo = (x: number, k = 7, f = 10) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-k * x) * Math.cos(f * x) * (1 - x));
