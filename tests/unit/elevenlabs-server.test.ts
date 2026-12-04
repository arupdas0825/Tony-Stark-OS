import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as ttsPost, __resetTtsRouteRateLimiterForTests } from "@/app/api/ai/tts/route";
import {
  ASSISTANT_LANGUAGES,
  VOICE_PREVIEW_TEXT,
  VOICE_PROFILES,
  resolveAssistantDisplayName,
} from "@/lib/contracts/assistant";
import {
  MAX_TTS_TEXT_LENGTH,
  __resetElevenLabsRuntimeForTests,
  getVoiceMatrixStatus,
  resolveElevenLabsModel,
  resolveVoiceId,
  synthesizeElevenLabsSpeech,
} from "@/server/ai/elevenlabs";

function makeBaseEnv(overrides: Record<string, string> = {}): NodeJS.ProcessEnv {
  return {
    NODE_ENV: "test",
    ELEVENLABS_API_KEY: "test_key_placeholder",
    ELEVENLABS_MODEL_ID: "eleven_v4",
    JARVIS_VOICE_ID: "voice_jarvis_primary",
    ULTRON_VOICE_ID: "voice_ultron_primary",
    FRIDAY_VOICE_ID: "voice_friday_primary",
    EDITH_VOICE_ID: "voice_edith_primary",
    ...overrides,
  };
}

describe("ElevenLabs Voice & Language Resolution (12 combinations)", () => {
  beforeEach(() => {
    __resetElevenLabsRuntimeForTests();
    __resetTtsRouteRateLimiterForTests();
  });

  it("resolves primary voice IDs for all 12 voice-language combinations when overrides are unset", () => {
    const env = makeBaseEnv();
    const matrix = getVoiceMatrixStatus(env);
    expect(matrix).toHaveLength(12);
    expect(matrix.every((cell) => cell.configured && cell.resolution === "primary")).toBe(true);

    for (const profile of VOICE_PROFILES) {
      for (const lang of ASSISTANT_LANGUAGES) {
        const resolved = resolveVoiceId(profile, lang, env);
        expect(resolved?.voiceId).toBe(`voice_${profile.toLowerCase()}_primary`);
        expect(resolved?.resolution).toBe("primary");
      }
    }
  });

  it("prefers language-specific voice overrides over primary voice IDs across all profiles", () => {
    const env = makeBaseEnv({
      JARVIS_BN_VOICE_ID: "jarvis_bn_override",
      ULTRON_HI_VOICE_ID: "ultron_hi_override",
      FRIDAY_EN_VOICE_ID: "friday_en_override",
      EDITH_BN_VOICE_ID: "edith_bn_override",
    });

    expect(resolveVoiceId("JARVIS", "bn", env)).toEqual({
      voiceId: "jarvis_bn_override",
      resolution: "language_override",
      envKey: "JARVIS_BN_VOICE_ID",
    });
    expect(resolveVoiceId("JARVIS", "hi", env)?.voiceId).toBe("voice_jarvis_primary");
    expect(resolveVoiceId("ULTRON", "hi", env)?.voiceId).toBe("ultron_hi_override");
    expect(resolveVoiceId("FRIDAY", "en", env)?.voiceId).toBe("friday_en_override");
    expect(resolveVoiceId("EDITH", "bn", env)?.voiceId).toBe("edith_bn_override");
  });

  it("accepts eleven_v4 and eleven_v3 and rejects unsupported models without silent fallback", () => {
    expect(resolveElevenLabsModel(makeBaseEnv({ ELEVENLABS_MODEL_ID: "eleven_v4" })).ok).toBe(true);
    expect(resolveElevenLabsModel(makeBaseEnv({ ELEVENLABS_MODEL_ID: "eleven_v3" })).ok).toBe(true);

    const bad = resolveElevenLabsModel(makeBaseEnv({ ELEVENLABS_MODEL_ID: "eleven_multilingual_v2" }));
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.error.code).toBe("UNSUPPORTED_MODEL");
    }
  });

  it("keeps custom assistant name independent of voice profile and language", () => {
    const prefs = { customName: "ALEX", voiceProfile: "ULTRON" as const, language: "bn" as const };
    expect(resolveAssistantDisplayName(prefs)).toBe("ALEX");
    expect(
      resolveAssistantDisplayName({ ...prefs, voiceProfile: "EDITH" }),
    ).toBe("ALEX");
  });
});

describe("ElevenLabs Synthesis Service (mocked fetch, caching, errors)", () => {
  beforeEach(() => {
    __resetElevenLabsRuntimeForTests();
    __resetTtsRouteRateLimiterForTests();
  });

  it("synthesizes audio via mocked ElevenLabs endpoint and caches duplicate requests", async () => {
    const audioBytes = new Uint8Array([1, 2, 3, 4, 5]);
    const fetchMock = vi.fn(async () => {
      return new Response(audioBytes, {
        status: 200,
        headers: { "content-type": "audio/mpeg" },
      });
    });

    const env = makeBaseEnv({ JARVIS_BN_VOICE_ID: "jarvis_bn_voice" });

    const first = await synthesizeElevenLabsSpeech(
      {
        text: VOICE_PREVIEW_TEXT.bn,
        voiceProfile: "JARVIS",
        language: "bn",
        stream: true,
      },
      { env, fetchImpl: fetchMock as unknown as typeof fetch },
    );

    expect(first.cacheHit).toBe(false);
    expect(first.voiceResolution).toBe("language_override");
    expect(first.modelId).toBe("eleven_v4");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [calledUrl, calledInit] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(calledUrl).toContain("/text-to-speech/jarvis_bn_voice/stream");
    expect(JSON.parse(String(calledInit.body))).toMatchObject({
      text: VOICE_PREVIEW_TEXT.bn,
      model_id: "eleven_v4",
      language_code: "bn",
    });

    // Duplicate request serves cached audio without calling fetch again
    const second = await synthesizeElevenLabsSpeech(
      {
        text: VOICE_PREVIEW_TEXT.bn,
        voiceProfile: "JARVIS",
        language: "bn",
        stream: true,
      },
      { env, fetchImpl: fetchMock as unknown as typeof fetch },
    );
    expect(second.cacheHit).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("handles missing API key and missing Voice ID cleanly", async () => {
    await expect(
      synthesizeElevenLabsSpeech(
        { text: "Hello", voiceProfile: "JARVIS", language: "en", stream: true },
        { env: makeBaseEnv({ ELEVENLABS_API_KEY: "" }) },
      ),
    ).rejects.toMatchObject({ code: "MISSING_API_KEY", status: 503 });

    await expect(
      synthesizeElevenLabsSpeech(
        { text: "Hello", voiceProfile: "JARVIS", language: "en", stream: true },
        { env: makeBaseEnv({ JARVIS_VOICE_ID: "" }) },
      ),
    ).rejects.toMatchObject({ code: "MISSING_VOICE_ID", status: 503 });
  });

  it("maps 401 invalid key, 402 quota exceeded, 404 invalid voice, and 429 rate limit errors", async () => {
    const cases = [
      { status: 401, body: JSON.stringify({ detail: { status: "invalid_api_key" } }), code: "INVALID_API_KEY" },
      { status: 402, body: JSON.stringify({ detail: { status: "quota_exceeded" } }), code: "QUOTA_EXCEEDED" },
      { status: 404, body: JSON.stringify({ detail: { status: "voice_not_found" } }), code: "INVALID_VOICE_ID" },
      { status: 429, body: "{}", code: "RATE_LIMITED" },
    ];

    for (const c of cases) {
      const fetchMock = vi.fn(async () => new Response(c.body, { status: c.status }));
      await expect(
        synthesizeElevenLabsSpeech(
          { text: `Test ${c.status}`, voiceProfile: "ULTRON", language: "hi", stream: false },
          { env: makeBaseEnv(), fetchImpl: fetchMock as unknown as typeof fetch },
        ),
      ).rejects.toMatchObject({ code: c.code });
    }
  });
});

describe("POST /api/ai/tts route validation, origin check, and rate limiting", () => {
  beforeEach(() => {
    __resetElevenLabsRuntimeForTests();
    __resetTtsRouteRateLimiterForTests();
    vi.unstubAllEnvs();
  });

  it("rejects cross-origin requests and invalid payloads", async () => {
    const crossOriginReq = new Request("http://localhost:3000/api/ai/tts", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "https://evil.example.com",
        "content-type": "application/json",
      },
      body: JSON.stringify({ text: "Hi", voiceProfile: "JARVIS", language: "en" }),
    });
    const crossRes = await ttsPost(crossOriginReq);
    expect(crossRes.status).toBe(403);

    const longTextReq = new Request("http://localhost:3000/api/ai/tts", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        text: "a".repeat(MAX_TTS_TEXT_LENGTH + 1),
        voiceProfile: "JARVIS",
        language: "en",
      }),
    });
    const longRes = await ttsPost(longTextReq);
    expect(longRes.status).toBe(400);
  });

  it("enforces per-client rate limiting to protect credits", async () => {
    vi.stubEnv("ELEVENLABS_API_KEY", "");
    for (let i = 0; i < 12; i++) {
      const req = new Request("http://localhost:3000/api/ai/tts", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "x-forwarded-for": "10.0.0.5",
          "content-type": "application/json",
        },
        body: JSON.stringify({ text: "Hello", voiceProfile: "JARVIS", language: "en" }),
      });
      const res = await ttsPost(req);
      expect(res.status).toBe(503);
    }

    const limitedReq = new Request("http://localhost:3000/api/ai/tts", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "x-forwarded-for": "10.0.0.5",
        "content-type": "application/json",
      },
      body: JSON.stringify({ text: "Hello", voiceProfile: "JARVIS", language: "en" }),
    });
    const limitedRes = await ttsPost(limitedReq);
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get("Retry-After")).toBeTruthy();
  });
});
