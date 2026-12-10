import { describe, expect, it } from "vitest";
import {
  ABSOLUTE_MAX_SESSION_MINUTES,
  VoicePlanErrorCode,
  isVoicePlanErrorCode,
  resolveSessionLimitMinutes,
} from "../src/index.js";
import type { VoicePlanFeatures } from "../src/index.js";

describe("resolveSessionLimitMinutes", () => {
  it("caps every call at 60 minutes", () => {
    expect(ABSOLUTE_MAX_SESSION_MINUTES).toBe(60);
  });

  it.each([undefined, null, 0, -5, Number.NaN, Number.POSITIVE_INFINITY, "30", {}])(
    "falls back to the ceiling for %p",
    (stored) => {
      expect(resolveSessionLimitMinutes(stored)).toBe(60);
    },
  );

  it("keeps a stored length at or under the ceiling", () => {
    expect(resolveSessionLimitMinutes(1)).toBe(1);
    expect(resolveSessionLimitMinutes(12.5)).toBe(12.5);
    expect(resolveSessionLimitMinutes(60)).toBe(60);
  });

  it("clamps a stored length above the ceiling", () => {
    expect(resolveSessionLimitMinutes(61)).toBe(60);
    expect(resolveSessionLimitMinutes(600)).toBe(60);
  });
});

describe("VoicePlanErrorCode", () => {
  it("keeps the wire values the API sends", () => {
    expect(Object.values(VoicePlanErrorCode).sort()).toEqual([
      "knowledge_base_file_limit",
      "phone_numbers_locked",
      "voice_agent_limit",
      "voice_avatars_locked",
      "voice_concurrent_call_limit",
    ]);
  });

  it("recognises every plan refusal code", () => {
    for (const code of Object.values(VoicePlanErrorCode)) {
      expect(isVoicePlanErrorCode(code)).toBe(true);
    }
  });

  it.each(["", "AgentLimit", "voice_agent_limit ", "upgrade_required", undefined, null, 42, {}])(
    "rejects %p",
    (code) => {
      expect(isVoicePlanErrorCode(code)).toBe(false);
    },
  );
});

describe("VoicePlanFeatures", () => {
  it("accepts a stored plan, an unlimited one and an empty one", () => {
    const limited: VoicePlanFeatures = {
      voiceAgent: { enabled: true, maxAgents: 3, phoneNumbers: false, avatars: false },
      knowledgeBase: { enabled: true, maxFiles: 10 },
    };
    const unlimited: VoicePlanFeatures = {
      voiceAgent: { enabled: true, maxAgents: null },
      knowledgeBase: { enabled: true, maxFiles: null },
    };
    const empty: VoicePlanFeatures = {};
    expect(limited.voiceAgent?.maxAgents).toBe(3);
    expect(unlimited.knowledgeBase?.maxFiles).toBeNull();
    expect(empty.voiceAgent).toBeUndefined();
  });
});
