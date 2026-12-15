import type { LoaderMeta } from '../../lib';
import { voiceEqualizerMeta } from './VoiceEqualizer';
import { wavePacketMeta } from './WavePacket';
import { dotWaveMeta } from './DotWave';
import { bounceWaveMeta } from './BounceWave';
import { assistantLobesMeta } from './AssistantLobes';
import { micPulseMeta } from './MicPulse';
import { haloSpectrumMeta } from './HaloSpectrum';
import { memoWaveformMeta } from './MemoWaveform';
import { listeningPillMeta } from './ListeningPill';
import { ecgPulseMeta } from './EcgPulse';
import { assistantDotsMeta } from './AssistantDots';
import { soundArcsMeta } from './SoundArcs';
import { pluckedStringMeta } from './PluckedString';
export * from './VoiceEqualizer';
export * from './WavePacket';
export * from './DotWave';
export * from './BounceWave';
export * from './AssistantLobes';
export * from './MicPulse';
export * from './HaloSpectrum';
export * from './MemoWaveform';
export * from './ListeningPill';
export * from './EcgPulse';
export * from './AssistantDots';
export * from './SoundArcs';
export * from './PluckedString';

export const wavesVoice: LoaderMeta[] = [
  voiceEqualizerMeta,
  wavePacketMeta,
  dotWaveMeta,
  bounceWaveMeta,
  assistantLobesMeta,
  micPulseMeta,
  haloSpectrumMeta,
  memoWaveformMeta,
  listeningPillMeta,
  ecgPulseMeta,
  assistantDotsMeta,
  soundArcsMeta,
  pluckedStringMeta,
];
