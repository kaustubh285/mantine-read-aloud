/**
 * Framework-free types for ReadAloud. Nothing in `core/` may import React or Mantine,
 * so this folder can later move into its own package.
 */

/** Licence of the dataset a voice was trained on. The dataset, not the model repo, sets the licence. */
export interface VoiceLicense {
  /** Dataset name, for example `LJ Speech` */
  dataset: string;

  /** Licence name, for example `Public domain` or `CC BY 4.0` */
  name: string;

  /** Link to the dataset licence or the voice model card */
  url: string;

  /** `true` if the dataset licence allows commercial use */
  commercialUse: boolean;
}

/** Attribution to show for a voice. Required for CC BY voices, optional for public domain ones. */
export interface VoiceAttribution {
  /** `true` if the licence requires attribution wherever the voice is used */
  required: boolean;

  /** Attribution or citation text */
  text: string;

  /** Link for the attribution */
  url: string;
}

/** Describes a voice. Voices are fetched at runtime and never bundled into the package. */
export interface VoiceSpec {
  /** Unique id, for example `en_US-ljspeech-medium` */
  id: string;

  /** Human readable name */
  name: string;

  /** BCP 47 style language tag, for example `en-US` */
  language: string;

  /** Piper quality level */
  quality: 'x_low' | 'low' | 'medium' | 'high';

  /** URL of the model file (`.onnx`) */
  modelUrl: string;

  /** URL of the model config file (`.onnx.json`) */
  configUrl: string;

  /** Download size of the model in bytes, used to ask the user before downloading */
  sizeBytes: number;

  /** Dataset licence. Required on every voice. */
  license: VoiceLicense;

  /** Attribution details. Required on every voice, even when attribution is not mandatory. */
  attribution: VoiceAttribution;
}

/** Progress reported while an engine loads a voice */
export interface LoadProgress {
  /** `download` while fetching voice files, `initialize` while the runtime prepares the model */
  phase: 'download' | 'initialize';

  /** Bytes loaded so far */
  loadedBytes: number;

  /** Total bytes, when known */
  totalBytes?: number;
}

/** Timing of one phoneme inside a synthesized chunk, in seconds from the start of the chunk */
export interface PhonemeTiming {
  phoneme: string;
  start: number;
  end: number;
}

/** Audio returned by an engine for one sentence */
export interface SynthesisResult {
  /** Mono PCM samples in the range -1 to 1 */
  pcm: Float32Array;

  /** Sample rate of `pcm` in Hz, reported by the engine */
  sampleRate: number;

  /** Phoneme timings, when the engine provides them */
  timings?: PhonemeTiming[];
}

/**
 * The adapter every speech engine implements. Engines live behind this interface so that the
 * MIT core never depends on an engine (and its licence) directly.
 */
export interface ReadAloudEngine {
  load(opts: { voice: VoiceSpec; onProgress?: (p: LoadProgress) => void }): Promise<void>;
  synthesize(sentence: string, opts?: { speed?: number }): Promise<SynthesisResult>;
  dispose(): void;
}
