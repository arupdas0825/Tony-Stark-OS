"use client";

import { useState } from "react";
import { LayoutGrid } from "lucide-react";
import { AppIcon, ContextMenu, Tooltip, type DropdownMenuItem } from "@/components/ui";
import { getAppDefinition } from "@/features/desktop/app-registry";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import { useWindowStore } from "@/features/windows/window-store";
import type { AppId } from "@/lib/contracts/desktop";

export interface DockProps {
  onOpenApp: (appId: AppId) => void;
}

export function Dock({ onOpenApp }: DockProps) {
  const prefs = useWorkspaceStore((s) => s.prefs);
  const togglePinApp = useWorkspaceStore((s) => s.togglePinApp);
  const setDockPosition = useWorkspaceStore((s) => s.setDockPosition);
  const setDockAutoHide = useWorkspaceStore((s) => s.setDockAutoHide);
  const setLauncherOpen = useWorkspaceStore((s) => s.setLauncherOpen);

  const windows = useWindowStore((s) => s.windows);
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [contextState, setContextState] = useState<{
    open: boolean;
    x: number;
    y: number;
    appId: AppId | null;
  }>({ open: false, x: 0, y: 0, appId: null });

  const runningIds = Array.from(
    new Set(
      windows
        .filter((w) => w.workspaceId === prefs.activeWorkspace)
        .map((w) => w.appId),
    ),
  );

  const dockAppIds: AppId[] = Array.from(
    new Set([
      ...(prefs.pinnedApps.filter((id) => Boolean(getAppDefinition(id as AppId))) as AppId[]),
      ...runningIds,
    ]),
  );

  const activeWin = windows.find((w) => w.id === activeWindowId);
  const isVertical = prefs.dockPosition === "left" || prefs.dockPosition === "right";

  const positionWrapperClass =
    prefs.dockPosition === "left"
      ? "left-3 top-1/2 -translate-y-1/2 flex-col"
      : prefs.dockPosition === "right"
        ? "right-3 top-1/2 -translate-y-1/2 flex-col"
        : "bottom-3 left-1/2 -translate-x-1/2 flex-row";

  const contextItems: DropdownMenuItem[] = contextState.appId
    ? (() => {
        const appId = contextState.appId;
        const isPinned = prefs.pinnedApps.includes(appId);
        const appWin = windows.find(
          (w) => w.appId === appId && w.workspaceId === prefs.activeWorkspace,
        );
        return [
          {
            id: "open",
            label: appWin ? "Focus Window" : "Open Application",
            onSelect: () => onOpenApp(appId),
          },
          {
            id: "pin",
            label: isPinned ? "Unpin from Dock" : "Pin to Dock",
            onSelect: () => togglePinApp(appId),
          },
          ...(appWin
            ? [
                {
                  id: "min",
                  label: "Minimize",
                  onSelect: () => minimizeWindow(appWin.id),
                },
                {
                  id: "close",
                  label: "Close Window",
                  danger: true,
                  onSelect: () => closeWindow(appWin.id),
                },
              ]
            : []),
          {
            id: "pos-bottom",
            label: "Dock Position: Bottom",
            dividerBefore: true,
            onSelect: () => setDockPosition("bottom"),
          },
          {
            id: "pos-left",
            label: "Dock Position: Left",
            onSelect: () => setDockPosition("left"),
          },
          {
            id: "pos-right",
            label: "Dock Position: Right",
            onSelect: () => setDockPosition("right"),
          },
          {
            id: "autohide",
            label: prefs.dockAutoHide ? "Disable Auto-Hide" : "Enable Auto-Hide",
            dividerBefore: true,
            onSelect: () => setDockAutoHide(!prefs.dockAutoHide),
          },
        ];
      })()
    : [];

  return (
    <>
      <nav
        aria-label="Application Dock"
        data-overflow={dockAppIds.length > 12}
        className={[
          "fixed z-[95] hidden md:flex items-center gap-1.5 rounded-[20px]",
          "border border-[var(--tsos-glass-border)] bg-[var(--tsos-glass-dock)]",
          "p-2 shadow-[var(--tsos-glass-shadow)] backdrop-blur-[var(--tsos-glass-blur)]",
          "transition-opacity duration-200",
          prefs.dockAutoHide ? "opacity-25 hover:opacity-100 focus-within:opacity-100" : "opacity-100",
          positionWrapperClass,
        ].join(" ")}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <Tooltip
          label="Application Launcher"
          position={
            prefs.dockPosition === "left"
              ? "right"
              : prefs.dockPosition === "right"
                ? "left"
                : "top"
          }
        >
          <button
            type="button"
            onClick={() => setLauncherOpen(true)}
            aria-label="Open Application Launcher"
            className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--tsos-glass-border)] bg-[var(--tsos-surface-elevated)] text-[var(--tsos-text-primary)] transition-transform duration-150 hover:scale-110"
          >
            <LayoutGrid className="h-5 w-5" />
          </button>
        </Tooltip>

        <div
          aria-hidden="true"
          className={
            isVertical
              ? "my-1 h-px w-7 bg-[var(--tsos-border)]"
              : "mx-1 h-7 w-px bg-[var(--tsos-border)]"
          }
        />

        {dockAppIds.map((appId, idx) => {
          const def = getAppDefinition(appId);
          if (!def) return null;

          const isRunning = runningIds.includes(appId);
          const isActive = activeWin?.appId === appId;
          const dist = hoveredIndex === null ? 99 : Math.abs(hoveredIndex - idx);
          const scale =
            !prefs.dockMagnification || prefs.reducedMotion
              ? 1
              : dist === 0
                ? 1.24
                : dist === 1
                  ? 1.12
                  : 1;

          return (
            <Tooltip
              key={appId}
              label={def.title}
              position={
                prefs.dockPosition === "left"
                  ? "right"
                  : prefs.dockPosition === "right"
                    ? "left"
                    : "top"
              }
            >
              <button
                type="button"
                onClick={() => onOpenApp(appId)}
                onMouseEnter={() => setHoveredIndex(idx)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextState({ open: true, x: e.clientX, y: e.clientY, appId });
                }}
                title={def.title}
                aria-label={`Open ${def.title}`}
                style={{ transform: `scale(${scale})` }}
                className={[
                  "relative flex flex-col items-center justify-center rounded-[13px] p-0.5 transition-transform duration-150",
                  isActive ? "ring-1 ring-[var(--tsos-accent)]/70" : "",
                ].join(" ")}
              >
                <AppIcon appId={appId} size="md" />
                {isRunning && (
                  <span
                    aria-hidden="true"
                    className={[
                      "absolute rounded-full",
                      isActive
                        ? "h-1.5 w-1.5 bg-[var(--tsos-accent)]"
                        : "h-1 w-1 bg-[var(--tsos-text-secondary)]",
                      prefs.dockPosition === "left"
                        ? "-left-1.5 top-1/2 -translate-y-1/2"
                        : prefs.dockPosition === "right"
                          ? "-right-1.5 top-1/2 -translate-y-1/2"
                          : "-bottom-1.5 left-1/2 -translate-x-1/2",
                    ].join(" ")}
                  />
                )}
              </button>
            </Tooltip>
          );
        })}
      </nav>

      <ContextMenu
        open={contextState.open}
        x={contextState.x}
        y={contextState.y}
        items={contextItems}
        onClose={() => setContextState({ open: false, x: 0, y: 0, appId: null })}
      />
    </>
  );
}
