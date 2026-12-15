import type { LoaderMeta } from '../../lib';
import { sparkBloomMeta } from './SparkBloom';
import { botEyesMeta } from './BotEyes';
import { knotTieMeta } from './KnotTie';
import { gyroMeta } from './Gyro';
import { crystalMeta } from './Crystal';
import { magnetSnapMeta } from './MagnetSnap';
export * from './SparkBloom';
export * from './BotEyes';
export * from './KnotTie';
export * from './Gyro';
export * from './Crystal';
export * from './MagnetSnap';

export const signatureA: LoaderMeta[] = [sparkBloomMeta, botEyesMeta, knotTieMeta, gyroMeta, crystalMeta, magnetSnapMeta];
