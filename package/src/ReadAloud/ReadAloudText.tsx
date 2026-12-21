import React from 'react';
import { useReadAloudContext } from './ReadAloud.context';

export type ReadAloudTextProps = React.ComponentProps<'div'>;

/**
 * Renders the text with the sentence being read highlighted. The original text is kept exactly:
 * each sentence is wrapped in a plain `span`, so the text keeps its meaning for screen readers.
 */
export function ReadAloudText({ className, style, ...others }: ReadAloudTextProps) {
  const { text, sentences, currentSentenceIndex, getStyles } = useReadAloudContext();

  const parts: React.ReactNode[] = [];
  let cursor = 0;

  sentences.forEach((sentence, index) => {
    if (sentence.start > cursor) {
      parts.push(text.slice(cursor, sentence.start));
    }
    parts.push(
      <span
        key={sentence.start}
        {...getStyles('sentence')}
        data-active={index === currentSentenceIndex || undefined}
      >
        {sentence.text}
      </span>
    );
    cursor = sentence.end;
  });

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return (
    <div {...getStyles('text', { className, style })} {...others}>
      {parts}
    </div>
  );
}

ReadAloudText.displayName = 'ReadAloudText';
