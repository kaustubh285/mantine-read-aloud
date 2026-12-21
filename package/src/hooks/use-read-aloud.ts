import { useEffect, useState, useSyncExternalStore } from 'react';
import type { AudioContextLike } from '../core/audio';
import { createReadAloudController, ReadAloudState } from '../core/controller';
import type { SentenceSpan } from '../core/split-sentences';
import type { ReadAloudEngine, VoiceSpec } from '../core/types';

export interface UseReadAloudOptions {
  /** Text to read aloud */
  text: string;

  /** Speech engine. You own it: call `engine.dispose()` when you no longer need it. */
  engine: ReadAloudEngine;

  /** Voice to load on first play, `EN_US_LJSPEECH_MEDIUM` by default */
  voice?: VoiceSpec;

  /** Speech speed multiplier, `1` by default. Changes apply from the next sentence. */
  speed?: number;

  /** Advanced: creates the AudioContext. Used by tests; called inside `play()` only. */
  createAudioContext?: () => AudioContextLike;
}

export interface UseReadAloudReturnValue extends ReadAloudState {
  /** Sentence being spoken, `null` when none */
  currentSentence: SentenceSpan | null;

  /** Starts reading from the first sentence, or resumes when paused. Call it from a user gesture. */
  play: () => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  stop: () => void;
}

/**
 * Headless read-aloud hook. Safe to render on the server: nothing touches `window` during render,
 * and the AudioContext is only created when `play()` is called.
 */
export function useReadAloud(options: UseReadAloudOptions): UseReadAloudReturnValue {
  const { text, engine, voice, speed = 1, createAudioContext } = options;

  const [controller] = useState(() =>
    createReadAloudController({ text, engine, voice, speed, createAudioContext })
  );

  useEffect(() => {
    controller.setText(text);
  }, [controller, text]);

  useEffect(() => {
    controller.setOptions({ engine, voice, speed });
  }, [controller, engine, voice, speed]);

  useEffect(() => () => controller.dispose(), [controller]);

  const state = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot
  );

  return {
    ...state,
    currentSentence: state.sentences[state.currentSentenceIndex] ?? null,
    play: controller.play,
    pause: controller.pause,
    resume: controller.resume,
    stop: controller.stop,
  };
}
