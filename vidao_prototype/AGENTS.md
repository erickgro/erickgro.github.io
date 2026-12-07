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

3. **`RR.primeKeyboard` / `RR.takeKeyboard`** in `js/ui.js`, used by "Pedir cambios" in `js/screens/design.js`:
   iPhone Safari only opens the keyboard when focus happens during the tap, so the tap focuses a hidden field and the
   new screen then moves focus to its real text box. Calling `.focus()` alone on the new screen does **not** open the
   keyboard on iPhone. Read the note above `RR.primeKeyboard` before removing.

## Product decisions

Read `DECISIONS.md` before changing notification dots/counts, the calendar, wording or shared components. In short: red dot/count = "Por aprobar", it clears only when the user decides (never by viewing); always use `RR.needsDecision` / `RR.isPending`; reuse `js/ui.js` components; shadcn can't be used without a build step.

## Other things that break easily

- `css/tailwind.css` is pre-built: a Tailwind class that isn't already in it does nothing. Put new styles
  in `css/theme.css` (or check the class exists in `css/tailwind.css` first).
- On every iteration, raise `RR.VERSION` in `js/data.js` by `0.1` (e.g., `v3.0` → `v3.1`).
- Comments in the code mark changes as `NEW (vX.Y)` / `CHANGED (vX.Y)` and explain *why*; keep that style.