export const MEETING_LINK_MAX_LENGTH = 2048;

export const MEETING_LINK_HOST_DOMAINS = ['zoom.us', 'zoomgov.com', 'webex.com', 'teams.microsoft.us'] as const;

export const MEETING_LINK_EXACT_HOSTS = ['meet.google.com', 'teams.microsoft.com', 'teams.live.com'] as const;

export const RECORDING_CONSENT_VALUES = ['Yes', 'No', 'N/A'] as const;

export type RecordingConsentValue = (typeof RECORDING_CONSENT_VALUES)[number];

export enum MeetingPlatform {
  GOOGLE_MEET = 'googleMeet',
  ZOOM = 'zoom',
  MICROSOFT_TEAMS = 'microsoftTeams',
  WEBEX = 'webex',
  SLACK = 'slack',
  OTHER = 'other',
}

export const MEETING_PLATFORM_LABELS: Readonly<Record<MeetingPlatform, string>> = {
  [MeetingPlatform.ZOOM]: 'Zoom',
  [MeetingPlatform.GOOGLE_MEET]: 'Google Meet',
  [MeetingPlatform.MICROSOFT_TEAMS]: 'Microsoft Teams',
  [MeetingPlatform.WEBEX]: 'Webex',
  [MeetingPlatform.SLACK]: 'Slack',
  [MeetingPlatform.OTHER]: 'Other',
};

export enum MeetingStatus {
  WILL_JOIN = 'willJoin',
  SCHEDULED = 'scheduled',
  READY = 'ready',
  JOINING_CALL = 'joiningCall',
  IN_WAITING_ROOM = 'inWaitingRoom',
  IN_CALL_NOT_RECORDING = 'inCallNotRecording',
  RECORDING_PERMISSION_DENIED = 'recordingPermissionDenied',
  IN_CALL_RECORDING = 'inCallRecording',
  CALL_ENDED = 'callEnded',
  DONE = 'done',
  FATAL = 'fatal',
  ANALYSIS_DONE = 'analysisDone',
  PAUSED = 'paused',
  RESUMED = 'resumed',
  CANCELLED = 'cancelled',
  NOT_INVITED = 'notInvited',
}

export enum MeetingRecordingMode {
  SPEAKER_VIEW = 'speakerView',
  GALLERY_VIEW = 'galleryView',
  GALLERY_VIEW_V2 = 'galleryViewV2',
  AUDIO_ONLY = 'audioOnly',
}

export enum ScreenShareRecordingMode {
  HIDE = 'hide',
  BESIDE = 'beside',
  OVERLAP = 'overlap',
}

export enum MeetingSummarySettings {
  SELF = 'self',
  ALL_ATTENDEES = 'allAttendees',
  NONE = 'none',
}

export enum MediaPlayerSettings {
  ALL_ATTENDEES = 'allAttendees',
  TEAM_MEMBERS = 'teamMembers',
  FOLDER_TEAM_MEMBERS = 'folderTeamMembers',
  SELF = 'self',
  NONE = 'none',
}

export enum MeetingFilterEventCondition {
  CONTAINS = 'contains',
  EQUALS = 'equals',
}

export enum MeetingAttendeeType {
  HOST = 'host',
  ASSISTANT = 'assistant',
  SELF = 'self',
  GUEST = 'guest',
}

export enum MeetingAssistantEventSource {
  INSTANT = 'instant',
  ASSISTANT = 'assistant',
  DESKTOP = 'desktop',
}

export enum MeetingChatMessageType {
  WELCOME = 'welcome',
  SUMMARY = 'summary',
  NOTIFY = 'notify',
  EMBED_MEDIA_PLAYER = 'embedMediaPlayer',
  LEAVE = 'leave',
  CONSENT = 'consent',
  PARTICIPANT = 'participant',
}

export enum MeetingRecorder {
  DESKTOP_FIRST = 'desktopFirst',
  DESKTOP_ONLY = 'desktopOnly',
  BOT_ONLY = 'botOnly',
}

export enum DesktopAutoRecord {
  ALLOW = 'allow',
  PROMPT_ONLY = 'promptOnly',
  OFF = 'off',
}

export enum DesktopConsentNotice {
  OFF = 'off',
  REMIND = 'remind',
  REQUIRE = 'require',
}

export enum DesktopSystemAudioStatus {
  CAPTURED = 'captured',
  UNAVAILABLE = 'unavailable',
  SILENT = 'silent',
}

export enum DesktopClaimReason {
  CLAIMED = 'claimed',
  NOT_ENABLED = 'not-enabled',
  NO_CALENDAR_EVENT = 'no-calendar-event',
  OUTSIDE_WINDOW = 'outside-window',
  OTHER_DEVICE = 'other-device',
  BOT_RECORDING = 'bot-recording',
  BOT_SENT = 'bot-sent',
}
