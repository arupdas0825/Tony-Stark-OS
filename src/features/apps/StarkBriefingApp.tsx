"use client";

import { Activity, Calendar, CheckSquare, CloudOff, TrendingUp, Video } from "lucide-react";
import { StatusBadge } from "@/components/ui";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";

export function StarkBriefingApp() {
  const events = useWorkspaceDataStore((s) => s.events);
  const tasks = useWorkspaceDataStore((s) => s.tasks);
  const userName = useWorkspaceStore((s) => s.prefs.userProfile.displayName);

  const pendingTasks = tasks.filter((t) => !t.completed);

  return (
    <div className="h-full space-y-5 overflow-y-auto bg-[var(--tsos-surface)] p-5 text-[var(--tsos-text-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tsos-border)] pb-4">
        <div>
          <h2 className="text-xl font-semibold">Personal Briefing — {userName}</h2>
          <p className="text-xs text-[var(--tsos-text-secondary)]">
            {new Date().toLocaleDateString([], {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        <StatusBadge tone="neutral" label="Local Schedule Active · External Feeds Disconnected" />
      </div>

      {/* Real Local Data Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Calendar className="h-4 w-4 text-[var(--tsos-accent)]" />
              Today&apos;s Local Schedule
            </span>
            <StatusBadge tone="ok" label="Local Calendar" />
          </div>
          {events.length === 0 ? (
            <p className="text-xs text-[var(--tsos-text-secondary)]">No scheduled events.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {events.slice(0, 4).map((e) => (
                <li
                  key={e.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-3 py-2"
                >
                  <span className="font-medium">{e.title}</span>
                  <span className="text-[var(--tsos-text-secondary)]">
                    {e.date} · {e.startTime}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <CheckSquare className="h-4 w-4 text-[var(--tsos-gold)]" />
              Pending Tasks ({pendingTasks.length})
            </span>
            <StatusBadge tone="ok" label="Local Tasks" />
          </div>
          {pendingTasks.length === 0 ? (
            <p className="text-xs text-[var(--tsos-text-secondary)]">All tasks complete.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {pendingTasks.slice(0, 4).map((t) => (
                <li
                  key={t.id}
                  className="rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-3 py-2"
                >
                  {t.title}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Explicitly Disconnected / Sample Sections */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Weather Widget",
            icon: CloudOff,
            status: "Provider Disconnected",
            body: "Live weather telemetry is not connected. No temperature values are fabricated.",
          },
          {
            title: "News Feed",
            icon: Activity,
            status: "Sample / Unconfigured",
            body: "Grounded news retrieval activates in Phase 3 when search & news adapters are authorized.",
          },
          {
            title: "YouTube Analytics",
            icon: Video,
            status: "OAuth Not Connected",
            body: "Channel metrics, latest uploads, and comment drafts require Google OAuth in Phase 3.",
          },
          {
            title: "Market Watchlist",
            icon: TrendingUp,
            status: "Sample / Informational",
            body: "Market feeds are disconnected. Briefings are general information only, never investment advice.",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4 text-xs"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Icon className="h-4 w-4 text-[var(--tsos-text-secondary)]" />
                  {card.title}
                </span>
              </div>
              <StatusBadge tone="warn" label={card.status} className="mb-2" />
              <p className="leading-relaxed text-[var(--tsos-text-secondary)]">{card.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
