"use client";

import { Button } from "@/components/ui/Button";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";

export function ThemeToggle() {
  const theme = useFoundationPreferencesStore((state) => state.preferences.theme);
  const toggleTheme = useFoundationPreferencesStore((state) => state.toggleTheme);

  const nextThemeLabel = theme === "dark" ? "Light" : "Dark";

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={toggleTheme}
      aria-label={`Switch theme to ${nextThemeLabel} mode`}
      aria-pressed={theme === "light"}
    >
      <span>Theme: {theme === "dark" ? "Dark" : "Light"}</span>
    </Button>
  );
}
