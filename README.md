# Mantine ReadAloud

A [Mantine](https://mantine.dev) component and headless hook that reads text aloud with a neural voice running on the user's device, and highlights each sentence as it plays.

> **Status: pre-release.** The on-device Piper engine is not implemented yet. The component, hook, sentence splitting and highlighting work today with a fake engine that plays silent audio.

## Installation

```bash
npm install @kaudesh/mantine-read-aloud
```

Requires `@mantine/core` and `@mantine/hooks` 9, and `react` and `react-dom` 19.2 or later. Import the styles once at the root of your app:

```tsx
import '@kaudesh/mantine-read-aloud/styles.css';
// or, to control precedence with CSS layers:
import '@kaudesh/mantine-read-aloud/styles.layer.css';
```

## Usage

```tsx
import { useState } from 'react';
import { createFakeEngine, ReadAloud } from '@kaudesh/mantine-read-aloud';

function Demo() {
  const [engine] = useState(() => createFakeEngine());
  return <ReadAloud engine={engine} text="Hello there. This sentence is read next." />;
}
```

The package has three layers:

- `<ReadAloud>`: a drop-in player with controls and highlighted text.
- `ReadAloud.Controls` and `ReadAloud.Text`: compound parts for custom layouts.
- `useReadAloud`: a headless hook with `play`, `pause`, `resume`, `stop`, `status`, `currentSentence` and `progress`, for any React UI.

The component supports the full Mantine Styles API (`classNames`, `styles`, `vars`, `unstyled`) and the CSS variables `--read-aloud-highlight-color` and `--read-aloud-highlight-radius`. It is safe to render on the server. Audio starts only from a user gesture, such as a click on Play.

## Licensing

These rules are part of the design and do not change:

- **This package is MIT.**
- **Engines are separate.** Speech engines plug in through the `ReadAloudEngine` interface. An engine that contains espeak-ng is GPL-3.0, so it is never a dependency of this package. Engines are optional or peer dependencies, and you choose the engine and accept its license.
- **The default voice is `en_US-ljspeech-medium`.** It was trained from scratch on the [LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/), which is in the public domain.
- **A voice's license comes from its dataset,** not from the license of the repository that hosts it. Many English Piper voices, including `lessac` and voices fine-tuned from it, come from a research-only dataset that bans commercial use. They are never used as a default.
- **Every voice carries its dataset license and attribution** in code (`VoiceSpec.license` and `VoiceSpec.attribution`). Show attribution wherever a voice's license requires it, for example for CC BY voices.
- **No voice, WASM or ONNX files are bundled.** Voices are downloaded at runtime, on first play.

This is a reading of the licenses, not legal advice.

## Development

This repository is based on the [Mantine extension template](https://github.com/mantinedev/extension-template).

- `npm run storybook` starts Storybook
- `npm run dev` starts the documentation site
- `npm test` runs syncpack, the format check, typecheck, lint and Jest
- `npm run build` builds the package

Releases are published from GitHub Actions with npm trusted publishing when a GitHub release is published. No npm token is used.

## License

MIT
