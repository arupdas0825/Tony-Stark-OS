import type { HTMLAttributes } from "react";

export type GlassElevation = "base" | "strong";

export interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  elevation?: GlassElevation;
}

export function GlassPanel({
  elevation = "base",
  className = "",
  children,
  ...props
}: GlassPanelProps) {
  const bgClass =
    elevation === "strong"
      ? "bg-[var(--tsos-glass-bg-strong)]"
      : "bg-[var(--tsos-glass-bg)]";

  return (
    <div
      className={[
        bgClass,
        "rounded-[var(--tsos-radius-md)] border border-[var(--tsos-glass-border)]",
        "shadow-[var(--tsos-glass-shadow)] backdrop-blur-[var(--tsos-glass-blur)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}
