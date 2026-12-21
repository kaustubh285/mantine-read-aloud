import type { VoiceSpec } from './types';

const PIPER_VOICES_BASE = 'https://huggingface.co/rhasspy/piper-voices/resolve/main';

/**
 * Default voice. Trained from scratch on the LJ Speech dataset, which is in the public domain.
 * Model card: https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD
 */
export const EN_US_LJSPEECH_MEDIUM: VoiceSpec = {
  id: 'en_US-ljspeech-medium',
  name: 'LJ Speech (medium)',
  language: 'en-US',
  quality: 'medium',
  modelUrl: `${PIPER_VOICES_BASE}/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx`,
  configUrl: `${PIPER_VOICES_BASE}/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx.json`,
  sizeBytes: 63531379,
  license: {
    dataset: 'LJ Speech',
    name: 'Public domain',
    url: 'https://keithito.com/LJ-Speech-Dataset/',
    commercialUse: true,
  },
  attribution: {
    required: false,
    text: 'Keith Ito and Linda Johnson, The LJ Speech Dataset (2017)',
    url: 'https://keithito.com/LJ-Speech-Dataset/',
  },
};

/** Voice used when none is given */
export const DEFAULT_VOICE: VoiceSpec = EN_US_LJSPEECH_MEDIUM;
