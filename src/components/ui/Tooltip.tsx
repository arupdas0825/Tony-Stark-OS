"use client";

import type { ReactNode } from "react";

export interface TooltipProps {
  label: string;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}

const POSITION_CLASSES: Record<NonNullable<TooltipProps["position"]>, string> = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
  left: "right-full top-1/2 mr-2 -translate-y-1/2",
  right: "left-full top-1/2 ml-2 -translate-y-1/2",
};

export function Tooltip({ label, children, position = "top" }: TooltipProps) {
  return (
    <span className="group/tooltip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={[
          "pointer-events-none absolute z-[120] whitespace-nowrap rounded-lg border border-[var(--tsos-glass-border)]",
          "bg-[var(--tsos-glass-bg-strong)] px-2.5 py-1 text-[11px] font-medium text-[var(--tsos-text-primary)]",
          "opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-150 group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100",
          POSITION_CLASSES[position],
        ].join(" ")}
      >
        {label}
      </span>
    </span>
  );
}
