import { createFakeEngine, ReadAloud } from '@kaudesh/mantine-read-aloud';
import { MantineDemo } from '@mantinex/demo';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { createFakeEngine, ReadAloud } from '@kaudesh/mantine-read-aloud';

function Demo() {
  // The fake engine plays silent audio. A real engine will replace it.
  const [engine] = useState(() => createFakeEngine({ synthesizeDelayMs: 150 }));

  return (
    <ReadAloud
      engine={engine}
      text="ReadAloud reads text with a voice that runs on your device. Watch the highlight move from one sentence to the next."
    />
  );
}
`;

function Demo() {
  const [engine] = useState(() => createFakeEngine({ synthesizeDelayMs: 150 }));

  return (
    <ReadAloud
      engine={engine}
      text="ReadAloud reads text with a voice that runs on your device. Watch the highlight move from one sentence to the next."
    />
  );
}

export const usage: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
