import type { ToolRiskLevel } from "@/lib/contracts/tools";

/**
 * Phase 2 tool registry and approval policy foundation.
 * Destructive or external actions require explicit single-use approval tokens.
 */
export const TOOL_POLICY_SUMMARY: Record<ToolRiskLevel, string> = {
  low: "Allowed within active session with explicit user intent.",
  read: "Requires scoped read permission and active user context.",
  write: "Requires validated target and user confirmation for consequential changes.",
  high: "Requires explicit preview, single-use approval token, and audit record.",
};
