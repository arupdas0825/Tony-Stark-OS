import {
  VFS_DESKTOP_ID,
  VFS_DOCUMENTS_ID,
  VFS_DOWNLOADS_ID,
  VFS_HOME_ID,
  VFS_IMAGES_ID,
  VFS_PROJECTS_ID,
  VFS_ROOT_ID,
  VFS_VIDEOS_ID,
  type VfsNode,
} from "@/lib/contracts/vfs";

const DB_NAME = "tsos-vfs-db";
const DB_VERSION = 1;
const STORE_NAME = "nodes";
const LOCAL_FALLBACK_KEY = "tsos.vfs.fallback.v1";

function nowIso(): string {
  return new Date().toISOString();
}

export function createSeedVfsNodes(): VfsNode[] {
  const ts = nowIso();
  const sampleSvgDataUrl =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#080B12"/>
            <stop offset="100%" stop-color="#10151F"/>
          </linearGradient>
        </defs>
        <rect width="800" height="500" fill="url(#bg)"/>
        <circle cx="400" cy="250" r="140" fill="none" stroke="#38BDF8" stroke-width="2.5" stroke-opacity="0.75"/>
        <circle cx="400" cy="250" r="102" fill="none" stroke="#D4AF37" stroke-width="1.5" stroke-dasharray="10 8" stroke-opacity="0.8"/>
        <circle cx="400" cy="250" r="42" fill="#38BDF8" fill-opacity="0.16" stroke="#38BDF8" stroke-width="2"/>
        <text x="400" y="440" text-anchor="middle" fill="#94A3B8" font-family="sans-serif" font-size="16" letter-spacing="3">TSOS SPATIAL ARCHITECTURE DIAGRAM</text>
      </svg>`,
    );

  return [
    {
      id: VFS_ROOT_ID,
      parentId: null,
      name: "Macintosh HD",
      kind: "folder",
      mimeType: "inode/directory",
      size: 0,
      starred: false,
      trashed: false,
      systemFolder: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: VFS_HOME_ID,
      parentId: VFS_ROOT_ID,
      name: "Home",
      kind: "folder",
      mimeType: "inode/directory",
      size: 0,
      starred: true,
      trashed: false,
      systemFolder: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: VFS_DESKTOP_ID,
      parentId: VFS_HOME_ID,
      name: "Desktop",
      kind: "folder",
      mimeType: "inode/directory",
      size: 0,
      starred: false,
      trashed: false,
      systemFolder: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: VFS_DOCUMENTS_ID,
      parentId: VFS_HOME_ID,
      name: "Documents",
      kind: "folder",
      mimeType: "inode/directory",
      size: 0,
      starred: true,
      trashed: false,
      systemFolder: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: VFS_DOWNLOADS_ID,
      parentId: VFS_HOME_ID,
      name: "Downloads",
      kind: "folder",
      mimeType: "inode/directory",
      size: 0,
      starred: false,
      trashed: false,
      systemFolder: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: VFS_IMAGES_ID,
      parentId: VFS_HOME_ID,
      name: "Images",
      kind: "folder",
      mimeType: "inode/directory",
      size: 0,
      starred: false,
      trashed: false,
      systemFolder: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: VFS_VIDEOS_ID,
      parentId: VFS_HOME_ID,
      name: "Videos",
      kind: "folder",
      mimeType: "inode/directory",
      size: 0,
      starred: false,
      trashed: false,
      systemFolder: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: VFS_PROJECTS_ID,
      parentId: VFS_HOME_ID,
      name: "Projects",
      kind: "folder",
      mimeType: "inode/directory",
      size: 0,
      starred: true,
      trashed: false,
      systemFolder: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "vfs-doc-readme",
      parentId: VFS_DOCUMENTS_ID,
      name: "TSOS_Architecture_Notes.md",
      kind: "file",
      mimeType: "text/markdown",
      size: 482,
      content: `# TONY STARK OS — Workspace Overview

Welcome to your local-first TSOS file space.

- **Storage Engine:** IndexedDB (local browser persistence)
- **Cloud Sync:** Unconfigured (Phase 2 S3 + PostgreSQL)
- **Assistant Mode:** Local Demo / Ready for Gemini & ElevenLabs keys

Everything saved here persists across reloads in your browser.`,
      starred: true,
      trashed: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "vfs-doc-brief",
      parentId: VFS_DOCUMENTS_ID,
      name: "Product_Roadmap_Summary.txt",
      kind: "file",
      mimeType: "text/plain",
      size: 295,
      content: `TSOS Delivery Milestones:
Phase 1: Local-first Desktop OS Frontend & Core Apps
Phase 2: Authentication, Database, Cloud Sync & Live AI Streaming
Phase 3: Memory Search, Google Calendar/YouTube, Briefings
Phase 4: Monaco Studio, GitHub/Gmail, PWA Hardening`,
      starred: false,
      trashed: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "vfs-proj-arc",
      parentId: VFS_PROJECTS_ID,
      name: "arc-core.ts",
      kind: "file",
      mimeType: "text/typescript",
      size: 460,
      content: `export type CoreTelemetryState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "muted";

export interface ArcCoreConfig {
  assistantName: string;
  voiceProfile: "JARVIS" | "ULTRON" | "FRIDAY" | "EDITH";
  wakePhrase: string;
}

export function describeCore(config: ArcCoreConfig): string {
  return \`[\${config.voiceProfile}] \${config.assistantName} ready (\${config.wakePhrase})\`;
}
`,
      starred: true,
      trashed: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "vfs-proj-manifest",
      parentId: VFS_PROJECTS_ID,
      name: "workspace.json",
      kind: "file",
      mimeType: "application/json",
      size: 248,
      content: `{
  "name": "stark-workspace",
  "version": "1.0.0",
  "environment": "browser-sandbox",
  "editor": "STARK Studio (Monaco)",
  "aiConnected": false
}
`,
      starred: false,
      trashed: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "vfs-proj-styles",
      parentId: VFS_PROJECTS_ID,
      name: "hud-theme.css",
      kind: "file",
      mimeType: "text/css",
      size: 215,
      content: `:root {
  --hud-bg: #080b12;
  --hud-surface: #10151f;
  --hud-accent: #38bdf8;
  --hud-gold: #d4af37;
}
`,
      starred: false,
      trashed: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "vfs-img-arc",
      parentId: VFS_IMAGES_ID,
      name: "arc-schematic.svg",
      kind: "file",
      mimeType: "image/svg+xml",
      size: 840,
      dataUrl: sampleSvgDataUrl,
      starred: true,
      trashed: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "vfs-dl-welcome",
      parentId: VFS_DOWNLOADS_ID,
      name: "Release_Checklist.md",
      kind: "file",
      mimeType: "text/markdown",
      size: 220,
      content: `# Release Checklist (Sample)
- [x] Design tokens verified
- [x] Local VFS persistence active
- [ ] Configure Phase 2 AI keys on server`,
      starred: false,
      trashed: false,
      createdAt: ts,
      updatedAt: ts,
    },
  ];
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Failed to open IndexedDB"));
  });
}

export async function loadVfsNodes(): Promise<VfsNode[]> {
  if (typeof window === "undefined") {
    return createSeedVfsNodes();
  }

  if (typeof window.indexedDB === "undefined") {
    try {
      const raw = globalThis.localStorage.getItem(LOCAL_FALLBACK_KEY);
      if (raw) {
        return JSON.parse(raw) as VfsNode[];
      }
    } catch {
      // Ignore fallback read errors.
    }
    const seed = createSeedVfsNodes();
    try {
      globalThis.localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(seed));
    } catch {
      // Ignore storage errors.
    }
    return seed;
  }

  try {
    const db = await openDatabase();
    const existing = await new Promise<VfsNode[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as VfsNode[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error("Failed reading VFS"));
    });

    if (existing.length > 0) {
      db.close();
      return existing;
    }

    const seed = createSeedVfsNodes();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      for (const node of seed) {
        store.put(node);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Failed seeding VFS"));
    });
    db.close();
    return seed;
  } catch {
    return createSeedVfsNodes();
  }
}

export async function saveVfsNodes(nodes: VfsNode[]): Promise<void> {
  if (typeof window === "undefined") return;

  if (typeof window.indexedDB === "undefined") {
    try {
      globalThis.localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(nodes));
    } catch {
      // Ignore fallback write errors.
    }
    return;
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      for (const node of nodes) {
        store.put(node);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Failed writing VFS"));
    });
    db.close();
  } catch {
    // Fallback to localStorage if IndexedDB transaction fails.
    try {
      window.localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(nodes));
    } catch {
      // Ignore.
    }
  }
}

export async function resetVfsNodes(): Promise<VfsNode[]> {
  const seed = createSeedVfsNodes();
  await saveVfsNodes(seed);
  return seed;
}
