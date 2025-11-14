# Verifi OneHub — Project Overview

## Quick summary
Verifi OneHub is a desktop application (Electron) that provides a unified workspace for accessing multiple AI platforms (ChatGPT, Gemini, Claude, Perplexity, etc.) side-by-side. It uses a glassmorphic UI/theme with Tailwind CSS and is packaged using electron-builder. The app supports workspaces (saved site/layout configurations), webview-based site rendering, screenshots, quick notes, and auto-updates.

## Primary objectives
- Let users open multiple AI websites in a single, customizable desktop workspace.
- Enable workspace templates (research, development, content, analysis) for quick setup.
- Provide productivity features: notes panel, screenshot/export, split/triple layouts, and workspace management.
- Desktop first: offline packaging, auto-update, and cross-platform builds (Windows/macOS/Linux).

## Tech stack
- Electron (desktop shell) — main runtime.
- node/npm scripts for development and build.
- Tailwind CSS for styling (glassmorphic design tokens in `tailwind.config.js`).
- Vanilla JS for renderer logic; modularized into `app.js` / `app_new.js`.
- electron-store for local persistence.
- electron-updater for auto-update notifications.
- electron-builder for packaging and distribution.
- Small utilities: concurrently, uuid.

## Key features (implemented)
- Multi-webview workspace with tab/grid layouts (single/dual/triple/quad).
- Workspace templates and import/export of workspace JSON files.
- Persistent storage of workspaces and settings via `electron-store` (main process) and localStorage (renderer fallbacks).
- Notes panel with auto-save and workspace scoping.
- UI: glassmorphic theme, theme toggle (light/dark), Tailwind-based animations and utilities.
- Screenshot placeholders and logic (electron & browser fallback stubs exist).
- Auto-updates integrated via `electron-updater` (main process checks and notifications).
- Packaging scripts via `electron-builder` defined in `package.json`.

## Important files (high-level)
- `package.json` — project metadata, dependencies, and npm scripts (start, dev, build-css, build, dist, release).
- `src/main.js` — Electron main process: creates BrowserWindow, sets menu, IPC handlers, auto-update hooks, and app lifecycle.
- `src/preload.js` — Context-bridging between renderer and main (exposes secure APIs: store, workspace, file, system, menu listener).
- `src/renderer/index.html` — Root renderer HTML with layout, includes `css` and `js/app_new.js`.
- `src/renderer/js/app_new.js` — Primary renderer application logic (workspaces, webviews, UI interactions). This is the more feature-rich version.
- `src/renderer/js/app.js` — An alternate/previous renderer implementation (also present; may be legacy or in parallel development).
- `src/styles/input.css` & `src/styles/glassmorphic.css` — Styling; Tailwind input and additional glassmorphic rules.
- `tailwind.config.js` — Tailwind configuration and theme extensions.
- `assets/` — Packaging resources and build assets (icons, installer templates, etc.).
- `scripts/` — Helper scripts (build.bat, build.sh, notarize.js).

## Notable implementation details / architecture
- Main process responsibilities (`src/main.js`): window creation (preload injection), menu building, IPC handlers (store, workspace CRUD, file save for screenshots), and auto-updater event wiring with notifications to renderer.
- Preload acts as a secure bridge using `contextBridge.exposeInMainWorld('electronAPI', { ... })` — renderer calls use `ipcRenderer.invoke` to request store ops, file saves, update checks etc.
- Renderer renders the UI and manages webviews. Significant logic exists to manage dynamic webview creation, event handling (dom-ready, did-fail-load) and UI state.
- The app uses `webview` tags (webviewTag enabled in main) for embedding external sites. Security trade-offs: webview exposes remote content, so contextIsolation is enabled and nodeIntegration is disabled in renderer — good practice is followed in main/preload.
- Persistence: main uses `electron-store`, renderer uses localStorage for some features (notes, workspaces when not using IPC store).
- Build & packaging: `electron-builder` config in `package.json` (appId, productName, directories, files). `prebuild` runs Tailwind build. `dist` and `release` scripts call electron-builder.

## How to run (developer)
1. Install dependencies

   - On Windows PowerShell (from project root):

   ```powershell
   npm install
   ```

2. Development (Tailwind watching + Electron dev)

   - Starts Tailwind watcher and Electron in dev mode (uses concurrently):

   ```powershell
   npm run dev
   ```

   - Or build styles once and launch Electron:

   ```powershell
   npm run build-css; npm start
   ```

3. Production build / packaging

   - Create distributables using electron-builder (prebuild runs Tailwind build first):

   ```powershell
   npm run build       # uses electron-builder
   npm run dist        # build CSS then package (no publish)
   npm run dist:all    # package for win/mac/linux
   ```

4. Notes about environment

   - Electron version in `devDependencies` is ^27.x (check `package.json`), ensure installed Node version is compatible with that Electron build.
   - For macOS signing/notarization there are helper scripts in `scripts/` (notarize.js) and `assets/entitlements.mac.plist`.

## Security and developer cautions
- webview usage: the code allows `webviewTag: true`. The preload script provides a small, explicit API surface (good). Keep nodeIntegration off and contextIsolation true (already set). Avoid exposing powerful APIs directly on window.
- When embedding third-party AI sites, CORS, CSP, and login/session behavior may vary. Some sites (like chat.openai.com) may block embedding — the app already includes error handling for did-fail-load.
- If packaging for distribution, review `electron-updater` configuration (channel, publish) and certificate signing for macOS/Windows.

## Known TODOs / next steps (recommended)
- Consolidate renderer code: decide whether `app_new.js` is the main branch and remove duplicate/legacy `app.js` to avoid confusion.
- Add a small README with contributor/build notes and minimum Node/Electron versions.
- Strengthen security by reviewing exposed APIs in `preload.js` and auditing for any additional IPC channels.
- Add automated tests for core logic (workspaces CRUD, persistence). Consider a small unit test harness (Jest) for JS modules.
- Improve packaging targets and CI to build artifacts for releases (GitHub Actions + electron-builder).
- Validate which AI sites support embedding; optionally add proxying or OAuth flows if needed for some providers.

## Quick file map (short)
- package.json — scripts & dependencies
- src/main.js — Electron main process
- src/preload.js — IPC bridge
- src/renderer/index.html — UI entry
- src/renderer/js/app_new.js — main renderer logic
- src/renderer/js/app.js — alternate/legacy renderer logic
- src/styles/* — CSS assets; `input.css` is Tailwind input
- tailwind.config.js — Tailwind config
- assets/ — build resources, icons
- scripts/ — build and notarization scripts

---
Generated by project scan on 2025-11-10. If you'd like, I can:
- Add a short README.md and a CONTRIBUTING guide.
- Create a small run script or a dev checklist (Node/Electron version checks).
- Remove legacy files or annotate them in-place.

Tell me which follow-up you'd like and I will proceed (I can also open or edit any file automatically).