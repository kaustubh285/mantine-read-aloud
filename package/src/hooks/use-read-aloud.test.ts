import { act, renderHook } from '@testing-library/react';
import { createFakeAudioContext, createFakeEngine, FakeAudioContext } from '../engines/fake';
import { useReadAloud, UseReadAloudOptions } from './use-read-aloud';

const flush = () =>
  act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });

function setup(initial: Partial<UseReadAloudOptions> = {}) {
  const engine = createFakeEngine();
  const contexts: FakeAudioContext[] = [];
  const createAudioContext = jest.fn(() => {
    const ctx = createFakeAudioContext();
    contexts.push(ctx);
    return ctx;
  });

  const hook = renderHook((props: UseReadAloudOptions) => useReadAloud(props), {
    initialProps: {
      text: 'Hello there. How are you?',
      engine,
      createAudioContext,
      ...initial,
    },
  });

  return { ...hook, engine, contexts, createAudioContext };
}

describe('useReadAloud', () => {
  it('starts idle without creating an AudioContext or loading the voice', () => {
    const { result, createAudioContext, engine } = setup();
    expect(result.current.status).toBe('idle');
    expect(result.current.currentSentence).toBeNull();
    expect(result.current.progress).toBe(0);
    expect(result.current.sentences).toHaveLength(2);
    expect(createAudioContext).not.toHaveBeenCalled();
    expect(engine.calls.load).toHaveLength(0);
  });

  it('plays, exposes the current sentence and progress, and ends', async () => {
    const { result, contexts, createAudioContext } = setup();

    act(() => {
      void result.current.play();
    });
    expect(createAudioContext).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('loading');

    await flush();
    expect(result.current.status).toBe('playing');
    expect(result.current.currentSentence?.text).toBe('Hello there.');

    act(() => contexts[0].finishCurrent());
    await flush();
    expect(result.current.currentSentence?.text).toBe('How are you?');
    expect(result.current.progress).toBeCloseTo(0.5);

    act(() => contexts[0].finishCurrent());
    await flush();
    expect(result.current.status).toBe('ended');
    expect(result.current.progress).toBe(1);
    expect(result.current.currentSentence).toBeNull();
  });

  it('pauses, resumes and stops', async () => {
    const { result, contexts } = setup();
    act(() => {
      void result.current.play();
    });
    await flush();

    await act(() => result.current.pause());
    expect(result.current.status).toBe('paused');
    expect(contexts[0].state).toBe('suspended');

    await act(() => result.current.resume());
    expect(result.current.status).toBe('playing');
    expect(contexts[0].state).toBe('running');

    act(() => result.current.stop());
    expect(result.current.status).toBe('idle');
    expect(result.current.currentSentence).toBeNull();
    expect(result.current.progress).toBe(0);
  });

  it('resets when the text changes', async () => {
    const { result, rerender, engine, createAudioContext } = setup();
    act(() => {
      void result.current.play();
    });
    await flush();

    rerender({ text: 'Something else entirely.', engine, createAudioContext });
    await flush();
    expect(result.current.status).toBe('idle');
    expect(result.current.sentences.map((s) => s.text)).toEqual(['Something else entirely.']);
  });

  it('reports engine errors through status and error', async () => {
    const { result } = setup({ engine: createFakeEngine({ loadError: new Error('offline') }) });
    act(() => {
      void result.current.play();
    });
    await flush();
    expect(result.current.status).toBe('error');
    expect(result.current.error?.message).toBe('offline');
  });

  it('closes the AudioContext on unmount', async () => {
    const { result, contexts, unmount } = setup();
    act(() => {
      void result.current.play();
    });
    await flush();

    unmount();
    expect(contexts[0].state).toBe('closed');
  });
});
