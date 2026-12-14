import { clamp, type Vec3 } from '../../lib';

/** 0 = farthest, 1 = nearest, for a point whose z lies in [-r, r] (lib/project: negative z is closer). */
export const near01 = (z: number, r = 1) => clamp((r - z) / (2 * r));

/** Rotate around X, then Y, then Z. */
export function rotXYZ(p: Vec3, ax: number, ay: number, az = 0): Vec3 {
  let [x, y, z] = p;
  let c = Math.cos(ax), s = Math.sin(ax);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ay); s = Math.sin(ay);
  [x, z] = [x * c + z * s, -x * s + z * c];
  if (az) {
    c = Math.cos(az); s = Math.sin(az);
    [x, y] = [x * c - y * s, x * s + y * c];
  }
  return [x, y, z];
}

/** Set many attributes on an SVG element (numbers rounded to 3 decimals). */
export function attrs(el: Element, a: Record<string, number | string>) {
  for (const k in a) {
    const v = a[k];
    el.setAttribute(k, typeof v === 'number' ? (Math.round(v * 1000) / 1000).toString() : v);
  }
}

/** Collect elements by data attribute, cached on the svg node. */
export function nodes<T extends Element>(svg: SVGSVGElement, key: string): T[] {
  const cache = ((svg as unknown as { __p3d?: Record<string, Element[]> }).__p3d ??= {});
  return (cache[key] ??= Array.from(svg.querySelectorAll(`[data-${key}]`))) as T[];
}
