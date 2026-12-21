import type { ReadAloudEngine } from '../core/types';

/**
 * Placeholder for the piper-plus adapter, pending the piper-plus spike. When implemented,
 * piper-plus will be an optional peer dependency, never a direct dependency, so the core
 * package stays MIT and engine-free. Not exported from the package entry yet.
 */
export function createPiperPlusEngine(): ReadAloudEngine {
  throw new Error(
    'ReadAloud: the piper-plus engine is not implemented yet. ' +
      'Use createFakeEngine() for development until it is.'
  );
}
