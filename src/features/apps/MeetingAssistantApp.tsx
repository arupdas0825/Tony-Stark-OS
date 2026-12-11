"use client";

import { useEffect, useState } from "react";
import { Download, Mic, Square } from "lucide-react";
import { Button, StatusBadge, Toggle } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";

export function MeetingAssistantApp() {
  const meetings = useWorkspaceDataStore((s) => s.meetings);
  const addMeeting = useWorkspaceDataStore((s) => s.addMeeting);

  const [selectedId, setSelectedId] = useState(meetings[0]?.id ?? "");
  const [title, setTitle] = useState("Product & Architecture Sync");
  const [consent, setConsent] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  const active = meetings.find((m) => m.id === selectedId) ?? meetings[0];

  const [minutes, setMinutes] = useState("");
  const handleStart = () => {
    if (!consent) return;
    setMinutes("");
    setSeconds(0);
    setRecording(true);
  };

  const handleStopAndSave = () => {
    setRecording(false);
    addMeeting({
      title: title.trim() || "Untitled Meeting",
      durationSeconds: seconds,
      consentGranted: consent,
      isSample: false,
      transcript: minutes.trim() || "No meeting notes entered.",
      summary: `Session lasted ${Math.floor(seconds / 60)}m ${seconds % 60}s.`,
      actionItems: minutes.split("\n").filter((line) => /^- \[ \] /.test(line)).map((line) => line.slice(6)),
    });
  };

  const handleExport = () => {
    if (!active) return;
    const md = `# ${active.title}\n\nDuration: ${active.durationSeconds}s\n\n## Summary\n${active.summary}\n\n## Transcript\n${active.transcript}\n\n## Action Items\n${active.actionItems.map((i) => `- [ ] ${i}`).join("\n")}`;
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${active.title.replace(/\s+/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formattedTimer = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] md:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-3 md:w-60 md:border-b-0 md:border-r">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
          Meeting History
        </h3>
        <div className="flex-1 space-y-1.5 overflow-y-auto">
          {meetings.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`w-full rounded-xl border p-2.5 text-left text-xs ${
                active?.id === m.id
                  ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                  : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
              }`}
            >
              <p className="truncate font-semibold">{m.title}</p>
              <p className="mt-0.5 text-[10px] text-[var(--tsos-text-secondary)]">
                {Math.round(m.durationSeconds / 60)}m · {m.isSample ? "Sample" : "Local"}
              </p>
            </button>
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
        <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Meeting title"
              className="min-w-[200px] flex-1 bg-transparent text-base font-semibold focus:outline-none"
            />
            <div className="flex items-center gap-2">
              {recording && <StatusBadge tone="error" label={`Session · ${formattedTimer}`} />}
              {!recording && (
                <span className="font-mono text-sm text-[var(--tsos-text-secondary)]">
                  {formattedTimer}
                </span>
              )}
            </div>
          </div>

          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <Toggle
              checked={consent}
              onChange={(value) => { if (!recording) setConsent(value); }}
              disabled={recording}
              label="Participants agree to meeting notes"
              description="Notes are saved on this device."
            />

            <div className="flex gap-2">
              {!recording ? (
                <Button size="sm" variant="primary" disabled={!consent} onClick={handleStart}>
                  <Mic className="h-3.5 w-3.5" />
                  Start Session
                </Button>
              ) : (
                <Button size="sm" variant="danger" onClick={handleStopAndSave}>
                  <Square className="h-3.5 w-3.5" />
                  Stop & Save
                </Button>
              )}
            </div>
          </div>

          {recording && <textarea value={minutes} onChange={(e) => setMinutes(e.target.value)}
            aria-label="Meeting notes" placeholder="Write meeting notes. Start an action item with - [ ]"
            className="min-h-24 w-full rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface)] p-3 text-sm" />}
        </div>

        {active && (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                  Meeting notes
                </h4>
                {active.isSample && <StatusBadge tone="warn" label="Sample / STT Unconfigured" />}
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">
                {active.transcript}
              </pre>
            </div>

            <div className="space-y-4 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                  Summary & Action Items
                </h4>
                <Button size="sm" variant="secondary" onClick={handleExport}>
                  <Download className="h-3.5 w-3.5" />
                  Export
                </Button>
              </div>
              <p className="text-xs leading-relaxed">{active.summary}</p>
              <ul className="space-y-1 text-xs">
                {active.actionItems.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
