import type {
  ConfidenceBand,
  IParagraph,
  ISpeaker,
  ITranscriptSegment,
  IWordEntity,
  ParagraphOptions,
  SegmentGroup,
  TranscriptTextRun,
} from '../interfaces/transcript.js';

export const LOW_CONFIDENCE = 0.75;
export const VERY_LOW_CONFIDENCE = 0.55;

/**
 * A pause this long reads as the end of a thought, so the paragraph ends with
 * it. Below this, speech is continuous and breaking would cut mid-sentence.
 */
export const PARAGRAPH_PAUSE_SEC = 2;

/**
 * Ceiling for a speaker who never pauses. Without it a monologue stays one
 * paragraph however long it runs.
 */
export const PARAGRAPH_MAX_SEGMENTS = 6;

interface SegmentLike {
  speakerId?: string | number | null;
  instances?: Array<{
    start?: string | number;
    end?: string | number;
    startInSec?: number;
    endInSec?: number;
  }>;
}

/**
 * Group flat transcript segments into paragraphs by speaker.
 *
 * Consecutive segments with the same speakerId are merged into one paragraph.
 * Optionally enriches speaker metadata from a speakers array.
 *
 * @param segments - Flat array of transcript segments from the API
 * @param speakers - Optional speaker metadata for enrichment (images, names)
 * @returns Grouped paragraphs for display (display grouping by speaker)
 */
export function groupSegmentsByParagraph(
  segments: ITranscriptSegment[],
  speakers?: ISpeaker[]
): IParagraph[] {
  if (!segments || segments.length === 0) return [];

  const speakerMap = new Map<string, ISpeaker>();
  if (speakers) {
    for (const s of speakers) {
      speakerMap.set(String(s.id), s);
    }
  }

  const paragraphs: IParagraph[] = [];
  let currentParagraph: IParagraph | null = null;

  for (const segment of segments) {
    const speakerId = String(segment.speakerId);

    // Start a new paragraph if speaker changes or first segment
    if (!currentParagraph || String(currentParagraph.speakerId) !== speakerId) {
      const speakerMeta = speakerMap.get(speakerId);
      const firstInstance = segment.instances?.[0];

      currentParagraph = {
        id: paragraphs.length,
        speakerId,
        speaker: segment.speaker,
        language: segment.language,
        isEntity: segment.isEntity,
        start: firstInstance?.start ?? firstInstance?.startInSec ?? 0,
        end: firstInstance?.end ?? firstInstance?.endInSec ?? 0,
        isFinal: true,
        sentences: [],
      };

      // Enrich with speaker metadata if available
      if (speakerMeta) {
        currentParagraph.speaker = {
          ...currentParagraph.speaker,
          name: speakerMeta.name,
        };
      }

      paragraphs.push(currentParagraph);
    }

    // Add sentence to current paragraph
    const instance = segment.instances?.[0];
    currentParagraph.sentences.push({
      id: segment.id,
      text: segment.text,
      start: instance?.start ?? instance?.startInSec ?? 0,
      end: instance?.end ?? instance?.endInSec ?? 0,
      confidence: segment.confidence,
      entities: segment.entities,
    });

    // Update paragraph end time to the latest sentence
    currentParagraph.end = instance?.end ?? instance?.endInSec ?? currentParagraph.end;
  }

  return paragraphs;
}

/**
 * Format seconds into transcript display time (H:MM:SS or HH:MM:SS).
 *
 * @param seconds - Time in seconds
 * @returns Formatted time string
 */
export function formatTranscriptTime(seconds: number | string): string {
  const totalSeconds = typeof seconds === 'string' ? parseFloat(seconds) : seconds;
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00:00';

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);

  return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Parse a transcript time string (H:MM:SS or HH:MM:SS) into seconds.
 *
 * @param timeStr - Time string like "1:23:45" or "01:23:45"
 * @returns Time in seconds
 */
export function parseTranscriptTime(timeStr: string): number {
  if (!timeStr) return 0;

  // Handle numeric input
  if (!timeStr.includes(':')) {
    const numeric = parseFloat(timeStr);
    return Number.isFinite(numeric) ? numeric : 0;
  }

  // H:MM:SS or MM:SS; any other shape, an empty part or a non-number part is malformed
  const parts = timeStr.split(':').map((part) => (part.trim() === '' ? NaN : Number(part)));
  if (!parts.every(Number.isFinite)) return 0;
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

export function confidenceBand(confidence: unknown): ConfidenceBand {
  if (typeof confidence !== 'number' || !Number.isFinite(confidence)) return 'ok';
  if (confidence <= 0 || confidence > 1) return 'ok';
  if (confidence < VERY_LOW_CONFIDENCE) return 'very-low';
  if (confidence < LOW_CONFIDENCE) return 'low';
  return 'ok';
}

/** Provisional text from a live `transcript-interim` payload: '' clears it, null means the payload is malformed. */
export function parseLiveInterimText(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const { text } = payload as { text?: unknown };
  return typeof text === 'string' ? text.trim() : null;
}

/** Parse `HH:MM:SS.mmm`, `H:MM:SS` or `MM:SS` to seconds. */
export function timestampToSeconds(ts: string): number {
  try {
    const [timePart, msPart] = ts.split('.');
    const parts = timePart.split(':').map(Number);
    let secs = 0;
    if (parts.length === 3) secs = parts[0] * 3600 + parts[1] * 60 + parts[2];
    else if (parts.length === 2) secs = parts[0] * 60 + parts[1];
    else secs = parts[0];
    if (msPart) secs += parseInt(msPart.padEnd(3, '0')) / 1000;
    return isNaN(secs) ? 0 : secs;
  } catch {
    return 0;
  }
}

/** Seconds for either boundary form. Unparseable input is 0, never NaN. */
export function toSeconds(value: string | number | null | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  return timestampToSeconds(value);
}

/** Start time in seconds of a segment's first instance. */
export function segmentStartSec(segment: SegmentLike | undefined): number {
  const inst = segment?.instances?.[0];
  return inst?.startInSec ?? toSeconds(inst?.start);
}

/** End time in seconds of a segment's first instance. */
export function segmentEndSec(segment: SegmentLike | undefined): number {
  const inst = segment?.instances?.[0];
  return inst?.endInSec ?? toSeconds(inst?.end);
}

/**
 * Group consecutive segments into display paragraphs. A paragraph ends when the speaker changes, when they pause,
 * or when it has run long, so a long monologue does not arrive as one wall of text under a single timestamp.
 * `groupSegmentsByParagraph` breaks on the speaker only.
 */
export function groupSegmentsIntoParagraphs<T extends SegmentLike>(
  segments: T[],
  options: ParagraphOptions = {},
): SegmentGroup<T>[] {
  const maxSegments = options.maxSegments ?? PARAGRAPH_MAX_SEGMENTS;
  const pauseSec = options.pauseSec ?? PARAGRAPH_PAUSE_SEC;
  const groups: SegmentGroup<T>[] = [];
  let current: SegmentGroup<T> | null = null;
  let previousEnd: number | null = null;

  for (const seg of segments ?? []) {
    const speakerId = String(seg.speakerId ?? '');
    const start = segmentStartSec(seg);
    const end = segmentEndSec(seg);

    // A missing or unparseable time must not invent a break, so an unknown
    // gap reads as none.
    const gap =
      previousEnd != null && Number.isFinite(start) && Number.isFinite(previousEnd)
        ? start - previousEnd
        : 0;

    const speakerChanged = !current || current.speakerId !== speakerId;
    const paused = gap >= pauseSec;
    const tooLong = !!current && current.segments.length >= maxSegments;

    if (speakerChanged || paused || tooLong) {
      current = { speakerId, segments: [] };
      groups.push(current);
    }
    current!.segments.push(seg);
    if (Number.isFinite(end)) previousEnd = end;
  }

  return groups;
}

/**
 * Locates `word` in `text` at or after `cursor`, preferring a whole-word hit.
 *
 * A bare indexOf matches inside other words — a one-letter entity lands inside
 * the next long word, which shifts the cursor and misaligns every following
 * word's timing. Typographic apostrophes are folded so ASCII entity text still
 * matches curly text.
 */
function findWordAt(text: string, word: string, cursor: number): number {
  const fold = (v: string) => v.replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"');
  const haystack = fold(text);
  const needle = fold(word);
  const isBoundary = (index: number) => {
    const before = index === 0 ? ' ' : haystack[index - 1];
    const after = index + needle.length >= haystack.length ? ' ' : haystack[index + needle.length];
    return !/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after);
  };

  let from = cursor;
  while (from <= haystack.length) {
    const idx = haystack.indexOf(needle, from);
    if (idx === -1) break;
    if (isBoundary(idx)) return idx;
    from = idx + 1;
  }
  // Fall back to a loose hit so a punctuation-glued word still gets its timing.
  return haystack.indexOf(needle, cursor);
}

export function transcriptTextRuns(text: string, entities: readonly IWordEntity[], speakerId: string): TranscriptTextRun[] {
  const runs: TranscriptTextRun[] = [];
  let cursor = 0;

  for (const entity of entities) {
    const wordText = entity.text?.trim();
    if (!wordText) continue;
    // A word missing from the sentence text is never shown, or a save would write it into the transcript
    const idx = findWordAt(text, wordText, cursor);
    if (idx === -1) continue;
    if (idx > cursor) runs.push({ text: text.slice(cursor, idx) });
    runs.push({
      text: wordText,
      word: {
        entityId: entity.id ?? '',
        startInSec: entity.instances?.startInSec ?? 0,
        endInSec: entity.instances?.endInSec ?? 0,
        confidence: entity.confidence ?? 1,
        speakerId: entity.speakerId ?? speakerId,
      },
    });
    cursor = idx + wordText.length;
  }

  if (cursor < text.length) runs.push({ text: text.slice(cursor) });
  return runs;
}
