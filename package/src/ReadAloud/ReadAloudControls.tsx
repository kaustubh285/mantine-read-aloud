import { ActionIcon, Progress } from '@mantine/core';
import React from 'react';
import { ReadAloudContextValue, useReadAloudContext } from './ReadAloud.context';

export type ReadAloudControlsProps = React.ComponentProps<'div'>;

function Icon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="60%"
      height="60%"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={path} />
    </svg>
  );
}

const PLAY_PATH = 'M8 5v14l11-7z';
const PAUSE_PATH = 'M7 5h3v14H7zM14 5h3v14h-3z';
const STOP_PATH = 'M6 6h12v12H6z';

function getStatusText(ctx: ReadAloudContextValue) {
  const { status, labels, loadProgress, currentSentenceIndex, sentences, error } = ctx;
  const sentence = currentSentenceIndex + 1;
  const total = sentences.length;

  switch (status) {
    case 'loading': {
      const loaded = loadProgress?.loadedBytes ?? 0;
      const totalBytes = loadProgress?.totalBytes;
      return labels.loading(totalBytes ? Math.round((loaded / totalBytes) * 100) : null);
    }
    case 'playing':
      return sentence > 0 ? labels.playing(sentence, total) : labels.loading(null);
    case 'paused':
      return labels.paused(Math.max(sentence, 1), total);
    case 'ended':
      return labels.ended;
    case 'error':
      return labels.error(error?.message ?? '');
    default:
      return '';
  }
}

/** Play, pause and stop buttons, a progress bar and a screen reader status. Use inside `<ReadAloud>`. */
export function ReadAloudControls({ className, style, ...others }: ReadAloudControlsProps) {
  const ctx = useReadAloudContext();
  const { status, progress, labels, getStyles, play, pause, stop } = ctx;
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';

  let toggleLabel = labels.play;
  if (isPlaying) {
    toggleLabel = labels.pause;
  } else if (isPaused) {
    toggleLabel = labels.resume;
  }

  return (
    <div {...getStyles('controls', { className, style })} {...others}>
      <ActionIcon
        {...getStyles('control')}
        variant="default"
        size="lg"
        aria-label={toggleLabel}
        loading={status === 'loading'}
        onClick={() => {
          void (isPlaying ? pause() : play());
        }}
      >
        <Icon path={isPlaying ? PAUSE_PATH : PLAY_PATH} />
      </ActionIcon>

      <ActionIcon
        {...getStyles('control')}
        variant="default"
        size="lg"
        aria-label={labels.stop}
        disabled={status === 'idle'}
        onClick={stop}
      >
        <Icon path={STOP_PATH} />
      </ActionIcon>

      <Progress {...getStyles('progress')} value={progress * 100} size="sm" aria-hidden="true" />

      <div {...getStyles('status')} role="status" aria-live="polite">
        {getStatusText(ctx)}
      </div>
    </div>
  );
}

ReadAloudControls.displayName = 'ReadAloudControls';
