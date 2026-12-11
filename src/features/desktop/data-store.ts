import { create } from "zustand";
import type {
  ActivityAuditEntry,
  AssistantThread,
  AutomationWorkflow,
  CalendarEvent,
  ClipboardEntry,
  MailMessage,
  MeetingSession,
  MemoryEntry,
  NotificationItem,
  SmartNote,
  TaskItem,
  VisionAnalysisItem,
  WorkflowRunLog,
} from "@/lib/contracts/apps-data";
import { VFS_PROJECTS_ID, type VfsNode } from "@/lib/contracts/vfs";
import { loadVfsNodes, resetVfsNodes, saveVfsNodes } from "@/lib/storage/indexeddb";
import { loadLocalJson, saveLocalJson } from "@/lib/storage/workspace-storage";

const KEYS = {
  notes: "tsos.data.notes.v1",
  events: "tsos.data.events.v1",
  tasks: "tsos.data.tasks.v1",
  mail: "tsos.data.mail.v1",
  memories: "tsos.data.memories.v1",
  workflows: "tsos.data.workflows.v1",
  workflowRuns: "tsos.data.workflow_runs.v1",
  meetings: "tsos.data.meetings.v1",
  vision: "tsos.data.vision.v1",
  threads: "tsos.data.assistant_threads.v1",
  notifications: "tsos.data.notifications.v1",
  audit: "tsos.data.audit.v1",
  clipboard: "tsos.data.clipboard.v1",
  clipboardEnabled: "tsos.data.clipboard_enabled.v1",
  browserHistory: "tsos.data.browser_history.v1",
  browserBookmarks: "tsos.data.browser_bookmarks.v1",
};

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function nowIso(): string {
  return new Date().toISOString();
}

const SEED_NOTES: SmartNote[] = [
  {
    id: "note-welcome",
    title: "TSOS Workspace Architecture",
    category: "Engineering",
    pinned: true,
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: "2026-12-01T09:00:00.000Z",
    content: `# TONY STARK OS — Engineering Notes

- **Local-First Mode:** Notes, VFS files, calendar items, and preferences persist in browser storage.
- **Voice Profiles:** JARVIS, ULTRON, FRIDAY, and EDITH are independent from your custom assistant name.
- **Next Phase:** Server authentication, PostgreSQL/pgvector, and live Gemini + ElevenLabs adapters.`,
  },
  {
    id: "note-sprint",
    title: "Frontend Interface Checklist",
    category: "Work",
    pinned: false,
    createdAt: "2026-12-02T14:30:00.000Z",
    updatedAt: "2026-12-02T14:30:00.000Z",
    content: `## Verification Targets
1. Window dragging, resizing, snapping, and workspace switching
2. Spotlight universal search via \`Cmd/Ctrl + K\`
3. STARK Studio Monaco editing synced to VFS`,
  },
];

const SEED_EVENTS: CalendarEvent[] = [
  {
    id: "evt-1",
    title: "TSOS Interface Review",
    date: todayIsoDate(),
    startTime: "10:00",
    endTime: "11:00",
    category: "Engineering",
    location: "Studio Workspace",
    notes: "Review window management, ARC Core states, and responsive breakpoints.",
  },
  {
    id: "evt-2",
    title: "Architecture Deep Work",
    date: todayIsoDate(),
    startTime: "14:00",
    endTime: "16:00",
    category: "Focus",
    notes: "Local-only scheduled focus block.",
  },
];

const SEED_TASKS: TaskItem[] = [
  {
    id: "task-1",
    title: "Customize assistant name & voice profile in Settings",
    dueDate: todayIsoDate(),
    completed: false,
    priority: "high",
    reminderEnabled: true,
  },
  {
    id: "task-2",
    title: "Explore arc-core.ts inside STARK Studio",
    dueDate: todayIsoDate(),
    completed: false,
    priority: "medium",
    reminderEnabled: false,
  },
];

const SEED_MAIL: MailMessage[] = [
  {
    id: "mail-1",
    folder: "inbox",
    from: "tsos-system@local.sample",
    to: "workspace@local.sample",
    subject: "[Sample] Welcome to STARK Mail Prototype",
    preview: "Local draft editing is active. External SMTP/Gmail delivery requires Phase 4.",
    body: `Hello,

This is a clearly labeled sample inbox message inside TONY STARK OS.

- You can compose and save local drafts in the Drafts folder.
- Sending real external emails is intentionally disabled until Gmail / OAuth integration is configured.`,
    timestamp: "09:15 AM",
    starred: true,
    unread: true,
    isSample: true,
  },
  {
    id: "mail-2",
    folder: "inbox",
    from: "design-system@local.sample",
    to: "workspace@local.sample",
    subject: "[Sample] Spatial Design Tokens & Contrast Guidelines",
    preview: "Dark (#080B12) and Light mode palettes calibrated for translucent surfaces.",
    body: `Sample Notice:

All glass panels, window frames, and ARC Core indicators obey WCAG contrast guidelines and reduced-motion preferences.`,
    timestamp: "Yesterday",
    starred: false,
    unread: false,
    isSample: true,
  },
];

const SEED_WORKFLOWS: AutomationWorkflow[] = [
  {
    id: "wf-morning-focus",
    name: "Morning Focus Routine",
    description: "Enable Focus Mode and open STARK Briefing (Local Preview).",
    enabled: true,
    trigger: "Manual / Daily 08:30 AM (Preview)",
    condition: "Workspace = Active Desktop",
    action: "Enable Focus Mode + Open Briefing",
  },
  {
    id: "wf-dev-workspace",
    name: "Developer Launchpad",
    description: "Prepare STARK Studio and Terminal together.",
    enabled: false,
    trigger: "Shortcut Trigger",
    condition: "Projects folder present in VFS",
    action: "Open STARK Studio + Virtual Terminal",
  },
];

const SEED_MEETINGS: MeetingSession[] = [
  {
    id: "mtg-sample-1",
    title: "[Sample] TSOS Architecture Sync",
    createdAt: "2026-12-02T11:00:00.000Z",
    durationSeconds: 1840,
    consentGranted: true,
    isSample: true,
    transcript: `[Sample Transcript — External STT not configured]
00:01 Speaker 1: Let's keep Phase 1 strictly local-first without requiring API keys.
00:18 Speaker 2: Agreed. All four voice profiles must stay independent from the custom assistant name.`,
    summary:
      "Sample summary: Confirmed local-first frontend architecture, IndexedDB VFS storage, and explicit provider status labeling.",
    actionItems: [
      "Verify theme persistence across page reload",
      "Ensure virtual terminal restricts host shell execution",
    ],
  },
];

const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-welcome",
    title: "TSOS Local Workspace Ready",
    body: "Running in local-first prototype mode. No external API keys required.",
    source: "system",
    createdAt: nowIso(),
    read: false,
  },
  {
    id: "notif-shortcut",
    title: "Quick Tip: Universal Search",
    body: "Press Ctrl/Cmd + K anytime to launch Spotlight across apps, files, and notes.",
    source: "assistant",
    createdAt: nowIso(),
    read: false,
  },
];

export interface BrowserBookmark {
  id: string;
  title: string;
  url: string;
}

const SEED_BOOKMARKS: BrowserBookmark[] = [
  { id: "bm-1", title: "Next.js Docs", url: "https://nextjs.org/docs" },
  { id: "bm-2", title: "MDN Web Docs", url: "https://developer.mozilla.org" },
  { id: "bm-3", title: "Wikipedia", url: "https://en.wikipedia.org" },
  { id: "bm-4", title: "TypeScript", url: "https://www.typescriptlang.org" },
];

export interface WorkspaceDataStore {
  hydrated: boolean;
  vfsNodes: VfsNode[];
  notes: SmartNote[];
  events: CalendarEvent[];
  tasks: TaskItem[];
  mail: MailMessage[];
  memories: MemoryEntry[];
  workflows: AutomationWorkflow[];
  workflowRuns: WorkflowRunLog[];
  meetings: MeetingSession[];
  visionHistory: VisionAnalysisItem[];
  threads: AssistantThread[];
  activeThreadId: string;
  notifications: NotificationItem[];
  auditLog: ActivityAuditEntry[];
  clipboardEnabled: boolean;
  clipboardHistory: ClipboardEntry[];
  browserBookmarks: BrowserBookmark[];
  browserHistory: string[];
  studioOpenFileIds: string[];
  studioActiveFileId: string | null;

  hydrate: () => Promise<void>;
  logAudit: (actor: string, action: string, target: string) => void;
  pushNotification: (item: Omit<NotificationItem, "id" | "createdAt" | "read">) => void;
  markNotificationRead: (id: string) => void;
  clearNotification: (id: string) => void;
  clearAllNotifications: () => void;

  // VFS operations
  createFolder: (parentId: string, name: string) => VfsNode;
  createFile: (parentId: string, name: string, content: string, mimeType?: string, dataUrl?: string) => VfsNode;
  updateFileContent: (id: string, content: string) => void;
  renameVfsNode: (id: string, newName: string) => void;
  moveVfsNode: (id: string, targetParentId: string) => void;
  toggleStarVfsNode: (id: string) => void;
  trashVfsNode: (id: string) => void;
  restoreVfsNode: (id: string) => void;
  deleteVfsNodePermanently: (id: string) => void;
  emptyTrash: () => void;

  // Studio tabs
  openInStudio: (fileId: string) => void;
  closeStudioTab: (fileId: string) => void;

  // Notes
  saveNote: (note: Partial<SmartNote> & { id?: string }) => SmartNote;
  deleteNote: (id: string) => void;

  // Calendar & Tasks
  addEvent: (event: Omit<CalendarEvent, "id">) => void;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  addTask: (task: Omit<TaskItem, "id">) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  // Mail
  saveDraft: (draft: { id?: string; to: string; subject: string; body: string }) => MailMessage;
  toggleStarMail: (id: string) => void;
  markMailRead: (id: string) => void;
  moveMailToTrash: (id: string) => void;

  // Memory
  addMemory: (entry: Omit<MemoryEntry, "id" | "createdAt" | "updatedAt">) => void;
  updateMemory: (id: string, text: string) => void;
  deleteMemory: (id: string) => void;
  clearAllMemories: () => void;

  // Workflows
  saveWorkflow: (wf: Partial<AutomationWorkflow> & { name: string; trigger: string; condition: string; action: string }) => void;
  toggleWorkflow: (id: string) => void;
  runWorkflowPreview: (id: string) => WorkflowRunLog;

  // Meetings & Vision
  addMeeting: (session: Omit<MeetingSession, "id" | "createdAt">) => void;
  addVisionAnalysis: (item: Omit<VisionAnalysisItem, "id" | "createdAt">) => void;

  // Assistant Threads
  createThread: () => string;
  setActiveThread: (id: string) => void;
  appendThreadMessage: (threadId: string, msg: Omit<AssistantThread["messages"][number], "id" | "timestamp">) => void;
  deleteThread: (id: string) => void;

  // Clipboard & Browser
  setClipboardEnabled: (enabled: boolean) => void;
  addClipboardItem: (text: string, source?: string) => void;
  clearClipboard: () => void;
  addBrowserHistory: (url: string) => void;
  addBrowserBookmark: (title: string, url: string) => void;

  // Export & Full Local Reset
  exportWorkspaceJson: () => string;
  resetAllLocalData: () => Promise<void>;
}

const DEFAULT_THREAD: AssistantThread = {
  id: "thread-default",
  title: "Workspace Console",
  updatedAt: nowIso(),
  messages: [
    {
      id: "msg-welcome",
      role: "assistant",
      isDemo: true,
      timestamp: nowIso(),
      content:
        "Local Workspace Console active. No external AI API key is configured, so responses run in Local Demo Mode. Try asking me to open Notes, Calculator, STARK Studio, Finder, or switch theme to light/dark.",
    },
  ],
};

export const useWorkspaceDataStore = create<WorkspaceDataStore>((set, get) => ({
  hydrated: false,
  vfsNodes: [],
  notes: SEED_NOTES,
  events: SEED_EVENTS,
  tasks: SEED_TASKS,
  mail: SEED_MAIL,
  memories: [],
  workflows: SEED_WORKFLOWS,
  workflowRuns: [],
  meetings: SEED_MEETINGS,
  visionHistory: [],
  threads: [DEFAULT_THREAD],
  activeThreadId: DEFAULT_THREAD.id,
  notifications: SEED_NOTIFICATIONS,
  auditLog: [],
  clipboardEnabled: false,
  clipboardHistory: [],
  browserBookmarks: SEED_BOOKMARKS,
  browserHistory: ["tsos://home"],
  studioOpenFileIds: ["vfs-proj-arc", "vfs-proj-manifest"],
  studioActiveFileId: "vfs-proj-arc",

  hydrate: async () => {
    const vfsNodes = await loadVfsNodes();
    const threads = loadLocalJson<AssistantThread[]>(KEYS.threads, [DEFAULT_THREAD]);
    const activeThreadId = threads[0]?.id ?? DEFAULT_THREAD.id;

    set({
      hydrated: true,
      vfsNodes,
      notes: loadLocalJson(KEYS.notes, SEED_NOTES),
      events: loadLocalJson(KEYS.events, SEED_EVENTS),
      tasks: loadLocalJson(KEYS.tasks, SEED_TASKS),
      mail: loadLocalJson(KEYS.mail, SEED_MAIL),
      memories: loadLocalJson(KEYS.memories, []),
      workflows: loadLocalJson(KEYS.workflows, SEED_WORKFLOWS),
      workflowRuns: loadLocalJson(KEYS.workflowRuns, []),
      meetings: loadLocalJson(KEYS.meetings, SEED_MEETINGS),
      visionHistory: loadLocalJson(KEYS.vision, []),
      threads: threads.length > 0 ? threads : [DEFAULT_THREAD],
      activeThreadId,
      notifications: loadLocalJson(KEYS.notifications, SEED_NOTIFICATIONS),
      auditLog: loadLocalJson(KEYS.audit, []),
      clipboardEnabled: loadLocalJson(KEYS.clipboardEnabled, false),
      clipboardHistory: loadLocalJson(KEYS.clipboard, []),
      browserBookmarks: loadLocalJson(KEYS.browserBookmarks, SEED_BOOKMARKS),
      browserHistory: loadLocalJson(KEYS.browserHistory, ["tsos://home"]),
    });
  },

  logAudit: (actor, action, target) => {
    const entry: ActivityAuditEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor,
      action,
      target,
      timestamp: nowIso(),
    };
    const next = [entry, ...get().auditLog].slice(0, 80);
    saveLocalJson(KEYS.audit, next);
    set({ auditLog: next });
  },

  pushNotification: (item) => {
    const entry: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: nowIso(),
      read: false,
    };
    const next = [entry, ...get().notifications].slice(0, 40);
    saveLocalJson(KEYS.notifications, next);
    set({ notifications: next });
  },

  markNotificationRead: (id) => {
    const next = get().notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveLocalJson(KEYS.notifications, next);
    set({ notifications: next });
  },

  clearNotification: (id) => {
    const next = get().notifications.filter((n) => n.id !== id);
    saveLocalJson(KEYS.notifications, next);
    set({ notifications: next });
  },

  clearAllNotifications: () => {
    saveLocalJson(KEYS.notifications, []);
    set({ notifications: [] });
  },

  createFolder: (parentId, name) => {
    const ts = nowIso();
    const node: VfsNode = {
      id: `vfs-folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      parentId,
      name: name.trim() || "New Folder",
      kind: "folder",
      mimeType: "inode/directory",
      size: 0,
      starred: false,
      trashed: false,
      createdAt: ts,
      updatedAt: ts,
    };
    const next = [...get().vfsNodes, node];
    set({ vfsNodes: next });
    void saveVfsNodes(next);
    get().logAudit("User", "Create folder", node.name);
    return node;
  },

  createFile: (parentId, name, content, mimeType = "text/plain", dataUrl) => {
    const ts = nowIso();
    const node: VfsNode = {
      id: `vfs-file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      parentId,
      name: name.trim() || "untitled.txt",
      kind: "file",
      mimeType,
      size: dataUrl ? dataUrl.length : new Blob([content]).size,
      content,
      dataUrl,
      starred: false,
      trashed: false,
      createdAt: ts,
      updatedAt: ts,
    };
    const next = [...get().vfsNodes, node];
    set({ vfsNodes: next });
    void saveVfsNodes(next);
    get().logAudit("User", "Create file", node.name);
    return node;
  },

  updateFileContent: (id, content) => {
    const ts = nowIso();
    const next = get().vfsNodes.map((n) =>
      n.id === id
        ? { ...n, content, size: new Blob([content]).size, updatedAt: ts }
        : n,
    );
    set({ vfsNodes: next });
    void saveVfsNodes(next);
  },

  renameVfsNode: (id, newName) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const next = get().vfsNodes.map((n) =>
      n.id === id ? { ...n, name: trimmed, updatedAt: nowIso() } : n,
    );
    set({ vfsNodes: next });
    void saveVfsNodes(next);
    get().logAudit("User", "Rename item", trimmed);
  },

  moveVfsNode: (id, targetParentId) => {
    const nodes = get().vfsNodes;
    const source = nodes.find((node) => node.id === id);
    let parent = nodes.find((node) => node.id === targetParentId);
    if (!source || source.trashed || source.systemFolder || !parent || parent.kind !== "folder") return;
    const visited = new Set([id]);
    while (parent) {
      if (visited.has(parent.id) || parent.trashed) return;
      visited.add(parent.id);
      const ancestorId: string | null = parent.parentId;
      parent = nodes.find((node) => node.id === ancestorId);
    }
    const next = nodes.map((n) =>
      n.id === id ? { ...n, parentId: targetParentId, updatedAt: nowIso() } : n,
    );
    set({ vfsNodes: next });
    void saveVfsNodes(next);
  },

  toggleStarVfsNode: (id) => {
    const next = get().vfsNodes.map((n) => (n.id === id ? { ...n, starred: !n.starred } : n));
    set({ vfsNodes: next });
    void saveVfsNodes(next);
  },

  trashVfsNode: (id) => {
    const target = get().vfsNodes.find((n) => n.id === id);
    if (!target || target.systemFolder) return;
    const next = get().vfsNodes.map((n) =>
      n.id === id
        ? { ...n, trashed: true, originalParentId: n.parentId, updatedAt: nowIso() }
        : n,
    );
    set({ vfsNodes: next });
    void saveVfsNodes(next);
    get().logAudit("User", "Move to Trash", target.name);
  },

  restoreVfsNode: (id) => {
    const next = get().vfsNodes.map((n) =>
      n.id === id
        ? {
            ...n,
            trashed: false,
            parentId: n.originalParentId ?? VFS_PROJECTS_ID,
            updatedAt: nowIso(),
          }
        : n,
    );
    set({ vfsNodes: next });
    void saveVfsNodes(next);
  },

  deleteVfsNodePermanently: (id) => {
    const target = get().vfsNodes.find((n) => n.id === id);
    if (!target || target.systemFolder) return;
    const next = get().vfsNodes.filter((n) => n.id !== id);
    set({ vfsNodes: next });
    void saveVfsNodes(next);
    get().logAudit("User", "Permanent delete", target.name);
  },

  emptyTrash: () => {
    const next = get().vfsNodes.filter((n) => !n.trashed || n.systemFolder);
    set({ vfsNodes: next });
    void saveVfsNodes(next);
    get().logAudit("User", "Empty Trash", "Local VFS Trash");
  },

  openInStudio: (fileId) => {
    const current = get().studioOpenFileIds;
    const next = current.includes(fileId) ? current : [...current, fileId];
    set({ studioOpenFileIds: next, studioActiveFileId: fileId });
  },

  closeStudioTab: (fileId) => {
    const next = get().studioOpenFileIds.filter((id) => id !== fileId);
    const active =
      get().studioActiveFileId === fileId ? (next[next.length - 1] ?? null) : get().studioActiveFileId;
    set({ studioOpenFileIds: next, studioActiveFileId: active });
  },

  saveNote: (noteInput) => {
    const ts = nowIso();
    const existing = noteInput.id ? get().notes.find((n) => n.id === noteInput.id) : undefined;
    let saved: SmartNote;
    let next: SmartNote[];
    if (existing) {
      saved = {
        ...existing,
        ...noteInput,
        updatedAt: ts,
      };
      next = get().notes.map((n) => (n.id === existing.id ? saved : n));
    } else {
      saved = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: noteInput.title?.trim() || "Untitled Note",
        content: noteInput.content ?? "",
        category: noteInput.category ?? "Personal",
        pinned: noteInput.pinned ?? false,
        createdAt: ts,
        updatedAt: ts,
      };
      next = [saved, ...get().notes];
    }
    saveLocalJson(KEYS.notes, next);
    set({ notes: next });
    return saved;
  },

  deleteNote: (id) => {
    const next = get().notes.filter((n) => n.id !== id);
    saveLocalJson(KEYS.notes, next);
    set({ notes: next });
  },

  addEvent: (eventInput) => {
    const evt: CalendarEvent = {
      ...eventInput,
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const next = [...get().events, evt];
    saveLocalJson(KEYS.events, next);
    set({ events: next });
  },

  updateEvent: (id, patch) => {
    const next = get().events.map((e) => (e.id === id ? { ...e, ...patch } : e));
    saveLocalJson(KEYS.events, next);
    set({ events: next });
  },

  deleteEvent: (id) => {
    const next = get().events.filter((e) => e.id !== id);
    saveLocalJson(KEYS.events, next);
    set({ events: next });
  },

  addTask: (taskInput) => {
    const task: TaskItem = {
      ...taskInput,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const next = [task, ...get().tasks];
    saveLocalJson(KEYS.tasks, next);
    set({ tasks: next });
  },

  toggleTask: (id) => {
    const next = get().tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    saveLocalJson(KEYS.tasks, next);
    set({ tasks: next });
  },

  deleteTask: (id) => {
    const next = get().tasks.filter((t) => t.id !== id);
    saveLocalJson(KEYS.tasks, next);
    set({ tasks: next });
  },

  saveDraft: (draft) => {
    const existing = draft.id ? get().mail.find((m) => m.id === draft.id) : undefined;
    const msg: MailMessage = existing
      ? {
          ...existing,
          to: draft.to,
          subject: draft.subject || "(No subject)",
          body: draft.body,
          preview: draft.body.slice(0, 90),
          timestamp: "Saved locally",
        }
      : {
          id: `mail-draft-${Date.now()}`,
          folder: "drafts",
          from: "local-user@tsos.local",
          to: draft.to,
          subject: draft.subject || "(No subject)",
          preview: draft.body.slice(0, 90),
          body: draft.body,
          timestamp: "Saved locally",
          starred: false,
          unread: false,
          isSample: false,
        };
    const next = existing
      ? get().mail.map((m) => (m.id === existing.id ? msg : m))
      : [msg, ...get().mail];
    saveLocalJson(KEYS.mail, next);
    set({ mail: next });
    return msg;
  },

  toggleStarMail: (id) => {
    const next = get().mail.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m));
    saveLocalJson(KEYS.mail, next);
    set({ mail: next });
  },

  markMailRead: (id) => {
    const next = get().mail.map((m) => (m.id === id ? { ...m, unread: false } : m));
    saveLocalJson(KEYS.mail, next);
    set({ mail: next });
  },

  moveMailToTrash: (id) => {
    const next = get().mail.map((m) => (m.id === id ? { ...m, folder: "trash" as const } : m));
    saveLocalJson(KEYS.mail, next);
    set({ mail: next });
  },

  addMemory: (entryInput) => {
    const ts = nowIso();
    const entry: MemoryEntry = {
      ...entryInput,
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: ts,
      updatedAt: ts,
    };
    const next = [entry, ...get().memories];
    saveLocalJson(KEYS.memories, next);
    set({ memories: next });
    get().logAudit("User", "Add memory", entry.category);
  },

  updateMemory: (id, text) => {
    const next = get().memories.map((m) =>
      m.id === id ? { ...m, text, updatedAt: nowIso() } : m,
    );
    saveLocalJson(KEYS.memories, next);
    set({ memories: next });
  },

  deleteMemory: (id) => {
    const next = get().memories.filter((m) => m.id !== id);
    saveLocalJson(KEYS.memories, next);
    set({ memories: next });
  },

  clearAllMemories: () => {
    saveLocalJson(KEYS.memories, []);
    set({ memories: [] });
    get().logAudit("User", "Clear all memories", "STARK Memory");
  },

  saveWorkflow: (wfInput) => {
    const existing = wfInput.id ? get().workflows.find((w) => w.id === wfInput.id) : undefined;
    const wf: AutomationWorkflow = existing
      ? { ...existing, ...wfInput }
      : {
          id: `wf-${Date.now()}`,
          name: wfInput.name,
          description: wfInput.description ?? "Custom local automation preview.",
          enabled: wfInput.enabled ?? true,
          trigger: wfInput.trigger,
          condition: wfInput.condition,
          action: wfInput.action,
        };
    const next = existing
      ? get().workflows.map((w) => (w.id === existing.id ? wf : w))
      : [wf, ...get().workflows];
    saveLocalJson(KEYS.workflows, next);
    set({ workflows: next });
  },

  toggleWorkflow: (id) => {
    const next = get().workflows.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w));
    saveLocalJson(KEYS.workflows, next);
    set({ workflows: next });
  },

  runWorkflowPreview: (id) => {
    const wf = get().workflows.find((w) => w.id === id);
    const run: WorkflowRunLog = {
      id: `run-${Date.now()}`,
      workflowId: id,
      workflowName: wf?.name ?? "Unknown workflow",
      executedAt: nowIso(),
      status: wf?.enabled ? "preview_success" : "skipped",
      summary: wf?.enabled
        ? `Preview simulated: ${wf.trigger} -> ${wf.action} (no external side effects)`
        : "Skipped because workflow is disabled.",
    };
    const nextRuns = [run, ...get().workflowRuns].slice(0, 30);
    const nextWfs = get().workflows.map((w) =>
      w.id === id ? { ...w, lastRunAt: run.executedAt, lastRunResult: run.summary } : w,
    );
    saveLocalJson(KEYS.workflowRuns, nextRuns);
    saveLocalJson(KEYS.workflows, nextWfs);
    set({ workflowRuns: nextRuns, workflows: nextWfs });
    return run;
  },

  addMeeting: (sessionInput) => {
    const session: MeetingSession = {
      ...sessionInput,
      id: `mtg-${Date.now()}`,
      createdAt: nowIso(),
    };
    const next = [session, ...get().meetings];
    saveLocalJson(KEYS.meetings, next);
    set({ meetings: next });
  },

  addVisionAnalysis: (itemInput) => {
    const item: VisionAnalysisItem = {
      ...itemInput,
      id: `vis-${Date.now()}`,
      createdAt: nowIso(),
    };
    const next = [item, ...get().visionHistory].slice(0, 20);
    saveLocalJson(KEYS.vision, next);
    set({ visionHistory: next });
  },

  createThread: () => {
    const id = `thread-${Date.now()}`;
    const thread: AssistantThread = {
      id,
      title: `Session ${get().threads.length + 1}`,
      updatedAt: nowIso(),
      messages: [
        {
          id: `msg-${Date.now()}`,
          role: "assistant",
          isDemo: true,
          timestamp: nowIso(),
          content:
            "New local conversation started. External AI providers are unconfigured; local OS commands and demonstration guidance are active.",
        },
      ],
    };
    const next = [thread, ...get().threads];
    saveLocalJson(KEYS.threads, next);
    set({ threads: next, activeThreadId: id });
    return id;
  },

  setActiveThread: (activeThreadId) => set({ activeThreadId }),

  appendThreadMessage: (threadId, msgInput) => {
    const msg = {
      ...msgInput,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowIso(),
    };
    const next = get().threads.map((t) => {
      if (t.id !== threadId) return t;
      const shouldRename =
        t.title.startsWith("Session") || t.title === "Workspace Console"
          ? msgInput.role === "user"
          : false;
      return {
        ...t,
        title: shouldRename ? msgInput.content.slice(0, 32) : t.title,
        updatedAt: nowIso(),
        messages: [...t.messages, msg],
      };
    });
    saveLocalJson(KEYS.threads, next);
    set({ threads: next });
  },

  deleteThread: (id) => {
    const remaining = get().threads.filter((t) => t.id !== id);
    const next = remaining.length > 0 ? remaining : [DEFAULT_THREAD];
    saveLocalJson(KEYS.threads, next);
    set({
      threads: next,
      activeThreadId: next[0]?.id ?? DEFAULT_THREAD.id,
    });
  },

  setClipboardEnabled: (enabled) => {
    saveLocalJson(KEYS.clipboardEnabled, enabled);
    set({ clipboardEnabled: enabled });
  },

  addClipboardItem: (text, source = "TSOS Workspace") => {
    if (!get().clipboardEnabled || !text.trim()) return;
    const item: ClipboardEntry = {
      id: `clip-${Date.now()}`,
      text,
      copiedAt: nowIso(),
      source,
    };
    const next = [item, ...get().clipboardHistory.filter((c) => c.text !== text)].slice(0, 25);
    saveLocalJson(KEYS.clipboard, next);
    set({ clipboardHistory: next });
  },

  clearClipboard: () => {
    saveLocalJson(KEYS.clipboard, []);
    set({ clipboardHistory: [] });
  },

  addBrowserHistory: (url) => {
    const next = [url, ...get().browserHistory.filter((u) => u !== url)].slice(0, 25);
    saveLocalJson(KEYS.browserHistory, next);
    set({ browserHistory: next });
  },

  addBrowserBookmark: (title, url) => {
    const next = [...get().browserBookmarks, { id: `bm-${Date.now()}`, title, url }];
    saveLocalJson(KEYS.browserBookmarks, next);
    set({ browserBookmarks: next });
  },

  exportWorkspaceJson: () => {
    const state = get();
    return JSON.stringify(
      {
        exportedAt: nowIso(),
        notes: state.notes,
        events: state.events,
        tasks: state.tasks,
        memories: state.memories,
        workflows: state.workflows,
        vfsCount: state.vfsNodes.length,
      },
      null,
      2,
    );
  },

  resetAllLocalData: async () => {
    if (typeof window !== "undefined") {
      Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
    }
    const seeded = await resetVfsNodes();
    set({
      vfsNodes: seeded,
      notes: SEED_NOTES,
      events: SEED_EVENTS,
      tasks: SEED_TASKS,
      mail: SEED_MAIL,
      memories: [],
      workflows: SEED_WORKFLOWS,
      workflowRuns: [],
      meetings: SEED_MEETINGS,
      visionHistory: [],
      threads: [DEFAULT_THREAD],
      activeThreadId: DEFAULT_THREAD.id,
      notifications: SEED_NOTIFICATIONS,
      auditLog: [],
      clipboardEnabled: false,
      clipboardHistory: [],
      browserBookmarks: SEED_BOOKMARKS,
      browserHistory: ["tsos://home"],
    });
  },
}));
