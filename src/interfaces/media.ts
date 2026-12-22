import { FieldType, MediaType, MediaState, ThumbnailOrigin } from '../enums/index.js';
import { ITranscriptInstance } from './transcript.js';

/** Insight item — used for all insight categories (keywords, people, brands, etc.) */
export interface IInsightItem {
  id: number | string;
  name: string;
  isCustom?: boolean;
  isDeleted?: boolean;
  instances?: ITranscriptInstance[];
}


export interface ISentiment {
  document: {
    Compound: number;
    Negative: number;
    Neutral: number;
    Positive: number;
  };
  sentences: ISentenceSentiment[];
}

export interface ISentenceSentiment {
  id: number;
  speakerId: string | number;
  text: string;
  confidence: number;
  language: string;
  score?: {
    compound: number;
    neg: number;
    neu: number;
    pos: number;
  };
  instances: {
    start: string;
    end: string;
    startInSec: number;
    endInSec: number;
  }[];
}

/** Conversation signals worked out from the transcript, speakers and sentiment of a processed call. */
export interface IConversationMetrics {
  /** The speaker taken to be the agent, or null when that is unclear. */
  agentSpeakerId: string | number | null;
  /** Questions the agent asked. */
  questionCount: number;
  /** Speaker changes between one sentence and the next. */
  turnSwitches: number;
  /** Mean compound sentiment over the last part of the call, -1 to 1. */
  sentimentEnd: number;
  version: number;
}

/** Revision of the transcript a payload was read at; it increases on every transcript write and is 0 for media saved before revisions existed */
export interface IMediaTranscriptMeta {
  transcriptRevision: number;
}

export interface IMedia {
  _id: string;
  mediaId: string;
  name: string;
  description: string;
  mediaType: MediaType;
  state: MediaState;
  privacyMode: string;
  sourceLanguage: string;
  originalSourceLanguage: string;
  tags: string[];
  folderId: string;
  externalId: string;
  size: number;
  duration: {
    start: string;
    end: string;
    inSecond: number;
  };
  processingProgress: string;
  isFavorite: boolean;
  isDeleted: boolean;
  count?: {
    wordCount: number;
    characterCount: number;
    characterCountWithoutSpace: number;
  };
  fields: IMediaFieldValue[];
  sentiment: ISentiment[];
  summary: {
    original: {
      text: string;
      createdAt: Date;
    };
  };
  sourceUrl: string;
  uploadType: string;
  feedback: {
    sentiment: number;
    summary: number;
    transcription?: number;
  };
  integrations: {
    youtubeId: string;
    vimeoId: string;
    zoomId: string;
  };
  failure?: {
    attempt: number;
    code: number;
    message: string;
  };
  text?: string;
  rawText?: string;
  remark: string;
  originalCreatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMediaFieldValue {
  id: string;
  value: string;
  /** The field's name and type, sent with a single media but not in a list. */
  name?: string;
  type?: FieldType;
}

export interface IMediaUploadRequest {
  name: string;
  url: string;
  mediaType: MediaType;
  description?: string;
  sourceLanguage?: string;
  tags?: string[];
  folderId?: string;
  callbackUrl?: string;
  fields?: IMediaFieldValue[];
}

export interface IMediaStatus {
  name: string;
  state: MediaState;
  mediaType: MediaType;
  duration: {
    start: string;
    end: string;
    inSecond: number;
  };
  createdAt: Date;
}

export interface IMediaStatistics {
  totalCount: number;
  totalDuration: number;
  totalSize: number;
  audioCount: number;
  videoCount: number;
  textCount: number;
}

export interface IMediaProcessRequest {
  id: string;
  mediaType: MediaType;
  isPaid?: boolean;
}

export interface IMediaProcessResponse {
  mediaId: string;
  mediaType: MediaType;
  state?: string;
  totalCost?: number;
}

export interface IMediaUpdateRequest {
  name?: string;
  description?: string;
  folderId?: string;
  tags?: string[];
  remark?: string;
  manageBy?: string;
  status?: string;
}

export interface IMediaMoveRequest {
  mediaIds: string[];
  folderId: string;
}

export interface IMediaListResponse {
  totalCount: number;
  pages: number;
  mediaList: IMediaListItem[];
}

export interface IMediaListItem {
  _id?: string;
  mediaId: string;
  name: string;
  description: string;
  mediaType: MediaType;
  state: string;
  sourceLanguage: string;
  tags: string[];
  folderId: string;
  size: number;
  duration: {
    start: string;
    end: string;
    inSecond: number;
  };
  processingProgress: string;
  isFavorite: boolean;
  remark: string;
  status?: string;
  manageBy?: string;
  privacyMode?: string;
  fields?: IMediaFieldValue[];
  sentiment?: Pick<ISentiment, 'document'>[];
  count?: IMedia['count'];
  thumbnailUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export const CUSTOM_THUMBNAIL_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const CUSTOM_THUMBNAIL_MAX_BYTES = 10 * 1024 * 1024;

export interface ThumbnailView {
  url?: string;
  source?: ThumbnailOrigin;
  pending?: boolean;
  error?: string;
}
