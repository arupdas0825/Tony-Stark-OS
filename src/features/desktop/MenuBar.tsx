"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Battery,
  Bell,
  Search,
  Sliders,
  Sparkles,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from "lucide-react";
import { DropdownMenu, type DropdownMenuItem } from "@/components/ui";
import { getAppDefinition } from "@/features/desktop/app-registry";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import { useWindowStore } from "@/features/windows/window-store";
import { resolveAssistantDisplayName } from "@/lib/contracts/assistant";
import type { AppId } from "@/lib/contracts/desktop";

type MenuKey = "tsos" | "file" | "edit" | "view" | "window" | "help" | "profile" | null;

interface BatteryStatus {
  supported: boolean;
  level: number | null;
  charging: boolean;
}

export interface MenuBarProps {
  onOpenApp: (appId: AppId) => void;
}

const emptySubscribe = () => () => {};

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function MenuBar({ onOpenApp }: MenuBarProps) {
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [now, setNow] = useState(() => new Date());
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const [battery, setBattery] = useState<BatteryStatus>({
    supported: false,
    level: null,
    charging: false,
  });

  const barRef = useRef<HTMLDivElement>(null);

  const assistantPrefs = useFoundationPreferencesStore((s) => s.preferences);
  const toggleTheme = useFoundationPreferencesStore((s) => s.toggleTheme);

  const wsPrefs = useWorkspaceStore((s) => s.prefs);
  const setSoundEnabled = useWorkspaceStore((s) => s.setSoundEnabled);
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);
  const setSpotlightOpen = useWorkspaceStore((s) => s.setSpotlightOpen);
  const setLauncherOpen = useWorkspaceStore((s) => s.setLauncherOpen);
  const setControlCenterOpen = useWorkspaceStore((s) => s.setControlCenterOpen);
  const setNotificationCenterOpen = useWorkspaceStore((s) => s.setNotificationCenterOpen);
  const setShowDesktopWidgets = useWorkspaceStore((s) => s.setShowDesktopWidgets);
  const lockScreen = useWorkspaceStore((s) => s.lockScreen);
  const replayBoot = useWorkspaceStore((s) => s.replayBoot);
  const restartOnboarding = useWorkspaceStore((s) => s.restartOnboarding);
  const setSelectedSettingsTab = useWorkspaceStore((s) => s.setSelectedSettingsTab);

  const windows = useWindowStore((s) => s.windows);
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeActiveWindow = useWindowStore((s) => s.closeActiveWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
  const toggleMaximizeWindow = useWindowStore((s) => s.toggleMaximizeWindow);
  const snapWindow = useWindowStore((s) => s.snapWindow);
  const minimizeAll = useWindowStore((s) => s.minimizeAll);

  const notifications = useWorkspaceDataStore((s) => s.notifications);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);

    // Battery Status API when supported by browser (never fabricated)
    const navWithBattery = navigator as Navigator & {
      getBattery?: () => Promise<{
        level: number;
        charging: boolean;
        addEventListener: (name: string, fn: () => void) => void;
        removeEventListener: (name: string, fn: () => void) => void;
      }>;
    };
    if (typeof navWithBattery.getBattery === "function") {
      navWithBattery
        .getBattery()
        .then((mgr) => {
          const update = () =>
            setBattery({
              supported: true,
              level: Math.round(mgr.level * 100),
              charging: mgr.charging,
            });
          update();
          mgr.addEventListener("levelchange", update);
          mgr.addEventListener("chargingchange", update);
        })
        .catch(() => {
          setBattery({ supported: false, level: null, charging: false });
        });
    }

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("pointerdown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const activeWindow = windows.find((w) => w.id === activeWindowId) ?? null;
  const activeAppTitle = activeWindow
    ? (getAppDefinition(activeWindow.appId)?.title ?? activeWindow.title)
    : "Desktop";

  const assistantName = resolveAssistantDisplayName(assistantPrefs);

  const menus: Record<Exclude<MenuKey, null>, DropdownMenuItem[]> = {
    tsos: [
      {
        id: "about",
        label: "About TONY STARK OS",
        onSelect: () => {
          setSelectedSettingsTab("About TSOS");
          onOpenApp("settings");
        },
      },
      {
        id: "settings",
        label: "System Settings...",
        shortcut: "⌘,",
        onSelect: () => onOpenApp("settings"),
      },
      {
        id: "catalog",
        label: "Application Launcher",
        shortcut: "Alt+L",
        dividerBefore: true,
        onSelect: () => setLauncherOpen(true),
      },
      {
        id: "lock",
        label: "Lock Screen (Local Prototype)",
        dividerBefore: true,
        onSelect: lockScreen,
      },
      {
        id: "boot",
        label: "Replay Startup Sequence",
        onSelect: replayBoot,
      },
      {
        id: "onboarding",
        label: "Run Onboarding Setup",
        onSelect: restartOnboarding,
      },
    ],
    file: [
      {
        id: "new-finder",
        label: "New Finder Window",
        onSelect: () => onOpenApp("finder"),
      },
      {
        id: "new-note",
        label: "Open Smart Notes",
        onSelect: () => onOpenApp("notes"),
      },
      {
        id: "new-studio",
        label: "Open STARK Studio",
        onSelect: () => onOpenApp("studio"),
      },
      {
        id: "close-win",
        label: "Close Active Window",
        shortcut: "Alt+W",
        disabled: !activeWindow,
        dividerBefore: true,
        onSelect: closeActiveWindow,
      },
    ],
    edit: [
      {
        id: "spotlight",
        label: "Universal Spotlight Search",
        shortcut: "⌘K",
        onSelect: () => setSpotlightOpen(true),
      },
      {
        id: "clipboard",
        label: "Clipboard Manager",
        onSelect: () => onOpenApp("clipboard"),
      },
      {
        id: "ai-prefs",
        label: "Assistant & Voice Settings",
        dividerBefore: true,
        onSelect: () => {
          setSelectedSettingsTab("Voice Profiles");
          onOpenApp("settings");
        },
      },
    ],
    view: [
      {
        id: "theme",
        label: `Switch to ${assistantPrefs.theme === "dark" ? "Light" : "Dark"} Theme`,
        onSelect: toggleTheme,
      },
      {
        id: "widgets",
        label: `${wsPrefs.showDesktopWidgets ? "Hide" : "Show"} Desktop Widgets`,
        onSelect: () => setShowDesktopWidgets(!wsPrefs.showDesktopWidgets),
      },
      {
        id: "launchpad",
        label: "Open App Launcher",
        dividerBefore: true,
        onSelect: () => setLauncherOpen(true),
      },
      {
        id: "control",
        label: "Open Control Center",
        onSelect: () => setControlCenterOpen(true),
      },
    ],
    window: [
      {
        id: "min",
        label: "Minimize Window",
        shortcut: "Alt+M",
        disabled: !activeWindow,
        onSelect: () => activeWindow && minimizeWindow(activeWindow.id),
      },
      {
        id: "max",
        label: "Maximize / Restore",
        disabled: !activeWindow,
        onSelect: () => activeWindow && toggleMaximizeWindow(activeWindow.id),
      },
      {
        id: "snap-left",
        label: "Tile Window Left",
        disabled: !activeWindow,
        dividerBefore: true,
        onSelect: () => activeWindow && snapWindow(activeWindow.id, "left"),
      },
      {
        id: "snap-right",
        label: "Tile Window Right",
        disabled: !activeWindow,
        onSelect: () => activeWindow && snapWindow(activeWindow.id, "right"),
      },
      {
        id: "ws-1",
        label: `Workspace 1 ${wsPrefs.activeWorkspace === 1 ? "●" : ""}`,
        dividerBefore: true,
        onSelect: () => setActiveWorkspace(1),
      },
      {
        id: "ws-2",
        label: `Workspace 2 ${wsPrefs.activeWorkspace === 2 ? "●" : ""}`,
        onSelect: () => setActiveWorkspace(2),
      },
      {
        id: "ws-3",
        label: `Workspace 3 ${wsPrefs.activeWorkspace === 3 ? "●" : ""}`,
        onSelect: () => setActiveWorkspace(3),
      },
      {
        id: "min-all",
        label: "Minimize All Windows",
        dividerBefore: true,
        onSelect: () => minimizeAll(wsPrefs.activeWorkspace),
      },
    ],
    help: [
      {
        id: "shortcuts",
        label: "Keyboard Shortcuts",
        onSelect: () => {
          setSelectedSettingsTab("Keyboard Shortcuts");
          onOpenApp("settings");
        },
      },
      {
        id: "shield",
        label: "Privacy & Security (STARK Shield)",
        onSelect: () => onOpenApp("shield"),
      },
      {
        id: "connect",
        label: "Integration Status (STARK Connect)",
        onSelect: () => onOpenApp("connect"),
      },
    ],
    profile: [
      {
        id: "profile-settings",
        label: "User Profile Settings",
        onSelect: () => {
          setSelectedSettingsTab("User Profile");
          onOpenApp("settings");
        },
      },
      {
        id: "profile-lock",
        label: "Lock Screen",
        dividerBefore: true,
        onSelect: lockScreen,
      },
    ],
  };

  const formattedTime = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const formattedDate = now.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <header
      ref={barRef}
      className="fixed inset-x-0 top-0 z-[100] flex h-8 items-center justify-between border-b border-[var(--tsos-glass-border)] bg-[var(--tsos-glass-menubar)] px-3 text-xs backdrop-blur-xl select-none"
    >
      {/* Left menu items */}
      <nav aria-label="Application Menu" className="flex items-center gap-1">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "tsos" ? null : "tsos")}
            aria-expanded={openMenu === "tsos"}
            aria-label="TSOS System Menu"
            className="flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] font-bold tracking-wider text-[var(--tsos-accent)] hover:bg-[var(--tsos-glass-highlight)]"
          >
            TSOS
          </button>
          <DropdownMenu
            open={openMenu === "tsos"}
            items={menus.tsos}
            onClose={() => setOpenMenu(null)}
          />
        </div>

        <span className="max-w-[140px] truncate px-2 font-semibold text-[var(--tsos-text-primary)]">
          {activeAppTitle}
        </span>

        {(["file", "edit", "view", "window", "help"] as const).map((key) => (
          <div key={key} className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === key ? null : key)}
              aria-expanded={openMenu === key}
              className={`rounded-md px-2 py-1 capitalize transition-colors ${
                openMenu === key
                  ? "bg-[var(--tsos-glass-highlight)] text-[var(--tsos-text-primary)]"
                  : "text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)]"
              }`}
            >
              {key}
            </button>
            <DropdownMenu
              open={openMenu === key}
              items={menus[key]}
              onClose={() => setOpenMenu(null)}
            />
          </div>
        ))}
      </nav>

      {/* Right system tray */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        <div className="hidden items-center gap-1 rounded-full border border-[var(--tsos-border)] bg-[var(--tsos-surface)]/50 px-1.5 py-0.5 lg:flex">
          {[1, 2, 3].map((ws) => (
            <button
              key={ws}
              type="button"
              onClick={() => setActiveWorkspace(ws)}
              aria-label={`Switch to workspace ${ws}`}
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
                wsPrefs.activeWorkspace === ws
                  ? "bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]"
                  : "text-[var(--tsos-text-secondary)] hover:text-[var(--tsos-text-primary)]"
              }`}
            >
              W{ws}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onOpenApp("assistant")}
          aria-label={`Open ${assistantName} assistant`}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[var(--tsos-text-primary)] hover:bg-[var(--tsos-glass-highlight)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--tsos-arc-primary)]" />
          <span className="hidden text-[11px] font-medium sm:inline">{assistantName}</span>
        </button>

        <span
          title={online ? "Browser online (Cloud providers local/unconfigured)" : "Browser offline"}
          className="hidden items-center gap-1 px-1.5 text-[var(--tsos-text-secondary)] sm:inline-flex"
        >
          {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5 text-[var(--tsos-status-warn)]" />}
        </span>

        <button
          type="button"
          onClick={() => setSoundEnabled(!wsPrefs.soundEnabled)}
          aria-label={wsPrefs.soundEnabled ? "Mute interface audio preference" : "Unmute interface audio preference"}
          className="hidden rounded-md p-1 text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)] sm:inline-flex"
        >
          {wsPrefs.soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </button>

        {battery.supported && battery.level !== null && (
          <span
            title={`Battery ${battery.level}%${battery.charging ? " (Charging)" : ""}`}
            className="hidden items-center gap-1 px-1 text-[11px] text-[var(--tsos-text-secondary)] md:inline-flex"
          >
            <Battery className="h-3.5 w-3.5" />
            <span>{battery.level}%</span>
          </span>
        )}

        <button
          type="button"
          onClick={() => setSpotlightOpen(true)}
          aria-label="Open Spotlight search"
          className="rounded-md p-1 text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)]"
        >
          <Search className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setControlCenterOpen(true)}
          aria-label="Open Control Center"
          className="rounded-md p-1 text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)]"
        >
          <Sliders className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setNotificationCenterOpen(true)}
          aria-label="Open Notification Center"
          className="relative rounded-md p-1 text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)]"
        >
          <Bell className="h-3.5 w-3.5" />
          {unreadCount > 0 && !wsPrefs.doNotDisturb && (
            <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-[var(--tsos-accent)]" />
          )}
        </button>

        <span className="hidden px-1.5 text-[11px] font-medium tabular-nums text-[var(--tsos-text-primary)] sm:inline">
          {isClient ? `${formattedDate} ${formattedTime}` : ""}
        </span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "profile" ? null : "profile")}
            aria-label="User profile menu"
            className="flex items-center gap-1.5 rounded-full px-1.5 py-0.5 hover:bg-[var(--tsos-glass-highlight)]"
          >
            <span
              style={{ backgroundColor: wsPrefs.userProfile.avatarColor }}
              className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-[#080B12]"
            >
              {wsPrefs.userProfile.displayName.slice(0, 1).toUpperCase()}
            </span>
          </button>
          <DropdownMenu
            open={openMenu === "profile"}
            items={menus.profile}
            align="right"
            header={
              <div>
                <p className="text-xs font-semibold">{wsPrefs.userProfile.displayName}</p>
                <p className="text-[10px] text-[var(--tsos-text-secondary)]">
                  {wsPrefs.userProfile.roleLabel} · Local Profile
                </p>
              </div>
            }
            onClose={() => setOpenMenu(null)}
          />
        </div>
      </div>
    </header>
  );
}
