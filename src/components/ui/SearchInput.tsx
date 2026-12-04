"use client";

import { Search, X } from "lucide-react";
import type { InputHTMLAttributes } from "react";

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
}

export function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = "Search...",
  className = "",
  ...props
}: SearchInputProps) {
  return (
    <div
      className={[
        "relative flex items-center rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-border)]",
        "bg-[var(--tsos-surface-elevated)] focus-within:border-[var(--tsos-accent)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none ml-3 h-4 w-4 shrink-0 text-[var(--tsos-text-secondary)]"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent px-2.5 py-2 text-sm text-[var(--tsos-text-primary)] placeholder:text-[var(--tsos-text-secondary)] focus:outline-none"
        {...props}
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            onClear?.();
          }}
          aria-label="Clear search"
          className="mr-2 rounded-full p-1 text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
