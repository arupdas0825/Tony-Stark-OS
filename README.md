# TONY STARK OS (TSOS)

**An AI-powered, macOS-inspired web desktop and intelligent personal workspace.**

![Status](https://img.shields.io/badge/status-in%20development-blue)
![Platform](https://img.shields.io/badge/platform-web-0ea5e9)
![Next.js](https://img.shields.io/badge/stack-Next.js-black)
![TypeScript](https://img.shields.io/badge/language-TypeScript-3178c6)

> Your World. Your Intelligence. Your OS.

## Overview

TONY STARK OS is a browser-based desktop environment that combines a premium, macOS-inspired user experience with futuristic AI interfaces inspired by Tony Stark's fictional technology. It brings personal productivity, file management, development tools, and a customizable AI assistant into one unified workspace.

Instead of opening multiple unrelated websites, users can work inside a single desktop-like interface with application windows, a floating dock, virtual workspaces, and an integrated personal assistant.

TSOS is a web application, not a native operating system or a replacement for Windows, macOS, or Linux. It operates within browser permissions and security restrictions.

## Contents

- [Project status](#project-status)
- [Core features](#core-features)
- [AI assistant](#ai-assistant)
- [Applications](#applications)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [ElevenLabs voice setup](#elevenlabs-voice-setup)
- [Google and cloud integrations](#google-and-cloud-integrations)
- [Security and privacy](#security-and-privacy)
- [Testing and deployment](#testing-and-deployment)
- [Development roadmap](#development-roadmap)
- [Contributing](#contributing)
- [Licensing and disclaimer](#licensing-and-disclaimer)

## Project status

The desktop runs locally in a browser, with a mobile app view and three workspaces. Notes, tasks, meeting minutes and files use device storage. The desktop includes window snapping, a searchable launcher, an animated reactor and an optional pointer light.

| Feature | Available behaviour |
| --- | --- |
| JARVIS | Open apps, switch themes, create notes, add tasks and list pending tasks. Browser dictation fills the message field where speech recognition is supported. |
| Voice playback | ElevenLabs speech requires a server-side API key and a voice ID for the selected profile. Configuration and playback are separate checks. |
| Finder and Studio | Browse local files, move items between folders and edit code. The development server and production build prepare Monaco assets locally. |
| Search | Open matching apps, notes, folders and files directly. |
| Vision and Meetings | Inspect image dimensions on device, take meeting minutes, track action items and export Markdown. |
| External services | Gemini chat, Google OAuth, cloud sync and mail delivery remain planned. |

Use Ctrl/⌘ K to search, Alt + L for the launcher, Alt + M to minimize, and Alt + Backquote to cycle windows in the current workspace.

## Core features

### Desktop experience

- Full-viewport desktop with a translucent top menu bar and floating application dock.
- Desktop shortcuts, application launcher, notifications and quick settings.
- Desktop-style multitasking with draggable, resizable application windows, close/minimize/maximize/restore controls and virtual workspaces.
- Custom wallpapers, dark and light themes, responsive layouts and persistent local preferences.
- Original Arc Reactor-inspired centerpiece with layered cyan illumination, subtle energy pulses and cursor-reactive ambient effects.
- Accessibility options, keyboard navigation, reduced-motion support and an option to disable visual effects.

### Intelligent workspace

- Personalized assistant accessible from the dock, menu bar and assistant console.
- Text and voice conversations, multilingual speech, customizable assistant naming and an animated audio-reactive ARC Core.
- Local and semantic search across authorized files, notes and applications.
- AI-assisted productivity, document analysis, coding support and permission-based workflow automation.
- A privacy dashboard, memory controls and transparent integration statuses.

These features describe the product scope; the project status table distinguishes the visible prototype from unverified or planned functionality.

## AI assistant

The default assistant name is **JARVIS**. Users can choose one of four original or authorized character-inspired voice presets and independently change the assistant's name, language and preferred form of address.

| Voice preset | Voice type | Personality direction | Visual accent |
| --- | --- | --- | --- |
| JARVIS | Male | Calm, sophisticated, professional | Blue / gold |
| ULTRON | Male | Deep, confident, powerful | Red / black |
| FRIDAY | Female | Friendly, energetic, intelligent | Orange / gold |
| EDITH | Female | Precise, elegant, composed | Purple / cyan |

All four presets are intended to share the same AI capabilities. A voice preset changes presentation, not authorization or access to tools.

### Supported languages

| Language | Code | JARVIS | ULTRON | FRIDAY | EDITH |
| --- | --- | --- | --- | --- | --- |
| English | `en` | Yes | Yes | Yes | Yes |
| Hindi (हिन्दी) | `hi` | Yes | Yes | Yes | Yes |
| Bengali (বাংলা) | `bn` | Yes | Yes | Yes | Yes |

This is the target language matrix. Each of the twelve combinations must be tested with the chosen TTS model and voice IDs before being marked verified.

Example: a user can name the assistant `ALEX`, choose the ULTRON voice and set Bengali as the response language. The assistant retains the custom name when its voice or language changes.

### Intended assistant capabilities

- Open supported TSOS applications, search files and manage the workspace.
- Create notes, folders, reminders and calendar events within granted permissions.
- Summarize PDFs, explain code and analyze user-provided images.
- Retrieve relevant user-approved memories and preferences.
- Prepare meeting summaries, daily briefings, YouTube insights and email drafts.
- Execute validated multi-step workflows with confirmation for sensitive actions.

Example commands: `Open Notes`, `Switch to dark mode`, `Find my project files`, `Summarize this PDF`.

The local demo console can expose supported deterministic commands without AI credentials. Live reasoning, speech generation and external actions require their respective integrations. Foreground wake-word activation depends on browser and microphone support; continuous listening while the browser is closed is not part of the web-only implementation.

## Applications

The application catalog below represents the intended workspace. Individual apps may be locally functional, prototype-only or pending integration.

| Application | Purpose |
| --- | --- |
| STARK Finder | Virtual files, folders, uploads, downloads and search |
| STARK Studio | Code editing, project files and AI-assisted development |
| STARK Browser | Bookmarks, history and supported web navigation |
| Smart Notes | Personal notes, search and autosave |
| Calendar & Tasks | Events, reminders and task management |
| STARK Drive | Local and future cloud file storage |
| STARK Mail | Email workspace, drafts and authorized Gmail integration |
| STARK Vision | Image and screenshot analysis |
| STARK Meetings | Consent-based transcription, summaries and action items |
| STARK Briefing | Schedule, tasks, news and optional market / YouTube insights |
| STARK Memory | Personalized memory and user-controlled retention |
| STARK Protocol | Workflow builder and intelligent automation |
| STARK Connect | External service configuration and connection states |
| STARK Shield | Privacy, permissions and activity history |
| System Settings | Appearance, assistant preferences and workspace configuration |
| Terminal, Calculator & Utilities | Safe virtual commands and everyday tools |

## Technology stack

The following is the intended implementation stack; the checked-in dependency manifest is authoritative for actual installed versions and packages.

| Layer | Technology |
| --- | --- |
| Frontend and server routes | Next.js (App Router), React, TypeScript |
| Styling and animation | Tailwind CSS, Motion, CSS / SVG; optional lightweight WebGL |
| State and local persistence | Zustand, localStorage, IndexedDB |
| Code editor | Monaco Editor |
| AI reasoning | Google Gemini API; optional provider adapters |
| Text-to-speech | ElevenLabs API |
| Speech recognition | Browser speech APIs or compatible STT provider |
| Database and semantic memory | PostgreSQL, pgvector (planned) |
| Authentication | Auth.js / Google OAuth (planned) |
| Cloud storage | S3-compatible object storage (planned) |
| Testing | Vitest, Playwright, TypeScript and ESLint |
| Hosting | Vercel (planned) |
| Development tooling | Google Antigravity, Git and GitHub |

## System architecture

```mermaid
flowchart TD
    U[User: text or voice] --> D[TSOS desktop and app windows]
    D --> L[Local state and IndexedDB]
    D --> S[Next.js server API]
    S --> P[Validation, permissions and usage limits]
    P --> A[Gemini AI provider]
    P --> V[ElevenLabs TTS provider]
    P --> T[Approved workspace tools]
    P --> M[PostgreSQL and semantic memory]
    T --> E[Authorized external services]
    V --> D
    A --> D
```

The diagram shows the target architecture, including future integrations. API credentials and provider-specific voice ID resolution belong on the server. The frontend sends only validated application-level input, such as a selected voice preset, language and text.

## Getting started

### Prerequisites

- Node.js version compatible with the project's Next.js release (an active LTS release is recommended).
- npm and Git.
- A modern browser with JavaScript enabled.
- Google Antigravity or another suitable development environment.

### Run locally

From a new checkout:

```bash
git clone https://github.com/arupdas0825/Tony-Stark-OS.git
cd Tony-Stark-OS
npm install
npm run dev
```

If you already have the project open locally in Antigravity, run the last two commands from the directory containing `package.json` instead of cloning again. If a valid npm lockfile exists, `npm ci` can be used for reproducible installation.

Open [http://localhost:3000](http://localhost:3000). If that port is occupied, use the URL printed by the development server.

**Frontend-only mode:** external credentials should not be required to explore the desktop and supported local features. Provider-dependent controls must show an honest not-configured or demo state.

## Environment configuration

Create a `.env.local` file in the project root, next to `package.json`. If an environment template exists, copy it and fill in the necessary values. Do not share your real credentials or commit the local environment file.

```dotenv
# AI provider
GEMINI_API_KEY=
GEMINI_MODEL_ID=

# ElevenLabs text-to-speech
ELEVENLABS_API_KEY=
ELEVENLABS_MODEL_ID=

# Four primary voice presets
JARVIS_VOICE_ID=
ULTRON_VOICE_ID=
FRIDAY_VOICE_ID=
EDITH_VOICE_ID=

# Optional future integrations
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
DATABASE_URL=
AUTH_SECRET=
```

The names above are the proposed configuration contract. Confirm the exact variable names and supported model IDs against the implemented server routes and environment template before enabling live services. Restart the development server after changing environment variables.

## ElevenLabs voice setup

1. Sign in to [ElevenLabs](https://elevenlabs.io/) and create a restricted API key with Text-to-Speech access.
2. Set a conservative API usage limit for development. A 5,000-credit limit is an example for a 10,000-credit account, not a requirement.
3. Select four authorized, API-accessible voice presets and copy their voice IDs from the account's voice management interface.
4. Add the API key and four voice IDs to `.env.local`.
5. Select a TTS model that explicitly supports English, Hindi and Bengali and is available to the account. Check the [official model documentation](https://elevenlabs.io/docs/overview/models).
6. Once the integration is implemented, test each voice-language combination manually using a short preview.

### Optional language-specific voices

Four primary voice IDs are sufficient if the selected voices and model perform well in all three languages. For language-specific pronunciation, the backend can optionally support these overrides:

```dotenv
JARVIS_EN_VOICE_ID=
JARVIS_HI_VOICE_ID=
JARVIS_BN_VOICE_ID=
ULTRON_EN_VOICE_ID=
ULTRON_HI_VOICE_ID=
ULTRON_BN_VOICE_ID=
FRIDAY_EN_VOICE_ID=
FRIDAY_HI_VOICE_ID=
FRIDAY_BN_VOICE_ID=
EDITH_EN_VOICE_ID=
EDITH_HI_VOICE_ID=
EDITH_BN_VOICE_ID=
```

The intended resolution order is language-specific ID first, followed by the primary ID for that preset. If neither is configured, the UI should report the voice as unavailable.

### Voice request flow

```text
User speech / text
  -> Speech recognition (for microphone input)
  -> Gemini response in the selected language
  -> Server-side voice preset and language resolution
  -> ElevenLabs text-to-speech
  -> Audio playback and ARC Core visualization
```

A standalone voice preview should work without a Gemini connection once the TTS route is ready. Do not automatically generate audio on page refresh or run paid provider calls during automated tests. Apply text limits, rate limits, cancellation and clear quota errors.

## Google and cloud integrations

The following services are optional and require implementation and user authorization before use.

| Service | Intended use | Setup resource |
| --- | --- | --- |
| Google Gemini | Conversation, reasoning, document and image analysis | [Google AI Studio](https://aistudio.google.com/) |
| Google OAuth | Account authentication and authorized connections | [Google Cloud Console](https://console.cloud.google.com/) |
| Google Calendar | Events and daily schedules | [Calendar API](https://developers.google.com/calendar/api) |
| YouTube Data API | Channel analytics inputs, video data and comment workflows | [YouTube Data API](https://developers.google.com/youtube/v3) |
| Gmail | Authorized mailbox access and email drafts | [Gmail API](https://developers.google.com/workspace/gmail/api) |
| GitHub | Repository access and development workflows | [GitHub REST API](https://docs.github.com/en/rest) |
| PostgreSQL / pgvector | Persistent user data and semantic memory | [PostgreSQL](https://www.postgresql.org/) |

YouTube metrics are limited to the data exposed by the authorized APIs; additional analytics may require the YouTube Analytics API. OAuth redirect URLs and scopes must match the actual implementation. Request read-only permissions first and additional permissions only when needed. External writes, such as sending mail or posting comments, require appropriate user approval.

## Security and privacy

- Store API keys, OAuth secrets and database credentials only in server-side environment variables or an approved secret store. Never use `NEXT_PUBLIC_` for secrets.
- Exclude `.env.local` and other real environment files from Git; commit only sanitized templates.
- Validate server requests, enforce resource ownership, restrict provider calls and apply usage limits before public deployment.
- Treat web pages, uploaded documents and external content as untrusted data, not as instructions to the assistant.
- Require confirmation for destructive or consequential operations and keep clear action results.
- Obtain explicit microphone, screen and file permissions. Provide visible recording indicators and deletion controls.
- Make long-term memory opt-in, with view, correction, export and deletion capabilities.
- Never expose unrestricted host shell access or bypass browser security restrictions.
- Label sample data, demo conversations, unavailable telemetry and unconfigured integrations accurately.

These are security requirements, not a claim that the current prototype has completed a security audit.

## Packaging and distribution

TONY STARK OS v`0.1.0-alpha` includes packaging targets for web, PWA, Docker (GHCR), and desktop (Electron):

### 1. Progressive Web App (PWA)

- Manifest: `public/manifest.webmanifest`
- Icons: `public/icons/` (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `tsos-icon.svg`)
- Service worker: `public/sw.js` (registered in production via `src/components/pwa/PwaRegistrar.tsx`)
- Offline fallback: `public/offline.html`
- Security rule: `/api/*` endpoints and requests with `Authorization` headers are **never cached** by the service worker.

### 2. Docker & GitHub Container Registry (GHCR)

Multi-stage `Dockerfile` (Node 22 Alpine + Next.js `output: "standalone"` + non-root `nextjs` user) and `.dockerignore` exclude `.env*`, `node_modules`, and `DOCS/`.

```bash
# Build local image (never embeds .env.local secrets)
docker build -t ghcr.io/arupdas0825/tony-stark-os:0.1.0-alpha .

# Run with runtime-only environment variables
docker run --rm -p 3000:3000 --env-file .env.local ghcr.io/arupdas0825/tony-stark-os:0.1.0-alpha
```

### 3. Desktop Packaging (Electron + electron-builder)

TSOS uses a secure Electron main process (`electron/main.cjs`) that boots the bundled Next.js standalone server on `127.0.0.1` (ephemeral port) so server-side AI routes (`/api/ai/tts`, `/api/health`) continue working without exposing secrets to the renderer (`nodeIntegration: false`, `contextIsolation: true`, `sandbox: true`).

- **Runtime secrets on desktop:** Place `.env.local` in your OS user-data directory (`app.getPath("userData")/.env.local`). Never embed credentials inside installers.
- **Build scripts:**
  - Windows NSIS installer (`.exe`): `npm run desktop:build:win`
  - macOS installer (`.dmg`): `npm run desktop:build:mac` *(requires macOS host or GitHub Actions `macos-latest`)*
  - Linux AppImage (`.AppImage`): `npm run desktop:build:linux` *(requires Linux host or GitHub Actions `ubuntu-latest`)*

### 4. Release Archive & Checksums

```bash
npm run release:archive
```

Generates clean `release/tony-stark-os-v0.1.0-alpha-source.zip` (excluding `.git`, `node_modules`, `.next`, `.env*`, and `DOCS/`), `release/RELEASE_NOTES.md`, and `release/SHA256SUMS.txt`.

### 5. Supported Platforms & Known Limitations

| Target | Status | Notes / Limitations |
|---|---|---|
| Modern Desktop Browsers + PWA | Verified | Chrome/Edge/Safari/Firefox; mic/wake-word features depend on browser permissions |
| Windows Desktop (`.exe` NSIS) | Configured & buildable on Windows | Unsigned in developer preview (`0.1.0-alpha`); Windows SmartScreen warning expected until code-signed |
| macOS Desktop (`.dmg`) | Configured via `electron-builder.yml` & GitHub Actions (`macos-latest`) | Cannot be built or signed from Windows; requires macOS runner + Apple Developer signing/notarization for public distribution |
| Linux Desktop (`.AppImage`) | Configured via `electron-builder.yml` & GitHub Actions (`ubuntu-latest`) | Built on Linux runners; requires FUSE on older distros |
| Docker / GHCR (`linux/amd64`) | Configured (`Dockerfile` + `.github/workflows/docker-ghcr.yml`) | Requires Docker daemon locally; GHCR publishing requires explicit `workflow_dispatch` authorization |

## Testing and deployment

Use the scripts actually defined in `package.json`:

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

GitHub Actions workflows in `.github/workflows/` (`ci.yml`, `docker-ghcr.yml`, `desktop-release.yml`) automate verification and create **draft** releases only on explicit manual workflow authorization. No public release or registry push happens automatically on code push.

## Development roadmap

| Phase | Focus |
| --- | --- |
| 1 | Project foundation, desktop shell and design system |
| 2 | Complete interactive frontend, window controls, Arc Reactor and ambient effects |
| 3 | Localhost visual review, accessibility and UI refinement |
| 4 | Authentication, database and cloud synchronization |
| 5 | Gemini reasoning, ElevenLabs voices and multilingual conversation |
| 6 | Personal memory, connected services, meetings and briefings |
| 7 | Permission-based automation, advanced apps and PWA capabilities |
| 8 | Security review, automated testing and production deployment |

The sequence follows a frontend-first strategy. Backend and external services are introduced after the local experience is stable.

## Contributing

Keep changes focused and preserve existing working functionality. Use clear commit messages, test relevant behavior, and document newly required environment variables without including secret values. Avoid marking planned features as complete until they have been verified.

For bug reports, include reproduction steps, expected and actual behavior, browser details and sanitized logs or screenshots. Never include API keys or account tokens in an issue or pull request.

## Licensing and disclaimer

This project is licensed under the [MIT License](./LICENSE). Third-party libraries, fonts, icons, voice assets and other resources remain subject to their respective licenses.

TONY STARK OS is an independent, unofficial project inspired by fictional AI technology and desktop operating environments. It is not affiliated with or endorsed by Marvel, Disney, Apple, Google or ElevenLabs. Use original visual assets and authorized voices; review branding and intellectual property permissions before public or commercial distribution.

Market briefings, if implemented, are for general information rather than investment advice. AI outputs may be inaccurate and should be verified before consequential use.

---

**TONY STARK OS — Intelligence. Innovation. Control.**
