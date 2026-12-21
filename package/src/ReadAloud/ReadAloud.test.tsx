import { render, screen, tests } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import { createFakeAudioContext, createFakeEngine, FakeAudioContext } from '../engines/fake';
import { ReadAloud, ReadAloudProps, ReadAloudStylesNames } from './ReadAloud';

const TEXT = 'First sentence. Second sentence.';

const defaultProps: ReadAloudProps = {
  text: TEXT,
  engine: createFakeEngine(),
  createAudioContext: createFakeAudioContext,
};

const flush = () =>
  act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });

function renderPlayer() {
  const contexts: FakeAudioContext[] = [];
  const createAudioContext = () => {
    const ctx = createFakeAudioContext();
    contexts.push(ctx);
    return ctx;
  };
  render(
    <ReadAloud text={TEXT} engine={createFakeEngine()} createAudioContext={createAudioContext} />
  );
  return { contexts };
}

describe('ReadAloud', () => {
  tests.itSupportsSystemProps<ReadAloudProps, ReadAloudStylesNames>({
    component: ReadAloud,
    props: defaultProps,
    styleProps: true,
    extend: true,
    variant: true,
    size: true,
    classes: true,
    refType: HTMLDivElement,
    displayName: 'ReadAloud',
    stylesApiSelectors: ['root', 'controls', 'control', 'progress', 'status', 'text', 'sentence'],
  });

  it('renders the text unchanged, one span per sentence', () => {
    const { container } = render(<ReadAloud {...defaultProps} />);
    expect(container.querySelector('.mantine-ReadAloud-text')?.textContent).toBe(TEXT);
    expect(container.querySelectorAll('.mantine-ReadAloud-sentence')).toHaveLength(2);
  });

  it('renders labeled buttons and an aria-live status', () => {
    render(<ReadAloud {...defaultProps} />);
    expect(screen.getByRole('button', { name: 'Read aloud' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stop reading' })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('plays, highlights the current sentence and announces progress', async () => {
    const { contexts } = renderPlayer();

    fireEvent.click(screen.getByRole('button', { name: 'Read aloud' }));
    await flush();

    expect(screen.getByRole('button', { name: 'Pause reading' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Reading sentence 1 of 2');
    expect(screen.getByText('First sentence.')).toHaveAttribute('data-active');
    expect(screen.getByText('Second sentence.')).not.toHaveAttribute('data-active');

    act(() => contexts[0].finishCurrent());
    await flush();
    expect(screen.getByText('Second sentence.')).toHaveAttribute('data-active');
    expect(screen.getByRole('status')).toHaveTextContent('Reading sentence 2 of 2');
  });

  it('pauses, resumes and stops from the buttons', async () => {
    renderPlayer();

    fireEvent.click(screen.getByRole('button', { name: 'Read aloud' }));
    await flush();

    fireEvent.click(screen.getByRole('button', { name: 'Pause reading' }));
    await flush();
    expect(screen.getByRole('status')).toHaveTextContent('Paused at sentence 1 of 2');

    fireEvent.click(screen.getByRole('button', { name: 'Resume reading' }));
    await flush();
    expect(screen.getByRole('button', { name: 'Pause reading' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Stop reading' }));
    await flush();
    expect(screen.getByRole('button', { name: 'Read aloud' })).toBeInTheDocument();
    expect(screen.getByText('First sentence.')).not.toHaveAttribute('data-active');
  });

  it('supports custom labels', () => {
    render(<ReadAloud {...defaultProps} labels={{ play: 'Listen' }} />);
    expect(screen.getByRole('button', { name: 'Listen' })).toBeInTheDocument();
  });

  it('supports a custom layout with compound parts', () => {
    const { container } = render(
      <ReadAloud {...defaultProps}>
        <ReadAloud.Text />
      </ReadAloud>
    );
    expect(container.querySelector('.mantine-ReadAloud-text')).toBeInTheDocument();
    expect(container.querySelector('.mantine-ReadAloud-controls')).not.toBeInTheDocument();
  });
});
