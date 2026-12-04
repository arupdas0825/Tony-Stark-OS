export type StatusTone = "ok" | "warn" | "error" | "neutral";

export interface StatusBadgeProps {
  tone?: StatusTone;
  label: string;
  className?: string;
}

const DOT_TONES: Record<StatusTone, string> = {
  ok: "bg-[var(--tsos-status-ok)]",
  warn: "bg-[var(--tsos-status-warn)]",
  error: "bg-[var(--tsos-status-error)]",
  neutral: "bg-[var(--tsos-status-neutral)]",
};

export function StatusBadge({
  tone = "neutral",
  label,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-2 rounded-[var(--tsos-radius-pill)]",
        "border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]",
        "px-3 py-1 text-xs font-medium text-[var(--tsos-text-primary)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${DOT_TONES[tone]}`}
      />
      <span>{label}</span>
    </span>
  );
}
