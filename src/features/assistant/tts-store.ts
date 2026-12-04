import { create } from "zustand";
import {
  VOICE_PREVIEW_TEXT,
  type AssistantLanguage,
  type CoreState,
  type VoiceProfile,
} from "@/lib/contracts/assistant";

export interface TtsPlaybackStore {
  coreState: CoreState;
  audioLevel: number;
  volume: number;
  muted: boolean;
  lastError: string | null;
  lastPlayedInfo: string | null;
  activePreviewId: string | null;

  setCoreState: (state: CoreState) => void;
  setVolume: (volume: number) => void;
  setMuted: (muted: boolean) => void;
  clearError: () => void;
  speakText: (params: {
    text: string;
    voiceProfile: VoiceProfile;
    language: AssistantLanguage;
    previewId?: string;
  }) => Promise<boolean>;
  previewVoice: (
    voiceProfile: VoiceProfile,
    language: AssistantLanguage,
  ) => Promise<boolean>;
  pausePlayback: () => void;
  resumePlayback: () => void;
  stopPlayback: () => void;
}

let activeAudioEl: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeAbortController: AbortController | null = null;
let activeRafId: number | null = null;
let audioContext: AudioContext | null = null;
let analyserNode: AnalyserNode | null = null;
let gainNode: GainNode | null = null;

function cleanupAudioResources(): void {
  if (activeRafId !== null && typeof window !== "undefined") {
    window.cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.src = "";
    activeAudioEl = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

function applyGain(volume: number, muted: boolean): void {
  const normalized = muted ? 0 : Math.min(1, Math.max(0, volume / 100));
  if (gainNode && audioContext) {
    gainNode.gain.setValueAtTime(normalized, audioContext.currentTime);
  }
  if (activeAudioEl) {
    activeAudioEl.volume = normalized;
    activeAudioEl.muted = muted;
  }
}

function startAnalyserLoop(set: (partial: Partial<TtsPlaybackStore>) => void): void {
  if (typeof window === "undefined" || !analyserNode) return;
  const buffer = new Uint8Array(analyserNode.frequencyBinCount);

  const tick = () => {
    if (!analyserNode || !activeAudioEl || activeAudioEl.paused || activeAudioEl.ended) {
      set({ audioLevel: 0 });
      return;
    }
    analyserNode.getByteFrequencyData(buffer);
    let sum = 0;
    for (let i = 0; i < buffer.length; i++) {
      sum += buffer[i] ?? 0;
    }
    const avg = buffer.length > 0 ? sum / (buffer.length * 255) : 0;
    set({ audioLevel: Math.min(1, avg * 1.9) });
    activeRafId = window.requestAnimationFrame(tick);
  };

  activeRafId = window.requestAnimationFrame(tick);
}

export const useTtsPlayerStore = create<TtsPlaybackStore>((set, get) => ({
  coreState: "idle",
  audioLevel: 0,
  volume: 80,
  muted: false,
  lastError: null,
  lastPlayedInfo: null,
  activePreviewId: null,

  setCoreState: (coreState) => set({ coreState }),

  setVolume: (volume) => {
    const clamped = Math.min(100, Math.max(0, volume));
    set({ volume: clamped });
    applyGain(clamped, get().muted);
  },

  setMuted: (muted) => {
    const prev = get().coreState;
    set({
      muted,
      coreState: muted
        ? "muted"
        : prev === "muted"
          ? "idle"
          : prev,
    });
    applyGain(get().volume, muted);
  },

  clearError: () => set({ lastError: null }),

  stopPlayback: () => {
    if (activeAbortController) {
      activeAbortController.abort();
      activeAbortController = null;
    }
    cleanupAudioResources();
    set({
      audioLevel: 0,
      activePreviewId: null,
      coreState: get().muted ? "muted" : "idle",
    });
  },

  pausePlayback: () => {
    if (activeAudioEl && !activeAudioEl.paused) {
      activeAudioEl.pause();
      if (activeRafId !== null) {
        window.cancelAnimationFrame(activeRafId);
        activeRafId = null;
      }
      set({ coreState: "paused", audioLevel: 0 });
    }
  },

  resumePlayback: () => {
    if (activeAudioEl && activeAudioEl.paused) {
      void activeAudioEl
        .play()
        .then(() => {
          set({ coreState: get().muted ? "muted" : "speaking" });
          startAnalyserLoop(set);
        })
        .catch(() => {
          set({
            coreState: "error",
            lastError: "Audio playback could not be resumed in this browser context.",
          });
        });
    }
  },

  previewVoice: async (voiceProfile, language) => {
    return get().speakText({
      text: VOICE_PREVIEW_TEXT[language],
      voiceProfile,
      language,
      previewId: `${voiceProfile}-${language}`,
    });
  },

  speakText: async ({ text, voiceProfile, language, previewId }) => {
    const trimmed = text.trim();
    if (!trimmed) {
      set({ coreState: "error", lastError: "Enter text before generating speech." });
      return false;
    }

    // Cancel any existing in-flight request or active playback first
    if (activeAbortController) {
      activeAbortController.abort();
    }
    cleanupAudioResources();

    const controller = new AbortController();
    activeAbortController = controller;

    set({
      coreState: "generating",
      audioLevel: 0,
      lastError: null,
      activePreviewId: previewId ?? null,
    });

    try {
      const response = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          voiceProfile,
          language,
          stream: true,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        set({
          coreState: "error",
          activePreviewId: null,
          lastError:
            errPayload?.error ??
            `Voice generation failed (HTTP ${response.status}).`,
        });
        return false;
      }

      const blob = await response.blob();
      if (controller.signal.aborted) {
        return false;
      }

      const modelUsed = response.headers.get("X-TSOS-TTS-Model") ?? "eleven_v4";
      const cacheState = response.headers.get("X-TSOS-Audio-Cache") ?? "MISS";
      const resolution = response.headers.get("X-TSOS-Voice-Resolution") ?? "primary";

      if (typeof window === "undefined" || typeof Audio === "undefined") {
        set({
          coreState: "error",
          activePreviewId: null,
          lastError: "Browser audio playback API is unavailable.",
        });
        return false;
      }

      const objectUrl = URL.createObjectURL(blob);
      activeObjectUrl = objectUrl;
      const audio = new Audio(objectUrl);
      activeAudioEl = audio;

      // Connect Web Audio API AnalyserNode for real audio-reactive ARC Core visualization
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

      if (AudioCtx) {
        try {
          if (!audioContext) {
            audioContext = new AudioCtx();
          }
          if (audioContext.state === "suspended") {
            await audioContext.resume();
          }
          const source = audioContext.createMediaElementSource(audio);
          analyserNode = audioContext.createAnalyser();
          analyserNode.fftSize = 64;
          gainNode = audioContext.createGain();
          source.connect(analyserNode);
          analyserNode.connect(gainNode);
          gainNode.connect(audioContext.destination);
        } catch {
          analyserNode = null;
          gainNode = null;
        }
      }

      applyGain(get().volume, get().muted);

      audio.onended = () => {
        cleanupAudioResources();
        set({
          audioLevel: 0,
          activePreviewId: null,
          coreState: get().muted ? "muted" : "idle",
        });
      };

      audio.onerror = () => {
        cleanupAudioResources();
        set({
          audioLevel: 0,
          activePreviewId: null,
          coreState: "error",
          lastError: "Audio playback failed in the browser media element.",
        });
      };

      set({
        coreState: get().muted ? "muted" : "speaking",
        lastPlayedInfo: `${voiceProfile} (${language}) · ${modelUsed} · ${resolution} · cache:${cacheState}`,
      });

      await audio.play();
      startAnalyserLoop(set);
      return true;
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        set({
          audioLevel: 0,
          activePreviewId: null,
          coreState: get().muted ? "muted" : "idle",
        });
        return false;
      }
      set({
        audioLevel: 0,
        activePreviewId: null,
        coreState: "error",
        lastError: "Network or audio error while contacting the TSOS voice endpoint.",
      });
      return false;
    } finally {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
    }
  },
}));
