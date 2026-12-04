"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  VOICE_PROFILE_CATALOG,
  type CoreState,
  type VoiceProfile,
} from "@/lib/contracts/assistant";

export interface DesktopArcReactorProps {
  assistantName: string;
  voiceProfile: VoiceProfile;
  coreState: CoreState;
  audioLevel: number;
  reducedMotion: boolean;
  onActivate: () => void;
}

const COIL_ANGLES = Array.from({ length: 10 }, (_, i) => i * 36);
const TICK_ANGLES = Array.from({ length: 36 }, (_, i) => i * 10);

export function DesktopArcReactor({
  assistantName,
  voiceProfile,
  coreState,
  audioLevel,
  reducedMotion,
  onActivate,
}: DesktopArcReactorProps) {
  const [hovered, setHovered] = useState(false);

  const profileMeta = VOICE_PROFILE_CATALOG[voiceProfile];
  const primary =
    coreState === "error"
      ? "#F87171"
      : coreState === "muted"
        ? "#64748B"
        : "#38BDF8";
  const secondary =
    coreState === "error"
      ? "#FCA5A5"
      : profileMeta.accentPair[1] === "#0F172A"
        ? "#E0F2FE"
        : profileMeta.accentPair[1];

  const isActiveState =
    coreState === "listening" ||
    coreState === "thinking" ||
    coreState === "generating" ||
    coreState === "speaking";

  const audioBoost = coreState === "speaking" ? Math.min(0.28, audioLevel * 0.35) : 0;
  const ringScale = 1 + (hovered ? 0.03 : 0) + audioBoost * 0.45;
  const glowOpacity =
    (coreState === "muted" ? 0.2 : hovered || isActiveState ? 0.85 : 0.52) + audioBoost * 0.4;

  const statusText =
    coreState === "idle"
      ? "CORE ONLINE"
      : coreState === "speaking"
        ? "SPEAKING"
        : coreState === "listening"
          ? "LISTENING"
          : coreState === "generating"
            ? "SYNTHESIZING"
            : coreState.toUpperCase();

  return (
    <div className="pointer-events-none fixed left-1/2 top-1/2 z-[6] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center">
      <button
        type="button"
        onClick={onActivate}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={`Open ${assistantName} Assistant from Center ARC Reactor`}
        className="pointer-events-auto group relative flex h-64 w-64 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--tsos-accent)] sm:h-72 sm:w-72"
      >
        {/* Soft 3D ambient cyan-white depth aura */}
        <motion.div
          aria-hidden="true"
          animate={
            reducedMotion
              ? { opacity: glowOpacity, scale: 1 }
              : {
                  opacity: [glowOpacity * 0.82, glowOpacity, glowOpacity * 0.82],
                  scale: [1, 1.04 + audioBoost * 0.25, 1],
                }
          }
          transition={{ duration: isActiveState ? 1.8 : 4.2, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background: `radial-gradient(circle, rgba(224,242,254,0.22) 0%, ${primary}33 28%, ${primary}12 54%, transparent 74%)`,
            filter: "blur(14px)",
          }}
          className="absolute inset-0 rounded-full"
        />

        {/* Subtle expanding energy pulse ring */}
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ scale: [0.72, 1.08], opacity: [hovered ? 0.45 : 0.24, 0] }}
            transition={{ duration: isActiveState ? 2.1 : 3.8, repeat: Infinity, ease: "easeOut" }}
            style={{ borderColor: primary }}
            className="absolute inset-4 rounded-full border"
          />
        )}

        {/* Layered 3D Reactor SVG */}
        <motion.svg
          viewBox="0 0 260 260"
          aria-hidden="true"
          animate={{ scale: ringScale }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative h-full w-full drop-shadow-[0_14px_38px_rgba(56,189,248,0.28)]"
        >
          <defs>
            <radialGradient id="tsos-reactor-cavity" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
              <stop offset="28%" stopColor={primary} stopOpacity="0.55" />
              <stop offset="68%" stopColor="#0B1628" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#060A12" stopOpacity="0.96" />
            </radialGradient>
            <linearGradient id="tsos-reactor-bezel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(224,242,254,0.45)" />
              <stop offset="50%" stopColor="rgba(56,189,248,0.16)" />
              <stop offset="100%" stopColor="rgba(15,23,42,0.85)" />
            </linearGradient>
          </defs>

          {/* Outer recessed metallic chassis ring */}
          <circle
            cx="130"
            cy="130"
            r="116"
            fill="rgba(8, 13, 24, 0.42)"
            stroke="url(#tsos-reactor-bezel)"
            strokeWidth="2.5"
          />

          {/* Precision calibration ticks */}
          <g opacity={hovered ? 0.72 : 0.42}>
            {TICK_ANGLES.map((deg) => (
              <line
                key={deg}
                x1="130"
                y1="20"
                x2="130"
                y2={deg % 30 === 0 ? "27" : "24"}
                stroke={deg % 90 === 0 ? "#E0F2FE" : primary}
                strokeWidth={deg % 30 === 0 ? "1.6" : "0.9"}
                transform={`rotate(${deg} 130 130)`}
              />
            ))}
          </g>

          {/* Slow clockwise outer micro-ring */}
          <motion.g
            style={{ transformOrigin: "130px 130px" }}
            animate={reducedMotion ? undefined : { rotate: 360 }}
            transition={{
              duration: hovered || isActiveState ? 18 : 34,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <circle
              cx="130"
              cy="130"
              r="98"
              fill="none"
              stroke={primary}
              strokeOpacity="0.55"
              strokeWidth="1.8"
              strokeDasharray="24 10 6 10"
            />
            <circle
              cx="130"
              cy="130"
              r="92"
              fill="none"
              stroke={secondary}
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="4 14"
            />
          </motion.g>

          {/* Counter-rotating 10-segment electromagnetic inductor ring */}
          <motion.g
            style={{ transformOrigin: "130px 130px" }}
            animate={reducedMotion ? undefined : { rotate: -360 }}
            transition={{
              duration: hovered || isActiveState ? 24 : 46,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <circle
              cx="130"
              cy="130"
              r="76"
              fill="none"
              stroke="rgba(224,242,254,0.22)"
              strokeWidth="12"
            />
            {COIL_ANGLES.map((deg) => (
              <g key={deg} transform={`rotate(${deg} 130 130)`}>
                <rect
                  x="125"
                  y="45"
                  width="10"
                  height="18"
                  rx="2.5"
                  fill="rgba(15, 23, 42, 0.85)"
                  stroke={primary}
                  strokeOpacity={hovered ? "0.95" : "0.72"}
                  strokeWidth="1.2"
                />
                <line
                  x1="130"
                  y1="48"
                  x2="130"
                  y2="60"
                  stroke="#E0F2FE"
                  strokeOpacity="0.8"
                  strokeWidth="1.2"
                />
              </g>
            ))}
          </motion.g>

          {/* Inner precision containment ring */}
          <motion.g
            style={{ transformOrigin: "130px 130px" }}
            animate={reducedMotion ? undefined : { rotate: 360 }}
            transition={{
              duration: isActiveState ? 9 : 22,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <circle
              cx="130"
              cy="130"
              r="52"
              fill="url(#tsos-reactor-cavity)"
              stroke={primary}
              strokeWidth="1.8"
              strokeOpacity="0.8"
            />
            <circle
              cx="130"
              cy="130"
              r="45"
              fill="none"
              stroke="#E0F2FE"
              strokeOpacity="0.55"
              strokeWidth="1"
              strokeDasharray="12 8"
            />
          </motion.g>

          {/* Geometric core aperture (original triangular-hex bezel) */}
          <polygon
            points="130,96 159,147 101,147"
            fill="rgba(56, 189, 248, 0.14)"
            stroke="#E0F2FE"
            strokeOpacity={hovered ? "0.95" : "0.72"}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Luminous inner nucleus */}
          <circle
            cx="130"
            cy="130"
            r={16 + audioBoost * 10}
            fill={primary}
            fillOpacity="0.34"
            stroke="#E0F2FE"
            strokeWidth="1.5"
          />
          <circle cx="130" cy="130" r="8.5" fill="#F0F9FF" fillOpacity="0.95" />
        </motion.svg>

        {/* Subtle telemetry badge on hover / active */}
        <span
          className={`pointer-events-none absolute -bottom-2 rounded-full border border-[var(--tsos-glass-border)] bg-[var(--tsos-glass-bg-strong)] px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[var(--tsos-text-primary)] backdrop-blur-md transition-opacity duration-200 ${
            hovered || isActiveState ? "opacity-95" : "opacity-55"
          }`}
        >
          {assistantName.toUpperCase()} · {statusText}
        </span>
      </button>
    </div>
  );
}
