import { create } from "zustand";
import { getAppDefinition } from "@/features/desktop/app-registry";
import { clampWindowBounds } from "@/features/windows";
import type { AppId, WindowBounds, WindowSize, WindowState } from "@/lib/contracts/desktop";
import { loadLocalJson, saveLocalJson } from "@/lib/storage/workspace-storage";

import { WindowStateSchema } from "@/lib/contracts/desktop";

const WINDOWS_STORAGE_KEY = "tsos.windows.v1";
const MENU_BAR_HEIGHT = 34;
const DOCK_CLEARANCE = 76;

export function getDesktopViewport(): WindowSize {
  if (typeof window === "undefined") {
    return { width: 1280, height: 800 };
  }
  return {
    width: window.innerWidth,
    height: Math.max(360, window.innerHeight - MENU_BAR_HEIGHT),
  };
}

export interface WindowManagerState {
  windows: WindowState[];
  activeWindowId: string | null;
  hydrated: boolean;
  hydrate: () => void;
  activateWorkspace: (workspaceId: number) => void;
  openApp: (appId: AppId, workspaceId?: number) => void;
  closeWindow: (id: string) => void;
  closeActiveWindow: () => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  minimizeAll: (workspaceId: number) => void;
  toggleMaximizeWindow: (id: string) => void;
  toggleFullscreenWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number, persist?: boolean) => void;
  resizeWindow: (id: string, bounds: WindowBounds, persist?: boolean) => void;
  snapWindow: (id: string, target: "left" | "right" | "top") => void;
  fitViewport: () => void;
  saveGeometry: () => void;
  resetWindows: () => void;
}

function persistWindows(windows: WindowState[]): void {
  saveLocalJson(WINDOWS_STORAGE_KEY, windows);
}

export const useWindowStore = create<WindowManagerState>((set, get) => ({
  windows: [],
  activeWindowId: null,
  hydrated: false,

  hydrate: () => {
    const saved = loadLocalJson<WindowState[]>(WINDOWS_STORAGE_KEY, []);
    const viewport = getDesktopViewport();
    const sanitized = (Array.isArray(saved) ? saved : []).flatMap((entry) => {
      const parsed = WindowStateSchema.safeParse(entry);
      if (!parsed.success) return [];
      const win = parsed.data;
      const def = getAppDefinition(win.appId);
      const minSize = def?.minSize ?? { width: 320, height: 240 };
      return {
        ...win,
        bounds: clampWindowBounds(win.bounds, viewport, minSize),
        restoreBounds: clampWindowBounds(win.restoreBounds, viewport, minSize),
      };
    });
    const top = [...sanitized]
      .filter((w) => w.mode !== "minimized")
      .sort((a, b) => b.zIndex - a.zIndex)[0];
    set({
      windows: sanitized,
      activeWindowId: top?.id ?? null,
      hydrated: true,
    });
  },

  activateWorkspace: (workspaceId) => {
    const top = get().windows.filter((w) => w.workspaceId === workspaceId && w.mode !== "minimized")
      .sort((a, b) => b.zIndex - a.zIndex)[0];
    set({ activeWindowId: top?.id ?? null });
  },

  openApp: (appId, workspaceId = 1) => {
    const def = getAppDefinition(appId);
    if (!def) return;

    const current = get().windows;
    const maxZ = current.reduce((acc, w) => Math.max(acc, w.zIndex), 10);
    const existing = current.find(
      (w) => w.appId === appId && w.workspaceId === workspaceId,
    );

    if (existing) {
      const next = current.map((w) =>
        w.id === existing.id
          ? {
              ...w,
              mode: w.mode === "minimized" ? (w.previousMode ?? "normal") : w.mode,
              zIndex: maxZ + 1,
            }
          : w,
      );
      persistWindows(next);
      set({ windows: next, activeWindowId: existing.id });
      return;
    }

    const viewport = getDesktopViewport();
    const usableHeight = Math.max(320, viewport.height - DOCK_CLEARANCE);
    const offset = (current.filter((w) => w.workspaceId === workspaceId).length % 6) * 28;
    const rawBounds: WindowBounds = {
      x: Math.max(24, Math.round((viewport.width - def.defaultSize.width) / 2) + offset - 30),
      y: Math.max(MENU_BAR_HEIGHT + 12, 48 + offset),
      width: Math.min(def.defaultSize.width, Math.max(def.minSize.width, viewport.width - 40)),
      height: Math.min(def.defaultSize.height, Math.max(def.minSize.height, usableHeight - 24)),
    };

    const clamped = clampWindowBounds(
      rawBounds,
      { width: viewport.width, height: viewport.height },
      def.minSize,
    );
    clamped.y = Math.max(MENU_BAR_HEIGHT + 4, clamped.y);

    const newWin: WindowState = {
      id: `win-${appId}-${Date.now()}`,
      appId,
      title: def.title,
      workspaceId,
      bounds: clamped,
      restoreBounds: clamped,
      mode: "normal",
      zIndex: maxZ + 1,
    };

    const next = [...current, newWin];
    persistWindows(next);
    set({ windows: next, activeWindowId: newWin.id });
  },

  closeWindow: (id) => {
    const next = get().windows.filter((w) => w.id !== id);
    const workspaceId = get().windows.find((w) => w.id === id)?.workspaceId;
    const top = [...next]
      .filter((w) => w.workspaceId === workspaceId && w.mode !== "minimized")
      .sort((a, b) => b.zIndex - a.zIndex)[0];
    persistWindows(next);
    set({
      windows: next,
      activeWindowId: get().activeWindowId === id ? (top?.id ?? null) : get().activeWindowId,
    });
  },

  closeActiveWindow: () => {
    const activeId = get().activeWindowId;
    if (activeId) get().closeWindow(activeId);
  },

  focusWindow: (id) => {
    if (get().activeWindowId === id || !get().windows.some((w) => w.id === id)) return;
    const current = get().windows;
    const maxZ = current.reduce((acc, w) => Math.max(acc, w.zIndex), 10);
    const next = current.map((w) =>
      w.id === id
        ? {
            ...w,
            mode: w.mode === "minimized" ? (w.previousMode ?? "normal") : w.mode,
            zIndex: maxZ + 1,
          }
        : w,
    );
    persistWindows(next);
    set({ windows: next, activeWindowId: id });
  },

  minimizeWindow: (id) => {
    const next = get().windows.map((w) =>
      w.id === id ? { ...w, previousMode: w.mode === "minimized" ? w.previousMode : w.mode, mode: "minimized" as const } : w,
    );
    const workspaceId = get().windows.find((w) => w.id === id)?.workspaceId;
    const top = [...next]
      .filter((w) => w.workspaceId === workspaceId && w.mode !== "minimized")
      .sort((a, b) => b.zIndex - a.zIndex)[0];
    persistWindows(next);
    set({
      windows: next,
      activeWindowId: get().activeWindowId === id ? (top?.id ?? null) : get().activeWindowId,
    });
  },

  minimizeAll: (workspaceId) => {
    const next = get().windows.map((w) =>
      w.workspaceId === workspaceId ? { ...w, previousMode: w.mode === "minimized" ? w.previousMode : w.mode, mode: "minimized" as const } : w,
    );
    persistWindows(next);
    set({ windows: next, activeWindowId: null });
  },

  toggleMaximizeWindow: (id) => {
    const viewport = getDesktopViewport();
    const maxBounds: WindowBounds = {
      x: 8,
      y: MENU_BAR_HEIGHT + 6,
      width: Math.max(320, viewport.width - 16),
      height: Math.max(260, viewport.height - DOCK_CLEARANCE - 6),
    };

    const next = get().windows.map((w) => {
      if (w.id !== id) return w;
      if (w.mode === "maximized" || w.mode === "fullscreen") {
        return {
          ...w,
          mode: "normal" as const,
          bounds: w.restoreBounds,
        };
      }
      return {
        ...w,
        mode: "maximized" as const,
        restoreBounds: w.bounds,
        bounds: maxBounds,
      };
    });
    persistWindows(next);
    set({ windows: next, activeWindowId: id });
  },

  toggleFullscreenWindow: (id) => {
    const viewport = getDesktopViewport();
    const fullBounds: WindowBounds = {
      x: 0,
      y: MENU_BAR_HEIGHT,
      width: viewport.width,
      height: Math.max(300, viewport.height),
    };

    const next = get().windows.map((w) => {
      if (w.id !== id) return w;
      if (w.mode === "fullscreen") {
        return { ...w, mode: "normal" as const, bounds: w.restoreBounds };
      }
      return {
        ...w,
        mode: "fullscreen" as const,
        restoreBounds: w.mode === "normal" ? w.bounds : w.restoreBounds,
        bounds: fullBounds,
      };
    });
    persistWindows(next);
    set({ windows: next, activeWindowId: id });
  },

  moveWindow: (id, x, y, persist = true) => {
    const viewport = getDesktopViewport();
    const next = get().windows.map((w) => {
      if (w.id !== id) return w;
      const clampedX = Math.min(Math.max(x, 40 - w.bounds.width), viewport.width - 60);
      const clampedY = Math.min(Math.max(y, MENU_BAR_HEIGHT + 2), viewport.height - 40);
      const updated = { ...w.bounds, x: clampedX, y: clampedY };
      return { ...w, bounds: updated, restoreBounds: updated, mode: "normal" as const };
    });
    if (persist) persistWindows(next);
    set({ windows: next });
  },

  resizeWindow: (id, bounds, persist = true) => {
    const viewport = getDesktopViewport();
    const next = get().windows.map((w) => {
      if (w.id !== id) return w;
      const def = getAppDefinition(w.appId);
      const minSize = def?.minSize ?? { width: 320, height: 240 };
      const clamped = clampWindowBounds(bounds, viewport, minSize);
      clamped.y = Math.max(MENU_BAR_HEIGHT + 2, clamped.y);
      return { ...w, bounds: clamped, restoreBounds: clamped, mode: "normal" as const };
    });
    if (persist) persistWindows(next);
    set({ windows: next });
  },

  snapWindow: (id, target) => {
    const viewport = getDesktopViewport();
    const usableHeight = Math.max(260, viewport.height - DOCK_CLEARANCE - 6);
    const halfWidth = Math.floor((viewport.width - 24) / 2);

    const targetBounds: WindowBounds =
      target === "left"
        ? { x: 8, y: MENU_BAR_HEIGHT + 6, width: halfWidth, height: usableHeight }
        : target === "right"
          ? { x: halfWidth + 16, y: MENU_BAR_HEIGHT + 6, width: halfWidth, height: usableHeight }
          : { x: 8, y: MENU_BAR_HEIGHT + 6, width: viewport.width - 16, height: usableHeight };

    const next = get().windows.map((w) =>
      w.id === id
        ? {
            ...w,
            mode: target === "top" ? ("maximized" as const) : ("normal" as const),
            restoreBounds: w.mode === "normal" ? w.bounds : w.restoreBounds,
            bounds: targetBounds,
          }
        : w,
    );
    persistWindows(next);
    set({ windows: next, activeWindowId: id });
  },

  fitViewport: () => {
    const viewport = getDesktopViewport();
    const next = get().windows.map((win) => {
      const fit = (bounds: WindowBounds) => {
        const result = clampWindowBounds(bounds, viewport, getAppDefinition(win.appId)?.minSize);
        return { ...result, y: Math.max(MENU_BAR_HEIGHT, result.y) };
      };
      const mode = win.mode === "minimized" ? win.previousMode : win.mode;
      const bounds = mode === "fullscreen" ? { x: 0, y: MENU_BAR_HEIGHT, ...viewport } :
        mode === "maximized" ? { x: 8, y: MENU_BAR_HEIGHT + 6, width: viewport.width - 16, height: Math.max(1, viewport.height - DOCK_CLEARANCE - 6) } : fit(win.bounds);
      return { ...win, bounds, restoreBounds: fit(win.restoreBounds) };
    });
    persistWindows(next);
    set({ windows: next });
  },

  saveGeometry: () => persistWindows(get().windows),

  resetWindows: () => {
    persistWindows([]);
    set({ windows: [], activeWindowId: null });
  },
}));
