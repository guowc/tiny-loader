import type { LoaderMeta } from '../../lib';
import { shapeShifterMeta } from './ShapeShifter';
import { paperFoldMeta } from './PaperFold';
import { staggerSquaresMeta } from './StaggerSquares';
import { hexPetalsMeta } from './HexPetals';
import { irisMeta } from './Iris';
import { cubeUnfoldMeta } from './CubeUnfold';
import { octagramMeta } from './Octagram';
import { rollingSquareMeta } from './RollingSquare';
import { bendRingMeta } from './BendRing';
import { splitCircleMeta } from './SplitCircle';
import { discFlipMeta } from './DiscFlip';
import { focusFrameMeta } from './FocusFrame';
import { twinDropsMeta } from './TwinDrops';
export * from './ShapeShifter';
export * from './PaperFold';
export * from './StaggerSquares';
export * from './HexPetals';
export * from './Iris';
export * from './CubeUnfold';
export * from './Octagram';
export * from './RollingSquare';
export * from './BendRing';
export * from './SplitCircle';
export * from './DiscFlip';
export * from './FocusFrame';
export * from './TwinDrops';

export const geometricMorph: LoaderMeta[] = [
  shapeShifterMeta,
  splitCircleMeta,
  cubeUnfoldMeta,
  octagramMeta,
  paperFoldMeta,
  irisMeta,
  hexPetalsMeta,
  rollingSquareMeta,
  bendRingMeta,
  staggerSquaresMeta,
  discFlipMeta,
  focusFrameMeta,
  twinDropsMeta,
];
