"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { GlassPanel } from "./GlassPanel";

export interface ModalDialogProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  maxWidthClass?: string;
}

export function ModalDialog({
  open,
  title,
  description,
  onClose,
  children,
  maxWidthClass = "max-w-lg",
}: ModalDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <GlassPanel
        elevation="strong"
        className={`w-full ${maxWidthClass} overflow-hidden border border-[var(--tsos-glass-border)] p-5`}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--tsos-text-primary)]">{title}</h2>
            {description && (
              <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </GlassPanel>
    </div>
  );
}
