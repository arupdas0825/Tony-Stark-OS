"use client";

import { useState } from "react";
import { Brain, Download, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Button,
  EmptyState,
  ModalDialog,
  SearchInput,
  StatusBadge,
  Toggle,
} from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import type { MemoryCategory } from "@/lib/contracts/apps-data";

export function StarkMemoryApp() {
  const memoryEnabled = useFoundationPreferencesStore((s) => s.preferences.memoryEnabled);
  const setMemoryEnabled = useFoundationPreferencesStore((s) => s.setMemoryEnabled);

  const memories = useWorkspaceDataStore((s) => s.memories);
  const addMemory = useWorkspaceDataStore((s) => s.addMemory);
  const updateMemory = useWorkspaceDataStore((s) => s.updateMemory);
  const deleteMemory = useWorkspaceDataStore((s) => s.deleteMemory);
  const clearAllMemories = useWorkspaceDataStore((s) => s.clearAllMemories);

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | MemoryCategory>("all");
  const [newCategory, setNewCategory] = useState<MemoryCategory>("preference");
  const [newText, setNewText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = memories.filter((m) => {
    const catOk = catFilter === "all" || m.category === catFilter;
    const qOk = !search.trim() || m.text.toLowerCase().includes(search.toLowerCase());
    return catOk && qOk;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memoryEnabled || !newText.trim()) return;
    addMemory({ category: newCategory, text: newText.trim(), source: "Explicit user entry" });
    setNewText("");
  };

  const handleExport = () => {
    const json = JSON.stringify({ exportedAt: new Date().toISOString(), memories }, null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "tsos-local-memory.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto bg-[var(--tsos-surface)] p-5 text-[var(--tsos-text-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
        <div className="flex items-center gap-3">
          <Brain className="h-5 w-5 text-[var(--tsos-accent)]" />
          <div>
            <h2 className="text-sm font-semibold">STARK Memory (Opt-In)</h2>
            <p className="text-xs text-[var(--tsos-text-secondary)]">
              Disabled by default. PostgreSQL + pgvector semantic retrieval activates in Phase 3.
            </p>
          </div>
        </div>
        <Toggle
          checked={memoryEnabled}
          onChange={setMemoryEnabled}
          label={memoryEnabled ? "Memory Enabled" : "Memory Disabled"}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search memories..." className="w-52" />
          {(["all", "preference", "goal", "fact"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`rounded-full border px-3 py-1 text-xs capitalize ${
                catFilter === cat
                  ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]"
                  : "border-[var(--tsos-border)] text-[var(--tsos-text-secondary)]"
              }`}
            >
              {cat === "all" ? "All" : `${cat}s`}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </Button>
          <Button
            size="sm"
            variant="danger"
            disabled={memories.length === 0}
            onClick={() => setConfirmClear(true)}
          >
            Clear All
          </Button>
        </div>
      </div>

      <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
        <select
          aria-label="Memory category"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value as MemoryCategory)}
          disabled={!memoryEnabled}
          className="rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-2.5 py-2 text-xs"
        >
          <option value="preference">User Preference</option>
          <option value="goal">Goal</option>
          <option value="fact">Important Fact</option>
        </select>
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          disabled={!memoryEnabled}
          placeholder={
            memoryEnabled
              ? "Add an explicit preference, goal, or fact..."
              : "Enable opt-in memory above to save entries"
          }
          className="min-w-[200px] flex-1 rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-xs disabled:opacity-50"
        />
        <Button type="submit" size="sm" variant="primary" disabled={!memoryEnabled}>
          <Plus className="h-3.5 w-3.5" />
          Add Memory
        </Button>
      </form>

      {filtered.length === 0 ? (
        <EmptyState
          title="No saved memories"
          description={
            memoryEnabled
              ? "Add preferences, goals, or facts explicitly. Never store passwords or API keys here."
              : "Memory is currently disabled. Opt in above to manage local memory records."
          }
        />
      ) : (
        <ul className="space-y-2.5">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3 text-xs"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <StatusBadge tone="neutral" label={item.category} />
                  <span className="text-[10px] text-[var(--tsos-text-secondary)]">
                    {item.source} · {new Date(item.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                {editingId === item.id ? (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="flex-1 rounded border border-[var(--tsos-accent)] bg-[var(--tsos-surface)] px-2 py-1 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        updateMemory(item.id, editText);
                        setEditingId(null);
                      }}
                    >
                      Save
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm">{item.text}</p>
                )}
              </div>

              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Edit memory"
                  onClick={() => {
                    setEditingId(item.id);
                    setEditText(item.text);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Delete memory"
                  onClick={() => deleteMemory(item.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--tsos-status-error)]" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ModalDialog
        open={confirmClear}
        title="Clear All Local Memories?"
        description="This permanently removes all locally saved memory entries."
        onClose={() => setConfirmClear(false)}
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setConfirmClear(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              clearAllMemories();
              setConfirmClear(false);
            }}
          >
            Confirm Clear All
          </Button>
        </div>
      </ModalDialog>
    </div>
  );
}
