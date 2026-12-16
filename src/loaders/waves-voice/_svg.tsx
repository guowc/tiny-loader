/** SVG material helpers (v3 质感). Geometry is a unit sphere at the origin; place it with a transform. */

const arcD = (r: number, a0: number, a1: number) =>
  `M${(Math.cos(a0) * r).toFixed(3)} ${(Math.sin(a0) * r).toFixed(3)} A${r} ${r} 0 0 1 ${(Math.cos(a1) * r).toFixed(3)} ${(Math.sin(a1) * r).toFixed(3)}`;

/** Gradient defs for a glossy sphere of colour `base`. Ids: `${id}-b`, `${id}-s`, `${id}-h`. */
export function SphereDefs({ id, base }: { id: string; base: string }) {
  return (
    <>
      <radialGradient id={`${id}-b`} cx="0.5" cy="0.5" r="0.62" fx="0.32" fy="0.28">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
        <stop offset="0.38" stopColor={base} />
        <stop offset="1" stopColor={base} />
      </radialGradient>
      <radialGradient id={`${id}-s`} cx="0.42" cy="0.38" r="0.7">
        <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
        <stop offset="1" stopColor="#000000" stopOpacity="0.5" />
      </radialGradient>
      <radialGradient id={`${id}-h`}>
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
    </>
  );
}

/** Unit glossy sphere: body gradient, shade, rim light, specular. Wrap in a <g transform="translate(x y) scale(r)">. */
export function UnitSphere({ id }: { id: string }) {
  return (
    <>
      <circle r="1" fill={`url(#${id}-b)`} />
      <circle r="1" fill={`url(#${id}-s)`} />
      <path d={arcD(0.88, Math.PI * 1.05, Math.PI * 1.55)} fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.1" strokeLinecap="round" />
      <ellipse cx="-0.36" cy="-0.42" rx="0.34" ry="0.21" transform="rotate(-38 -0.36 -0.42)" fill={`url(#${id}-h)`} />
    </>
  );
}
