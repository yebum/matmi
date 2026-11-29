import { supportedFoods, type SupportedFood } from '../data/supportedFoods';

// Keep Unicode letters from scripts such as Korean and Thai while folding Latin accents.
export function normalizeMenuText(value: string): string {
  return value.toLocaleLowerCase().replace(/đ/g, 'd')
    // OCR often returns Thai sara am as nikhahit + sara aa; fold it back.
    .replace(/ํ\s*า/g, 'ำ')
    .normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').replace(/\s+/g, ' ').trim()
    // Digit/letter confusions inside words ("PH0", "BAKS0", "TT3OK"): only in tokens that already mix both.
    .split(' ').map(token => /\p{L}/u.test(token) && /\d/.test(token) ? token.replace(/0/g, 'o').replace(/1/g, 'l').replace(/5/g, 's') : token).join(' ');
}

const compact = (value: string) => value.replace(/ /g, '');
const isLatin = (value: string) => /^[a-z0-9 ]+$/.test(value);

type AliasEntry = { food: SupportedFood; tokens: number; compact: string; latin: boolean };

// Optimal string alignment distance (Levenshtein + adjacent swaps), stopping once it passes `cap`.
export function editDistance(a: string, b: string, cap = 3): number {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prevPrev: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, prevPrev[j - 2] + 1);
      row.push(value);
      best = Math.min(best, value);
    }
    if (best > cap) return cap + 1;
    prevPrev = prev; prev = row;
  }
  return prev[b.length];
}

// OCR typically drops or swaps a letter in longer names; short names must match exactly.
export function allowedEdits(length: number): number {
  return length >= 10 ? 2 : length >= 6 ? 1 : 0;
}

let index: AliasEntry[] | null = null;
function aliasIndex(): AliasEntry[] {
  if (index) return index;
  const entries = new Map<string, AliasEntry>();
  for (const food of supportedFoods) {
    for (const alias of [food.name, food.nativeName ?? '', ...food.aliases]) {
      const spaced = normalizeMenuText(alias);
      if (!spaced) continue;
      const key = `${food.id}|${spaced}`;
      if (!entries.has(key)) entries.set(key, { food, tokens: spaced.split(' ').length, compact: compact(spaced), latin: isLatin(spaced) });
    }
  }
  // Longer aliases first so "bun bo hue" claims its words before "bun bo" or "pho" could.
  index = [...entries.values()].sort((a, b) => b.compact.length - a.compact.length);
  return index;
}

export type AliasSpan = { food: SupportedFood; start: number; end: number; edits: number };

/** Find dish names inside one line of normalized words. Returns non-overlapping spans in reading order. */
export function matchTokens(words: string[]): AliasSpan[] {
  const spans: AliasSpan[] = [];
  const used = new Set<number>();
  const lineCompact = compact(words.join(' '));
  for (const entry of aliasIndex()) {
    if (spans.some(span => span.food.id === entry.food.id)) continue;
    if (!entry.latin) {
      // Korean and Thai menus often omit spaces ("떡볶이1인분"), so look inside the line.
      if (entry.compact.length >= 2 && lineCompact.includes(entry.compact)) {
        const start = Math.max(0, words.findIndex(word => word.includes(entry.compact) || entry.compact.includes(word)));
        spans.push({ food: entry.food, start, end: start + 1, edits: 0 });
      }
      continue;
    }
    const budget = allowedEdits(entry.compact.length);
    let best: AliasSpan | null = null;
    for (let size = Math.max(1, entry.tokens - 1); size <= Math.min(words.length, entry.tokens + 1); size++) {
      for (let start = 0; start + size <= words.length; start++) {
        let overlaps = false;
        for (let i = start; i < start + size; i++) if (used.has(i)) overlaps = true;
        if (overlaps) continue;
        const candidate = compact(words.slice(start, start + size).join(' '));
        const edits = candidate === entry.compact ? 0 : budget ? editDistance(candidate, entry.compact, budget) : budget + 1;
        if (edits <= budget && (!best || edits < best.edits)) best = { food: entry.food, start, end: start + size, edits };
      }
    }
    if (best) {
      spans.push(best);
      for (let i = best.start; i < best.end; i++) used.add(i);
    }
  }
  return spans.sort((a, b) => a.start - b.start);
}

export function detectSupportedFoods(rawText: string): SupportedFood[] {
  const found: SupportedFood[] = [];
  for (const line of rawText.split(/\r?\n/).map(normalizeMenuText).filter(Boolean)) {
    for (const span of matchTokens(line.split(' '))) if (!found.includes(span.food)) found.push(span.food);
  }
  return found;
}
