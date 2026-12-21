/**
 * Message types for the future engine worker. The worker will be created with
 * `new Worker(new URL('./worker.js', import.meta.url))` so bundlers include it without config.
 * Types only for now: no worker is built until an engine is chosen.
 */
import type { LoadProgress, PhonemeTiming, VoiceSpec } from '../core/types';

export type WorkerRequest =
  | { type: 'load'; id: number; voice: VoiceSpec }
  | { type: 'synthesize'; id: number; sentence: string; speed?: number }
  | { type: 'dispose' };

export type WorkerResponse =
  | { type: 'progress'; id: number; progress: LoadProgress }
  | { type: 'loaded'; id: number }
  | {
      type: 'synthesized';
      id: number;
      pcm: Float32Array;
      sampleRate: number;
      timings?: PhonemeTiming[];
    }
  | { type: 'error'; id: number; message: string };
