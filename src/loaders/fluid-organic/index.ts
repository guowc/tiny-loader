import type { LoaderMeta } from '../../lib';
import { metaballsMeta } from './Metaballs';
import { noiseBlobMeta } from './NoiseBlob';
import { lavaLampMeta } from './LavaLamp';
import { inkDropMeta } from './InkDrop';
import { jellyfishMeta } from './Jellyfish';
import { mitosisMeta } from './Mitosis';
import { liquidFillMeta } from './LiquidFill';
import { smokeWispsMeta } from './SmokeWisps';
import { petalBloomMeta } from './PetalBloom';
import { gooeyChainMeta } from './GooeyChain';
export * from './Metaballs';
export * from './NoiseBlob';
export * from './LavaLamp';
export * from './InkDrop';
export * from './Jellyfish';
export * from './Mitosis';
export * from './LiquidFill';
export * from './SmokeWisps';
export * from './PetalBloom';
export * from './GooeyChain';

export const fluidOrganic: LoaderMeta[] = [
  metaballsMeta,
  noiseBlobMeta,
  lavaLampMeta,
  inkDropMeta,
  jellyfishMeta,
  mitosisMeta,
  liquidFillMeta,
  smokeWispsMeta,
  petalBloomMeta,
  gooeyChainMeta,
];
