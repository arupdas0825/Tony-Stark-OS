"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Star, X } from "lucide-react";
import { AppIcon, SearchInput } from "@/components/ui";
import { APP_REGISTRY, getAppDefinition } from "@/features/desktop/app-registry";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import { APP_CATEGORIES, type AppCategory, type AppId } from "@/lib/contracts/desktop";

export interface LaunchpadOverlayProps {
  onOpenApp: (appId: AppId) => void;
}

export function LaunchpadOverlay({ onOpenApp }: LaunchpadOverlayProps) {
  const open = useWorkspaceStore((s) => s.launcherOpen);
  const setLauncherOpen = useWorkspaceStore((s) => s.setLauncherOpen);
  const prefs = useWorkspaceStore((s) => s.prefs);
  const toggleFavoriteApp = useWorkspaceStore((s) => s.toggleFavoriteApp);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | AppCategory>("All");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLauncherOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setLauncherOpen]);

  const filtered = APP_REGISTRY.filter((app) => {
    const matchesCat = category === "All" || app.category === category;
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      app.title.toLowerCase().includes(q) ||
      app.description.toLowerCase().includes(q) ||
      app.category.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const recentApps = prefs.recentApps
    .map((id) => getAppDefinition(id as AppId))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const favoriteApps = prefs.favoriteApps
    .map((id) => getAppDefinition(id as AppId))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const launch = (id: AppId) => {
    setLauncherOpen(false);
    onOpenApp(id);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="TSOS Application Launcher"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[135] flex flex-col overflow-y-auto bg-[var(--tsos-bg)]/80 px-6 py-10 backdrop-blur-2xl"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLauncherOpen(false);
          }}
        >
          <div className="mx-auto w-full max-w-5xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold tracking-tight">Application Launcher</h2>
                <p className="text-xs text-[var(--tsos-text-secondary)]">
                  {APP_REGISTRY.length} local & intelligence modules ready
                </p>
              </div>
              <div className="flex items-center gap-3">
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Filter applications..."
                  className="w-64"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setLauncherOpen(false)}
                  aria-label="Close launcher"
                  className="rounded-full border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-2 text-[var(--tsos-text-secondary)] hover:text-[var(--tsos-text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Category pills */}
            <div className="flex flex-wrap gap-2">
              {(["All", ...APP_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                    category === cat
                      ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]"
                      : "border-[var(--tsos-border)] bg-[var(--tsos-surface)]/70 text-[var(--tsos-text-secondary)] hover:text-[var(--tsos-text-primary)]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Favorites & Recents when unfiltered */}
            {!query && category === "All" && (
              <div className="grid gap-4 md:grid-cols-2">
                {favoriteApps.length > 0 && (
                  <div className="rounded-[var(--tsos-radius-md)] border border-[var(--tsos-border)] bg-[var(--tsos-glass-bg)] p-4">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                      Favorites
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {favoriteApps.map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => launch(app.id)}
                          className="flex items-center gap-2 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-xs font-medium hover:border-[var(--tsos-accent)]"
                        >
                          <AppIcon appId={app.id} size="sm" />
                          <span>{app.shortLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {recentApps.length > 0 && (
                  <div className="rounded-[var(--tsos-radius-md)] border border-[var(--tsos-border)] bg-[var(--tsos-glass-bg)] p-4">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                      Recently Used
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {recentApps.slice(0, 5).map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => launch(app.id)}
                          className="flex items-center gap-2 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-xs font-medium hover:border-[var(--tsos-accent)]"
                        >
                          <AppIcon appId={app.id} size="sm" />
                          <span>{app.shortLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Main App Grid */}
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
              {filtered.map((app) => {
                const isFav = prefs.favoriteApps.includes(app.id);
                return (
                  <div
                    key={app.id}
                    className="group relative flex flex-col items-center rounded-2xl border border-transparent p-3 text-center transition-colors hover:border-[var(--tsos-glass-border)] hover:bg-[var(--tsos-glass-bg)]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFavoriteApp(app.id)}
                      aria-label={`${isFav ? "Remove" : "Add"} ${app.title} favorite`}
                      className={`absolute right-2 top-2 rounded-full p-1 transition-opacity ${
                        isFav
                          ? "text-[var(--tsos-gold)] opacity-100"
                          : "text-[var(--tsos-text-secondary)] opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <Star className={`h-3.5 w-3.5 ${isFav ? "fill-current" : ""}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => launch(app.id)}
                      className="flex flex-col items-center gap-2.5 focus:outline-none"
                    >
                      <AppIcon appId={app.id} size="xl" />
                      <span className="text-xs font-medium text-[var(--tsos-text-primary)]">
                        {app.title}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
