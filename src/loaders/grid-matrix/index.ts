import type { LoaderMeta } from '../../lib';
import { gridRippleMeta } from './GridRipple';
import { lifeGliderMeta } from './LifeGlider';
import { scanMatrixMeta } from './ScanMatrix';
import { gridSnakeMeta } from './GridSnake';
import { gridDiagonalWaveMeta } from './GridDiagonalWave';
import { isoTileCascadeMeta } from './IsoTileCascade';
import { slidingPuzzleMeta } from './SlidingPuzzle';
import { gridKeypadMeta } from './GridKeypad';
import { gridTileFlipMeta } from './GridTileFlip';
import { gridGatherMeta } from './GridGather';
import { gridDominoWaveMeta } from './GridDominoWave';
import { gridBlockDropMeta } from './GridBlockDrop';
import { gridPixelMorphMeta } from './GridPixelMorph';
export * from './GridRipple';
export * from './LifeGlider';
export * from './ScanMatrix';
export * from './GridSnake';
export * from './GridDiagonalWave';
export * from './IsoTileCascade';
export * from './SlidingPuzzle';
export * from './GridKeypad';
export * from './GridTileFlip';
export * from './GridGather';
export * from './GridDominoWave';
export * from './GridBlockDrop';
export * from './GridPixelMorph';

export const gridMatrix: LoaderMeta[] = [
  gridRippleMeta,
  lifeGliderMeta,
  scanMatrixMeta,
  gridSnakeMeta,
  gridDiagonalWaveMeta,
  isoTileCascadeMeta,
  slidingPuzzleMeta,
  gridKeypadMeta,
  gridTileFlipMeta,
  gridGatherMeta,
  gridDominoWaveMeta,
  gridBlockDropMeta,
  gridPixelMorphMeta,
];
