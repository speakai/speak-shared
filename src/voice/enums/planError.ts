/**
 * Voice plan refusal codes
 *
 * The errorCode the API returns when a voice agent or knowledge base action is
 * beyond the account's plan, so the app can show the matching upgrade prompt.
 */

export enum VoicePlanErrorCode {
  AgentLimit = "voice_agent_limit",
  PhoneNumbersLocked = "phone_numbers_locked",
  AvatarsLocked = "voice_avatars_locked",
  KnowledgeBaseFileLimit = "knowledge_base_file_limit",
  ConcurrentCalls = "voice_concurrent_call_limit",
}

const VOICE_PLAN_ERROR_CODES: ReadonlySet<string> = new Set(Object.values(VoicePlanErrorCode));

/** True when an API errorCode is one of the voice plan refusal codes. */
export function isVoicePlanErrorCode(code: unknown): code is VoicePlanErrorCode {
  return typeof code === "string" && VOICE_PLAN_ERROR_CODES.has(code);
}

/**
 * The voice agent and knowledge base features on a subscription plan, as the API stores them.
 * A missing or null limit means unlimited; a missing phoneNumbers or avatars flag means allowed.
 */
export interface VoicePlanFeatures {
  voiceAgent?: {
    enabled?: boolean;
    /** Deleted agents do not count. */
    maxAgents?: number | null;
    phoneNumbers?: boolean;
    avatars?: boolean;
  };
  knowledgeBase?: {
    enabled?: boolean;
    /** Failed documents do not count. */
    maxFiles?: number | null;
  };
}
