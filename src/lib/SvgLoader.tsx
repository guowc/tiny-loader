import { useRef, type ReactNode } from 'react';
import type { LoaderProps } from './types';
import { useLoop } from './useLoop';
import { DEFAULT_ACCENT, DEFAULT_SIZE } from './createCanvasLoader';

export interface SvgCtx {
  color: string;
  accent: string;
  /** viewBox is always 0 0 100 100 */
  size: number;
}

/**
 * Wrapper for SVG loaders. Draw in a 100x100 viewBox.
 * `children` renders the static structure; `onFrame(t, dt, svg)` mutates attributes via refs/DOM each frame
 * (never setState per frame). Use `data-*` attributes or refs to find nodes.
 */
export function SvgLoader({
  size = DEFAULT_SIZE,
  color = 'currentColor',
  accent = DEFAULT_ACCENT,
  speed = 1,
  label = 'Loading',
  className,
  style,
  children,
  onFrame,
}: LoaderProps & {
  children: (c: SvgCtx) => ReactNode;
  onFrame?: (t: number, dt: number, svg: SVGSVGElement) => void;
}) {
  const ref = useRef<SVGSVGElement>(null);
  useLoop(
    ref,
    (t, dt) => {
      if (ref.current && onFrame) onFrame(t, dt, ref.current);
    },
    speed,
  );
  return (
    <svg
      ref={ref}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="progressbar"
      aria-label={label}
      aria-busy="true"
      className={className}
      style={{ display: 'block', overflow: 'visible', ...style }}
    >
      {children({ color, accent, size })}
    </svg>
  );
}

/** Stable unique id for gradients/filters inside one SVG instance. */
let uid = 0;
export const useUid = (prefix: string) => {
  const r = useRef<string>(null);
  if (!r.current) r.current = `${prefix}-${++uid}`;
  return r.current;
};
