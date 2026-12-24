# Decisions and rules that are easy to break

Read this before changing behaviour (logic, copy rules, calendar, notifications). `AGENTS.md` has the technical workarounds
(Samsung video, keyboard); this file has the **product decisions** and **why** they were made. If you change one, update it here.

## 1. "Por aprobar" dots and counts (notifications)

- A red dot / red count means **"waiting for the user's decision"**. Nothing else is red in this sense.
- It clears **only** when the user approves, sends changes or discards (or the week is sent to the team). **Viewing or playing a reel/design never clears it.**
  Do not bring back a "seen after N seconds" timer (v3.10 and earlier had one, and the dots and the counts disagreed).
- Its marker: red dot (reels, designs, summary sheet). Other states: changes sent = comment icon, approved = green check, discarded = dimmed + trash,
  sent to the team = lock, in production = clapperboard, no reel that day = calendar-xmark.
- **One definition everywhere**: `RR.needsDecision(video)` (reels) and `RR.isPending(design.status)` (designs) in `js/store.js`.
  Every dot, the sidebar badges (`RR.reelsPending`, `RR.designsPending`), the tab badge and the month pill must be computed from those, never from their own logic.
  A count must always equal the number of red dots in its scope.
- Reels in a week already sent (`locked`) are not waiting for anyone: no dot, not counted.
- In "Mes", the faded days of the previous/next month show no dot, so the month's count equals the dots you can see.
- The week / month arrows show a red dot when reels waiting for a decision exist in that direction (`RR.pendingAround`, `RR.pendingAroundMonth`; same `needsDecision` rule, sent weeks never count).
- The month pill "N por aprobar" is a button: it jumps to the next waiting reel, even in another month (`RR.nextWaiting`).
- **One status label** (v4.21, `statusBadge` in `js/screens/main.js`), for week and month on every size: "N por aprobar" · "Todo revisado" (check) · "Revisión enviada" (lock: every reel in scope is in a sent week) · "En producción" (clapperboard) · "Sin reels esta semana / este mes". Icons only, never emoji.
  Phone, Semana: the pill opens the summary whenever the week has reels (its only way to "Ya terminé, avisar al equipo"), and its accessible name says so; in Mes, and on desktop, "N por aprobar" jumps to the next reel.
  Desktop, Semana (v4.22): with "Todo revisado" and the week not sent, the label is a button that opens the summary (otherwise, once closed, there was no way back to "Ya terminé, avisar al equipo"). "Revisión enviada", "En producción" and Mes do not change.
- Reels in a sent (`locked`) week show **no status icon** on the week strip or the month calendar (the week pill says "Revisión enviada"); a discarded reel stays dimmed. Icons are for the week being reviewed, in production, or with no reel.
- Desktop sidebar (v3.58): the open section shows **no** red badge (you are already on it); the other section keeps it. The tab badges inside the page still show the count.
- Wording is always **"Por aprobar"** (not "por revisar"). "Todo revisado" is the empty state.
- Diseño › Por aprobar on desktop has **no count pill** on purpose: the tab badge already shows it (it was repeated four times). Phones keep the pill.

## 2. The calendar ("Mes")

- It does **not** start on the 1st of the month and it does not show every week of the month: it shows only the weeks that are in the client's plan
  (`RR.WEEKS` from its first `start` date up to `RR.PLAN.end`). Days outside the plan are empty cells, not greyed numbers, so the calendar shows exactly what the plan covers.
  The first month therefore starts on the first planned Monday (16 Nov in the demo data).
- In the week strip, days after the plan end are NOT "en producción" and not separate slots. v3.28: the end of the plan is a BOUNDARY, not an object: a hairline after the last plan day, blank columns, and (3+ columns only) a quiet text link "Renovar plan ›" that opens the Renovación page. With 1 or 2 columns only the hairline (the next arrow covers renewal). The dashed box + "Fin del plan" + green button of v3.22-v3.27 was redundant and was removed.
- The only green "Renovar" button is on the Renovación page (it does nothing yet). There is deliberately NO bar over/under the video (v3.24 tried one and it got in the way of the reel). The "next week" arrow on the LAST week (and the strip's button) opens a virtual "Renovación" page (v3.27): no days, no reel, just the plan end and one green button; on desktop the side panel stays ("Aquí no hay reels" + a hint to go back) so the top bar does not jump (v3.28, same rule as v3.1: steady layout). It is local UI state in `MainScreen` (`renewOpen`), closed by any other navigation, by the previous arrow, by "Hoy" and by the phone's Back key. It exists for every plan, so a plan ending on a Sunday (no block in the strip) can still be renewed. The card in Mes still does not open it.
- Weeks start on **Monday**. Days of the neighbouring month that share a planned week are shown faded and still work, because reviews are sent per week.
- Days in the plan with no reel yet = "en producción" (clapperboard). A day inside a made week with no reel = "sin reel" (calendar-xmark). They mean different things, so each has its own tooltip.
- Today (device clock) is a white date pill. "Hoy" (desktop top row) jumps to today's week/month, or to the nearest planned day when today is outside the plan.
- The renewal card is pinned under the scrolling grid (not inside it); the grid has bottom padding so the last row never sits against it.

- **The demo follows today's date (v3.15).** `data.js` re-dates every week, the plan end, labels, cutoff and delivery so the week at `RR.START_WEEK` is the week of the device's today
  (the others sit before/after it). Only dates move; the current week is the one before RR.START_WEEK (v3.16); ids, statuses and counts don't, so notifications are unaffected. `RR.FOLLOW_TODAY = false` restores the fixed Nov–Dec 2026 dates.
  The plan lasts `RR.PLAN_DAYS` (30) days from the first week's Monday, so `RR.PLAN.end` is computed, not typed (23 nov -> 23 dic today); the renewal card date follows it.
  The month view still only shows planned weeks, so the number of months visible depends on where today falls.

## 3. Phone vs desktop

- Two layouts only: under 900px = phone, 900px and up = desktop (`RR.DESKTOP_MIN` in `js/ui.js` must match the `@media (min-width: 900px)` rules in `css/theme.css`).
- When a request says "desktop only", put the visual change inside the 900px media query (or behind `RR.useDesktop()`). Logic changes (what counts, when a dot clears, wording) apply to both.

### iPad and narrow desktop windows (900–1199 px, v3.144, pins step 3c)
- **List drawer**: from 900px up to `RR.LIST_DRAWER_MAX` (1200px, `js/ui.js`; same 1199px in `css/theme.css`) the list column (`RR.SideCol`: Reels
  days / month list, Diseño › Por aprobar designs) is a drawer over the content, opened by a list button where the header starts. The button
  carries the usual red count (`badge`, computed by the caller with `RR.needsDecision` / `RR.isPending`, §1). Scrim, Esc / Back or choosing an
  item close it. Measured at 1024×768: reel 208×370 → 308×548, design ~176 → 524 px wide. From 1200px nothing changes (column, its grip,
  `rr.sideW`). In that range the panel is capped at 400px / 42% (CSS only; the saved `rr.panelW` is untouched).
- **Keyboard**: `--app-h` follows `visualViewport` **only below 900px** (phones: the composer and sheets stay above the keyboard). From 900px
  the app keeps the window height and the keyboard covers its lower part, so placing a pin (which opens the keyboard on purpose) no longer
  shrinks the reel. Decided by width, not `RR.isTouch`. The text boxes of "Pedir cambios" and the design comments sit at the top of the panel.
- **Focus after removing a pin** (desktop): the chip ✕ or Esc on a point not sent yet lets go of the text box if it is empty
  (`RR.releaseEmptyField`, `js/pins.js`), so Space plays / pauses the reel again (§8); with text in it the focus stays. Same rule in Diseño. (Reels, v3.145: the box next to the point closes and and nothing takes the focus, §8.)

## 4. Components and libraries

- **Reuse before building**: use the shared pieces in `js/ui.js` (`Button`, `IconButton`, `Dialog`, sheets, toast, `RR.PendingDot`, `RR.PanelEmpty`, `RR.StatusGlyph`) instead of writing a one-off copy.
- **shadcn/ui, Radix, etc. cannot be dropped in here.** This is a no-build project (React + htm from CDNs, a pre-built `css/tailwind.css`); shadcn needs a bundler and
  Tailwind classes that aren't in the pre-built file. Tooltips are native `title` attributes (plus `aria-label`) for that reason. If the project ever moves to a real build
  (Vite/Next + Tailwind), switch to shadcn then: Tooltip, Dialog, Sheet, Button and Tabs map directly to what is hand-built here.
- New styles go in `css/theme.css`, not as new Tailwind classes (see `AGENTS.md`).

## 5. Buttons

- **One scale (v4.14)**: every text button is `RR.Button` with a `variant` (level) and a `size`; never loose classes or a hand-made `<button>`. Values are the `--btn-*` variables in `css/theme.css`.
  Sizes: **sm** 40 px / 16 px side padding / 14 px semibold / radius 12 (boxes, globe, composers' "Enviar cambio", "Guardar", "Deshacer", Renovar); **md** 48 px / 16 px / 15 px medium / radius 12 (panels, dialogs, phone actions).
  On touch `sm` keeps its look and gets a 44 px tap area (`::after`). Levels: **primary** (`primary`, green), **secondary** (`secondary`, gray), **tertiary** (`ghost`; `dangerGhost` for red text, e.g. the globe's "Eliminar"),
  **danger** (`danger`, red fill: only the "¿Eliminar este cambio?" dialog). `inverse` / `success` / `outline` are the few exceptions and use the same sizes.
  Box and globe: "Enviar cambio" / "Guardar" primary, "Editar" secondary, "Cancelar" (editing) tertiary, "Eliminar" tertiary red. Disabled buttons keep pointer events so the tooltip can show its reason (`data-tip-off`).
- **Square icon buttons (v4.20)**: the `sm` size is also the standard for square icon buttons: `--btn-sm-h` × `--btn-sm-h` (40 px), radius `--btn-sm-r` (12 px), 44 px tap area on touch (`.rr-ctrl-btn`, passed as `size` to `RR.IconButton`). Used by the desktop reel player: play / pause (`.rr-play`, white with a dark icon, like "Rehacer reel"), pins, sound and fullscreen (ghost). 12 px above the row and below it, 12 px from play to the time. The phone's controls keep the round 44 px `RR.IconButton` with no fill.
- **Pin look (v4.16)**: a sent pin has a white outer ring and the thin dark line inside it (same 28 px size); the pin cursor has the same white outer border around its dark line, like a macOS cursor.
- **Box / label badges (v4.14)**: the header of a point's box, the globe and the labels over pins and marks use `RR.PinBadge` / `RR.TimeBadge` with `static` (a `<span>`: no title, hover, hand cursor or focus), the same look as the cards. `RR.PointBox` reads `box.badge` (`{ n, time }` or `{ time }`) and `box.label`.
  The phone's `RR.PinChip` (removable chip with a jump) is a different control and stays as it is.
- "Aprobar reel" / "Aprobar diseño" on desktop have a fixed width (`.rr-approve-desk`), not full width.
- A disabled filled button (`Enviar cambio`, `Guardar`) is flat gray with readable text, not the green at low opacity (`.rr-btn-fill:disabled`).

## 6. Placeholder data to edit

- Reel titles: `RR.VIDEOS[n].title` (placeholders).

- `RR.WEEKS[].cutoff`, `RR.WEEKS[].delivery` (expected delivery of a week still in production; leave it out if unknown), `RR.PLAN.end`, `RR.RENEW`: placeholder values.
- Progress is saved in `localStorage`; after changing seed data use "Reiniciar prototipo".
- Every iteration raises `RR.VERSION` by 0.1 (`js/data.js`).

## 7. After approving a design (Diseño › Por aprobar)

- Approving does **not** remove the design and there is **no timer**. It stays in the "Por aprobar" tab with the green check (phone: it moves from the pending tiles
  to the "Revisados" list; desktop: it stays in the strip), the review jumps to the next design still waiting, and the toast offers "Deshacer".
- At the same time it appears **first** in its category library (Imprimibles / Identidad), with "Aprobado hace …" (`RR.designLibrary`). Nothing else is needed to "file" it.
- Why: auto-moving after a delay makes things vanish while the client is looking and removes the Deshacer chance; moving instantly does the same.
  The red dot and the tab count clear because the user decided (see §1), not because the item moved.
- A "Ver en Imprimibles" toast action was considered and **deliberately not built** (the client can find it in the library). If someone asks for it later, remind them of this reasoning first.
- The download button (desktop: top-right of the dark stage; phone: top bar) is available in every state, approved or not.

## 8. Pins (points marked on a design or a reel frame) — v3.138 (step 1, Diseño), v3.139 (step 2, Reels on desktop), v3.142 (step 3a, designs on phones and iPad) and v3.143 (step 3b, reels on phones and iPad)

The client can mark a point on a design while asking for changes. An admin app (not built yet) will receive these marks and must show them
on **exactly** the same spot on another screen, window size or copy of the file. Code: `js/pins.js` (shared base), `js/screens/design.js` (UI).

- **Coordinates are relative to the ORIGINAL file**: `x`, `y` from 0 to 1 of the file's own content (`naturalWidth` / `naturalHeight`;
  for video `videoWidth` / `videoHeight`), rounded to 4 decimals. Never screen px, never relative to the box that holds the picture.
  `RR.mediaMap` removes `object-fit` bands / crop and follows the zoom / drag transforms before converting.
- **The stored point is the TIP of the drop**, not its centre (the pin hangs above the point, like a map pin).
- **The number is stable**: the highest number ever given on that design + 1 (`RR.nextPinN`; the design keeps `pinSeq`). It is stored on the pin and
  a deleted change never frees its number. A change without a pin is a "cambio general", as before.
- **Desktop (≥ 900px), Diseño › Por aprobar, while the panel accepts changes** (same model as Reels, see "Designs on desktop" below): a click on the design places the
  point, or moves the one not sent yet. **Zoom is on the +/− button** (and two fingers on iPad); zoomed in, dragging pans. When the design does not accept changes (discarded,
  or approved without changes) the click zooms.
- The point not sent yet is UI state (one per design, `RR.designPinDrafts`, see below); it is not saved in progress.
- **Marking a point is never a decision** (§1): placing it changes nothing in the store, so no red dot or count can move. Sending a change with a pin
  counts exactly like sending any change.
- **Phones (< 900px)**: see "Phones and iPad, step 3a" (designs) and "step 3b" (reels) below.
- Hand-off: `RR.exportPins()` in the console returns the JSON the admin app would receive.
- **Deleting the highlighted change** lets go of the highlight (v3.139 fix): `RR.usePinFocus(alive)` drops a number that no longer exists, so
  nothing stays dimmed.

### Designs on desktop (v3.156 step 3d-3)
Diseño › Por aprobar (≥ 900 px: computer and iPad) works like Reels on desktop, minus everything about time. Code: `RR.DesignReview` (stage, box, globe, pins) and
`DesignChanges` (panel) in `js/screens/design.js`; shared pieces in `js/pins.js` (`RR.PointBox`, `RR.PinLayer` `api`, `RR.usePinTip`, `RR.usePinPulse`, `RR.designPinDrafts`).
- **A click on the design means "comment here"** while the design accepts changes (`editable`): a click without dragging places the point, also zoomed, and there is no
  mode to turn on (click in `pick` of `RR.DesignReview`, which step 4 "Seleccionar elemento" swaps). The pin cursor (below) is over the picture (`img.is-pinning`), the plain arrow (or
  the hand, zoomed) on the empty bands, the closed hand while dragging. With a box open another click moves the point and keeps its text. **A click on the empty bands** places
  nothing: it lets go of the selection and closes the globe and an empty box. **Dragging** goes to the next / previous design or pans; the +/− button and two fingers zoom; none
  of them places a point.
- **The box next to the point** is the Reels one (`RR.PointBox`): "Punto N" + ✕, text, "Enviar cambio", arrow, below or above by halves, inside the stage, one at a time,
  independent of the general box, Ctrl / ⌘ + Enter sends. Diseño has no library, so no tags. It follows the point while the image is zoomed
  or dragged (`PointBox` watches the stage). **While the point is outside the visible part (zoomed in) the box stays on screen, against the edge of the stage nearest to the point, with no arrow**
  (`boxPoint` returns `{ out: true }`, `RR.PointBox`); when the point is back in view the box returns next to it, with its arrow. Typing, sending, ✕ and discarding work the same.
  Closing: **empty** → click outside (the empty bands and the +/− button count as outside; the picture does not, a click there moves the point), Esc or ✕; **with text** → only sending or discarding.
- **Leaving with something typed in either box** ("¿Salir sin enviar tu cambio?", `RR.DesignLeaveSheet`, same sheet as Reels, each box drawn as the change it will become: the point's with
  "Punto 2" and the text, the general one with just the text; both when both have text): another design (list, arrows), another tab, search, another section (`RR.askLeave` /
  `RR.pendingDraft`, registered by `RR.DesignReview`). Approving the design with text in either box asks too ("¿Aprobar el diseño sin enviar tu cambio?"). "Enviar y salir" sends the
  point's change first, then the general one; "Salir sin enviar" drops both (and the point). No box survives leaving the design or the screen on a desktop layout.
  **Phones** ask the same sheet when closing "Pedir cambios" with text (before: "¿Descartar tu comentario?"), exactly as the reels' phone does.
- **"Mostrar puntos"**: the reels' button (same icons, struck while off, words and `aria-pressed`, `RR.REEL_PIN_WORDS`) in the stage's corner, left of share / download (`.rr-stage-pins`), only on a
  design with at least one pin (sent or not sent). **P** does the same under the same conditions (never while typing, with a dialog open or with Cmd / Ctrl / Alt / Shift); its listener is
  Diseño's own, so Space, K, M and F are untouched. Off: the sent pins are not drawn and the label and globe close; the point not sent yet and its box always show. A change just
  sent, or a card's number picked, turns it back on. One choice for every design while the app is open (`RR.designPrefs.showPins`, not saved on reload), apart from the reels' one. Never touches dots or counts.
- **A sent pin** behaves as on the reels ("A sent pin" below), without time: label over it, globe on click with **Editar** (`D_UPDATE_COMMENT`, which keeps the pin and the replies) and
  **Eliminar** (the panel's dialog, `RR.panelApi['design:' + id].remove`) while `editable`, and one wave when its card's number is picked. No globe over a box with text. Zoomed, the globe
  follows the pin and stays against the edge without an arrow while the point is out of view. Esc: edit → globe → selection (with a point's box open: the box first).
- **The card** of the pin under the mouse lights up whole (`.rr-cm.is-hl`). **"Con cambios · N"** (same words and style as the reels) sits in the header where "Aprobar diseño" was, when the
  design has changes and is neither approved nor "se rehará"; information only, it does not touch dots or counts (§1), and the trash stays hidden there.
- **The draft** is `RR.designPinDrafts[designId] = { pin, text }` (`js/pins.js`: `RR.setDesignPinDraft`, `RR.patchDesignDraft`, `RR.useDesignPinDrafts`, `RR.placeDesignDraft`),
  read by both layouts. The phone's "Marcar punto" writes the same `pin` and keeps the `text`; its chip is that point.
- **iPad**: the tap that places the point calls `RR.primeKeyboard()` synchronously and the box's text takes the focus with `RR.takeKeyboard`. **Turning the screen** follows "iPad:
  turning the screen" for Reels: nothing is discarded (point, box text, general text survive); landscape → portrait opens the phone's "Pedir cambios" of that design when there is
  a point or general text (otherwise it shows "Por aprobar" on that design's tab); portrait → landscape lands on the same design with the box and its text; the cursor follows (js/app.js).
  The unmounting screen leaves `RR.designTurn` (id + time) and the new one reads it (`RR.DesignScreen`); the design id is read when the screen unmounts (`RR.designReviewId` is written by
  `RR.DesignReview`, after the screen's own render: reading it while rendering made the first turn after opening "Por aprobar" lose the design). Both texts follow rule 1b.
- **Moving a pin**: drag (4 px threshold, pointer capture, the box follows) or arrow keys (1 %, Shift 5 %), through `RR.PinLayer` `api`. A sent pin is saved **once**, on release or on each
  key (`D_UPDATE_COMMENT` with `pin: { x, y }`, which changes only x / y); the unsent pin lives in the draft. Same lock as the comments (`editable`).
  A drag on a pin never moves the image, zoomed or not. The point never leaves the file's content; coordinates are the file's (`RR.mediaMap` resolves the zoom).
- **Selection and hover** (as Reels on desktop, `RR.PinLayer` `selN` / `hoverN`, no dimming of the neighbours): click a pin = selected, its card scrolls into view; the pin again, the
  card's number, Esc or a click on the empty bands let go. Mouse over a pin lights its whole card and the other way round (fainter ring on the pin).
  On desktop a card with a pin is not clickable as a whole (only the number); the phone keeps the old card click and dimming. `aria-pressed` on pins and numbers.
- Placing, moving or selecting never changes dots or counts (§1); only sending does. No time line: no marks and no fades.

### Reels on desktop (v3.139 step 2, redesigned in v3.145 step 3d-1)
- **Box layout rules**: library tags sit ABOVE the text, like the general box; the text uses the same size as the general box (15 px) and
  the placeholder is one line so the box does not change height when typing starts. The leave warning draws each unsent box like the saved
  change it will become (the thread's card: point number, tags, moment, then text), with no label such as "Comentario general": the app never
  uses the word "comentario", and "general" is ambiguous.
- **Cards with a pin (reels)**: only the number and the moment are buttons (they highlight the pin and jump to its frame). The card has no
  hover ring, pointer or dimming of its neighbours: it looks like any card.
- **iPad: keyboard** (v3.146): the box is lifted above the keyboard using `visualViewport` (no arrow while lifted).
- **iPad: turning the screen — DELIBERATE, do not simplify** (v3.146–v3.148). Turning an iPad between landscape (≥ 900 px, desktop layout) and
  portrait (< 900 px, phone layout) rebuilds the whole screen. The person must not lose what they were doing:
  1. **Nothing is discarded by the turn.** The point, the box's text and tags and the general box's text survive. The cleanup that drops a point
     (`RR.MainScreen`) only runs for a screen that was built as the desktop one and while the window is still wide (`matchMedia('(min-width: 900px)')`):
     the unmounting screen of a landscape → portrait turn sees a narrow window, and that of a portrait → landscape turn is the phone's. The general draft
     (`RR.panelDrafts`) is written after every render, never in an unmount cleanup: the new screen renders BEFORE the old one unmounts, so a hand-over
     written on unmount arrived too late (the new box opened empty and the text surfaced on the next turn: lost, then "duplicated").
  1b. **One box on a phone, two texts (v3.157, same rule for Reels and Diseño).** In portrait there is one box. **With a point (its chip) that box shows and edits the POINT's
     text** (the draft's `text`; landscape's box next to the point shows the same). The general text is kept aside: not shown while the point exists, back in landscape's general
     box (and in the portrait box again when there is no point). Without a point the portrait box is the general one. Sending in portrait sends only the point's text (with its
     pin); the general text stays for later. Removing the chip unsent drops the point and moves its text to the general box: as its text when that is empty, otherwise added after
     the general text on a new line, so nothing is lost or repeated. The leave sheet counts both boxes (the general text hidden behind a point is a card of its own); "Enviar y
     salir" sends the point's change first, "Salir sin enviar" drops both and the point. Diseño keeps the general text in `RR.designDrafts` (`RR.setDesignGeneral`, `js/pins.js`),
     Reels in `RR.panelDrafts[key].text` (`genText` in `RR.ChangesScreen`).
  2. **Intent opens the changes view.** Landscape → portrait lands on the phone's changes view of that reel, not on the home screen, when the
     person had shown intent: a point, any text, a tag, or having touched a text box or opened a library (`RR.panelDrafts[key].intent`). With no
     intent it lands on the home screen. The decision is in an effect in `js/app.js`. Going back to landscape clears that view (`changes`), so a
     later turn never reopens an old reel after the person moved to another one.
  3. **The cursor follows.** If a text box had the cursor (or lost it < 1.5 s before the turn, because the turn rebuilt it), the new layout's box
     takes it back (landscape: the point's box, else the general one; portrait: the general one). iOS may refuse a `focus()` outside a tap, so the
     keyboard reopening is best effort.
  4. The phone view reads the panel draft when it opens and keeps it up to date, so the iPad can return to landscape with that view open.
- **Where it lives**: Reels › Semana, desktop (≥ 900 px: computer and iPad). The video is `Player` (`js/screens/main.js`), the panel is
  `RR.ChangesScreen` (`js/screens/changes.js`); `RR.MainScreen` owns the mode and the draft and connects them. The point not sent yet is one per
  reel in `RR.reelPinDrafts` (`js/pins.js`, shared with the phone, see step 3b): `{ pin, text, tags }`. On desktop that draft IS the open
  box next to the point (it exists while the box is open). Placing it changes nothing in the store (§1).
- **A click on the video, desktop reels (v4.3): "comment here".** Where the reel takes changes (`RR.reelTakesPins`: week not sent, reel not "se rehará", not approved without
  changes) a click (or tap on an iPad) on the picture pauses the reel and places the point on that frame, in one action; it never plays / pauses (Space and the Play button do; Space
  never while focus is in a text field, on a button or on anything editable; the exceptions carry `data-space-plays`: marks, scrubber, card labels). There is no "Señalar en el video" button, banner or mode.
  Over the picture the cursor is the pin cursor (below: `.rr-reel-box.is-pinning`); on the empty bands it is the plain arrow and a click does nothing. A click on a sent pin
  selects it as before and never creates one; a click with a pin selected creates the new point and lets go of the selection. With the new point's box open (v4.4): a click elsewhere on the picture **moves the point and its box, with or without text**
  (same number, text and tags kept; a playing reel pauses and the pin takes the new `t` / `frame`); there is no flash any more. The controls, the marks strip and a press that started on the scrubber
  never place a point (`downOnPicture` in `Player`). The tap calls `RR.primeKeyboard()` before any state change (iPad). Where the reel takes no changes a click does nothing. No big play icon over the desktop video.
  Phones and the month preview: a click on the video plays / pauses.
- **Fullscreen (v4.3)**: on desktop with a reel that takes changes (and in `#canvas` mode) the element that goes fullscreen is the picture's whole column (`.rr-reel-col`: picture, pin layer,
  the point's box, our controls; button toggles "Pantalla completa" / "Salir de pantalla completa"), so a click places a point there too and the box shows next to it. A `<video>` in native fullscreen
  (iPhone `webkitEnterFullscreen`) takes no elements of ours; it is not forced.
- **Words and icons** are in one place: `RR.REEL_PIN_WORDS` (`js/data.js`); the click is `pick` in `Player`.
- **The box next to the point** (`RR.PointBox` in `js/pins.js`, shared with Diseño; role "dialog", "Punto N"): "Punto N · 0:04" + ✕, a text box (the cursor goes there by itself), the
  library tags chosen for this point, and "Enviar cambio". An arrow points at the point; the box opens below it when the point is in the
  top half of the video and above it otherwise, and stays inside the video's frame (sideways it slides, the arrow keeps pointing). One box at a time.
  "Enviar cambio" uses the same rule as the general box (`canSend`: text, or a library choice that counts). The general box and this one are
  **independent**: the point no longer adds a chip to the general box, and each keeps its own content. Sending puts the change in "Tus cambios"
  as before ("En 0:04", number, same editing rules) and is still the only decision (§1).
- **Library**: the box has none of its own. While a box is open, what is chosen in the panel's library goes into it as a tag (no caption in the panel, v4.5); otherwise it goes to the general box. Using the library does not close the box (the script editor is always the
  general box's).
- **When the box closes**: **empty** (no text, no tags): any click outside it (the library and the picture count as inside: a click on the picture moves the point), Esc, ✕, playing the reel or moving the
  scrubber; its point disappears. **With content**: it never closes by itself; only sending, or discarding (✕, Esc). It can stay open
  while the reel plays or the library / general box are used, and its point stays visible at any second while it is open. A click on the video moves the open box with its point
  (v4.4). No box survives leaving the reel or the Semana view.
- **Leaving with something unsent** (either box): "¿Salir sin enviar tu cambio?" only when leaving the reel: another day, week, month, another
  section (`RR.guardedDispatch` in `js/app.js` → `RR.pendingDraft.askLeave`, `js/screens/changes.js`); not for clicks inside the same reel. A
  pending point is named ("Punto 2 · 0:04: «…»"); with both boxes pending both are shown. "Enviar y salir" sends both, "Salir sin enviar"
  drops both (and the point). Closing or reloading the page uses the browser's own `beforeunload` (its text cannot be changed); it also fires for the box.
- **Numbers** never come back (`RR.nextPinN`, `pinSeq`); discarding an unsent point does not use its number.
- **Ctrl / ⌘ + Enter sends** from the box next to the point, the general "Pedir cambios" box (desktop and phone) and the design comment boxes,
  only when that box's "Enviar" is on. Enter alone is still a line break.
- **What a video pin stores** (same object as a design pin, schema 1, design fields unchanged): `t` = `currentTime` when placed, 3 decimals (the
  reel is then seeked to exactly that `t`, so the frame on screen is the stored one); `frame` = `Math.round(t × fps)` (`fps` per file in
  `RR.VIDEOS`, measured with ffprobe; `t` is what to seek to, `frame` is a label); `media` = { id: reel key `weekId-day`, src: video path,
  w / h: `videoWidth` / `videoHeight` }. A change with a pin always carries its moment ("En 0:04" = `floor(t)`), even if the box wasn't ticked.
  **No picture of the frame is stored** (v3.157; the old `snapshot` JPEG filled localStorage and had no use in the prototype). Progress saved by an older version may carry one: it is ignored on read and never written again (`js/store.js`).
- **Known limitation**: the video files have no hash in their name (`assets/video/1.mp4`), so `media.src` doesn't identify the VERSION of the
  reel the point refers to (a re-cut with the same name would silently move every point); `w` / `h` only catch a different size.
- **For a real platform (recommendation to raise with the client; they decide):** the prototype stores no picture of the frame, only the position, `t`, `frame` and `media`.
  Video files have no version id, so a re-cut uploaded with the same name would silently move every point. Before building this for real, recommend one of:
  (a) give every uploaded video a version id or content hash and store it on the pin (preferred: points stay exact and nothing extra is stored); or
  (b) have the server render a small thumbnail of the frame when the change is received (from the video and `t`), so the editor can check it sees the same picture.
  Do not generate the thumbnail in the browser and store it with each comment: it fills local storage and duplicates what the server can make.
- **When a pin shows** (v3.149): a sent pin only within **±1 s** of its `t` (`RR.pinNear`, `RR.PIN_WINDOW`), and only while "Mostrar puntos" is on; the
  point not sent yet always. **While the reel plays** the sent pins keep their size but are a little transparent (65 %: `.rr-pin-layer.is-playing`); paused they are as before.
  Every pin, selected and hovered ones included, fades in and out (180 ms) at the edges of its window: a pin keeps the same element while it fades
  (`leaving` in `RR.PinLayer`, worked out in render), so it never remounts and flickers. The highlighted pin and the open box's point always look normal.
  Cards with a pin show its number; hover or click highlights its pin and dims the others; the click also jumps the reel to `t` and pauses it.
  Clicking a sent pin brings its card into view.
- **"Mostrar puntos" = the eye** (v4.3): a button with `aria-pressed` in the player's controls (next to mute), only on a reel with at least one pin (sent or not sent).
  Eye = the pins show, eye crossed out (and the button dimmed) = hidden; label / tooltip "Ocultar puntos" / "Mostrar puntos" (`RR.REEL_PIN_WORDS`).
  **While the reel plays the sent pins on the video are always hidden** (the marks on the timeline stay); paused, they show those inside their window ("When a pin shows") unless the eye is off. The open box's point always shows (the click that placed it already paused the reel). Play lets go of the selected pin / mark (and its highlight). While playing hides the pins, the button shows its hidden state (the saved choice does not change); the button is a location dot, crossed out when hidden (`location-dot-slash`, drawn in `RR.Icon`: it is Pro-only in Font Awesome). A pin that was not on screen appears already turned (`.is-noturn`).
  A change just sent, a mark clicked or a card's pin label picked turns the eye back on (a pin must never vanish the moment it is added or asked for). On by default;
  the choice is kept while the app is open for every reel (`RR.playerPrefs.showPins`), not saved on reload.
- **Pin opacity follows the playhead** (v3.151): a sent pin is fully visible within 0.3 s of its second and fades out toward the edges of its ±1 s window
  (`--near`, set every frame by `updateNear` in `Player`; the selected, hovered and open-box pins stay normal). On top of the 180 ms fade below.
- **Reels, desktop (v3.154)**: selecting, hovering or placing a point never dims the sent pins. Clicking a pin (even a faint one at the edge of its ±1 s) selects it and pauses the reel at its exact second; clicking the selected one only lets go. Phones still dim.
  The mouse over a sent pin gives it the hover ring and its card's label too (and the other way round). Space lets go of the focus of the scrubber / card labels so no focus ring stays.
- **Two highlight states** (v3.151): *selected* (a card's label or a pin / mark clicked; it stays until another pin is selected) and *hover* (the mouse on a card's label).
  Hovering another card no longer takes the selection away: the selected pin keeps its ring, the hovered one gets a fainter ring, the rest step back.
  Reels and Diseño on desktop use both (`RR.PinLayer` `selN` / `hoverN`); the phones still pass one `focusN`.
- **Card label** (v3.151): a reel change with a pin has ONE label, "Punto 2 · 0:04" (`RR.PinBadge` with `time`; no separate time badge), also in the leave warning's cards.
  It draws a thin ring that matches its pin's state (selected = firm, hover = faint). Designs keep the number-only badge.
- **Marks, off look** (v3.151): default tone is the foreground at 55 %; with "Mostrar puntos" off (and not in an add-a-point pause) the circles fade and a diagonal line
  crosses them. Marks exist on desktop only for now; the phone shows them in "Pedir / Ver cambios" only, in the phone update (with moving pins there).
- **Pins fade** (v3.150): entering and leaving the picture takes 180 ms (`.rr-pin-layer.is-fade`; `RR.PinLayer` keeps a leaving pin for that long with `.is-leaving`).
- **Letting go of the selection** (v3.152): clicking the selected thing again deselects it, without moving the video: the same pin, its "Punto N · 0:04" label,
  its mark (a mark that groups several keeps stepping through them) or, for a comment, its mark / its "0:12" label. Esc deselects too, but first closes the
  open box (a second Esc then deselects). Nothing else does (not playing, not clicking the video). Selectable buttons carry `aria-pressed`.
  Selection is one key for pins and comments (`RR.usePinFocus`): a pin's number, or `'c:' + id` for a comment with a second and no pin. Picking a pin's label on a card
  with "Mostrar puntos" off turns it on (as a mark does); picking a comment never does. Phones keep the old toggle.
- **Marks for comments with a second** (v3.152): a sent comment with `time` and no pin has a hollow ring on the timeline (same grey, size, hit area, "nearest wins" and
  grouping as the pin circles; in a group the order is second, then pins by number, then comments). Label "Comentario, segundo 0:12". Click / Enter: pauses at that
  second and selects its card (scrolled into view; its "0:12" label, `RR.TimeBadge`, takes the same normal / hover / selected rings as a pin's label and shares the hover with
  its mark). **Hover** (v3.156): the mouse over a mark lights what its NEXT click would select: its card's label and, when its pin is on the video, the pin (a group shows one element at a time; the
  mark's `title` still names them all). It opens no box and draws nothing on the video. "Mostrar puntos" never dims or crosses them out (a group that mixes both is crossed out only when all are pins).
- **Marks on the timeline** (v3.149, circles in v3.150): every sent pin (and the unsent one while its box is open) has a mark above the scrubber at its second, always visible
  (`ScrubMarks`, `js/screens/main.js`; own strip above the track so a scrubber drag is not caught). A click jumps there, paused, and highlights the pin and its
  card (`pinFocus.jumpTo`; it opens no box); the unsent pin's mark takes the cursor to its box. 10 px circles (14 px highlighted). The strip above the track is always reserved on a reel's player, so the first mark never changes the height. Label
  "Punto N, segundo 0:04", hit area 44 px tall and up to 22 px each side, but each button stops halfway to its neighbour (measured in JS) so two marks never
  overlap and the nearest wins; marks closer than 10 px share one button that steps through them on each click ("Puntos 2, 3, segundo 0:04"). Enter on a mark
  also moves the focus to its pin, so the arrow keys move it. The month preview's controls have no marks.
- **Moving a pin** (v3.149): drag it (pointer events; touch too, no page scroll) or press the arrow keys while it has the focus (1 % of the picture, Shift 5 %).
  A movement under 4 px is a click. Only `x` / `y` change: `t`, `frame` and the number stay. The point never leaves
  the file's content (clamped to 0–1, the empty bands do not count), measured on the canvas with the video's size in `#canvas`. Movable: the unsent pin while
  its box is open (the box follows), and a sent pin while its change can still be edited (`RR.reelTakesPins`, same as the card's "Editar"); and only while the reel takes changes. A sent pin is saved on release / on each arrow press (`UPDATE_COMMENT` with the new pin), no Save / Cancel. Moving is not a decision (§1).
- **The box next to a moved point** (v3.150) keeps its side (below / above) while it fits, so crossing the vertical middle does not make it jump; it changes side
  only when it no longer fits, and then glides (`.is-flip`).
- **Sample data**: two pins on `w47-1` (a week already sent) exist to try the lock (`RR.SEED` `c10`, `c11`); a saved progress needs "Reiniciar prototipo" to get them.
- **Phones (< 900 px)** do not move pins and show no timeline marks yet: both belong to the phone update, which will show the marks only in "Pedir / Ver cambios".
- **Keyboard** (v3.149): every visible pin is a button reachable with Tab ("Punto N, segundo 0:04"); Enter does what a click does (highlight pin and card, or the
  cursor to the box for the unsent pin). Arrow keys on a pin never reach the video or the lists. Space still plays / pauses (`data-space-plays`, also on the marks, the scrubber and the cards' pin / second labels, so a focused one is not pressed again by Space).
  The box opens from a click on the video (or a tap), so closing it leaves the focus where it was.
- **iPad (≥ 900 px, finger)**: the same, with taps. The tap that places the point calls `RR.primeKeyboard()` synchronously and the box's text
  box takes the focus with `RR.takeKeyboard` (see `AGENTS.md`). Turning the iPad to phone width keeps the draft (point, text and tags); the phone
  shows the point as its chip and ignores the box's text and tags until it turns back.
- **Phones (< 900 px)**: see "Phones and iPad, step 3b" below.
- **Samsung canvas mode**: the pin is measured on the `<canvas>` copy with the video's size (see `AGENTS.md`); the workaround is unchanged.
- `RR.exportPins()` also lists reel changes with a pin (`kind: 'reel'`, reel key and title, date, text, tags, the whole pin).

### Phones and iPad, step 3a (v3.142: designs)
- **Phone (< 900 px)**: a **"Marcar punto"** button (not a long press: it is discoverable and never clashes with scrolling, the
  magnifier or the selection menu). It only exists in the design's "Pedir cambios / Ver cambios" (`DesignChanges`), never in the
  gallery, `DesignDetail` or `ReviewBar`, and only when the design accepts changes (same `editable` rule as desktop).
- **Marking mode**: the keyboard closes (`blur`), the list and the composer hide and a bar says "Toca el diseño para marcar un punto"
  with "Cancelar"; the image takes all the height and almost all the width (object-contain, no zoom, no scroll), so its size does not
  depend on the keyboard or the list. One tap on the design places the point (or moves it, same number) and ends the mode; a tap on the
  empty bands does nothing and the mode stays on. Cancel: "Cancelar", the ✕ on the image, or Back. Outside the mode a tap on the design
  only closes the keyboard, as before. Leaving the mode brings the normal layout back; pins don't move (they are in file coordinates).
- **Keyboard (iPhone workaround, see `AGENTS.md`)**: the placing tap calls `RR.primeKeyboard()` synchronously, before any state change;
  once the normal layout is back, `RR.takeKeyboard` moves the focus to the text box. Same on iPad (`pick` in `DesignReview`; SwipeImage
  calls it from pointerup).
- **Draft**: the point not sent yet lives in `RR.designPinDrafts` (`{ pin, text }`, shared with desktop), so it survives closing "Pedir cambios" and
  turning an iPad between layouts. The "Punto N" chip with ✕ sits above the text box, as on desktop. Sending still needs text.
- **iPad (≥ 900 px)**: the desktop layout works with the finger: a tap (moving less than 8 px) places / moves the point, a drag pans when
  zoomed, zoom stays on the +/− button. The stage hint says "Toca…" instead of "Haz clic…" on touch screens.
- Marking a point is still never a decision (§1).

### Phones and iPad, step 3b (v3.143: reels)
- **Phone (< 900 px)**: the same **"Marcar punto"** button as designs, on the top-right corner of the player in the reel's "Pedir cambios /
  Ver cambios" (`RR.ChangesScreen` without `panel`), never on the main screen (Semana), and only when the reel takes changes
  (`RR.reelTakesPins`: week not sent, reel not "se rehará", not approved without changes; the same rule as a desktop click).
- **Marking mode**: the reel pauses, the keyboard closes, the comments, the open library, the chips and the composer hide (kept mounted:
  the list keeps its scroll, the text box its draft); the video takes all the height and width with **object-contain** (the whole frame,
  no crop; the Samsung `<canvas>` copy too). The **scrubber and play / pause stay**, to choose the frame; a tap while playing pauses first.
  One tap on the picture places the point on the frame on screen (or moves it, same number) and ends the mode; a tap on the empty bands
  does nothing and the mode stays on. Cancel: "Cancelar", the ✕ or Back. Outside the mode a tap on the video still plays / pauses.
  Back to the normal layout (object-cover), pins don't move; a point in the part that cover crops (e.g. a square reel) is hidden there, as it should.
- **Play on the phone**: "Pedir cambios" has no icon over the video any more (nothing covers the frame); play / pause is a button at the
  start of the controls row (and tapping the video). The main phone screen keeps its icon (the cue for the first tap, no autoplay).
- **Keyboard**: the placing tap calls `RR.primeKeyboard()` synchronously, then `RR.takeKeyboard` once the normal layout is back
  (`markKeep` / `holdKeyboard` are off while marking: the keyboard is closed then). iPad: `pick` in `Player` primes it too.
- **Draft**: one per reel in `RR.reelPinDrafts` (`js/pins.js`: `RR.setReelPinDraft`, `RR.useReelPinDrafts`, `RR.placeReelDraft`), shared by both
  layouts, so it survives closing "Pedir cambios" and turning an iPad. Not saved in progress (a reload drops it, like the text draft).
- **Back to a reel with a point not sent yet**: the reel shows that frame (`t`), paused, on desktop (`Player` `holdAt`, no autoplay) and
  in the phone's "Pedir cambios".
- **iPad (≥ 900 px)**: the desktop layout with the finger: a tap places / moves the point and opens the keyboard; the hint says "Toca…".
  The reel's size there (list drawer, keyboard that doesn't shrink the app): see §3 "iPad and narrow desktop windows".


### Phones, step 3e (v3.158–v3.160: designs; v3.161–v3.162: reels)
- **No bottom sheet.** The point's text is written in the phone's existing composer (above the keyboard) with the "Punto N" chip, as in v3.157 (the one box edits the
  POINT's text, the general text stays aside; turning an iPad, the leave sheet and the chip ✕ keep their rules, "iPad: turning the screen"). Decided with the user.
- **Pins on phones use the desktop model**: `RR.PinLayer` with `api` in `DesignChanges` (`phonePinApi`, `js/screens/design.js`). Movable: the point not sent yet and the sent ones while the
  design accepts changes (`editable`), never while "Marcar punto" is on. A tap on a sent pin selects it (`RR.usePinFocus`, same key as desktop) and scrolls / flashes its card;
  a tap on the new pin puts the cursor back in the text box; a tap on the picture with a pin selected only lets go of the selection and the keyboard stays (v3.160); with nothing selected it closes the keyboard, as before. Others no longer dim.
- **Touch gesture** (`RR.PinLayer`, v3.159): a finger moves a pin only after holding still on it for 250 ms; then the loupe shows and the pin follows the finger at once. Moving 8 px or more
  before that **cancels** the press (a quick or accidental swipe over a pin does nothing, not even a selection). A tap (no movement) only selects. The mouse still drags after 4 px.
  The pin has its own 44 px hit area and `touch-action: none`, so a drag neither scrolls nor plays. A finger press never takes the focus from the text box (otherwise the keyboard
  would close and the picture would resize under the finger): `pointerdown` is `preventDefault`ed for touch (no compatibility mouse events) and the text box gets the focus back on release if the
  browser took it. The "Mostrar puntos" switch does the same (`RR.keepKeyboard`).
- **Empty point on leaving**: closing "Pedir cambios" (✕, Back, the leave sheet) with a point that has no text drops the point, as an empty box does on the desktop; a point with text stays
  (the leave sheet asks). Turning an iPad does not count as leaving.
- **Cards in Diseño** follow the reels' cards: with a pin the card has two lines (the "Punto N" label with the time-ago and the menu on top, the text below); without a pin, one line.
- **Loupe** (`api.loupe() -> { src }`, `.rr-loupe`): while a pin is dragged with a finger a round 96 px view, ×3, of the spot under the tip shows above the finger (beside it near the
  top edge), with a cross on the tip. It only exists while dragging; it is also on in the iPad's desktop layout when touched. For reels it draws the current frame of the `<video>` (also in Samsung's canvas mode: the hidden video still decodes) into a small canvas (`loupe()` returns `{ video, w, h }`).
- **"Mostrar puntos"** on the phone: round 44 px button on the picture's bottom-right corner, only with pins, same switch as desktop (`RR.designPrefs.showPins`). A selection or a new
  change turns it on; "Marcar punto" shows every pin while aiming; the point not sent yet is always shown.
- Moving, selecting and the switch never change dots or counts (§1).

#### Reels on phones (v3.161)
- Same model as designs (`phonePinApi` in `RR.ChangesScreen`, `js/screens/changes.js`): `RR.PinLayer` with `api`, drag after a 250 ms hold with the loupe, tap selects (`RR.usePinFocus`, the pin number),
  movable = the point not sent yet and the sent ones while the reel takes changes (`takesPins`, not `video.locked`), never while "Marcar punto" is on (CSS `.rr-rc-marking` also lets taps through the pins).
  A moved pin keeps its number, `t` and `frame` (only x / y change); a sent one is saved once, on release.
- **The chip says "Punto N · 0:04"** (`RR.PinChip` `time`), the same label as the desktop box and the cards.
- **Marks on the scrubber** (`RR.ScrubTicks`, `js/pins.js`): indicators only. A filled dot per pin, a ring per comment with a second and no pin, drawn inside the scrubber's own 24 px
  above its track: no pointer events (a touch goes to the scrubber), no extra height, so the small player never grows. Marks closer than 8 px share a dot; the selected pin's dot is bigger;
  with "Mostrar puntos" off the pin dots dim. Decided with the user: interactive marks (44 px hit areas) would not fit a player that shrinks with comments or the keyboard.
- **Seconds bubble**: while a finger drags the scrubber, a bubble with the second ("0:04", 44 × 28) floats above the thumb (the thumb hides the time label under the finger).
  No frame thumbnail: the video above already follows the thumb live.
- **"Mostrar puntos"**: round 44 px button on the video area's bottom-right corner, same switch as desktop (`RR.playerPrefs.showPins`); it does not take the focus from the text box.
- **Two-step tap on the video** (like designs): with a pin selected, a tap on the video only lets go of the selection (the reel does not play and the keyboard stays); otherwise it plays / pauses.
- **Empty point on leaving**: closing "Pedir cambios" with a point that has no text, no tag and no script drops the point (as designs); with something written it stays and the leave sheet asks.

#### Reels on phones, corrections (v3.162)
- **The point being added is green everywhere**: its scrubber mark uses `--selected`, like its pin (`.rr-tick.is-new`).
- **The chip is a link to its moment** (`RR.PinChip` `onJump`): tapping "Punto N · 0:04" pauses and seeks to the point's second, so the pin shows again (it does not take the focus off the text box).
- **A point not sent yet only shows near its second** (±1 s, like sent pins; always while "Marcar punto" is on), so dragging it can never mean "mark something at another moment". Playing or scrubbing with an
  **empty** point (no text, tag or script) drops it, as an empty box does on the desktop; with something written it stays, hidden away from its second, and the chip brings the video back.
  (The desktop layer still shows its point at any time; revisit if it should follow.)
- **Non-9:16 reels** (e.g. the square one): the video frame takes the video's own shape (`aspect-ratio`) with `object-fit: contain`, so the whole picture is on screen outside "Marcar punto" too and a point
  near an edge is never cropped away. 9:16 reels keep filling their frame with cover.
- **First frame**: on metadata the video seeks to 0.001 s (or the point's second), because some mobile browsers show a black frame for a video that has not played or been seeked.
- **Loupe place is fixed per gesture** (`RR.PinLayer`): chosen when the press starts and kept until release, so it never jumps sideways. Up and to the left of the finger (the right hand's palm and knuckles lie
  below and to the right); with no room above (a small player) it sits beside the finger, on the left, or on the right when the left has no room. It stays inside the screen but may leave the video's box.
  Known limit: in a side placement, dragging the finger all the way to that screen edge can bring the finger under the loupe.
- **Seconds bubble** has a pointer toward the thumb, and also shows on Android: the browser cancels the pointer while a range drag takes over, so only touch / pointer end (350 ms later) or an idle second hides it, and each value change shows it.
- **A hidden pin shows when its card is tapped** (Reels and Diseño, even when it was already the selected one); hiding the pins also lets go of the selection.

#### Phones, closing step (v3.163)
- **Upside-down drop near the top edge** (`RR.PinLayer`, all layouts): when the tip is closer to the top of what is visible than the drop's head (38 px), the drop turns over (`data-inv="1"`, head below the tip, number still upright) so a finger can grab it and drag it inward. Back to normal only with 8 px to spare (no flicker at the limit). The stored point is still the tip. The desktop `RR.PointBox` clears the turned head.
- **"Marcar punto" strip above the picture** (Reels and Diseño, phones): same text, with a ✕ (44 px, `aria-label="Cancelar"`) instead of "Cancelar". Nothing sits over the video / design, so any spot can be aimed at.
- **One-line help text** for a box with a point: "¿Qué quieres cambiar en este punto?" (Reels and Diseño); it must fit on one line at 360 px so the box does not change height when typing starts.
- **The phone's reel timeline is our own touch layer** (`.rr-scrub-hit`, 44 px tall, `touch-action: none`, pointer capture) over the native `<input type="range">`, which keeps no pointer events and stays as the slider for screen readers and keyboards. Safari only drags the native control when the finger starts on the thumb, and takes any other press for a long press (system loupe). A touch anywhere moves the thumb there; while dragging, a new frame is asked only after `seeked` (last wanted value); on release the video goes to the exact second. The desktop timeline (`js/screens/main.js`) is unchanged.

#### Phones, corrections (v3.164)
- **Seconds bubble**: smaller (12 px, 24 px tall, 8 px side padding, as the time labels) and written straight into the page on every touch move (`paintBubble`), so a slow re-render of the screen cannot leave a stale number.
- **Controls row** keeps a 16 px margin on the right (`.rr-ctl-row`; `pr-4` / `pl-1` are not in the pre-built Tailwind file).
- **"Marcar punto" on wide screens (iPad)**: the video box takes the video's own aspect ratio and the video + controls are centred together, so the controls sit right under the picture instead of at the bottom edge.

### Pin look, cursor and motion (v4.4, step 4c-2)
Everywhere (Reels and Diseño; desktop, iPad, phone), because it is one component (`RR.PinLayer`) styled in `css/theme.css`:
- **Cursor** (`.rr-reel-box.is-pinning`, `.rr-dstage img.is-pinning`): a native CSS cursor, a plain white drop with no hole or number (visible ≈ 17×20 px on a 24×24 canvas; 1 px dark outline; macOS-like shadow
  drawn inside the image). Hot spot (12, 21) = the bottom tip, so the point lands where the tip is (`PC.check()` maxPx 0). Never an element that follows the mouse. Three declarations: plain 1x first, then
  `-webkit-image-set` / `image-set` (1x + 48×48 2x), `crosshair` as fallback; a browser that does not understand `image-set` in `cursor` keeps the 1x line.
- **Inactive pin**: white, number `#111`, 1 px line `rgba(0,0,0,.55)`. **Active** (the point being added and the selected sent pin): brand green (`--selected`) with a dark number (`--primary-fg`: 7.4:1; white on it is 2.4:1),
  white 2 px ring inside + 1 px dark line outside, scale 1.15 in 150 ms. No halo. The shadow is a `filter: drop-shadow` on the unturned `.rr-pin` anchor (on the turned drop it would turn too). The ring and line are
  `box-shadow`, which follows the drop's shape, so normal and upside-down look the same. The scale is about the drop's centre and `translate` returns the 2.97 px the tip would sink (sign flips with `data-inv`): the tip stays on the point.
  Hover on a sent pin has no ring (the label below replaces it). The point being added appears at once (no fade-in).
- **Cursor on pins**: `grab` on a movable pin, `grabbing` for the whole drag (`data-drag` on the layer, not `:active`). Releasing a drag of the open box's pin gives the cursor back to its box (`focusAfterDrag` → `onOpen`;
  `RR.primeKeyboard()` first so the iPad keyboard opens).
- **Moving by click**: the pin and its box go from the old to the new place in 180 ms ease-out (`RR.glide` / `RR.glideNow`, only on the desktop layout; the arrow's `--arrow-x` is a registered property so it glides too).
  Dragging and arrow keys never glide. Same in Diseño: a click on the design moves the box with its text.
- **Box**: opens in 160 ms ease-out from `opacity 0 / scale .4`, growing from the arrow (`transform-origin` set by `RR.PointBox`); not on move or typing; none with `prefers-reduced-motion`.
  The ✕ is a 44 px round icon button like `RR.IconButton` (17 px icon, foreground colour), centred on the title's line.

### A sent pin: label, globe and pulse (v4.5, step 4d-1; desktop, Reels and Diseño)
- **Label** (mouse only; `RR.PointBox` mode `'tip'`, `.rr-ctx.rr-tip`): over a sent pin the label grows from the pin (90 ms ease-out, shrinks when the mouse leaves) with "Punto 3 · 0:04" and the text in at most 2 lines ending in "…".
  One at a time, inside the video, above the pins, never catches the mouse. Hidden while a pin is pressed or dragged, while a globe is open for that pin, and while playing. The pin's card is highlighted as before (`hoverN`).
- **Globe** (`RR.PointBox` mode `'sent'`): a click on a sent pin selects it (and jumps to its second) and opens its globe next to the point: the text, tags, **Editar** and **Eliminar** while `!video.locked` (the panel's own rule); a sent week shows only the text.
  **Editar** edits the text in the same globe (Guardar; Esc / ✕ cancel) with the panel's `UPDATE_COMMENT` (the time it had is kept, as the panel's sheet does when its checkbox is left alone); a script change opens the panel's script editor.
  **Eliminar** is the panel's `confirmDelete` ("¿Eliminar este cambio?", Cancelar / Eliminar; the panel has no "Deshacer" for deletes) reached through `RR.panelApi[key].remove` / `.edit`. Pin numbers are not reused.
- **One thing open at a time**: the globe is open only while its pin is selected and no new point's box exists. A new point with text or tags keeps its box and the click on a sent pin only selects it; an empty box closes (outside click). A click elsewhere on the video places a new point and closes the globe.
  Esc: edit → globe → selection (one step each). A drag never opens the globe; a press on any pin closes it. State: `globeN` in `RR.MainScreen`.
- **Pulse**: a click on a card's number / time (`pf.jumpTo(n, true)`) adds `.is-pulse` to the pin for 700 ms (one 600 ms wave, no globe; none with `prefers-reduced-motion`). Only a class on the existing element: no remount.
- **Round 2 (v4.5)**: the label sits behind the box of a point being added (z 5 vs 6; above the pins by DOM order). It stays open through a press and a drag of its pin and follows it (re-placed every frame from the pin's own element) and after release while the mouse is over the pin.
  Globe buttons are `RR.Button` (`secondary`, 44 px; Eliminar in red text via `.rr-btn-del`); editing shows **Cancelar** + **Guardar**.
  Delete dialogs (`RR.Button` variant `danger`, used by every "Eliminar" confirmation): `.rr-btn-danger` = red fill with dark text like "Aprobar reel"; every `RR.Dialog` has a ✕; **Enter confirms** a dialog that has a `danger` action unless focus is on a button / field
  (focus moves into the dialog when it opens, so the button that opened it does not take the Enter; keys held down are ignored).
- **Turning over at the top edge (v4.5)**: the drop turns around its own tip (`transform-origin` = the sharp corner, which sits on the anchor; 220 ms ease-in-out between `rotate(-45deg)` and `rotate(135deg)`; the number counter-rotates), so the tip never moves, neither on the flip nor on the active-state scale (no `translate` compensation any more). A box below the point has a gap of 12 px while the drop stands upright and `DROP_H + 8` while it is turned (`data-inv`); it follows the pin's real state: `RR.PointBox` eases the gap itself over the drop's own 220 ms (computed each frame, never a CSS transition on `top`: it restarts on every frame of a drag and made the box stall). A distance-based ramp (v4.5) left a big gap under a drop that had not turned yet. None with `prefers-reduced-motion`.
- The `PointBox` observer ignores writes inside any `.rr-ctx` and the pin layer, so two boxes at once (label + new point) do not wake each other forever.

### Marks row, mark labels, lit card and "Con cambios · N" (v4.6–v4.9, step 4d-2; Reels on desktop only)
- **First frame**: a paused `<video>` never seeked keeps showing its `poster`, so the first seek (a click placing a pin) swapped the picture. `Player` seeks to `0.001` (or the point's `holdAt`) on `loadedmetadata`, like the phone. Playback still starts from ~0.
- **Marks row**: `.rr-marks` is its own 28 px row above the track; each mark's hit area stays inside it (nothing reaches into the scrubber). Grouping (< 10 px; a group with any pin is drawn as a filled pin circle, hollow only when all are comments), `kind` / `sel`, `data-space-plays` and click = jump are unchanged. The phone's `RR.ScrubTicks` is untouched.
- **Label over a mark** (mouse only): `RR.PointBox` mode `'tip'` with `anchor: 'mark'` (always above the mark's circle, may reach below the picture). One change = the pin's own label (a comment with a second and no pin: "Comentario · 0:04", clock icon, not the pin); near an edge the tip may stick out of the picture so its arrow still points at the mark;
  a group = "0:04 · N cambios" + up to 3 lines (`box.lines`, one line each, "…") + "y N más". One tip at a time (`tip` for pins, `markTip` for marks). Click is still the jump; no globe.
- **Lit card**: `.rr-cm.is-hl` (surface-2 fill + 1 px inset ring) while the mouse is over its pin or mark; a group lights all its cards (`RR.usePinFocus().hoverKeys`). Only a class: nothing remounts.
- **"Con cambios · N"** (`RR.REEL_PIN_WORDS.changesRequested`): where "Aprobar reel" sits (the reel header on desktop), information only, shown when the reel has changes and the week is not sent. It does not touch `RR.needsDecision` / `RR.isPending`, dots or counts (§1).

- **v4.8**: pin labels are icon + number (+ moment), never the word "Punto" (card badge `RR.PinBadge`, phone chip `RR.PinChip`, box titles `RR.REEL_PIN_WORDS.boxTitle`, the leave-without-sending dialog; aria labels keep "Punto N"). Time-only badges (`RR.TimeBadge`, desktop and phone) carry a clock icon.
  A box or tip near the left / right edge may stick out of the picture so its arrow points at the pin (`RR.PointBox`, pins and marks alike). The group tip has no icon in its title; each line is icon (pin or clock) + number + preview. "Con cambios · N" lines up with the title at the top of the header.

- **v4.9**: the status reads "Con cambios · N". Box / tip titles, icons and lines match the cards' badges: 11 px icon at .8 opacity, medium number, every moment in the mono face (`.rr-time`, `titleNodes` in `RR.PointBox`); a group line is icon + number + "·" + preview (a comment with a second: clock + preview, no number).

### Player keys, tooltips, struck marks and the Semana / Mes switch (v4.10–v4.13, step 4d-3)
- **The eye button / P while playing** (v4.21): pauses the reel and turns the points on; playing, the button reads "Mostrar puntos" and is not pressed. Paused, it toggles as before.
- **Struck marks while playing** (Reels on desktop): while the reel plays its pins are not drawn, so the marks row takes the same struck-through look as "Mostrar puntos" off (`.rr-mark.is-off`); it clears on pause (if the eye is on).
  One meaning: struck = "the pins are not shown now". The unsent point's mark is never struck. Phone ticks (`RR.ScrubTicks`) do not change.
- **Space and focus**: a button, link or tab last pressed with the mouse / finger (the player's buttons, a reel in the list, a navigation item) does not keep Space for itself: Space plays / pauses and lets go of the focus (no focus ring left).
  One reached with Tab keeps Space (and Enter) to press it. Form controls (checkboxes...) and text fields keep their own Space. Implemented with one module-level flag in `js/screens/main.js` (set by any `pointerdown`, cleared by Tab / Enter / arrows), not per player: a new reel mounts a new player right after the press. `:focus-visible` is not used (some browsers report true after a click).
- **Fullscreen** (v4.23): on desktop it is always our column with our controls (week player and month preview), never the native `<video>` fullscreen.
- **Shortcuts** (desktop reel players: week, and since v4.23 the month preview, without P): single keys, never with Cmd / Ctrl / Alt / Shift, not while a sheet holds the player, not while typing in a text field, editable thing or open dialog / the point's box):
  Space or K play / pause, M mute, F fullscreen, P "Mostrar puntos" (only when the reel has pins). They do not collide with arrows (move the pin), Esc, or Ctrl/Cmd+Enter (send).
- **Tooltips** (`data-tip` / `data-tip-keys` on any control, `RR.tipShow` / `RR.tipHide`, `js/ui.js`; `RR.IconButton` sets them): every icon-only button has one (name + shortcut in a `<kbd>`). Mouse hover after 400 ms (right away if one just closed),
  keyboard focus (`:focus-visible`) right away; Esc, leaving, pressing, blur and scroll close it; never on touch. Hand-built element in `<body>` (or the fullscreen element), `pointer-events: none`, `aria-hidden` (the `aria-label` is read once; `aria-keyshortcuts` announces the key).
  Outside React and the stage: it never remounts a pin and `RR.PointBox` never sees it. Never add `title` to these controls. Shortcuts shown only where they work: player buttons (Space, M, F, P), boxes' ✕ (Esc), send buttons (`RR.SEND_KEYS`: ⌘↵ / Ctrl+↵ while the cursor is in the text).
  A disabled (or `aria-disabled`) control shows its reason from `data-tip-off` instead of its name (`tipOff` on `RR.IconButton`): send / save with no text, week / month arrows at the ends, "Aprobar reel" with an unsent change (it stays clickable and asks first).
  Chrome and Safari send pointer events to disabled buttons; a disabled button cannot take the keyboard focus, so keyboard users do not get the reason. The time checkbox in the comment box has no tooltip (its text "En 0:15" is enough); when a point locks it, the reason shows.
- **Week / month navigation** (all sizes): the title (week label, month name), the week list (phone strip, desktop list) and the month calendar slide 10 px (title) / 24 px (list, calendar) the way the arrow points while they fade in, 220 ms; no animation with `prefers-reduced-motion`. `useNavDir` (`js/screens/main.js`) gives the direction; the keyed element remounts, nothing else.
- **Hover box over a comment mark** (a timed comment without a point): shows only the time with a line (regular) clock and the text; the word "Comentario" stays only in the accessible label. `box.iconVariant` / `line.variant` in `RR.PointBox`'s tip.
- **Semana / Mes switch** (all sizes; on the phone both are one step lighter, `--surface` and `--surface-3`, because the background there is already black): dark track (`--player`), lighter pill (`--surface-2`) that slides 180 ms (`.rr-toggle::before`, driven by `data-view`), both halves the same width and a little wider than before; the desktop layouts build a new switch for Semana and for Mes, so it remembers the last option (`lastToggleView`) and mounts there before sliding; no animation with `prefers-reduced-motion`.

### Frame preview over the scrubber (v4.21, step 4d-5; Reels on desktop only)
- Mouse over the scrubber shows that moment's frame and time (`ScrubPreview`, `js/screens/main.js`), from one grid image per reel made by `tools/miniaturas.mjs` (run it for every new video). **For the real platform: the server should generate this image when each video is uploaded.**
- The picture has a 2 px white inner border and a 1 px black outer one (v4.25).
- Fetched on first hover; missing = only the time. Not over the marks (their label wins), never takes the pointer, moved without React state. Its time uses the marks' count (`X(t)`), so a click lands on it.

### Scenes on the scrubber (v4.22, step 4d-6; desktop only)
- **Script** (`.txt` in `assets/guiones/`, named in the video's `guion` field of `RR.VIDEOS`; no field, no request). One block per scene, 4 lines: times (`00:03.5–00:08.5`; hyphen, en or em dash), description, voice, on-screen text. Blocks are found by the line of times, never by counting lines. Only the description is used. Reader: `js/scenes.js` (`RR.parseScenes`, `RR.fitScenes`, `RR.useScenes`).
- **Title** (v4.23, like YouTube): the hover preview shows one line, the hovered time + the title ("0:14 Una neurona con dos caminos"), without "Escena" or a number; `aria-valuetext` reads the same. Without scenes, the time alone. The description is cut at the first `, ; : . …` or spaced dash followed by a space or the end, or at any `(`; what does not fit is truncated with "…". Internal jargon stays (fix it in the script).
- **All or nothing**: no scene, plain bar and a `console.warn` when a line of times is missing, a scene has no description, times overlap or are out of order, there is a hole over 0.5 s (a block that was not recognised), or the script's end differs more than 1 s from the video (another cut). The last scene reaches the real end.
- **The script rules**: limits are not moved to the picture's cuts (soft transitions may change up to ~0.3 s later).
- **Bar**: one piece per scene with a 2.5 px gap, at the same X as the marks and the preview; a drawing under the native range (keyboard, dragging and click to the exact instant unchanged); the hovered piece is thicker; short scenes keep 3 px; `aria-valuetext` reads time + scene. The scene's name shows only in the hover preview (not next to the time). Mes preview: pieces and hover, no picture or name (it has no frame preview). Phones: unchanged.

## 9. Detected elements (labels for designs and reel frames) — v4.0 (step 4a)

> **Only the designer's portfolio demo (`#demo`, see AGENTS.md "Portfolio demo") uses this format and data. It is NOT a product feature and must not be ported.**
> Automatic detection was dropped for the product: the models tried did not reach the needed quality. The alternative already proposed: the system that composes the videos
> saves each layer's position (it already knows what it placed and where), so no detection is needed.

How the demo shows them (v4.25): a 2 px white inner border and a shadow on all sides; the name follows the mouse as a tooltip; while the element of the point being added or of the selected pin shows, the mouse outlines no other; its box of text (also the sent pin's globe) goes above or below the whole element, on the roomier side, or, with no room, over it along its top or bottom edge, away from the pin (no arrow when it ends up away from its point).

Each design and each reel has one static JSON in `assets/detections/`, named after its asset (`1.json` for `assets/video/1.mp4`,
`<hash>.json` for `assets/diseño/<hash>.jpg`). The page only **reads** it (`RR.loadDetections(src)`, `RR.elementsAt(det, t)` in `js/pins.js`).
Today the files are written by hand (`source.name = "manual"`). **The future automatic generator (step 4d) must produce exactly this format**,
so the interface does not change when the source changes. Readers must ignore fields they don't know; a missing or broken file leaves the app as in v3.

- **Coordinates are 0–1 of the ORIGINAL file**, like pins (§8): `box = { x, y, w, h }` = top-left corner and size. Never screen px. Convert with `RR.mediaMap` / `RR.fromMedia`.
  An optional `polygon: [[x, y], …]` (same 0–1 space) may be added later for a silhouette; nothing reads it yet.
- **Header**: `schema` (1), `media` (`src` = the same string as `pin.media.src`, `kind` `image` | `video`, `width`, `height` in px of the original; video also `duration` in s and `fps`),
  `source` (`{ name, version }`), `createdAt` (ISO).
- **Design**: `elements: [...]`. **Reel**: `samples: [{ t, scene?, elements }]`, sorted by `t` (s, 3 decimals): one sample every 1 s plus one at every scene cut (`scene: true`); the generator may add more
  (a script beat without a visible cut, a strong visual change inside a scene), but never more than 1 s between two samples. A sample on a blurry or transition frame
  has `elements: []` and an optional `skip` (`"borroso"` | `"transicion"`): nothing is labelled there (the user's rule).
  Where boxes move between two samples (a camera zoom or pan), the generator writes in-between samples every 0.1 s with each box part way along
  (optional `interpolada: true`), so the "last sample" rule below keeps boxes on their object without any reader logic.
  A pin uses the **last sample at or before** the pin's `t` (`RR.elementsAt`): "closest" would show the next second's elements up to 0.5 s early. Every sample is written in full (no "same as before" shortcuts), so a reader needs no other logic.
- **Element**: `id` (stable inside the file; the same thing seen in several samples keeps the same `id` = tracking, optional), `label` (Spanish, shown to the client),
  `kind` (`person` | `face` | `text` | `logo` | `object` | `ui` | `graphic` | `background`; `ui` = app or web screen, `graphic` = illustration, diagram, chart), `box`, and optional `score` (0–1), `text` (the text read, for `kind: "text"`),
  `characterId` (a file name in `assets/characters/` without extension, when the character is recognised; never filled by hand in 4a).
- **Label rule for the generator** (user, 2026-12-19): a **specific** name ("Pastelito de fresas") only when it comes from the video's script and the models confirm it
  with high confidence; otherwise the **generic** name of its `kind` (Personaje, Rostro, Objeto, Texto, Logo, Interfaz, Gráfico); otherwise **no box** (the reviewer can still drop a free pin).
  Details: `drafts/pines-handoff-detecciones.md`, generator `tools/colab/detecciones-v<versión>.ipynb` (the highest version is current).
- **A pin that picked an element** stores `element: { id, label, box }` (`RR.makePin` accepts it; the UI comes in 4b). The box is **copied**: like `media.w/h`, the pin stays readable
  and drawable even if the detections file is regenerated later. `x`, `y` stay the tip of the drop as in §8.
- Review by eye: add `#recuadros` to the address (drafts/pines-check.js, `PC.boxes()`); it draws the boxes with `RR.mediaMap`, so it also proves contain / cover / zoom / `#canvas`.

```json
{ "schema": 1,
  "media": { "src": "assets/video/1.mp4", "kind": "video", "width": 498, "height": 886, "duration": 22.056, "fps": 30 },
  "source": { "name": "manual", "version": "1" }, "createdAt": "2026-12-19T00:00:00Z",
  "samples": [ { "t": 0, "elements": [
    { "id": "hades", "label": "Hades", "kind": "person", "box": { "x": 0.3, "y": 0.05, "w": 0.7, "h": 0.95 } } ] } ] }
```