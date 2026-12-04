"use client";

import { Loader2, Pause, Play, Square, Volume2, VolumeX } from "lucide-react";
import { Button, Slider, StatusBadge } from "@/components/ui";
import { useTtsPlayerStore } from "@/features/assistant/tts-store";
import {
  LANGUAGE_LABELS,
  VOICE_PREVIEW_TEXT,
  type AssistantLanguage,
  type VoiceProfile,
} from "@/lib/contracts/assistant";

export interface VoicePreviewControlsProps {
  voiceProfile: VoiceProfile;
  language: AssistantLanguage;
  compact?: boolean;
}

export function VoicePreviewControls({
  voiceProfile,
  language,
  compact = false,
}: VoicePreviewControlsProps) {
  const coreState = useTtsPlayerStore((s) => s.coreState);
  const volume = useTtsPlayerStore((s) => s.volume);
  const muted = useTtsPlayerStore((s) => s.muted);
  const lastError = useTtsPlayerStore((s) => s.lastError);
  const lastPlayedInfo = useTtsPlayerStore((s) => s.lastPlayedInfo);
  const previewVoice = useTtsPlayerStore((s) => s.previewVoice);
  const pausePlayback = useTtsPlayerStore((s) => s.pausePlayback);
  const resumePlayback = useTtsPlayerStore((s) => s.resumePlayback);
  const stopPlayback = useTtsPlayerStore((s) => s.stopPlayback);
  const setVolume = useTtsPlayerStore((s) => s.setVolume);
  const setMuted = useTtsPlayerStore((s) => s.setMuted);

  const isGenerating = coreState === "generating";
  const isSpeaking = coreState === "speaking";
  const isPaused = coreState === "paused";
  const previewSample = VOICE_PREVIEW_TEXT[language];

  return (
    <div className="space-y-3 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-[var(--tsos-text-primary)]">
            ElevenLabs Voice Preview · {voiceProfile} ({LANGUAGE_LABELS[language]})
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[var(--tsos-text-secondary)]">
            &ldquo;{previewSample}&rdquo;
          </p>
        </div>

        <StatusBadge
          tone={
            coreState === "error"
              ? "error"
              : isSpeaking
                ? "ok"
                : isGenerating
                  ? "warn"
                  : "neutral"
          }
          label={
            isGenerating
              ? "Generating..."
              : isSpeaking
                ? "Playing"
                : isPaused
                  ? "Paused"
                  : muted
                    ? "Muted"
                    : "Ready"
          }
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="primary"
          disabled={isGenerating}
          onClick={() => void previewVoice(voiceProfile, language)}
        >
          {isGenerating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
          {isGenerating ? "Synthesizing..." : "Preview Voice"}
        </Button>

        {(isSpeaking || isPaused) && (
          <Button
            size="sm"
            variant="secondary"
            onClick={isSpeaking ? pausePlayback : resumePlayback}
          >
            {isSpeaking ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isSpeaking ? "Pause" : "Resume"}
          </Button>
        )}

        {(isGenerating || isSpeaking || isPaused) && (
          <Button size="sm" variant="ghost" onClick={stopPlayback} aria-label="Stop playback">
            <Square className="h-3.5 w-3.5" />
            Stop
          </Button>
        )}

        <Button
          size="sm"
          variant="ghost"
          onClick={() => setMuted(!muted)}
          aria-label={muted ? "Unmute voice playback" : "Mute voice playback"}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          {muted ? "Unmute" : "Mute"}
        </Button>
      </div>

      {!compact && (
        <Slider
          label="Voice Playback Volume"
          value={volume}
          min={0}
          max={100}
          valueLabel={`${volume}%`}
          onChange={setVolume}
          disabled={muted}
        />
      )}

      {lastPlayedInfo && !lastError && (
        <p className="font-mono text-[10px] text-[var(--tsos-text-secondary)]">
          Last playback: {lastPlayedInfo}
        </p>
      )}

      {lastError && (
        <div
          role="alert"
          className="rounded-lg border border-[var(--tsos-status-error)]/40 bg-red-500/10 p-2.5 text-[11px] text-[var(--tsos-text-primary)]"
        >
          {lastError}
        </div>
      )}
    </div>
  );
}
