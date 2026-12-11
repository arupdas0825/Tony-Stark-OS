import { beforeEach, describe, expect, it } from "vitest";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWindowStore } from "@/features/windows/window-store";
import { deriveVoiceGroup, resolveAssistantDisplayName } from "@/lib/contracts/assistant";

describe("Window manager store", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useWindowStore.getState().resetWindows();
  });

  it("keeps focus in the visible workspace and restores a minimized maximized window", () => {
    const store = useWindowStore.getState();
    store.openApp("notes", 1);
    const notes = useWindowStore.getState().activeWindowId!;
    store.toggleMaximizeWindow(notes);
    store.minimizeWindow(notes);
    store.openApp("calculator", 2);
    store.activateWorkspace(1);
    expect(useWindowStore.getState().activeWindowId).toBeNull();
    store.openApp("notes", 1);
    expect(useWindowStore.getState().windows.find((win) => win.id === notes)?.mode).toBe("maximized");
    store.closeWindow(notes);
    expect(useWindowStore.getState().activeWindowId).toBeNull();
  });

  it("recovers valid saved windows alongside malformed entries", () => {
    const store = useWindowStore.getState();
    store.openApp("notes");
    window.localStorage.setItem("tsos.windows.v1", JSON.stringify([null, ...useWindowStore.getState().windows]));
    store.hydrate();
    expect(useWindowStore.getState().windows.map((win) => win.appId)).toEqual(["notes"]);
  });

  it("opens, focuses, minimizes, maximizes, restores, moves, resizes, and closes windows", () => {
    const store = useWindowStore.getState();

    store.openApp("notes", 1);
    store.openApp("calculator", 1);

    const state = useWindowStore.getState();
    expect(state.windows).toHaveLength(2);
    const notesWin = state.windows.find((w) => w.appId === "notes")!;
    const calcWin = state.windows.find((w) => w.appId === "calculator")!;
    expect(state.activeWindowId).toBe(calcWin.id);

    store.focusWindow(notesWin.id);
    expect(useWindowStore.getState().activeWindowId).toBe(notesWin.id);

    store.moveWindow(notesWin.id, 120, 90);
    expect(useWindowStore.getState().windows.find((w) => w.id === notesWin.id)?.bounds.x).toBe(120);

    store.resizeWindow(notesWin.id, { x: 120, y: 90, width: 640, height: 420 });
    expect(useWindowStore.getState().windows.find((w) => w.id === notesWin.id)?.bounds.width).toBe(
      640,
    );

    store.toggleMaximizeWindow(notesWin.id);
    expect(useWindowStore.getState().windows.find((w) => w.id === notesWin.id)?.mode).toBe(
      "maximized",
    );

    store.toggleMaximizeWindow(notesWin.id);
    expect(useWindowStore.getState().windows.find((w) => w.id === notesWin.id)?.mode).toBe(
      "normal",
    );

    store.minimizeWindow(notesWin.id);
    expect(useWindowStore.getState().windows.find((w) => w.id === notesWin.id)?.mode).toBe(
      "minimized",
    );

    store.closeWindow(notesWin.id);
    expect(useWindowStore.getState().windows).toHaveLength(1);
  });
});

describe("Assistant preferences store independence", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useFoundationPreferencesStore.getState().resetPreferences();
  });

  it("keeps custom assistant name unchanged when switching across all four voice profiles", () => {
    const store = useFoundationPreferencesStore.getState();
    store.setCustomName("ALEX");
    store.setVoiceProfile("ULTRON");

    let prefs = useFoundationPreferencesStore.getState().preferences;
    expect(resolveAssistantDisplayName(prefs)).toBe("ALEX");
    expect(deriveVoiceGroup(prefs.voiceProfile)).toBe("male");

    store.setVoiceProfile("FRIDAY");
    prefs = useFoundationPreferencesStore.getState().preferences;
    expect(resolveAssistantDisplayName(prefs)).toBe("ALEX");
    expect(deriveVoiceGroup(prefs.voiceProfile)).toBe("female");

    store.setVoiceProfile("EDITH");
    prefs = useFoundationPreferencesStore.getState().preferences;
    expect(resolveAssistantDisplayName(prefs)).toBe("ALEX");
    expect(deriveVoiceGroup(prefs.voiceProfile)).toBe("female");
  });
});
