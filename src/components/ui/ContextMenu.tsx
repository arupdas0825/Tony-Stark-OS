"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef } from "react";
import type { DropdownMenuItem } from "./DropdownMenu";

export interface ContextMenuProps {
  open: boolean;
  x: number;
  y: number;
  items: readonly DropdownMenuItem[];
  onClose: () => void;
}

export function ContextMenu({ open, x, y, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const clampedX = typeof window !== "undefined" ? Math.min(x, window.innerWidth - 230) : x;
  const clampedY = typeof window !== "undefined" ? Math.min(y, window.innerHeight - 280) : y;

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      style={{ left: Math.max(8, clampedX), top: Math.max(36, clampedY) }}
      className="fixed z-[130] max-h-[calc(100dvh-44px)] overflow-auto min-w-[205px] rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-glass-border)] bg-[var(--tsos-glass-bg-strong)] p-1.5 shadow-[var(--tsos-glass-shadow)] backdrop-blur-[var(--tsos-glass-blur)]"
    >
      {items.map((item) => (
        <div key={item.id}>
          {item.dividerBefore && <div className="my-1 border-t border-[var(--tsos-border)]" />}
          <button
            type="button"
            role="menuitem"
            disabled={item.disabled}
            onClick={() => {
              if (!item.disabled) {
                item.onSelect();
                onClose();
              }
            }}
            className={[
              "flex w-full items-center justify-between gap-4 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium",
              item.disabled
                ? "cursor-not-allowed opacity-45"
                : item.danger
                  ? "text-[var(--tsos-status-error)] hover:bg-red-500/15"
                  : "text-[var(--tsos-text-primary)] hover:bg-[var(--tsos-accent)] hover:text-[var(--tsos-accent-foreground)]",
            ].join(" ")}
          >
            <span>{item.label}</span>
            {item.shortcut && (
              <span className="font-mono text-[10px] opacity-70">{item.shortcut}</span>
            )}
          </button>
        </div>
      ))}
    </div>, document.body
  );
}
