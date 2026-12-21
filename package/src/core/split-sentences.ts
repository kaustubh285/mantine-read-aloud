/** One sentence and its position in the original text */
export interface SentenceSpan {
  /** Sentence text, trimmed */
  text: string;

  /** Index of the first character in the original text */
  start: number;

  /** Index after the last character in the original text, so `original.slice(start, end) === text` */
  end: number;
}

/**
 * Abbreviations that are almost always followed by more of the same sentence (titles before a
 * name, Latin abbreviations, references before a number). Stored lowercase without dots.
 */
const NEVER_ENDS_SENTENCE = new Set([
  'mr',
  'mrs',
  'ms',
  'mx',
  'dr',
  'prof',
  'rev',
  'hon',
  'gen',
  'col',
  'capt',
  'lt',
  'sgt',
  'st',
  'mt',
  'vs',
  'eg',
  'ie',
  'cf',
  'approx',
  'fig',
  'vol',
]);

const TERMINALS = '.!?…';
const CLOSERS = '"\'”’)]}';

function isWhitespace(ch: string) {
  return ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\f' || ch === '\v';
}

function isLowercaseLetter(ch: string) {
  return ch.toLowerCase() === ch && ch.toUpperCase() !== ch;
}

function isUppercaseLetter(ch: string) {
  return ch.toUpperCase() === ch && ch.toLowerCase() !== ch;
}

/** The word right before index `dotIndex`, including inner dots (`e.g`), without leading brackets or quotes */
function wordBefore(text: string, dotIndex: number) {
  let i = dotIndex - 1;
  while (i >= 0 && !isWhitespace(text[i])) {
    i -= 1;
  }
  return text.slice(i + 1, dotIndex).replace(/^[^A-Za-z0-9]+/, '');
}

function isAbbreviationOrInitial(word: string) {
  if (word.length === 1 && isUppercaseLetter(word)) {
    // A single capital letter is treated as an initial, as in "J. R. Tolkien"
    return true;
  }
  return NEVER_ENDS_SENTENCE.has(word.replace(/\./g, '').toLowerCase());
}

function pushSpan(text: string, from: number, to: number, out: SentenceSpan[]) {
  let start = from;
  let end = to;
  while (start < end && isWhitespace(text[start])) {
    start += 1;
  }
  while (end > start && isWhitespace(text[end - 1])) {
    end -= 1;
  }
  if (end > start) {
    out.push({ text: text.slice(start, end), start, end });
  }
}

/**
 * Splits text into sentences and keeps their offsets in the original string.
 *
 * Rules:
 * - A line break always ends a sentence (headings and list items often have no punctuation).
 * - `.`, `!`, `?` and `…` end a sentence when followed by whitespace (or the end of the text) and
 *   the next word does not start with a lowercase letter. Closing quotes and brackets right after
 *   the punctuation stay with the sentence.
 * - A `.` after a known abbreviation (`Mr.`, `e.g.`) or a single capital initial does not end a sentence.
 * - Decimals and versions (`3.14`, `v1.2`) never split because no whitespace follows the dot.
 * - Text with no terminal punctuation is returned as one sentence.
 */
export function splitSentences(text: string): SentenceSpan[] {
  const out: SentenceSpan[] = [];
  let sentenceStart = 0;
  let i = 0;

  while (i < text.length) {
    const ch = text[i];

    if (ch === '\n') {
      pushSpan(text, sentenceStart, i, out);
      sentenceStart = i + 1;
      i += 1;
      continue;
    }

    if (!TERMINALS.includes(ch)) {
      i += 1;
      continue;
    }

    // Consume the whole run of terminal punctuation, then any closing quotes or brackets
    const punctuationStart = i;
    let end = i;
    while (end < text.length && TERMINALS.includes(text[end])) {
      end += 1;
    }
    while (end < text.length && CLOSERS.includes(text[end])) {
      end += 1;
    }

    const atEnd = end >= text.length;
    const followedBySpace = atEnd || isWhitespace(text[end]);

    let isBoundary = followedBySpace;

    if (isBoundary && !atEnd) {
      let next = end;
      while (next < text.length && isWhitespace(text[next]) && text[next] !== '\n') {
        next += 1;
      }
      if (next < text.length && isLowercaseLetter(text[next])) {
        isBoundary = false;
      }
    }

    const punctuation = text.slice(punctuationStart, end).replace(/[^.!?…]/g, '');
    if (isBoundary && punctuation === '.' && isAbbreviationOrInitial(wordBefore(text, i))) {
      isBoundary = false;
    }

    if (isBoundary) {
      pushSpan(text, sentenceStart, end, out);
      sentenceStart = end;
    }

    i = end;
  }

  pushSpan(text, sentenceStart, text.length, out);
  return out;
}
