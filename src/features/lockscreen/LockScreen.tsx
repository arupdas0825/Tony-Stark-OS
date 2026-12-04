"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { LockOpen, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import { WALLPAPER_CATALOG } from "@/lib/contracts/workspace";

export function LockScreen() {
  const prefs = useWorkspaceStore((s) => s.prefs);
  const unlockScreen = useWorkspaceStore((s) => s.unlockScreen);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        unlockScreen();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [unlockScreen]);

  const wallpaper =
    WALLPAPER_CATALOG.find((w) => w.id === prefs.wallpaper) ?? WALLPAPER_CATALOG[0]!;

  const timeString = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const dateString = now.toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{ background: wallpaper.previewGradient }}
      className="fixed inset-0 z-[190] flex flex-col items-center justify-between px-6 py-12 text-white"
    >
      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-[11px] text-white/85 backdrop-blur-md">
        <ShieldAlert className="h-3.5 w-3.5 text-[#38BDF8]" />
        <span>Local UI Lock Screen Prototype — Not cryptographic session authentication</span>
      </div>

      <div className="flex flex-col items-center text-center">
        <p className="text-sm font-medium tracking-wide text-white/85">{dateString}</p>
        <h1 className="mt-1 font-sans text-7xl font-semibold tracking-tight tabular-nums sm:text-8xl">
          {timeString}
        </h1>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div
          style={{ backgroundColor: prefs.userProfile.avatarColor }}
          className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/40 text-lg font-bold text-[#080B12] shadow-xl"
        >
          {prefs.userProfile.displayName.slice(0, 2).toUpperCase()}
        </div>
        <div className="text-center">
          <p className="text-base font-semibold">{prefs.userProfile.displayName}</p>
          <p className="text-xs text-white/75">{prefs.userProfile.roleLabel}</p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={unlockScreen}
          className="mt-2 rounded-full px-6 shadow-lg"
        >
          <LockOpen className="h-4 w-4" />
          Unlock Desktop
        </Button>
        <p className="text-[11px] text-white/65">Click Unlock or press Enter / Space</p>
      </div>
    </motion.div>
  );
}
