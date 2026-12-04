import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTtsPlayerStore } from "@/features/assistant/tts-store";

describe("TTS Playback Store & ARC Core states", () => {
  beforeEach(() => {
    useTtsPlayerStore.getState().stopPlayback();
    useTtsPlayerStore.getState().setMuted(false);
    useTtsPlayerStore.getState().clearError();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("transitions through generating -> speaking -> paused -> idle and handles mute", async () => {
    const playMock = vi.fn(async () => undefined);
    const pauseMock = vi.fn();

    class FakeAudio {
      src = "";
      volume = 1;
      muted = false;
      paused = false;
      ended = false;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      play = playMock;
      pause = () => {
        this.paused = true;
        pauseMock();
      };
    }

    vi.stubGlobal("Audio", FakeAudio);
    vi.stubGlobal("URL", {
      createObjectURL: vi.fn(() => "blob:mock-audio"),
      revokeObjectURL: vi.fn(),
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(new Uint8Array([1, 2, 3]), {
            status: 200,
            headers: {
              "content-type": "audio/mpeg",
              "X-TSOS-TTS-Model": "eleven_v4",
              "X-TSOS-Audio-Cache": "MISS",
              "X-TSOS-Voice-Resolution": "primary",
            },
          }),
      ),
    );

    const ok = await useTtsPlayerStore.getState().previewVoice("FRIDAY", "hi");
    expect(ok).toBe(true);
    expect(useTtsPlayerStore.getState().coreState).toBe("speaking");
    expect(playMock).toHaveBeenCalledTimes(1);

    useTtsPlayerStore.getState().pausePlayback();
    expect(useTtsPlayerStore.getState().coreState).toBe("paused");
    expect(pauseMock).toHaveBeenCalledTimes(1);

    useTtsPlayerStore.getState().setMuted(true);
    expect(useTtsPlayerStore.getState().coreState).toBe("muted");

    useTtsPlayerStore.getState().setMuted(false);
    useTtsPlayerStore.getState().stopPlayback();
    expect(useTtsPlayerStore.getState().coreState).toBe("idle");
  });

  it("sets error state cleanly without fake fallback when provider returns an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: "ElevenLabs API key is missing." }), {
            status: 503,
            headers: { "content-type": "application/json" },
          }),
      ),
    );

    const ok = await useTtsPlayerStore.getState().previewVoice("JARVIS", "en");
    expect(ok).toBe(false);
    expect(useTtsPlayerStore.getState().coreState).toBe("error");
    expect(useTtsPlayerStore.getState().lastError).toContain("ElevenLabs API key is missing");
  });
});
