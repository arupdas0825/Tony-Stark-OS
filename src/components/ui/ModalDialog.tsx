"use client";

import { useEffect, useRef, type ReactNode } from "react";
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
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog ref={dialog} aria-label={title} className={`system-dialog ${maxWidthClass}`}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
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
    </dialog>
  );
}
