import type { LoaderMeta } from '../../lib';
import { shimmerTextMeta } from './ShimmerText';
import { liquidEllipsisMeta } from './LiquidEllipsis';
import { ghostTokensMeta } from './GhostTokens';
import { caretStreamMeta } from './CaretStream';
import { chatBubbleMeta } from './ChatBubble';
import { skeletonShimmerMeta } from './SkeletonShimmer';
import { asteriskThinkMeta } from './AsteriskThink';
import { selectSweepMeta } from './SelectSweep';
import { braceBreathMeta } from './BraceBreath';
import { tokenOdometerMeta } from './TokenOdometer';
import { chatStackMeta } from './ChatStack';
import { tokenDropMeta } from './TokenDrop';
import { keycapPressMeta } from './KeycapPress';
export * from './ShimmerText';
export * from './LiquidEllipsis';
export * from './GhostTokens';
export * from './CaretStream';
export * from './ChatBubble';
export * from './SkeletonShimmer';
export * from './AsteriskThink';
export * from './SelectSweep';
export * from './BraceBreath';
export * from './TokenOdometer';
export * from './ChatStack';
export * from './TokenDrop';
export * from './KeycapPress';
export const textTyping: LoaderMeta[] = [
  shimmerTextMeta,
  liquidEllipsisMeta,
  ghostTokensMeta,
  caretStreamMeta,
  chatBubbleMeta,
  skeletonShimmerMeta,
  asteriskThinkMeta,
  selectSweepMeta,
  braceBreathMeta,
  tokenOdometerMeta,
  chatStackMeta,
  tokenDropMeta,
  keycapPressMeta,
];
