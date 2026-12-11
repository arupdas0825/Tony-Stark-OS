"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { FileCode2, GitBranch, Play, Plus, Save, Sparkles, Terminal, X } from "lucide-react";
import { Button, Skeleton, StatusBadge, useToastStore } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { VFS_PROJECTS_ID } from "@/lib/contracts/vfs";

const MonacoEditor = dynamic(async () => {
  const { default: Editor, loader } = await import("@monaco-editor/react");
  loader.config({ paths: { vs: "/vendor/monaco/vs" } });
  return Editor;
}, {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

function inferLanguage(filename: string): string {
  if (filename.endsWith(".ts") || filename.endsWith(".tsx")) return "typescript";
  if (filename.endsWith(".js") || filename.endsWith(".jsx")) return "javascript";
  if (filename.endsWith(".json")) return "json";
  if (filename.endsWith(".css")) return "css";
  if (filename.endsWith(".md")) return "markdown";
  return "plaintext";
}

export function StarkStudioApp() {
  const theme = useFoundationPreferencesStore((s) => s.preferences.theme);
  const vfsNodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const studioOpenFileIds = useWorkspaceDataStore((s) => s.studioOpenFileIds);
  const studioActiveFileId = useWorkspaceDataStore((s) => s.studioActiveFileId);
  const openInStudio = useWorkspaceDataStore((s) => s.openInStudio);
  const closeStudioTab = useWorkspaceDataStore((s) => s.closeStudioTab);
  const updateFileContent = useWorkspaceDataStore((s) => s.updateFileContent);
  const createFile = useWorkspaceDataStore((s) => s.createFile);
  const pushToast = useToastStore((s) => s.pushToast);

  const [bottomTab, setBottomTab] = useState<"terminal" | "problems" | "output">("output");
  const [rightPanel, setRightPanel] = useState<"ai" | "github" | null>("ai");
  const [newFileName, setNewFileName] = useState("");
  const [draftEdits, setDraftEdits] = useState<Record<string, string>>({});

  const projectFiles = vfsNodes.filter(
    (n) => !n.trashed && n.kind === "file" && (n.parentId === VFS_PROJECTS_ID || n.name.endsWith(".md")),
  );
  const activeFile = vfsNodes.find((n) => n.id === studioActiveFileId) ?? projectFiles[0] ?? null;

  const currentContent = activeFile
    ? (draftEdits[activeFile.id] ?? activeFile.content ?? "")
    : "";
  const isDirty = Boolean(activeFile && draftEdits[activeFile.id] !== undefined);

  const handleSave = () => {
    if (!activeFile) return;
    const text = draftEdits[activeFile.id] ?? activeFile.content ?? "";
    updateFileContent(activeFile.id, text);
    setDraftEdits((prev) => {
      const next = { ...prev };
      delete next[activeFile.id];
      return next;
    });
    pushToast({ title: "Saved to VFS", message: activeFile.name, tone: "success" });
  };

  const handleCreateProjectFile = () => {
    const trimmed = newFileName.trim();
    if (!trimmed) return;
    const created = createFile(
      VFS_PROJECTS_ID,
      trimmed,
      `// ${trimmed}\nexport const createdInTsos = true;\n`,
      "text/plain",
    );
    openInStudio(created.id);
    setNewFileName("");
  };

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)]">
      {/* Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)] px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold">STARK Studio</span>
          <StatusBadge tone="neutral" label="Monaco Local Sandbox" />
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={handleSave} disabled={!activeFile}>
            <Save className="h-3.5 w-3.5" />
            Save {isDirty ? "*" : ""}
          </Button>
          <Button
            size="sm"
            variant={rightPanel === "ai" ? "primary" : "ghost"}
            onClick={() => setRightPanel(rightPanel === "ai" ? null : "ai")}
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Assist
          </Button>
          <Button
            size="sm"
            variant={rightPanel === "github" ? "primary" : "ghost"}
            onClick={() => setRightPanel(rightPanel === "github" ? null : "github")}
          >
            <GitBranch className="h-3.5 w-3.5" />
            GitHub
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* File Explorer */}
        <aside className="hidden w-52 shrink-0 flex-col border-r border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/60 p-2.5 sm:flex">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
            Projects Explorer
          </p>
          <div className="mb-2 flex gap-1">
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="new-file.ts"
              className="min-w-0 flex-1 rounded border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={handleCreateProjectFile}
              aria-label="Create project file"
              className="rounded border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-1.5 hover:border-[var(--tsos-accent)]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex-1 space-y-0.5 overflow-y-auto">
            {projectFiles.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => openInStudio(file.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs ${
                  activeFile?.id === file.id
                    ? "bg-[var(--tsos-accent)]/15 font-medium text-[var(--tsos-accent)]"
                    : "text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)]"
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{file.name}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Center Editor + Bottom Drawer */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Open Tabs */}
          <div className="flex items-center overflow-x-auto border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/40">
            {studioOpenFileIds.map((id) => {
              const file = vfsNodes.find((n) => n.id === id);
              if (!file) return null;
              const active = activeFile?.id === id;
              return (
                <div
                  key={id}
                  className={`flex items-center gap-2 border-r border-[var(--tsos-border)] px-3 py-1.5 text-xs transition-colors ${
                    active
                      ? "border-t-2 border-t-[var(--tsos-accent)] bg-[var(--tsos-surface)] font-semibold text-[var(--tsos-text-primary)]"
                      : "text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)]"
                  }`}
                >
                  <button type="button" onClick={() => openInStudio(id)} className="truncate">
                    {file.name}
                    {draftEdits[id] !== undefined ? " •" : ""}
                  </button>
                  <button
                    type="button"
                    title={`Close ${file.name}`}
                    aria-label={`Close ${file.name}`}
                    onClick={() => closeStudioTab(id)}
                    className="rounded p-0.5 opacity-75 transition-colors hover:bg-red-500/15 hover:text-[var(--tsos-status-error)] hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Monaco Canvas */}
          <div className="min-h-0 flex-1">
            {activeFile ? (
              <MonacoEditor
                height="100%"
                language={inferLanguage(activeFile.name)}
                theme={theme === "dark" ? "vs-dark" : "light"}
                value={currentContent}
                onChange={(val) =>
                  setDraftEdits((prev) => ({ ...prev, [activeFile.id]: val ?? "" }))
                }
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: "on",
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[var(--tsos-text-secondary)]">
                Select a file from Projects Explorer to edit.
              </div>
            )}
          </div>

          {/* Bottom Panels */}
          <div className="h-32 shrink-0 border-t border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70">
            <div className="flex items-center gap-4 border-b border-[var(--tsos-border)] px-3 py-1.5 text-[11px]">
              {(["output", "problems", "terminal"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBottomTab(t)}
                  className={`uppercase tracking-wider ${
                    bottomTab === t
                      ? "font-semibold text-[var(--tsos-accent)]"
                      : "text-[var(--tsos-text-secondary)]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="h-[calc(100%-30px)] overflow-y-auto p-3 font-mono text-xs text-[var(--tsos-text-secondary)]">
              {bottomTab === "output" && (
                <p>
                  [STARK Studio] Connected to local IndexedDB VFS. Use Save (button) to persist
                  changes across reloads.
                </p>
              )}
              {bottomTab === "problems" && <p>0 errors, 0 warnings in active local files.</p>}
              {bottomTab === "terminal" && (
                <p className="flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5 text-[var(--tsos-status-ok)]" />
                  Host shell execution is disabled by browser security policy. Use the Terminal
                  app for safe virtual VFS commands.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: AI Coding Assistant or GitHub */}
        {rightPanel && (
          <aside className="hidden w-64 shrink-0 flex-col gap-3 border-l border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/60 p-3.5 lg:flex">
            {rightPanel === "ai" ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">AI Coding Assistant</span>
                  <StatusBadge tone="warn" label="Unconfigured" />
                </div>
                <p className="text-xs leading-relaxed text-[var(--tsos-text-secondary)]">
                  Code explanation, diff generation, and refactoring require a configured server AI
                  provider (Gemini or OpenAI) in Phase 2.
                </p>
                <div className="rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] p-2.5 text-[11px] text-[var(--tsos-text-secondary)]">
                  Active buffer: <strong>{activeFile?.name ?? "None"}</strong>
                </div>
                <Button size="sm" variant="secondary" disabled>
                  <Play className="h-3.5 w-3.5" />
                  Analyze File (Requires Key)
                </Button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">GitHub Integration</span>
                  <StatusBadge tone="warn" label="Phase 4" />
                </div>
                <p className="text-xs leading-relaxed text-[var(--tsos-text-secondary)]">
                  Repository cloning, branch switching, and PR workflows require OAuth scopes in
                  Phase 4. Local edits remain safe inside your browser VFS.
                </p>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
