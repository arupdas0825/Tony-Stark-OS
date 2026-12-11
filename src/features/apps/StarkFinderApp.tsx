"use client";

import { useMemo, useRef, useState } from "react";
import {
  Clock,
  Download,
  FileText,
  Folder,
  FolderPlus,
  Grid,
  Home,
  Image as ImageIcon,
  List,
  RotateCcw,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { Button, ContextMenu, EmptyState, SearchInput, type DropdownMenuItem } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import { useWindowStore } from "@/features/windows/window-store";
import {
  VFS_DESKTOP_ID,
  VFS_DOCUMENTS_ID,
  VFS_DOWNLOADS_ID,
  VFS_HOME_ID,
  VFS_IMAGES_ID,
  VFS_PROJECTS_ID,
  VFS_VIDEOS_ID,
  type VfsNode,
} from "@/lib/contracts/vfs";

type SidebarView =
  | { type: "folder"; id: string; label: string }
  | { type: "favorites"; label: string }
  | { type: "recent"; label: string }
  | { type: "trash"; label: string };

const SIDEBAR_ITEMS: readonly SidebarView[] = [
  { type: "folder", id: VFS_HOME_ID, label: "Home" },
  { type: "folder", id: VFS_DESKTOP_ID, label: "Desktop" },
  { type: "folder", id: VFS_DOCUMENTS_ID, label: "Documents" },
  { type: "folder", id: VFS_DOWNLOADS_ID, label: "Downloads" },
  { type: "folder", id: VFS_IMAGES_ID, label: "Images" },
  { type: "folder", id: VFS_VIDEOS_ID, label: "Videos" },
  { type: "folder", id: VFS_PROJECTS_ID, label: "Projects" },
  { type: "favorites", label: "Favorites" },
  { type: "recent", label: "Recent Files" },
  { type: "trash", label: "Trash" },
];

export function StarkFinderApp() {
  const target = useWorkspaceStore((s) => s.finderTarget);
  const [previous, setPrevious] = useState<typeof target>(null);
  const nodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const createFolder = useWorkspaceDataStore((s) => s.createFolder);
  const createFile = useWorkspaceDataStore((s) => s.createFile);
  const renameVfsNode = useWorkspaceDataStore((s) => s.renameVfsNode);
  const moveVfsNode = useWorkspaceDataStore((s) => s.moveVfsNode);
  const toggleStarVfsNode = useWorkspaceDataStore((s) => s.toggleStarVfsNode);
  const trashVfsNode = useWorkspaceDataStore((s) => s.trashVfsNode);
  const restoreVfsNode = useWorkspaceDataStore((s) => s.restoreVfsNode);
  const deleteVfsNodePermanently = useWorkspaceDataStore((s) => s.deleteVfsNodePermanently);
  const openInStudio = useWorkspaceDataStore((s) => s.openInStudio);

  const activeWorkspace = useWorkspaceStore((s) => s.prefs.activeWorkspace);
  const setPreviewImageNodeId = useWorkspaceStore((s) => s.setPreviewImageNodeId);
  const openApp = useWindowStore((s) => s.openApp);

  const [view, setView] = useState<SidebarView>({ type: "folder", id: VFS_DOCUMENTS_ID, label: "Documents" });
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "updated" | "size">("name");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const [ctx, setCtx] = useState<{ open: boolean; x: number; y: number; node: VfsNode | null }>({
    open: false,
    x: 0,
    y: 0,
    node: null,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const visibleNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list: VfsNode[] = [];

    if (view.type === "trash") {
      list = nodes.filter((n) => n.trashed);
    } else if (view.type === "favorites") {
      list = nodes.filter((n) => !n.trashed && n.starred);
    } else if (view.type === "recent") {
      list = nodes
        .filter((n) => !n.trashed && n.kind === "file")
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 12);
    } else {
      list = nodes.filter((n) => !n.trashed && n.parentId === view.id);
    }

    if (q) {
      list = nodes.filter((n) => !n.trashed && n.name.toLowerCase().includes(q));
    }

    return [...list].sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
      if (sortBy === "size") return b.size - a.size;
      if (sortBy === "updated") return b.updatedAt.localeCompare(a.updatedAt);
      return a.name.localeCompare(b.name);
    });
  }, [nodes, view, search, sortBy]);

  if (target && target !== previous) {
    setPrevious(target);
    const node = nodes.find((item) => item.id === target.id && !item.trashed);
    const folder = node?.kind === "folder" ? node : nodes.find((item) => item.id === node?.parentId);
    if (folder) {
      setView({ type: "folder", id: folder.id, label: folder.name });
      setSelectedId(node?.kind === "file" ? node.id : null);
      setSearch("");
    }
  }

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? null;

  const breadcrumbs = useMemo(() => {
    if (view.type !== "folder") return [{ id: view.type, label: view.label }];
    const chain: { id: string; label: string }[] = [];
    let current = nodes.find((n) => n.id === view.id);
    const visited = new Set<string>();
    while (current && !visited.has(current.id)) {
      visited.add(current.id);
      chain.unshift({ id: current.id, label: current.name });
      current = current.parentId ? nodes.find((n) => n.id === current?.parentId) : undefined;
    }
    return chain;
  }, [nodes, view]);

  const nodeInteractions = (node: VfsNode) => ({
    tabIndex: 0,
    draggable: !node.trashed && !node.systemFolder,
    onDragStart: (event: React.DragEvent) => {
      event.dataTransfer.setData("application/x-tsos-node", node.id);
      event.dataTransfer.effectAllowed = "move";
    },
    onDragOver: (event: React.DragEvent) => {
      if (node.kind === "folder" && !node.trashed && event.dataTransfer.types.includes("application/x-tsos-node")) event.preventDefault();
    },
    onDrop: (event: React.DragEvent) => {
      if (node.kind !== "folder" || node.trashed) return;
      const source = event.dataTransfer.getData("application/x-tsos-node");
      if (source) { event.preventDefault(); moveVfsNode(source, node.id); }
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.target !== event.currentTarget) return;
      if (event.key === "Enter") { event.preventDefault(); handleOpenNode(node); }
      if (event.key === " ") { event.preventDefault(); setSelectedId(node.id); }
    },
  });

  const handleOpenNode = (node: VfsNode) => {
    if (node.trashed) return;
    if (node.kind === "folder") {
      setView({ type: "folder", id: node.id, label: node.name });
      setSelectedId(null);
      return;
    }
    if (node.mimeType.startsWith("image/")) {
      setPreviewImageNodeId(node.id);
      openApp("image-viewer", activeWorkspace);
      return;
    }
    if (
      node.name.endsWith(".ts") ||
      node.name.endsWith(".tsx") ||
      node.name.endsWith(".js") ||
      node.name.endsWith(".json") ||
      node.name.endsWith(".css") ||
      node.name.endsWith(".md") ||
      node.name.endsWith(".txt")
    ) {
      openInStudio(node.id);
      openApp("studio", activeWorkspace);
    }
  };

  const handleDownloadNode = (node: VfsNode) => {
    if (node.kind === "folder") return;
    const href =
      node.dataUrl ??
      URL.createObjectURL(new Blob([node.content ?? ""], { type: node.mimeType || "text/plain" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = node.name;
    a.click();
    if (!node.dataUrl) URL.revokeObjectURL(href);
  };

  const handleUploadFiles = (files: FileList | null) => {
    if (!files || view.type !== "folder") return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      if (file.type.startsWith("image/") || file.type === "application/pdf") {
        reader.onload = () => {
          createFile(view.id, file.name, "", file.type, String(reader.result ?? ""));
        };
        reader.readAsDataURL(file);
      } else {
        reader.onload = () => {
          createFile(view.id, file.name, String(reader.result ?? ""), file.type || "text/plain");
        };
        reader.readAsText(file);
      }
    });
  };

  const ctxItems: DropdownMenuItem[] = ctx.node
    ? (() => {
        const target = ctx.node;
        if (target.trashed) {
          return [
            {
              id: "restore",
              label: "Restore from Trash",
              onSelect: () => restoreVfsNode(target.id),
            },
            {
              id: "perm-del",
              label: "Delete Permanently",
              danger: true,
              onSelect: () => deleteVfsNodePermanently(target.id),
            },
          ];
        }
        return [
          {
            id: "open",
            label: target.kind === "folder" ? "Open Folder" : "Open in Studio / Viewer",
            onSelect: () => handleOpenNode(target),
          },
          {
            id: "rename",
            label: "Rename",
            disabled: Boolean(target.systemFolder),
            onSelect: () => {
              setRenamingId(target.id);
              setRenameText(target.name);
            },
          },
          {
            id: "star",
            label: target.starred ? "Remove from Favorites" : "Add to Favorites",
            onSelect: () => toggleStarVfsNode(target.id),
          },
          ...(target.kind === "file"
            ? [
                {
                  id: "download",
                  label: "Download Copy",
                  onSelect: () => handleDownloadNode(target),
                },
                {
                  id: "move-docs",
                  label: "Move to Documents",
                  dividerBefore: true,
                  onSelect: () => moveVfsNode(target.id, VFS_DOCUMENTS_ID),
                },
                {
                  id: "move-proj",
                  label: "Move to Projects",
                  onSelect: () => moveVfsNode(target.id, VFS_PROJECTS_ID),
                },
              ]
            : []),
          {
            id: "trash",
            label: "Move to Trash",
            danger: true,
            dividerBefore: true,
            disabled: Boolean(target.systemFolder),
            onSelect: () => trashVfsNode(target.id),
          },
        ];
      })()
    : [];

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] md:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-row gap-1 overflow-x-auto border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-2.5 md:w-48 md:flex-col md:border-b-0 md:border-r">
        {SIDEBAR_ITEMS.map((item) => {
          const active =
            (item.type === "folder" && view.type === "folder" && item.id === view.id) ||
            (item.type !== "folder" && item.type === view.type);
          const Icon =
            item.type === "favorites"
              ? Star
              : item.type === "recent"
                ? Clock
                : item.type === "trash"
                  ? Trash2
                  : item.id === VFS_HOME_ID
                    ? Home
                    : item.id === VFS_IMAGES_ID
                      ? ImageIcon
                      : Folder;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setView(item);
                setSearch("");
                setSelectedId(null);
              }}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                active
                  ? "bg-[var(--tsos-accent)]/15 text-[var(--tsos-accent)]"
                  : "text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main Browser Pane */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tsos-border)] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1 text-xs">
            {breadcrumbs.map((crumb, idx) => (
              <span key={crumb.id} className="flex items-center gap-1">
                {idx > 0 && <span className="text-[var(--tsos-text-secondary)]">/</span>}
                <button
                  type="button"
                  onClick={() => {
                    if (view.type === "folder") {
                      setView({ type: "folder", id: crumb.id, label: crumb.label });
                    }
                  }}
                  className="rounded px-1.5 py-0.5 font-medium hover:bg-[var(--tsos-glass-highlight)]"
                >
                  {crumb.label}
                </button>
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search files..."
              className="w-44"
            />
            <select
              aria-label="Sort files"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "name" | "updated" | "size")}
              className="rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-2 py-1.5 text-xs"
            >
              <option value="name">Sort: Name</option>
              <option value="updated">Sort: Modified</option>
              <option value="size">Sort: Size</option>
            </select>

            {view.type === "folder" && (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => createFolder(view.id, "New Folder")}
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                  New Folder
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => handleUploadFiles(e.target.files)}
                />
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                </Button>
              </>
            )}

            <div className="flex rounded-lg border border-[var(--tsos-border)] p-0.5">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setLayout("grid")}
                className={`rounded p-1 ${layout === "grid" ? "bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]" : ""}`}
              >
                <Grid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setLayout("list")}
                className={`rounded p-1 ${layout === "list" ? "bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]" : ""}`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* File Area + Info Inspector */}
        <div className="flex min-h-0 flex-1">
          <div className="flex-1 overflow-y-auto p-4">
            {visibleNodes.length === 0 ? (
              <EmptyState
                title="Folder is empty"
                description="Create a folder, upload a file from your browser, or switch sidebar locations."
              />
            ) : layout === "grid" ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {visibleNodes.map((node) => {
                  const isSel = selectedId === node.id;
                  return (
                    <div
                      key={node.id}
                      {...nodeInteractions(node)}
                      onClick={() => setSelectedId(node.id)}
                      onDoubleClick={() => handleOpenNode(node)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setSelectedId(node.id);
                        setCtx({ open: true, x: e.clientX, y: e.clientY, node });
                      }}
                      className={`group flex cursor-pointer flex-col items-center rounded-xl border p-3 text-center transition-colors ${
                        isSel
                          ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                          : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]/70 hover:border-[var(--tsos-border-strong)]"
                      }`}
                    >
                      {node.kind === "folder" ? (
                        <Folder className="h-10 w-10 text-[var(--tsos-accent)]" />
                      ) : node.mimeType.startsWith("image/") && node.dataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={node.dataUrl}
                          alt={node.name}
                          className="h-10 w-14 rounded object-cover"
                        />
                      ) : (
                        <FileText className="h-10 w-10 text-[var(--tsos-text-secondary)]" />
                      )}

                      {renamingId === node.id ? (
                        <input
                          type="text"
                          autoFocus
                          value={renameText}
                          onChange={(e) => setRenameText(e.target.value)}
                          onBlur={() => {
                            renameVfsNode(node.id, renameText);
                            setRenamingId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              renameVfsNode(node.id, renameText);
                              setRenamingId(null);
                            }
                          }}
                          className="mt-2 w-full rounded border border-[var(--tsos-accent)] bg-[var(--tsos-surface)] px-1.5 py-0.5 text-center text-xs"
                        />
                      ) : (
                        <span className="mt-2 w-full truncate text-xs font-medium">{node.name}</span>
                      )}
                      <span className="mt-0.5 text-[10px] text-[var(--tsos-text-secondary)]">
                        {node.kind === "folder" ? "Folder" : `${node.size} B`}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--tsos-border)] text-[var(--tsos-text-secondary)]">
                  <tr>
                    <th className="py-2 font-medium">Name</th>
                    <th className="py-2 font-medium">Type</th>
                    <th className="py-2 font-medium">Size</th>
                    <th className="py-2 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--tsos-border)]">
                  {visibleNodes.map((node) => (
                    <tr
                      key={node.id}
                      {...nodeInteractions(node)}
                      onClick={() => setSelectedId(node.id)}
                      onDoubleClick={() => handleOpenNode(node)}
                      className={`cursor-pointer ${
                        selectedId === node.id ? "bg-[var(--tsos-accent)]/12" : "hover:bg-[var(--tsos-glass-highlight)]"
                      }`}
                    >
                      <td className="flex items-center gap-2 py-2 font-medium">
                        {node.kind === "folder" ? (
                          <Folder className="h-4 w-4 text-[var(--tsos-accent)]" />
                        ) : (
                          <FileText className="h-4 w-4 text-[var(--tsos-text-secondary)]" />
                        )}
                        {node.name}
                      </td>
                      <td className="py-2 text-[var(--tsos-text-secondary)]">{node.mimeType}</td>
                      <td className="py-2 text-[var(--tsos-text-secondary)]">
                        {node.kind === "folder" ? "—" : `${node.size} B`}
                      </td>
                      <td className="py-2">
                        {node.trashed ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              restoreVfsNode(node.id);
                            }}
                            className="inline-flex items-center gap-1 text-[var(--tsos-accent)] hover:underline"
                          >
                            <RotateCcw className="h-3 w-3" /> Restore
                          </button>
                        ) : (
                          !node.systemFolder && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                trashVfsNode(node.id);
                              }}
                              className="text-[var(--tsos-status-error)] hover:underline"
                            >
                              Trash
                            </button>
                          )
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* File Inspector Panel */}
          {selectedNode && (
            <aside className="hidden w-64 shrink-0 flex-col gap-3 border-l border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/50 p-4 lg:flex">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                Inspector
              </p>
              <p className="break-all text-sm font-semibold">{selectedNode.name}</p>
              <div className="space-y-1 text-xs text-[var(--tsos-text-secondary)]">
                <p>Type: {selectedNode.mimeType}</p>
                <p>Size: {selectedNode.kind === "folder" ? "Directory" : `${selectedNode.size} bytes`}</p>
                <p>Updated: {new Date(selectedNode.updatedAt).toLocaleString()}</p>
              </div>

              {selectedNode.kind === "file" && selectedNode.content && (
                <pre className="max-h-40 overflow-auto rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] p-2 font-mono text-[11px]">
                  {selectedNode.content.slice(0, 400)}
                </pre>
              )}

              <div className="mt-auto flex flex-col gap-2">
                {selectedNode.kind === "file" && !selectedNode.trashed && (
                  <>
                    <Button size="sm" variant="primary" onClick={() => handleOpenNode(selectedNode)}>
                      Open
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleDownloadNode(selectedNode)}
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </Button>
                  </>
                )}
                {!selectedNode.systemFolder && !selectedNode.trashed && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => trashVfsNode(selectedNode.id)}
                  >
                    Move to Trash
                  </Button>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>

      <ContextMenu
        open={ctx.open}
        x={ctx.x}
        y={ctx.y}
        items={ctxItems}
        onClose={() => setCtx({ open: false, x: 0, y: 0, node: null })}
      />
    </div>
  );
}
