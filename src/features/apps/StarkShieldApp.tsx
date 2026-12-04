"use client";

import { useState } from "react";
import { Download, RotateCcw, ShieldCheck } from "lucide-react";
import { Button, ModalDialog, StatusBadge, Toggle, useToastStore } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";

export function StarkShieldApp() {
  const memoryEnabled = useFoundationPreferencesStore((s) => s.preferences.memoryEnabled);
  const setMemoryEnabled = useFoundationPreferencesStore((s) => s.setMemoryEnabled);
  const wakeEnabled = useFoundationPreferencesStore((s) => s.preferences.wakeEnabled);
  const setWakeEnabled = useFoundationPreferencesStore((s) => s.setWakeEnabled);
  const resetAssistantPrefs = useFoundationPreferencesStore((s) => s.resetPreferences);

  const resetAllWorkspacePrefs = useWorkspaceStore((s) => s.resetAllWorkspacePrefs);
  const auditLog = useWorkspaceDataStore((s) => s.auditLog);
  const clipboardEnabled = useWorkspaceDataStore((s) => s.clipboardEnabled);
  const setClipboardEnabled = useWorkspaceDataStore((s) => s.setClipboardEnabled);
  const exportWorkspaceJson = useWorkspaceDataStore((s) => s.exportWorkspaceJson);
  const resetAllLocalData = useWorkspaceDataStore((s) => s.resetAllLocalData);
  const pushToast = useToastStore((s) => s.pushToast);

  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const json = exportWorkspaceJson();
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "tsos-local-export.json";
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: "Exported Local Data", tone: "success" });
  };

  const handleFullReset = async () => {
    await resetAllLocalData();
    resetAssistantPrefs();
    resetAllWorkspacePrefs();
    setConfirmReset(false);
    pushToast({ title: "Local Workspace Reset", message: "Seed defaults restored.", tone: "info" });
  };

  return (
    <div className="h-full space-y-5 overflow-y-auto bg-[var(--tsos-surface)] p-5 text-[var(--tsos-text-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tsos-border)] pb-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[var(--tsos-gold)]" />
          <div>
            <h2 className="text-lg font-semibold">STARK Shield — Privacy & Local Controls</h2>
            <p className="text-xs text-[var(--tsos-text-secondary)]">
              Frontend prototype privacy controls. Server-enforced auth & audit storage arrive in
              Phase 2.
            </p>
          </div>
        </div>
        <StatusBadge tone="neutral" label="Local Sandbox Mode" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
            Browser & Feature Permissions
          </h3>
          <Toggle
            checked={wakeEnabled}
            onChange={setWakeEnabled}
            label="Active-Session Wake Phrase"
            description="Only active while app tab is open and mic permission is granted."
          />
          <Toggle
            checked={memoryEnabled}
            onChange={setMemoryEnabled}
            label="Opt-In Local Memory"
            description="Allow storing explicit user preferences and goals locally."
          />
          <Toggle
            checked={clipboardEnabled}
            onChange={setClipboardEnabled}
            label="Clipboard History Capture"
            description="Opt-in local clipboard list inside Clipboard Manager."
          />
        </div>

        <div className="space-y-3 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4 text-xs">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
            Connected Accounts & Tool Policy
          </h3>
          <p>Connected OAuth Accounts: <strong>0 (Local-only phase)</strong></p>
          <p className="text-[var(--tsos-text-secondary)]">
            AI Action Policy: Low-risk UI actions run in-session; destructive writes, emails, and
            external posts require explicit approval and Phase 2+ server verification.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button size="sm" variant="secondary" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              Export Local Data
            </Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Local Data
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
          Local Activity History
        </h3>
        {auditLog.length === 0 ? (
          <p className="text-xs text-[var(--tsos-text-secondary)]">No activity recorded yet.</p>
        ) : (
          <ul className="max-h-48 space-y-1.5 overflow-y-auto text-xs">
            {auditLog.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-3 py-1.5"
              >
                <span>
                  <strong>{entry.actor}</strong> — {entry.action} ({entry.target})
                </span>
                <span className="font-mono text-[10px] text-[var(--tsos-text-secondary)]">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ModalDialog
        open={confirmReset}
        title="Confirm Full Local Data Reset"
        description="This clears local notes, VFS edits, preferences, and restores clean initial defaults."
        onClose={() => setConfirmReset(false)}
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setConfirmReset(false)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={handleFullReset}>
            Reset Everything Locally
          </Button>
        </div>
      </ModalDialog>
    </div>
  );
}
