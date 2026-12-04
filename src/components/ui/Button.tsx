import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)] hover:opacity-90 border border-transparent",
  secondary:
    "bg-[var(--tsos-surface-elevated)] text-[var(--tsos-text-primary)] border border-[var(--tsos-border)] hover:border-[var(--tsos-accent)]",
  ghost:
    "bg-transparent text-[var(--tsos-text-primary)] border border-transparent hover:bg-[var(--tsos-surface-elevated)]",
  danger:
    "bg-[var(--tsos-status-error)] text-[#080d17] border border-transparent hover:opacity-90",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs min-h-[32px]",
  md: "px-4 py-2 text-sm min-h-[38px]",
  lg: "px-5 py-2.5 text-base min-h-[44px]",
};

export function Button({
  variant = "secondary",
  size = "md",
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-[var(--tsos-radius-sm)] font-medium",
        "transition-colors duration-[var(--tsos-duration-fast)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
