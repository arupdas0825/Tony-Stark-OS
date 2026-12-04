"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BellOff, X } from "lucide-react";
import { Button, GlassPanel, Toggle } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";

export function NotificationCenter() {
  const open = useWorkspaceStore((s) => s.notificationCenterOpen);
  const setOpen = useWorkspaceStore((s) => s.setNotificationCenterOpen);
  const doNotDisturb = useWorkspaceStore((s) => s.prefs.doNotDisturb);
  const setDoNotDisturb = useWorkspaceStore((s) => s.setDoNotDisturb);

  const notifications = useWorkspaceDataStore((s) => s.notifications);
  const clearNotification = useWorkspaceDataStore((s) => s.clearNotification);
  const clearAllNotifications = useWorkspaceDataStore((s) => s.clearAllNotifications);
  const markNotificationRead = useWorkspaceDataStore((s) => s.markNotificationRead);

  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const now = new Date();

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          ref={panelRef}
          role="dialog"
          aria-label="Notification Center"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-4 right-3 top-10 z-[125] flex w-84 max-w-[calc(100vw-1.5rem)] flex-col"
        >
          <GlassPanel elevation="strong" className="flex h-full flex-col p-4">
            <div className="border-b border-[var(--tsos-border)] pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Notification Center</p>
                  <p className="text-[11px] text-[var(--tsos-text-secondary)]">
                    {now.toLocaleDateString([], {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    · {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                {notifications.length > 0 && (
                  <Button size="sm" variant="ghost" onClick={clearAllNotifications}>
                    Clear All
                  </Button>
                )}
              </div>

              <div className="mt-3">
                <Toggle
                  checked={doNotDisturb}
                  onChange={setDoNotDisturb}
                  label="Do Not Disturb"
                />
              </div>
            </div>

            <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-xs text-[var(--tsos-text-secondary)]">
                  <BellOff className="mb-2 h-6 w-6 opacity-60" />
                  No notifications
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => markNotificationRead(item.id)}
                    className={`rounded-xl border p-3 text-xs transition-colors ${
                      item.read
                        ? "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]/60"
                        : "border-[var(--tsos-accent)]/45 bg-[var(--tsos-surface-elevated)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--tsos-accent)]">
                          {item.source}
                        </span>
                        <p className="font-semibold">{item.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearNotification(item.id);
                        }}
                        aria-label={`Dismiss ${item.title}`}
                        className="rounded p-0.5 text-[var(--tsos-text-secondary)] hover:text-[var(--tsos-text-primary)]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--tsos-text-secondary)]">
                      {item.body}
                    </p>
                  </div>
                ))
              )}
            </div>
          </GlassPanel>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
