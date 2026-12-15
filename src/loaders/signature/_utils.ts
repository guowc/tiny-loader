import { TAU, clamp } from '../../lib';

/** (copied helper) Radius of a regular k-gon (circumradius 1, one vertex at angle `phi`) along direction `theta`. k <= 0 → circle. */
export function polyRadius(k: number, theta: number, phi = -Math.PI / 2) {
  if (k <= 0) return 1;
  const seg = TAU / k;
  let a = (theta - phi) % seg;
  if (a < 0) a += seg;
  return Math.cos(Math.PI / k) / Math.cos(a - Math.PI / k);
}

/** Polyline closed path. */
export function closedPath(pts: number[]) {
  let d = '';
  for (let i = 0; i < pts.length; i += 2) d += `${i ? 'L' : 'M'}${pts[i].toFixed(2)} ${pts[i + 1].toFixed(2)}`;
  return d + 'Z';
}

/** Ease out with a springy overshoot (back). */
export const easeOutBack = (t: number, s = 1.70158) => {
  const x = t - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
/** Ease in-out with overshoot at both ends. */
export const easeInOutBack = (t: number, s = 1.70158 * 1.525) =>
  t < 0.5
    ? (Math.pow(2 * t, 2) * ((s + 1) * 2 * t - s)) / 2
    : (Math.pow(2 * t - 2, 2) * ((s + 1) * (t * 2 - 2) + s) + 2) / 2;
/** Damped spring settle 0→1 (rises fast, overshoots once or twice, settles). */
export const spring = (t: number, k = 7, z = 0.32) => {
  t = clamp(t);
  if (t >= 1) return 1;
  return 1 - Math.exp(-z * k * t * 2) * Math.cos(k * t * Math.PI * 0.62 * 2);
};
/** Local 0..1 progress of window [a, a+d] inside a 0..1 phase. */
export const win = (p: number, a: number, d: number) => clamp((p - a) / d);

export function attrs(el: Element | null | undefined, o: Record<string, string | number>) {
  if (!el) return;
  for (const k in o) {
    const v = o[k];
    el.setAttribute(k, typeof v === 'number' ? (Math.round(v * 1000) / 1000).toString() : v);
  }
}
export const nodes = <T extends Element = SVGElement>(svg: SVGSVGElement, key: string) =>
  Array.from(svg.querySelectorAll<T>(`[data-${key}]`));
