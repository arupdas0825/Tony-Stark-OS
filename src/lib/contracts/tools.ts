import { z } from "zod";
import type { AssistantLanguage, VoiceProfile } from "./assistant";

export const TOOL_RISK_LEVELS = ["low", "read", "write", "high"] as const;
export type ToolRiskLevel = (typeof TOOL_RISK_LEVELS)[number];

export const TOOL_STATUSES = ["success", "denied", "requires_approval", "error"] as const;
export type ToolStatus = (typeof TOOL_STATUSES)[number];

export const ToolRequestSchema = z.object({
  toolId: z.string().min(1).max(64),
  args: z.record(z.string(), z.unknown()),
  requestId: z.string().min(1).max(128),
});

export type ToolRequest = z.infer<typeof ToolRequestSchema>;

export const ToolResultSchema = z.object({
  requestId: z.string().min(1),
  status: z.enum(TOOL_STATUSES),
  data: z.unknown().optional(),
  errorCode: z.string().optional(),
  message: z.string().optional(),
});

export type ToolResult = z.infer<typeof ToolResultSchema>;

export type ProviderAvailability = "configured" | "unconfigured";

export interface ProviderStatusInfo {
  id: string;
  label: string;
  category: "ai" | "voice" | "auth" | "database" | "storage";
  status: ProviderAvailability;
  guidance: string;
}

export type ElevenLabsIntegrationState =
  | "not_configured"
  | "configured"
  | "verified"
  | "error"
  | "quota_exceeded";

export interface CreditUsageSummary {
  available: boolean;
  characterCount: number | null;
  characterLimit: number | null;
  remainingCredits: number | null;
  note: string;
}

export interface VoiceMatrixCell {
  voiceProfile: VoiceProfile;
  language: AssistantLanguage;
  configured: boolean;
  resolution: "language_override" | "primary" | "missing";
  envKey: string;
}

export interface ElevenLabsStatusSnapshot {
  status: ElevenLabsIntegrationState;
  apiKeyConfigured: boolean;
  modelId: string;
  modelSupported: boolean;
  supportedModels: readonly string[];
  lastError: string | null;
  lastVerifiedAt: string | null;
  creditInfo: CreditUsageSummary;
  voiceMatrix: VoiceMatrixCell[];
}
