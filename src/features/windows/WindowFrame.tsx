"use client";

import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Maximize2, Minimize2, Minus, Plus, X } from "lucide-react";
import { AppIcon } from "@/components/ui";
import { useWindowStore } from "@/features/windows/window-store";
import type { WindowState } from "@/lib/contracts/desktop";

export interface WindowFrameProps {
  win: WindowState;
  isActive: boolean;
  inWorkspace: boolean;
  children: ReactNode;
}

type ResizeDirection = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

export function WindowFrame({ win, isActive, inWorkspace, children }: WindowFrameProps) {
  const focusWindow = useWindowStore((s) => s.focusWindow);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
  const toggleMaximizeWindow = useWindowStore((s) => s.toggleMaximizeWindow);
  const toggleFullscreenWindow = useWindowStore((s) => s.toggleFullscreenWindow);
  const moveWindow = useWindowStore((s) => s.moveWindow);
  const resizeWindow = useWindowStore((s) => s.resizeWindow);
  const snapWindow = useWindowStore((s) => s.snapWindow);

  const [snapPreview, setSnapPreview] = useState<"left" | "right" | "top" | null>(null);

  const hidden = !inWorkspace || win.mode === "minimized";

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    focusWindow(win.id);
    if (win.mode === "fullscreen") return;

    const startX = e.clientX;
    const startY = e.clientY;
    const initialX = win.bounds.x;
    const initialY = win.bounds.y;
    let currentSnap: "left" | "right" | "top" | null = null;

    const handle = e.currentTarget;
    const pointerId = e.pointerId;
    handle.setPointerCapture(pointerId);
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      moveWindow(win.id, initialX + dx, initialY + dy, false);

      if (ev.clientX <= 16) {
        currentSnap = "left";
      } else if (ev.clientX >= window.innerWidth - 16) {
        currentSnap = "right";
      } else if (ev.clientY <= 40) {
        currentSnap = "top";
      } else {
        currentSnap = null;
      }
      setSnapPreview(currentSnap);
    };

    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      useWindowStore.getState().saveGeometry();
      handle.removeEventListener("lostpointercapture", onUp);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      if (currentSnap && event.type === "pointerup") {
        snapWindow(win.id, currentSnap);
      }
      setSnapPreview(null);
    };

    handle.addEventListener("lostpointercapture", onUp);
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
  };

  const handleResizePointerDown = (
    dir: ResizeDirection,
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (!e.isPrimary || e.button !== 0) return;
    e.stopPropagation();
    focusWindow(win.id);
    const startX = e.clientX;
    const startY = e.clientY;
    const initial = { ...win.bounds };

    const handle = e.currentTarget;
    const pointerId = e.pointerId;
    handle.setPointerCapture(pointerId);
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      let nextX = initial.x;
      let nextY = initial.y;
      let nextW = initial.width;
      let nextH = initial.height;

      if (dir.includes("e")) nextW = initial.width + dx;
      if (dir.includes("s")) nextH = initial.height + dy;
      if (dir.includes("w")) {
        nextW = initial.width - dx;
        nextX = initial.x + dx;
      }
      if (dir.includes("n")) {
        nextH = initial.height - dy;
        nextY = initial.y + dy;
      }

      resizeWindow(win.id, {
        x: nextX,
        y: nextY,
        width: nextW,
        height: nextH,
      }, false);
    };

    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      useWindowStore.getState().saveGeometry();
      handle.removeEventListener("lostpointercapture", onUp);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
    };

    handle.addEventListener("lostpointercapture", onUp);
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
  };

  const roundedClass =
    win.mode === "fullscreen" ? "rounded-none" : "rounded-[var(--tsos-radius-md)]";

  return (
    <>
      {snapPreview && (
        <div
          aria-hidden="true"
          className={[
            "pointer-events-none fixed z-[90] rounded-2xl border-2 border-[var(--tsos-accent)]/60 bg-[var(--tsos-accent)]/12 backdrop-blur-sm",
            snapPreview === "left"
              ? "bottom-20 left-2 top-10 w-[calc(50%-12px)]"
              : snapPreview === "right"
                ? "bottom-20 right-2 top-10 w-[calc(50%-12px)]"
                : "bottom-20 left-2 right-2 top-10",
          ].join(" ")}
        />
      )}

      <motion.section
        layout
        layoutDependency={win.mode}
        role="region"
        aria-label={win.title}
        data-active={isActive}
        data-mode={win.mode}
        data-window-id={win.id}
        data-app-id={win.appId}
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        inert={hidden}
        aria-hidden={hidden || undefined}
        animate={hidden ? { opacity: 0, scale: 0.96, y: 12, transitionEnd: { visibility: "hidden" } } :
          { visibility: "visible", opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: "spring", stiffness: 470, damping: 38, mass: 0.7 }}
        onPointerDown={() => focusWindow(win.id)}
        style={{
          pointerEvents: hidden ? "none" : "auto",
          left: win.bounds.x,
          top: win.bounds.y,
          width: win.bounds.width,
          height: win.bounds.height,
          zIndex: win.zIndex,
          boxShadow: isActive ? "var(--tsos-window-shadow)" : "var(--tsos-window-shadow-inactive)",
        }}
        className={[
          "fixed flex flex-col overflow-hidden border border-[var(--tsos-glass-border)]",
          "bg-[var(--tsos-glass-bg-strong)] backdrop-blur-[var(--tsos-glass-blur)]",
          roundedClass,
        ].join(" ")}
      >
        {/* Window Titlebar */}
        <div
          onPointerDown={handleTitlePointerDown}
          onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest("button")) toggleMaximizeWindow(win.id); }}
          className="relative z-20 flex h-10 shrink-0 cursor-grab items-center justify-between border-b border-[var(--tsos-border)] bg-[var(--tsos-surface)]/85 px-3.5 select-none active:cursor-grabbing"
        >
          <div className="group/lights relative z-20 flex items-center gap-2">
            <button
              type="button"
              title="Close window"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => closeWindow(win.id)}
              aria-label={`Close ${win.title}`}
              className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FF5F57] text-[#4C0002] ring-1 ring-black/15 transition-transform hover:scale-110"
            >
              <X className="h-2.5 w-2.5 opacity-70 transition-opacity group-hover/lights:opacity-100" />
            </button>
            <button
              type="button"
              title="Minimize window"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => minimizeWindow(win.id)}
              aria-label={`Minimize ${win.title}`}
              className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FEBC2E] text-[#5C3D00] ring-1 ring-black/15 transition-transform hover:scale-110"
            >
              <Minus className="h-2.5 w-2.5 opacity-70 transition-opacity group-hover/lights:opacity-100" />
            </button>
            <button
              type="button"
              title={win.mode === "maximized" ? "Restore window" : "Maximize window"}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => toggleMaximizeWindow(win.id)}
              aria-label={`${win.mode === "maximized" ? "Restore" : "Maximize"} ${win.title}`}
              className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#28C840] text-[#003D0C] ring-1 ring-black/15 transition-transform hover:scale-110"
            >
              <Plus className="h-2.5 w-2.5 opacity-70 transition-opacity group-hover/lights:opacity-100" />
            </button>
          </div>

          <div className="flex min-w-0 items-center gap-2 px-2">
            <AppIcon appId={win.appId} size="sm" />
            <span className="truncate text-xs font-semibold text-[var(--tsos-text-primary)]">
              {win.title}
            </span>
          </div>

          <div className="relative z-20 flex items-center gap-1">
            <button
              type="button"
              title={win.mode === "fullscreen" ? "Exit fullscreen" : "Enter fullscreen"}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => toggleFullscreenWindow(win.id)}
              aria-label={`${win.mode === "fullscreen" ? "Exit fullscreen" : "Enter fullscreen"} ${win.title}`}
              className="rounded-md p-1 text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)]"
            >
              {win.mode === "fullscreen" ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              title="Close window"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => closeWindow(win.id)}
              aria-label={`Close window ${win.title}`}
              className="rounded-md p-1 text-[var(--tsos-text-secondary)] hover:bg-red-500/15 hover:text-[var(--tsos-status-error)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Window Content */}
        <div data-app-content className="min-h-0 flex-1 overflow-auto bg-[var(--tsos-surface)]/75">
          {children}
        </div>

        {/* Resize handles */}
        {win.mode === "normal" && (
          <>
            <div
              onPointerDown={(e) => handleResizePointerDown("n", e)}
              className="absolute inset-x-2 top-0 h-1 cursor-n-resize"
            />
            <div
              onPointerDown={(e) => handleResizePointerDown("s", e)}
              className="absolute inset-x-2 bottom-0 h-1.5 cursor-s-resize"
            />
            <div
              onPointerDown={(e) => handleResizePointerDown("e", e)}
              className="absolute inset-y-2 right-0 w-1.5 cursor-e-resize"
            />
            <div
              onPointerDown={(e) => handleResizePointerDown("w", e)}
              className="absolute inset-y-2 left-0 w-1.5 cursor-w-resize"
            />
            <div
              onPointerDown={(e) => handleResizePointerDown("nw", e)}
              className="absolute left-0 top-0 h-3 w-3 cursor-nw-resize"
            />
            <div
              onPointerDown={(e) => handleResizePointerDown("ne", e)}
              className="absolute right-0 top-0 h-3 w-3 cursor-ne-resize"
            />
            <div
              onPointerDown={(e) => handleResizePointerDown("sw", e)}
              className="absolute bottom-0 left-0 h-3 w-3 cursor-sw-resize"
            />
            <div
              onPointerDown={(e) => handleResizePointerDown("se", e)}
              className="absolute bottom-0 right-0 h-3.5 w-3.5 cursor-se-resize"
            />
          </>
        )}
      </motion.section>
    </>
  );
}
