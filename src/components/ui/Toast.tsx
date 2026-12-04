"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { create } from "zustand";

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  tone?: "info" | "success" | "warn" | "error";
}

interface ToastStore {
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { ...toast, id }],
    }));
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((item) => item.id !== id),
        }));
      }, 3600);
    }
  },
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((item) => item.id !== id),
    })),
}));

const TONE_DOT: Record<NonNullable<ToastItem["tone"]>, string> = {
  info: "bg-[var(--tsos-accent)]",
  success: "bg-[var(--tsos-status-ok)]",
  warn: "bg-[var(--tsos-status-warn)]",
  error: "bg-[var(--tsos-status-error)]",
};

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 top-10 z-[150] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-auto flex items-start gap-2.5 rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-glass-border)] bg-[var(--tsos-glass-bg-strong)] p-3 shadow-[var(--tsos-glass-shadow)] backdrop-blur-[var(--tsos-glass-blur)]"
          >
            <span
              aria-hidden="true"
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${TONE_DOT[toast.tone ?? "info"]}`}
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[var(--tsos-text-primary)]">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-[11px] text-[var(--tsos-text-secondary)]">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-[var(--tsos-text-secondary)] hover:text-[var(--tsos-text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
