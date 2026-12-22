import {
  CalendarType,
  MediaPlayerSettings,
  MeetingAssistantEventSource,
  MeetingChatMessageType,
  MeetingFilterEventCondition,
  MeetingPlatform,
  MeetingRecordingMode,
  MeetingStatus,
  MeetingAttendeeType,
  MeetingRecorder,
  DesktopAutoRecord,
  DesktopConsentNotice,
  ScreenShareRecordingMode,
} from '../enums/index.js';
import { ICalendarAutoJoin } from './calendar.js';

export interface IMeetingAttendee {
  email: string;
  name: string;
  type: MeetingAttendeeType;
  events: { code: string; createdAt: Date }[];
}

export interface IMeetingEvent {
  _id: string;
  meetingAssistantEventId: string;
  meetingURL: string;
  title: string;
  description?: string;
  meetingLanguage: string;
  meetingAssistantId: string;
  mediaId?: string;
  platform: MeetingPlatform;
  currentStatus: MeetingStatus;
  startTime: Date;
  endTime?: Date;
  tags: string[];
  attendees: IMeetingAttendee[];
  folderId?: string;
  speakers: { timestamp: number; name: string }[];
  history: IMeetingEventHistory[];
  createdAt?: Date;
  updatedAt?: Date;
  source?: MeetingAssistantEventSource | CalendarType;
  chatMessages?: IMeetingChatMessage[];
}

export interface IMeetingChatMessage {
  messageType: MeetingChatMessageType;
  message: string;
  createdAt: Date;
  /** 'inbound' is a participant's reply; 'outbound' or absent is a message the assistant sent. */
  direction?: 'inbound' | 'outbound';
  /** The participant's name on an inbound message. */
  sender?: string;
}

export interface IDesktopMeetingPolicy {
  recorder: MeetingRecorder;
  autoRecord: DesktopAutoRecord;
  consentNotice: DesktopConsentNotice;
  consentMessages: string[];
}

export interface IMeetingEventHistory {
  status: MeetingStatus;
  createdAt: Date;
  code: string;
  message: string;
}

export interface IMeetingScheduleRequest {
  meetingURL: string;
  title: string;
  meetingDate?: Date;
  meetingLanguage?: string;
  tags?: string[];
}

/** A company rule that keeps the assistant out of the meetings it matches. */
export interface IMeetingExcludeRule {
  ruleId: string;
  field: 'email' | 'meetingLink';
  condition: MeetingFilterEventCondition;
  value: string;
  enabled: boolean;
}

export interface IMeetingAssistantConsent {
  enabled?: boolean;
  messages?: string[];
  desktopNotice?: DesktopConsentNotice;
}

/** The assistant settings a company applies to all its members. */
export interface IGlobalAssistantSettings {
  name?: string;
  recordingMode?: MeetingRecordingMode;
  screenShareMode?: ScreenShareRecordingMode;
  embedMediaPlayer?: MediaPlayerSettings;
  autoJoin?: Partial<ICalendarAutoJoin>;
  excludeRules?: IMeetingExcludeRule[];
  consent?: IMeetingAssistantConsent;
  recorder?: MeetingRecorder;
  desktop?: { autoRecord?: DesktopAutoRecord };
}
