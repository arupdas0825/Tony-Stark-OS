import { useWindowStore } from "@/features/windows/window-store";
import { create } from "zustand";
import type { AppId } from "@/lib/contracts/desktop";
import {
  DEFAULT_WORKSPACE_PREFERENCES,
  type DockPosition,
  type LocalUserProfile,
  type WallpaperId,
  type WorkspacePreferences,
} from "@/lib/contracts/workspace";
import {
  loadWorkspacePreferences,
  resetWorkspacePreferences,
  saveWorkspacePreferences,
} from "@/lib/storage/workspace-storage";

export interface WorkspaceUiState {
  prefs: WorkspacePreferences;
  hydrated: boolean;
  bootVisible: boolean;
  launcherOpen: boolean;
  spotlightOpen: boolean;
  controlCenterOpen: boolean;
  notificationCenterOpen: boolean;
  assistantDrawerOpen: boolean;
  assistantImmersive: boolean;
  selectedNoteId: string | null;
  selectNote: (id: string) => void;
  finderTarget: { id: string } | null;
  revealFile: (id: string) => void;
  selectedSettingsTab: string;
  previewImageNodeId: string | null;
  hydrate: () => void;
  updatePrefs: (patch: Partial<WorkspacePreferences>) => void;
  completeBoot: () => void;
  replayBoot: () => void;
  completeOnboarding: () => void;
  skipOnboarding: () => void;
  restartOnboarding: () => void;
  lockScreen: () => void;
  unlockScreen: () => void;
  setUserProfile: (profile: Partial<LocalUserProfile>) => void;
  setWallpaper: (wallpaper: WallpaperId) => void;
  setDockPosition: (position: DockPosition) => void;
  setDockAutoHide: (autoHide: boolean) => void;
  setDockMagnification: (magnification: boolean) => void;
  togglePinApp: (appId: AppId) => void;
  recordAppLaunch: (appId: AppId) => void;
  toggleFavoriteApp: (appId: AppId) => void;
  setActiveWorkspace: (workspaceId: number) => void;
  setBrightness: (brightness: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
  setFocusMode: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  setBackgroundEffects: (enabled: boolean) => void;
  setDoNotDisturb: (enabled: boolean) => void;
  setShowDesktopWidgets: (show: boolean) => void;
  setLauncherOpen: (open: boolean) => void;
  setSpotlightOpen: (open: boolean) => void;
  setControlCenterOpen: (open: boolean) => void;
  setNotificationCenterOpen: (open: boolean) => void;
  setAssistantDrawerOpen: (open: boolean) => void;
  setAssistantImmersive: (immersive: boolean) => void;
  setSelectedSettingsTab: (tab: string) => void;
  setPreviewImageNodeId: (nodeId: string | null) => void;
  closeAllOverlays: () => void;
  resetAllWorkspacePrefs: () => void;
}

export const useWorkspaceStore = create<WorkspaceUiState>((set, get) => ({
  prefs: DEFAULT_WORKSPACE_PREFERENCES,
  hydrated: false,
  bootVisible: true,
  launcherOpen: false,
  spotlightOpen: false,
  controlCenterOpen: false,
  notificationCenterOpen: false,
  assistantDrawerOpen: false,
  assistantImmersive: false,
  selectedNoteId: null,
  selectNote: (selectedNoteId) => set({ selectedNoteId }),
  finderTarget: null,
  revealFile: (id) => set({ finderTarget: { id } }),
  selectedSettingsTab: "General",
  previewImageNodeId: null,

  hydrate: () => {
    const loaded = loadWorkspacePreferences();
    set({
      prefs: loaded,
      hydrated: true,
      bootVisible: !loaded.bootCompleted,
    });
  },

  updatePrefs: (patch) => {
    const next = { ...get().prefs, ...patch };
    saveWorkspacePreferences(next);
    set({ prefs: next });
  },

  completeBoot: () => {
    set({ bootVisible: false });
    get().updatePrefs({ bootCompleted: true });
  },

  replayBoot: () => {
    set({ bootVisible: true });
    get().closeAllOverlays();
  },

  completeOnboarding: () => {
    get().updatePrefs({ onboardingCompleted: true, bootCompleted: true, locked: false });
  },

  skipOnboarding: () => {
    get().updatePrefs({ onboardingCompleted: true, bootCompleted: true, locked: false });
  },

  restartOnboarding: () => {
    get().closeAllOverlays();
    get().updatePrefs({ onboardingCompleted: false, locked: false });
  },

  lockScreen: () => {
    get().closeAllOverlays();
    get().updatePrefs({ locked: true });
  },

  unlockScreen: () => {
    get().updatePrefs({ locked: false });
  },

  setUserProfile: (profile) => {
    get().updatePrefs({
      userProfile: { ...get().prefs.userProfile, ...profile },
    });
  },

  setWallpaper: (wallpaper) => get().updatePrefs({ wallpaper }),

  setDockPosition: (dockPosition) => get().updatePrefs({ dockPosition }),

  setDockAutoHide: (dockAutoHide) => get().updatePrefs({ dockAutoHide }),

  setDockMagnification: (dockMagnification) => get().updatePrefs({ dockMagnification }),

  togglePinApp: (appId) => {
    const current = get().prefs.pinnedApps;
    const exists = current.includes(appId);
    const next = exists ? current.filter((id) => id !== appId) : [...current, appId];
    get().updatePrefs({ pinnedApps: next });
  },

  recordAppLaunch: (appId) => {
    const current = get().prefs.recentApps.filter((id) => id !== appId);
    get().updatePrefs({ recentApps: [appId, ...current].slice(0, 8) });
  },

  toggleFavoriteApp: (appId) => {
    const current = get().prefs.favoriteApps;
    const exists = current.includes(appId);
    const next = exists ? current.filter((id) => id !== appId) : [...current, appId];
    get().updatePrefs({ favoriteApps: next });
  },

  setActiveWorkspace: (activeWorkspace) => {
    if (activeWorkspace >= 1 && activeWorkspace <= 3) {
      get().updatePrefs({ activeWorkspace });
      useWindowStore.getState().activateWorkspace(activeWorkspace);
    }
  },

  setBrightness: (brightness) => get().updatePrefs({ brightness }),
  setSoundEnabled: (soundEnabled) => get().updatePrefs({ soundEnabled }),
  setSoundVolume: (soundVolume) => get().updatePrefs({ soundVolume }),
  setFocusMode: (focusMode) => get().updatePrefs({ focusMode, doNotDisturb: focusMode ? true : get().prefs.doNotDisturb }),
  setReducedMotion: (reducedMotion) => get().updatePrefs({ reducedMotion }),
  setBackgroundEffects: (backgroundEffects) => get().updatePrefs({ backgroundEffects }),
  setDoNotDisturb: (doNotDisturb) => get().updatePrefs({ doNotDisturb }),
  setShowDesktopWidgets: (showDesktopWidgets) => get().updatePrefs({ showDesktopWidgets }),

  setLauncherOpen: (launcherOpen) =>
    set({
      launcherOpen,
      spotlightOpen: false,
      controlCenterOpen: false,
      notificationCenterOpen: false,
    }),

  setSpotlightOpen: (spotlightOpen) =>
    set({
      spotlightOpen,
      launcherOpen: false,
      controlCenterOpen: false,
      notificationCenterOpen: false,
    }),

  setControlCenterOpen: (controlCenterOpen) =>
    set({
      controlCenterOpen,
      launcherOpen: false,
      spotlightOpen: false,
      notificationCenterOpen: false,
    }),

  setNotificationCenterOpen: (notificationCenterOpen) =>
    set({
      notificationCenterOpen,
      launcherOpen: false,
      spotlightOpen: false,
      controlCenterOpen: false,
    }),

  setAssistantDrawerOpen: (assistantDrawerOpen) => set({ assistantDrawerOpen }),
  setAssistantImmersive: (assistantImmersive) => set({ assistantImmersive }),
  setSelectedSettingsTab: (selectedSettingsTab) => set({ selectedSettingsTab }),
  setPreviewImageNodeId: (previewImageNodeId) => set({ previewImageNodeId }),

  closeAllOverlays: () =>
    set({
      launcherOpen: false,
      spotlightOpen: false,
      controlCenterOpen: false,
      notificationCenterOpen: false,
    }),

  resetAllWorkspacePrefs: () => {
    const defaults = resetWorkspacePreferences();
    set({ prefs: defaults, bootVisible: false });
  },
}));
