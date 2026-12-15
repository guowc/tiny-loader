import type { LoaderMeta } from '../../lib';
import { gridRippleMeta } from './GridRipple';
import { lifeGliderMeta } from './LifeGlider';
import { scanMatrixMeta } from './ScanMatrix';
import { gridSnakeMeta } from './GridSnake';
import { gridDiagonalWaveMeta } from './GridDiagonalWave';
import { isoTileCascadeMeta } from './IsoTileCascade';
import { slidingPuzzleMeta } from './SlidingPuzzle';
import { gridDotSwellMeta } from './GridDotSwell';
import { gridTileFlipMeta } from './GridTileFlip';
import { gridGatherMeta } from './GridGather';
import { gridDominoWaveMeta } from './GridDominoWave';
import { gridBlockDropMeta } from './GridBlockDrop';
import { gridQuarterTurnMeta } from './GridQuarterTurn';
export * from './GridRipple';
export * from './LifeGlider';
export * from './ScanMatrix';
export * from './GridSnake';
export * from './GridDiagonalWave';
export * from './IsoTileCascade';
export * from './SlidingPuzzle';
export * from './GridDotSwell';
export * from './GridTileFlip';
export * from './GridGather';
export * from './GridDominoWave';
export * from './GridBlockDrop';
export * from './GridQuarterTurn';

export const gridMatrix: LoaderMeta[] = [
  gridRippleMeta,
  lifeGliderMeta,
  scanMatrixMeta,
  gridSnakeMeta,
  gridDiagonalWaveMeta,
  isoTileCascadeMeta,
  slidingPuzzleMeta,
  gridDotSwellMeta,
  gridTileFlipMeta,
  gridGatherMeta,
  gridDominoWaveMeta,
  gridBlockDropMeta,
  gridQuarterTurnMeta,
];
