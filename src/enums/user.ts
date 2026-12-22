export enum UserRole {
  ADMIN = 'admin',
  OWNER = 'owner',
  MEMBER = 'member',
}

export enum UserType {
  Individual = 'I',
  Company = 'C',
}

export enum UserPermissionType {
  FOLDER = 'folder',
  RECORDER = 'recorder',
  MEDIA = 'media',
  PAYMENT = 'payment',
  TEAM_MANAGEMENT = 'teamManagement',
  DEVELOPER = 'developer',
  PROFILE_SETTINGS = 'profileSettings',
  MEETING_ASSISTANT = 'meetingAssistant',
  LABELS = 'labels',
  COMMENTS = 'comments',
}

export enum UserActionType {
  CREATE = 'create',
  DOWNLOAD = 'download',
  UPDATE = 'update',
  EDIT = 'edit',
  DELETE = 'delete',
  SHARE = 'share',
  ASSIGN = 'assign',
  MANAGE_CARDS = 'manageCards',
  MANAGE_INVOICES = 'manageInvoices',
  MANAGE_MEMBERS = 'manageMembers',
  MANAGE_GROUPS = 'manageGroups',
  ACCESS_KEYS = 'accessKeys',
  ACCOUNT_PREFERENCES = 'accountPreferences',
  ACCOUNT_CUSTOMIZATION = 'accountCustomization',
  DATA_MANAGEMENT = 'dataManagement',
  CUSTOMIZE_ASSISTANT = 'customizeAssistant',
  SHARE_MEETINGS = 'shareMeetings',
  ROUTE_MEETINGS = 'routeMeetings',
  EXCLUDE_MEETINGS = 'excludeMeetings',
  GLOBAL_SETTINGS = 'globalSettings',
  ACCESS_ALL = 'accessAll',
}

export enum AiMemoryMode {
  OFF = 'off',
  LEARN = 'learn',
  ON = 'on',
}

export enum AiSuggestionsMode {
  OFF = 'off',
  HIDDEN = 'hidden',
  ON = 'on',
}
