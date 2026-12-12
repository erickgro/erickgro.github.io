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

## 4. Components and libraries

- **Reuse before building**: use the shared pieces in `js/ui.js` (`Button`, `IconButton`, `Dialog`, sheets, toast, `RR.PendingDot`, `RR.PanelEmpty`, `RR.StatusGlyph`) instead of writing a one-off copy.
- **shadcn/ui, Radix, etc. cannot be dropped in here.** This is a no-build project (React + htm from CDNs, a pre-built `css/tailwind.css`); shadcn needs a bundler and
  Tailwind classes that aren't in the pre-built file. Tooltips are native `title` attributes (plus `aria-label`) for that reason. If the project ever moves to a real build
  (Vite/Next + Tailwind), switch to shadcn then: Tooltip, Dialog, Sheet, Button and Tabs map directly to what is hand-built here.
- New styles go in `css/theme.css`, not as new Tailwind classes (see `AGENTS.md`).

## 5. Buttons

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
