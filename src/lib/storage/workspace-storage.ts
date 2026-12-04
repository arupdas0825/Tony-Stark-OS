import {
  DEFAULT_WORKSPACE_PREFERENCES,
  WorkspacePreferencesSchema,
  type WorkspacePreferences,
} from "@/lib/contracts/workspace";

const WORKSPACE_STORAGE_KEY = "tsos.workspace.preferences.v1";

export function loadWorkspacePreferences(): WorkspacePreferences {
  if (typeof window === "undefined") {
    return DEFAULT_WORKSPACE_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE_PREFERENCES;
    const parsed: unknown = JSON.parse(raw);
    const result = WorkspacePreferencesSchema.safeParse(parsed);
    return result.success ? result.data : DEFAULT_WORKSPACE_PREFERENCES;
  } catch {
    return DEFAULT_WORKSPACE_PREFERENCES;
  }
}

export function saveWorkspacePreferences(prefs: WorkspacePreferences): void {
  if (typeof window === "undefined") return;
  try {
    const validated = WorkspacePreferencesSchema.parse(prefs);
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(validated));
  } catch {
    // Ignore quota or serialization errors safely.
  }
}

export function resetWorkspacePreferences(): WorkspacePreferences {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
    } catch {
      // Ignore removal errors.
    }
  }
  return DEFAULT_WORKSPACE_PREFERENCES;
}

/**
 * Reads a JSON value from localStorage with graceful fallback.
 */
export function loadLocalJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Saves a JSON value to localStorage safely.
 */
export function saveLocalJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments.
  }
}
