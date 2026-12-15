import type { LoaderMeta } from '../../lib';
import { gradientArcMeta } from './GradientArc';
import { segmentCometMeta } from './SegmentComet';
import { conicCometMeta } from './ConicComet';
import { elasticBarMeta } from './ElasticBar';
import { activityRingMeta } from './ActivityRing';
import { triArcMergeMeta } from './TriArcMerge';
import { chaseDotsMeta } from './ChaseDots';
import { cascadeArcsMeta } from './CascadeArcs';
import { ratchetArcMeta } from './RatchetArc';
import { clockHandsMeta } from './ClockHands';
import { hopRingMeta } from './HopRing';
import { squircleTraceMeta } from './SquircleTrace';
import { pendulumArcMeta } from './PendulumArc';
import { mirrorArcMeta } from './MirrorArc';
export * from './GradientArc';
export * from './SegmentComet';
export * from './ConicComet';
export * from './ElasticBar';
export * from './ActivityRing';
export * from './TriArcMerge';
export * from './ChaseDots';
export * from './CascadeArcs';
export * from './RatchetArc';
export * from './ClockHands';
export * from './HopRing';
export * from './SquircleTrace';
export * from './PendulumArc';
export * from './MirrorArc';
export const ringsProgress: LoaderMeta[] = [
  gradientArcMeta,
  segmentCometMeta,
  triArcMergeMeta,
  activityRingMeta,
  hopRingMeta,
  conicCometMeta,
  cascadeArcsMeta,
  chaseDotsMeta,
  ratchetArcMeta,
  squircleTraceMeta,
  pendulumArcMeta,
  mirrorArcMeta,
  clockHandsMeta,
  elasticBarMeta,
];
