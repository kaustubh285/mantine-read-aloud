export { ReadAloud } from './ReadAloud/ReadAloud';
export type {
  ReadAloudProps,
  ReadAloudFactory,
  ReadAloudStylesNames,
  ReadAloudCssVariables,
} from './ReadAloud/ReadAloud';
export { ReadAloudControls } from './ReadAloud/ReadAloudControls';
export type { ReadAloudControlsProps } from './ReadAloud/ReadAloudControls';
export { ReadAloudText } from './ReadAloud/ReadAloudText';
export type { ReadAloudTextProps } from './ReadAloud/ReadAloudText';
export { DEFAULT_READ_ALOUD_LABELS } from './ReadAloud/ReadAloud.context';
export type { ReadAloudLabels } from './ReadAloud/ReadAloud.context';

export { useReadAloud } from './hooks/use-read-aloud';
export type { UseReadAloudOptions, UseReadAloudReturnValue } from './hooks/use-read-aloud';

export { createFakeEngine, createFakeAudioContext } from './engines/fake';
export type { FakeEngine, FakeEngineOptions, FakeAudioContext, FakeAudioSource } from './engines/fake';

export * from './core';
