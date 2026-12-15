import type { LoaderMeta } from '../../lib';
import { tumblingCubeMeta } from './TumblingCube';
import { geodesicBloomMeta } from './GeodesicBloom';
import { doubleHelixMeta } from './DoubleHelix';
import { coinFlipMeta } from './CoinFlip';
import { mobiusLoopMeta } from './MobiusLoop';
import { crystalGemMeta } from './CrystalGem';
import { flipTilesMeta } from './FlipTiles';
import { cubeBloomMeta } from './CubeBloom';
import { bounceBall3dMeta } from './BounceBall3D';
import { layerStackMeta } from './LayerStack';
import { carouselOrbsMeta } from './CarouselOrbs';
import { prismRollMeta } from './PrismRoll';
import { dropRipple3dMeta } from './DropRipple3D';
import { torusSpinMeta } from './TorusSpin';
import { cubeTwistMeta } from './CubeTwist';
export * from './TumblingCube';
export * from './GeodesicBloom';
export * from './DoubleHelix';
export * from './CoinFlip';
export * from './MobiusLoop';
export * from './CrystalGem';
export * from './FlipTiles';
export * from './CubeBloom';
export * from './BounceBall3D';
export * from './LayerStack';
export * from './CarouselOrbs';
export * from './PrismRoll';
export * from './DropRipple3D';
export * from './TorusSpin';
export * from './CubeTwist';

export const pseudo3d: LoaderMeta[] = [
  tumblingCubeMeta,
  geodesicBloomMeta,
  doubleHelixMeta,
  coinFlipMeta,
  mobiusLoopMeta,
  crystalGemMeta,
  flipTilesMeta,
  cubeBloomMeta,
  bounceBall3dMeta,
  layerStackMeta,
  carouselOrbsMeta,
  prismRollMeta,
  dropRipple3dMeta,
  torusSpinMeta,
  cubeTwistMeta,
];
