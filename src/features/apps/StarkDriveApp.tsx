"use client";

import { useRef, useState } from "react";
import { CloudOff, FileText, Folder, Grid, List, Star, Upload } from "lucide-react";
import { Button, EmptyState, StatusBadge } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { VFS_DOCUMENTS_ID } from "@/lib/contracts/vfs";

type DriveSection = "my-drive" | "recent" | "shared" | "favorites";

export function StarkDriveApp() {
  const nodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const createFile = useWorkspaceDataStore((s) => s.createFile);
  const fileRef = useRef<HTMLInputElement>(null);

  const [section, setSection] = useState<DriveSection>("my-drive");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeFiles = nodes.filter((n) => !n.trashed && n.kind === "file");
  const totalBytes = activeFiles.reduce((acc, f) => acc + f.size, 0);
  const quotaBytes = 50 * 1024 * 1024;
  const pct = Math.min(100, Math.max(2, Math.round((totalBytes / quotaBytes) * 100)));

  const items =
    section === "favorites"
      ? nodes.filter((n) => !n.trashed && n.starred)
      : section === "recent"
        ? [...activeFiles].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        : section === "shared"
          ? []
          : nodes.filter((n) => !n.trashed && n.parentId !== null && n.id !== "vfs-home");

  const selected = nodes.find((n) => n.id === selectedId) ?? null;

  const handleUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        createFile(VFS_DOCUMENTS_ID, file.name, String(reader.result ?? ""), file.type || "text/plain");
      };
      reader.readAsText(file);
    });
  };

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] md:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-3 md:w-56 md:border-b-0 md:border-r">
        <input
          ref={fileRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
        <Button variant="primary" size="sm" onClick={() => fileRef.current?.click()} className="mb-3">
          <Upload className="h-3.5 w-3.5" />
          Upload to Local Drive
        </Button>

        <div className="flex flex-row gap-1 overflow-x-auto md:flex-col">
          {(
            [
              { id: "my-drive", label: "My Drive (Local)" },
              { id: "recent", label: "Recent" },
              { id: "favorites", label: "Favorites" },
              { id: "shared", label: "Shared Files" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`rounded-lg px-2.5 py-1.5 text-left text-xs font-medium ${
                section === tab.id
                  ? "bg-[var(--tsos-accent)]/15 text-[var(--tsos-accent)]"
                  : "text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-auto hidden space-y-2 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3 text-xs md:block">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Local Quota</span>
            <span className="font-mono text-[10px]">{(totalBytes / 1024).toFixed(1)} KB</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--tsos-border)]">
            <div className="h-full rounded-full bg-[var(--tsos-accent)]" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[var(--tsos-status-warn)]">
            <CloudOff className="h-3.5 w-3.5 shrink-0" />
            <span>Cloud S3 Sync Not Configured</span>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-[var(--tsos-border)] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">STARK Drive</h2>
            <StatusBadge tone="warn" label="Cloud Connection Not Configured (Local IndexedDB)" />
          </div>
          <div className="flex rounded-lg border border-[var(--tsos-border)] p-0.5">
            <button
              type="button"
              onClick={() => setLayout("grid")}
              aria-label="Grid view"
              className={`rounded p-1 ${layout === "grid" ? "bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]" : ""}`}
            >
              <Grid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setLayout("list")}
              aria-label="List view"
              className={`rounded p-1 ${layout === "list" ? "bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]" : ""}`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {section === "shared" ? (
            <EmptyState
              title="Shared Files Unavailable Offline"
              description="Cloud collaboration and shared drives require Phase 2 authentication and S3 object storage."
            />
          ) : items.length === 0 ? (
            <EmptyState
              title="No files here"
              description="Upload a file or star items in STARK Finder."
            />
          ) : layout === "grid" ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {items.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`flex flex-col items-center rounded-xl border p-3 text-center ${
                    selectedId === node.id
                      ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                      : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                  }`}
                >
                  {node.kind === "folder" ? (
                    <Folder className="h-8 w-8 text-[var(--tsos-accent)]" />
                  ) : (
                    <FileText className="h-8 w-8 text-[var(--tsos-text-secondary)]" />
                  )}
                  <span className="mt-2 w-full truncate text-xs font-medium">{node.name}</span>
                  {node.starred && <Star className="mt-1 h-3 w-3 text-[var(--tsos-gold)]" />}
                </button>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-[var(--tsos-border)] text-xs">
              {items.map((node) => (
                <div
                  key={node.id}
                  onClick={() => setSelectedId(node.id)}
                  className="flex cursor-pointer items-center justify-between py-2.5 hover:bg-[var(--tsos-glass-highlight)]"
                >
                  <span className="font-medium">{node.name}</span>
                  <span className="text-[var(--tsos-text-secondary)]">
                    {node.kind === "folder" ? "Folder" : `${node.size} B`}
                  </span>
                </div>
              ))}
            </div>
          )}

          {selected && selected.content && (
            <div className="mt-4 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
              <p className="mb-2 text-xs font-semibold">Preview: {selected.name}</p>
              <pre className="max-h-40 overflow-auto font-mono text-xs text-[var(--tsos-text-secondary)]">
                {selected.content}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
