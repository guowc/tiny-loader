import type { LoaderMeta } from '../lib';
import { aiThinking } from './ai-thinking';
import { orbitParticles } from './orbit-particles';
import { wavesVoice } from './waves-voice';
import { geometricMorph } from './geometric-morph';
import { pseudo3d } from './pseudo-3d';
import { textTyping } from './text-typing';
import { gridMatrix } from './grid-matrix';
import { linesPaths } from './lines-paths';
import { fluidOrganic } from './fluid-organic';
import { ringsProgress } from './rings-progress';
import { generative } from './generative';
import { signature } from './signature';
export * from './ai-thinking';
export * from './orbit-particles';
export * from './waves-voice';
export * from './geometric-morph';
export * from './pseudo-3d';
export * from './text-typing';
export * from './grid-matrix';
export * from './lines-paths';
export * from './fluid-organic';
export * from './rings-progress';
export * from './generative';
export * from './signature';
export * from './categories';

export const loaders: LoaderMeta[] = [
  ...signature,
  ...aiThinking,
  ...orbitParticles,
  ...wavesVoice,
  ...geometricMorph,
  ...pseudo3d,
  ...textTyping,
  ...gridMatrix,
  ...linesPaths,
  ...fluidOrganic,
  ...ringsProgress,
  ...generative,
];
