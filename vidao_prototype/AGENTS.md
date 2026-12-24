# Notes for AI coding assistants

This is a prototype ("Revisión de reels") for reviewing short videos and design assets.
Plain files, no build step: React 18 + htm loaded from CDNs, styles in `css/theme.css` and a **pre-built** `css/tailwind.css`.

## Do not remove these workarounds without checking

They look like needless complexity, but each one fixes a real problem on real phones.

1. **Samsung Internet video workaround** (`RR.ReelCanvas` and `RR.CANVAS_VIDEO` in `js/ui.js`, used in
   `js/screens/main.js` and `js/screens/changes.js`). In Samsung Internet only, the reel's `<video>` is hidden
   and a `<canvas>` copy is shown, because Samsung's "Video assistant" puts its own buttons over any visible
   video and websites cannot turn it off. Attributes such as `disablePictureInPicture` or `controlsList`
   do **not** stop it, and neither does an invisible tap layer (both were tested). Read the note above
   `RR.ReelCanvas` in `js/ui.js` for details and check `samsung-test.html` before removing. Do not replace the canvas with a plain `<video>` "to simplify".

2. **`RR.lockVideo`** in `js/ui.js`: asks browsers not to add their own video buttons. Keep it on every `<video>`.

3. **`RR.primeKeyboard` / `RR.takeKeyboard`** in `js/ui.js`, used by "Pedir cambios" and by the tap that places a pin on a design
   ("Marcar punto" on phones, `pick` on iPad) in `js/screens/design.js`:
   iPhone Safari only opens the keyboard when focus happens during the tap, so the tap focuses a hidden field and the
   new screen then moves focus to its real text box. Calling `.focus()` alone on the new screen does **not** open the
   keyboard on iPhone. Read the note above `RR.primeKeyboard` before removing.

## Product decisions

Read `DECISIONS.md` before changing notification dots/counts, the calendar, wording or shared components. In short: red dot/count = "Por aprobar", it clears only when the user decides (never by viewing); always use `RR.needsDecision` / `RR.isPending`; reuse `js/ui.js` components; shadcn can't be used without a build step.

## Pins (v3.138, reels v3.139, phones v3.142–v3.143)

A pin is stored in normalised coordinates (0–1) of the **original file** (`naturalWidth` / `naturalHeight`), never in screen px or relative to
its container, and the stored point is the **tip** of the drop. Always convert with `RR.mediaMap` / `RR.toMedia` / `RR.fromMedia` and draw with
`RR.PinLayer`, all in `js/pins.js` (loaded right after `js/ui.js`); rules in `DECISIONS.md` §8.

Reels (v3.139): in Samsung canvas mode (`RR.CANVAS_VIDEO`, test with `#canvas`) the `<video>` is hidden and the `<canvas>` copy is what is
on screen, so measure the **canvas** but with the **video's** size: `RR.mediaMap(canvas, { w: video.videoWidth, h: video.videoHeight })`
(`RR.PinLayer` takes it as `getNatural`). Never use the canvas bitmap's own size (it is 300×150 until the video's metadata loads). A video pin
also stores `t` and `frame` (`RR.makePin`, `RR.seekTo`) and **no picture of the frame** (v3.157; production recommendation in `DECISIONS.md` §8, "For a real platform"). Don't touch the canvas workaround itself.
The reel point not sent yet lives in `RR.reelPinDrafts` (`js/pins.js`), shared by the desktop player (`RR.MainScreen`) and the phone
"Pedir cambios" (`RR.ChangesScreen`, "Marcar punto"); change it only through `RR.setReelPinDraft` / `RR.patchReelDraft` / `RR.placeReelDraft` so both layouts follow.
On desktop (v3.145) the draft is also the open box next to the point (`{ pin, text, tags }`, drawn by `RR.PointBox` in `js/pins.js`, sent through
`RR.panelApi`); a click on the video places a point (pause + pin; it never plays / pauses) where the reel takes changes (v4.3: no "Señalar en el video" mode; fullscreen is the whole `.rr-reel-col`; sent pins are hidden while playing, the eye toggles them; `DECISIONS.md` §8). The point's box has no "Eliminar" (also on Diseño).
A sent pin (`DECISIONS.md` §8 "A sent pin"; reels and designs on desktop, shared hooks `RR.usePinTip` / `RR.usePinPulse`): hover label and click globe are `RR.PointBox` modes `'tip'` / `'sent'` (no second component); edit / delete go through `RR.panelApi[key]` (`edit`, `remove`; designs: key `'design:' + id`, only `remove`) so they are the panel's own actions;
the pulse is a class added to the existing `.rr-pin`. Don't make any of them remount a pin (`PC.mounts()`), and keep `PointBox`'s observer ignoring every `.rr-ctx`.
Marks row and labels (v4.6, `DECISIONS.md` §8): marks live in their own 28 px row (`.rr-marks`) that never overlaps the scrubber; the label over a mark is `RR.PointBox` `'tip'` with `anchor: 'mark'` (no second component);
a paused reel seeks to 0.001 on `loadedmetadata` so the real first frame shows instead of the `poster`. "Con cambios · N" is information only and must not change dots or counts.
Look and motion of pins (v4.4, `DECISIONS.md` §8 "Pin look, cursor and motion"): pins are drawn only in `css/theme.css` (shadow on the unturned `.rr-pin`, ring/line as `box-shadow`, active scale with a compensating `translate` so the tip stays put);
the cursor is a native CSS cursor, never an element following the mouse. A click that moves an open box with text is the normal case now (no flash): `RR.glide` makes the pin and its box glide 180 ms, a drag never does.

Designs on desktop use the same pieces (a click on the design places or moves the point; there is no aiming mode): the design point not sent yet lives in `RR.designPinDrafts` (`{ pin, text }`, `js/pins.js`; change it only through
`RR.setDesignPinDraft` / `RR.patchDesignDraft` / `RR.placeDesignDraft`), read by `RR.DesignReview` (desktop box) and the phone's `DesignChanges` (chip). `RR.PointBox` follows
a zoomed image by watching the stage's style changes (ignoring its own and the pins' writes: otherwise the two layers wake each other up forever). Turning an iPad rebuilds
`RR.DesignScreen`: `RR.designTurn` and `RR.designReviewId` carry the person back to the same design (`DECISIONS.md` §8, "Designs on desktop").
iPad turns (v3.157, `DECISIONS.md` §8 "iPad: turning the screen" 1b): on a phone with a point the one box edits the POINT's text and the general text (`RR.designDrafts` / `RR.panelDrafts`) stays aside.
Drafts are written live (after each render / on each keystroke), never in an unmount cleanup: the new screen renders before the old one unmounts, so a hand-over on unmount arrives too late.
Diseño's "Mostrar puntos" is `RR.designPrefs.showPins` (apart from the reels' `RR.playerPrefs.showPins`).

Phones (v3.158 designs, v3.161 reels): the phone's pins use `RR.PinLayer`'s `api` (drag with a loupe, tap selects, `phonePinApi` in `js/screens/design.js`; `DECISIONS.md` §8 "Phones, step 3e").
A finger press on a pin must not take the focus (the keyboard would close): `RR.PinLayer` prevents the touch `pointerdown`'s default and `RR.keepKeyboard` does the same for the "Mostrar puntos" switch. On touch a pin moves only after a 250 ms hold. There is no bottom sheet: the point's text stays in the phone's composer. Reels' phone marks (`RR.ScrubTicks`) are indicators only: keep them `pointer-events: none` and inside the scrubber's height. The reel loupe reads the `<video>` (not the Samsung canvas copy). The loupe's place is picked once per gesture (never recompute it while dragging: it made it jump). Reels that are not 9:16 use `contain` and their own aspect ratio in `RR.ChangesScreen` (`oddShape`).
The phone reel's timeline (v3.163) is `.rr-scrub-hit`, our own touch layer over the native range (which has `pointer-events: none` but stays for screen readers / keyboards): Safari only drags the native control when the finger starts on its thumb and shows the system loupe otherwise. Keep it; seeks while dragging wait for `seeked` (`seekDrag` in `js/screens/changes.js`). A pin near the top edge is drawn upside down (`data-inv`, `RR.PinLayer`); never set it by hand.

## Other things that break easily

- Buttons (v4.14, `DECISIONS.md` §5): new text buttons use `RR.Button` with `variant` / `size` (sizes are the `--btn-*` variables), not loose classes; badges in boxes / labels are `RR.PinBadge` / `RR.TimeBadge` with `static`. Square icon buttons of the desktop player use `size="rr-ctrl-btn"` (same `--btn-sm-*` variables).

- Player keys and tooltips (v4.10, `DECISIONS.md` §8): the reel's single-key shortcuts and the Space rule live in one effect in `RR.MainScreen` (`keyApi`); tooltips are `RR.tipShow` / `RR.IconButton` in `js/ui.js`,
  built by hand outside React and the stage (do not turn them into a React child of the stage or give those buttons a `title`). The Semana / Mes pill is `.rr-toggle::before` (`data-view`).

- Reels on desktop, v3.149: pin drag / arrow keys / marks / "Mostrar puntos" live in `RR.PinLayer` (`api` prop, `js/pins.js`), `ScrubMarks` and `Player` (`js/screens/main.js`);
  rules in `DECISIONS.md` §8. A pin being moved is drawn from a local override until the saved one matches: don't dispatch on every pointermove (each save writes localStorage).
  `RR.PinLayer` builds its `leaving` list while rendering (not in an effect) and keeps the same `<button>` for a fading pin: an effect or a `<span>`↔`<button>` swap remounts the pin (flicker).
  Selection is one key (pin number or `'c:' + id`, `RR.usePinFocus`); marks carry `kind` / `sel`. Verify mounts with `PC.mounts()` (`drafts/pines-check.js`).
  Pins and marks carry `data-space-plays` (Space must keep playing) and the empty-box outside-click rule exempts `[data-pin-state="new"]`.

- iPad rotation keeps the person's point / text, opens the phone changes view when intent was shown and moves the cursor to the new layout's box:
  `DECISIONS.md` §8 "iPad: turning the screen" (effect in `js/app.js`). Don't "simplify" it away.

- `--app-h` (app height) follows the keyboard only on phones (< 900 px); from 900 px it is not set (`js/app.js`, `DECISIONS.md` §3).
  Code that needs the keyboard height on the desktop layout must read `visualViewport` itself.
- `css/tailwind.css` is pre-built: a Tailwind class that isn't already in it does nothing. Put new styles
  in `css/theme.css` (or check the class exists in `css/tailwind.css` first).
- A video with a script (scenes on the desktop scrubber, `DECISIONS.md` §8 "Scenes"): its `.txt` in `assets/guiones/` and its `guion` field in `RR.VIDEOS`.
- A new video needs its scrubber thumbnails: `node tools/miniaturas.mjs <name>`.
- On every iteration, raise `RR.VERSION` in `js/data.js` by `0.1`. Version 4 starts with Step 4 of the pins milestone (v4.0, detected elements): from there `v4.0` → `v4.1` → …
  There is no change log file to update (it was removed in v3.141 because it grew with every small change): the git commit message ("v. 4.1: …") is the record.
  Don't create a change log, and don't add history to `README.md` or next to `RR.VERSION`. To look up past changes, use `git log`.

## Portfolio demo (not a product feature)

`#demo` in the address turns on a small demo the designer records for their portfolio: hovering an element of a design (or of a paused reel) that takes changes draws its box and name,
and the click places the usual pin tied to that element. **It is not part of the product. When porting features from this prototype, skip it, and do not use it as a reference.**
- `#demo` also swaps two more reels into Monday and Tuesday of the week to review (`js/demo-detections.js`: `assets/video/PB-01-v9.mp4`, `STN-1207-v2.mp4`, with their posters, detections, thumbnails and `assets/guiones/`), and saves progress under its own key (hook in `js/store.js`).
- Files: `js/demo-detections.js` (all its code), the CSS block "PORTFOLIO DEMO" at the end of `css/theme.css`, and the data in `assets/detections/` (format: `DECISIONS.md` §9).
- Without `#demo` nothing of it is downloaded or runs; the pins ignore a stored `element`.
- The hooks in the real code are few and tiny: `grep -rn PORTFOLIO-DEMO js css`. To delete the demo: remove those files / block, those hooks, and the `element` pass-through is harmless to leave.
- New videos: add their JSON to `assets/detections/` in the same format (name = the media file's name); no code changes.

## Comments (changed in v3.140)

Comments say what the code does now and *why*, briefly. They are not a change history: git keeps that.
- Don't add `NEW (vX.Y)` / `CHANGED (vX.Y)` tags, "was …" / "used to …" notes, or the story of earlier attempts.
- When you change code, rewrite its comment to describe the new state instead of stacking a new comment on top of the old one.
- Keep (and keep short) the reason behind anything that looks unnecessary or that a rewrite could break: browser workarounds,
  product decisions (point to `DECISIONS.md`), measured values, and the editing notes in `js/data.js`.
- No comment that only repeats what the line plainly says.