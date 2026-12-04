"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui";

const INIT_MESSAGES = [
  "Loading spatial design tokens...",
  "Mounting local IndexedDB workspace...",
  "Preparing window manager & virtual desktops...",
  "Initializing local assistant profile...",
] as const;

export interface BootSequenceProps {
  onComplete: () => void;
}

export function BootSequence({ onComplete }: BootSequenceProps) {
  const [progress, setProgress] = useState(12);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 1750;

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      setStepIndex(Math.min(INIT_MESSAGES.length - 1, Math.floor((pct / 100) * INIT_MESSAGES.length)));

      if (pct >= 100) {
        window.clearInterval(timer);
        window.setTimeout(onComplete, 180);
      }
    }, 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        onComplete();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [onComplete]);

  return (
    <div
      role="dialog"
      aria-label="TONY STARK OS Startup"
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#060911] px-6 text-[#F5F7FA]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col items-center text-center"
      >
        <div className="relative mb-8 flex h-28 w-28 items-center justify-center">
          <motion.svg
            viewBox="0 0 120 120"
            className="h-full w-full"
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          >
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="rgba(56, 189, 248, 0.25)"
              strokeWidth="1.5"
              strokeDasharray="10 8"
            />
            <circle
              cx="60"
              cy="60"
              r="42"
              fill="none"
              stroke="rgba(212, 175, 55, 0.55)"
              strokeWidth="1.5"
              strokeDasharray="24 14"
            />
          </motion.svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#38BDF8]/40 bg-[#10151F]/90 shadow-[0_0_40px_rgba(56,189,248,0.28)]">
              <span className="font-mono text-lg font-bold tracking-widest text-[#38BDF8]">
                TS
              </span>
            </div>
          </div>
        </div>

        <h1 className="text-xl font-semibold tracking-[0.22em] text-[#F5F7FA]">
          TONY STARK OS
        </h1>
        <p className="mt-1.5 text-xs tracking-wide text-[#94A3B8]">
          Your World. Your Intelligence. Your OS.
        </p>

        <div className="mt-8 w-72 max-w-[80vw]">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#171D29]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#D4AF37] transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 min-h-[18px] text-xs text-[#94A3B8]" aria-live="polite">
            {INIT_MESSAGES[stepIndex]}
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onComplete}
          className="mt-8 text-xs text-[#94A3B8] hover:text-[#F5F7FA]"
        >
          Skip Boot
        </Button>
      </motion.div>
    </div>
  );
}
