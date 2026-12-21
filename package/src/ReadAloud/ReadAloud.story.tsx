import { Stack } from '@mantine/core';
import React, { useState } from 'react';
import { createFakeEngine } from '../engines/fake';
import { ReadAloud } from './ReadAloud';

export default { title: 'ReadAloud' };

const TEXT =
  'ReadAloud reads text with a voice that runs on your device. ' +
  'This story uses a fake engine, so the audio is silent. ' +
  'Watch the highlight move from one sentence to the next. ' +
  'Dr. Smith measured 3.5 kg at 9 a.m. and wrote "Done." Then the reading ends.';

function useFakeEngine(synthesizeDelayMs = 150) {
  const [engine] = useState(() => createFakeEngine({ loadDelayMs: 800, synthesizeDelayMs }));
  return engine;
}

export function Usage() {
  const engine = useFakeEngine();
  return (
    <div style={{ padding: 40, maxWidth: 640 }}>
      <ReadAloud text={TEXT} engine={engine} />
    </div>
  );
}

export function CustomColor() {
  const engine = useFakeEngine();
  return (
    <div style={{ padding: 40, maxWidth: 640 }}>
      <ReadAloud text={TEXT} engine={engine} color="orange" radius="xl" speed={1.5} />
    </div>
  );
}

export function CompoundParts() {
  const engine = useFakeEngine();
  return (
    <div style={{ padding: 40, maxWidth: 640 }}>
      <ReadAloud text={TEXT} engine={engine}>
        <Stack gap="lg">
          <ReadAloud.Text />
          <ReadAloud.Controls />
        </Stack>
      </ReadAloud>
    </div>
  );
}
