import { create } from "zustand";
import {
  DEFAULT_ASSISTANT_PREFERENCES,
  type AssistantLanguage,
  type AssistantPreferences,
  type PersonalityStyle,
  type ThemeMode,
  type VoiceProfile,
} from "@/lib/contracts/assistant";
import { createLocalPreferencesRepository } from "@/lib/storage/preferences";

export interface FoundationPreferencesState {
  preferences: AssistantPreferences;
  hydrated: boolean;
  hydrate: () => void;
  updatePreferences: (patch: Partial<AssistantPreferences>) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setVoiceProfile: (profile: VoiceProfile) => void;
  setCustomName: (customName: string | null) => void;
  setLanguage: (language: AssistantLanguage) => void;
  setAddressForm: (addressForm: string) => void;
  setPersonality: (personality: PersonalityStyle) => void;
  setWakePhraseCustom: (wakePhraseCustom: string | null) => void;
  setWakeEnabled: (wakeEnabled: boolean) => void;
  setMemoryEnabled: (memoryEnabled: boolean) => void;
  resetPreferences: () => void;
}

const preferencesRepo = createLocalPreferencesRepository();

export const useFoundationPreferencesStore = create<FoundationPreferencesState>((set, get) => ({
  preferences: DEFAULT_ASSISTANT_PREFERENCES,
  hydrated: false,

  hydrate: () => {
    const loaded = preferencesRepo.load();
    set({ preferences: loaded, hydrated: true });
  },

  updatePreferences: (patch) => {
    const next: AssistantPreferences = { ...get().preferences, ...patch };
    preferencesRepo.save(next);
    set({ preferences: next });
  },

  setTheme: (theme) => get().updatePreferences({ theme }),

  toggleTheme: () => {
    const current = get().preferences.theme;
    get().setTheme(current === "dark" ? "light" : "dark");
  },

  setVoiceProfile: (voiceProfile) => get().updatePreferences({ voiceProfile }),

  setCustomName: (customName) => {
    const normalized = customName && customName.trim().length > 0 ? customName.trim() : null;
    get().updatePreferences({ customName: normalized });
  },

  setLanguage: (language) => get().updatePreferences({ language }),

  setAddressForm: (addressForm) => {
    const trimmed = addressForm.trim();
    if (trimmed.length > 0) {
      get().updatePreferences({ addressForm: trimmed });
    }
  },

  setPersonality: (personality) => get().updatePreferences({ personality }),

  setWakePhraseCustom: (wakePhraseCustom) => {
    const normalized =
      wakePhraseCustom && wakePhraseCustom.trim().length > 0 ? wakePhraseCustom.trim() : null;
    get().updatePreferences({ wakePhraseCustom: normalized });
  },

  setWakeEnabled: (wakeEnabled) => get().updatePreferences({ wakeEnabled }),

  setMemoryEnabled: (memoryEnabled) => get().updatePreferences({ memoryEnabled }),

  resetPreferences: () => {
    const defaults = preferencesRepo.reset();
    set({ preferences: defaults });
  },
}));
