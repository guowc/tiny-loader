import type { LoaderMeta } from '../../lib';
import { gradientArcMeta } from './GradientArc';
import { dualArcsMeta } from './DualArcs';
import { segmentCometMeta } from './SegmentComet';
import { conicCometMeta } from './ConicComet';
import { gyroRingsMeta } from './GyroRings';
import { dottedGapRingMeta } from './DottedGapRing';
import { orbitTrailRingMeta } from './OrbitTrailRing';
import { elasticBarMeta } from './ElasticBar';
import { fillUnwindMeta } from './FillUnwind';
import { pieSweepMeta } from './PieSweep';
import { helixRingMeta } from './HelixRing';
export * from './GradientArc';
export * from './DualArcs';
export * from './SegmentComet';
export * from './ConicComet';
export * from './GyroRings';
export * from './DottedGapRing';
export * from './OrbitTrailRing';
export * from './ElasticBar';
export * from './FillUnwind';
export * from './PieSweep';
export * from './HelixRing';
export const ringsProgress: LoaderMeta[] = [
  gradientArcMeta,
  dualArcsMeta,
  segmentCometMeta,
  conicCometMeta,
  gyroRingsMeta,
  dottedGapRingMeta,
  orbitTrailRingMeta,
  elasticBarMeta,
  fillUnwindMeta,
  pieSweepMeta,
  helixRingMeta,
];
