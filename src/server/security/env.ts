import type { ProviderStatusInfo } from "@/lib/contracts/tools";

function hasNonEmptyEnv(name: string): boolean {
  const value = process.env[name];
  return typeof value === "string" && value.trim().length > 0;
}

function assertServerContext(): void {
  if (typeof window !== "undefined") {
    throw new Error("Server environment module must never be imported in browser bundles.");
  }
}

export interface ServerEnvSummary {
  geminiConfigured: boolean;
  openaiConfigured: boolean;
  elevenLabsConfigured: boolean;
  voiceIdsConfigured: {
    JARVIS: boolean;
    ULTRON: boolean;
    FRIDAY: boolean;
    EDITH: boolean;
  };
  authConfigured: boolean;
  databaseConfigured: boolean;
  storageConfigured: boolean;
}

/**
 * Returns non-secret boolean configuration flags for server-side capabilities.
 * Never returns raw API keys, OAuth secrets, or connection strings.
 */
export function getServerEnvSummary(): ServerEnvSummary {
  assertServerContext();

  return {
    geminiConfigured: hasNonEmptyEnv("GEMINI_API_KEY"),
    openaiConfigured: hasNonEmptyEnv("OPENAI_API_KEY"),
    elevenLabsConfigured: hasNonEmptyEnv("ELEVENLABS_API_KEY"),
    voiceIdsConfigured: {
      JARVIS: hasNonEmptyEnv("JARVIS_VOICE_ID"),
      ULTRON: hasNonEmptyEnv("ULTRON_VOICE_ID"),
      FRIDAY: hasNonEmptyEnv("FRIDAY_VOICE_ID"),
      EDITH: hasNonEmptyEnv("EDITH_VOICE_ID"),
    },
    authConfigured:
      hasNonEmptyEnv("AUTH_SECRET") &&
      hasNonEmptyEnv("GOOGLE_CLIENT_ID") &&
      hasNonEmptyEnv("GOOGLE_CLIENT_SECRET"),
    databaseConfigured: hasNonEmptyEnv("DATABASE_URL"),
    storageConfigured:
      hasNonEmptyEnv("S3_ENDPOINT") &&
      hasNonEmptyEnv("S3_BUCKET") &&
      hasNonEmptyEnv("S3_ACCESS_KEY_ID") &&
      hasNonEmptyEnv("S3_SECRET_ACCESS_KEY"),
  };
}

/**
 * Converts server environment flags into user-facing provider status entries
 * with actionable guidance when unconfigured.
 */
export function getProviderStatusList(): ProviderStatusInfo[] {
  const summary = getServerEnvSummary();

  return [
    {
      id: "ai-llm",
      label: "AI Orchestrator (Gemini / OpenAI)",
      category: "ai",
      status: summary.geminiConfigured || summary.openaiConfigured ? "configured" : "unconfigured",
      guidance:
        summary.geminiConfigured || summary.openaiConfigured
          ? "Server AI provider key detected (Phase 2 streaming routes pending)."
          : "Set GEMINI_API_KEY or OPENAI_API_KEY in .env.local to enable live AI responses in Phase 2.",
    },
    {
      id: "voice-tts",
      label: "Voice Synthesis (ElevenLabs)",
      category: "voice",
      status:
        summary.elevenLabsConfigured &&
        Object.values(summary.voiceIdsConfigured).some(Boolean)
          ? "configured"
          : "unconfigured",
      guidance: summary.elevenLabsConfigured
        ? "ElevenLabs API key detected on server. Use STARK Connect to manually verify model & voices."
        : "Set ELEVENLABS_API_KEY and profile voice IDs in .env.local for server TTS playback.",
    },
    {
      id: "auth-google",
      label: "Google OAuth & Auth.js",
      category: "auth",
      status: summary.authConfigured ? "configured" : "unconfigured",
      guidance: summary.authConfigured
        ? "OAuth credentials detected (Phase 2 auth pending)."
        : "Configure AUTH_SECRET, GOOGLE_CLIENT_ID, and GOOGLE_CLIENT_SECRET for Phase 2 sign-in.",
    },
    {
      id: "database",
      label: "PostgreSQL / pgvector",
      category: "database",
      status: summary.databaseConfigured ? "configured" : "unconfigured",
      guidance: summary.databaseConfigured
        ? "DATABASE_URL detected (Phase 2 migrations pending)."
        : "Phase 1 runs local-first; configure DATABASE_URL in Phase 2 for cloud sync.",
    },
    {
      id: "storage",
      label: "Private Object Storage (S3)",
      category: "storage",
      status: summary.storageConfigured ? "configured" : "unconfigured",
      guidance: summary.storageConfigured
        ? "Object storage credentials detected."
        : "Configure S3_* variables in Phase 2 for cloud file storage.",
    },
  ];
}
