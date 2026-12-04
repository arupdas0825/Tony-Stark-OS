"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowLeft, Calendar, CheckSquare, LayoutGrid, Search, Sparkles, X } from "lucide-react";
import {
  AppIcon,
  ContextMenu,
  GlassPanel,
  StatusBadge,
  ToastContainer,
  type DropdownMenuItem,
} from "@/components/ui";
import { AppRenderer } from "@/features/apps/AppRenderer";
import { ArcCore } from "@/features/assistant/ArcCore";
import { AssistantApp } from "@/features/assistant/AssistantApp";
import { useTtsPlayerStore } from "@/features/assistant/tts-store";
import { BootSequence } from "@/features/boot/BootSequence";
import { APP_REGISTRY, getAppDefinition } from "@/features/desktop/app-registry";
import { ControlCenter } from "@/features/desktop/ControlCenter";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { DesktopArcReactor } from "@/features/desktop/DesktopArcReactor";
import { DesktopCursorField } from "@/features/desktop/DesktopCursorField";
import { Dock } from "@/features/desktop/Dock";
import { LaunchpadOverlay } from "@/features/desktop/LaunchpadOverlay";
import { MenuBar } from "@/features/desktop/MenuBar";
import { NotificationCenter } from "@/features/desktop/NotificationCenter";
import { SpotlightOverlay } from "@/features/desktop/SpotlightOverlay";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import { LockScreen } from "@/features/lockscreen/LockScreen";
import { OnboardingFlow } from "@/features/onboarding/OnboardingFlow";
import { WindowFrame } from "@/features/windows/WindowFrame";
import { useWindowStore } from "@/features/windows/window-store";
import { resolveAssistantDisplayName } from "@/lib/contracts/assistant";
import type { AppId } from "@/lib/contracts/desktop";
import { VFS_DESKTOP_ID } from "@/lib/contracts/vfs";
import { WALLPAPER_CATALOG } from "@/lib/contracts/workspace";

const DESKTOP_SHORTCUTS: readonly AppId[] = ["finder", "studio", "notes", "briefing", "connect"];

export function DesktopWorkspace() {
  const aiPrefs = useFoundationPreferencesStore((s) => s.preferences);
  const toggleTheme = useFoundationPreferencesStore((s) => s.toggleTheme);
  const ttsCoreState = useTtsPlayerStore((s) => s.coreState);
  const ttsAudioLevel = useTtsPlayerStore((s) => s.audioLevel);

  const wsPrefs = useWorkspaceStore((s) => s.prefs);
  const wsHydrated = useWorkspaceStore((s) => s.hydrated);
  const bootVisible = useWorkspaceStore((s) => s.bootVisible);
  const assistantImmersive = useWorkspaceStore((s) => s.assistantImmersive);
  const hydrateWs = useWorkspaceStore((s) => s.hydrate);
  const completeBoot = useWorkspaceStore((s) => s.completeBoot);
  const recordAppLaunch = useWorkspaceStore((s) => s.recordAppLaunch);
  const setLauncherOpen = useWorkspaceStore((s) => s.setLauncherOpen);
  const setSpotlightOpen = useWorkspaceStore((s) => s.setSpotlightOpen);
  const setControlCenterOpen = useWorkspaceStore((s) => s.setControlCenterOpen);
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);
  const setAssistantImmersive = useWorkspaceStore((s) => s.setAssistantImmersive);
  const setSelectedSettingsTab = useWorkspaceStore((s) => s.setSelectedSettingsTab);
  const closeAllOverlays = useWorkspaceStore((s) => s.closeAllOverlays);
  const lockScreen = useWorkspaceStore((s) => s.lockScreen);

  const hydrateData = useWorkspaceDataStore((s) => s.hydrate);
  const createFolder = useWorkspaceDataStore((s) => s.createFolder);
  const tasks = useWorkspaceDataStore((s) => s.tasks);
  const events = useWorkspaceDataStore((s) => s.events);
  const vfsNodes = useWorkspaceDataStore((s) => s.vfsNodes);

  const windows = useWindowStore((s) => s.windows);
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const hydrateWindows = useWindowStore((s) => s.hydrate);
  const openAppWindow = useWindowStore((s) => s.openApp);
  const closeActiveWindow = useWindowStore((s) => s.closeActiveWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);

  const [mobileActiveApp, setMobileActiveApp] = useState<AppId | null>(null);
  const [desktopCtx, setDesktopCtx] = useState<{ open: boolean; x: number; y: number }>({
    open: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    hydrateWs();
    hydrateWindows();
    void hydrateData();
  }, [hydrateWs, hydrateWindows, hydrateData]);

  const handleOpenApp = useCallback(
    (appId: AppId) => {
      recordAppLaunch(appId);
      openAppWindow(appId, wsPrefs.activeWorkspace);
      if (typeof window !== "undefined" && window.innerWidth < 768) {
        setMobileActiveApp(appId);
      }
    },
    [openAppWindow, recordAppLaunch, wsPrefs.activeWorkspace],
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpotlightOpen(true);
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setLauncherOpen(true);
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "j") {
        e.preventDefault();
        handleOpenApp("assistant");
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "w") {
        e.preventDefault();
        closeActiveWindow();
        return;
      }
      if (mod && e.key.toLowerCase() === "w") {
        e.preventDefault();
        closeActiveWindow();
        return;
      }
      if (e.key === "Escape") {
        closeAllOverlays();
        setDesktopCtx((prev) => (prev.open ? { ...prev, open: false } : prev));
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        if (activeWindowId) minimizeWindow(activeWindowId);
        return;
      }
      if (e.ctrlKey && ["1", "2", "3"].includes(e.key)) {
        e.preventDefault();
        setActiveWorkspace(Number(e.key));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeWindowId,
    closeActiveWindow,
    closeAllOverlays,
    handleOpenApp,
    minimizeWindow,
    setActiveWorkspace,
    setLauncherOpen,
    setSpotlightOpen,
  ]);

  const wallpaper =
    WALLPAPER_CATALOG.find((w) => w.id === wsPrefs.wallpaper) ?? WALLPAPER_CATALOG[0]!;
  const assistantName = resolveAssistantDisplayName(aiPrefs);
  const workspaceWindows = windows.filter((w) => w.workspaceId === wsPrefs.activeWorkspace);
  const desktopFolders = vfsNodes.filter(
    (n) => !n.trashed && n.parentId === VFS_DESKTOP_ID,
  );
  const pendingTasks = tasks.filter((t) => !t.completed);

  const desktopContextItems: DropdownMenuItem[] = [
    {
      id: "new-folder",
      label: "New Desktop Folder",
      onSelect: () => createFolder(VFS_DESKTOP_ID, "New Folder"),
    },
    {
      id: "spotlight",
      label: "Universal Spotlight Search",
      shortcut: "⌘K",
      onSelect: () => setSpotlightOpen(true),
    },
    {
      id: "launcher",
      label: "Open Application Launcher",
      onSelect: () => setLauncherOpen(true),
    },
    {
      id: "wallpaper",
      label: "Change Wallpaper...",
      dividerBefore: true,
      onSelect: () => {
        setSelectedSettingsTab("Wallpaper");
        handleOpenApp("settings");
      },
    },
    {
      id: "theme",
      label: `Switch to ${aiPrefs.theme === "dark" ? "Light" : "Dark"} Theme`,
      onSelect: toggleTheme,
    },
    {
      id: "control",
      label: "Open Control Center",
      onSelect: () => setControlCenterOpen(true),
    },
    {
      id: "lock",
      label: "Lock Screen",
      dividerBefore: true,
      onSelect: lockScreen,
    },
  ];

  const reducedMotionSetting = wsPrefs.reducedMotion ? "always" : "user";

  return (
    <MotionConfig reducedMotion={reducedMotionSetting}>
      <div
        style={{ background: wallpaper.previewGradient }}
        className="relative h-dvh w-screen overflow-hidden select-none"
        onContextMenu={(e) => {
          if ((e.target as HTMLElement).closest("[data-window-id], nav, header")) return;
          e.preventDefault();
          setDesktopCtx({ open: true, x: e.clientX, y: e.clientY });
        }}
      >
        {/* Cursor-reactive background energy & grid illumination field */}
        <DesktopCursorField
          enabled={wsPrefs.backgroundEffects}
          reducedMotion={wsPrefs.reducedMotion}
          theme={aiPrefs.theme}
        />

        {/* Subtle spatial grid overlay */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Interface brightness & Focus mode dim veil */}
        <div
          aria-hidden="true"
          style={{
            opacity:
              Math.max(0, (100 - wsPrefs.brightness) / 100) * 0.7 +
              (wsPrefs.focusMode ? 0.16 : 0),
          }}
          className="pointer-events-none absolute inset-0 z-[5] bg-black transition-opacity duration-200"
        />

        {/* Boot Sequence */}
        {wsHydrated && bootVisible && <BootSequence onComplete={completeBoot} />}

        {/* First-time Onboarding */}
        {wsHydrated && !bootVisible && !wsPrefs.onboardingCompleted && <OnboardingFlow />}

        {/* Lock Screen */}
        <AnimatePresence>
          {wsHydrated && !bootVisible && wsPrefs.onboardingCompleted && wsPrefs.locked && (
            <LockScreen />
          )}
        </AnimatePresence>

        {/* Top Menu Bar */}
        <MenuBar onOpenApp={handleOpenApp} />

        {/* Desktop Canvas (Desktop / Tablet view >= 768px) */}
        <main className="relative hidden h-full w-full pt-8 md:block">
          {/* Center ARC Reactor (sits behind windows & widgets, interactive on hover/click) */}
          <DesktopArcReactor
            assistantName={assistantName}
            voiceProfile={aiPrefs.voiceProfile}
            coreState={ttsCoreState}
            audioLevel={ttsAudioLevel}
            reducedMotion={wsPrefs.reducedMotion}
            onActivate={() => handleOpenApp("assistant")}
          />

          {/* Desktop Shortcut Icons (Left Column) */}
          <div className="absolute left-5 top-14 z-10 flex flex-col gap-3">
            {DESKTOP_SHORTCUTS.map((id) => {
              const def = getAppDefinition(id);
              if (!def) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onDoubleClick={() => handleOpenApp(id)}
                  onClick={() => handleOpenApp(id)}
                  className="group flex w-20 flex-col items-center gap-1.5 rounded-xl p-2 text-center transition-colors hover:bg-white/10"
                >
                  <AppIcon appId={id} size="lg" />
                  <span className="line-clamp-2 rounded px-1 text-[11px] font-medium text-[var(--tsos-text-primary)] drop-shadow">
                    {def.shortLabel}
                  </span>
                </button>
              );
            })}

            {desktopFolders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => handleOpenApp("finder")}
                className="flex w-20 flex-col items-center gap-1.5 rounded-xl p-2 text-center hover:bg-white/10"
              >
                <AppIcon appId="finder" size="lg" />
                <span className="truncate text-[11px] font-medium text-[var(--tsos-text-primary)]">
                  {folder.name}
                </span>
              </button>
            ))}
          </div>

          {/* Optional Productivity Widgets (Top-Right) */}
          {wsPrefs.showDesktopWidgets && (
            <aside
              aria-label="Desktop Widgets"
              className="absolute right-6 top-14 z-10 hidden w-72 flex-col gap-3 lg:flex"
            >
              <GlassPanel className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[var(--tsos-arc-primary)]" />
                    <span className="text-xs font-semibold">{assistantName}</span>
                  </div>
                  <StatusBadge tone="neutral" label={aiPrefs.voiceProfile} />
                </div>
                <p className="mt-2 text-xs text-[var(--tsos-text-secondary)]">
                  Workspace {wsPrefs.activeWorkspace} active · Local Demo Mode
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenApp("assistant")}
                  className="mt-3 w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] py-1.5 text-xs font-medium hover:border-[var(--tsos-accent)]"
                >
                  Open Assistant Console
                </button>
              </GlassPanel>

              <GlassPanel className="space-y-2 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Calendar className="h-3.5 w-3.5 text-[var(--tsos-accent)]" />
                    Schedule ({events.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenApp("calendar")}
                    className="text-[11px] text-[var(--tsos-accent)] hover:underline"
                  >
                    Open
                  </button>
                </div>
                {events.slice(0, 2).map((evt) => (
                  <p key={evt.id} className="truncate text-[11px] text-[var(--tsos-text-secondary)]">
                    {evt.startTime} · {evt.title}
                  </p>
                ))}
                <div className="border-t border-[var(--tsos-border)] pt-2">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <CheckSquare className="h-3.5 w-3.5 text-[var(--tsos-gold)]" />
                    Pending Tasks ({pendingTasks.length})
                  </span>
                </div>
              </GlassPanel>
            </aside>
          )}

          {/* Windows Layer */}
          <AnimatePresence>
            {workspaceWindows.map((win) => (
              <WindowFrame
                key={win.id}
                win={win}
                isActive={win.id === activeWindowId}
              >
                <AppRenderer appId={win.appId} />
              </WindowFrame>
            ))}
          </AnimatePresence>

          {/* Floating ARC Core Quick Access */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => handleOpenApp("assistant")}
            aria-label={`Launch ${assistantName} ARC Core`}
            className="fixed bottom-5 right-5 z-[94] flex items-center gap-2 rounded-full border border-[var(--tsos-glass-border)] bg-[var(--tsos-glass-bg-strong)] p-1.5 pr-3 shadow-[var(--tsos-glass-shadow)] backdrop-blur-xl"
          >
            <ArcCore
              profile={aiPrefs.voiceProfile}
              state={ttsCoreState}
              audioLevel={ttsAudioLevel}
              size="sm"
              showLabel={false}
            />
            <span className="text-xs font-semibold">{assistantName}</span>
          </motion.button>
        </main>

        {/* Mobile Touch Workspace (< 768px) */}
        <main className="relative flex h-full flex-col pt-8 md:hidden">
          {mobileActiveApp ? (
            <div className="flex min-h-0 flex-1 flex-col bg-[var(--tsos-surface)]">
              <div className="flex items-center justify-between border-b border-[var(--tsos-border)] px-3 py-2">
                <button
                  type="button"
                  onClick={() => setMobileActiveApp(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tsos-accent)]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Home
                </button>
                <span className="text-xs font-semibold">
                  {getAppDefinition(mobileActiveApp)?.title}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileActiveApp(null)}
                  aria-label="Close mobile application"
                  className="rounded-md p-1 text-[var(--tsos-text-secondary)] hover:bg-red-500/15 hover:text-[var(--tsos-status-error)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-auto">
                <AppRenderer appId={mobileActiveApp} />
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-4 py-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[var(--tsos-text-secondary)]">
                    Welcome, {wsPrefs.userProfile.displayName}
                  </p>
                  <h1 className="text-lg font-semibold">TONY STARK OS</h1>
                </div>
                <button
                  type="button"
                  onClick={() => setSpotlightOpen(true)}
                  aria-label="Open Search"
                  className="rounded-full border border-[var(--tsos-glass-border)] bg-[var(--tsos-glass-bg)] p-2.5"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-3 pb-20">
                {APP_REGISTRY.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleOpenApp(app.id)}
                    className="flex flex-col items-center gap-1.5 rounded-xl p-1.5 text-center"
                  >
                    <AppIcon appId={app.id} size="lg" />
                    <span className="w-full truncate text-[11px] font-medium">
                      {app.shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mobile Bottom Nav */}
          <div className="flex h-14 shrink-0 items-center justify-around border-t border-[var(--tsos-glass-border)] bg-[var(--tsos-glass-menubar)] backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setMobileActiveApp(null)}
              className="flex flex-col items-center gap-0.5 text-[10px]"
            >
              <LayoutGrid className="h-4 w-4" />
              Apps
            </button>
            <button
              type="button"
              onClick={() => handleOpenApp("assistant")}
              className="flex flex-col items-center gap-0.5 text-[10px] text-[var(--tsos-accent)]"
            >
              <Sparkles className="h-4 w-4" />
              {assistantName}
            </button>
            <button
              type="button"
              onClick={() => setSpotlightOpen(true)}
              className="flex flex-col items-center gap-0.5 text-[10px]"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
          </div>
        </main>

        {/* Full-screen Immersive AI Assistant Mode */}
        {assistantImmersive && (
          <div className="fixed inset-0 z-[145] bg-[var(--tsos-bg)]">
            <AssistantApp
              immersive
              onToggleImmersive={() => setAssistantImmersive(false)}
            />
          </div>
        )}

        {/* Dock & Overlays */}
        <Dock onOpenApp={handleOpenApp} />
        <LaunchpadOverlay onOpenApp={handleOpenApp} />
        <SpotlightOverlay onOpenApp={handleOpenApp} />
        <ControlCenter onOpenApp={handleOpenApp} />
        <NotificationCenter />
        <ToastContainer />

        <ContextMenu
          open={desktopCtx.open}
          x={desktopCtx.x}
          y={desktopCtx.y}
          items={desktopContextItems}
          onClose={() => setDesktopCtx({ open: false, x: 0, y: 0 })}
        />
      </div>
    </MotionConfig>
  );
}
