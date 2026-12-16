import type { LoaderMeta } from '../../lib';
import { shapeShifterMeta } from './ShapeShifter';
import { squishFlipMeta } from './SquishFlip';
import { staggerSquaresMeta } from './StaggerSquares';
import { pillMorphMeta } from './PillMorph';
import { irisMeta } from './Iris';
import { pieSweepMeta } from './PieSweep';
import { octagramMeta } from './Octagram';
import { rollingSquareMeta } from './RollingSquare';
import { bendRingMeta } from './BendRing';
import { splitCircleMeta } from './SplitCircle';
import { discFlipMeta } from './DiscFlip';
import { glassRollMeta } from './GlassRoll';
import { twinDropsMeta } from './TwinDrops';
export * from './ShapeShifter';
export * from './SquishFlip';
export * from './StaggerSquares';
export * from './PillMorph';
export * from './Iris';
export * from './PieSweep';
export * from './Octagram';
export * from './RollingSquare';
export * from './BendRing';
export * from './SplitCircle';
export * from './DiscFlip';
export * from './GlassRoll';
export * from './TwinDrops';

export const geometricMorph: LoaderMeta[] = [
  shapeShifterMeta,
  splitCircleMeta,
  pieSweepMeta,
  octagramMeta,
  squishFlipMeta,
  irisMeta,
  pillMorphMeta,
  rollingSquareMeta,
  bendRingMeta,
  staggerSquaresMeta,
  discFlipMeta,
  glassRollMeta,
  twinDropsMeta,
];
