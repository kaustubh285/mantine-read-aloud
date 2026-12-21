import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  Factory,
  factory,
  getRadius,
  getThemeColor,
  MantineColor,
  MantineRadius,
  StylesApiProps,
  useProps,
  useStyles,
} from '@mantine/core';
import React from 'react';
import type { AudioContextLike } from '../core/audio';
import type { ReadAloudEngine, VoiceSpec } from '../core/types';
import { useReadAloud } from '../hooks/use-read-aloud';
import { DEFAULT_READ_ALOUD_LABELS, ReadAloudContext, ReadAloudLabels } from './ReadAloud.context';
import { ReadAloudControls } from './ReadAloudControls';
import { ReadAloudText } from './ReadAloudText';
import classes from './ReadAloud.module.css';

export type ReadAloudStylesNames =
  | 'root'
  | 'controls'
  | 'control'
  | 'progress'
  | 'status'
  | 'text'
  | 'sentence';

export type ReadAloudCssVariables = {
  root: '--read-aloud-highlight-color' | '--read-aloud-highlight-radius';
};

export interface ReadAloudProps
  extends BoxProps, StylesApiProps<ReadAloudFactory>, ElementProps<'div'> {
  /** Text to read aloud */
  text: string;

  /** Speech engine. You own it: call `engine.dispose()` when you no longer need it. */
  engine: ReadAloudEngine;

  /** Voice loaded on first play, `EN_US_LJSPEECH_MEDIUM` by default */
  voice?: VoiceSpec;

  /** Speech speed multiplier, `1` by default */
  speed?: number;

  /** Advanced: creates the AudioContext. Used by tests; called on play only. */
  createAudioContext?: () => AudioContextLike;

  /** Highlight color of the active sentence, key of `theme.colors` or any valid CSS color, `theme.primaryColor` by default */
  color?: MantineColor;

  /** Border radius of the sentence highlight, key of `theme.radius` or any valid CSS value, `theme.defaultRadius` by default */
  radius?: MantineRadius;

  /** Labels for buttons and status announcements, override them to translate the component */
  labels?: Partial<ReadAloudLabels>;

  /** Custom layout built from `ReadAloud.Controls` and `ReadAloud.Text`. Both are rendered when omitted. */
  children?: React.ReactNode;
}

export type ReadAloudFactory = Factory<{
  props: ReadAloudProps;
  ref: HTMLDivElement;
  stylesNames: ReadAloudStylesNames;
  vars: ReadAloudCssVariables;
  staticComponents: {
    Controls: typeof ReadAloudControls;
    Text: typeof ReadAloudText;
  };
}>;

const defaultProps: Partial<ReadAloudProps> = {};

const varsResolver = createVarsResolver<ReadAloudFactory>((theme, { color, radius }) => ({
  root: {
    '--read-aloud-highlight-color': color ? getThemeColor(color, theme) : undefined,
    '--read-aloud-highlight-radius': radius === undefined ? undefined : getRadius(radius),
  },
}));

export const ReadAloud = factory<ReadAloudFactory>((_props) => {
  const props = useProps('ReadAloud', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    text,
    engine,
    voice,
    speed,
    createAudioContext,
    color,
    radius,
    labels,
    children,
    ...others
  } = props;

  const getStyles = useStyles<ReadAloudFactory>({
    name: 'ReadAloud',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const readAloud = useReadAloud({ text, engine, voice, speed, createAudioContext });

  return (
    <ReadAloudContext.Provider
      value={{ ...readAloud, getStyles, labels: { ...DEFAULT_READ_ALOUD_LABELS, ...labels } }}
    >
      <Box {...getStyles('root')} {...others}>
        {children ?? (
          <>
            <ReadAloudControls />
            <ReadAloudText />
          </>
        )}
      </Box>
    </ReadAloudContext.Provider>
  );
});

ReadAloud.displayName = 'ReadAloud';
ReadAloud.classes = classes;
ReadAloud.Controls = ReadAloudControls;
ReadAloud.Text = ReadAloudText;
