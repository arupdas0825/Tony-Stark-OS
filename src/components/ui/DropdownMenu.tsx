"use client";

import { useEffect, useRef, type ReactNode } from "react";

export interface DropdownMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export interface DropdownMenuProps {
  open: boolean;
  items: readonly DropdownMenuItem[];
  onClose: () => void;
  align?: "left" | "right";
  className?: string;
  header?: ReactNode;
}

export function DropdownMenu({
  open,
  items,
  onClose,
  align = "left",
  className = "",
  header,
}: DropdownMenuProps) {
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement;
    menu.current?.querySelector<HTMLElement>("button:enabled")?.focus();
    return () => {
      if (trigger instanceof HTMLElement && (!document.activeElement || document.activeElement === document.body)) trigger.focus();
    };
  }, [open]);
  if (!open) return null;

  return (
    <div
      ref={menu}
      role="menu"
      onKeyDown={(event) => {
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
        const index = items.indexOf(document.activeElement as HTMLButtonElement);
        const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 }[event.key as "ArrowDown" | "ArrowUp" | "Home" | "End"];
        if (next === undefined || !items.length) return;
        event.preventDefault();
        items[(next + items.length) % items.length]?.focus();
      }}
      className={[
        "absolute top-full z-[110] mt-1.5 min-w-[210px] rounded-[var(--tsos-radius-sm)]",
        "border border-[var(--tsos-glass-border)] bg-[var(--tsos-glass-bg-strong)]",
        "p-1.5 shadow-[var(--tsos-glass-shadow)] backdrop-blur-[var(--tsos-glass-blur)]",
        align === "right" ? "right-0" : "left-0",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {header && <div className="mb-1 border-b border-[var(--tsos-border)] px-2.5 py-1.5">{header}</div>}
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
              "transition-colors duration-[var(--tsos-duration-fast)]",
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
    </div>
  );
}
