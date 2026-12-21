import { AudioContextLike, createBrowserAudioContext, playChunk, PlayingChunk } from './audio';
import { SentenceSpan, splitSentences } from './split-sentences';
import type { LoadProgress, ReadAloudEngine, SynthesisResult, VoiceSpec } from './types';
import { DEFAULT_VOICE } from './voices';

export type ReadAloudStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

export interface ReadAloudState {
  /** Current playback status */
  status: ReadAloudStatus;

  /** Text being read. `sentences` offsets always point into this string. */
  text: string;

  /** Sentences of `text`, with offsets into it */
  sentences: SentenceSpan[];

  /** Index of the sentence being spoken, `-1` when none */
  currentSentenceIndex: number;

  /** Share of sentences finished, from `0` to `1` */
  progress: number;

  /** Latest voice loading progress, `null` before loading starts */
  loadProgress: LoadProgress | null;

  /** Last error, set when `status` is `'error'` */
  error: Error | null;
}

export interface ReadAloudControllerOptions {
  /** Speech engine. The caller owns it and is responsible for calling `engine.dispose()` */
  engine: ReadAloudEngine;

  /** Voice to load, `EN_US_LJSPEECH_MEDIUM` by default */
  voice?: VoiceSpec;

  /** Speech speed multiplier passed to the engine, `1` by default */
  speed?: number;

  /** Text to read */
  text?: string;

  /** Creates the AudioContext. Called inside `play()` only, so it runs from a user gesture. */
  createAudioContext?: () => AudioContextLike;
}

export interface ReadAloudController {
  getSnapshot: () => ReadAloudState;
  subscribe: (listener: () => void) => () => void;
  setText: (text: string) => void;
  setOptions: (options: Pick<ReadAloudControllerOptions, 'engine' | 'voice' | 'speed'>) => void;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  stop: () => void;
  dispose: () => void;
}

const toError = (value: unknown) => (value instanceof Error ? value : new Error(String(value)));

const noop = () => {};

/** Initial state for a text, also used as the server snapshot */
export function getInitialReadAloudState(text = ''): ReadAloudState {
  return {
    status: 'idle',
    text,
    sentences: splitSentences(text),
    currentSentenceIndex: -1,
    progress: 0,
    loadProgress: null,
    error: null,
  };
}

/**
 * Framework-free playback controller. Splits text into sentences, synthesizes them one at a time
 * through the engine, and plays them in order. The next sentence is synthesized while the current
 * one plays. Nothing here runs until `play()` is called.
 */
export function createReadAloudController(
  initialOptions: ReadAloudControllerOptions
): ReadAloudController {
  let engine = initialOptions.engine;
  let voice = initialOptions.voice ?? DEFAULT_VOICE;
  let speed = initialOptions.speed ?? 1;
  let text = initialOptions.text ?? '';
  const createAudioContext = initialOptions.createAudioContext ?? createBrowserAudioContext;

  let state = getInitialReadAloudState(text);
  const listeners = new Set<() => void>();

  let ctx: AudioContextLike | null = null;
  let loaded: { engine: ReadAloudEngine; voiceId: string } | null = null;
  let currentChunk: PlayingChunk | null = null;
  let runId = 0;

  const setState = (patch: Partial<ReadAloudState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };

  const isLoaded = () => loaded !== null && loaded.engine === engine && loaded.voiceId === voice.id;

  const stopPlayback = () => {
    runId += 1;
    currentChunk?.stop();
    currentChunk = null;
  };

  const fail = (run: number, error: unknown) => {
    if (run !== runId) {
      return;
    }
    stopPlayback();
    setState({ status: 'error', error: toError(error), currentSentenceIndex: -1 });
  };

  const synthesize = (sentence: string): Promise<SynthesisResult> => {
    const result = engine.synthesize(sentence, { speed });
    // Prefetched results may be abandoned after stop(); keep their rejections handled
    result.catch(noop);
    return result;
  };

  const runPipeline = async (run: number, audio: AudioContextLike) => {
    const { sentences } = state;
    const total = sentences.length;
    let pending = synthesize(sentences[0].text);

    for (let index = 0; index < total; index += 1) {
      const result = await pending;
      if (run !== runId) {
        return;
      }

      if (index + 1 < total) {
        pending = synthesize(sentences[index + 1].text);
      }

      setState({
        status: state.status === 'paused' ? 'paused' : 'playing',
        currentSentenceIndex: index,
        progress: index / total,
      });

      currentChunk = playChunk(audio, result.pcm, result.sampleRate);
      await currentChunk.ended;
      if (run !== runId) {
        return;
      }
      currentChunk = null;
      setState({ progress: (index + 1) / total });
    }

    setState({ status: 'ended', currentSentenceIndex: -1, progress: 1 });
  };

  const play = async () => {
    if (state.status === 'loading' || state.status === 'playing') {
      return;
    }

    if (state.status === 'paused') {
      await resume();
      return;
    }

    if (state.sentences.length === 0) {
      return;
    }

    stopPlayback();
    const run = runId;

    try {
      // Create or resume the AudioContext before any await, so it runs inside the user gesture
      if (!ctx) {
        ctx = createAudioContext();
      }
      const resumed = ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
      const audio = ctx;

      setState({
        status: isLoaded() ? 'playing' : 'loading',
        error: null,
        currentSentenceIndex: -1,
        progress: 0,
      });

      await resumed;

      if (!isLoaded()) {
        const loadingEngine = engine;
        const loadingVoice = voice;
        await loadingEngine.load({
          voice: loadingVoice,
          onProgress: (loadProgress) => {
            if (run === runId) {
              setState({ loadProgress });
            }
          },
        });
        // Record the load even if this run was cancelled meanwhile, so the voice is not loaded twice
        loaded = { engine: loadingEngine, voiceId: loadingVoice.id };
        if (run !== runId) {
          return;
        }
      }

      await runPipeline(run, audio);
    } catch (error) {
      fail(run, error);
    }
  };

  const pause = async () => {
    if (state.status !== 'playing' || !ctx) {
      return;
    }
    setState({ status: 'paused' });
    try {
      await ctx.suspend();
    } catch (error) {
      fail(runId, error);
    }
  };

  async function resume() {
    if (state.status !== 'paused' || !ctx) {
      return;
    }
    setState({ status: 'playing' });
    try {
      await ctx.resume();
    } catch (error) {
      fail(runId, error);
    }
  }

  const stop = () => {
    stopPlayback();
    if (state.status !== 'idle' || state.currentSentenceIndex !== -1) {
      setState({ status: 'idle', currentSentenceIndex: -1, progress: 0 });
    }
  };

  const setText = (nextText: string) => {
    if (nextText === text) {
      return;
    }
    text = nextText;
    stopPlayback();
    setState({ ...getInitialReadAloudState(text), loadProgress: state.loadProgress });
  };

  const setOptions: ReadAloudController['setOptions'] = (options) => {
    if (options.speed !== undefined) {
      // Applies from the next synthesized sentence
      speed = options.speed;
    }

    const nextVoice = options.voice ?? DEFAULT_VOICE;
    if (options.engine !== engine || nextVoice.id !== voice.id) {
      engine = options.engine;
      voice = nextVoice;
      stop();
    }
  };

  /**
   * Stops playback and closes the AudioContext. The controller stays usable: the next `play()`
   * creates a new AudioContext. This keeps it safe under React StrictMode, which unmounts and
   * remounts effects in development.
   */
  const dispose = () => {
    stop();
    ctx?.close().catch(noop);
    ctx = null;
  };

  return {
    getSnapshot: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setText,
    setOptions,
    play,
    pause,
    resume,
    stop,
    dispose,
  };
}
