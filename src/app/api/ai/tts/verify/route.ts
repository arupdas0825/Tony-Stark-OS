import { NextResponse } from "next/server";
import { verifyElevenLabsConnection } from "@/server/ai/elevenlabs";
import {
  SlidingWindowRateLimiter,
  extractClientKey,
  isAllowedSameOriginRequest,
} from "@/server/security/rate-limit";

const verifyRateLimiter = new SlidingWindowRateLimiter({
  maxRequests: 5,
  windowMs: 60_000,
});

export async function POST(request: Request) {
  if (!isAllowedSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Cross-origin verification requests are not permitted.", code: "FORBIDDEN_ORIGIN" },
      { status: 403 },
    );
  }

  const clientKey = extractClientKey(request.headers);
  const limit = verifyRateLimiter.check(clientKey);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Verification rate limit reached. Please wait briefly.",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const snapshot = await verifyElevenLabsConnection();
  return NextResponse.json(snapshot, {
    headers: { "Cache-Control": "no-store" },
  });
}
