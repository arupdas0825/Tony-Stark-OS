import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_ASSISTANT_PREFERENCES } from "@/lib/contracts/assistant";
import { createLocalPreferencesRepository } from "@/lib/storage/preferences";

describe("Local preferences repository", () => {
  const storageKey = "tsos.test.preferences";

  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns defaults when nothing is persisted", () => {
    const repo = createLocalPreferencesRepository(storageKey);
    expect(repo.load()).toEqual(DEFAULT_ASSISTANT_PREFERENCES);
  });

  it("persists and reloads valid preferences", () => {
    const repo = createLocalPreferencesRepository(storageKey);
    const updated = {
      ...DEFAULT_ASSISTANT_PREFERENCES,
      customName: "NOVA",
      voiceProfile: "EDITH" as const,
      theme: "light" as const,
    };

    repo.save(updated);
    expect(repo.load()).toEqual(updated);
  });

  it("falls back safely when stored JSON is malformed or invalid", () => {
    window.localStorage.setItem(storageKey, "{not-valid-json");
    const repo = createLocalPreferencesRepository(storageKey);
    expect(repo.load()).toEqual(DEFAULT_ASSISTANT_PREFERENCES);

    window.localStorage.setItem(storageKey, JSON.stringify({ voiceProfile: "UNKNOWN" }));
    expect(repo.load()).toEqual(DEFAULT_ASSISTANT_PREFERENCES);
  });

  it("resets stored preferences back to defaults", () => {
    const repo = createLocalPreferencesRepository(storageKey);
    repo.save({ ...DEFAULT_ASSISTANT_PREFERENCES, theme: "light" });
    expect(repo.reset()).toEqual(DEFAULT_ASSISTANT_PREFERENCES);
    expect(window.localStorage.getItem(storageKey)).toBeNull();
  });
});
