/** Why the original behind a translated media cannot be shown. */
export type SourceTranscriptReason =
  | 'no-link'
  | 'original-not-retained'
  | 'source-deleted'
  | 'source-missing'
  | 'source-not-ready'
  | 'source-has-no-transcript';

export interface ISourceTranscriptUnavailable {
  available: false;
  reason: SourceTranscriptReason;
}

/** Enough to offer the original transcript, without the transcript itself. */
export interface ISourceTranscriptSummary {
  available: true;
  sourceMediaId: string;
  sourceLanguage: string;
  mediaType: string;
}
