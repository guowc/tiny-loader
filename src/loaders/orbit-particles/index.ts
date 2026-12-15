import type { LoaderMeta } from '../../lib';
import { atomOrbitMeta } from './AtomOrbit';
import { keplerSlingshotMeta } from './KeplerSlingshot';
import { cometTrioMeta } from './CometTrio';
import { binaryWaltzMeta } from './BinaryWaltz';
import { orreryAlignMeta } from './OrreryAlign';
import { tidalMoonMeta } from './TidalMoon';
import { spiralInfallMeta } from './SpiralInfall';
import { threeBodyEightMeta } from './ThreeBodyEight';
import { quantumLeapMeta } from './QuantumLeap';
import { moonEclipseMeta } from './MoonEclipse';
import { marbleLoopMeta } from './MarbleLoop';
import { carouselHopMeta } from './CarouselHop';
import { ringedPlanetMeta } from './RingedPlanet';
export * from './AtomOrbit';
export * from './KeplerSlingshot';
export * from './CometTrio';
export * from './BinaryWaltz';
export * from './OrreryAlign';
export * from './TidalMoon';
export * from './SpiralInfall';
export * from './ThreeBodyEight';
export * from './QuantumLeap';
export * from './MoonEclipse';
export * from './MarbleLoop';
export * from './CarouselHop';
export * from './RingedPlanet';

export const orbitParticles: LoaderMeta[] = [
  atomOrbitMeta,
  keplerSlingshotMeta,
  cometTrioMeta,
  binaryWaltzMeta,
  orreryAlignMeta,
  tidalMoonMeta,
  spiralInfallMeta,
  threeBodyEightMeta,
  quantumLeapMeta,
  moonEclipseMeta,
  marbleLoopMeta,
  carouselHopMeta,
  ringedPlanetMeta,
];
