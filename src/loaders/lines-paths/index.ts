import type { LoaderMeta } from '../../lib';
import { infinitySnakeMeta } from './InfinitySnake';
import { trefoilDrawMeta } from './TrefoilDraw';
import { radialBurstMeta } from './RadialBurst';
import { scribbleCircleMeta } from './ScribbleCircle';
import { pendulumWaveMeta } from './PendulumWave';
import { stringArtMeta } from './StringArt';
import { spiralDrawMeta } from './SpiralDraw';
import { zigzagMarchMeta } from './ZigzagMarch';
import { ribbonTwistMeta } from './RibbonTwist';
import { squareChaseMeta } from './SquareChase';
export * from './InfinitySnake';
export * from './TrefoilDraw';
export * from './RadialBurst';
export * from './ScribbleCircle';
export * from './PendulumWave';
export * from './StringArt';
export * from './SpiralDraw';
export * from './ZigzagMarch';
export * from './RibbonTwist';
export * from './SquareChase';

export const linesPaths: LoaderMeta[] = [
  infinitySnakeMeta,
  trefoilDrawMeta,
  radialBurstMeta,
  scribbleCircleMeta,
  pendulumWaveMeta,
  stringArtMeta,
  spiralDrawMeta,
  zigzagMarchMeta,
  ribbonTwistMeta,
  squareChaseMeta,
];
