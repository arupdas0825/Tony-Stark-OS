"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Calendar, ArrowUpRight, LayoutGrid, Search, Sparkles, X } from "lucide-react";
import {
  AppIcon,
  ContextMenu,
  GlassPanel,
  ToastContainer,
  type DropdownMenuItem,
} from "@/components/ui";
import { AppRenderer } from "@/features/apps/AppRenderer";
import { ArcCore } from "@/features/assistant/ArcCore";
import dynamic from "next/dynamic";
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

const AssistantApp = dynamic(() => import("@/features/assistant/AssistantApp").then((m) => m.AssistantApp));
const desktopQuery = "(min-width: 768px)";
function subscribeViewport(notify: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

export function DesktopWorkspace() {
  const systemReducedMotion = useReducedMotion();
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
  const toggleTask = useWorkspaceDataStore((s) => s.toggleTask);
  const tasks = useWorkspaceDataStore((s) => s.tasks);
  const events = useWorkspaceDataStore((s) => s.events);
  const vfsNodes = useWorkspaceDataStore((s) => s.vfsNodes);

  const windows = useWindowStore((s) => s.windows);
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const hydrateWindows = useWindowStore((s) => s.hydrate);
  const openAppWindow = useWindowStore((s) => s.openApp);
  const closeActiveWindow = useWindowStore((s) => s.closeActiveWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);

  const desktop = useSyncExternalStore(subscribeViewport, () => window.matchMedia(desktopQuery).matches, () => true);
  const mobileActiveApp = windows.find((w) => w.id === activeWindowId && w.workspaceId === wsPrefs.activeWorkspace)?.appId;
  const mobileHome = () => useWindowStore.getState().minimizeAll(wsPrefs.activeWorkspace);
  const [desktopCtx, setDesktopCtx] = useState<{ open: boolean; x: number; y: number }>({
    open: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    hydrateWs();
    hydrateWindows();
    useWindowStore.getState().activateWorkspace(useWorkspaceStore.getState().prefs.activeWorkspace);
    void hydrateData();
  }, [hydrateWs, hydrateWindows, hydrateData]);

  const handleOpenApp = useCallback(
    (appId: AppId) => {
      recordAppLaunch(appId);
      openAppWindow(appId, wsPrefs.activeWorkspace);

    },
    [openAppWindow, recordAppLaunch, wsPrefs.activeWorkspace],
  );

  useEffect(() => {
    if (!desktop) return;
    let timer = 0;
    const fit = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (window.matchMedia(desktopQuery).matches) useWindowStore.getState().fitViewport();
      }, 100);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => { clearTimeout(timer); window.removeEventListener("resize", fit); };
  }, [desktop]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || bootVisible || !wsPrefs.onboardingCompleted || wsPrefs.locked || document.querySelector("dialog[open]")) return;
      const mod = e.metaKey || e.ctrlKey;
      if (e.altKey && e.code === "Backquote") {
        const store = useWindowStore.getState();
        const visible = store.windows.filter((win) => win.workspaceId === wsPrefs.activeWorkspace && win.mode !== "minimized");
        const index = visible.findIndex((win) => win.id === store.activeWindowId);
        const next = visible[(index + (e.shiftKey ? -1 : 1) + visible.length) % visible.length];
        if (next) { e.preventDefault(); store.focusWindow(next.id); }
        return;
      }
      if (mod && e.key === ",") {
        e.preventDefault();
        handleOpenApp("settings");
        return;
      }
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
    wsPrefs.activeWorkspace, bootVisible, wsPrefs.onboardingCompleted, wsPrefs.locked,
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
        data-dock={wsPrefs.dockPosition}
        data-reduced-motion={wsPrefs.reducedMotion}
        className="tsos-desktop relative h-dvh w-screen overflow-hidden select-none"
        onContextMenu={(e) => {
          if ((e.target as HTMLElement).closest("[data-window-id], nav, header")) return;
          e.preventDefault();
          setDesktopCtx({ open: true, x: e.clientX, y: e.clientY });
        }}
      >
        {/* Cursor-reactive background energy & grid illumination field */}
        <DesktopCursorField
          enabled={wsPrefs.backgroundEffects}
          reducedMotion={wsPrefs.reducedMotion || Boolean(systemReducedMotion)}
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

        <div inert={!wsHydrated || bootVisible || !wsPrefs.onboardingCompleted || wsPrefs.locked} className="h-full">
        {/* Top Menu Bar */}
        <MenuBar onOpenApp={handleOpenApp} />

        {/* Desktop Canvas (Desktop / Tablet view >= 768px) */}
        {desktop && <main className="relative hidden h-full w-full pt-8 md:block">
          {/* Center ARC Reactor (sits behind windows & widgets, interactive on hover/click) */}
          <DesktopArcReactor
            assistantName={assistantName}
            voiceProfile={aiPrefs.voiceProfile}
            coreState={ttsCoreState}
            audioLevel={ttsAudioLevel}
            reducedMotion={wsPrefs.reducedMotion || Boolean(systemReducedMotion)}
            onActivate={() => handleOpenApp("assistant")}
          />

          <header className="workspace-heading">
            <h1>Workspace {wsPrefs.activeWorkspace}</h1>
            <button type="button" onClick={() => setSpotlightOpen(true)}>
              <Search size={15} aria-hidden="true" /> Search workspace <kbd>Ctrl / ⌘ K</kbd>
            </button>
          </header>

          {/* Desktop Shortcut Icons (Left Column) */}
          <div className="desktop-shortcuts absolute left-5 top-36 z-10 flex flex-col gap-1 overflow-y-auto">
            {DESKTOP_SHORTCUTS.map((id) => {
              const def = getAppDefinition(id);
              if (!def) return null;
              return (
                <button
                  key={id}
                  type="button"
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
                onClick={() => { useWorkspaceStore.getState().revealFile(folder.id); handleOpenApp("finder"); }}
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
              className="absolute right-6 top-14 z-10 hidden w-64 flex-col gap-3 lg:flex"
            >
              <GlassPanel className="agenda-panel">
                <div className="agenda-header">
                  <Calendar size={17} aria-hidden="true" />
                  <h2>Agenda</h2>
                  <button aria-label="Open Calendar and Tasks" onClick={() => handleOpenApp("calendar")}><ArrowUpRight size={16} /></button>
                </div>
                {events.length === 0 && <p className="agenda-empty">No events scheduled.</p>}
                {[...events].sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime)).slice(0, 2).map((evt) => (
                  <button className="agenda-event" key={evt.id} onClick={() => handleOpenApp("calendar")}>
                    <time dateTime={`${evt.date}T${evt.startTime}`}>{evt.startTime}</time>
                    <span>{evt.title}<small>{evt.date} · {evt.category}</small></span>
                  </button>
                ))}
                <div className="agenda-tasks">
                  <h3>Tasks <span>{pendingTasks.length}</span></h3>
                  {pendingTasks.length === 0 && <p className="agenda-empty">All caught up.</p>}
                  {pendingTasks.slice(0, 3).map((task) => (
                    <label key={task.id}>
                      <input type="checkbox" checked={false} onChange={() => toggleTask(task.id)} />
                      <span>{task.title}</span>
                    </label>
                  ))}
                </div>
              </GlassPanel>
            </aside>
          )}

          {/* Windows Layer */}
          <div className="pointer-events-none fixed inset-0 z-20 [&_section]:pointer-events-auto"><AnimatePresence>
            {windows.map((win) => (
              <WindowFrame
                key={win.id}
                win={win}
                inWorkspace={win.workspaceId === wsPrefs.activeWorkspace}
                isActive={win.id === activeWindowId}
              >
                <AppRenderer appId={win.appId} />
              </WindowFrame>
            ))}
          </AnimatePresence></div>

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
        </main>}

        {/* Mobile Touch Workspace (< 768px) */}
        {!desktop && <main className="relative flex h-full flex-col pt-8 md:hidden">
          {mobileActiveApp ? (
            <div className="flex min-h-0 flex-1 flex-col bg-[var(--tsos-surface)]">
              <div className="flex items-center justify-between border-b border-[var(--tsos-border)] px-3 py-2">
                <button
                  type="button"
                  onClick={mobileHome}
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
                  onClick={closeActiveWindow}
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
              onClick={mobileHome}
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
        </main>}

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
      </div>
    </MotionConfig>
  );
}
