"use client";

import { useState } from "react";
import { FileEdit, Inbox, Send, Sparkles, Star, Trash2 } from "lucide-react";
import { Button, EmptyState, ModalDialog, SearchInput, StatusBadge, useToastStore } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import type { MailFolder } from "@/lib/contracts/apps-data";

const FOLDERS: readonly { id: MailFolder; label: string; icon: typeof Inbox }[] = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "starred", label: "Starred", icon: Star },
  { id: "drafts", label: "Drafts", icon: FileEdit },
  { id: "sent", label: "Sent", icon: Send },
  { id: "trash", label: "Trash", icon: Trash2 },
];

export function StarkMailApp() {
  const mail = useWorkspaceDataStore((s) => s.mail);
  const saveDraft = useWorkspaceDataStore((s) => s.saveDraft);
  const toggleStarMail = useWorkspaceDataStore((s) => s.toggleStarMail);
  const markMailRead = useWorkspaceDataStore((s) => s.markMailRead);
  const moveMailToTrash = useWorkspaceDataStore((s) => s.moveMailToTrash);
  const pushToast = useToastStore((s) => s.pushToast);

  const [folder, setFolder] = useState<MailFolder>("inbox");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(mail[0]?.id ?? "");
  const [composeOpen, setComposeOpen] = useState(false);
  const [draftId, setDraftId] = useState<string | undefined>(undefined);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const visible = mail.filter((m) => {
    const folderMatch = folder === "starred" ? m.starred && m.folder !== "trash" : m.folder === folder;
    const q = search.trim().toLowerCase();
    const qMatch =
      !q ||
      m.subject.toLowerCase().includes(q) ||
      m.from.toLowerCase().includes(q) ||
      m.body.toLowerCase().includes(q);
    return folderMatch && qMatch;
  });

  const selected = mail.find((m) => m.id === selectedId) ?? visible[0] ?? null;

  const openCompose = (existingDraftId?: string) => {
    if (existingDraftId) {
      const d = mail.find((m) => m.id === existingDraftId);
      if (d) {
        setDraftId(d.id);
        setTo(d.to);
        setSubject(d.subject);
        setBody(d.body);
      }
    } else {
      setDraftId(undefined);
      setTo("");
      setSubject("");
      setBody("");
    }
    setComposeOpen(true);
  };

  const handleSaveDraft = () => {
    const saved = saveDraft({ id: draftId, to, subject, body });
    setSelectedId(saved.id);
    setFolder("drafts");
    setComposeOpen(false);
    pushToast({ title: "Draft Saved Locally", message: saved.subject, tone: "success" });
  };

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] md:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-3 md:w-52 md:border-b-0 md:border-r">
        <Button variant="primary" size="sm" onClick={() => openCompose()} className="mb-3 w-full">
          <FileEdit className="h-3.5 w-3.5" />
          Compose Draft
        </Button>

        <div className="flex flex-row gap-1 overflow-x-auto md:flex-col">
          {FOLDERS.map((f) => {
            const Icon = f.icon;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFolder(f.id)}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  folder === f.id
                    ? "bg-[var(--tsos-accent)]/15 text-[var(--tsos-accent)]"
                    : "text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-auto hidden pt-4 md:block">
          <StatusBadge tone="warn" label="Gmail Not Connected" />
          <p className="mt-1.5 text-[10px] text-[var(--tsos-text-secondary)]">
            Showing labeled sample inbox messages and local drafts.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col md:flex-row">
        <div className="flex w-full flex-col border-b border-[var(--tsos-border)] md:w-72 md:border-b-0 md:border-r">
          <div className="border-b border-[var(--tsos-border)] p-2.5">
            <SearchInput value={search} onChange={setSearch} placeholder="Search mail..." />
          </div>
          <div className="max-h-48 flex-1 divide-y divide-[var(--tsos-border)] overflow-y-auto md:max-h-none">
            {visible.length === 0 ? (
              <div className="p-4 text-center text-xs text-[var(--tsos-text-secondary)]">
                No messages in {folder}.
              </div>
            ) : (
              visible.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(msg.id);
                    markMailRead(msg.id);
                  }}
                  className={`flex w-full flex-col gap-1 p-3 text-left transition-colors ${
                    selected?.id === msg.id
                      ? "bg-[var(--tsos-accent)]/12"
                      : "hover:bg-[var(--tsos-glass-highlight)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold">{msg.from}</span>
                    <span className="text-[10px] text-[var(--tsos-text-secondary)]">
                      {msg.timestamp}
                    </span>
                  </div>
                  <p className="truncate text-xs font-medium">{msg.subject}</p>
                  <p className="truncate text-[11px] text-[var(--tsos-text-secondary)]">
                    {msg.preview}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-5">
          {selected ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--tsos-border)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{selected.subject}</h2>
                    {selected.isSample && <StatusBadge tone="neutral" label="Sample Data" />}
                  </div>
                  <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
                    From: {selected.from} · To: {selected.to}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleStarMail(selected.id)}
                    aria-label="Star message"
                  >
                    <Star
                      className={`h-4 w-4 ${selected.starred ? "fill-[var(--tsos-gold)] text-[var(--tsos-gold)]" : ""}`}
                    />
                  </Button>
                  {selected.folder === "drafts" && (
                    <Button size="sm" variant="secondary" onClick={() => openCompose(selected.id)}>
                      Edit Draft
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => moveMailToTrash(selected.id)}
                    aria-label="Move to trash"
                  >
                    <Trash2 className="h-4 w-4 text-[var(--tsos-status-error)]" />
                  </Button>
                </div>
              </div>
              <div className="mt-4 flex-1 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed">
                {selected.body}
              </div>
            </>
          ) : (
            <EmptyState
              title="No message selected"
              description="Select a message or compose a local draft."
            />
          )}
        </div>
      </div>

      <ModalDialog
        open={composeOpen}
        title="Compose Local Draft"
        description="External delivery requires Phase 4 Gmail OAuth. Save drafts locally without sending."
        onClose={() => setComposeOpen(false)}
      >
        <div className="space-y-3">
          <input
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Recipient (e.g. team@example.com)"
            className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
          />
          <textarea
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write message..."
            className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--tsos-text-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--tsos-gold)]" />
              AI Draft Assist requires Phase 2 provider key
            </span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={handleSaveDraft}>
                Save Local Draft
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled
                title="Sending real emails requires Gmail integration (Phase 4)"
              >
                Send (Requires Gmail OAuth)
              </Button>
            </div>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
