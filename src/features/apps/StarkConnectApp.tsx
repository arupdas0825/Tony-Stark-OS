"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Link2, RefreshCw, Shield } from "lucide-react";
import { Button, StatusBadge } from "@/components/ui";
import type { ElevenLabsStatusSnapshot } from "@/lib/contracts/tools";

interface HealthProvider {
  id: string;
  status: "configured" | "unconfigured";
}

const OTHER_INTEGRATIONS = [
  {
    id: "ai-llm",
    name: "Google Gemini / OpenAI",
    phase: "Phase 2",
    envHint: "GEMINI_API_KEY / OPENAI_API_KEY (server-side)",
    description: "Streaming AI reasoning, tool proposals, and STARK Vision.",
  },
  {
    id: "auth-google",
    name: "Google Calendar",
    phase: "Phase 3",
    envHint: "GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET",
    description: "Authorized calendar read/create sync via OAuth.",
  },
  {
    id: "youtube",
    name: "YouTube Analytics",
    phase: "Phase 3",
    envHint: "Google OAuth YouTube read scope",
    description: "Channel statistics, latest videos, comments, and reply drafts.",
  },
  {
    id: "gmail",
    name: "Gmail Connector",
    phase: "Phase 4",
    envHint: "Google OAuth Gmail scope",
    description: "Drafting and explicit approval-gated sending.",
  },
  {
    id: "github",
    name: "GitHub Connector",
    phase: "Phase 4",
    envHint: "GitHub OAuth / App installation",
    description: "Repository context for STARK Studio.",
  },
  {
    id: "storage",
    name: "Cloud Storage (S3-Compatible)",
    phase: "Phase 2",
    envHint: "S3_ENDPOINT / S3_BUCKET / S3_ACCESS_KEY_ID",
    description: "Encrypted private object storage for files and uploads.",
  },
  {
    id: "database",
    name: "PostgreSQL & pgvector",
    phase: "Phase 2–3",
    envHint: "DATABASE_URL",
    description: "Multi-user persistence, memory embeddings, and audit events.",
  },
] as const;

function mapElevenLabsBadge(status: ElevenLabsStatusSnapshot["status"]) {
  switch (status) {
    case "verified":
      return { tone: "ok" as const, label: "Connected and verified" };
    case "configured":
      return { tone: "neutral" as const, label: "Configured (Unverified)" };
    case "quota_exceeded":
      return { tone: "error" as const, label: "Quota exceeded" };
    case "error":
      return { tone: "error" as const, label: "Error" };
    default:
      return { tone: "warn" as const, label: "Not configured" };
  }
}

export function StarkConnectApp() {
  const [serverProviders, setServerProviders] = useState<
    Record<string, "configured" | "unconfigured">
  >({});
  const [elevenLabs, setElevenLabs] = useState<ElevenLabsStatusSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  const loadStatuses = async () => {
    setLoading(true);
    try {
      const [healthRes, ttsRes] = await Promise.all([
        fetch("/api/health", { cache: "no-store" }),
        fetch("/api/ai/tts", { cache: "no-store" }),
      ]);
      if (healthRes.ok) {
        const data = (await healthRes.json()) as { providers?: HealthProvider[] };
        const map: Record<string, "configured" | "unconfigured"> = {};
        for (const p of data.providers ?? []) {
          map[p.id] = p.status;
        }
        setServerProviders(map);
      }
      if (ttsRes.ok) {
        const ttsData = (await ttsRes.json()) as ElevenLabsStatusSnapshot;
        setElevenLabs(ttsData);
      }
    } catch {
      // Keep unconfigured fallback on error.
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/health", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/ai/tts", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([healthData, ttsData]) => {
        if (!active) return;
        if (healthData) {
          const map: Record<string, "configured" | "unconfigured"> = {};
          for (const p of (healthData as { providers?: HealthProvider[] }).providers ?? []) {
            map[p.id] = p.status;
          }
          setServerProviders(map);
        }
        if (ttsData) {
          setElevenLabs(ttsData as ElevenLabsStatusSnapshot);
        }
      })
      .catch(() => {
        // Ignore initial load network failures.
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleManualVerify = async () => {
    setVerifying(true);
    try {
      const res = await fetch("/api/ai/tts/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        const snapshot = (await res.json()) as ElevenLabsStatusSnapshot;
        setElevenLabs(snapshot);
      }
    } catch {
      // Leave current status unchanged.
    } finally {
      setVerifying(false);
    }
  };

  const elBadge = elevenLabs
    ? mapElevenLabsBadge(elevenLabs.status)
    : { tone: "warn" as const, label: "Not configured" };

  return (
    <div className="h-full space-y-5 overflow-y-auto bg-[var(--tsos-surface)] p-5 text-[var(--tsos-text-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tsos-border)] pb-4">
        <div className="flex items-center gap-2.5">
          <Link2 className="h-5 w-5 text-[var(--tsos-accent)]" />
          <div>
            <h2 className="text-lg font-semibold">STARK Connect — Integrations</h2>
            <p className="text-xs text-[var(--tsos-text-secondary)]">
              Live server readiness check. API keys are never stored in browser storage or shown in
              UI.
            </p>
          </div>
        </div>
        <Button size="sm" variant="secondary" onClick={loadStatuses} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Status
        </Button>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3 text-xs text-[var(--tsos-text-secondary)]">
        <Shield className="h-4 w-4 shrink-0 text-[var(--tsos-accent)]" />
        <span>
          Security policy: TSOS reads `ELEVENLABS_API_KEY` and Voice IDs strictly on the server
          from `.env.local`. Never enter API secrets in browser fields.
        </span>
      </div>

      {/* Dedicated ElevenLabs Multilingual TTS Status Card */}
      <div className="space-y-4 rounded-2xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">ElevenLabs Multilingual Voice Engine</h3>
            <p className="text-[11px] text-[var(--tsos-text-secondary)]">
              Model: <strong>{elevenLabs?.modelId ?? "eleven_v4"}</strong>{" "}
              {elevenLabs && !elevenLabs.modelSupported && "(Unsupported for Bengali!)"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge tone={elBadge.tone} label={elBadge.label} />
            <Button
              size="sm"
              variant="primary"
              disabled={verifying || !elevenLabs?.apiKeyConfigured}
              onClick={handleManualVerify}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {verifying ? "Verifying..." : "Verify Connection"}
            </Button>
          </div>
        </div>

        {elevenLabs?.lastError && (
          <p className="rounded-lg border border-[var(--tsos-status-error)]/40 bg-red-500/10 p-2.5 text-[11px]">
            {elevenLabs.lastError}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface)] p-3">
            <p className="font-semibold">Server Credentials & Credit Telemetry</p>
            <p className="mt-1 text-[11px] text-[var(--tsos-text-secondary)]">
              API Key: {elevenLabs?.apiKeyConfigured ? "Present on server" : "Missing in .env.local"}
            </p>
            <p className="mt-1 text-[11px] text-[var(--tsos-text-secondary)]">
              {elevenLabs?.creditInfo.available
                ? `Usage: ${elevenLabs.creditInfo.characterCount} / ${elevenLabs.creditInfo.characterLimit} chars (${elevenLabs.creditInfo.remainingCredits} remaining)`
                : elevenLabs?.creditInfo.note ?? "Credit usage information unavailable."}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface)] p-3">
            <p className="mb-1.5 font-semibold">12 Voice-Language Combinations</p>
            <div className="grid grid-cols-3 gap-1 text-[10px]">
              {(elevenLabs?.voiceMatrix ?? []).map((cell) => (
                <div
                  key={`${cell.voiceProfile}-${cell.language}`}
                  className="flex items-center justify-between rounded border border-[var(--tsos-border)] px-1.5 py-0.5"
                >
                  <span>
                    {cell.voiceProfile.slice(0, 2)}·{cell.language}
                  </span>
                  <span
                    className={
                      cell.configured
                        ? "font-semibold text-[var(--tsos-status-ok)]"
                        : "text-[var(--tsos-text-secondary)]"
                    }
                  >
                    {cell.resolution === "language_override"
                      ? "OV"
                      : cell.resolution === "primary"
                        ? "PR"
                        : "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Other Integrations */}
      <div className="grid gap-3 md:grid-cols-2">
        {OTHER_INTEGRATIONS.map((item) => {
          const status = serverProviders[item.id] ?? "unconfigured";
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4 text-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{item.name}</span>
                  <StatusBadge
                    tone={status === "configured" ? "ok" : "warn"}
                    label={
                      status === "configured"
                        ? `Server Env Present (${item.phase})`
                        : `Not Configured (${item.phase})`
                    }
                  />
                </div>
                <p className="mt-1.5 text-[var(--tsos-text-secondary)]">{item.description}</p>
              </div>
              <p className="mt-3 font-mono text-[10px] text-[var(--tsos-text-secondary)]">
                Config: {item.envHint}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
