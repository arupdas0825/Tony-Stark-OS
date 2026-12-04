# Tony-Stark-OS

# TONY STARK OS (TSOS)

> **Your World. Your Intelligence. Your OS.**

TONY STARK OS (TSOS) is a macOS-inspired, browser-based, AI-powered cloud desktop and productivity environment built with Next.js App Router, TypeScript, Tailwind CSS v4, Zustand, Motion, Monaco Editor, IndexedDB, Vitest, and Playwright.

---

## Implemented Features (Frontend-First + ElevenLabs Multilingual Voice Engine)

- **Boot, 8-Step Onboarding & Lock Screen:** Skippable startup sequence, 8-step onboarding wizard (local profile, voice gender, 4 voice presets, custom assistant name, language `en`/`hi`/`bn`, address form, theme/wallpaper, review), and local prototype lock screen.
- **Desktop Environment:** Full-viewport spatial desktop with 6 curated wallpapers, Dark (`#080B12`) and Light themes, Center Interactive ARC Reactor behind windows, cursor-reactive canvas grid/particle background (toggleable in Control Center & Settings, respects `prefers-reduced-motion`), translucent Top Menu Bar, floating customizable Dock (bottom/left/right, magnification, auto-hide, pin/unpin), Launchpad Application Launcher, Universal Spotlight Search (`Ctrl/Cmd + K`), Control Center, Notification Center, and Virtual Workspaces (`W1–W3`).
- **Window Manager & Tabbed Controls:** Draggable, 8-direction resizable, minimizable, maximizable/restorable, snappable, fullscreen windows with macOS-style top-left red/yellow/green controls, right-side close (`×`) button, keyboard shortcuts (`Alt+W` / `Ctrl+W`, `Alt+M`, `Alt+L`, `Alt+J`, `Ctrl+1/2/3`, `Esc`), and closeable tabs in STARK Studio & STARK Browser.
- **Built-In Local Applications (24 modules):**
  - `STARK Finder` (IndexedDB virtual file system, folders, upload, download, preview, Trash/Restore)
  - `STARK Studio` (lazy-loaded `@monaco-editor/react` synced to VFS `Projects/`)
  - `STARK Browser` (tabs, history, bookmarks, sandboxed iframe + external-link fallback)
  - `Smart Notes` (categories, pinning, Markdown preview, local autosave)
  - `Calendar & Tasks` (month/week/day views, local events, tasks & reminders)
  - `JARVIS AI` (conversation sidebar, Local Demo command execution, Voice Mode, manual TTS test panel, Web Audio API reactive `ArcCore`)
  - `STARK Mail`, `STARK Drive`, `STARK Vision`, `Meeting Assistant`, `STARK Briefing`, `STARK Memory`, `STARK Protocol`, `STARK Connect`, `STARK Shield`, `System Settings` (17 categories), `Calculator`, `Terminal` (safe virtual commands only), `Clock`, `Image Viewer`, `PDF Viewer`, `Clipboard Manager`, `Trash`, and `Web App Catalog`.
- **ElevenLabs Multilingual Voice Engine (`POST /api/ai/tts`, `GET /api/ai/tts`, `POST /api/ai/tts/verify`):**
  - Supports **4 voice profiles** grouped by gender (`JARVIS`, `ULTRON` Male; `FRIDAY`, `EDITH` Female) and **3 languages** (`en`, `hi`, `bn`) across all 12 voice-language combinations.
  - Resolves language-specific Voice IDs (`{PROFILE}_{LANG}_VOICE_ID`) first, falling back to primary `{PROFILE}_VOICE_ID`.
  - Uses `eleven_v4` (default) or `eleven_v3`; rejects models that do not guarantee Bengali support without silent fallback.
  - Protects credits via server-side sliding-window rate limiting, same-origin checks, 500-char text cap, in-memory audio caching, and duplicate in-flight request deduplication.
  - Custom assistant display name remains independent of voice profile and language.

---

## Remaining Backend Integrations (Not Yet Connected)

- **Phase 2:** Auth.js / Google OAuth authentication, PostgreSQL + pgvector migrations, S3-compatible private cloud storage sync, live Gemini/OpenAI streaming chat & approval-gated tool execution.
- **Phase 3:** Semantic memory vector search, server speech-to-text meeting transcription, Google Calendar & YouTube integrations, grounded morning briefings.
- **Phase 4:** Gmail & GitHub connectors, multi-user collaboration, PWA offline service worker hardening.

---

## Local Setup & Verification

### 1. Install Dependencies

```bash
npm install
```

*(On Windows PowerShell, use `npm.cmd` if `.ps1` execution policy restricts `npm`.)*

### 2. Environment Configuration

Copy `.env.example` to `.env.local` (already excluded from Git in `.gitignore`):

```bash
cp .env.example .env.local
```

Server-only ElevenLabs variables supported in `.env.local`:

- `ELEVENLABS_API_KEY`
- `ELEVENLABS_MODEL_ID` (`eleven_v4` recommended, or `eleven_v3`)
- `JARVIS_VOICE_ID`, `ULTRON_VOICE_ID`, `FRIDAY_VOICE_ID`, `EDITH_VOICE_ID`
- Optional language overrides: `{JARVIS|ULTRON|FRIDAY|EDITH}_{EN|HI|BN}_VOICE_ID`

Never expose secrets with `NEXT_PUBLIC_` or commit `.env.local`.

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Verification Scripts

```bash
npm run lint        # ESLint checks
npm run typecheck   # TypeScript strict mode (tsc --noEmit)
npm run test        # Vitest unit & mocked integration tests
npm run build       # Production Next.js build
npm run test:e2e    # Playwright end-to-end verification in Chrome
```

---

## Manual Voice Testing Guide

1. Open [http://localhost:3000](http://localhost:3000) and complete or skip onboarding.
2. Open **STARK Connect** from Spotlight (`Ctrl/Cmd + K`) and click **Verify Connection** to confirm server ElevenLabs model/key status without generating audio automatically.
3. Open **System Settings → Voice Profiles** (or **JARVIS AI → Voice & AI**).
4. Choose **Male** (`JARVIS` / `ULTRON`) or **Female** (`FRIDAY` / `EDITH`), select **English (`en`)**, **Hindi (`hi`)**, or **Bengali (`bn`)**, optionally set an independent custom name (e.g., `ALEX`), and click **Preview Voice** or **Speak Custom Text**.
5. Observe the Web Audio-reactive **ARC Core** and **Center Desktop ARC Reactor** respond during playback, and use **Pause**, **Stop**, **Mute**, and **Volume** controls.
