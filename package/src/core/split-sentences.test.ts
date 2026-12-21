import { splitSentences } from './split-sentences';

const texts = (input: string) => splitSentences(input).map((s) => s.text);

describe('splitSentences', () => {
  it('splits simple sentences', () => {
    expect(texts('One. Two! Three?')).toEqual(['One.', 'Two!', 'Three?']);
  });

  it('returns an empty list for empty or whitespace-only text', () => {
    expect(splitSentences('')).toEqual([]);
    expect(splitSentences('   \n\t  ')).toEqual([]);
  });

  it('returns text with no terminal punctuation as one sentence', () => {
    expect(texts('Read this aloud please')).toEqual(['Read this aloud please']);
  });

  it('keeps a trailing fragment without punctuation', () => {
    expect(texts('First sentence. And a fragment')).toEqual(['First sentence.', 'And a fragment']);
  });

  it('does not split after titles and Latin abbreviations', () => {
    expect(texts('Mr. Smith met Dr. Jones. They talked.')).toEqual([
      'Mr. Smith met Dr. Jones.',
      'They talked.',
    ]);
    expect(texts('Bring fruit, e.g. Apples or pears. Then rest.')).toEqual([
      'Bring fruit, e.g. Apples or pears.',
      'Then rest.',
    ]);
    expect(texts('Use one, i.e. the first one. Done.')).toEqual([
      'Use one, i.e. the first one.',
      'Done.',
    ]);
  });

  it('does not split abbreviations followed by a lowercase word', () => {
    expect(texts('The U.S. economy grew. Prices fell.')).toEqual([
      'The U.S. economy grew.',
      'Prices fell.',
    ]);
    expect(texts('Apples, pears, etc. are fine. Next.')).toEqual([
      'Apples, pears, etc. are fine.',
      'Next.',
    ]);
  });

  it('does not split after single capital initials', () => {
    expect(texts('J. R. R. Tolkien wrote it. It sold well.')).toEqual([
      'J. R. R. Tolkien wrote it.',
      'It sold well.',
    ]);
  });

  it('does not split decimals or version numbers', () => {
    expect(texts('Pi is 3.14 roughly. Version v1.2.3 shipped.')).toEqual([
      'Pi is 3.14 roughly.',
      'Version v1.2.3 shipped.',
    ]);
  });

  it('keeps closing quotes and brackets with the sentence', () => {
    expect(texts('He said "Stop." Then he left.')).toEqual(['He said "Stop."', 'Then he left.']);
    expect(texts('“Really?” She nodded.')).toEqual(['“Really?”', 'She nodded.']);
    expect(texts('It worked (mostly.) Good.')).toEqual(['It worked (mostly.)', 'Good.']);
  });

  it('does not split a quoted question followed by a lowercase word', () => {
    expect(texts('"Is it ready?" she asked. Yes.')).toEqual(['"Is it ready?" she asked.', 'Yes.']);
  });

  it('handles runs of punctuation and ellipses', () => {
    expect(texts('What?! No way. Wait... What now?')).toEqual([
      'What?!',
      'No way.',
      'Wait...',
      'What now?',
    ]);
    expect(texts('Wait... what now?')).toEqual(['Wait... what now?']);
    expect(texts('Hmm… Fine.')).toEqual(['Hmm…', 'Fine.']);
  });

  it('treats line breaks as sentence boundaries', () => {
    expect(texts('Morning recap\nYou slept 7 hours.\n\nSteps: 9,000')).toEqual([
      'Morning recap',
      'You slept 7 hours.',
      'Steps: 9,000',
    ]);
  });

  it('returns offsets that point into the original text', () => {
    const input = '  Hello there.   How are you?  \nFine ';
    const spans = splitSentences(input);
    expect(spans.map((s) => s.text)).toEqual(['Hello there.', 'How are you?', 'Fine']);
    spans.forEach((span) => {
      expect(input.slice(span.start, span.end)).toBe(span.text);
    });
    expect(spans[0].start).toBe(2);
  });
});
