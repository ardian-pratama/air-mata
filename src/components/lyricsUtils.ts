import type { LyricLineItem } from '../config/media';

export interface LyricToken {
  word: string;
  emphasize: boolean;
}

export interface ActiveLyricState {
  activeLine: LyricLineItem | null;
  activeIndex: number;
  prevLine: LyricLineItem | null;
  nextLine: LyricLineItem | null;
}

/** Pecah string baris menjadi token kata; `*kata*` mendapat flag emphasize amber. */
export function parseLyricTokens(rawText: string): LyricToken[] {
  const trimmed = String(rawText ?? '').trim();
  if (!trimmed) {
    return [
      { word: '·', emphasize: false },
      { word: '·', emphasize: false },
      { word: '·', emphasize: false },
    ];
  }
  const parts = trimmed.split(/\s+/).filter(Boolean);
  const tokens: LyricToken[] = [];
  let inStarBlock = false;
  for (let i = 0; i < parts.length; i++) {
    let p = parts[i];
    const startsWith = p.startsWith('*');
    const endsWith = p.endsWith('*') && p.length > 1;
    let emph = inStarBlock;
    if (startsWith && endsWith) {
      emph = true;
      p = p.slice(1, -1);
    } else if (startsWith) {
      emph = true;
      inStarBlock = true;
      p = p.slice(1);
    } else if (endsWith) {
      emph = true;
      inStarBlock = false;
      p = p.slice(0, -1);
    }
    const clean = p.replace(/\*/g, '');
    if (clean) tokens.push({ word: clean, emphasize: emph });
  }
  if (tokens.length === 0) {
    return [
      { word: '·', emphasize: false },
      { word: '·', emphasize: false },
      { word: '·', emphasize: false },
    ];
  }
  return tokens;
}

/** Memilih baris lirik aktif berdasarkan waktu lagu global + baris sebelum/sesudah. */
export function getActiveLyricState(
  lyrics: readonly LyricLineItem[],
  globalTime: number
): ActiveLyricState {
  let activeIdx = -1;
  for (let i = 0; i < lyrics.length; i++) {
    const ln = lyrics[i];
    if (globalTime >= ln.start && globalTime < ln.end) {
      activeIdx = i;
      break;
    }
  }
  if (activeIdx === -1) {
    let prevLine: LyricLineItem | null = null;
    let nextLine: LyricLineItem | null = null;
    for (let i = 0; i < lyrics.length; i++) {
      if (lyrics[i].end <= globalTime) prevLine = lyrics[i];
      if (!nextLine && lyrics[i].start > globalTime) nextLine = lyrics[i];
    }
    return { activeLine: null, activeIndex: -1, prevLine, nextLine };
  }
  return {
    activeLine: lyrics[activeIdx],
    activeIndex: activeIdx,
    prevLine: activeIdx > 0 ? lyrics[activeIdx - 1] : null,
    nextLine: activeIdx < lyrics.length - 1 ? lyrics[activeIdx + 1] : null,
  };
}

/** Auto-fit ukuran font (min 64px, max sesuai varian) untuk batas maksimal 3 baris. */
export function computeAutoFitFontSize(
  text: string,
  minPx = 64,
  maxPx = 128,
  maxWidth = 1480
): number {
  const str = String(text ?? '').trim() || '· · ·';
  const charCount = Math.max(1, str.length);
  const wordCount = str.split(/\s+/).filter(Boolean).length;
  const targetLines = charCount <= 12 && wordCount <= 2 ? 1 : charCount <= 30 ? 2 : 3;
  const charsPerLine = Math.max(4, Math.ceil(charCount / targetLines) * 1.06);
  const fitted = Math.floor(maxWidth / (charsPerLine * 0.56));
  return Math.max(minPx, Math.min(maxPx, fitted));
}
