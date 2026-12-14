import { TAU } from '../../lib';

/** Radius of a regular k-gon (circumradius 1, one vertex at angle `phi`) along direction `theta`. k <= 0 → circle. */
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
