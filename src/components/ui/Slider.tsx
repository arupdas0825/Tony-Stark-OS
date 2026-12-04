"use client";

export interface SliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  valueLabel?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  label,
  valueLabel,
  onChange,
  disabled,
}: SliderProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[var(--tsos-text-primary)]">{label}</span>
        <span className="font-mono text-[var(--tsos-text-secondary)]">
          {valueLabel ?? `${value}`}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--tsos-border-strong)] accent-[var(--tsos-accent)] disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
}
