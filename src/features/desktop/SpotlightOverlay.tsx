"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Command, FileText, Folder, Search, Settings, Sparkles, StickyNote } from "lucide-react";
import { AppIcon, GlassPanel, StatusBadge } from "@/components/ui";
import { APP_REGISTRY } from "@/features/desktop/app-registry";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import type { AppId } from "@/lib/contracts/desktop";
import { loadLocalJson, saveLocalJson } from "@/lib/storage/workspace-storage";

interface SpotlightResult {
  id: string;
  category: "Applications" | "Files & Folders" | "Notes" | "Settings" | "Local Commands";
  title: string;
  subtitle: string;
  appId?: AppId;
  onSelect: () => void;
}

const RECENT_SEARCH_KEY = "tsos.spotlight.recent.v1";

export interface SpotlightOverlayProps {
  onOpenApp: (appId: AppId) => void;
}

export function SpotlightOverlay({ onOpenApp }: SpotlightOverlayProps) {
  const open = useWorkspaceStore((s) => s.spotlightOpen);
  const setSpotlightOpen = useWorkspaceStore((s) => s.setSpotlightOpen);
  const setSelectedSettingsTab = useWorkspaceStore((s) => s.setSelectedSettingsTab);
  const lockScreen = useWorkspaceStore((s) => s.lockScreen);
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);
  const toggleTheme = useFoundationPreferencesStore((s) => s.toggleTheme);

  const vfsNodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const notes = useWorkspaceDataStore((s) => s.notes);
  const openInStudio = useWorkspaceDataStore((s) => s.openInStudio);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    loadLocalJson<string[]>(RECENT_SEARCH_KEY, []),
  );

  const close = () => setSpotlightOpen(false);

  const results: SpotlightResult[] = useMemo(() => {
    const q = query.trim().toLowerCase();

    const appResults: SpotlightResult[] = APP_REGISTRY.filter(
      (app) => !q || app.title.toLowerCase().includes(q) || app.description.toLowerCase().includes(q),
    )
      .slice(0, q ? 6 : 4)
      .map((app) => ({
        id: `app-${app.id}`,
        category: "Applications",
        title: app.title,
        subtitle: app.description,
        appId: app.id,
        onSelect: () => onOpenApp(app.id),
      }));

    const fileResults: SpotlightResult[] = vfsNodes
      .filter((node) => !node.trashed && (!q || node.name.toLowerCase().includes(q)))
      .slice(0, q ? 5 : 2)
      .map((node) => ({
        id: `vfs-${node.id}`,
        category: "Files & Folders",
        title: node.name,
        subtitle: node.kind === "folder" ? "Local Folder (STARK Finder)" : `${node.mimeType} · Local File`,
        onSelect: () => {
          if (
            node.kind === "file" &&
            (node.name.endsWith(".ts") ||
              node.name.endsWith(".json") ||
              node.name.endsWith(".css") ||
              node.name.endsWith(".md"))
          ) {
            openInStudio(node.id);
            onOpenApp("studio");
          } else {
            useWorkspaceStore.getState().revealFile(node.id);
            onOpenApp("finder");
          }
        },
      }));

    const noteResults: SpotlightResult[] = notes
      .filter(
        (note) =>
          !q ||
          note.title.toLowerCase().includes(q) ||
          note.content.toLowerCase().includes(q),
      )
      .slice(0, q ? 4 : 1)
      .map((note) => ({
        id: `note-${note.id}`,
        category: "Notes",
        title: note.title,
        subtitle: `${note.category} Note`,
        onSelect: () => { useWorkspaceStore.getState().selectNote(note.id); onOpenApp("notes"); },
      }));

    const settingsCats = [
      "Appearance",
      "Wallpaper",
      "Voice Profiles",
      "AI Assistant",
      "Privacy and Security",
      "Keyboard Shortcuts",
    ];
    const settingResults: SpotlightResult[] = settingsCats
      .filter((cat) => !q || cat.toLowerCase().includes(q))
      .slice(0, q ? 4 : 0)
      .map((cat) => ({
        id: `setting-${cat}`,
        category: "Settings",
        title: `${cat} Settings`,
        subtitle: "Open System Settings category",
        onSelect: () => {
          setSelectedSettingsTab(cat);
          onOpenApp("settings");
        },
      }));

    const commands: SpotlightResult[] = (
      [
        {
          id: "cmd-theme",
          category: "Local Commands" as const,
          title: "Toggle Light / Dark Theme",
          subtitle: "Switch TSOS color scheme immediately",
          onSelect: toggleTheme,
        },
        {
          id: "cmd-lock",
          category: "Local Commands" as const,
          title: "Lock Screen",
          subtitle: "Activate local prototype lock screen",
          onSelect: lockScreen,
        },
        {
          id: "cmd-ws2",
          category: "Local Commands" as const,
          title: "Switch to Workspace 2",
          subtitle: "Move to Virtual Desktop 2",
          onSelect: () => setActiveWorkspace(2),
        },
      ] satisfies SpotlightResult[]
    ).filter((cmd) => !q || cmd.title.toLowerCase().includes(q));

    return [...appResults, ...fileResults, ...noteResults, ...settingResults, ...commands];
  }, [
    query,
    vfsNodes,
    notes,
    onOpenApp,
    openInStudio,
    setSelectedSettingsTab,
    toggleTheme,
    lockScreen,
    setActiveWorkspace,
  ]);

  const clampedIndex = Math.min(activeIndex, Math.max(0, results.length - 1));

  const executeResult = (item: SpotlightResult) => {
    if (query.trim()) {
      const next = [query.trim(), ...recentSearches.filter((r) => r !== query.trim())].slice(0, 6);
      setRecentSearches(next);
      saveLocalJson(RECENT_SEARCH_KEY, next);
    }
    item.onSelect();
    close();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(results.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter" && results[clampedIndex]) {
        e.preventDefault();
        executeResult(results[clampedIndex]!);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Universal Spotlight Search"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-[140] flex items-start justify-center bg-black/50 px-4 pt-20 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <GlassPanel elevation="strong" className="w-full max-w-2xl overflow-hidden">
            <div className="flex items-center gap-3 border-b border-[var(--tsos-border)] px-4 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-[var(--tsos-accent)]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search apps, files, folders, notes, settings, or commands..."
                className="w-full bg-transparent text-base text-[var(--tsos-text-primary)] placeholder:text-[var(--tsos-text-secondary)] focus:outline-none"
              />
              <kbd className="rounded border border-[var(--tsos-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--tsos-text-secondary)]">
                ESC
              </kbd>
            </div>

            {!query && recentSearches.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-b border-[var(--tsos-border)] px-4 py-2 text-xs">
                <span className="text-[var(--tsos-text-secondary)]">Recent:</span>
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-full border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-2.5 py-0.5 text-[11px] hover:border-[var(--tsos-accent)]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-[var(--tsos-text-secondary)]">
                  No local matches for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                results.map((item, idx) => {
                  const selected = idx === clampedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => executeResult(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        selected
                          ? "bg-[var(--tsos-accent)]/15 text-[var(--tsos-text-primary)]"
                          : "hover:bg-[var(--tsos-glass-highlight)]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.appId ? (
                          <AppIcon appId={item.appId} size="sm" />
                        ) : item.category === "Files & Folders" ? (
                          item.subtitle.includes("Folder") ? (
                            <Folder className="h-4 w-4 text-[var(--tsos-accent)]" />
                          ) : (
                            <FileText className="h-4 w-4 text-[var(--tsos-text-secondary)]" />
                          )
                        ) : item.category === "Notes" ? (
                          <StickyNote className="h-4 w-4 text-[var(--tsos-gold)]" />
                        ) : item.category === "Settings" ? (
                          <Settings className="h-4 w-4 text-[var(--tsos-text-secondary)]" />
                        ) : (
                          <Command className="h-4 w-4 text-[var(--tsos-accent)]" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.title}</p>
                          <p className="truncate text-[11px] text-[var(--tsos-text-secondary)]">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-md border border-[var(--tsos-border)] px-2 py-0.5 text-[10px] text-[var(--tsos-text-secondary)]">
                        {item.category}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--tsos-border)] bg-[var(--tsos-surface)]/70 px-4 py-2 text-[11px] text-[var(--tsos-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[var(--tsos-gold)]" />
                Semantic AI Search requires Phase 3 pgvector backend (not connected).
              </span>
              <StatusBadge tone="neutral" label="Local Index Only" />
            </div>
          </GlassPanel>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
