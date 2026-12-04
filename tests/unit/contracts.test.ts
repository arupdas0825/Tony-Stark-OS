import { describe, expect, it } from "vitest";
import {
  AssistantPreferencesSchema,
  DEFAULT_ASSISTANT_PREFERENCES,
  VOICE_PROFILES,
  VOICE_PROFILE_CATALOG,
  deriveVoiceGroup,
  formatWakePhrase,
  resolveAssistantDisplayName,
} from "@/lib/contracts/assistant";
import { clampWindowBounds } from "@/features/windows";

describe("Assistant contracts", () => {
  it("groups all four voice profiles correctly across Male and Female", () => {
    expect(VOICE_PROFILES).toEqual(["JARVIS", "ULTRON", "FRIDAY", "EDITH"]);
    expect(deriveVoiceGroup("JARVIS")).toBe("male");
    expect(deriveVoiceGroup("ULTRON")).toBe("male");
    expect(deriveVoiceGroup("FRIDAY")).toBe("female");
    expect(deriveVoiceGroup("EDITH")).toBe("female");
    expect(VOICE_PROFILE_CATALOG.JARVIS.toneSummary).toBe(
      "Calm, sophisticated, intelligent and professional",
    );
  });

  it("keeps custom assistant display name independent of selected voice profile", () => {
    const prefs = AssistantPreferencesSchema.parse({
      ...DEFAULT_ASSISTANT_PREFERENCES,
      customName: "ALEX",
      voiceProfile: "ULTRON",
    });

    expect(resolveAssistantDisplayName(prefs)).toBe("ALEX");
    expect(prefs.voiceProfile).toBe("ULTRON");
    expect(formatWakePhrase(prefs)).toBe("Hey ALEX");

    const switchedVoice = AssistantPreferencesSchema.parse({
      ...prefs,
      voiceProfile: "FRIDAY",
    });
    expect(resolveAssistantDisplayName(switchedVoice)).toBe("ALEX");
    expect(deriveVoiceGroup(switchedVoice.voiceProfile)).toBe("female");
  });

  it("defaults display name and voice profile to JARVIS", () => {
    expect(DEFAULT_ASSISTANT_PREFERENCES.voiceProfile).toBe("JARVIS");
    expect(DEFAULT_ASSISTANT_PREFERENCES.customName).toBeNull();
    expect(DEFAULT_ASSISTANT_PREFERENCES.memoryEnabled).toBe(false);
    expect(resolveAssistantDisplayName(DEFAULT_ASSISTANT_PREFERENCES)).toBe("JARVIS");
    expect(formatWakePhrase(DEFAULT_ASSISTANT_PREFERENCES)).toBe("Hey JARVIS");
  });
});

describe("Window bounds helper", () => {
  it("clamps window coordinates and dimensions to keep windows reachable", () => {
    const clamped = clampWindowBounds(
      { x: 1400, y: 900, width: 600, height: 500 },
      { width: 1024, height: 768 },
    );

    expect(clamped).toEqual({
      x: 424,
      y: 268,
      width: 600,
      height: 500,
    });
  });
});
