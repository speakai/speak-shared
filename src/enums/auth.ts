export enum SSOType {
  GOOGLE = 'google',
  MICROSOFT = 'microsoft',
  APPLE = 'apple',
  FACEBOOK = 'facebook',
  CLAUDE = 'claude',
}

export enum DevicePlatform {
  IOS = 'ios',
  ANDROID = 'android',
  WEB = 'web',
  ELECTRON = 'electron',
  DESKTOP = 'desktop',
  API = 'api',
}

export enum AuthErrorCode {
  INVALID_REFRESH_TOKEN = 'INVALID_REFRESH_TOKEN',
  OTP_RESEND_LIMIT = 'OTP_RESEND_LIMIT',
  INVALID_OFFER_LINK = 'INVALID_OFFER_LINK',
}
