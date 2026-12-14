import type { LoaderMeta } from '../../lib';
import { neuralPulseMeta } from './NeuralPulse';
import { attentionMatrixMeta } from './AttentionMatrix';
import { tokenStreamMeta } from './TokenStream';
import { breathingOrbMeta } from './BreathingOrb';
import { reasoningChainMeta } from './ReasoningChain';
import { transformerLayersMeta } from './TransformerLayers';
import { sparkStarMeta } from './SparkStar';
import { embeddingConstellationMeta } from './EmbeddingConstellation';
import { thoughtTreeMeta } from './ThoughtTree';
import { diffusionDenoiseMeta } from './DiffusionDenoise';
export * from './NeuralPulse';
export * from './AttentionMatrix';
export * from './TokenStream';
export * from './BreathingOrb';
export * from './ReasoningChain';
export * from './TransformerLayers';
export * from './SparkStar';
export * from './EmbeddingConstellation';
export * from './ThoughtTree';
export * from './DiffusionDenoise';
export const aiThinking: LoaderMeta[] = [
  neuralPulseMeta,
  attentionMatrixMeta,
  tokenStreamMeta,
  breathingOrbMeta,
  reasoningChainMeta,
  transformerLayersMeta,
  sparkStarMeta,
  embeddingConstellationMeta,
  thoughtTreeMeta,
  diffusionDenoiseMeta,
];
