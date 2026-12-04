"use client";

import { useEffect } from "react";
import { VOICE_PROFILE_CATALOG } from "@/lib/contracts/assistant";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";

/**
 * Hydrates persisted assistant & workspace preferences on mount and keeps
 * theme, reduced-motion, and active assistant profile accents synchronized.
 */
export function ThemeSync() {
  const hydrate = useFoundationPreferencesStore((state) => state.hydrate);
  const preferences = useFoundationPreferencesStore((state) => state.preferences);
  const hydrated = useFoundationPreferencesStore((state) => state.hydrated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.setAttribute("data-theme", preferences.theme);
    const profileMeta = VOICE_PROFILE_CATALOG[preferences.voiceProfile];
    root.style.setProperty("--tsos-arc-primary", profileMeta.accentPair[0]);
    root.style.setProperty("--tsos-arc-secondary", profileMeta.accentPair[1]);
  }, [hydrated, preferences.theme, preferences.voiceProfile]);

  return null;
}
