"use client";

import { useState } from "react";
import { Eye, Pencil, Pin, Plus, Sparkles, Trash2 } from "lucide-react";
import { Button, EmptyState, SearchInput, StatusBadge } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import type { SmartNote } from "@/lib/contracts/apps-data";

const CATEGORIES: readonly SmartNote["category"][] = ["Work", "Personal", "Engineering", "Ideas"];

export function SmartNotesApp() {
  const notes = useWorkspaceDataStore((s) => s.notes);
  const saveNote = useWorkspaceDataStore((s) => s.saveNote);
  const deleteNote = useWorkspaceDataStore((s) => s.deleteNote);

  const selectedId = useWorkspaceStore((s) => s.selectedNoteId);
  const setSelectedId = useWorkspaceStore((s) => s.selectNote);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | SmartNote["category"]>("All");
  const [previewMode, setPreviewMode] = useState(false);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);

  const filtered = notes
    .filter((n) => {
      const catOk = categoryFilter === "All" || n.category === categoryFilter;
      const q = search.trim().toLowerCase();
      const qOk =
        !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
      return catOk && qOk;
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));

  const activeNote = notes.find((n) => n.id === selectedId) ?? filtered[0] ?? null;

  const handleCreate = () => {
    const created = saveNote({
      title: "Untitled Note",
      content: "# New Note\n\nWrite Markdown notes here — autosaved locally.",
      category: categoryFilter === "All" ? "Personal" : categoryFilter,
      pinned: false,
    });
    setSelectedId(created.id);
    setPreviewMode(false);
  };

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] md:flex-row">
      {/* Notes List Sidebar */}
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-3 md:w-64 md:border-b-0 md:border-r">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold">Smart Notes</span>
          <Button size="sm" variant="primary" onClick={handleCreate}>
            <Plus className="h-3.5 w-3.5" />
            New Note
          </Button>
        </div>

        <SearchInput value={search} onChange={setSearch} placeholder="Search notes..." className="mb-2.5" />

        <div className="mb-3 flex flex-wrap gap-1">
          {(["All", ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                categoryFilter === cat
                  ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]"
                  : "border-[var(--tsos-border)] text-[var(--tsos-text-secondary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex max-h-36 flex-1 flex-col gap-1.5 overflow-y-auto md:max-h-none">
          {filtered.map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() => setSelectedId(note.id)}
              className={`rounded-xl border p-2.5 text-left transition-colors ${
                activeNote?.id === note.id
                  ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                  : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]/60 hover:border-[var(--tsos-border-strong)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold">{note.title}</span>
                {note.pinned && <Pin className="h-3 w-3 shrink-0 text-[var(--tsos-gold)]" />}
              </div>
              <p className="mt-1 truncate text-[11px] text-[var(--tsos-text-secondary)]">
                {note.category} · {new Date(note.updatedAt).toLocaleDateString()}
              </p>
            </button>
          ))}
        </div>
      </aside>

      {/* Note Editor */}
      <div className="flex min-w-0 flex-1 flex-col">
        {activeNote ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tsos-border)] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <select
                  aria-label="Note category"
                  value={activeNote.category}
                  onChange={(e) =>
                    saveNote({
                      id: activeNote.id,
                      category: e.target.value as SmartNote["category"],
                    })
                  }
                  className="rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-2 py-1 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-[var(--tsos-status-ok)]">Autosaved locally</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant={activeNote.pinned ? "primary" : "ghost"}
                  onClick={() => saveNote({ id: activeNote.id, pinned: !activeNote.pinned })}
                  aria-label="Pin note"
                >
                  <Pin className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setPreviewMode((p) => !p)}
                >
                  {previewMode ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {previewMode ? "Edit" : "Preview"}
                </Button>
                <Button
                  size="sm"
                  variant={aiPanelOpen ? "primary" : "ghost"}
                  onClick={() => setAiPanelOpen((v) => !v)}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Assist
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    deleteNote(activeNote.id);
                    setSelectedId("");
                  }}
                  aria-label="Delete note"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--tsos-status-error)]" />
                </Button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1">
              <div className="flex flex-1 flex-col p-4">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => saveNote({ id: activeNote.id, title: e.target.value })}
                  aria-label="Note title"
                  className="mb-3 bg-transparent text-xl font-semibold focus:outline-none"
                />

                {previewMode ? (
                  <div className="flex-1 space-y-2 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed">
                    {activeNote.content.split("\n").map((line, i) => {
                      if (line.startsWith("# ")) {
                        return (
                          <h1 key={i} className="text-lg font-bold">
                            {line.slice(2)}
                          </h1>
                        );
                      }
                      if (line.startsWith("## ")) {
                        return (
                          <h2 key={i} className="text-base font-semibold">
                            {line.slice(3)}
                          </h2>
                        );
                      }
                      if (line.startsWith("- ")) {
                        return (
                          <p key={i} className="pl-3">
                            • {line.slice(2)}
                          </p>
                        );
                      }
                      return <p key={i}>{line || "\u00A0"}</p>;
                    })}
                  </div>
                ) : (
                  <textarea
                    value={activeNote.content}
                    onChange={(e) => saveNote({ id: activeNote.id, content: e.target.value })}
                    aria-label="Note content"
                    placeholder="Write Markdown notes..."
                    className="min-h-0 flex-1 resize-none bg-transparent font-mono text-sm leading-relaxed focus:outline-none"
                  />
                )}
              </div>

              {aiPanelOpen && (
                <aside className="hidden w-64 shrink-0 flex-col gap-3 border-l border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/60 p-4 sm:flex">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">AI Writing Assistant</span>
                    <StatusBadge tone="warn" label="Unconfigured" />
                  </div>
                  <p className="text-xs text-[var(--tsos-text-secondary)]">
                    Summarization, rewriting, and action-item extraction will connect to your
                    server AI provider in Phase 2.
                  </p>
                </aside>
              )}
            </div>
          </>
        ) : (
          <div className="p-6">
            <EmptyState
              title="No note selected"
              description="Create a new note or clear your search filter."
              action={
                <Button variant="primary" size="sm" onClick={handleCreate}>
                  Create Note
                </Button>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
