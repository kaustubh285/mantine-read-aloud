/**
 * @jest-environment node
 */
import { MantineProvider } from '@mantine/core';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createFakeEngine } from '../engines/fake';
import { ReadAloud } from './ReadAloud';

describe('ReadAloud server rendering', () => {
  it('renders without window or AudioContext', () => {
    expect(typeof window).toBe('undefined');

    const html = renderToString(
      <MantineProvider>
        <ReadAloud text="Hello there. How are you?" engine={createFakeEngine()} />
      </MantineProvider>
    );

    expect(html).toContain('Hello there.');
    expect(html).toContain('How are you?');
    expect(html).toContain('aria-live="polite"');
  });
});
