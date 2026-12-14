import type { LoaderMeta } from '../../lib';
import { polygonMorphMeta } from './PolygonMorph';
import { origamiFoldMeta } from './OrigamiFold';
import { penroseTrianglesMeta } from './PenroseTriangles';
import { hexBloomMeta } from './HexBloom';
import { squircleBreathMeta } from './SquircleBreath';
import { tangramAssembleMeta } from './TangramAssemble';
import { starMorphMeta } from './StarMorph';
import { reuleauxRollMeta } from './ReuleauxRoll';
import { squareTunnelMeta } from './SquareTunnel';
import { splitCircleMeta } from './SplitCircle';
export * from './PolygonMorph';
export * from './OrigamiFold';
export * from './PenroseTriangles';
export * from './HexBloom';
export * from './SquircleBreath';
export * from './TangramAssemble';
export * from './StarMorph';
export * from './ReuleauxRoll';
export * from './SquareTunnel';
export * from './SplitCircle';

export const geometricMorph: LoaderMeta[] = [
  polygonMorphMeta,
  origamiFoldMeta,
  penroseTrianglesMeta,
  hexBloomMeta,
  squircleBreathMeta,
  tangramAssembleMeta,
  starMorphMeta,
  reuleauxRollMeta,
  squareTunnelMeta,
  splitCircleMeta,
];
