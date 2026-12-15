import type { CSSProperties, ComponentType } from 'react';

/** Props shared by every loader. */
export interface LoaderProps {
  /** Rendered width & height in CSS px. Default 96. */
  size?: number;
  /** Primary color. Defaults to the element's `currentColor`. */
  color?: string;
  /** Secondary / highlight color. Default '#8b5cf6'. */
  accent?: string;
  /** Speed multiplier. 1 = normal, 2 = twice as fast. */
  speed?: number;
  /** Accessible label. Default 'Loading'. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export type CategoryId =
  | 'signature'
  | 'ai-thinking'
  | 'orbit-particles'
  | 'waves-voice'
  | 'geometric-morph'
  | 'pseudo-3d'
  | 'text-typing'
  | 'grid-matrix'
  | 'lines-paths'
  | 'fluid-organic'
  | 'rings-progress'
  | 'generative';

export interface LoaderMeta {
  /** kebab-case, unique */
  id: string;
  /** Display name, Title Case */
  name: string;
  category: CategoryId;
  renderer: 'canvas' | 'svg';
  dimension: '2d' | 'pseudo-3d';
  /** one short sentence */
  description: string;
  tags: string[];
  component: ComponentType<LoaderProps>;
}

export interface Frame {
  /** context already scaled for DPR; draw in CSS px */
  ctx: CanvasRenderingContext2D;
  /** seconds since start, already multiplied by speed */
  t: number;
  /** delta seconds since last frame, multiplied by speed (clamped to 0.1) */
  dt: number;
  /** size in CSS px (canvas is square) */
  w: number;
  h: number;
  color: string;
  accent: string;
}
