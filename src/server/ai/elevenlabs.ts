import { z } from "zod";
import {
  ASSISTANT_LANGUAGES,
  VOICE_PROFILES,
  type AssistantLanguage,
  type VoiceProfile,
} from "@/lib/contracts/assistant";
import type {
  CreditUsageSummary,
  ElevenLabsIntegrationState,
  ElevenLabsStatusSnapshot,
  VoiceMatrixCell,
} from "@/lib/contracts/tools";

export type {
  CreditUsageSummary,
  ElevenLabsIntegrationState,
  ElevenLabsStatusSnapshot,
  VoiceMatrixCell,
};

export const SUPPORTED_ELEVENLABS_MODELS = ["eleven_v4", "eleven_v3"] as const;
export type SupportedElevenLabsModel = (typeof SUPPORTED_ELEVENLABS_MODELS)[number];

export const DEFAULT_ELEVENLABS_MODEL: SupportedElevenLabsModel = "eleven_v4";
export const MAX_TTS_TEXT_LENGTH = 500;
const ELEVENLABS_BASE_URL = "https://api.elevenlabs.io/v1";
const REQUEST_TIMEOUT_MS = 15_000;
const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 40;

export const TtsRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Please enter text to synthesize.")
    .max(
      MAX_TTS_TEXT_LENGTH,
      `Text exceeds the ${MAX_TTS_TEXT_LENGTH}-character limit to protect ElevenLabs credits.`,
    ),
  voiceProfile: z.enum(VOICE_PROFILES),
  language: z.enum(ASSISTANT_LANGUAGES),
  stream: z.boolean().optional().default(true),
});

export type TtsRequestInput = z.infer<typeof TtsRequestSchema>;

export type TtsErrorCode =
  | "MISSING_API_KEY"
  | "INVALID_API_KEY"
  | "MISSING_VOICE_ID"
  | "INVALID_VOICE_ID"
  | "UNAUTHORIZED_VOICE_ACCESS"
  | "UNSUPPORTED_LANGUAGE"
  | "UNSUPPORTED_MODEL"
  | "RATE_LIMITED"
  | "QUOTA_EXCEEDED"
  | "NETWORK_ERROR"
  | "INVALID_REQUEST"
  | "PROVIDER_ERROR";

export interface TtsServiceError extends Error {
  code: TtsErrorCode;
  status: number;
}

interface CachedAudioEntry {
  audio: Uint8Array;
  contentType: string;
  createdAt: number;
}

const audioCache = new Map<string, CachedAudioEntry>();
const inFlightSyntheses = new Map<string, Promise<{ audio: Uint8Array; contentType: string }>>();

let runtimeState: {
  status: ElevenLabsIntegrationState | null;
  lastError: string | null;
  lastVerifiedAt: string | null;
  creditInfo: CreditUsageSummary;
} = {
  status: null,
  lastError: null,
  lastVerifiedAt: null,
  creditInfo: {
    available: false,
    characterCount: null,
    characterLimit: null,
    remainingCredits: null,
    note: "Credit balance not queried yet. Run manual verification in STARK Connect if needed.",
  },
};

function createTtsError(code: TtsErrorCode, status: number, message: string): TtsServiceError {
  const err = new Error(message) as TtsServiceError;
  err.code = code;
  err.status = status;
  return err;
}

function readEnvValue(env: NodeJS.ProcessEnv, key: string): string {
  const raw = env[key];
  return typeof raw === "string" ? raw.trim() : "";
}

export function resolveElevenLabsModel(
  env: NodeJS.ProcessEnv = process.env,
): { ok: true; modelId: SupportedElevenLabsModel } | { ok: false; modelId: string; error: TtsServiceError } {
  const configured = readEnvValue(env, "ELEVENLABS_MODEL_ID") || DEFAULT_ELEVENLABS_MODEL;
  if ((SUPPORTED_ELEVENLABS_MODELS as readonly string[]).includes(configured)) {
    return { ok: true, modelId: configured as SupportedElevenLabsModel };
  }

  return {
    ok: false,
    modelId: configured,
    error: createTtsError(
      "UNSUPPORTED_MODEL",
      400,
      `Configured model "${configured}" does not guarantee English, Hindi, and Bengali support. Use "eleven_v4" or "eleven_v3" instead.`,
    ),
  };
}

export interface ResolvedVoiceResult {
  voiceId: string;
  resolution: "language_override" | "primary";
  envKey: string;
}

/**
 * Resolves the server-side ElevenLabs Voice ID for any of the 12 profile + language pairs.
 * Checks language-specific override ({PROFILE}_{LANG}_VOICE_ID) before primary ({PROFILE}_VOICE_ID).
 */
export function resolveVoiceId(
  profile: VoiceProfile,
  language: AssistantLanguage,
  env: NodeJS.ProcessEnv = process.env,
): ResolvedVoiceResult | null {
  const langKey = `${profile}_${language.toUpperCase()}_VOICE_ID`;
  const overrideId = readEnvValue(env, langKey);
  if (overrideId) {
    return {
      voiceId: overrideId,
      resolution: "language_override",
      envKey: langKey,
    };
  }

  const primaryKey = `${profile}_VOICE_ID`;
  const primaryId = readEnvValue(env, primaryKey);
  if (primaryId) {
    return {
      voiceId: primaryId,
      resolution: "primary",
      envKey: primaryKey,
    };
  }

  return null;
}

export function getVoiceMatrixStatus(env: NodeJS.ProcessEnv = process.env): VoiceMatrixCell[] {
  const matrix: VoiceMatrixCell[] = [];
  for (const voiceProfile of VOICE_PROFILES) {
    for (const language of ASSISTANT_LANGUAGES) {
      const resolved = resolveVoiceId(voiceProfile, language, env);
      matrix.push({
        voiceProfile,
        language,
        configured: Boolean(resolved),
        resolution: resolved ? resolved.resolution : "missing",
        envKey: resolved ? resolved.envKey : `${voiceProfile}_VOICE_ID`,
      });
    }
  }
  return matrix;
}

export function getElevenLabsStatusSnapshot(
  env: NodeJS.ProcessEnv = process.env,
): ElevenLabsStatusSnapshot {
  const apiKeyConfigured = readEnvValue(env, "ELEVENLABS_API_KEY").length > 0;
  const modelResult = resolveElevenLabsModel(env);
  const voiceMatrix = getVoiceMatrixStatus(env);
  const anyVoiceConfigured = voiceMatrix.some((cell) => cell.configured);

  let derivedStatus: ElevenLabsIntegrationState = "not_configured";
  if (apiKeyConfigured && anyVoiceConfigured) {
    if (!modelResult.ok) {
      derivedStatus = "error";
    } else if (runtimeState.status) {
      derivedStatus = runtimeState.status;
    } else {
      derivedStatus = "configured";
    }
  }

  return {
    status: derivedStatus,
    apiKeyConfigured,
    modelId: modelResult.modelId,
    modelSupported: modelResult.ok,
    supportedModels: SUPPORTED_ELEVENLABS_MODELS,
    lastError: !modelResult.ok ? modelResult.error.message : runtimeState.lastError,
    lastVerifiedAt: runtimeState.lastVerifiedAt,
    creditInfo: runtimeState.creditInfo,
    voiceMatrix,
  };
}

function buildCacheKey(
  modelId: string,
  voiceId: string,
  language: AssistantLanguage,
  text: string,
): string {
  return `${modelId}:${voiceId}:${language}:${text.trim()}`;
}

function getCachedAudio(key: string): CachedAudioEntry | null {
  const entry = audioCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.createdAt > CACHE_TTL_MS) {
    audioCache.delete(key);
    return null;
  }
  return entry;
}

function setCachedAudio(key: string, audio: Uint8Array, contentType: string): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
  audioCache.set(key, { audio, contentType, createdAt: Date.now() });
}

function parseProviderErrorBody(rawText: string): { detailStatus?: string; detailMessage?: string } {
  try {
    const parsed = JSON.parse(rawText) as {
      detail?: { status?: string; message?: string } | string;
    };
    if (typeof parsed.detail === "string") {
      return { detailMessage: parsed.detail };
    }
    if (parsed.detail && typeof parsed.detail === "object") {
      return {
        detailStatus: parsed.detail.status,
        detailMessage: parsed.detail.message,
      };
    }
  } catch {
    // Non-JSON response body.
  }
  return {};
}

function mapElevenLabsHttpError(httpStatus: number, rawBody: string): TtsServiceError {
  const { detailStatus, detailMessage } = parseProviderErrorBody(rawBody);
  const combined = `${detailStatus ?? ""} ${detailMessage ?? ""}`.toLowerCase();

  if (
    httpStatus === 402 ||
    combined.includes("quota_exceeded") ||
    combined.includes("insufficient") ||
    combined.includes("credit")
  ) {
    runtimeState.status = "quota_exceeded";
    runtimeState.lastError =
      "ElevenLabs credit quota exceeded. Synthesis paused to protect your account.";
    return createTtsError("QUOTA_EXCEEDED", 402, runtimeState.lastError);
  }

  if (httpStatus === 401 || combined.includes("invalid_api_key")) {
    runtimeState.status = "error";
    runtimeState.lastError = "ElevenLabs API key is invalid or unauthorized.";
    return createTtsError("INVALID_API_KEY", 401, runtimeState.lastError);
  }

  if (httpStatus === 403) {
    runtimeState.status = "error";
    runtimeState.lastError = "Access to the configured ElevenLabs voice or model is unauthorized.";
    return createTtsError("UNAUTHORIZED_VOICE_ACCESS", 403, runtimeState.lastError);
  }

  if (httpStatus === 404 || combined.includes("voice_not_found")) {
    runtimeState.status = "error";
    runtimeState.lastError = "Configured ElevenLabs Voice ID was not found.";
    return createTtsError("INVALID_VOICE_ID", 404, runtimeState.lastError);
  }

  if (httpStatus === 429) {
    runtimeState.status = "error";
    runtimeState.lastError = "ElevenLabs rate limit reached. Please wait briefly before retrying.";
    return createTtsError("RATE_LIMITED", 429, runtimeState.lastError);
  }

  if (httpStatus === 422 || httpStatus === 400) {
    if (combined.includes("language")) {
      runtimeState.status = "error";
      runtimeState.lastError = "Selected language is not supported by the active ElevenLabs model.";
      return createTtsError("UNSUPPORTED_LANGUAGE", 422, runtimeState.lastError);
    }
    if (combined.includes("model")) {
      runtimeState.status = "error";
      runtimeState.lastError = "Configured ElevenLabs model is unavailable or unsupported.";
      return createTtsError("UNSUPPORTED_MODEL", 422, runtimeState.lastError);
    }
    return createTtsError(
      "INVALID_REQUEST",
      400,
      "ElevenLabs rejected the synthesis request parameters.",
    );
  }

  runtimeState.status = "error";
  runtimeState.lastError = `ElevenLabs service returned HTTP ${httpStatus}.`;
  return createTtsError("PROVIDER_ERROR", 502, runtimeState.lastError);
}

export interface SynthesizeOptions {
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}

export interface SynthesizeOutput {
  audio: Uint8Array;
  contentType: string;
  cacheHit: boolean;
  modelId: SupportedElevenLabsModel;
  voiceResolution: "language_override" | "primary";
}

/**
 * Converts text to speech using ElevenLabs on the server with caching,
 * duplicate-request deduplication, strict model validation, and safe errors.
 */
export async function synthesizeElevenLabsSpeech(
  input: TtsRequestInput,
  options: SynthesizeOptions = {},
): Promise<SynthesizeOutput> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;

  const apiKey = readEnvValue(env, "ELEVENLABS_API_KEY");
  if (!apiKey) {
    throw createTtsError(
      "MISSING_API_KEY",
      503,
      "ElevenLabs API key is not configured on the server (.env.local).",
    );
  }

  const modelCheck = resolveElevenLabsModel(env);
  if (!modelCheck.ok) {
    runtimeState.status = "error";
    runtimeState.lastError = modelCheck.error.message;
    throw modelCheck.error;
  }

  const voice = resolveVoiceId(input.voiceProfile, input.language, env);
  if (!voice) {
    throw createTtsError(
      "MISSING_VOICE_ID",
      503,
      `No Voice ID configured for ${input.voiceProfile} (${input.language}). Set ${input.voiceProfile}_VOICE_ID on the server.`,
    );
  }

  const cacheKey = buildCacheKey(modelCheck.modelId, voice.voiceId, input.language, input.text);
  const cached = getCachedAudio(cacheKey);
  if (cached) {
    return {
      audio: cached.audio,
      contentType: cached.contentType,
      cacheHit: true,
      modelId: modelCheck.modelId,
      voiceResolution: voice.resolution,
    };
  }

  const existingInFlight = inFlightSyntheses.get(cacheKey);
  if (existingInFlight) {
    const result = await existingInFlight;
    return {
      audio: result.audio,
      contentType: result.contentType,
      cacheHit: true,
      modelId: modelCheck.modelId,
      voiceResolution: voice.resolution,
    };
  }

  const runPromise = (async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const onCallerAbort = () => controller.abort();
    options.signal?.addEventListener("abort", onCallerAbort, { once: true });

    try {
      const endpoint = input.stream
        ? `${ELEVENLABS_BASE_URL}/text-to-speech/${encodeURIComponent(voice.voiceId)}/stream`
        : `${ELEVENLABS_BASE_URL}/text-to-speech/${encodeURIComponent(voice.voiceId)}`;

      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: input.text,
          model_id: modelCheck.modelId,
          language_code: input.language,
          output_format: "mp3_44100_128",
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        throw mapElevenLabsHttpError(response.status, errBody);
      }

      const arrayBuffer = await response.arrayBuffer();
      const audio = new Uint8Array(arrayBuffer);
      const contentType = response.headers.get("content-type") || "audio/mpeg";

      if (audio.byteLength === 0) {
        throw createTtsError("PROVIDER_ERROR", 502, "ElevenLabs returned an empty audio payload.");
      }

      setCachedAudio(cacheKey, audio, contentType);
      runtimeState.status = "verified";
      runtimeState.lastError = null;
      runtimeState.lastVerifiedAt = new Date().toISOString();

      return { audio, contentType };
    } catch (err) {
      if ((err as TtsServiceError).code) {
        throw err;
      }
      if (err instanceof Error && err.name === "AbortError") {
        throw createTtsError(
          "NETWORK_ERROR",
          499,
          "Voice generation request timed out or was cancelled.",
        );
      }
      runtimeState.status = "error";
      runtimeState.lastError = "Network error communicating with ElevenLabs API.";
      throw createTtsError("NETWORK_ERROR", 502, runtimeState.lastError);
    } finally {
      clearTimeout(timeoutId);
      options.signal?.removeEventListener("abort", onCallerAbort);
    }
  })();

  inFlightSyntheses.set(cacheKey, runPromise);
  try {
    const result = await runPromise;
    return {
      audio: result.audio,
      contentType: result.contentType,
      cacheHit: false,
      modelId: modelCheck.modelId,
      voiceResolution: voice.resolution,
    };
  } finally {
    inFlightSyntheses.delete(cacheKey);
  }
}

/**
 * Manually verifies API key validity, model availability, and subscription credits
 * without generating TTS audio.
 */
export async function verifyElevenLabsConnection(
  options: { env?: NodeJS.ProcessEnv; fetchImpl?: typeof fetch } = {},
): Promise<ElevenLabsStatusSnapshot> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;

  const apiKey = readEnvValue(env, "ELEVENLABS_API_KEY");
  if (!apiKey) {
    runtimeState.status = "not_configured";
    runtimeState.lastError = "ELEVENLABS_API_KEY is not configured in .env.local.";
    return getElevenLabsStatusSnapshot(env);
  }

  const modelCheck = resolveElevenLabsModel(env);
  if (!modelCheck.ok) {
    runtimeState.status = "error";
    runtimeState.lastError = modelCheck.error.message;
    return getElevenLabsStatusSnapshot(env);
  }

  try {
    const modelsRes = await fetchImpl(`${ELEVENLABS_BASE_URL}/models`, {
      method: "GET",
      headers: { "xi-api-key": apiKey },
    });

    if (!modelsRes.ok) {
      const errBody = await modelsRes.text().catch(() => "");
      mapElevenLabsHttpError(modelsRes.status, errBody);
      return getElevenLabsStatusSnapshot(env);
    }

    const models = (await modelsRes.json()) as Array<{
      model_id?: string;
      languages?: Array<{ language_id?: string }>;
    }>;
    const matchedModel = Array.isArray(models)
      ? models.find((m) => m.model_id === modelCheck.modelId)
      : undefined;

    if (!matchedModel) {
      runtimeState.status = "error";
      runtimeState.lastError = `Model "${modelCheck.modelId}" was not found in your ElevenLabs account models.`;
      return getElevenLabsStatusSnapshot(env);
    }

    const supportedLangIds = new Set(
      (matchedModel.languages ?? []).map((l) => l.language_id).filter(Boolean),
    );
    if (
      supportedLangIds.size > 0 &&
      (!supportedLangIds.has("en") || !supportedLangIds.has("hi") || !supportedLangIds.has("bn"))
    ) {
      runtimeState.status = "error";
      runtimeState.lastError = `Model "${modelCheck.modelId}" does not list English, Hindi, and Bengali support.`;
      return getElevenLabsStatusSnapshot(env);
    }

    // Check credit balance if key has user_read permission; otherwise report unavailable honestly.
    const subRes = await fetchImpl(`${ELEVENLABS_BASE_URL}/user/subscription`, {
      method: "GET",
      headers: { "xi-api-key": apiKey },
    }).catch(() => null);

    if (subRes && subRes.ok) {
      const sub = (await subRes.json()) as {
        character_count?: number;
        character_limit?: number;
      };
      if (typeof sub.character_count === "number" && typeof sub.character_limit === "number") {
        const remaining = Math.max(0, sub.character_limit - sub.character_count);
        runtimeState.creditInfo = {
          available: true,
          characterCount: sub.character_count,
          characterLimit: sub.character_limit,
          remainingCredits: remaining,
          note: "Live usage retrieved from ElevenLabs subscription endpoint.",
        };
        if (remaining <= 0) {
          runtimeState.status = "quota_exceeded";
          runtimeState.lastError = "ElevenLabs character quota has reached 0 remaining credits.";
          return getElevenLabsStatusSnapshot(env);
        }
      }
    } else {
      runtimeState.creditInfo = {
        available: false,
        characterCount: null,
        characterLimit: null,
        remainingCredits: null,
        note: "Usage information unavailable with current API key permissions.",
      };
    }

    runtimeState.status = "verified";
    runtimeState.lastError = null;
    runtimeState.lastVerifiedAt = new Date().toISOString();
    return getElevenLabsStatusSnapshot(env);
  } catch {
    runtimeState.status = "error";
    runtimeState.lastError = "Network error while verifying ElevenLabs connection.";
    return getElevenLabsStatusSnapshot(env);
  }
}

export function __resetElevenLabsRuntimeForTests(): void {
  audioCache.clear();
  inFlightSyntheses.clear();
  runtimeState = {
    status: null,
    lastError: null,
    lastVerifiedAt: null,
    creditInfo: {
      available: false,
      characterCount: null,
      characterLimit: null,
      remainingCredits: null,
      note: "Credit balance not queried yet.",
    },
  };
}
