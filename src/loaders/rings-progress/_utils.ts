import { clamp, smoothstep, lerp } from '../../lib';

/** Set many attributes (numbers rounded to 3 decimals). */
export function attrs(el: Element, a: Record<string, number | string>) {
  for (const k in a) {
    const v = a[k];
    el.setAttribute(k, typeof v === 'number' ? (Math.round(v * 1000) / 1000).toString() : v);
  }
}

/** Elements by data attribute, cached on the svg node. */
export function q<T extends Element = SVGElement>(svg: SVGSVGElement, key: string): T[] {
  const cache = ((svg as unknown as { __rp?: Record<string, Element[]> }).__rp ??= {});
  return (cache[key] ??= Array.from(svg.querySelectorAll(`[data-${key}]`))) as T[];
}

/**
 * Draw an arc on a <circle pathLength=100> that starts at 12 o'clock (rotate(-90) on the element).
 * start/len in turns (0..1 = full circle; start may be any real number).
 */
export function arc(el: Element, start: number, len: number) {
  const L = clamp(len, 0.0005, 0.9995) * 100;
  const s = start - Math.floor(start);
  el.setAttribute('stroke-dasharray', `${L.toFixed(3)} ${(100 - L).toFixed(3)}`);
  el.setAttribute('stroke-dashoffset', `${(-s * 100).toFixed(3)}`);
}

/** Damped spring 0 -> 1 with overshoot, landing exactly at 1 when t = 1. */
export function spring(t: number, k = 5.5, w = 2.6) {
  t = clamp(t);
  const s = 1 - Math.exp(-k * t) * Math.cos(w * Math.PI * t);
  return lerp(s, 1, smoothstep(0.75, 1, t));
}

/** easeOutBack overshoot. */
export const easeOutBack = (t: number, s = 1.70158) => {
  t = clamp(t) - 1;
  return t * t * ((s + 1) * t + s) + 1;
};
