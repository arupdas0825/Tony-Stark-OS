"use client";

import { motion } from "motion/react";
import {
  VOICE_PROFILE_CATALOG,
  type CoreState,
  type VoiceProfile,
} from "@/lib/contracts/assistant";

export interface ArcCoreProps {
  profile: VoiceProfile;
  state: CoreState;
  audioLevel?: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

const STATE_LABELS: Record<CoreState, string> = {
  idle: "Idle · Ready",
  listening: "Listening",
  thinking: "Thinking",
  generating: "Generating Audio",
  speaking: "Speaking",
  paused: "Paused",
  muted: "Muted",
  processing: "Processing",
  disconnected: "Provider Unconfigured",
  error: "Unavailable / Error",
};

const SIZES = {
  sm: "h-12 w-12",
  md: "h-24 w-24",
  lg: "h-36 w-36",
};

export function ArcCore({
  profile,
  state,
  audioLevel = 0,
  size = "md",
  showLabel = true,
}: ArcCoreProps) {
  const meta = VOICE_PROFILE_CATALOG[profile];
  const primary =
    state === "error"
      ? "#EF4444"
      : state === "muted" || state === "paused"
        ? "#64748B"
        : meta.accentPair[0];
  const secondary =
    state === "error"
      ? "#FCA5A5"
      : state === "muted" || state === "paused"
        ? "#94A3B8"
        : meta.accentPair[1];

  const isSpinning = state === "thinking" || state === "processing" || state === "generating";
  const isSpeaking = state === "speaking";
  const isListening = state === "listening";
  const reactiveScale = isSpeaking ? 1 + Math.min(0.22, audioLevel * 0.28) : 1;

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`relative flex items-center justify-center ${SIZES[size]}`}
        aria-label={`ARC Core status: ${STATE_LABELS[state]}`}
      >
        <motion.div
          aria-hidden="true"
          animate={
            isSpeaking
              ? { scale: reactiveScale, opacity: 0.4 + Math.min(0.5, audioLevel * 0.6) }
              : isListening
                ? { scale: [1, 1.09, 1], opacity: [0.45, 0.8, 0.45] }
                : {
                    scale: 1,
                    opacity:
                      state === "disconnected" || state === "muted" || state === "paused"
                        ? 0.25
                        : 0.45,
                  }
          }
          transition={
            isSpeaking
              ? { duration: 0.08, ease: "easeOut" }
              : { duration: 1.8, repeat: isListening ? Infinity : 0, ease: "easeInOut" }
          }
          style={{
            background: `radial-gradient(circle, ${primary}48 0%, transparent 70%)`,
          }}
          className="absolute inset-0 rounded-full"
        />

        <motion.svg
          viewBox="0 0 120 120"
          className="relative h-full w-full"
          aria-hidden="true"
          animate={{
            rotate: isSpinning ? 360 : 0,
            scale: isSpeaking ? 1 + Math.min(0.12, audioLevel * 0.14) : 1,
          }}
          transition={
            isSpinning
              ? { rotate: { duration: 2.8, repeat: Infinity, ease: "linear" } }
              : { duration: 0.08 }
          }
        >
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={primary}
            strokeOpacity={state === "muted" || state === "paused" ? 0.35 : 0.78}
            strokeWidth="2"
            strokeDasharray="16 8 4 8"
          />
          <circle
            cx="60"
            cy="60"
            r="41"
            fill="none"
            stroke={secondary}
            strokeOpacity={state === "muted" || state === "paused" ? 0.3 : 0.88}
            strokeWidth="1.8"
            strokeDasharray="28 12"
          />
          <circle
            cx="60"
            cy="60"
            r={isSpeaking ? 26 + audioLevel * 6 : 27}
            fill="none"
            stroke={primary}
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          <circle
            cx="60"
            cy="60"
            r={isSpeaking ? 13 + audioLevel * 5 : 14}
            fill={primary}
            fillOpacity={state === "disconnected" ? 0.15 : 0.3}
            stroke={primary}
            strokeWidth="2"
          />
          <circle cx="60" cy="60" r="5" fill={primary} />
        </motion.svg>
      </div>

      {showLabel && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--tsos-text-primary)]">
          <span
            aria-hidden="true"
            style={{ backgroundColor: primary }}
            className="h-1.5 w-1.5 rounded-full"
          />
          {STATE_LABELS[state]}
        </span>
      )}
    </div>
  );
}
