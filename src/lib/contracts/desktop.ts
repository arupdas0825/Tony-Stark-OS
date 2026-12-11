import { z } from "zod";

export const APP_IDS = [
  "finder",
  "browser",
  "assistant",
  "studio",
  "notes",
  "calendar",
  "mail",
  "drive",
  "vision",
  "terminal",
  "settings",
  "trash",
  "meetings",
  "briefing",
  "memory",
  "protocol",
  "connect",
  "shield",
  "calculator",
  "clock",
  "image-viewer",
  "pdf-viewer",
  "clipboard",
  "catalog",
] as const;

export type AppId = (typeof APP_IDS)[number];

export const APP_CATEGORIES = [
  "Core",
  "Productivity",
  "Intelligence",
  "Developer",
  "Utilities",
  "System",
] as const;
export type AppCategory = (typeof APP_CATEGORIES)[number];

export const WINDOW_MODES = ["normal", "minimized", "maximized", "fullscreen"] as const;
export type WindowMode = (typeof WINDOW_MODES)[number];

export interface WindowSize {
  width: number;
  height: number;
}

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AppDefinition {
  id: AppId;
  title: string;
  shortLabel: string;
  description: string;
  category: AppCategory;
  icon: string;
  componentKey: AppId;
  defaultSize: WindowSize;
  minSize: WindowSize;
  requiredPermissions: readonly string[];
  targetPhase: 1 | 2 | 3 | 4;
  implemented: boolean;
  dockDefault?: boolean;
}

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  workspaceId: number;
  bounds: WindowBounds;
  restoreBounds: WindowBounds;
  mode: WindowMode;
  previousMode?: Exclude<WindowMode, "minimized">;
  zIndex: number;
}

export const WindowBoundsSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
});

export const WindowStateSchema = z.object({
  id: z.string().min(1),
  appId: z.enum(APP_IDS),
  title: z.string().min(1),
  workspaceId: z.number().int().min(1).max(4),
  bounds: WindowBoundsSchema,
  restoreBounds: WindowBoundsSchema,
  mode: z.enum(WINDOW_MODES),
  previousMode: z.enum(["normal", "maximized", "fullscreen"]).optional(),
  zIndex: z.number().int().nonnegative(),
});
