import { z } from "zod";

export const VOICE_GROUPS = ["male", "female"] as const;
export type VoiceGroup = (typeof VOICE_GROUPS)[number];

export const VOICE_PROFILES = ["JARVIS", "ULTRON", "FRIDAY", "EDITH"] as const;
export type VoiceProfile = (typeof VOICE_PROFILES)[number];

export const ASSISTANT_LANGUAGES = ["en", "hi", "bn"] as const;
export type AssistantLanguage = (typeof ASSISTANT_LANGUAGES)[number];

export const PERSONALITY_STYLES = ["concise", "balanced", "detailed"] as const;
export type PersonalityStyle = (typeof PERSONALITY_STYLES)[number];

export const CORE_STATES = [
  "idle",
  "listening",
  "thinking",
  "generating",
  "speaking",
  "paused",
  "muted",
  "processing",
  "disconnected",
  "error",
] as const;
export type CoreState = (typeof CORE_STATES)[number];

export const THEME_MODES = ["dark", "light"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export interface VoiceProfileMetadata {
  id: VoiceProfile;
  label: string;
  voiceGroup: VoiceGroup;
  toneSummary: string;
  direction: string;
  accentPair: readonly [string, string];
  glowColor: string;
  envVoiceKey: string;
}

export const VOICE_PROFILE_CATALOG: Record<VoiceProfile, VoiceProfileMetadata> = {
  JARVIS: {
    id: "JARVIS",
    label: "JARVIS",
    voiceGroup: "male",
    toneSummary: "Calm, sophisticated, intelligent and professional",
    direction: "Blue & gold identity · Measured composed vocal cadence",
    accentPair: ["#38BDF8", "#D4AF37"],
    glowColor: "rgba(56, 189, 248, 0.35)",
    envVoiceKey: "JARVIS_VOICE_ID",
  },
  ULTRON: {
    id: "ULTRON",
    label: "ULTRON",
    voiceGroup: "male",
    toneSummary: "Deep, powerful, confident and futuristic",
    direction: "Red & black identity · Resonant authoritative cadence",
    accentPair: ["#EF4444", "#0F172A"],
    glowColor: "rgba(239, 68, 68, 0.35)",
    envVoiceKey: "ULTRON_VOICE_ID",
  },
  FRIDAY: {
    id: "FRIDAY",
    label: "FRIDAY",
    voiceGroup: "female",
    toneSummary: "Friendly, energetic, intelligent and natural",
    direction: "Orange & gold identity · Warm responsive vocal cadence",
    accentPair: ["#F97316", "#FACC15"],
    glowColor: "rgba(249, 115, 22, 0.35)",
    envVoiceKey: "FRIDAY_VOICE_ID",
  },
  EDITH: {
    id: "EDITH",
    label: "EDITH",
    voiceGroup: "female",
    toneSummary: "Calm, precise, elegant and professional",
    direction: "Purple & cyan identity · Crisp tactical vocal clarity",
    accentPair: ["#A855F7", "#06B6D4"],
    glowColor: "rgba(168, 85, 247, 0.35)",
    envVoiceKey: "EDITH_VOICE_ID",
  },
};

export const LANGUAGE_LABELS: Record<AssistantLanguage, string> = {
  en: "English (en)",
  hi: "Hindi · हिन्दी (hi)",
  bn: "Bengali · বাংলা (bn)",
};

export const VOICE_PREVIEW_TEXT: Record<AssistantLanguage, string> = {
  en: "Hello, I am your personal AI assistant.",
  hi: "नमस्कार, मैं आपका व्यक्तिगत एआई सहायक हूँ।",
  bn: "নমস্কার, আমি আপনার ব্যক্তিগত এআই সহকারী।",
};

export const AssistantPreferencesSchema = z.object({
  customName: z
    .string()
    .trim()
    .min(1)
    .max(32)
    .regex(
      /^[a-zA-Z0-9 _-]+$/,
      "Assistant name may contain letters, numbers, spaces, hyphens, and underscores.",
    )
    .nullable(),
  voiceProfile: z.enum(VOICE_PROFILES),
  language: z.enum(ASSISTANT_LANGUAGES),
  addressForm: z.string().trim().min(1).max(32),
  personality: z.enum(PERSONALITY_STYLES).default("balanced"),
  wakePhraseCustom: z.string().trim().max(48).nullable().default(null),
  wakeEnabled: z.boolean(),
  memoryEnabled: z.boolean(),
  theme: z.enum(THEME_MODES),
});

export type AssistantPreferences = z.infer<typeof AssistantPreferencesSchema>;

export const DEFAULT_ASSISTANT_PREFERENCES: AssistantPreferences = {
  customName: null,
  voiceProfile: "JARVIS",
  language: "en",
  addressForm: "Sir",
  personality: "balanced",
  wakePhraseCustom: null,
  wakeEnabled: false,
  memoryEnabled: false,
  theme: "dark",
};

export function deriveVoiceGroup(profile: VoiceProfile): VoiceGroup {
  return VOICE_PROFILE_CATALOG[profile].voiceGroup;
}

export function resolveAssistantDisplayName(
  preferences: Pick<AssistantPreferences, "customName" | "voiceProfile">,
): string {
  const trimmed = preferences.customName?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : preferences.voiceProfile;
}

export function formatWakePhrase(
  preferences: Pick<AssistantPreferences, "customName" | "voiceProfile"> & {
    wakePhraseCustom?: string | null;
  },
): string {
  const customWake = preferences.wakePhraseCustom?.trim();
  if (customWake && customWake.length > 0) {
    return customWake;
  }
  return `Hey ${resolveAssistantDisplayName(preferences)}`;
}
