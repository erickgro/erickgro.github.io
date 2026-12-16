# Revisión de reels (prototype)

Static HTML/JS/CSS prototype with no build step (React 18, htm, Font Awesome, and Tailwind via CDNs / pre-built CSS).

## Run & Deploy
- **Deploy:** Upload the folder keeping its directory structure intact.
- **Local:** Open `index.html`, or serve with any local static server (e.g. VS Code Live Server) if browser restrictions block video playback over `file://`.
- **Optional bundle:** `tools/build-single-file.mjs` bundles the app into a single HTML file.

## Project files

| File | Purpose |
|---|---|
| `css/theme.css` | Theme variables (colors, fonts, radius), custom components, desktop layout |
| `css/tailwind.css` | Pre-built Tailwind CSS (do not rely on unused utility classes) |
| `js/data.js` | Version (`RR.VERSION`), weeks, videos, audio/character/design data, copy |
| `js/store.js` | State management and `localStorage` persistence |
| `js/ui.js` | Shared UI components, icons, sheets, dialogs, toast, device workarounds |
| `js/pins.js` | Pins (v3.138; reels v3.139): file coordinates ↔ screen (`RR.mediaMap`), the pin layer, pin visuals, video frame stills (`RR.videoSnapshot`), `RR.exportPins()` |
| `js/app.js` | App shell, navigation, side menu / desktop sidebar, keyboard handling |
| `js/screens/main.js` | Screen 1: header, week/month view, player, bottom bar |
| `js/screens/changes.js` | Screen 2: "Pedir cambios" workspace (overlay on mobile, side panel on desktop) |
| `js/screens/library.js` | Music, voice, character, and script libraries + image preview |
| `js/screens/design.js` | "Diseño" section: library tabs, search, detail viewer, review & changes |
| `js/screens/summary.js` | Screen 3: batch summary and final submission |
| `assets/` | Videos, posters, audio, character images, design images, script |
| `samsung-test.html` | Standalone test page for the Samsung Internet Video Assistant workaround |
| `DECISIONS.md` | Product rules and the reasons behind them (notification logic, calendar, components) |
| `AGENTS.md` / `CLAUDE.md` | Technical constraints and workarounds for AI coding assistants |

## Good to know
- **Reset state:** Progress is stored in `localStorage`. Use **Menu → Reiniciar prototipo** to reset.
- **URL flags for testing:** `#debug` (debug panel), `#largos` (long-name stress test with separate storage), `#canvas` / `#nocanvas` (toggle Samsung canvas video mode).
- **Replace behavior:** Set `RR.REPLACE_MODE` in `js/data.js` to `'undo'` (inline replace) or `'sheet'` (confirmation sheet).
- **Responsive layout (v3.0):** two layouts only. Below 900px wide (phones, and tablets held upright) the phone layout is used; from 900px up the desktop layout is used (sidebar, "Pedir cambios" as a side panel, centred modals). The line is set in two places that must match: `RR.DESKTOP_MIN` in `js/ui.js` and the `@media (min-width: 900px)` rules in `css/theme.css`. Screens switch structure with the `RR.useDesktop()` hook; desktop-only styles are at the end of `css/theme.css`.

## Common edits
- **Colors:** in `css/theme.css`, edit the three numbers (red green blue) after the color name. `--primary` is the client's accent (buttons and selections); `--notify` is the red of the "new" dots and counts; `--danger` the red of delete actions.
- **Font:** replace the Google Fonts link in `index.html` and the name in `--font-sans` in `css/theme.css`.
- **Texts, characters, tracks:** edit them in `js/data.js` (keep quotes, commas and brackets intact).
- **Designs:** `js/data.js` → "DISEÑO" SECTION (`RR.DESIGNS` library, `RR.DESIGN_REVIEW` "Por aprobar", `RR.DESIGN_CHIPS` chips); images go in `assets/diseño/`.
- **A 7th video:** add `7.mp4` to `assets/video/` and `7.jpg` to `assets/posters/`, a `7:` line in `RR.VIDEOS`, and put `7` in place of a `null` in a week's `videos:` list (`js/data.js`).
- **Icons:** names come from fontawesome.com (free icons), e.g. `name="music"`.

## Test on your phone from your Mac (VS Code)
1. Open the folder in VS Code, install the "Live Server" extension and click "Go Live" (port 5500).
2. Find your Mac's IP: System Settings → Wi-Fi → Details… (e.g. 192.168.1.23).
3. On the phone (same Wi-Fi) open `http://192.168.1.23:5500`. If it can't connect, set the VS Code setting "liveServer host" to `0.0.0.0` and restart Go Live.

## History
There is no change log file: each iteration is one git commit ("v. 3.140: …"); `git log` is the history.
