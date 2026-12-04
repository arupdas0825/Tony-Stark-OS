"use client";

import { useEffect, useRef, useState } from "react";
import { Clipboard, Copy, FileText, ImagePlus, Play, RotateCcw, Square, Trash2 } from "lucide-react";
import { AppIcon, Button, EmptyState, StatusBadge, Toggle } from "@/components/ui";
import { APP_REGISTRY } from "@/features/desktop/app-registry";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import { useWindowStore } from "@/features/windows/window-store";
import { VFS_HOME_ID, VFS_PROJECTS_ID } from "@/lib/contracts/vfs";

/* 1. Calculator */
export function CalculatorApp() {
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);

  const pressDigit = (d: string) => {
    if (fresh) {
      setDisplay(d === "." ? "0." : d);
      setFresh(false);
    } else {
      if (d === "." && display.includes(".")) return;
      setDisplay(display === "0" && d !== "." ? d : display + d);
    }
  };

  const compute = (a: number, b: number, operator: string) => {
    switch (operator) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  };

  const pressOp = (nextOp: string) => {
    const val = Number(display);
    if (acc !== null && op && !fresh) {
      const res = compute(acc, val, op);
      setDisplay(Number.isNaN(res) ? "Error" : String(Number(res.toFixed(8))));
      setAcc(res);
    } else {
      setAcc(val);
    }
    setOp(nextOp);
    setFresh(true);
  };

  const equals = () => {
    if (acc === null || !op) return;
    const res = compute(acc, Number(display), op);
    setDisplay(Number.isNaN(res) ? "Error" : String(Number(res.toFixed(8))));
    setAcc(null);
    setOp(null);
    setFresh(true);
  };

  const clear = () => {
    setDisplay("0");
    setAcc(null);
    setOp(null);
    setFresh(true);
  };

  const buttons = [
    ["C", "±", "%", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["0", ".", "="],
  ];

  return (
    <div className="flex h-full flex-col justify-between bg-[var(--tsos-bg-secondary)] p-4">
      <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-4 py-5 text-right">
        <p className="min-h-[16px] text-xs text-[var(--tsos-text-secondary)]">
          {acc !== null && op ? `${acc} ${op}` : ""}
        </p>
        <p className="truncate font-mono text-3xl font-semibold tabular-nums">{display}</p>
      </div>

      <div className="mt-3 grid gap-2">
        {buttons.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-4 gap-2">
            {row.map((btn) => {
              const isWide = btn === "0";
              const isAccent = ["÷", "×", "-", "+", "="].includes(btn);
              return (
                <button
                  key={btn}
                  type="button"
                  onClick={() => {
                    if (btn === "C") clear();
                    else if (btn === "±") setDisplay(String(-Number(display)));
                    else if (btn === "%") setDisplay(String(Number(display) / 100));
                    else if (btn === "=") equals();
                    else if (["÷", "×", "-", "+"].includes(btn)) pressOp(btn);
                    else pressDigit(btn);
                  }}
                  className={`${isWide ? "col-span-2" : ""} h-12 rounded-xl border text-sm font-semibold transition-colors ${
                    isAccent
                      ? "border-transparent bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)] hover:opacity-90"
                      : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] hover:border-[var(--tsos-border-strong)]"
                  }`}
                >
                  {btn}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/* 2. Safe Virtual Terminal */
export function TerminalApp() {
  const nodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const createFolder = useWorkspaceDataStore((s) => s.createFolder);
  const createFile = useWorkspaceDataStore((s) => s.createFile);
  const userName = useWorkspaceStore((s) => s.prefs.userProfile.displayName);
  const activeWorkspace = useWorkspaceStore((s) => s.prefs.activeWorkspace);
  const setTheme = useFoundationPreferencesStore((s) => s.setTheme);
  const openApp = useWindowStore((s) => s.openApp);

  const [cwdId, setCwdId] = useState(VFS_HOME_ID);
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<string[]>([
    "TSOS Safe Virtual Terminal (sandboxed — no host shell access)",
    'Type "help" to list supported virtual commands.',
  ]);

  const cwdNode = nodes.find((n) => n.id === cwdId);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const [cmd, ...rest] = trimmed.split(/\s+/);
    const arg = rest.join(" ");
    const prompt = `${userName.toLowerCase()}@tsos:${cwdNode?.name ?? "Home"}$ ${trimmed}`;

    let out: string[] = [];
    switch (cmd) {
      case "help":
        out = [
          "Supported virtual commands:",
          "  help             Show available commands",
          "  ls               List items in current VFS folder",
          "  cd <folder>      Change directory (or 'cd ..' / 'cd ~')",
          "  pwd              Print current virtual path",
          "  cat <file>       Read text file in current folder",
          "  mkdir <name>     Create folder in current directory",
          "  touch <name>     Create empty file in current directory",
          "  open <app>       Launch TSOS app (notes, finder, studio, ...)",
          "  theme <dark|light> Switch TSOS theme",
          "  whoami           Show active local user",
          "  date             Show current date/time",
          "  clear            Clear terminal screen",
        ];
        break;
      case "clear":
        setLines([]);
        return;
      case "whoami":
        out = [`${userName} (local browser sandbox)`];
        break;
      case "date":
        out = [new Date().toString()];
        break;
      case "pwd":
        out = [`/${cwdNode?.name ?? "Home"}`];
        break;
      case "ls": {
        const children = nodes.filter((n) => !n.trashed && n.parentId === cwdId);
        out =
          children.length === 0
            ? ["(empty)"]
            : children.map((c) => `${c.kind === "folder" ? "d" : "-"}  ${c.name}`);
        break;
      }
      case "cd": {
        if (!arg || arg === "~") {
          setCwdId(VFS_HOME_ID);
          out = ["Moved to Home"];
        } else if (arg === "..") {
          if (cwdNode?.parentId) setCwdId(cwdNode.parentId);
          out = ["Moved up"];
        } else {
          const target = nodes.find(
            (n) =>
              !n.trashed &&
              n.parentId === cwdId &&
              n.kind === "folder" &&
              n.name.toLowerCase() === arg.toLowerCase(),
          );
          if (target) {
            setCwdId(target.id);
            out = [`Entered ${target.name}`];
          } else {
            out = [`cd: ${arg}: No such virtual folder`];
          }
        }
        break;
      }
      case "cat": {
        const file = nodes.find(
          (n) =>
            !n.trashed &&
            n.parentId === cwdId &&
            n.kind === "file" &&
            n.name.toLowerCase() === arg.toLowerCase(),
        );
        out = file ? (file.content ?? "(binary/image file)").split("\n") : [`cat: ${arg}: Not found`];
        break;
      }
      case "mkdir":
        if (!arg) out = ["mkdir: missing folder name"];
        else {
          createFolder(cwdId, arg);
          out = [`Created folder ${arg}`];
        }
        break;
      case "touch":
        if (!arg) out = ["touch: missing file name"];
        else {
          createFile(cwdId, arg, "");
          out = [`Created file ${arg}`];
        }
        break;
      case "theme":
        if (arg === "dark" || arg === "light") {
          setTheme(arg);
          out = [`Theme switched to ${arg}`];
        } else {
          out = ["Usage: theme dark | light"];
        }
        break;
      case "open": {
        const match = APP_REGISTRY.find(
          (a) => a.id === arg.toLowerCase() || a.shortLabel.toLowerCase() === arg.toLowerCase(),
        );
        if (match) {
          openApp(match.id, activeWorkspace);
          out = [`Launched ${match.title}`];
        } else {
          out = [`open: app "${arg}" not found`];
        }
        break;
      }
      default:
        out = [
          `Command "${cmd}" is not a supported virtual command. Host shell execution is prohibited.`,
        ];
    }

    setLines((prev) => [...prev, prompt, ...out]);
  };

  return (
    <div className="flex h-full flex-col bg-[#070B12] p-3 font-mono text-xs text-[#E2E8F0]">
      <div className="flex-1 space-y-1 overflow-y-auto whitespace-pre-wrap">
        {lines.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCommand(input);
          setInput("");
        }}
        className="mt-2 flex items-center gap-2 border-t border-white/10 pt-2"
      >
        <span className="text-[#34D399]">
          {userName.toLowerCase()}@tsos:{cwdNode?.name ?? "Home"}$
        </span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Virtual terminal input"
          className="flex-1 bg-transparent text-[#F8FAFC] focus:outline-none"
          autoFocus
        />
      </form>
    </div>
  );
}

/* 3. Clock */
export function ClockApp() {
  const [now, setNow] = useState(() => new Date());
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [timerSec, setTimerSec] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!swRunning) return;
    const id = window.setInterval(() => setSwMs((m) => m + 100), 100);
    return () => window.clearInterval(id);
  }, [swRunning]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSec((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  return (
    <div className="grid h-full gap-4 overflow-y-auto bg-[var(--tsos-surface)] p-5 md:grid-cols-2">
      <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
          Local Time
        </p>
        <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">
          {now.toLocaleTimeString()}
        </p>
        <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
          {now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}
        </p>
        <div className="mt-4 space-y-1.5 text-xs">
          {[
            { city: "UTC", tz: "UTC" },
            { city: "New York", tz: "America/New_York" },
            { city: "London", tz: "Europe/London" },
            { city: "Tokyo", tz: "Asia/Tokyo" },
          ].map((z) => (
            <div key={z.city} className="flex justify-between">
              <span className="text-[var(--tsos-text-secondary)]">{z.city}</span>
              <span className="font-mono">
                {now.toLocaleTimeString([], { timeZone: z.tz, hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
            Stopwatch
          </p>
          <p className="my-2 font-mono text-2xl tabular-nums">{(swMs / 1000).toFixed(1)}s</p>
          <div className="flex gap-2">
            <Button size="sm" variant="primary" onClick={() => setSwRunning((r) => !r)}>
              {swRunning ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {swRunning ? "Pause" : "Start"}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => { setSwRunning(false); setSwMs(0); }}>
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
            Focus Timer
          </p>
          <p className="my-2 font-mono text-2xl tabular-nums">
            {String(Math.floor(timerSec / 60)).padStart(2, "0")}:
            {String(timerSec % 60).padStart(2, "0")}
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="primary" onClick={() => setTimerRunning((r) => !r)}>
              {timerRunning ? "Pause" : "Start 5m"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setTimerRunning(false);
                setTimerSec(300);
              }}
            >
              Reset
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 4. Image Viewer */
export function ImageViewerApp() {
  const nodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const previewNodeId = useWorkspaceStore((s) => s.previewImageNodeId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const imageNodes = nodes.filter((n) => !n.trashed && n.mimeType.startsWith("image/") && n.dataUrl);
  const activeNode = imageNodes.find((n) => n.id === previewNodeId) ?? imageNodes[0];
  const src = customUrl ?? activeNode?.dataUrl ?? "";

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold">{activeNode?.name ?? "Local Image Viewer"}</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}>
            -
          </Button>
          <span className="font-mono text-xs">{Math.round(zoom * 100)}%</span>
          <Button size="sm" variant="secondary" onClick={() => setZoom((z) => Math.min(2, z + 0.25))}>
            +
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => setCustomUrl(String(reader.result ?? ""));
              reader.readAsDataURL(file);
            }}
          />
          <Button size="sm" variant="primary" onClick={() => inputRef.current?.click()}>
            <ImagePlus className="h-3.5 w-3.5" />
            Open Image
          </Button>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center overflow-auto rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-bg)] p-4">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={activeNode?.name ?? "Preview"}
            style={{ transform: `scale(${zoom})` }}
            className="max-h-full max-w-full rounded-lg transition-transform"
          />
        ) : (
          <p className="text-xs text-[var(--tsos-text-secondary)]">No image selected.</p>
        )}
      </div>
    </div>
  );
}

/* 5. PDF Viewer */
export function PdfViewerApp() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold">{fileName ?? "Local PDF Viewer"}</span>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setFileName(file.name);
            setPdfUrl(URL.createObjectURL(file));
          }}
        />
        <Button size="sm" variant="primary" onClick={() => inputRef.current?.click()}>
          <FileText className="h-3.5 w-3.5" />
          Load Local PDF
        </Button>
      </div>
      {pdfUrl ? (
        <object data={pdfUrl} type="application/pdf" className="h-full w-full flex-1 rounded-xl border border-[var(--tsos-border)]">
          <EmptyState
            title="PDF Preview Unavailable"
            description="Your browser blocked inline PDF rendering. Open or download the file directly."
          />
        </object>
      ) : (
        <EmptyState
          title="Load a PDF Document"
          description="Select any local PDF from your device to inspect it securely inside your browser."
        />
      )}
    </div>
  );
}

/* 6. Clipboard Manager */
export function ClipboardApp() {
  const enabled = useWorkspaceDataStore((s) => s.clipboardEnabled);
  const setEnabled = useWorkspaceDataStore((s) => s.setClipboardEnabled);
  const history = useWorkspaceDataStore((s) => s.clipboardHistory);
  const addClipboardItem = useWorkspaceDataStore((s) => s.addClipboardItem);
  const clearClipboard = useWorkspaceDataStore((s) => s.clearClipboard);
  const [draft, setDraft] = useState("");

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto bg-[var(--tsos-surface)] p-4 text-xs">
      <Toggle
        checked={enabled}
        onChange={setEnabled}
        label="Enable Opt-In Clipboard History"
        description="Stores copied snippets locally only while enabled."
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          addClipboardItem(draft, "Manual entry");
          setDraft("");
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={!enabled}
          placeholder={enabled ? "Save snippet to clipboard history..." : "Enable clipboard history first"}
          className="flex-1 rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2"
        />
        <Button type="submit" size="sm" variant="primary" disabled={!enabled}>
          Save
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={clearClipboard}>
          Clear
        </Button>
      </form>

      {history.length === 0 ? (
        <EmptyState
          icon={<Clipboard className="h-5 w-5" />}
          title="Clipboard History Empty"
          description="Enable opt-in history above to store snippets locally."
        />
      ) : (
        <ul className="space-y-2">
          {history.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3"
            >
              <span className="truncate">{item.text}</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => navigator.clipboard?.writeText(item.text)}
                aria-label="Copy snippet"
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* 7. Trash App */
export function TrashApp() {
  const nodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const restoreVfsNode = useWorkspaceDataStore((s) => s.restoreVfsNode);
  const deleteVfsNodePermanently = useWorkspaceDataStore((s) => s.deleteVfsNodePermanently);
  const emptyTrash = useWorkspaceDataStore((s) => s.emptyTrash);

  const trashed = nodes.filter((n) => n.trashed);

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] p-4 text-xs">
      <div className="mb-3 flex items-center justify-between border-b border-[var(--tsos-border)] pb-3">
        <div className="flex items-center gap-2">
          <Trash2 className="h-4 w-4 text-[var(--tsos-text-secondary)]" />
          <span className="text-sm font-semibold">Local Trash ({trashed.length})</span>
        </div>
        <Button size="sm" variant="danger" disabled={trashed.length === 0} onClick={emptyTrash}>
          Empty Trash
        </Button>
      </div>

      {trashed.length === 0 ? (
        <EmptyState title="Trash is empty" description="Deleted local files appear here for recovery." />
      ) : (
        <ul className="space-y-2">
          {trashed.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3"
            >
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-[11px] text-[var(--tsos-text-secondary)]">{item.mimeType}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => restoreVfsNode(item.id)}>
                  Restore
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => deleteVfsNodePermanently(item.id)}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* 8. Web App Catalog */
export function CatalogApp() {
  const activeWorkspace = useWorkspaceStore((s) => s.prefs.activeWorkspace);
  const openApp = useWindowStore((s) => s.openApp);

  return (
    <div className="h-full space-y-4 overflow-y-auto bg-[var(--tsos-surface)] p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">TSOS Application Catalog</h2>
          <p className="text-xs text-[var(--tsos-text-secondary)]">
            All {APP_REGISTRY.length} built-in apps and utilities available locally.
          </p>
        </div>
        <StatusBadge tone="ok" label="Local Workspace Ready" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {APP_REGISTRY.map((app) => (
          <div
            key={app.id}
            className="flex flex-col justify-between rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3.5 text-xs"
          >
            <div className="flex items-start gap-3">
              <AppIcon appId={app.id} size="md" />
              <div>
                <p className="font-semibold">{app.title}</p>
                <p className="text-[10px] text-[var(--tsos-accent)]">{app.category}</p>
                <p className="mt-1 text-[11px] text-[var(--tsos-text-secondary)]">
                  {app.description}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => openApp(app.id, activeWorkspace)}
              className="mt-3 w-full"
            >
              Launch
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export const UTILITY_PROJECTS_REF = VFS_PROJECTS_ID;
