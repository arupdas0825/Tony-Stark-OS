import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";

export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-[var(--tsos-border)]/40 ${className}`}
    />
  );
}

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--tsos-radius-md)] border border-dashed border-[var(--tsos-border)] px-6 py-10 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--tsos-surface-elevated)] text-[var(--tsos-text-secondary)]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="text-sm font-semibold text-[var(--tsos-text-primary)]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[var(--tsos-text-secondary)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  action?: ReactNode;
}

export function ErrorState({
  title = "Unavailable",
  message,
  action,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[var(--tsos-radius-md)] border border-[var(--tsos-status-error)]/40 bg-red-500/10 px-6 py-8 text-center"
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-500/20 text-[var(--tsos-status-error)]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-[var(--tsos-text-primary)]">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-[var(--tsos-text-secondary)]">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
