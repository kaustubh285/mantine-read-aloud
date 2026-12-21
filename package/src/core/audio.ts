/**
 * The small part of the Web Audio API that ReadAloud uses. Typed structurally so tests can pass
 * a fake (jsdom has no AudioContext) and the core stays free of DOM-only assumptions.
 */
export interface AudioBufferLike {
  getChannelData: (channel: number) => Float32Array;
}

export interface AudioBufferSourceLike {
  buffer: AudioBufferLike | null;
  onended: ((event: any) => void) | null;
  connect: (destination: any) => unknown;
  disconnect: () => void;
  start: (when?: number) => void;
  stop: (when?: number) => void;
}

export interface AudioContextLike {
  readonly state: string;
  readonly destination: unknown;
  createBuffer: (channels: number, length: number, sampleRate: number) => AudioBufferLike;
  createBufferSource: () => AudioBufferSourceLike;
  suspend: () => Promise<void>;
  resume: () => Promise<void>;
  close: () => Promise<void>;
}

/** Creates a browser AudioContext. Only call it from a user gesture, such as a click on Play. */
export function createBrowserAudioContext(): AudioContextLike {
  if (typeof window === 'undefined') {
    throw new Error('ReadAloud: AudioContext is only available in the browser');
  }

  const Ctor: (new () => unknown) | undefined =
    (window as any).AudioContext || (window as any).webkitAudioContext;

  if (!Ctor) {
    throw new Error('ReadAloud: this browser does not support the Web Audio API');
  }

  return new Ctor() as AudioContextLike;
}

export interface PlayingChunk {
  /** Resolves when the chunk finishes playing or is stopped */
  ended: Promise<void>;

  /** Stops playback and resolves `ended` */
  stop: () => void;
}

/** Plays one mono PCM chunk */
export function playChunk(
  ctx: AudioContextLike,
  pcm: Float32Array,
  sampleRate: number
): PlayingChunk {
  if (pcm.length === 0) {
    return { ended: Promise.resolve(), stop: () => {} };
  }

  const buffer = ctx.createBuffer(1, pcm.length, sampleRate);
  buffer.getChannelData(0).set(pcm);

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);

  let resolveEnded: () => void = () => {};
  const ended = new Promise<void>((resolve) => {
    resolveEnded = resolve;
  });

  source.onended = () => {
    source.onended = null;
    source.disconnect();
    resolveEnded();
  };

  source.start();

  return {
    ended,
    stop: () => {
      source.onended = null;
      try {
        source.stop();
        source.disconnect();
      } catch {
        // The source may already have stopped
      }
      resolveEnded();
    },
  };
}
