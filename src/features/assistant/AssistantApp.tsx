"use client";

import { useDictation } from "./use-dictation";
import type { ElevenLabsStatusSnapshot } from "@/lib/contracts/tools";
import { useState, useEffect } from "react";
import {
  Activity,
  Brain,
  Loader2,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Paperclip,
  Play,
  Plus,
  Send,
  Settings,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button, SearchInput, StatusBadge } from "@/components/ui";
import { ArcCore } from "@/features/assistant/ArcCore";
import { useTtsPlayerStore } from "@/features/assistant/tts-store";
import { VoicePreviewControls } from "@/features/assistant/VoicePreviewControls";
import { APP_REGISTRY } from "@/features/desktop/app-registry";
import { useWorkspaceDataStore } from "@/features/desktop/data-store";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import { useWindowStore } from "@/features/windows/window-store";
import {
  ASSISTANT_LANGUAGES,
  CORE_STATES,
  LANGUAGE_LABELS,
  PERSONALITY_STYLES,
  VOICE_PREVIEW_TEXT,
  VOICE_PROFILES,
  VOICE_PROFILE_CATALOG,
  deriveVoiceGroup,
  formatWakePhrase,
  resolveAssistantDisplayName,
  type VoiceGroup,
} from "@/lib/contracts/assistant";
import type { AppId } from "@/lib/contracts/desktop";

type AssistantTab = "chat" | "voice" | "memory" | "activity";

const SUGGESTED_COMMANDS = [
  "Open Notes",
  "Open STARK Studio",
  "Open Calculator",
  "Switch to light theme",
  "Switch to dark theme",
  "Show system status",
  "Show my tasks",
  "Create note: Project ideas",
];

export interface AssistantAppProps {
  immersive?: boolean;
  onToggleImmersive?: () => void;
}

export function AssistantApp({ immersive = false, onToggleImmersive }: AssistantAppProps) {
  const prefs = useFoundationPreferencesStore((s) => s.preferences);
  const setVoiceProfile = useFoundationPreferencesStore((s) => s.setVoiceProfile);
  const setCustomName = useFoundationPreferencesStore((s) => s.setCustomName);
  const setLanguage = useFoundationPreferencesStore((s) => s.setLanguage);
  const setAddressForm = useFoundationPreferencesStore((s) => s.setAddressForm);
  const setPersonality = useFoundationPreferencesStore((s) => s.setPersonality);
  const setWakePhraseCustom = useFoundationPreferencesStore((s) => s.setWakePhraseCustom);
  const setTheme = useFoundationPreferencesStore((s) => s.setTheme);

  const activeWorkspace = useWorkspaceStore((s) => s.prefs.activeWorkspace);
  const lockScreen = useWorkspaceStore((s) => s.lockScreen);
  const openApp = useWindowStore((s) => s.openApp);

  const threads = useWorkspaceDataStore((s) => s.threads);
  const activeThreadId = useWorkspaceDataStore((s) => s.activeThreadId);
  const createThread = useWorkspaceDataStore((s) => s.createThread);
  const setActiveThread = useWorkspaceDataStore((s) => s.setActiveThread);
  const appendThreadMessage = useWorkspaceDataStore((s) => s.appendThreadMessage);
  const deleteThread = useWorkspaceDataStore((s) => s.deleteThread);
  const memories = useWorkspaceDataStore((s) => s.memories);
  const auditLog = useWorkspaceDataStore((s) => s.auditLog);
  const vfsNodes = useWorkspaceDataStore((s) => s.vfsNodes);
  const logAudit = useWorkspaceDataStore((s) => s.logAudit);

  const coreState = useTtsPlayerStore((s) => s.coreState);
  const audioLevel = useTtsPlayerStore((s) => s.audioLevel);
  const muted = useTtsPlayerStore((s) => s.muted);
  const lastTtsError = useTtsPlayerStore((s) => s.lastError);
  const setCoreState = useTtsPlayerStore((s) => s.setCoreState);
  const setMuted = useTtsPlayerStore((s) => s.setMuted);
  const speakText = useTtsPlayerStore((s) => s.speakText);
  const stopPlayback = useTtsPlayerStore((s) => s.stopPlayback);

  const [tab, setTab] = useState<AssistantTab>("chat");
  const [input, setInput] = useState("");
  const [manualSpeechText, setManualSpeechText] = useState(VOICE_PREVIEW_TEXT.en);
  const [threadSearch, setThreadSearch] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const dictation = useDictation(prefs.language, (text) => setInput((value) => [value, text].filter(Boolean).join(" ")));
  const micNotice = dictation.listening ? "Listening… click the microphone to stop." : dictation.notice;
  const [voiceStatus, setVoiceStatus] = useState<ElevenLabsStatusSnapshot | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/ai/tts", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => { if (response.ok) setVoiceStatus(await response.json()); })
      .catch(() => {});
    return () => controller.abort();
  }, [tab]);
  const selectedVoice = voiceStatus?.voiceMatrix.find((cell) =>
    cell.voiceProfile === prefs.voiceProfile && cell.language === prefs.language);
  const voiceLabel = !voiceStatus ? "Voice status unavailable" :
    !selectedVoice?.configured || !voiceStatus.apiKeyConfigured ? "Voice setup required" :
    !voiceStatus.modelSupported || ["error", "quota_exceeded"].includes(voiceStatus.status) ? "Voice service unavailable" : "Voice configured";
  const [selectedGender, setSelectedGender] = useState<VoiceGroup>(
    deriveVoiceGroup(prefs.voiceProfile),
  );

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const displayName = resolveAssistantDisplayName(prefs);
  const wakePhrase = formatWakePhrase(prefs);
  const profileMeta = VOICE_PROFILE_CATALOG[prefs.voiceProfile];

  const handleLocalCommandOrDemo = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || !activeThread) return;

    const fullUserText = attachedFileName ? `[Attached: ${attachedFileName}] ${trimmed}` : trimmed;
    appendThreadMessage(activeThread.id, { role: "user", content: fullUserText });
    setInput("");
    setAttachedFileName(null);
    setCoreState(muted ? "muted" : "thinking");

    const lower = trimmed.toLowerCase();
    let reply = "";
    let executedAction: string | undefined;

    if (lower.includes("light theme") || lower.includes("light mode")) {
      setTheme("light");
      executedAction = "Switched theme to Light mode";
      reply = `Done, ${prefs.addressForm}. Switched TSOS appearance to Light mode.`;
    } else if (lower.includes("dark theme") || lower.includes("dark mode")) {
      setTheme("dark");
      executedAction = "Switched theme to Dark mode";
      reply = `Done, ${prefs.addressForm}. Switched TSOS appearance to Dark mode.`;
    } else if (lower.includes("lock screen") || lower === "lock") {
      executedAction = "Activated local lock screen";
      reply = `Locking your local workspace, ${prefs.addressForm}.`;
      window.setTimeout(lockScreen, 350);
    } else if (lower.startsWith("open ")) {
      const target = lower.replace(/^open\s+/, "").trim();
      const match = APP_REGISTRY.find(
        (app) =>
          app.id === target ||
          app.title.toLowerCase().includes(target) ||
          app.shortLabel.toLowerCase().includes(target),
      );
      if (match) {
        openApp(match.id as AppId, activeWorkspace);
        executedAction = `Opened ${match.title}`;
        reply = `Opened ${match.title} in Workspace ${activeWorkspace}, ${prefs.addressForm}.`;
      } else {
        reply = `[Local Demo Response] Could not match an application named "${target}". Try "Open Notes", "Open Finder", "Open STARK Studio", or "Open Calculator".`;
      }
    } else if (/^(?:create note|add task):\s*\S/i.test(trimmed)) {
      const title = trimmed.slice(trimmed.indexOf(":") + 1).trim();
      const data = useWorkspaceDataStore.getState();
      if (lower.startsWith("create note:")) {
        const note = data.saveNote({ title, content: "", category: "Personal" });
        useWorkspaceStore.getState().selectNote(note.id);
        executedAction = "Created note";
      } else {
        data.addTask({ title, priority: "medium", completed: false, reminderEnabled: false });
        executedAction = "Added task";
      }
      reply = `${executedAction}: ${title}`;
    } else if (lower === "show my tasks") {
      const pending = useWorkspaceDataStore.getState().tasks.filter((task) => !task.completed);
      reply = pending.length ? pending.map((task) => task.title).join("\n") : "You have no pending tasks.";
    } else if (lower.includes("status") || lower.includes("provider")) {
      reply = `[Local Demo Response] ${displayName} (${prefs.voiceProfile} · ${LANGUAGE_LABELS[prefs.language]}) is ready. Gemini LLM reasoning is unconfigured; ElevenLabs multilingual voice synthesis can be tested manually under Voice & AI.`;
    } else {
      reply = 'Try “Open Notes”, “Create note: Project ideas”, “Add task: Review notes”, or “Show my tasks”.';
    }

    logAudit(displayName, executedAction ?? "Local assistant reply", trimmed.slice(0, 40));

    appendThreadMessage(activeThread.id, {
      role: "assistant",
      content: reply,
      isDemo: !executedAction,
      executedAction,
    });
    setCoreState(muted ? "muted" : "idle");
  };

  const handleGenderSelect = (group: VoiceGroup) => {
    setSelectedGender(group);
    if (deriveVoiceGroup(prefs.voiceProfile) !== group) {
      const next = VOICE_PROFILES.find((id) => VOICE_PROFILE_CATALOG[id].voiceGroup === group);
      if (next) setVoiceProfile(next);
    }
  };

  const handleLanguageChange = (lang: (typeof ASSISTANT_LANGUAGES)[number]) => {
    setLanguage(lang);
    setManualSpeechText(VOICE_PREVIEW_TEXT[lang]);
  };

  const filteredThreads = threads.filter(
    (t) => !threadSearch.trim() || t.title.toLowerCase().includes(threadSearch.toLowerCase()),
  );

  const attachableFiles = vfsNodes.filter((n) => n.kind === "file" && !n.trashed).slice(0, 6);

  return (
    <div className="flex h-full min-h-[380px] flex-col bg-[var(--tsos-surface)] text-[var(--tsos-text-primary)] md:flex-row">
      {/* Left Conversation Sidebar */}
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/70 p-3 md:w-64 md:border-b-0 md:border-r">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              style={{ backgroundColor: profileMeta.accentPair[0] }}
              className="h-2.5 w-2.5 rounded-full"
            />
            <span className="text-xs font-semibold tracking-wide">{displayName}</span>
          </div>
          <Button size="sm" variant="secondary" onClick={createThread} aria-label="New chat">
            <Plus className="h-3.5 w-3.5" />
            New
          </Button>
        </div>

        <SearchInput
          value={threadSearch}
          onChange={setThreadSearch}
          placeholder="Search chats..."
          className="mb-3"
        />

        <div className="flex max-h-28 flex-1 flex-col gap-1 overflow-y-auto md:max-h-none">
          {filteredThreads.map((thread) => (
            <div
              key={thread.id}
              className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                thread.id === activeThread?.id
                  ? "bg-[var(--tsos-accent)]/15 font-medium text-[var(--tsos-text-primary)]"
                  : "text-[var(--tsos-text-secondary)] hover:bg-[var(--tsos-glass-highlight)]"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveThread(thread.id);
                  setTab("chat");
                }}
                className="min-w-0 flex-1 truncate text-left"
              >
                {thread.title}
              </button>
              {threads.length > 1 && (
                <button
                  type="button"
                  onClick={() => deleteThread(thread.id)}
                  aria-label={`Delete ${thread.title}`}
                  className="ml-1 opacity-0 transition-opacity hover:text-[var(--tsos-status-error)] group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-[var(--tsos-border)] pt-3">
          {(
            [
              { id: "chat", label: "Console", icon: Volume2 },
              { id: "voice", label: "Voice & AI", icon: Settings },
              { id: "memory", label: "Memory", icon: Brain },
              { id: "activity", label: "Activity", icon: Activity },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  tab === item.id
                    ? "bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]"
                    : "bg-[var(--tsos-surface-elevated)] text-[var(--tsos-text-secondary)] hover:text-[var(--tsos-text-primary)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Assistant Stage */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tsos-border)] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <StatusBadge tone="neutral" label={voiceLabel} />
            <span className="hidden text-[11px] text-[var(--tsos-text-secondary)] sm:inline">
              {prefs.voiceProfile} ({LANGUAGE_LABELS[prefs.language]}) · Wake: &ldquo;{wakePhrase}
              &rdquo;
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant={voiceMode ? "primary" : "ghost"}
              onClick={() => setVoiceMode((v) => !v)}
            >
              Voice Mode
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setMuted(!muted)}
              aria-label={muted ? "Unmute assistant" : "Mute assistant"}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={stopPlayback}
              aria-label="Stop active state"
            >
              <Square className="h-3.5 w-3.5" />
            </Button>
            {onToggleImmersive && (
              <Button
                size="sm"
                variant="ghost"
                onClick={onToggleImmersive}
                aria-label={immersive ? "Exit immersive mode" : "Enter immersive mode"}
              >
                {immersive ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
            )}
          </div>
        </div>

        {tab === "chat" && (
          <div className="flex min-h-0 flex-1 flex-col">
            {voiceMode ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 overflow-y-auto p-6 text-center">
                <ArcCore
                  profile={prefs.voiceProfile}
                  state={coreState}
                  audioLevel={audioLevel}
                  size="lg"
                />
                <div className="w-full max-w-lg space-y-3">
                  <h3 className="text-lg font-semibold">
                    {displayName} · {profileMeta.toneSummary}
                  </h3>
                  <VoicePreviewControls
                    voiceProfile={prefs.voiceProfile}
                    language={prefs.language}
                  />
                  <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                    {CORE_STATES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setCoreState(st)}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] capitalize ${
                          coreState === st
                            ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/15 text-[var(--tsos-text-primary)]"
                            : "border-[var(--tsos-border)] text-[var(--tsos-text-secondary)]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                <div className="flex items-center gap-4 rounded-[var(--tsos-radius-md)] border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3.5">
                  <ArcCore
                    profile={prefs.voiceProfile}
                    state={coreState}
                    audioLevel={audioLevel}
                    size="sm"
                    showLabel={false}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {displayName} — {profileMeta.label} Voice ({profileMeta.toneSummary})
                    </p>
                    <p className="text-xs text-[var(--tsos-text-secondary)]">
                      Addressing you as &ldquo;{prefs.addressForm}&rdquo; · Language:{" "}
                      {LANGUAGE_LABELS[prefs.language]} · State: {coreState}
                    </p>
                  </div>
                </div>

                {activeThread?.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]"
                          : "border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] text-[var(--tsos-text-primary)]"
                      }`}
                    >
                      {msg.isDemo && (
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--tsos-gold)]">
                          Demonstration / Local Mode
                        </p>
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      {msg.executedAction && (
                        <p className="mt-1.5 text-[11px] font-medium text-[var(--tsos-status-ok)]">
                          ✓ Verified action: {msg.executedAction}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2 border-t border-[var(--tsos-border)] bg-[var(--tsos-bg-secondary)]/40 px-4 py-3">
              {micNotice && (
                <p className="rounded-lg border border-[var(--tsos-status-warn)]/35 bg-amber-500/10 px-3 py-1.5 text-[11px] text-[var(--tsos-text-primary)]">
                  {micNotice}
                </p>
              )}

              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => handleLocalCommandOrDemo(cmd)}
                    className="rounded-full border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-2.5 py-1 text-[11px] text-[var(--tsos-text-secondary)] hover:border-[var(--tsos-accent)] hover:text-[var(--tsos-text-primary)]"
                  >
                    {cmd}
                  </button>
                ))}
              </div>

              {attachedFileName && (
                <div className="flex items-center justify-between rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-1 text-xs">
                  <span>Attached local file: {attachedFileName}</span>
                  <button
                    type="button"
                    onClick={() => setAttachedFileName(null)}
                    className="text-[var(--tsos-text-secondary)] hover:text-[var(--tsos-text-primary)]"
                  >
                    Remove
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLocalCommandOrDemo(input);
                }}
                className="flex items-center gap-2"
              >
                <div className="relative">
                  <select
                    aria-label="Attach local VFS file"
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setAttachedFileName(e.target.value);
                    }}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  >
                    <option value="">Attach VFS file...</option>
                    {attachableFiles.map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                  <Button type="button" size="sm" variant="secondary" aria-label="Attach file">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant={dictation.listening ? "primary" : "secondary"}
                  onClick={dictation.toggle}
                  aria-pressed={dictation.listening}
                  aria-label="Toggle microphone"
                >
                  {dictation.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Message ${displayName} (${prefs.addressForm})...`}
                  className="min-w-0 flex-1 rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm focus:border-[var(--tsos-accent)] focus:outline-none"
                />

                <Button type="submit" variant="primary" size="sm" aria-label="Send message">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
        )}

        {tab === "voice" && (
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold">Voice Profile & Multilingual Engine</h3>
                <p className="text-xs text-[var(--tsos-text-secondary)]">
                  Custom name, voice profile, and language remain independent. All four presets
                  support English, Hindi, and Bengali.
                </p>
              </div>
              <ArcCore
                profile={prefs.voiceProfile}
                state={coreState}
                audioLevel={audioLevel}
                size="sm"
              />
            </div>

            <VoicePreviewControls voiceProfile={prefs.voiceProfile} language={prefs.language} />

            {/* Dedicated Manual Text-to-Speech Testing (without requiring Gemini) */}
            <div className="space-y-2.5 rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold">
                  Manual Voice Engine Test (No Gemini Required)
                </p>
                <span className="font-mono text-[10px] text-[var(--tsos-text-secondary)]">
                  {manualSpeechText.length}/500 chars
                </span>
              </div>
              <textarea
                rows={2}
                maxLength={500}
                value={manualSpeechText}
                onChange={(e) => setManualSpeechText(e.target.value)}
                placeholder="Enter English, Hindi, or Bengali text to synthesize via ElevenLabs..."
                className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface)] px-3 py-2 text-xs focus:border-[var(--tsos-accent)] focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {ASSISTANT_LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleLanguageChange(lang)}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                        prefs.language === lang
                          ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/15 font-medium"
                          : "border-[var(--tsos-border)] text-[var(--tsos-text-secondary)]"
                      }`}
                    >
                      Load {lang.toUpperCase()} sample
                    </button>
                  ))}
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={coreState === "generating"}
                  onClick={() =>
                    void speakText({
                      text: manualSpeechText,
                      voiceProfile: prefs.voiceProfile,
                      language: prefs.language,
                    })
                  }
                >
                  {coreState === "generating" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  Speak Custom Text
                </Button>
              </div>
              {lastTtsError && (
                <p className="text-[11px] text-[var(--tsos-status-error)]">{lastTtsError}</p>
              )}
            </div>

            <div className="flex gap-2">
              {(["male", "female"] as const).map((group) => (
                <Button
                  key={group}
                  size="sm"
                  variant={selectedGender === group ? "primary" : "secondary"}
                  onClick={() => handleGenderSelect(group)}
                  className="capitalize"
                >
                  {group} Voices
                </Button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {VOICE_PROFILES.filter(
                (id) => VOICE_PROFILE_CATALOG[id].voiceGroup === selectedGender,
              ).map((id) => {
                const meta = VOICE_PROFILE_CATALOG[id];
                const selected = prefs.voiceProfile === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setVoiceProfile(id)}
                    className={`rounded-[var(--tsos-radius-sm)] border p-4 text-left ${
                      selected
                        ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                        : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{meta.label}</span>
                      <span
                        className="h-3.5 w-7 rounded-full border border-white/20"
                        style={{
                          background: `linear-gradient(90deg, ${meta.accentPair[0]}, ${meta.accentPair[1]})`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-xs">{meta.toneSummary}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--tsos-text-secondary)]">
                      {meta.direction}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1 text-xs">
                <span className="font-medium text-[var(--tsos-text-secondary)]">
                  Custom Assistant Display Name
                </span>
                <input
                  type="text"
                  value={prefs.customName ?? ""}
                  onChange={(e) => setCustomName(e.target.value || null)}
                  placeholder="JARVIS (default)"
                  className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-[var(--tsos-text-secondary)]">Wake Phrase</span>
                <input
                  type="text"
                  value={prefs.wakePhraseCustom ?? ""}
                  onChange={(e) => setWakePhraseCustom(e.target.value || null)}
                  placeholder={`Hey ${displayName}`}
                  className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-[var(--tsos-text-secondary)]">Language</span>
                <select
                  value={prefs.language}
                  onChange={(e) =>
                    handleLanguageChange(e.target.value as (typeof ASSISTANT_LANGUAGES)[number])
                  }
                  className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
                >
                  {ASSISTANT_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {LANGUAGE_LABELS[lang]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-[var(--tsos-text-secondary)]">
                  Form of Address
                </span>
                <input
                  type="text"
                  value={prefs.addressForm}
                  onChange={(e) => setAddressForm(e.target.value)}
                  className="w-full rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[var(--tsos-text-secondary)]">
                Personality Style
              </span>
              <div className="flex gap-2">
                {PERSONALITY_STYLES.map((style) => (
                  <Button
                    key={style}
                    size="sm"
                    variant={prefs.personality === style ? "primary" : "secondary"}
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

        {tab === "memory" && (
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">Memory Quick Status</h3>
                <p className="text-xs text-[var(--tsos-text-secondary)]">
                  Memory is opt-in ({prefs.memoryEnabled ? "Enabled" : "Disabled"}). Manage entries
                  in STARK Memory.
                </p>
              </div>
              <Button size="sm" variant="primary" onClick={() => openApp("memory", activeWorkspace)}>
                Open STARK Memory
              </Button>
            </div>

            {memories.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--tsos-border)] p-6 text-center text-xs text-[var(--tsos-text-secondary)]">
                No local memories saved.
              </p>
            ) : (
              <ul className="space-y-2">
                {memories.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3 text-xs"
                  >
                    <span className="font-semibold uppercase text-[var(--tsos-accent)]">
                      {m.category}
                    </span>
                    <p className="mt-1">{m.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "activity" && (
          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            <h3 className="text-base font-semibold">Local AI & Workspace Activity</h3>
            {auditLog.length === 0 ? (
              <p className="text-xs text-[var(--tsos-text-secondary)]">No recorded actions yet.</p>
            ) : (
              <ul className="space-y-2">
                {auditLog.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-xs"
                  >
                    <span>
                      <strong>{entry.actor}</strong> · {entry.action} ({entry.target})
                    </span>
                    <span className="font-mono text-[10px] text-[var(--tsos-text-secondary)]">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
