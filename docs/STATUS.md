# Project status

Running log of what is done, what is unverified and what comes next. Newest entry first.

## Current state (December 21, 2026)

**Phase 1 (scaffold) is written but has never been run.** Dependencies were not installed during Phase 1, so lint, typecheck, Jest, the build and Storybook have not run. The first real run is CI on a pull request.

### Done in Phase 1

- Renamed the Mantine extension template to `@kaudesh/mantine-read-aloud` (MIT). Peer dependencies: `@mantine/core` and `@mantine/hooks` `^9`, `react` and `react-dom` `^19.2`.
- `package/src` layout:
  - `core/`: framework-free (no React, no Mantine, enforced by `core-purity.test.ts`). Engine types, default voice, sentence splitter, playback controller.
  - `engines/`: `fake.ts` (in-memory engine and fake AudioContext for tests, Storybook and docs) and `piper-plus.ts` (stub that throws "not implemented").
  - `worker/`: message types for the future engine worker. No worker is built yet.
  - `hooks/`: `useReadAloud`, a thin React binding over the core controller.
  - `ReadAloud/`: `<ReadAloud>` with `ReadAloud.Controls` and `ReadAloud.Text`, full Styles API, CSS variables, Storybook stories.
- Default voice `en_US-ljspeech-medium` (LJ Speech dataset, public domain). Every `VoiceSpec` requires `license` and `attribution`.
- CI workflow (`.github/workflows/pull_request.yml`) and a trusted publishing workflow (`.github/workflows/publish.yml`) that runs only when a GitHub release is published.
- README with the engine and voice licensing rules.

### Unverified

- Lint and format: code was formatted by hand to match oxfmt and oxlint, so `npm test` may fail on formatting or lint rules first.
- TypeScript and Jest: not run. Mantine test helpers (`tests.itSupportsSystemProps`) may need adjusting.
- `yarn.lock`: the three workspace entries were edited by hand after the rename. If they are wrong, `yarn install --immutable` fails in CI with a lockfile diff. The fix is to run `yarn install` once and commit the result.
- Voice metadata: file size and URLs come from the Hugging Face listing. The model card states two different sample rates (22,050 and 22,500 Hz), so no sample rate is hardcoded.
- Trusted publishing: it is not confirmed whether npm allows configuring a trusted publisher before the first version of the package exists.

### Decisions to revisit

- The hook lives in `hooks/`, outside `core/`, so `core/` stays free of React.
- `createFakeEngine` and `createFakeAudioContext` are public exports.
- The package builds ESM and CJS (template default).
- `controller.dispose()` releases audio but leaves the controller reusable, so it survives React StrictMode. The caller owns the engine and calls `engine.dispose()`.
- The progress bar is hidden from screen readers. The `aria-live` status announces progress instead.
- The sentence splitter treats a single capital letter before a period as an initial ("J. R. Tolkien"), so "plan B. Then" stays one sentence.
- The template's `release:*` scripts still publish from a local machine. They should be removed in favor of the publish workflow.
- `package/package.json` version is `0.0.0`. The publish workflow requires the release tag to match it.

## Next steps

1. Install dependencies, run `npm run build`, `npm run docs:build` and `npm test`, and fix what fails (or open a pull request and let CI run them).
2. Remove the template's local `release:*` scripts.
3. Engine spike (piper-plus):
   - Load `en_US-ljspeech-medium` in piper-plus inside a worker created with `new Worker(new URL(...))`.
   - Judge English pronunciation on a fixed test passage.
   - Measure download time, time to first audio and memory on an iPhone and a mid-range Android phone.
   - Check whether phoneme durations come back for standard Piper voices.
   - Check whether `en_GB-cori-medium` loads.
   - Decide between piper-plus and a separate GPL espeak-ng adapter package.
4. Remaining v0.1 items: text `normalize` hook, download consent prompt showing the voice size, reduced-motion scroll-into-view of the active sentence.

## Log

- **December 21, 2026:** Phase 1 committed and pushed to `feat/initial-scaffold`. Added this status file.
- **December 11, 2026:** Phase 1 scaffold written (not run).
- **December 9, 2026:** Repository created from `mantinedev/extension-template` and checked against upstream (identical).
