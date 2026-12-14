import { useEffect, useRef } from 'react';
import type { Frame, LoaderProps } from './types';
import { useLoop } from './useLoop';
import { rng } from './math';

export const DEFAULT_ACCENT = '#8b5cf6';
export const DEFAULT_SIZE = 96;

export interface CanvasLoaderSpec<S> {
  /** Called once per size change. Use `rand` (seeded) for deterministic randomness. */
  init?: (args: { w: number; h: number; rand: () => number }) => S;
  /** Called every frame. The canvas is cleared before each call unless `persist` is true. */
  draw: (f: Frame, state: S) => void;
  /** Don't clear between frames (for trails — clear yourself with a translucent fill or destination-out). */
  persist?: boolean;
  seed?: number;
}

/** Build a React canvas loader component from a draw function. */
export function createCanvasLoader<S = undefined>(spec: CanvasLoaderSpec<S>, displayName?: string) {
  function CanvasLoader({ size = DEFAULT_SIZE, color, accent = DEFAULT_ACCENT, speed = 1, label = 'Loading', className, style }: LoaderProps) {
    const ref = useRef<HTMLCanvasElement>(null);
    const stateRef = useRef<S | undefined>(undefined);
    const colorRef = useRef('#ffffff');
    const propsRef = useRef({ color, accent });
    propsRef.current = { color, accent };

    useEffect(() => {
      const c = ref.current;
      if (!c) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(size * dpr);
      c.height = Math.round(size * dpr);
      colorRef.current = getComputedStyle(c).color || '#ffffff';
      stateRef.current = spec.init?.({ w: size, h: size, rand: rng(spec.seed ?? 7) });
    }, [size]);

    useLoop(
      ref,
      (t, dt) => {
        const c = ref.current;
        if (!c) return;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        const dpr = c.width / size;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (!spec.persist) ctx.clearRect(0, 0, size, size);
        ctx.save();
        spec.draw(
          { ctx, t, dt, w: size, h: size, color: propsRef.current.color ?? colorRef.current, accent: propsRef.current.accent },
          stateRef.current as S,
        );
        ctx.restore();
      },
      speed,
    );

    return (
      <canvas
        ref={ref}
        role="progressbar"
        aria-label={label}
        aria-busy="true"
        className={className}
        style={{ width: size, height: size, display: 'block', ...style }}
      />
    );
  }
  CanvasLoader.displayName = displayName ?? 'CanvasLoader';
  return CanvasLoader;
}
