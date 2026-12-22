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
  /** The calendar's owner declined the invitation. */
  selfDeclined?: boolean;
}

export interface ICalendarAttendee {
  email: string;
  name: string;
  type: MeetingAttendeeType;
  events: { code: string; createdAt: Date }[];
}

/** Which meetings the assistant joins by itself, for each platform it can join. */
export type ICalendarAutoJoin = Record<
  `${MeetingPlatform.ZOOM | MeetingPlatform.GOOGLE_MEET | MeetingPlatform.MICROSOFT_TEAMS | MeetingPlatform.WEBEX}`,
  `${AutoJoinStatus}`
>;

export interface ICalendarSync {
  _id?: string;
  calendarId: string;
  calendarName: string;
  calendarType: CalendarType;
  email: string;
  isActive: boolean;
  isDeleted: boolean;
  autoJoin?: ICalendarAutoJoin;
  lastSyncAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

/** One row of a calendar's event list. */
export type CalendarEventListItem = Pick<
  ICalendarEvent,
  | '_id'
  | 'eventId'
  | 'accountId'
  | 'calendarId'
  | 'calendarType'
  | 'eventStatus'
  | 'platform'
  | 'meetingURL'
  | 'title'
  | 'meetingStatus'
  | 'selfDeclined'
> & {
  startTime: string;
  endTime: string;
  attendeeCount?: number;
};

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
