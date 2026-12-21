import type { AudioBufferLike, AudioBufferSourceLike, AudioContextLike } from '../core/audio';
import type { LoadProgress, ReadAloudEngine, SynthesisResult, VoiceSpec } from '../core/types';

export interface FakeEngineOptions {
  /** Sample rate of the generated audio, `22050` by default */
  sampleRate?: number;

  /** Seconds of audio generated per character of text, `0.06` by default */
  secondsPerCharacter?: number;

  /** Delay before `load()` resolves, in ms. `0` (the default) resolves on the next microtask. */
  loadDelayMs?: number;

  /** Delay before `synthesize()` resolves, in ms. `0` (the default) resolves on the next microtask. */
  synthesizeDelayMs?: number;

  /** Makes `load()` reject with this error */
  loadError?: Error;

  /** Makes `synthesize()` reject for sentences that include this string */
  failOnText?: string;
}

export interface FakeEngine extends ReadAloudEngine {
  /** Record of calls, for tests */
  readonly calls: {
    load: VoiceSpec[];
    synthesize: { sentence: string; speed?: number }[];
    dispose: number;
  };
}

const wait = (ms: number) =>
  ms > 0 ? new Promise<void>((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

/**
 * In-memory engine that returns silent audio sized to the text. It downloads nothing, so it is
 * useful for tests, Storybook and docs demos while no real engine is configured.
 */
export function createFakeEngine(options: FakeEngineOptions = {}): FakeEngine {
  const {
    sampleRate = 22050,
    secondsPerCharacter = 0.06,
    loadDelayMs = 0,
    synthesizeDelayMs = 0,
    loadError,
    failOnText,
  } = options;

  const calls: FakeEngine['calls'] = { load: [], synthesize: [], dispose: 0 };

  return {
    calls,

    async load({ voice, onProgress }) {
      calls.load.push(voice);
      const total = voice.sizeBytes;
      const report = (progress: LoadProgress) => onProgress?.(progress);

      report({ phase: 'download', loadedBytes: 0, totalBytes: total });
      await wait(loadDelayMs / 2);
      report({ phase: 'download', loadedBytes: total, totalBytes: total });
      report({ phase: 'initialize', loadedBytes: total, totalBytes: total });
      await wait(loadDelayMs / 2);

      if (loadError) {
        throw loadError;
      }
    },

    async synthesize(sentence, opts): Promise<SynthesisResult> {
      calls.synthesize.push({ sentence, speed: opts?.speed });
      await wait(synthesizeDelayMs);

      if (failOnText !== undefined && sentence.includes(failOnText)) {
        throw new Error(`Fake engine failed on: ${sentence}`);
      }

      const speed = opts?.speed && opts.speed > 0 ? opts.speed : 1;
      const seconds = (sentence.length * secondsPerCharacter) / speed;
      return { pcm: new Float32Array(Math.max(1, Math.round(seconds * sampleRate))), sampleRate };
    },

    dispose() {
      calls.dispose += 1;
    },
  };
}

export interface FakeAudioSource extends AudioBufferSourceLike {
  started: boolean;
  stopped: boolean;

  /** Simulates the end of playback */
  finish: () => void;
}

export interface FakeAudioContext extends AudioContextLike {
  state: 'running' | 'suspended' | 'closed';

  /** Every source created, in order */
  sources: FakeAudioSource[];

  /** Finishes the most recently started source that is still playing */
  finishCurrent: () => void;
}

/**
 * Minimal AudioContext for tests (jsdom has no Web Audio API). Sources never end on their own:
 * call `finishCurrent()` to simulate the end of a chunk.
 */
export function createFakeAudioContext(): FakeAudioContext {
  const ctx: FakeAudioContext = {
    state: 'running',
    destination: {},
    sources: [],

    createBuffer(_channels, length): AudioBufferLike {
      const data = new Float32Array(length);
      return { getChannelData: () => data };
    },

    createBufferSource() {
      const source: FakeAudioSource = {
        buffer: null,
        onended: null,
        started: false,
        stopped: false,
        connect: () => undefined,
        disconnect: () => {},
        start() {
          source.started = true;
        },
        stop() {
          source.stopped = true;
        },
        finish() {
          if (!source.stopped) {
            source.stopped = true;
            source.onended?.({});
          }
        },
      };
      ctx.sources.push(source);
      return source;
    },

    finishCurrent() {
      const playing = ctx.sources.filter((s) => s.started && !s.stopped);
      playing[playing.length - 1]?.finish();
    },

    async suspend() {
      ctx.state = 'suspended';
    },

    async resume() {
      ctx.state = 'running';
    },

    async close() {
      ctx.state = 'closed';
    },
  };

  return ctx;
}
