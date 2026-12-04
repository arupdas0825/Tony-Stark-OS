import { afterEach, describe, expect, it, vi } from "vitest";
import { getProviderStatusList, getServerEnvSummary } from "@/server/security/env";

describe("Server environment summary", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("throws if invoked in a browser window context", () => {
    vi.stubEnv("GEMINI_API_KEY", "secret-should-not-leak");
    expect(() => getServerEnvSummary()).toThrow(/never be imported in browser bundles/i);
  });

  it("reports unconfigured providers honestly without exposing secrets when window is undefined", () => {
    vi.stubGlobal("window", undefined);
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("ELEVENLABS_API_KEY", "");

    const summary = getServerEnvSummary();
    expect(summary.geminiConfigured).toBe(false);
    expect(summary.openaiConfigured).toBe(false);
    expect(summary.elevenLabsConfigured).toBe(false);

    const statuses = getProviderStatusList();
    expect(statuses.every((item) => item.status === "unconfigured")).toBe(true);
    expect(JSON.stringify(statuses)).not.toContain("secret");
  });

  it("marks AI provider configured when GEMINI_API_KEY is present without exposing key value", () => {
    vi.stubGlobal("window", undefined);
    vi.stubEnv("GEMINI_API_KEY", "test-only-placeholder-value");

    const statuses = getProviderStatusList();
    const aiProvider = statuses.find((item) => item.id === "ai-llm");
    expect(aiProvider?.status).toBe("configured");
    expect(JSON.stringify(statuses)).not.toContain("test-only-placeholder-value");
  });
});
