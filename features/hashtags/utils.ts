import type { ParsedHashtag } from './types';

// Matches # followed by one or more word chars including Unicode ranges for:
// Latin extended, Cyrillic, CJK unified ideographs, Hiragana, Katakana.
// Must not start with a digit alone and stops before punctuation/spaces.
const HASHTAG_PATTERN =
  /#([\p{L}\p{N}_][\p{L}\p{N}_]*)/gu;

// Characters that must NOT immediately precede # for it to trigger as a tag
// (avoids matches inside URLs and emails)
const INVALID_PREFIX = /[\w./@]/;

export function extractHashtags(text: string): ParsedHashtag[] {
  if (!text) return [];

  const results: ParsedHashtag[] = [];
  const regex = new RegExp(HASHTAG_PATTERN.source, 'gu');
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const start = match.index;
    const charBefore = start > 0 ? text[start - 1] : '';
    if (INVALID_PREFIX.test(charBefore)) continue;

    const tagText = match[1];
    if (!tagText || /^\d+$/.test(tagText)) continue; // skip pure-number tags

    results.push({
      raw: match[0],
      tag: normalizeHashtag(tagText),
      start,
      end: start + match[0].length,
    });
  }

  return results;
}

export function normalizeHashtag(raw: string): string {
  return raw.replace(/^#+/, '').toLowerCase().trim();
}

export function deduplicateHashtags(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const tag of tags) {
    const normalized = normalizeHashtag(tag);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result;
}

export function extractUniqueHashtags(text: string): string[] {
  return deduplicateHashtags(extractHashtags(text).map((h) => h.tag));
}

export function isValidHashtag(tag: string): boolean {
  const normalized = normalizeHashtag(tag);
  if (!normalized || normalized.length === 0 || normalized.length > 100) return false;
  if (/^\d+$/.test(normalized)) return false;
  return /^[\p{L}\p{N}_]+$/u.test(normalized);
}

export function buildHashtagHref(tag: string): string {
  return `/hashtag/${encodeURIComponent(normalizeHashtag(tag))}`;
}

/** Splits text into segments: plain strings and hashtag tokens. */
export type TextSegment =
  | { type: 'text'; content: string }
  | { type: 'hashtag'; tag: string; raw: string };

export function segmentTextByHashtags(text: string): TextSegment[] {
  if (!text) return [{ type: 'text', content: '' }];

  const parsed = extractHashtags(text);
  if (parsed.length === 0) return [{ type: 'text', content: text }];

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const { raw, tag, start, end } of parsed) {
    if (start > cursor) {
      segments.push({ type: 'text', content: text.slice(cursor, start) });
    }
    segments.push({ type: 'hashtag', tag, raw });
    cursor = end;
  }

  if (cursor < text.length) {
    segments.push({ type: 'text', content: text.slice(cursor) });
  }

  return segments;
}

/** Returns the hashtag prefix being typed at the current cursor position. */
export function getHashtagQueryAtCursor(
  text: string,
  cursorPos: number,
): string | null {
  const before = text.slice(0, cursorPos);
  const match = before.match(/#([\p{L}\p{N}_]*)$/u);
  if (!match) return null;

  // Don't trigger inside a URL
  const hashStart = cursorPos - match[0].length;
  const charBefore = hashStart > 0 ? before[hashStart - 1] : '';
  if (INVALID_PREFIX.test(charBefore)) return null;

  return match[1].toLowerCase();
}

export function replaceHashtagQueryAtCursor(
  text: string,
  cursorPos: number,
  replacement: string,
): { text: string; newCursorPos: number } {
  const before = text.slice(0, cursorPos);
  const after = text.slice(cursorPos);
  const match = before.match(/#([\p{L}\p{N}_]*)$/u);
  if (!match) return { text, newCursorPos: cursorPos };

  const hashStart = cursorPos - match[0].length;
  const newBefore = before.slice(0, hashStart) + `#${replacement} `;
  const newCursorPos = newBefore.length;
  return { text: newBefore + after, newCursorPos };
}
