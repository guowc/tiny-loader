import type { LoaderMeta } from '../../lib';
import { sigHourglassMeta } from './SigHourglass';
import { sigDotsCheckMeta } from './SigDotsCheck';
import { sigCompassMeta } from './SigCompass';
import { sigFoldingFanMeta } from './SigFoldingFan';
import { sigIdeaBulbMeta } from './SigIdeaBulb';
import { sigTurningPageMeta } from './SigTurningPage';
export * from './SigHourglass';
export * from './SigDotsCheck';
export * from './SigCompass';
export * from './SigFoldingFan';
export * from './SigIdeaBulb';
export * from './SigTurningPage';

export const signatureB: LoaderMeta[] = [
  sigHourglassMeta,
  sigDotsCheckMeta,
  sigCompassMeta,
  sigFoldingFanMeta,
  sigIdeaBulbMeta,
  sigTurningPageMeta,
];
