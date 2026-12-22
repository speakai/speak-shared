import { AutoJoinStatus, CalendarType, MeetingPlatform, MeetingAttendeeType, MeetingRecorder } from '../enums/index.js';

export interface ICalendarEvent {
  _id: string;
  eventId: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  platform: MeetingPlatform;
  meetingURL: string;
  calendarType: CalendarType | string;
  eventStatus: string;
  accountId: string;
  meetingStatus: string;
  attendees: ICalendarAttendee[];
  isActive?: boolean;
  calendarId?: string;
  selfDeclined?: boolean;
}

export interface ICalendarAttendee {
  email: string;
  name: string;
  type: MeetingAttendeeType;
  events: { code: string; createdAt: Date }[];
}

export interface ICalendarSync {
  _id?: string;
  calendarId: string;
  calendarName: string;
  calendarType: CalendarType;
  email: string;
  isActive: boolean;
  isDeleted: boolean;
  autoJoin?: Record<
    `${MeetingPlatform.ZOOM | MeetingPlatform.GOOGLE_MEET | MeetingPlatform.MICROSOFT_TEAMS | MeetingPlatform.WEBEX}`,
    `${AutoJoinStatus}`
  >;
  lastSyncAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export type UpcomingCalendarEventResponse = Pick<
  ICalendarEvent,
  'eventId' | 'calendarType' | 'title' | 'platform' | 'meetingURL' | 'meetingStatus'
> & {
  startTime: string;
  endTime: string;
  recordDecision?: IRecordDecision;
};

export interface IRecordDecision {
  record: boolean;
  reason: string;
  recorder: MeetingRecorder;
  claimedByDeviceId?: string;
  claimedAt?: string;
}
