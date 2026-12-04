"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sparkles, Sun, Volume2, Wifi } from "lucide-react";
import { GlassPanel, Slider, StatusBadge, Toggle } from "@/components/ui";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import { resolveAssistantDisplayName } from "@/lib/contracts/assistant";
import type { AppId } from "@/lib/contracts/desktop";
import { WALLPAPER_CATALOG } from "@/lib/contracts/workspace";

export interface ControlCenterProps {
  onOpenApp: (appId: AppId) => void;
}

export function ControlCenter({ onOpenApp }: ControlCenterProps) {
  const open = useWorkspaceStore((s) => s.controlCenterOpen);
  const setOpen = useWorkspaceStore((s) => s.setControlCenterOpen);
  const wsPrefs = useWorkspaceStore((s) => s.prefs);
  const setWallpaper = useWorkspaceStore((s) => s.setWallpaper);
  const setBrightness = useWorkspaceStore((s) => s.setBrightness);
  const setSoundEnabled = useWorkspaceStore((s) => s.setSoundEnabled);
  const setSoundVolume = useWorkspaceStore((s) => s.setSoundVolume);
  const setFocusMode = useWorkspaceStore((s) => s.setFocusMode);
  const setReducedMotion = useWorkspaceStore((s) => s.setReducedMotion);
  const setBackgroundEffects = useWorkspaceStore((s) => s.setBackgroundEffects);

  const aiPrefs = useFoundationPreferencesStore((s) => s.preferences);
  const toggleTheme = useFoundationPreferencesStore((s) => s.toggleTheme);

  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const assistantName = resolveAssistantDisplayName(aiPrefs);
  const online = typeof navigator !== "undefined" ? navigator.onLine : true;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-label="Control Center"
          initial={{ opacity: 0, y: -8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ duration: 0.16 }}
          className="fixed right-3 top-10 z-[125] w-80 max-w-[calc(100vw-1.5rem)]"
        >
          <GlassPanel elevation="strong" className="space-y-4 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                Control Center
              </span>
              <StatusBadge tone="neutral" label="App Preferences" />
            </div>

            {/* Quick tiles */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex items-center gap-2 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-2.5 text-left text-xs font-medium hover:border-[var(--tsos-accent)]"
              >
                {aiPrefs.theme === "dark" ? (
                  <Moon className="h-4 w-4 text-[var(--tsos-accent)]" />
                ) : (
                  <Sun className="h-4 w-4 text-[var(--tsos-gold)]" />
                )}
                <span>{aiPrefs.theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
              </button>

              <button
                type="button"
                onClick={() => setFocusMode(!wsPrefs.focusMode)}
                className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-medium ${
                  wsPrefs.focusMode
                    ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/15"
                    : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                }`}
              >
                <Sparkles className="h-4 w-4 text-[var(--tsos-gold)]" />
                <span>{wsPrefs.focusMode ? "Focus On" : "Focus Mode"}</span>
              </button>
            </div>

            {/* Brightness & Sound */}
            <div className="space-y-3 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3">
              <Slider
                label="Interface Brightness"
                value={wsPrefs.brightness}
                min={50}
                max={100}
                valueLabel={`${wsPrefs.brightness}%`}
                onChange={setBrightness}
              />
              <div className="border-t border-[var(--tsos-border)] pt-2.5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Volume2 className="h-3.5 w-3.5" /> In-App Audio
                  </span>
                  <button
                    type="button"
                    onClick={() => setSoundEnabled(!wsPrefs.soundEnabled)}
                    className="text-[11px] font-semibold text-[var(--tsos-accent)]"
                  >
                    {wsPrefs.soundEnabled ? "Enabled" : "Muted"}
                  </button>
                </div>
                <Slider
                  label="Volume"
                  value={wsPrefs.soundVolume}
                  valueLabel={`${wsPrefs.soundVolume}%`}
                  onChange={setSoundVolume}
                  disabled={!wsPrefs.soundEnabled}
                />
              </div>
            </div>

            {/* Quick Wallpaper */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                Wallpaper
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {WALLPAPER_CATALOG.map((wp) => (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => setWallpaper(wp.id)}
                    aria-label={`Select wallpaper ${wp.name}`}
                    style={{ background: wp.previewGradient }}
                    className={`h-9 rounded-lg border ${
                      wsPrefs.wallpaper === wp.id
                        ? "border-[var(--tsos-accent)] ring-1 ring-[var(--tsos-accent)]"
                        : "border-[var(--tsos-border)]"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Accessibility & Background Effects */}
            <div className="space-y-2.5">
              <Toggle
                checked={wsPrefs.backgroundEffects}
                onChange={setBackgroundEffects}
                label="Interactive Background"
              />
              <Toggle
                checked={wsPrefs.reducedMotion}
                onChange={setReducedMotion}
                label="Reduce Motion"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-xs">
              <span className="flex items-center gap-1.5 text-[var(--tsos-text-secondary)]">
                <Wifi className="h-3.5 w-3.5" />
                {online ? "Browser Online (Local Mode)" : "Browser Offline"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenApp("assistant");
                }}
                className="font-semibold text-[var(--tsos-accent)] hover:underline"
              >
                {assistantName}
              </button>
            </div>
          </GlassPanel>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
