import type { ReadAloudFactory } from '@kaudesh/mantine-read-aloud';
import type { StylesApiData } from '../components/styles-api.types';

export const ReadAloudStylesApi: StylesApiData<ReadAloudFactory> = {
  selectors: {
    root: 'Root element',
    controls: 'Wrapper of the buttons, progress bar and status',
    control: 'Play/pause and stop buttons',
    progress: 'Reading progress bar',
    status: 'Visually hidden live region that announces the status to screen readers',
    text: 'Wrapper of the text',
    sentence: 'Each sentence of the text',
  },

  vars: {
    root: {
      '--read-aloud-highlight-color': 'Base color of the active sentence highlight',
      '--read-aloud-highlight-radius': 'Border radius of the active sentence highlight',
    },
  },

  modifiers: [
    { modifier: 'data-active', selector: 'sentence', condition: 'Sentence is being read' },
  ],
};
