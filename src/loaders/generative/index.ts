import type { LoaderMeta } from '../../lib';
import { fractalTreeMeta } from './FractalTree';
import { sierpinskiZoomMeta } from './SierpinskiZoom';
import { phyllotaxisBloomMeta } from './PhyllotaxisBloom';
import { truchetWeaveMeta } from './TruchetWeave';
import { rhodoneaTraceMeta } from './RhodoneaTrace';
import { hilbertCurveMeta } from './HilbertCurve';
import { kochBloomMeta } from './KochBloom';
import { fourierEpicyclesMeta } from './FourierEpicycles';
import { topoRingsMeta } from './TopoRings';
import { goldenSpiralMeta } from './GoldenSpiral';
import { superformulaMorphMeta } from './SuperformulaMorph';
import { pursuitWhirlMeta } from './PursuitWhirl';
import { diameterDanceMeta } from './DiameterDance';
export * from './FractalTree';
export * from './SierpinskiZoom';
export * from './PhyllotaxisBloom';
export * from './TruchetWeave';
export * from './RhodoneaTrace';
export * from './HilbertCurve';
export * from './KochBloom';
export * from './FourierEpicycles';
export * from './TopoRings';
export * from './GoldenSpiral';
export * from './SuperformulaMorph';
export * from './PursuitWhirl';
export * from './DiameterDance';
export const generative: LoaderMeta[] = [
  fractalTreeMeta,
  sierpinskiZoomMeta,
  phyllotaxisBloomMeta,
  truchetWeaveMeta,
  rhodoneaTraceMeta,
  hilbertCurveMeta,
  kochBloomMeta,
  fourierEpicyclesMeta,
  topoRingsMeta,
  goldenSpiralMeta,
  superformulaMorphMeta,
  pursuitWhirlMeta,
  diameterDanceMeta,
];
