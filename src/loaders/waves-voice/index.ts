import type { LoaderMeta } from '../../lib';
import { voiceEqualizerMeta } from './VoiceEqualizer';
import { siriWavesMeta } from './SiriWaves';
import { audioRingMeta } from './AudioRing';
import { lissajousScopeMeta } from './LissajousScope';
import { voiceRipplesMeta } from './VoiceRipples';
import { wavePacketMeta } from './WavePacket';
import { dotWaveMeta } from './DotWave';
import { radialSpectrumMeta } from './RadialSpectrum';
import { ecgPulseMeta } from './EcgPulse';
import { waveTerrainMeta } from './WaveTerrain';
export * from './VoiceEqualizer';
export * from './SiriWaves';
export * from './AudioRing';
export * from './LissajousScope';
export * from './VoiceRipples';
export * from './WavePacket';
export * from './DotWave';
export * from './RadialSpectrum';
export * from './EcgPulse';
export * from './WaveTerrain';

export const wavesVoice: LoaderMeta[] = [
  voiceEqualizerMeta,
  siriWavesMeta,
  audioRingMeta,
  lissajousScopeMeta,
  voiceRipplesMeta,
  wavePacketMeta,
  dotWaveMeta,
  radialSpectrumMeta,
  ecgPulseMeta,
  waveTerrainMeta,
];
