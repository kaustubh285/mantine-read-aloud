import { useStyles } from '@mantine/core';
import { createContext, useContext } from 'react';
import type { UseReadAloudReturnValue } from '../hooks/use-read-aloud';
import type { ReadAloudFactory } from './ReadAloud';

export interface ReadAloudLabels {
  /** Play button label */
  play: string;

  /** Pause button label */
  pause: string;

  /** Play button label while paused */
  resume: string;

  /** Stop button label */
  stop: string;

  /** Status while the voice loads; `percent` is `null` when the size is unknown */
  loading: (percent: number | null) => string;

  /** Status while reading */
  playing: (sentence: number, total: number) => string;

  /** Status while paused */
  paused: (sentence: number, total: number) => string;

  /** Status after the last sentence */
  ended: string;

  /** Status after an error */
  error: (message: string) => string;
}

export const DEFAULT_READ_ALOUD_LABELS: ReadAloudLabels = {
  play: 'Read aloud',
  pause: 'Pause reading',
  resume: 'Resume reading',
  stop: 'Stop reading',
  loading: (percent) => (percent === null ? 'Loading voice' : `Loading voice, ${percent}%`),
  playing: (sentence, total) => `Reading sentence ${sentence} of ${total}`,
  paused: (sentence, total) => `Paused at sentence ${sentence} of ${total}`,
  ended: 'Finished reading',
  error: (message) => `Could not read aloud: ${message}`,
};

export type ReadAloudGetStyles = ReturnType<typeof useStyles<ReadAloudFactory>>;

export interface ReadAloudContextValue extends UseReadAloudReturnValue {
  getStyles: ReadAloudGetStyles;
  labels: ReadAloudLabels;
}

export const ReadAloudContext = createContext<ReadAloudContextValue | null>(null);

export function useReadAloudContext(): ReadAloudContextValue {
  const ctx = useContext(ReadAloudContext);
  if (!ctx) {
    throw new Error('ReadAloud.Controls and ReadAloud.Text must be used inside <ReadAloud>');
  }
  return ctx;
}
