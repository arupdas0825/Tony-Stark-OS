"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, Sparkles, User, Volume2 } from "lucide-react";
import { Button, GlassPanel, StatusBadge } from "@/components/ui";
import { VoicePreviewControls } from "@/features/assistant/VoicePreviewControls";
import { useFoundationPreferencesStore } from "@/features/desktop/theme-store";
import { useWorkspaceStore } from "@/features/desktop/workspace-store";
import {
  ASSISTANT_LANGUAGES,
  LANGUAGE_LABELS,
  VOICE_PROFILES,
  VOICE_PROFILE_CATALOG,
  deriveVoiceGroup,
  formatWakePhrase,
  resolveAssistantDisplayName,
  type VoiceGroup,
} from "@/lib/contracts/assistant";
import { WALLPAPER_CATALOG } from "@/lib/contracts/workspace";

const TOTAL_STEPS = 8;

const AVATAR_COLORS = ["#38BDF8", "#D4AF37", "#A855F7", "#F97316", "#10B981", "#EF4444"];
const ADDRESS_PRESETS = ["Sir", "Ma'am", "Boss", "Captain", "Director"];

export function OnboardingFlow() {
  const [step, setStep] = useState(1);

  const prefs = useFoundationPreferencesStore((s) => s.preferences);
  const setVoiceProfile = useFoundationPreferencesStore((s) => s.setVoiceProfile);
  const setCustomName = useFoundationPreferencesStore((s) => s.setCustomName);
  const setLanguage = useFoundationPreferencesStore((s) => s.setLanguage);
  const setAddressForm = useFoundationPreferencesStore((s) => s.setAddressForm);
  const setTheme = useFoundationPreferencesStore((s) => s.setTheme);

  const wsPrefs = useWorkspaceStore((s) => s.prefs);
  const setUserProfile = useWorkspaceStore((s) => s.setUserProfile);
  const setWallpaper = useWorkspaceStore((s) => s.setWallpaper);
  const completeOnboarding = useWorkspaceStore((s) => s.completeOnboarding);
  const skipOnboarding = useWorkspaceStore((s) => s.skipOnboarding);

  const [selectedGender, setSelectedGender] = useState<VoiceGroup>(
    deriveVoiceGroup(prefs.voiceProfile),
  );
  const [nameInput, setNameInput] = useState(prefs.customName ?? "");

  const filteredVoices = VOICE_PROFILES.filter(
    (id) => VOICE_PROFILE_CATALOG[id].voiceGroup === selectedGender,
  );

  const handleGenderChange = (group: VoiceGroup) => {
    setSelectedGender(group);
    if (deriveVoiceGroup(prefs.voiceProfile) !== group) {
      const firstInGroup = VOICE_PROFILES.find(
        (id) => VOICE_PROFILE_CATALOG[id].voiceGroup === group,
      );
      if (firstInGroup) setVoiceProfile(firstInGroup);
    }
  };

  const handleNext = () => {
    if (step === 5) {
      setCustomName(nameInput.trim() || null);
    }
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
    } else {
      completeOnboarding();
    }
  };

  const activeWallpaper =
    WALLPAPER_CATALOG.find((w) => w.id === wsPrefs.wallpaper) ?? WALLPAPER_CATALOG[0]!;
  const resolvedName = resolveAssistantDisplayName({
    customName: nameInput.trim() || null,
    voiceProfile: prefs.voiceProfile,
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="TONY STARK OS Onboarding"
      style={{ background: activeWallpaper.previewGradient }}
      className="fixed inset-0 z-[180] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
    >
      <div className="w-full max-w-2xl">
        <GlassPanel elevation="strong" className="overflow-hidden p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] font-mono text-xs font-bold text-[var(--tsos-accent)]">
                TS
              </div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--tsos-text-secondary)]">
                Step {step} of {TOTAL_STEPS}
              </span>
            </div>

            <button
              type="button"
              onClick={skipOnboarding}
              className="text-xs font-medium text-[var(--tsos-text-secondary)] hover:text-[var(--tsos-text-primary)]"
            >
              Skip Onboarding
            </button>
          </div>

          <div className="mb-6 h-1 w-full overflow-hidden rounded-full bg-[var(--tsos-border)]">
            <div
              className="h-full rounded-full bg-[var(--tsos-accent)] transition-all duration-200"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.18 }}
              className="min-h-[290px]"
            >
              {step === 1 && (
                <div className="space-y-4 py-4">
                  <StatusBadge tone="ok" label="Local-First Desktop Environment" />
                  <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Welcome to TONY STARK OS
                  </h1>
                  <p className="text-sm leading-relaxed text-[var(--tsos-text-secondary)]">
                    A macOS-inspired spatial desktop built for productivity, coding, files, and
                    personal intelligence. Everything in this frontend runs locally in your browser
                    without requiring external API keys or cloud accounts.
                  </p>
                  <div className="grid gap-3 pt-2 sm:grid-cols-3">
                    {[
                      { title: "Spatial Windows", desc: "Drag, resize, snap & virtual desktops" },
                      { title: "Custom AI Identity", desc: "4 voices & independent assistant name" },
                      { title: "Local Persistence", desc: "IndexedDB files, notes & preferences" },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-3"
                      >
                        <p className="text-xs font-semibold">{item.title}</p>
                        <p className="mt-1 text-[11px] text-[var(--tsos-text-secondary)]">
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-semibold">Create your local profile</h2>
                    <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
                      Stored locally in your browser. No cloud account registration is required.
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div
                      style={{ backgroundColor: wsPrefs.userProfile.avatarColor }}
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-[#080B12] shadow-md"
                    >
                      {wsPrefs.userProfile.displayName.slice(0, 2).toUpperCase() || <User />}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {AVATAR_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setUserProfile({ avatarColor: color })}
                          aria-label={`Select avatar color ${color}`}
                          style={{ backgroundColor: color }}
                          className={`h-7 w-7 rounded-full border-2 transition-transform ${
                            wsPrefs.userProfile.avatarColor === color
                              ? "scale-110 border-white"
                              : "border-transparent opacity-80 hover:opacity-100"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--tsos-text-secondary)]">
                        Display Name
                      </span>
                      <input
                        type="text"
                        value={wsPrefs.userProfile.displayName}
                        onChange={(e) => setUserProfile({ displayName: e.target.value })}
                        placeholder="Tony"
                        className="w-full rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm focus:border-[var(--tsos-accent)] focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--tsos-text-secondary)]">
                        Role Label
                      </span>
                      <input
                        type="text"
                        value={wsPrefs.userProfile.roleLabel}
                        onChange={(e) => setUserProfile({ roleLabel: e.target.value })}
                        placeholder="Lead Architect"
                        className="w-full rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm focus:border-[var(--tsos-accent)] focus:outline-none"
                      />
                    </label>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-semibold">Select preferred AI voice gender</h2>
                    <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
                      Choose a voice group first. Both groups provide identical capabilities.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {(
                      [
                        {
                          group: "male" as const,
                          title: "Male Voice Profiles",
                          subtitle: "Includes JARVIS (Blue/Gold) and ULTRON (Red/Black)",
                        },
                        {
                          group: "female" as const,
                          title: "Female Voice Profiles",
                          subtitle: "Includes FRIDAY (Orange/Gold) and EDITH (Purple/Cyan)",
                        },
                      ] as const
                    ).map((opt) => {
                      const active = selectedGender === opt.group;
                      return (
                        <button
                          key={opt.group}
                          type="button"
                          onClick={() => handleGenderChange(opt.group)}
                          className={`flex flex-col items-start rounded-[var(--tsos-radius-md)] border p-5 text-left transition-all ${
                            active
                              ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12"
                              : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] hover:border-[var(--tsos-border-strong)]"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between">
                            <Volume2 className="h-5 w-5 text-[var(--tsos-accent)]" />
                            {active && <Check className="h-4 w-4 text-[var(--tsos-accent)]" />}
                          </div>
                          <span className="mt-4 text-base font-semibold">{opt.title}</span>
                          <span className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
                            {opt.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Select {selectedGender === "male" ? "Male" : "Female"} AI voice profile
                    </h2>
                    <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
                      Each preset defines your ARC Core color accent and future voice synthesis profile.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {filteredVoices.map((profileId) => {
                      const meta = VOICE_PROFILE_CATALOG[profileId];
                      const selected = prefs.voiceProfile === profileId;
                      return (
                        <button
                          key={profileId}
                          type="button"
                          onClick={() => setVoiceProfile(profileId)}
                          className={`rounded-[var(--tsos-radius-md)] border p-5 text-left transition-all ${
                            selected
                              ? "border-[var(--tsos-accent)] bg-[var(--tsos-surface-elevated)] ring-1 ring-[var(--tsos-accent)]"
                              : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]/70 hover:border-[var(--tsos-border-strong)]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-base font-semibold">{meta.label}</span>
                            <span
                              aria-hidden="true"
                              className="h-4 w-8 rounded-full border border-white/20"
                              style={{
                                background: `linear-gradient(90deg, ${meta.accentPair[0]}, ${meta.accentPair[1]})`,
                              }}
                            />
                          </div>
                          <p className="mt-2 text-xs font-medium text-[var(--tsos-text-primary)]">
                            {meta.toneSummary}
                          </p>
                          <p className="mt-1 text-[11px] text-[var(--tsos-text-secondary)]">
                            {meta.direction}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <VoicePreviewControls
                    voiceProfile={prefs.voiceProfile}
                    language={prefs.language}
                    compact
                  />
                </div>
              )}

              {step === 5 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-semibold">Customize assistant name</h2>
                    <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
                      Default name is JARVIS. Custom names stay completely independent of your
                      selected voice profile ({prefs.voiceProfile}).
                    </p>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--tsos-text-secondary)]">
                      Assistant Display Name (leave blank for default)
                    </span>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="JARVIS"
                      maxLength={32}
                      className="w-full rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3.5 py-2.5 text-sm focus:border-[var(--tsos-accent)] focus:outline-none"
                    />
                  </label>

                  <div className="rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4">
                    <p className="text-xs text-[var(--tsos-text-secondary)]">Preview</p>
                    <p className="mt-1 text-sm font-semibold">
                      Display Name: <span className="text-[var(--tsos-accent)]">{resolvedName}</span>{" "}
                      · Voice Profile: <span>{prefs.voiceProfile}</span>
                    </p>
                    <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
                      Wake phrase: &ldquo;Hey {resolvedName}&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-semibold">Language and form of address</h2>
                    <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
                      Choose how your assistant communicates and addresses you.
                    </p>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {ASSISTANT_LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLanguage(lang)}
                        className={`rounded-[var(--tsos-radius-sm)] border px-3.5 py-2.5 text-left text-sm transition-colors ${
                          prefs.language === lang
                            ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12 font-semibold"
                            : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                        }`}
                      >
                        {LANGUAGE_LABELS[lang]}
                      </button>
                    ))}
                  </div>

                  <VoicePreviewControls
                    voiceProfile={prefs.voiceProfile}
                    language={prefs.language}
                    compact
                  />

                  <div className="space-y-2">
                    <span className="text-xs font-medium text-[var(--tsos-text-secondary)]">
                      Preferred Form of Address
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {ADDRESS_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAddressForm(preset)}
                          className={`rounded-full border px-3 py-1 text-xs font-medium ${
                            prefs.addressForm === preset
                              ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)] text-[var(--tsos-accent-foreground)]"
                              : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={prefs.addressForm}
                      onChange={(e) => setAddressForm(e.target.value)}
                      placeholder="Custom address (e.g. Alex)"
                      className="mt-2 w-full rounded-[var(--tsos-radius-sm)] border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] px-3 py-2 text-sm focus:border-[var(--tsos-accent)] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {step === 7 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-xl font-semibold">Theme and spatial wallpaper</h2>
                    <p className="mt-1 text-xs text-[var(--tsos-text-secondary)]">
                      You can change themes and wallpapers anytime from Control Center or Settings.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {(["dark", "light"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTheme(mode)}
                        className={`rounded-[var(--tsos-radius-sm)] border p-3 text-left capitalize ${
                          prefs.theme === mode
                            ? "border-[var(--tsos-accent)] bg-[var(--tsos-accent)]/12 font-semibold"
                            : "border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)]"
                        }`}
                      >
                        {mode} Mode
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {WALLPAPER_CATALOG.map((wp) => (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => setWallpaper(wp.id)}
                        className={`overflow-hidden rounded-[var(--tsos-radius-sm)] border text-left ${
                          wsPrefs.wallpaper === wp.id
                            ? "border-[var(--tsos-accent)] ring-1 ring-[var(--tsos-accent)]"
                            : "border-[var(--tsos-border)]"
                        }`}
                      >
                        <div className="h-16 w-full" style={{ background: wp.previewGradient }} />
                        <div className="bg-[var(--tsos-surface-elevated)] px-2.5 py-2">
                          <p className="truncate text-xs font-medium">{wp.name}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 8 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2 text-[var(--tsos-accent)]">
                    <Sparkles className="h-5 w-5" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Ready to Launch
                    </span>
                  </div>
                  <h2 className="text-2xl font-semibold">Enter your TSOS desktop</h2>
                  <p className="text-xs text-[var(--tsos-text-secondary)]">
                    Your preferences are saved locally in your browser and can be reset anytime via
                    Settings.
                  </p>

                  <div className="grid gap-3 rounded-[var(--tsos-radius-md)] border border-[var(--tsos-border)] bg-[var(--tsos-surface-elevated)] p-4 text-xs sm:grid-cols-2">
                    <div>
                      <span className="text-[var(--tsos-text-secondary)]">Local Profile</span>
                      <p className="mt-0.5 font-semibold">
                        {wsPrefs.userProfile.displayName} ({wsPrefs.userProfile.roleLabel})
                      </p>
                    </div>
                    <div>
                      <span className="text-[var(--tsos-text-secondary)]">Assistant & Voice</span>
                      <p className="mt-0.5 font-semibold">
                        {resolvedName} · Voice: {prefs.voiceProfile} ({deriveVoiceGroup(prefs.voiceProfile)})
                      </p>
                    </div>
                    <div>
                      <span className="text-[var(--tsos-text-secondary)]">Wake Phrase & Address</span>
                      <p className="mt-0.5 font-semibold">
                        {formatWakePhrase({ ...prefs, customName: nameInput.trim() || null })} ·{" "}
                        {prefs.addressForm}
                      </p>
                    </div>
                    <div>
                      <span className="text-[var(--tsos-text-secondary)]">Appearance</span>
                      <p className="mt-0.5 font-semibold capitalize">
                        {prefs.theme} · {activeWallpaper.name}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between border-t border-[var(--tsos-border)] pt-4">
            <Button
              variant="ghost"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </Button>

            <Button variant="primary" onClick={handleNext}>
              {step === TOTAL_STEPS ? "Enter Desktop" : "Continue"}
              {step < TOTAL_STEPS && <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
