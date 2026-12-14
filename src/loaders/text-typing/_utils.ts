/** Deterministic hash of numbers -> [0,1). */
export const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453;
  return s - Math.floor(s);
};
/** Smooth bell bump centered at 0 with half-width w (cosine window). */
export const bump = (x: number, w = 1) => (Math.abs(x) >= w ? 0 : 0.5 + 0.5 * Math.cos((x / w) * Math.PI));

const cache = new WeakMap<Element, Map<string, Element[]>>();
/** Cached querySelectorAll for per-frame SVG updates (structure is static). */
export function qa<T extends Element = SVGElement>(root: Element, sel: string): T[] {
  let m = cache.get(root);
  if (!m) cache.set(root, (m = new Map()));
  let r = m.get(sel);
  if (!r || (r.length && !r[0].isConnected)) m.set(sel, (r = Array.from(root.querySelectorAll(sel))));
  return r as T[];
}
export const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Inter, Helvetica, Arial, sans-serif';
export const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace';
