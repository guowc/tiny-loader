import type { LoaderMeta } from '../../lib';
import { tumblingCubeMeta } from './TumblingCube';
import { tesseractMeta } from './Tesseract';
import { coinFlipMeta } from './CoinFlip';
import { doubleHelixMeta } from './DoubleHelix';
import { geodesicBloomMeta } from './GeodesicBloom';
import { dotGlobeMeta } from './DotGlobe';
import { torusKnotTraceMeta } from './TorusKnotTrace';
import { warpTunnelMeta } from './WarpTunnel';
import { horizonGridMeta } from './HorizonGrid';
import { mobiusLoopMeta } from './MobiusLoop';
import { cubeStaircaseMeta } from './CubeStaircase';
import { particleNovaMeta } from './ParticleNova';
export * from './TumblingCube';
export * from './Tesseract';
export * from './CoinFlip';
export * from './DoubleHelix';
export * from './GeodesicBloom';
export * from './DotGlobe';
export * from './TorusKnotTrace';
export * from './WarpTunnel';
export * from './HorizonGrid';
export * from './MobiusLoop';
export * from './CubeStaircase';
export * from './ParticleNova';

export const pseudo3d: LoaderMeta[] = [
  tesseractMeta,
  dotGlobeMeta,
  tumblingCubeMeta,
  torusKnotTraceMeta,
  geodesicBloomMeta,
  doubleHelixMeta,
  warpTunnelMeta,
  mobiusLoopMeta,
  coinFlipMeta,
  horizonGridMeta,
  cubeStaircaseMeta,
  particleNovaMeta,
];
