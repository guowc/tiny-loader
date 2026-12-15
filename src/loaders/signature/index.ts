import type { LoaderMeta } from '../../lib';
import { signatureA } from './groupA';
import { signatureB } from './groupB';
export const signature: LoaderMeta[] = [...signatureA, ...signatureB];
export * from './groupA';
export * from './groupB';
