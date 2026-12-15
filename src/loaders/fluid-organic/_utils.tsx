import { noise2, TAU } from '../../lib';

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
 * Goo + glow in one filter: blur → sharpen alpha (shapes melt together, crisp edge), then a soft
 * accent-tinted halo of the merged shape is laid underneath. Units are viewBox units.
 */
export function GooGlowFilter({
  id,
  blur = 3,
  sharp = 20,
  shift = -8,
  glow = 4,
  glowColor,
  glowOpacity = 0.55,
}: {
  id: string;
  blur?: number;
  sharp?: number;
  shift?: number;
  glow?: number;
  glowColor: string;
  glowOpacity?: number;
}) {
  return (
    <filter id={id} x="-20" y="-20" width="140" height="140" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" />
      <feColorMatrix in="b" mode="matrix" values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${sharp} ${shift}`} result="goo" />
      <feGaussianBlur in="goo" stdDeviation={glow} result="gb" />
      <feFlood floodColor={glowColor} floodOpacity={glowOpacity} result="fl" />
      <feComposite in="fl" in2="gb" operator="in" result="halo" />
      <feMerge>
        <feMergeNode in="halo" />
        <feMergeNode in="goo" />
      </feMerge>
    </filter>
  );
}

/** Soft halo only (for non-goo shapes): blurred, accent-tinted copy under the source. */
export function GlowFilter({ id, glow = 4, glowColor, glowOpacity = 0.5 }: { id: string; glow?: number; glowColor: string; glowOpacity?: number }) {
  return (
    <filter id={id} x="-20" y="-20" width="140" height="140" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation={glow} result="gb" />
      <feFlood floodColor={glowColor} floodOpacity={glowOpacity} result="fl" />
      <feComposite in="fl" in2="gb" operator="in" result="halo" />
      <feMerge>
        <feMergeNode in="halo" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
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
