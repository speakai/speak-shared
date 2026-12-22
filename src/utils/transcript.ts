import type {
  ConfidenceBand,
  IParagraph,
  ISpeaker,
  ITranscriptInstance,
  ITranscriptSegment,
  IWordEntity,
  ParagraphOptions,
  SegmentGroup,
  TranscriptTextRun,
} from '../interfaces/transcript.js';
import { toSeconds } from './time.js';

export const LOW_CONFIDENCE = 0.75;
export const VERY_LOW_CONFIDENCE = 0.55;

export const PARAGRAPH_PAUSE_SEC = 2;
export const PARAGRAPH_MAX_SEGMENTS = 6;

interface SegmentLike {
  speakerId?: ITranscriptSegment['speakerId'] | null;
  instances?: Partial<ITranscriptInstance>[];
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

export function segmentStartSec(segment: SegmentLike | undefined): number {
  const inst = segment?.instances?.[0];
  return inst?.startInSec ?? toSeconds(inst?.start);
}

export function segmentEndSec(segment: SegmentLike | undefined): number {
  const inst = segment?.instances?.[0];
  return inst?.endInSec ?? toSeconds(inst?.end);
}

/** A new paragraph starts on a speaker change, a pause or the segment limit; both limits can be overridden in `options`. */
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

/** Prefers a whole-word match: a one-letter word found inside a longer one would shift the timing of every word after it. */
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
