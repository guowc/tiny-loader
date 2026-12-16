import type { LoaderMeta } from '../../lib';
import { voiceEqualizerMeta } from './VoiceEqualizer';
import { wavePacketMeta } from './WavePacket';
import { dotWaveMeta } from './DotWave';
import { bounceWaveMeta } from './BounceWave';
import { assistantLobesMeta } from './AssistantLobes';
import { micPulseMeta } from './MicPulse';
import { glassCapsuleMeta } from './GlassCapsule';
import { memoWaveformMeta } from './MemoWaveform';
import { listeningPillMeta } from './ListeningPill';
import { voiceBlobMeta } from './VoiceBlob';
import { assistantDotsMeta } from './AssistantDots';
import { soundArcsMeta } from './SoundArcs';
import { pluckedStringMeta } from './PluckedString';
export * from './VoiceEqualizer';
export * from './WavePacket';
export * from './DotWave';
export * from './BounceWave';
export * from './AssistantLobes';
export * from './MicPulse';
export * from './GlassCapsule';
export * from './MemoWaveform';
export * from './ListeningPill';
export * from './VoiceBlob';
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
  glassCapsuleMeta,
  memoWaveformMeta,
  listeningPillMeta,
  voiceBlobMeta,
  assistantDotsMeta,
  soundArcsMeta,
  pluckedStringMeta,
];
