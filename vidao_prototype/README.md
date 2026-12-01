# Revisión de reels: prototype (mobile)

## Put it online
Upload the whole `reels-review` folder to your server, keeping the folder structure as it is. Then open `https://your-site.com/reels-review/` on a phone. No build step or installation is needed.

To try it on your own computer, double-click `index.html`. If videos don't play when opened that way, use any simple local server (your developer can help) or just test on the server.

## What each file does

| File | What it controls | Edit it when you want to... |
|---|---|---|
| `css/theme.css` | Colors, fonts, corner roundness | Restyle the app (this is the main file for moving away from the default look) |
| `js/data.js` | All content: weeks, videos, music/voice/character names, script, sample comments | Change names, labels, which files are used, or the starting state |
| `js/screens/main.js` | Screen 1: header, week strip, player, bottom bar | Change the main screen layout or wording |
| `js/screens/changes.js` | Screen 2: "Pedir cambios" workspace | Change the comment/composer experience |
| `js/screens/library.js` | Music, voice, character and script libraries, and the image preview | Change how the libraries look |
| `js/screens/summary.js` | Screen 3: batch summary and final submission | Change the summary sheet |
| `js/ui.js` | Shared buttons, icons, sheets, dialogs, toast | Change a component everywhere at once |
| `js/store.js` | Rules for statuses and saving progress | Change behavior (developer territory) |
| `js/app.js` | Connects screens, side menu, keyboard handling | Rarely |
| `assets/` | Videos, posters, audio, character images, script | Swap in real media (keep the same file names, or update `js/data.js`) |

## Common edits
- **Change a color:** in `css/theme.css`, edit the three numbers after the color name (red, green, blue). Example: `--primary: 59 130 246;` makes primary buttons blue.
- **Change the font:** replace the Google Fonts link in `index.html` and the font name in `--font-sans` in `css/theme.css`.
- **Rename a character or track:** edit its `name:` in `js/data.js`.
- **Add the 7th video:** put `7.mp4` in `assets/video/` and a poster image `7.jpg` in `assets/posters/`, add a `7:` line to `RR.VIDEOS`, and replace `null` with `7` in the week's `videos:` list in `js/data.js`.
- **Icons:** names come from fontawesome.com (free icons). Example: `name="music"`.

## Good to know
- Progress (comments, approvals) is saved in the browser of whoever is testing. Use **Menu → Reiniciar prototipo** to start over.
- There is no backend: "Enviar revisión al equipo" only changes what the prototype shows.
- The previous week (16 a 22 nov) is already "sent", to demo the read-only state. The next week shows the "reels in production" empty state. Sunday 29 shows the "no video this day" state.
- Only 2 music files were provided, so they're reused across the 5 music slots.
- On phones, focusing the text box hides the list/library so the chips and composer stay visible above the keyboard (as the brief describes). On a desktop browser the list stays visible.
- Libraries load from public CDNs (React, Tailwind, Font Awesome, htm). That's fine for a prototype. Before a real launch, a developer should switch to a standard build so styles load faster.
- `tools/build-single-file.mjs` is an optional developer tool that bundles everything into one HTML file.

## Change log
- **Round 2:** "Pedir cambios" keeps a medium video player (slim bar only for libraries, script editing and the keyboard); removed the status banner and "Descartar cambios"; text box hints change with what's staged (edit them in `RR.HINTS` in `js/data.js`); send button is now "Guardar" and needs text or a real replacement; time shown on both ends of the scrubber; choosing in the character preview scrolls the grid to that card. Main screen: thumbnails locked to one size with a placeholder if an image is missing; "Finalizar revisión" replaced by a "Todo revisado • Enviar al equipo" banner; reels slide left/right when you move between days and start playing after half a second; the undo toast is compact at the top.
- **Round 3:** Day thumbnails use larger solid icons (circle-check, comment, trash) with a border in the background colour. The "new" dot disappears only after 3 seconds of real playback (on the main player or in "Pedir cambios"). "Pedir cambios": with the keyboard open the mini player stays at its normal size and a "Comentarios (N)" row appears under it (tap = show comments + close keyboard); when a library is open that row sits above the chips and replaces "Volver a comentarios" / "Cerrar lista"; with no comments the video grows to fill all the space above the chips (the "Aún no hay cambios" message was removed).
- **Round 4:** Thumbnail icons are 16px, centred, with a 2px border; empty upcoming weeks use the clapperboard icon; manual pause/mute is remembered between reels; the summary sheet opens by itself when the last reel is resolved (no banner, no "Seguir revisando"). Pedir cambios: no play button (tap the video), no slim bar, long comments wrap, "Ver comentarios (N)" is a button, keyboard layout reworked (player shrinks instead of leaving the screen; comments come back as left), browser video buttons suppressed where possible.
- **Round 5 (keyboard fixes):** In "Pedir cambios" the first tap on the text box now opens the keyboard (the screen no longer rearranges itself before the keyboard appears). Zone 1 (video) stays pinned to the top and takes whatever height is left above the chips and the composer; it shrinks as the composer grows, and the play button keeps its full size. The composer (Zone 4) is pinned to the bottom, right above the keyboard, and is scrolled into view as it grows. The text box now grows up to 3 rows (then scrolls inside). While the keyboard is open, the comments list becomes a round comment button (with count) at the bottom-left of the video, above the timeline. Inside a frame (shared artifact link) the app now fills the frame with plain CSS instead of measuring its height with JavaScript.
- **Round 5b:** Inside a frame (shared artifact link) the phone keyboard covers the frame instead of shrinking it, which pushed the video off the top. While the keyboard is open, the app now sizes itself to the visible area (from the browser if it reports it, otherwise an estimate). This only applies inside a frame: opened directly from a server, the app follows the real visible screen. Hidden debug panel: tap the elapsed time under the video 5 times (or add #debug to the address).
- **Round 6 (Pedir cambios):** Tapping the small video while the keyboard is open now only plays/pauses it; the keyboard stays open. New round "expand" button at the bottom-right of the small player (same row as the comments button, above the timeline); it only appears while the player is shrunk by the keyboard, and tapping it closes the keyboard and enlarges the video. The wide "Ver comentarios (N)" bar is gone: with a library open, the round comments button (with count) appears above the timeline instead. Every comment is now shown inside its own rounded card.
- **Round 7:** The round "expand" button now also shows while a library is open (tap = close the library and enlarge the video; not shown in the script editor, so edits aren't lost). In the comments view the video now fills all the free space above the chips and shrinks as comments are added, down to a minimum size, after which the list scrolls. Day thumbnails: status icons and the "new" dot are centred horizontally with their centre 2px above the top edge of the thumbnail.
- **Round 8 (keyboard transition):** Fixed the video stretching for a moment when the keyboard opens or closes in "Pedir cambios". Cause: the screen rearranged itself the instant the text box was tapped (or about a quarter of a second after the keyboard left), while the phone's visible area changed at a different moment. Now the keyboard layout is only used while the visible area is really smaller, and it switches in the same frame the area changes. The comments / library also slide down from behind the video when they come back.
- **Round 9:** Day thumbnails: status icons are thin white line icons filled with the background colour, in the top-right corner inside the thumbnail; the "new" dot is red and sits centred on the thumbnail's rounded top-right corner; the day labels sit 2px lower so a selected day's outline doesn't touch them. The menu dot and the "Diseño" badge are red too. The main player shows a spinner while a reel loads; the reel on screen loads first, then the rest of the week downloads one at a time in list order (see `RR.videoCache` in `js/screens/main.js`). Toasts appear at the bottom of the main screen, above the action bar, in a light style (dark text on white, dark button). Pedir cambios: the "..." menu on a comment is never cut off by the video; the selected element chip uses the same colours as a selected audio card; the save button reads "Guardar cambio"; text box hints were rewritten (edit them in `RR.HINTS` and `RR.CATEGORIES` in `js/data.js`). A comment card with a replacement but no written comment now says it in words, in gray italics (e.g. "Cambiar la voz por Valeria"; wording in `RR.SWAP_SENTENCE` in `js/data.js`).

## Test on your phone from your Mac (VS Code)
1. Unzip, then in VS Code use File → Open Folder… and pick the `reels-review` folder.
2. Install the extension "Live Server" (by Ritwick Dey) from the Extensions panel.
3. Click "Go Live" in the bottom-right of VS Code. Your Mac's browser opens the prototype (port 5500).
4. Find your Mac's address: System Settings → Wi-Fi → Details… next to your network → IP address (e.g. 192.168.1.23).
5. On your phone (same Wi-Fi), open `http://192.168.1.23:5500` (your own address). If macOS asks to allow incoming connections, click Allow.
6. If the phone can't connect: in VS Code open Settings, search "liveServer host", set it to 0.0.0.0, then stop and start Go Live again.
