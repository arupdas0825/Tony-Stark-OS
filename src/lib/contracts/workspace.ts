import { z } from "zod";
import type { AppId } from "./desktop";

export const DOCK_POSITIONS = ["bottom", "left", "right"] as const;
export type DockPosition = (typeof DOCK_POSITIONS)[number];

export const WALLPAPER_IDS = [
  "obsidian-grid",
  "stark-horizon",
  "arc-cobalt",
  "titanium-dawn",
  "nordic-slate",
  "solar-gold",
] as const;
export type WallpaperId = (typeof WALLPAPER_IDS)[number];

export interface WallpaperDefinition {
  id: WallpaperId;
  name: string;
  subtitle: string;
  recommendedTheme: "dark" | "light";
  previewGradient: string;
}

export const WALLPAPER_CATALOG: readonly WallpaperDefinition[] = [
  {
    id: "obsidian-grid",
    name: "Obsidian Horizon",
    subtitle: "Deep orbital midnight with subtle cyan ambient glow",
    recommendedTheme: "dark",
    previewGradient:
      "radial-gradient(ellipse 84% 66% at 77% 126%, #216b79 0%, #123743 53%, #3b7b85 54%, transparent 55%), radial-gradient(ellipse 100% 62% at 20% 106%, #203f60 38%, #3e6684 55%, #142c48 56%, transparent 60%), linear-gradient(145deg, #080f20, #152c44 64%, #28445a)",
  },
  {
    id: "arc-cobalt",
    name: "ARC Telemetry",
    subtitle: "Precision cobalt mesh with golden horizon reflection",
    recommendedTheme: "dark",
    previewGradient:
      "radial-gradient(circle at 72% 24%, rgba(56,189,248,0.28), transparent 42%), radial-gradient(circle at 25% 82%, rgba(59,130,246,0.22), transparent 50%), linear-gradient(160deg, #050a14 0%, #0b1b33 52%, #090e1a 100%)",
  },
  {
    id: "stark-horizon",
    name: "Amber Reactor",
    subtitle: "Warm brushed titanium with understated gold luminescence",
    recommendedTheme: "dark",
    previewGradient:
      "radial-gradient(circle at 65% 22%, rgba(212,175,55,0.24), transparent 42%), radial-gradient(circle at 25% 75%, rgba(249,115,22,0.16), transparent 48%), linear-gradient(135deg, #0a0b10 0%, #17151c 50%, #090c14 100%)",
  },
  {
    id: "titanium-dawn",
    name: "Titanium Mist",
    subtitle: "Frosted daylight silver engineered for Light Mode",
    recommendedTheme: "light",
    previewGradient:
      "radial-gradient(circle at 25% 20%, rgba(14,165,233,0.18), transparent 48%), radial-gradient(circle at 80% 78%, rgba(212,175,55,0.14), transparent 45%), linear-gradient(145deg, #e7edf5 0%, #f5f7fb 52%, #dce5f0 100%)",
  },
  {
    id: "nordic-slate",
    name: "Alpine Glass",
    subtitle: "Minimalist cool studio canvas with crisp contrast",
    recommendedTheme: "light",
    previewGradient:
      "radial-gradient(circle at 70% 20%, rgba(56,189,248,0.22), transparent 45%), radial-gradient(circle at 20% 80%, rgba(99,102,241,0.14), transparent 45%), linear-gradient(155deg, #e2e8f0 0%, #eef2f7 55%, #dbe4ef 100%)",
  },
  {
    id: "solar-gold",
    name: "Ultraviolet Core",
    subtitle: "Deep violet-indigo ambient geometry",
    recommendedTheme: "dark",
    previewGradient:
      "radial-gradient(circle at 30% 25%, rgba(168,85,247,0.24), transparent 45%), radial-gradient(circle at 75% 70%, rgba(6,182,212,0.2), transparent 46%), linear-gradient(145deg, #090714 0%, #141129 55%, #070b14 100%)",
  },
] as const;

export const LocalUserProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(40),
  roleLabel: z.string().trim().min(1).max(40),
  avatarColor: z.string().trim().min(4).max(20),
});
export type LocalUserProfile = z.infer<typeof LocalUserProfileSchema>;

export const WorkspacePreferencesSchema = z.object({
  bootCompleted: z.boolean(),
  onboardingCompleted: z.boolean(),
  locked: z.boolean(),
  userProfile: LocalUserProfileSchema,
  wallpaper: z.enum(WALLPAPER_IDS),
  dockPosition: z.enum(DOCK_POSITIONS),
  dockAutoHide: z.boolean(),
  dockMagnification: z.boolean(),
  pinnedApps: z.array(z.string()),
  favoriteApps: z.array(z.string()),
  recentApps: z.array(z.string()),
  brightness: z.number().min(40).max(100),
  soundEnabled: z.boolean(),
  soundVolume: z.number().min(0).max(100),
  focusMode: z.boolean(),
  reducedMotion: z.boolean(),
  backgroundEffects: z.boolean().default(true),
  doNotDisturb: z.boolean(),
  showDesktopWidgets: z.boolean(),
  activeWorkspace: z.number().int().min(1).max(3),
});

export type WorkspacePreferences = z.infer<typeof WorkspacePreferencesSchema>;

export const DEFAULT_PINNED_APPS: readonly AppId[] = [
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
];

export const DEFAULT_WORKSPACE_PREFERENCES: WorkspacePreferences = {
  bootCompleted: false,
  onboardingCompleted: false,
  locked: false,
  userProfile: {
    displayName: "Tony",
    roleLabel: "Lead Architect",
    avatarColor: "#38BDF8",
  },
  wallpaper: "obsidian-grid",
  dockPosition: "bottom",
  dockAutoHide: false,
  dockMagnification: true,
  pinnedApps: [...DEFAULT_PINNED_APPS],
  favoriteApps: ["assistant", "finder", "studio", "notes", "browser"],
  recentApps: ["assistant", "finder", "notes"],
  brightness: 100,
  soundEnabled: true,
  soundVolume: 70,
  focusMode: false,
  reducedMotion: false,
  backgroundEffects: true,
  doNotDisturb: false,
  showDesktopWidgets: true,
  activeWorkspace: 1,
};
