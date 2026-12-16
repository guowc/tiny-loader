import type { LoaderMeta } from '../../lib';
import { sparkBloomMeta } from './SparkBloom';
import { botEyesMeta } from './BotEyes';
import { sigJellyButtonMeta } from './SigJellyButton';
import { sigToggleSwitchMeta } from './SigToggleSwitch';
import { crystalMeta } from './Crystal';
import { magnetSnapMeta } from './MagnetSnap';
export * from './SparkBloom';
export * from './BotEyes';
export * from './SigJellyButton';
export * from './SigToggleSwitch';
export * from './Crystal';
export * from './MagnetSnap';

export const signatureA: LoaderMeta[] = [sparkBloomMeta, botEyesMeta, sigJellyButtonMeta, sigToggleSwitchMeta, crystalMeta, magnetSnapMeta];
