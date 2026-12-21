import { createFakeAudioContext, createFakeEngine, FakeAudioContext } from '../engines/fake';
import { createReadAloudController, ReadAloudControllerOptions } from './controller';
import { EN_US_LJSPEECH_MEDIUM } from './voices';

/** Lets every pending promise settle (the fake engine uses no timers when its delays are 0) */
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function setup(options: Partial<ReadAloudControllerOptions> = {}) {
  const engine = createFakeEngine();
  const contexts: FakeAudioContext[] = [];
  const createAudioContext = jest.fn(() => {
    const ctx = createFakeAudioContext();
    contexts.push(ctx);
    return ctx;
  });
  const controller = createReadAloudController({
    engine,
    text: 'First sentence. Second sentence. Third sentence.',
    createAudioContext,
    ...options,
  });
  return { engine, controller, contexts, createAudioContext };
}

describe('createReadAloudController', () => {
  it('starts idle with the text split into sentences', () => {
    const { controller, createAudioContext, engine } = setup();
    const state = controller.getSnapshot();
    expect(state.status).toBe('idle');
    expect(state.sentences.map((s) => s.text)).toEqual([
      'First sentence.',
      'Second sentence.',
      'Third sentence.',
    ]);
    expect(state.currentSentenceIndex).toBe(-1);
    expect(state.progress).toBe(0);
    expect(createAudioContext).not.toHaveBeenCalled();
    expect(engine.calls.load).toHaveLength(0);
  });

  it('creates the AudioContext inside play and loads the default voice once', async () => {
    const { controller, createAudioContext, engine, contexts } = setup();
    void controller.play();
    expect(createAudioContext).toHaveBeenCalledTimes(1);
    expect(controller.getSnapshot().status).toBe('loading');

    await flush();
    expect(engine.calls.load).toEqual([EN_US_LJSPEECH_MEDIUM]);
    expect(controller.getSnapshot().status).toBe('playing');

    for (let i = 0; i < 3; i += 1) {
      contexts[0].finishCurrent();
      await flush();
    }
    expect(controller.getSnapshot().status).toBe('ended');

    void controller.play();
    await flush();
    expect(createAudioContext).toHaveBeenCalledTimes(1);
    expect(engine.calls.load).toHaveLength(1);
  });

  it('reports load progress', async () => {
    const { controller } = setup();
    void controller.play();
    await flush();
    expect(controller.getSnapshot().loadProgress).toEqual({
      phase: 'initialize',
      loadedBytes: EN_US_LJSPEECH_MEDIUM.sizeBytes,
      totalBytes: EN_US_LJSPEECH_MEDIUM.sizeBytes,
    });
  });

  it('plays sentences in order and tracks the current sentence and progress', async () => {
    const { controller, contexts } = setup();
    void controller.play();
    await flush();

    expect(controller.getSnapshot().currentSentenceIndex).toBe(0);
    expect(controller.getSnapshot().progress).toBe(0);

    contexts[0].finishCurrent();
    await flush();
    expect(controller.getSnapshot().currentSentenceIndex).toBe(1);
    expect(controller.getSnapshot().progress).toBeCloseTo(1 / 3);

    contexts[0].finishCurrent();
    await flush();
    expect(controller.getSnapshot().currentSentenceIndex).toBe(2);
    expect(controller.getSnapshot().progress).toBeCloseTo(2 / 3);

    contexts[0].finishCurrent();
    await flush();
    expect(controller.getSnapshot()).toMatchObject({
      status: 'ended',
      currentSentenceIndex: -1,
      progress: 1,
    });
    expect(contexts[0].sources).toHaveLength(3);
  });

  it('synthesizes the next sentence while the current one plays', async () => {
    const { controller, engine } = setup();
    void controller.play();
    await flush();
    expect(engine.calls.synthesize.map((c) => c.sentence)).toEqual([
      'First sentence.',
      'Second sentence.',
    ]);
  });

  it('passes speed to the engine', async () => {
    const { controller, engine } = setup({ speed: 1.5 });
    void controller.play();
    await flush();
    expect(engine.calls.synthesize[0].speed).toBe(1.5);
  });

  it('pauses and resumes through the AudioContext', async () => {
    const { controller, contexts } = setup();
    void controller.play();
    await flush();

    await controller.pause();
    expect(controller.getSnapshot().status).toBe('paused');
    expect(contexts[0].state).toBe('suspended');

    await controller.resume();
    expect(controller.getSnapshot().status).toBe('playing');
    expect(contexts[0].state).toBe('running');
  });

  it('resumes when play is called while paused', async () => {
    const { controller, contexts } = setup();
    void controller.play();
    await flush();
    await controller.pause();

    await controller.play();
    expect(controller.getSnapshot().status).toBe('playing');
    expect(contexts[0].state).toBe('running');
    expect(controller.getSnapshot().currentSentenceIndex).toBe(0);
  });

  it('stays paused when the next sentence starts while paused', async () => {
    const { controller, contexts } = setup();
    void controller.play();
    await flush();
    await controller.pause();

    contexts[0].finishCurrent();
    await flush();
    expect(controller.getSnapshot().status).toBe('paused');
    expect(controller.getSnapshot().currentSentenceIndex).toBe(1);
  });

  it('stops playback and resets', async () => {
    const { controller, contexts } = setup();
    void controller.play();
    await flush();

    controller.stop();
    expect(controller.getSnapshot()).toMatchObject({
      status: 'idle',
      currentSentenceIndex: -1,
      progress: 0,
    });
    expect(contexts[0].sources[0].stopped).toBe(true);

    await flush();
    expect(controller.getSnapshot().status).toBe('idle');
  });

  it('restarts from the first sentence after stop', async () => {
    const { controller, contexts } = setup();
    void controller.play();
    await flush();
    contexts[0].finishCurrent();
    await flush();
    controller.stop();

    void controller.play();
    await flush();
    expect(controller.getSnapshot().currentSentenceIndex).toBe(0);
    expect(controller.getSnapshot().status).toBe('playing');
  });

  it('resets when the text changes during playback', async () => {
    const { controller } = setup();
    void controller.play();
    await flush();

    controller.setText('Brand new text.');
    expect(controller.getSnapshot()).toMatchObject({ status: 'idle', currentSentenceIndex: -1 });
    expect(controller.getSnapshot().sentences.map((s) => s.text)).toEqual(['Brand new text.']);
  });

  it('moves to the error status when the engine fails', async () => {
    const { controller, contexts } = setup({ engine: createFakeEngine({ failOnText: 'Second' }) });
    void controller.play();
    await flush();
    expect(controller.getSnapshot().status).toBe('playing');

    // The second sentence was prefetched; its failure surfaces when playback reaches it
    contexts[0].finishCurrent();
    await flush();
    expect(controller.getSnapshot().status).toBe('error');
    expect(controller.getSnapshot().error?.message).toMatch('Second sentence.');
  });

  it('moves to the error status when loading fails', async () => {
    const { controller } = setup({
      engine: createFakeEngine({ loadError: new Error('network down') }),
    });
    void controller.play();
    await flush();
    expect(controller.getSnapshot().status).toBe('error');
    expect(controller.getSnapshot().error?.message).toBe('network down');
  });

  it('does nothing when there is no text', async () => {
    const { controller, createAudioContext } = setup({ text: '   ' });
    await controller.play();
    expect(controller.getSnapshot().status).toBe('idle');
    expect(createAudioContext).not.toHaveBeenCalled();
  });

  it('notifies subscribers and closes the AudioContext on dispose', async () => {
    const { controller, contexts } = setup();
    const listener = jest.fn();
    const unsubscribe = controller.subscribe(listener);
    void controller.play();
    await flush();
    expect(listener).toHaveBeenCalled();

    unsubscribe();
    controller.dispose();
    await flush();
    expect(contexts[0].state).toBe('closed');
    expect(controller.getSnapshot().status).toBe('idle');
  });

  it('stays usable after dispose and creates a new AudioContext on the next play', async () => {
    const { controller, createAudioContext } = setup();
    void controller.play();
    await flush();
    controller.dispose();

    void controller.play();
    await flush();
    expect(createAudioContext).toHaveBeenCalledTimes(2);
    expect(controller.getSnapshot().status).toBe('playing');
  });
});
