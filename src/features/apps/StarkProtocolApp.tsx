"use client";

import { useState } from "react";
import { ArrowRight, Play, Plus, Workflow } from "lucide-react";
import { Button, ModalDialog, StatusBadge, Toggle } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";

export function StarkProtocolApp() {
  const workflows = useWorkspaceDataStore((s) => s.workflows);
  const workflowRuns = useWorkspaceDataStore((s) => s.workflowRuns);
  const saveWorkflow = useWorkspaceDataStore((s) => s.saveWorkflow);
  const toggleWorkflow = useWorkspaceDataStore((s) => s.toggleWorkflow);
  const runWorkflowPreview = useWorkspaceDataStore((s) => s.runWorkflowPreview);

  const [selectedId, setSelectedId] = useState(workflows[0]?.id ?? "");
  const [confirmRunId, setConfirmRunId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [trigger, setTrigger] = useState("Manual Button");
  const [condition, setCondition] = useState("Always allow in active session");
  const [action, setAction] = useState("Open STARK Briefing");

  const active = workflows.find((w) => w.id === selectedId) ?? workflows[0] ?? null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    saveWorkflow({ name: name.trim(), trigger, condition, action, enabled: true });
    setName("");
  };

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-3 lg:w-64 lg:border-b-0 lg:border-r">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold">
            <Workflow className="h-4 w-4 text-[var(--tsos-accent)]" />
            STARK Protocol
          </span>
          <StatusBadge tone="neutral" label="Local Preview" />
        </div>

        <div className="space-y-1.5 overflow-y-auto">
          {workflows.map((wf) => (
            <button
              key={wf.id}
              type="button"
              onClick={() => setSelectedId(wf.id)}
              className={`w-full rounded-xl border p-2.5 text-left text-xs ${
                active?.id === wf.id
                  ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                  : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-semibold">{wf.name}</span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    wf.enabled ? "bg-[var(--tsos-status-ok)]" : "bg-[var(--tsos-status-neutral)]"
                  }`}
                />
              </div>
              <p className="mt-1 truncate text-[10px] text-[var(--tsos-text-secondary)]">
                {wf.trigger}
              </p>
            </button>
          ))}
        </div>

        <form onSubmit={handleCreate} className="mt-4 space-y-2 border-t border-[var(--tsos-border)] pt-3">
          <p className="text-[11px] font-semibold">New Workflow Definition</p>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Workflow name..."
            className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            placeholder="Trigger"
            className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            placeholder="Condition"
            className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={action}
            onChange={(e) => setAction(e.target.value)}
            placeholder="Action"
            className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2.5 py-1.5 text-xs"
          />
          <Button type="submit" size="sm" variant="primary" className="w-full">
            <Plus className="h-3.5 w-3.5" />
            Save Workflow
          </Button>
        </form>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
        {active && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tsos-border)] pb-4">
              <div>
                <h2 className="text-lg font-semibold">{active.name}</h2>
                <p className="text-xs text-[var(--tsos-text-secondary)]">{active.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <Toggle
                  checked={active.enabled}
                  onChange={() => toggleWorkflow(active.id)}
                  label={active.enabled ? "Enabled" : "Disabled"}
                />
                <Button size="sm" variant="primary" onClick={() => setConfirmRunId(active.id)}>
                  <Play className="h-3.5 w-3.5" />
                  Run Preview
                </Button>
              </div>
            </div>

            {/* Visual Canvas */}
            <div className="grid items-center gap-3 rounded-2xl border border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-5 md:grid-cols-5">
              <div className="rounded-xl border border-[var(--tsos-accent)]/40 bg-[var(--tsos-surface-elevated)] p-3 text-xs">
                <span className="text-[10px] font-semibold uppercase text-[var(--tsos-accent)]">
                  1. Trigger
                </span>
                <p className="mt-1 font-medium">{active.trigger}</p>
              </div>
              <div className="hidden justify-center md:flex">
                <ArrowRight className="h-4 w-4 text-[var(--tsos-text-secondary)]" />
              </div>
              <div className="rounded-xl border border-[var(--tsos-gold)]/40 bg-[var(--tsos-surface-elevated)] p-3 text-xs">
                <span className="text-[10px] font-semibold uppercase text-[var(--tsos-gold)]">
                  2. Condition
                </span>
                <p className="mt-1 font-medium">{active.condition}</p>
              </div>
              <div className="hidden justify-center md:flex">
                <ArrowRight className="h-4 w-4 text-[var(--tsos-text-secondary)]" />
              </div>
              <div className="rounded-xl border border-[var(--tsos-status-ok)]/40 bg-[var(--tsos-surface-elevated)] p-3 text-xs">
                <span className="text-[10px] font-semibold uppercase text-[var(--tsos-status-ok)]">
                  3. Action
                </span>
                <p className="mt-1 font-medium">{active.action}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--tsos-text-secondary)]">
                Preview Execution History (Local Only)
              </h3>
              {workflowRuns.length === 0 ? (
                <p className="text-xs text-[var(--tsos-text-secondary)]">
                  No preview runs yet. External background scheduling requires Phase 3 server
                  infrastructure.
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {workflowRuns.map((run) => (
                    <li
                      key={run.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-3 py-2"
                    >
                      <span>
                        <strong>{run.workflowName}:</strong> {run.summary}
                      </span>
                      <StatusBadge
                        tone={run.status === "preview_success" ? "ok" : "neutral"}
                        label={run.status === "preview_success" ? "Preview OK" : "Skipped"}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>

      <ModalDialog
        open={Boolean(confirmRunId)}
        title="Confirm Workflow Dry-Run Preview"
        description="Preview mode simulates this workflow locally without executing external API writes."
        onClose={() => setConfirmRunId(null)}
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setConfirmRunId(null)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (confirmRunId) runWorkflowPreview(confirmRunId);
              setConfirmRunId(null);
            }}
          >
            Run Preview
          </Button>
        </div>
      </ModalDialog>
    </div>
  );
}
