import {
  AssistantPreferencesSchema,
  DEFAULT_ASSISTANT_PREFERENCES,
  type AssistantPreferences,
} from "@/lib/contracts/assistant";

const PREFERENCES_STORAGE_KEY = "tsos.assistant.preferences.v1";

export interface PreferencesRepository {
  load(): AssistantPreferences;
  save(preferences: AssistantPreferences): void;
  reset(): AssistantPreferences;
}

/**
 * Creates a validated localStorage-backed repository for prototype preferences.
 * Falls back safely during SSR or when persisted data is missing or malformed.
 */
export function createLocalPreferencesRepository(
  storageKey: string = PREFERENCES_STORAGE_KEY,
): PreferencesRepository {
  return {
    load(): AssistantPreferences {
      if (typeof window === "undefined") {
        return DEFAULT_ASSISTANT_PREFERENCES;
      }

      try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) {
          return DEFAULT_ASSISTANT_PREFERENCES;
        }
        const parsed: unknown = JSON.parse(raw);
        if (
          parsed &&
          typeof parsed === "object" &&
          "language" in parsed &&
          (parsed as Record<string, unknown>).language === "mixed"
        ) {
          (parsed as Record<string, unknown>).language = "en";
        }
        const result = AssistantPreferencesSchema.safeParse(parsed);
        return result.success ? result.data : DEFAULT_ASSISTANT_PREFERENCES;
      } catch {
        return DEFAULT_ASSISTANT_PREFERENCES;
      }
    },

    save(preferences: AssistantPreferences): void {
      if (typeof window === "undefined") {
        return;
      }

      const validated = AssistantPreferencesSchema.parse(preferences);
      window.localStorage.setItem(storageKey, JSON.stringify(validated));
    },

    reset(): AssistantPreferences {
      if (typeof window !== "undefined") {
        try {
          window.localStorage.removeItem(storageKey);
        } catch {
          // Ignore storage removal errors in restricted browser contexts.
        }
      }
      return DEFAULT_ASSISTANT_PREFERENCES;
    },
  };
}
