import type { LoaderMeta } from '../../lib';
import { shimmerTextMeta } from './ShimmerText';
import { streamingLinesMeta } from './StreamingLines';
import { decodeGlyphsMeta } from './DecodeGlyphs';
import { liquidEllipsisMeta } from './LiquidEllipsis';
import { waveLettersMeta } from './WaveLetters';
import { skeletonShimmerMeta } from './SkeletonShimmer';
import { codeWriterMeta } from './CodeWriter';
import { ghostTokensMeta } from './GhostTokens';
import { glyphRainMeta } from './GlyphRain';
import { chatBubbleMeta } from './ChatBubble';
export * from './ShimmerText';
export * from './StreamingLines';
export * from './DecodeGlyphs';
export * from './LiquidEllipsis';
export * from './WaveLetters';
export * from './SkeletonShimmer';
export * from './CodeWriter';
export * from './GhostTokens';
export * from './GlyphRain';
export * from './ChatBubble';
export const textTyping: LoaderMeta[] = [
  shimmerTextMeta,
  streamingLinesMeta,
  decodeGlyphsMeta,
  liquidEllipsisMeta,
  waveLettersMeta,
  skeletonShimmerMeta,
  codeWriterMeta,
  ghostTokensMeta,
  glyphRainMeta,
  chatBubbleMeta,
];
