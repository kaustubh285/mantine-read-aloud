export type {
  ReadAloudEngine,
  VoiceSpec,
  VoiceLicense,
  VoiceAttribution,
  LoadProgress,
  PhonemeTiming,
  SynthesisResult,
} from './types';
export { EN_US_LJSPEECH_MEDIUM, DEFAULT_VOICE } from './voices';
export { splitSentences } from './split-sentences';
export type { SentenceSpan } from './split-sentences';
export { createBrowserAudioContext, playChunk } from './audio';
export type {
  AudioContextLike,
  AudioBufferLike,
  AudioBufferSourceLike,
  PlayingChunk,
} from './audio';
export { createReadAloudController, getInitialReadAloudState } from './controller';
export type {
  ReadAloudController,
  ReadAloudControllerOptions,
  ReadAloudState,
  ReadAloudStatus,
} from './controller';
