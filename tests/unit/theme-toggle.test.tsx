import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ThemeSync, ThemeToggle } from "@/components/ui";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";

describe("ThemeToggle and ThemeSync", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useFoundationPreferencesStore.getState().resetPreferences();
    document.documentElement.setAttribute("data-theme", "dark");
  });

  it("toggles between dark and light themes and syncs the document attribute", () => {
    render(
      <>
        <ThemeSync />
        <ThemeToggle />
      </>,
    );

    const button = screen.getByRole("button", { name: /switch theme to light mode/i });
    expect(button).toHaveTextContent("Theme: Dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

    fireEvent.click(button);

    expect(screen.getByRole("button", { name: /switch theme to dark mode/i })).toHaveTextContent(
      "Theme: Light",
    );
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });
});
