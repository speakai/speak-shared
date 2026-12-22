// These values are read by mobile and desktop apps that are already installed,
// or are stored in the database. Renaming one breaks old clients and old
// records even though everything still compiles. Change a value here only
// together with a migration and a plan for apps that are still out there.
import { describe, expect, it } from "vitest";

import {
  AiMemoryMode,
  AiSuggestionsMode,
  AuthErrorCode,
  BillingRefusalReason,
  ImageSelectionType,
  MeetingChatMessageType,
  OfferErrorCode,
  OfferFlowArm,
  PaymentSource,
  PushNotificationAction,
  PushNotificationType,
  SSOType,
  SentimentType,
  SubscriptionTrialStatus,
  ClaudeSignInErrorCode,
  getPushNotificationConfig,
} from "../../src/index.js";

describe("API error codes the apps match on", () => {
  it("keeps every offer error code", () => {
    expect(Object.values(OfferErrorCode)).toEqual([
      "OFFER_ENDED",
      "OFFER_NOT_AVAILABLE",
      "BILLING_PERMISSION_REQUIRED",
      "BOT_CHECK_FAILED",
      "GUEST_CHECKOUT_EXPIRED",
      "OFFER_ALREADY_CLAIMED",
      "OFFER_PAGE_SIGN_IN_ONLY",
      "GUEST_CHECKOUT_OPEN",
    ]);
  });

  it("keeps every offer flow arm", () => {
    expect(Object.values(OfferFlowArm)).toEqual(["account_first", "pay_first"]);
  });

  it.each([
    [AuthErrorCode.OTP_RESEND_LIMIT, "OTP_RESEND_LIMIT"],
    [AuthErrorCode.INVALID_OFFER_LINK, "INVALID_OFFER_LINK"],
  ])("keeps auth error code %s", (actual, expected) => {
    expect(actual).toBe(expected);
  });
});

describe("Claude sign-in error codes the apps match on", () => {
  it("keeps every code", () => {
    expect(Object.values(ClaudeSignInErrorCode)).toEqual([
      "CLAUDE_SIGNIN_DISABLED",
      "CLAUDE_SIGNIN_FAILED",
      "CLAUDE_LINK_REQUIRED",
      "CLAUDE_LINK_EXPIRED",
      "CLAUDE_LINK_ACCOUNT_MISMATCH",
      "CLAUDE_ALREADY_LINKED",
      "CLAUDE_EMAIL_CODE_REQUIRED",
      "CLAUDE_CODE_EXPIRED",
    ]);
  });
});

describe("SSO types stored on users and sent by the apps", () => {
  it("keeps every SSO type", () => {
    expect(Object.values(SSOType)).toEqual(["google", "microsoft", "apple", "facebook", "claude"]);
  });
});

describe("image selection meta field names stored in the database", () => {
  it("keeps every field name", () => {
    expect({ ...ImageSelectionType }).toEqual({
      LOGO: "logo",
      LOGO_DARK: "logoDark",
      BACKGROUND_IMG: "backgroundImg",
      MEETING_ASSISTANT: "meetingAssistant",
    });
  });
});

describe("push notification ids installed apps register", () => {
  it("keeps every action id", () => {
    expect(Object.values(PushNotificationAction)).toEqual(["join", "record", "open-media"]);
  });

  it("keeps the meeting reminder type, category, channel, actions and data keys", () => {
    expect(PushNotificationType.MEETING_REMINDER).toBe("meeting-reminder");
    expect(getPushNotificationConfig("meeting-reminder")).toEqual({
      categoryId: "MEETING_REMINDER",
      androidChannelId: "meeting-reminders",
      actions: ["join", "record"],
      requiredDataKeys: ["eventId", "uid", "title", "platform", "meetingURL", "startTime"],
      tapTarget: "meeting",
    });
  });
});

describe("values the API stores or returns and the apps match on", () => {
  it.each([
    ["SentimentType", SentimentType, ["positive", "neutral", "negative"]],
    ["BillingRefusalReason", BillingRefusalReason, ["OUT_OF_CREDITS", "TRIAL_ENDED", "PAYMENT_METHOD_REQUIRED", "PLAN_FEATURE", "PENDING_PAYMENT"]],
    ["PaymentSource", PaymentSource, ["stripe", "paddle", "revenuecat", "invoice"]],
    ["SubscriptionTrialStatus", SubscriptionTrialStatus, ["trialing", "converted", "failed", "cancelled"]],
    ["MeetingChatMessageType", MeetingChatMessageType, ["welcome", "summary", "notify", "embedMediaPlayer", "leave", "consent", "participant"]],
    ["AiMemoryMode", AiMemoryMode, ["off", "learn", "on"]],
    ["AiSuggestionsMode", AiSuggestionsMode, ["off", "hidden", "on"]],
  ])("keeps every %s value", (_name, values, expected) => {
    expect(Object.values(values)).toEqual(expected);
  });
});
