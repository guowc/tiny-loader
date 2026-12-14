import type { LoaderMeta } from '../../lib';
import { atomOrbitMeta } from './AtomOrbit';
import { cometChaseMeta } from './CometChase';
import { vortexFunnelMeta } from './VortexFunnel';
import { binaryStarsMeta } from './BinaryStars';
import { swarmRingMeta } from './SwarmRing';
import { keplerOrbitsMeta } from './KeplerOrbits';
import { fireflySwarmMeta } from './FireflySwarm';
import { spirographTrailMeta } from './SpirographTrail';
import { clockworkRingsMeta } from './ClockworkRings';
import { galaxyStreamMeta } from './GalaxyStream';
export * from './AtomOrbit';
export * from './CometChase';
export * from './VortexFunnel';
export * from './BinaryStars';
export * from './SwarmRing';
export * from './KeplerOrbits';
export * from './FireflySwarm';
export * from './SpirographTrail';
export * from './ClockworkRings';
export * from './GalaxyStream';

export const orbitParticles: LoaderMeta[] = [
  atomOrbitMeta,
  cometChaseMeta,
  vortexFunnelMeta,
  binaryStarsMeta,
  swarmRingMeta,
  keplerOrbitsMeta,
  fireflySwarmMeta,
  spirographTrailMeta,
  clockworkRingsMeta,
  galaxyStreamMeta,
];
