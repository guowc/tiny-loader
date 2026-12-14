import type { LoaderMeta } from '../../lib';
import { gridDiagonalWaveMeta } from './GridDiagonalWave';
import { gridRippleMeta } from './GridRipple';
import { lifeGliderMeta } from './LifeGlider';
import { gridSnakeMeta } from './GridSnake';
import { scanMatrixMeta } from './ScanMatrix';
import { halftoneOrbMeta } from './HalftoneOrb';
import { isoTileCascadeMeta } from './IsoTileCascade';
import { splitFlapMeta } from './SplitFlap';
import { checkerMorphMeta } from './CheckerMorph';
import { slidingPuzzleMeta } from './SlidingPuzzle';
export * from './GridDiagonalWave';
export * from './GridRipple';
export * from './LifeGlider';
export * from './GridSnake';
export * from './ScanMatrix';
export * from './HalftoneOrb';
export * from './IsoTileCascade';
export * from './SplitFlap';
export * from './CheckerMorph';
export * from './SlidingPuzzle';

export const gridMatrix: LoaderMeta[] = [
  gridDiagonalWaveMeta,
  gridRippleMeta,
  lifeGliderMeta,
  gridSnakeMeta,
  scanMatrixMeta,
  halftoneOrbMeta,
  isoTileCascadeMeta,
  splitFlapMeta,
  checkerMorphMeta,
  slidingPuzzleMeta,
];
