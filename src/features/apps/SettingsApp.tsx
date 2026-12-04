"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button, Slider, StatusBadge, Toggle, useToastStore } from "@/components/ui";
import { StarkConnectApp } from "@/features/apps/StarkConnectApp";
import { StarkMemoryApp } from "@/features/apps/StarkMemoryApp";
import { StarkShieldApp } from "@/features/apps/StarkShieldApp";
import { VoicePreviewControls } from "@/features/assistant/VoicePreviewControls";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import {
  ASSISTANT_LANGUAGES,
  LANGUAGE_LABELS,
  PERSONALITY_STYLES,
  VOICE_PROFILES,
  VOICE_PROFILE_CATALOG,
  deriveVoiceGroup,
  formatWakePhrase,
  resolveAssistantDisplayName,
  type VoiceGroup,
} from "@/lib/contracts/assistant";
import { DOCK_POSITIONS, WALLPAPER_CATALOG } from "@/lib/contracts/workspace";

const SETTINGS_CATEGORIES = [
  "General",
  "Appearance",
  "Wallpaper",
  "Desktop and Dock",
  "Accessibility",
  "Notifications",
  "Sound",
  "AI Assistant",
  "Voice Profiles",
  "Language",
  "Memory",
  "Privacy and Security",
  "Connected Services",
  "Storage",
  "Keyboard Shortcuts",
  "User Profile",
  "About TSOS",
] as const;

export function SettingsApp() {
  const activeTab = useWorkspaceStore((s) => s.selectedSettingsTab);
  const setActiveTab = useWorkspaceStore((s) => s.setSelectedSettingsTab);
  const wsPrefs = useWorkspaceStore((s) => s.prefs);
  const setUserProfile = useWorkspaceStore((s) => s.setUserProfile);
  const setWallpaper = useWorkspaceStore((s) => s.setWallpaper);
  const setDockPosition = useWorkspaceStore((s) => s.setDockPosition);
  const setDockAutoHide = useWorkspaceStore((s) => s.setDockAutoHide);
  const setDockMagnification = useWorkspaceStore((s) => s.setDockMagnification);
  const setBrightness = useWorkspaceStore((s) => s.setBrightness);
  const setSoundEnabled = useWorkspaceStore((s) => s.setSoundEnabled);
  const setSoundVolume = useWorkspaceStore((s) => s.setSoundVolume);
  const setFocusMode = useWorkspaceStore((s) => s.setFocusMode);
  const setReducedMotion = useWorkspaceStore((s) => s.setReducedMotion);
  const setBackgroundEffects = useWorkspaceStore((s) => s.setBackgroundEffects);
  const setDoNotDisturb = useWorkspaceStore((s) => s.setDoNotDisturb);
  const setShowDesktopWidgets = useWorkspaceStore((s) => s.setShowDesktopWidgets);
  const restartOnboarding = useWorkspaceStore((s) => s.restartOnboarding);
  const resetAllWorkspacePrefs = useWorkspaceStore((s) => s.resetAllWorkspacePrefs);

  const aiPrefs = useFoundationPreferencesStore((s) => s.preferences);
  const setTheme = useFoundationPreferencesStore((s) => s.setTheme);
  const setVoiceProfile = useFoundationPreferencesStore((s) => s.setVoiceProfile);
  const setCustomName = useFoundationPreferencesStore((s) => s.setCustomName);
  const setLanguage = useFoundationPreferencesStore((s) => s.setLanguage);
  const setAddressForm = useFoundationPreferencesStore((s) => s.setAddressForm);
  const setPersonality = useFoundationPreferencesStore((s) => s.setPersonality);
  const setWakePhraseCustom = useFoundationPreferencesStore((s) => s.setWakePhraseCustom);
  const setWakeEnabled = useFoundationPreferencesStore((s) => s.setWakeEnabled);
  const resetAiPrefs = useFoundationPreferencesStore((s) => s.resetPreferences);

  const vfsNodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const notes = useWorkspaceDataStore((s) => s.notes);
  const pushToast = useToastStore((s) => s.pushToast);

  const [selectedGender, setSelectedGender] = useState<VoiceGroup>(
    deriveVoiceGroup(aiPrefs.voiceProfile),
  );

  const resolvedName = resolveAssistantDisplayName(aiPrefs);
  const currentTab = SETTINGS_CATEGORIES.includes(
    activeTab as (typeof SETTINGS_CATEGORIES)[number],
  )
    ? activeTab
    : "General";

  const handleResetAllPreferences = () => {
    resetAiPrefs();
    resetAllWorkspacePrefs();
    pushToast({ title: "Preferences Reset", message: "Defaults restored locally.", tone: "info" });
  };

  return (
    <div className="flex h-full flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] md:flex-row">
      <aside className="flex w-full shrink-0 flex-row gap-1 overflow-x-auto border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-2.5 md:w-56 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
        {SETTINGS_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveTab(cat)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors ${
              currentTab === cat
                ? "bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]"
                : "text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)] hover:text-[var(--tsos-text-primary)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </aside>

      <div className="min-w-0 flex-1 overflow-y-auto p-5">
        {currentTab === "General" && (
          <div className="max-w-xl space-y-5">
            <h2 className="text-lg font-semibold">General</h2>
            <div className="space-y-3 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4 text-xs">
              <p>Environment: <strong>TONY STARK OS (Local-First Frontend)</strong></p>
              <p>Active Assistant: <strong>{resolvedName}</strong> ({aiPrefs.voiceProfile} Voice)</p>
              <p>Active Workspace: <strong>Workspace {wsPrefs.activeWorkspace} of 3</strong></p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button size="sm" variant="secondary" onClick={restartOnboarding}>
                  Replay Onboarding Wizard
                </Button>
                <Button size="sm" variant="danger" onClick={handleResetAllPreferences}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Preferences
                </Button>
              </div>
            </div>
          </div>
        )}

        {currentTab === "Appearance" && (
          <div className="max-w-xl space-y-5">
            <h2 className="text-lg font-semibold">Appearance</h2>
            <div className="grid grid-cols-2 gap-3">
              {(["dark", "light"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTheme(mode)}
                  className={`rounded-xl border p-4 text-left text-sm capitalize ${
                    aiPrefs.theme === mode
                      ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12 font-semibold"
                      : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                  }`}
                >
                  {mode} Mode
                </button>
              ))}
            </div>
            <Slider
              label="Interface Brightness Preference"
              value={wsPrefs.brightness}
              min={50}
              max={100}
              valueLabel={`${wsPrefs.brightness}%`}
              onChange={setBrightness}
            />
          </div>
        )}

        {currentTab === "Wallpaper" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Wallpaper</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WALLPAPER_CATALOG.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => setWallpaper(wp.id)}
                  className={`overflow-hidden rounded-xl border text-left ${
                    wsPrefs.wallpaper === wp.id
                      ? "border-[var(--tsos-accent)] ring-1 ring-[var(--tsos-accent)]"
                      : "border-[var(--tsos-border)]"
                  }`}
                >
                  <div className="h-24 w-full" style={{ background: wp.previewGradient }} />
                  <div className="bg-[var(--tsos-surface-elevated)] p-3">
                    <p className="text-xs font-semibold">{wp.name}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--tsos-text-secondary)]">
                      {wp.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentTab === "Desktop and Dock" && (
          <div className="max-w-xl space-y-5">
            <h2 className="text-lg font-semibold">Desktop and Dock</h2>
            <div className="space-y-2">
              <span className="text-xs font-medium text-[var(--tsos-text-secondary)]">
                Dock Position
              </span>
              <div className="flex gap-2">
                {DOCK_POSITIONS.map((pos) => (
                  <Button
                    key={pos}
                    size="sm"
                    variant={wsPrefs.dockPosition === pos ? "primary" : "secondary"}
                    onClick={() => setDockPosition(pos)}
                    className="capitalize"
                  >
                    {pos}
                  </Button>
                ))}
              </div>
            </div>
            <Toggle
              checked={wsPrefs.dockMagnification}
              onChange={setDockMagnification}
              label="Dock Magnification"
              description="Smooth icon magnification when hovering over the dock."
            />
            <Toggle
              checked={wsPrefs.dockAutoHide}
              onChange={setDockAutoHide}
              label="Auto-Hide Dock"
              description="Dim dock until hovered or focused."
            />
            <Toggle
              checked={wsPrefs.showDesktopWidgets}
              onChange={setShowDesktopWidgets}
              label="Desktop Productivity Widgets"
              description="Show clock, tasks summary, and assistant card on desktop."
            />
          </div>
        )}

        {currentTab === "Accessibility" && (
          <div className="max-w-xl space-y-4">
            <h2 className="text-lg font-semibold">Accessibility</h2>
            <Toggle
              checked={wsPrefs.backgroundEffects}
              onChange={setBackgroundEffects}
              label="Cursor-Reactive Desktop Background"
              description="Subtle grid illumination and ambient particle field behind desktop windows."
            />
            <Toggle
              checked={wsPrefs.reducedMotion}
              onChange={setReducedMotion}
              label="Reduce Motion"
              description="Minimize window and dock animations in addition to OS prefers-reduced-motion."
            />
            <Toggle
              checked={wsPrefs.focusMode}
              onChange={setFocusMode}
              label="Focus Mode"
              description="Dim background distractions and silence transient alerts."
            />
          </div>
        )}

        {currentTab === "Notifications" && (
          <div className="max-w-xl space-y-4">
            <h2 className="text-lg font-semibold">Notifications</h2>
            <Toggle
              checked={wsPrefs.doNotDisturb}
              onChange={setDoNotDisturb}
              label="Do Not Disturb"
              description="Silence unread notification indicators in the top menu bar."
            />
          </div>
        )}

        {currentTab === "Sound" && (
          <div className="max-w-xl space-y-4">
            <h2 className="text-lg font-semibold">Sound Preferences</h2>
            <Toggle
              checked={wsPrefs.soundEnabled}
              onChange={setSoundEnabled}
              label="In-App Sound Effects"
              description="Controls TSOS application audio preference (not host OS mixer)."
            />
            <Slider
              label="In-App Volume"
              value={wsPrefs.soundVolume}
              valueLabel={`${wsPrefs.soundVolume}%`}
              onChange={setSoundVolume}
              disabled={!wsPrefs.soundEnabled}
            />
          </div>
        )}

        {currentTab === "AI Assistant" && (
          <div className="max-w-xl space-y-4">
            <h2 className="text-lg font-semibold">AI Assistant Identity</h2>
            <p className="text-xs text-[var(--tsos-text-secondary)]">
              Display name is independent of voice profile ({aiPrefs.voiceProfile}).
            </p>
            <label className="block space-y-1 text-xs">
              <span>Custom Assistant Name (Default: JARVIS)</span>
              <input
                type="text"
                value={aiPrefs.customName ?? ""}
                onChange={(e) => setCustomName(e.target.value || null)}
                placeholder="JARVIS"
                className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span>Wake Phrase</span>
              <input
                type="text"
                value={aiPrefs.wakePhraseCustom ?? ""}
                onChange={(e) => setWakePhraseCustom(e.target.value || null)}
                placeholder={formatWakePhrase(aiPrefs)}
                className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
              />
            </label>
            <Toggle
              checked={aiPrefs.wakeEnabled}
              onChange={setWakeEnabled}
              label="Active-Session Wake Word"
              description="Listens only while TSOS tab is active and mic permission is granted."
            />
            <div className="space-y-1.5">
              <span className="text-xs">Personality Style</span>
              <div className="flex gap-2">
                {PERSONALITY_STYLES.map((style) => (
                  <Button
                    key={style}
                    size="sm"
                    variant={aiPrefs.personality === style ? "primary" : "secondary"}
                    onClick={() => setPersonality(style)}
                    className="capitalize"
                  >
                    {style}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentTab === "Voice Profiles" && (
          <div className="max-w-2xl space-y-4">
            <div>
              <h2 className="text-lg font-semibold">Voice Profiles</h2>
              <p className="text-xs text-[var(--tsos-text-secondary)]">
                Four authorized presets across Male and Female groups. Selecting a voice or
                language never overwrites your custom assistant name.
              </p>
            </div>
            <div className="flex gap-2">
              {(["male", "female"] as const).map((g) => (
                <Button
                  key={g}
                  size="sm"
                  variant={selectedGender === g ? "primary" : "secondary"}
                  onClick={() => {
                    setSelectedGender(g);
                    if (deriveVoiceGroup(aiPrefs.voiceProfile) !== g) {
                      const first = VOICE_PROFILES.find(
                        (id) => VOICE_PROFILE_CATALOG[id].voiceGroup === g,
                      );
                      if (first) setVoiceProfile(first);
                    }
                  }}
                  className="capitalize"
                >
                  {g} Voices
                </Button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {VOICE_PROFILES.filter(
                (id) => VOICE_PROFILE_CATALOG[id].voiceGroup === selectedGender,
              ).map((id) => {
                const meta = VOICE_PROFILE_CATALOG[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setVoiceProfile(id)}
                    className={`rounded-xl border p-4 text-left text-xs ${
                      aiPrefs.voiceProfile === id
                        ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                        : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold">{meta.label}</p>
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-7 rounded-full border border-white/20"
                        style={{
                          background: `linear-gradient(90deg, ${meta.accentPair[0]}, ${meta.accentPair[1]})`,
                        }}
                      />
                    </div>
                    <p className="mt-1">{meta.toneSummary}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--tsos-text-secondary)]">
                      {meta.direction}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {ASSISTANT_LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-xl border p-2.5 text-left text-xs font-medium ${
                    aiPrefs.language === lang
                      ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                      : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>

            <VoicePreviewControls
              voiceProfile={aiPrefs.voiceProfile}
              language={aiPrefs.language}
            />
          </div>
        )}

        {currentTab === "Language" && (
          <div className="max-w-xl space-y-4">
            <h2 className="text-lg font-semibold">Language & Form of Address</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              {ASSISTANT_LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-xl border p-3 text-left text-xs font-medium ${
                    aiPrefs.language === lang
                      ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                      : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>
            <label className="block space-y-1 text-xs">
              <span>Preferred Form of Address</span>
              <input
                type="text"
                value={aiPrefs.addressForm}
                onChange={(e) => setAddressForm(e.target.value)}
                className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
              />
            </label>
            <VoicePreviewControls
              voiceProfile={aiPrefs.voiceProfile}
              language={aiPrefs.language}
            />
          </div>
        )}

        {currentTab === "Memory" && <StarkMemoryApp />}
        {currentTab === "Privacy and Security" && <StarkShieldApp />}
        {currentTab === "Connected Services" && <StarkConnectApp />}

        {currentTab === "Storage" && (
          <div className="max-w-xl space-y-4">
            <h2 className="text-lg font-semibold">Local Browser Storage</h2>
            <div className="space-y-2 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4 text-xs">
              <p>VFS Nodes Stored (IndexedDB): <strong>{vfsNodes.length}</strong></p>
              <p>Smart Notes Stored: <strong>{notes.length}</strong></p>
              <p>
                Total VFS File Bytes:{" "}
                <strong>
                  {vfsNodes.reduce((acc, n) => acc + (n.kind === "file" ? n.size : 0), 0)} bytes
                </strong>
              </p>
              <StatusBadge tone="neutral" label="Cloud Object Storage (S3) Pending Phase 2" />
            </div>
          </div>
        )}

        {currentTab === "Keyboard Shortcuts" && (
          <div className="max-w-xl space-y-3">
            <h2 className="text-lg font-semibold">Keyboard Shortcuts</h2>
            <div className="divide-y divide-[var(--tsos-border)] rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] text-xs">
              {[
                { keys: "Ctrl / Cmd + K", desc: "Open Universal Spotlight Search" },
                { keys: "Alt + L", desc: "Open Application Launcher" },
                { keys: "Alt + J", desc: "Open Central AI Assistant" },
                { keys: "Alt + W", desc: "Close Active Window" },
                { keys: "Alt + M", desc: "Minimize Active Window" },
                { keys: "Ctrl + 1 / 2 / 3", desc: "Switch Virtual Desktop Workspace" },
                { keys: "Escape", desc: "Close Active Overlay or Dialog" },
              ].map((sc) => (
                <div key={sc.keys} className="flex items-center justify-between px-4 py-2.5">
                  <span>{sc.desc}</span>
                  <kbd className="rounded border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-2 py-0.5 font-mono text-[11px]">
                    {sc.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentTab === "User Profile" && (
          <div className="max-w-xl space-y-4">
            <h2 className="text-lg font-semibold">Local User Profile</h2>
            <label className="block space-y-1 text-xs">
              <span>Display Name</span>
              <input
                type="text"
                value={wsPrefs.userProfile.displayName}
                onChange={(e) => setUserProfile({ displayName: e.target.value })}
                className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span>Role Label</span>
              <input
                type="text"
                value={wsPrefs.userProfile.roleLabel}
                onChange={(e) => setUserProfile({ roleLabel: e.target.value })}
                className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
              />
            </label>
          </div>
        )}

        {currentTab === "About TSOS" && (
          <div className="max-w-xl space-y-3 text-xs">
            <h2 className="text-lg font-semibold">About TONY STARK OS</h2>
            <p className="text-[var(--tsos-text-secondary)]">
              TONY STARK OS (TSOS) — Your World. Your Intelligence. Your OS.
            </p>
            <div className="space-y-1.5 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
              <p>Mode: <strong>Phase 1 Local-First Frontend Environment</strong></p>
              <p>Default Assistant: <strong>JARVIS</strong></p>
              <p>Voice Presets: <strong>JARVIS, ULTRON (Male) · FRIDAY, EDITH (Female)</strong></p>
              <p>Security Boundary: <strong>Browser sandbox only; no host OS control.</strong></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
