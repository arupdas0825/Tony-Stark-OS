"use client";

import type { InputHTMLAttributes } from "react";

export interface ToggleProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  id,
  className = "",
  ...props
}: ToggleProps) {
  return (
    <label
      htmlFor={id}
      className={[
        "flex items-center justify-between gap-3",
        disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {(label || description) && (
        <span className="flex flex-col">
          {label && (
            <span className="text-sm font-medium text-[var(--tsos-text-primary)]">{label}</span>
          )}
          {description && (
            <span className="text-xs text-[var(--tsos-text-secondary)]">{description}</span>
          )}
        </span>
      )}
      <span className="relative inline-flex h-6 w-11 shrink-0 items-center">
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          {...props}
        />
        <span
          aria-hidden="true"
          className={[
            "pointer-events-none h-6 w-11 rounded-full border transition-colors duration-[var(--tsos-duration-fast)]",
            "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--tsos-accent)]",
            checked
              ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]"
              : "border-[var(--tsos-border-strong)] bg-[var(--tsos-surface-elevated)]",
          ].join(" ")}
        />
        <span
          aria-hidden="true"
          className={[
            "pointer-events-none absolute left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-[var(--tsos-duration-fast)]",
            checked ? "translate-x-5" : "translate-x-0",
          ].join(" ")}
        />
      </span>
    </label>
  );
}
