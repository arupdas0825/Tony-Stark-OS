"use client";

import { AppBoundary } from "./AppBoundary";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import type { AppId } from "@/lib/contracts/desktop";

function LoadingPane() {
  return (
    <div role="status" aria-label="Loading app" className="space-y-3 p-6">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

const StarkFinderApp = dynamic(
  () => import("@/features/apps/StarkFinderApp").then((m) => m.StarkFinderApp),
  { loading: LoadingPane },
);
const StarkStudioApp = dynamic(
  () => import("@/features/apps/StarkStudioApp").then((m) => m.StarkStudioApp),
  { loading: LoadingPane },
);
const StarkBrowserApp = dynamic(
  () => import("@/features/apps/StarkBrowserApp").then((m) => m.StarkBrowserApp),
  { loading: LoadingPane },
);
const AssistantApp = dynamic(
  () => import("@/features/assistant/AssistantApp").then((m) => m.AssistantApp),
  { loading: LoadingPane },
);
const SmartNotesApp = dynamic(
  () => import("@/features/apps/SmartNotesApp").then((m) => m.SmartNotesApp),
  { loading: LoadingPane },
);
const CalendarTasksApp = dynamic(
  () => import("@/features/apps/CalendarTasksApp").then((m) => m.CalendarTasksApp),
  { loading: LoadingPane },
);
const StarkMailApp = dynamic(
  () => import("@/features/apps/StarkMailApp").then((m) => m.StarkMailApp),
  { loading: LoadingPane },
);
const StarkDriveApp = dynamic(
  () => import("@/features/apps/StarkDriveApp").then((m) => m.StarkDriveApp),
  { loading: LoadingPane },
);
const StarkVisionApp = dynamic(
  () => import("@/features/apps/StarkVisionApp").then((m) => m.StarkVisionApp),
  { loading: LoadingPane },
);
const MeetingAssistantApp = dynamic(
  () => import("@/features/apps/MeetingAssistantApp").then((m) => m.MeetingAssistantApp),
  { loading: LoadingPane },
);
const StarkBriefingApp = dynamic(
  () => import("@/features/apps/StarkBriefingApp").then((m) => m.StarkBriefingApp),
  { loading: LoadingPane },
);
const StarkMemoryApp = dynamic(
  () => import("@/features/apps/StarkMemoryApp").then((m) => m.StarkMemoryApp),
  { loading: LoadingPane },
);
const StarkProtocolApp = dynamic(
  () => import("@/features/apps/StarkProtocolApp").then((m) => m.StarkProtocolApp),
  { loading: LoadingPane },
);
const StarkConnectApp = dynamic(
  () => import("@/features/apps/StarkConnectApp").then((m) => m.StarkConnectApp),
  { loading: LoadingPane },
);
const StarkShieldApp = dynamic(
  () => import("@/features/apps/StarkShieldApp").then((m) => m.StarkShieldApp),
  { loading: LoadingPane },
);
const SettingsApp = dynamic(
  () => import("@/features/apps/SettingsApp").then((m) => m.SettingsApp),
  { loading: LoadingPane },
);
const CalculatorApp = dynamic(
  () => import("@/features/apps/UtilityApps").then((m) => m.CalculatorApp),
  { loading: LoadingPane },
);
const TerminalApp = dynamic(
  () => import("@/features/apps/UtilityApps").then((m) => m.TerminalApp),
  { loading: LoadingPane },
);
const ClockApp = dynamic(
  () => import("@/features/apps/UtilityApps").then((m) => m.ClockApp),
  { loading: LoadingPane },
);
const ImageViewerApp = dynamic(
  () => import("@/features/apps/UtilityApps").then((m) => m.ImageViewerApp),
  { loading: LoadingPane },
);
const PdfViewerApp = dynamic(
  () => import("@/features/apps/UtilityApps").then((m) => m.PdfViewerApp),
  { loading: LoadingPane },
);
const ClipboardApp = dynamic(
  () => import("@/features/apps/UtilityApps").then((m) => m.ClipboardApp),
  { loading: LoadingPane },
);
const TrashApp = dynamic(
  () => import("@/features/apps/UtilityApps").then((m) => m.TrashApp),
  { loading: LoadingPane },
);
const CatalogApp = dynamic(
  () => import("@/features/apps/UtilityApps").then((m) => m.CatalogApp),
  { loading: LoadingPane },
);

export function AppRenderer({ appId }: { appId: AppId }) {
  return <AppBoundary key={appId}><AppContent appId={appId} /></AppBoundary>;
}

function AppContent({ appId }: { appId: AppId }) {
  switch (appId) {
    case "finder":
      return <StarkFinderApp />;
    case "studio":
      return <StarkStudioApp />;
    case "browser":
      return <StarkBrowserApp />;
    case "assistant":
      return (
        <AssistantApp
          onToggleImmersive={() =>
            useWorkspaceStore.getState().setAssistantImmersive(true)
          }
        />
      );
    case "notes":
      return <SmartNotesApp />;
    case "calendar":
      return <CalendarTasksApp />;
    case "mail":
      return <StarkMailApp />;
    case "drive":
      return <StarkDriveApp />;
    case "vision":
      return <StarkVisionApp />;
    case "meetings":
      return <MeetingAssistantApp />;
    case "briefing":
      return <StarkBriefingApp />;
    case "memory":
      return <StarkMemoryApp />;
    case "protocol":
      return <StarkProtocolApp />;
    case "connect":
      return <StarkConnectApp />;
    case "shield":
      return <StarkShieldApp />;
    case "settings":
      return <SettingsApp />;
    case "calculator":
      return <CalculatorApp />;
    case "terminal":
      return <TerminalApp />;
    case "clock":
      return <ClockApp />;
    case "image-viewer":
      return <ImageViewerApp />;
    case "pdf-viewer":
      return <PdfViewerApp />;
    case "clipboard":
      return <ClipboardApp />;
    case "trash":
      return <TrashApp />;
    case "catalog":
      return <CatalogApp />;
    default:
      return null;
  }
}
