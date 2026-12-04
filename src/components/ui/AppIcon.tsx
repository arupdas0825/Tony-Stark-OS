"use client";

import {
  Activity,
  AppWindow,
  Brain,
  Calculator,
  Calendar,
  ClipboardList,
  Clock,
  Cloud,
  Code2,
  Compass,
  Eye,
  FileText,
  Folder,
  Image as ImageIcon,
  Layers,
  Link2,
  Mail,
  Mic,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  StickyNote,
  Terminal,
  Trash2,
  Workflow,
} from "lucide-react";
import type { AppId } from "@/lib/contracts/desktop";

interface IconTheme {
  bg: string;
  fg: string;
  ring: string;
}

const APP_ICON_THEMES: Record<AppId, IconTheme> = {
  finder: {
    bg: "linear-gradient(145deg, #2563EB, #0EA5E9)",
    fg: "#FFFFFF",
    ring: "rgba(56, 189, 248, 0.35)",
  },
  browser: {
    bg: "linear-gradient(145deg, #0284C7, #38BDF8)",
    fg: "#FFFFFF",
    ring: "rgba(56, 189, 248, 0.3)",
  },
  assistant: {
    bg: "linear-gradient(145deg, #0F172A, #1E293B)",
    fg: "var(--tsos-arc-primary)",
    ring: "var(--tsos-arc-primary)",
  },
  studio: {
    bg: "linear-gradient(145deg, #1E293B, #334155)",
    fg: "#38BDF8",
    ring: "rgba(56, 189, 248, 0.35)",
  },
  notes: {
    bg: "linear-gradient(145deg, #D97706, #F59E0B)",
    fg: "#FFFFFF",
    ring: "rgba(251, 191, 36, 0.35)",
  },
  calendar: {
    bg: "linear-gradient(145deg, #DC2626, #F43F5E)",
    fg: "#FFFFFF",
    ring: "rgba(244, 63, 94, 0.3)",
  },
  mail: {
    bg: "linear-gradient(145deg, #1D4ED8, #3B82F6)",
    fg: "#FFFFFF",
    ring: "rgba(59, 130, 246, 0.3)",
  },
  drive: {
    bg: "linear-gradient(145deg, #0F766E, #14B8A6)",
    fg: "#FFFFFF",
    ring: "rgba(20, 184, 166, 0.3)",
  },
  vision: {
    bg: "linear-gradient(145deg, #6D28D9, #A855F7)",
    fg: "#FFFFFF",
    ring: "rgba(168, 85, 247, 0.35)",
  },
  terminal: {
    bg: "linear-gradient(145deg, #090D16, #1E293B)",
    fg: "#34D399",
    ring: "rgba(52, 211, 153, 0.3)",
  },
  settings: {
    bg: "linear-gradient(145deg, #475569, #64748B)",
    fg: "#F8FAFC",
    ring: "rgba(148, 163, 184, 0.3)",
  },
  trash: {
    bg: "linear-gradient(145deg, #334155, #475569)",
    fg: "#E2E8F0",
    ring: "rgba(148, 163, 184, 0.28)",
  },
  meetings: {
    bg: "linear-gradient(145deg, #BE123C, #E11D48)",
    fg: "#FFFFFF",
    ring: "rgba(225, 29, 72, 0.3)",
  },
  briefing: {
    bg: "linear-gradient(145deg, #B45309, #D4AF37)",
    fg: "#FFFFFF",
    ring: "rgba(212, 175, 55, 0.35)",
  },
  memory: {
    bg: "linear-gradient(145deg, #4F46E5, #6366F1)",
    fg: "#FFFFFF",
    ring: "rgba(99, 102, 241, 0.35)",
  },
  protocol: {
    bg: "linear-gradient(145deg, #0369A1, #06B6D4)",
    fg: "#FFFFFF",
    ring: "rgba(6, 182, 212, 0.35)",
  },
  connect: {
    bg: "linear-gradient(145deg, #047857, #10B981)",
    fg: "#FFFFFF",
    ring: "rgba(16, 185, 129, 0.3)",
  },
  shield: {
    bg: "linear-gradient(145deg, #1E3A8A, #2563EB)",
    fg: "#D4AF37",
    ring: "rgba(212, 175, 55, 0.35)",
  },
  calculator: {
    bg: "linear-gradient(145deg, #EA580C, #F97316)",
    fg: "#FFFFFF",
    ring: "rgba(249, 115, 22, 0.3)",
  },
  clock: {
    bg: "linear-gradient(145deg, #111827, #374151)",
    fg: "#F8FAFC",
    ring: "rgba(148, 163, 184, 0.3)",
  },
  "image-viewer": {
    bg: "linear-gradient(145deg, #7C3AED, #EC4899)",
    fg: "#FFFFFF",
    ring: "rgba(236, 72, 153, 0.3)",
  },
  "pdf-viewer": {
    bg: "linear-gradient(145deg, #991B1B, #DC2626)",
    fg: "#FFFFFF",
    ring: "rgba(220, 38, 38, 0.3)",
  },
  clipboard: {
    bg: "linear-gradient(145deg, #0E7490, #0891B2)",
    fg: "#FFFFFF",
    ring: "rgba(8, 145, 178, 0.3)",
  },
  catalog: {
    bg: "linear-gradient(145deg, #3730A3, #4F46E5)",
    fg: "#FFFFFF",
    ring: "rgba(79, 70, 229, 0.3)",
  },
};

export interface AppIconProps {
  appId: AppId;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AppIconProps["size"]>, { box: string; icon: string }> = {
  sm: { box: "h-6 w-6 rounded-[7px]", icon: "h-3.5 w-3.5" },
  md: { box: "h-10 w-10 rounded-[12px]", icon: "h-5 w-5" },
  lg: { box: "h-12 w-12 rounded-[14px]", icon: "h-6 w-6" },
  xl: { box: "h-14 w-14 rounded-[16px]", icon: "h-7 w-7" },
};

function renderGlyph(appId: AppId, iconClass: string) {
  switch (appId) {
    case "finder":
      return <Folder className={iconClass} strokeWidth={1.9} />;
    case "browser":
      return <Compass className={iconClass} strokeWidth={1.9} />;
    case "assistant":
      return (
        <svg viewBox="0 0 24 24" className={iconClass} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.75" />
          <circle
            cx="12"
            cy="12"
            r="5"
            stroke="var(--tsos-arc-secondary)"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case "studio":
      return <Code2 className={iconClass} strokeWidth={1.9} />;
    case "notes":
      return <StickyNote className={iconClass} strokeWidth={1.9} />;
    case "calendar":
      return <Calendar className={iconClass} strokeWidth={1.9} />;
    case "mail":
      return <Mail className={iconClass} strokeWidth={1.9} />;
    case "drive":
      return <Cloud className={iconClass} strokeWidth={1.9} />;
    case "vision":
      return <Eye className={iconClass} strokeWidth={1.9} />;
    case "terminal":
      return <Terminal className={iconClass} strokeWidth={1.9} />;
    case "settings":
      return <SlidersHorizontal className={iconClass} strokeWidth={1.9} />;
    case "trash":
      return <Trash2 className={iconClass} strokeWidth={1.9} />;
    case "meetings":
      return <Mic className={iconClass} strokeWidth={1.9} />;
    case "briefing":
      return <Activity className={iconClass} strokeWidth={1.9} />;
    case "memory":
      return <Brain className={iconClass} strokeWidth={1.9} />;
    case "protocol":
      return <Workflow className={iconClass} strokeWidth={1.9} />;
    case "connect":
      return <Link2 className={iconClass} strokeWidth={1.9} />;
    case "shield":
      return <ShieldCheck className={iconClass} strokeWidth={1.9} />;
    case "calculator":
      return <Calculator className={iconClass} strokeWidth={1.9} />;
    case "clock":
      return <Clock className={iconClass} strokeWidth={1.9} />;
    case "image-viewer":
      return <ImageIcon className={iconClass} strokeWidth={1.9} />;
    case "pdf-viewer":
      return <FileText className={iconClass} strokeWidth={1.9} />;
    case "clipboard":
      return <ClipboardList className={iconClass} strokeWidth={1.9} />;
    case "catalog":
      return <AppWindow className={iconClass} strokeWidth={1.9} />;
    default:
      return <Layers className={iconClass} strokeWidth={1.9} />;
  }
}

export function AppIcon({ appId, size = "md", className = "" }: AppIconProps) {
  const theme = APP_ICON_THEMES[appId] ?? APP_ICON_THEMES.finder;
  const dims = SIZE_CLASSES[size];

  return (
    <span
      aria-hidden="true"
      style={{
        background: theme.bg,
        color: theme.fg,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), 0 6px 16px -4px ${theme.ring}`,
      }}
      className={[
        "relative inline-flex shrink-0 items-center justify-center border border-white/15 select-none",
        dims.box,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {renderGlyph(appId, dims.icon)}
    </span>
  );
}

export function FocusMoonGlyph({ className = "h-4 w-4" }: { className?: string }) {
  return <Moon className={className} />;
}
