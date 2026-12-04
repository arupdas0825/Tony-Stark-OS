export interface SmartNote {
  id: string;
  title: string;
  content: string;
  category: "Work" | "Personal" | "Engineering" | "Ideas";
  pinned: boolean;
  updatedAt: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: "Engineering" | "Meeting" | "Personal" | "Focus";
  location?: string;
  notes?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  dueDate?: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  reminderEnabled: boolean;
}

export type MailFolder = "inbox" | "sent" | "drafts" | "starred" | "trash";

export interface MailMessage {
  id: string;
  folder: MailFolder;
  from: string;
  to: string;
  subject: string;
  preview: string;
  body: string;
  timestamp: string;
  starred: boolean;
  unread: boolean;
  isSample: boolean;
}

export type MemoryCategory = "preference" | "goal" | "fact";

export interface MemoryEntry {
  id: string;
  category: MemoryCategory;
  text: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  trigger: string;
  condition: string;
  action: string;
  lastRunAt?: string;
  lastRunResult?: string;
}

export interface WorkflowRunLog {
  id: string;
  workflowId: string;
  workflowName: string;
  executedAt: string;
  status: "preview_success" | "skipped";
  summary: string;
}

export interface MeetingSession {
  id: string;
  title: string;
  createdAt: string;
  durationSeconds: number;
  consentGranted: boolean;
  transcript: string;
  summary: string;
  actionItems: string[];
  isSample: boolean;
}

export interface VisionAnalysisItem {
  id: string;
  fileName: string;
  dataUrl: string;
  prompt: string;
  response: string;
  createdAt: string;
  isDemo: boolean;
}

export interface AssistantChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  isDemo?: boolean;
  executedAction?: string;
}

export interface AssistantThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: AssistantChatMessage[];
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  source: "system" | "assistant" | "calendar" | "app";
  createdAt: string;
  read: boolean;
}

export interface ActivityAuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface ClipboardEntry {
  id: string;
  text: string;
  copiedAt: string;
  source: string;
}
