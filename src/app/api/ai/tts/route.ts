import { NextResponse } from "next/server";
import {
  TtsRequestSchema,
  getElevenLabsStatusSnapshot,
  synthesizeElevenLabsSpeech,
  type TtsServiceError,
} from "@/server/ai/elevenlabs";
import {
  SlidingWindowRateLimiter,
  extractClientKey,
  isAllowedSameOriginRequest,
} from "@/server/security/rate-limit";

const ttsRateLimiter = new SlidingWindowRateLimiter({
  maxRequests: 12,
  windowMs: 60_000,
});

export function __resetTtsRouteRateLimiterForTests(): void {
  ttsRateLimiter.reset();
}

export async function GET() {
  const snapshot = getElevenLabsStatusSnapshot();
  return NextResponse.json(snapshot, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  if (!isAllowedSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Cross-origin TTS requests are not permitted.", code: "FORBIDDEN_ORIGIN" },
      { status: 403 },
    );
  }

  const clientKey = extractClientKey(request.headers);
  const limit = ttsRateLimiter.check(clientKey);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Too many voice requests. Please wait a moment to protect your ElevenLabs credits.",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }

  const parsed = TtsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid TTS request parameters.",
        code: "INVALID_REQUEST",
      },
      { status: 400 },
    );
  }

  try {
    const result = await synthesizeElevenLabsSpeech(parsed.data, {
      signal: request.signal,
    });

    const bodyBuffer = result.audio.buffer.slice(
      result.audio.byteOffset,
      result.audio.byteOffset + result.audio.byteLength,
    ) as ArrayBuffer;

    return new NextResponse(bodyBuffer, {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Content-Length": String(result.audio.byteLength),
        "Cache-Control": "no-store",
        "X-TSOS-Audio-Cache": result.cacheHit ? "HIT" : "MISS",
        "X-TSOS-TTS-Model": result.modelId,
        "X-TSOS-Voice-Resolution": result.voiceResolution,
      },
    });
  } catch (err) {
    const serviceErr = err as Partial<TtsServiceError>;
    const status = typeof serviceErr.status === "number" ? serviceErr.status : 500;
    const code = serviceErr.code ?? "PROVIDER_ERROR";
    const message =
      serviceErr.message ?? "Unable to synthesize speech with ElevenLabs right now.";

    return NextResponse.json(
      { error: message, code },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
