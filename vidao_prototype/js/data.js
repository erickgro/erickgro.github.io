/* =====================================================================
   CONTENT & DUMMY DATA
   Everything the prototype shows (names, files, weeks, sample comments)
   lives here. Edit text between quotes; keep commas and brackets intact.
   ===================================================================== */
window.RR = window.RR || {};

/* NEW: prototype version, shown in Menu → "Reiniciar prototipo".
   Raise it by 0.1 with every iteration (v1.0 → v1.1 → … → v1.9 → v1.10) and add a matching line to the README change log. */
RR.VERSION = 'v3.139';   // NEW (v3.139): pins, step 2: on desktop a click on a paused or playing reel pauses it and marks a numbered point on that frame (t, frame, snapshot); sent points show within ±0.5 s of their moment; clicking a change card jumps there; no big play icon on the desktop video, Space plays / pauses; phones show the points read-only in "Pedir cambios"; RR.exportPins() includes reels.  // NEW (v3.138):   // NEW (v3.138): pins, step 1: on desktop a click on a design in Diseño › Por aprobar marks a numbered point (stored relative to the original file, see js/pins.js); the change card and the text box show its number; phones show the pins read-only; RR.exportPins() in the console.  // CHANGED (v3.137): v3.136 reverted (accordion chevron back before the label, always visible); the accordion row hover fades in / out (.15s).  //   // CHANGED (v3.136, reverted): desktop accordion: the chevron moved to the right (down / up), shown on hover and always while open.  //   // CHANGED (v3.135): v3.134 reverted (the Diseño search button is back at the far right of the tabs row).  //   // NEW (v3.134, reverted): desktop Diseño: the search button sat next to the "Por aprobar" tab.  // CHANGED (v3.133): desktop accordion: no divider line between an open section's header and its content.  //   // CHANGED (v3.132): desktop panel: "Tus cambios" white / semibold / 16px, the text box has a hairline border, change cards are darker than the box.  //   // CHANGED (v3.131): desktop panel: section titles in sentence case (13px, medium, muted; "· n" dimmer), no divider above "Tus cambios", no hover ring on change cards, tighter tags-to-text gap.  //   // NEW (v3.130): desktop "Pedir cambios": each change is its own card (same fill / corners as the text box), one shared small-caps section-title style, 48px between the library and "Tus cambios".  //   // CHANGED (v3.129): desktop: no "· enviado" suffix on reel statuses; Mes with nothing waiting shows only its status line (no heading / "Nada por aprobar").  //   // NEW (v3.128): desktop hover states + .15s transitions: Semana / Mes switch, day lists, month calendar cells.  //   // NEW (v3.127): desktop: the Semana / Mes switch fills the width of the side column (equal halves).  //   // CHANGED (v3.126): desktop: no "Hoy" button in Semana; in Mes it only shows when the visible month is not the current one.  //   // CHANGED (v3.125): desktop side pill: hairline-bordered 28px button, number emphasised, no red dot and no chevron.  //   // NEW (v3.124): desktop: side pill fits its content (red dot + chevron when it jumps, plain muted text when it does nothing); the week / month arrows show how many reels wait in that direction ("9+" from 10).  //   // NEW (v3.123): desktop: the Semana pill reads "N por aprobar" and jumps to the next reel waiting (like Mes), "Todo revisado" when nothing is left; Mes' left list has the heading "Por aprobar este mes".  //   // NEW (v3.122): desktop "Tus cambios" (Reels + Diseño): the timestamp moved to the first content row (tags row, or beside the text), flush right, with the "⋮" button to its left.  //   // NEW (v3.121): desktop: while a change is being written, "Aprobar reel" looks disabled (same style as a disabled "Enviar cambio") and asks "¿Aprobar el reel sin enviar tu cambio?" (send it, or approve and discard it).  //   // NEW (v3.120): accordion header "old → new": both muted grey, the struck old name truncates first, strike is inline-styled; "Tus cambios · n" uses the accordion's 8px spacing around the dot.  //   // NEW (v3.119): desktop: replaced library items show "old (struck) → new" in the accordion header and the count badge is gone; leaving with an unsent change (menu, day list, week / month) shows the same "¿Salir sin enviar tu cambio?" alert as the phone.  //   // NEW (v3.118): desktop: comment hover surface restored (--surface, kept while a reply is hovered), a hovered reply only gets a border; tighter space between the library and the "Tus cambios" divider; leaving the script editor returns to an already-open accordion.  //   // NEW (v3.117): desktop "Tus cambios": divider aligned with the content, more space above and below the title; hover on a change / reply = hairline ring only (no fill), only the hovered reply shows it.  //   // NEW (v3.116): desktop: the script editor slides back out to the right on Cancelar / Enviar cambio; hover tones swapped between the library (now foreground 5%) and the changes (now --surface); a hovered reply keeps its parent's surface and gets a lighter fill + hairline ring.  //   // NEW (v3.115): desktop "Guion": after "Enviar cambio" in the editor the accordion opens on the diff; deleting a script change restores the previous script; 15px readable script / diff text; the editor slides in from the right; "Editar guion" button without icon; no divider above the editor's buttons.  //   // NEW (v3.114): desktop "Guion": no header (icon / title / "Editado") and no "+N −N" summary on the diff; the editor's Cancelar / Enviar cambio sit right under the text box and stick to the bottom of the panel when the box is taller than the viewport.  //   // NEW (v3.113): desktop "Guion": no box around the script, the card title is the script's name; the editor's buttons are "Cancelar" + "Enviar cambio" (saves and sends the change right away); the diff ignores spaces, blank lines, capitals and punctuation and shows whole lines when they differ a lot.  //   // NEW (v3.112): desktop "Guion": each reel's script has a name shown as "Guion · name" in the accordion; the script editor grows with its text (the panel scrolls, not the box); saved edits show a GitHub-style diff (added / removed lines and words).  //   // NEW (v3.111): desktop accordion: caption ends with a colon, light always-visible chevron before the label.  //   // NEW (v3.110): desktop: hover states on changes and replies (own "⋮" only), round "⋮" buttons, quoted comment box in the reply dialog, panel divider + scroll area reach the viewport's right edge (scrollbar keeps its distance).  //   // NEW (v3.109): replies show an author name (RR.USER_NAME, "Marco") with the time beside it, on phone and desktop; desktop: no dividers between changes, play / pause circle has a default tone.  //   // NEW (v3.108): desktop: pinned accordion header keeps its rounded corners, music / voice rows have no fill at rest (tint on hover / selected), the "Tus cambios" divider reaches both edges.  //   // NEW (v3.107): desktop: divider above "Tus cambios", more space under an open library's header, each change leads with its time + the menu button on that row.  //   // NEW (v3.106): desktop "Tus cambios": no card (a history on the plain panel), quieter but accessible comment text (70% foreground, 14px).  //   // NEW (v3.105): desktop accordion: hovered headers get the expanded surface; the selected item's "· name" stays in the header while open.  //   // NEW (v3.104): desktop accordion like Figma: the open section is a tinted surface and its header stays pinned to the top while its content scrolls.  //   // CHANGED (v3.103): desktop "Pedir cambios": accordion rows without a card (label · value on the left), chevrons only show on hover.  //   // CHANGED (v3.102): month navigation shows the year only for months of past years.  //   // CHANGED (v3.101): desktop: the zoom icon on character photos shows only on hover.  //   // CHANGED (v3.100): desktop: 32px between the library accordion and the "Tus cambios" card (fix: v4.0's margin collapsed and did nothing; v4.0 was a numbering slip, the project counts v3.N).  //   // CHANGED (v3.99): desktop: "Tus cambios · n" is a title inside its card; the library caption sits closer to the text box.  //   // CHANGED (v3.98): heading "O cambia algo específico" (was "¿Qué quieres cambiar?"); desktop accordion rows show the current choice as text on the right.  //   // CHANGED (v3.97): v3.96 reverted (titles outside the cards again); "Tus cambios · n" as plain text instead of a badge; softer text colour in the changes.  //   // CHANGED (v3.96): desktop: "¿Qué quieres cambiar?" and "Tus cambios (n)" are bold titles inside their cards, no divider.  //   // CHANGED (v3.95): desktop: newest change on top, even spacing between changes, bottom padding under the Mes preview controls.  //   // CHANGED (v3.94): desktop: text inputs use --surface with no border until focused; the slim panel scrollbar style is used on every desktop scroll area.  //   // CHANGED (v3.93): desktop: tighter gaps between list column / stage / panel (Reels + Diseño), darker text inputs in the panels, dark Semana/Mes toggle with a lighter selection, lighter main-nav selection with no outline, count badge on "Tus cambios", Diseño search bar bottom margin.  //   // CHANGED (v3.92): desktop change cards: tags + time on the first row, written text + \u22ee button on the second (text stops before the button).  //   // CHANGED (v3.91): desktop: timestamp back at the top right, the change menu button right below it (grid column, so text never runs under it).  //   // CHANGED (v3.90): desktop (Reels + Diseño): time of a change on the left (next to the tags / under the text), the menu button alone on the right; slim panel scrollbar and boxes aligned with the text box.  //   // CHANGED (v3.89): desktop: the "⋮" of a change overlaps the timestamp (time flush right at rest, swaps with the button on hover; no gap, no jump).  //   // CHANGED (v3.88): desktop: character photos no longer stretch when a library opens (row-peek off on desktop, scrollbar space reserved).  //   // CHANGED (v3.87): desktop: Diseño's "Tus cambios" uses the same single card; the "⋮" of a change only shows on hover (opacity, no layout jump); resize lines stop 24px short of the container's edges.  //   // CHANGED (v3.86): desktop: "Tus cambios" is one surface card with inset hairlines (like the library accordion), caption outside.  //   // CHANGED (v3.85): desktop: Música / Voz rows use tonal fills instead of borders (row, play button and selected row each one step lighter; radio ring + check keep the selectable cue).  //   // CHANGED (v3.84): desktop panel: "Tus cambios" is a plain always-visible section below the library accordion (no sticky, no auto collapse / expand); it scrolls with the panel.  //   // CHANGED (v3.83): desktop panel: "Tus cambios" has no comment-count icon and works as an accordion with the libraries (opening one closes the other).  //   // CHANGED (v3.82): desktop panel: "Tus cambios" sits right below the library accordion, pinned to the bottom only when the accordion pushes it there.  //   // CHANGED (v3.81): desktop toasts at the top, centred on the whole content, icon + text aligned; Diseño › Por aprobar: share button next to download.  //   // CHANGED (v3.80): desktop: Semana <-> Mes moves the picture like "Pedir cambios" does; Mes preview: action buttons above the video, below its header.  //   // CHANGED (v3.79): desktop: Aprobar + trash in the header (Reels and Diseño › Por aprobar); Diseño's resize handles sit on the stage's edges.  //   // CHANGED (v3.78): Reels: the two resize handles sit on the black stage's side edges.  //   // CHANGED (v3.77): --surface back to 22 24 22; desktop --background 14 16 14 (was 9 11 9); phone unchanged.  //   // CHANGED (v3.76): desktop --surface 27 29 27 (was 22 24 22); phone unchanged.  //   // CHANGED (v3.75): desktop --player 2 3 2 (more contrast with the surface).  //   // CHANGED (v3.74): desktop --player is 4 5 4 (darker than the surface, not pure black).  //   // CHANGED (v3.73): v3.72 reverted; desktop-only --player token = --surface (stage, Diseño stages, Mes panel).  //   // CHANGED (v3.71): Mes: the right panel uses the video's black surface (Semana keeps the app background).  //   // CHANGED (v3.70): right panel card uses the app background color.  //   // CHANGED (v3.69): v3.68's flat-columns change reverted (back to the black cards of v3.67).  //   // CHANGED (v3.67): right panel resize line centred in the gap between the stage and the panel.  //   // CHANGED (v3.66): reel / design list column: v3.65 card reverted, only the border color removed.  //     // CHANGED (v3.65): desktop: the reel / design list column is a black rounded card too.  //   // CHANGED (v3.64): desktop: right panels are black rounded cards (no border, resize on the inner edge); Mes preview: smaller Deshacer + "Se rehará por completo" label; no right border on the main nav.  //     // CHANGED (v3.63): stage margin 16px; less space under the title; the title slides with the reel; Mes preview: trash button next to "Pedir cambios".  //     // CHANGED (v3.62): while dragging a resize handle only that handle is highlighted (was: both the list column's and the panel's).  //     // CHANGED (v3.61): reel title header inside the black stage; the reel / design list column is resizable (8px unit, default 256px) and its width + the right panel's are remembered across visits.  //     // CHANGED (v3.60): sidebar hover waits 250ms (hover intent); reel title block starts 16px from the top like the left column; the Mes preview has the same title header.  //     // CHANGED (v3.61): fix: a stray brace in css/theme.css collapsed the desktop list thumbnails (Diseño and Reels).  //     // CHANGED (v3.60): Diseño › Por aprobar: the 3 designs are back; title + details are a left-aligned header above the stage, same style as the library detail page.  //     // CHANGED (v3.59): Reels: title + date as a left-aligned header above the stage (no vertical wrapping); Diseño: no list column with a single design.  //     // CHANGED (v3.58): desktop: menu expands on hover (Gmail timing), hamburger aligned with the icons, no red badge on the open section; Diseño: single X in the search, one design waiting (test), no empty-changes text; Reels: title on the reel.  //     // CHANGED (v3.57): selected Semana / Mes segment is pure black (matches the video stage).  //     // CHANGED (v3.56): desktop Mes: weekday labels aligned with their columns (calendar scrollbar hidden) and 16px top spacing.  //     // CHANGED (v3.55): Mes (desktop): left column back, listing the month's reels waiting for approval under the controls.  //     // CHANGED (v3.54): Mes: no empty left column; a top row whose toggle + Hoy sit exactly where Semana's do, calendar full width.  //     // CHANGED (v3.53): desktop: Semana and Mes share the left column (controls do not jump between views); the controls are pinned and only the day list scrolls.  //     // CHANGED (v3.52): thumbnail status icons (phone strip, Mes, Diseño tiles): approved = dimmed green, other resolved states muted gray, 14px on phones; the red dot stays the loudest.  //     // CHANGED (v3.51): desktop lists: red dot 10px.  //     // CHANGED (v3.50): desktop lists: red dot same size as the check, resolved status icons muted (approved = dimmed green), "Por aprobar" text in the normal colour.  //     // CHANGED (v3.49): desktop day lists: icon back next to the status text, every row has one (lock for sent, calendar / clapperboard when there is no reel); the dark stage has equal 24px margins on all sides (Reels and Diseño).  //     // CHANGED (v3.48): desktop day lists: icon left of the day name (no reserved space when there is none), status text below.  //     // CHANGED (v3.47): desktop day lists: status icons / red dot moved from the thumbnail to the left of the status text.  //     // CHANGED (v3.46): desktop day list: no ring around the selected thumbnail.  //     // CHANGED (v3.45): Reels day list: full weekday names (Lunes 7); today is marked with "· Hoy" text instead of the white pill, which looked like the selected day.  //     // CHANGED (v3.44): desktop lists: unselected labels regular weight, labels wrap instead of being cut with an ellipsis.  //     // CHANGED (v3.43): Diseño › Por aprobar (desktop) uses the Reels layout: left column with a vertical list (thumbnail, name, status), stage on the right.  //     // CHANGED (v3.42): the vertical transition moves only the reel, not the dark container.  //     // CHANGED (v3.41): desktop Semana: vertical reel transition (from below / above) following the day list.  //     // CHANGED (v3.40): desktop Semana: no slide animation when changing day; day-list thumbnails 60x80 (two steps bigger).  //     // CHANGED (v3.39): desktop: menu collapsed by default; Semana = left column (week controls + vertical day list with status text) + reel with a date heading.   //   // CHANGED (v3.38): "Hoy" is always text (removed the tablet icon and its CSS).   //   // CHANGED (v3.37): "Hoy" icon simplified: 22px rounded square with a bigger date number (no tabs / header line).   //   // CHANGED (v3.36): tablet "Hoy" button: drawn calendar icon with today's date number (replaces the Font Awesome calendar-day).   //   // CHANGED (v3.35): fix: the "Hoy" icon button (tablet) showed a ? / ! because calendar-day does not exist in the free Font Awesome "regular" set; it now uses the solid one.   //   // CHANGED (v3.34): fix: the phone player background rule lost to tailwind.css (loaded later); doubled the selector.   //   // CHANGED (v3.33): phone: player area uses the app background (not pure black), matching the "Tus cambios" list.   //   // CHANGED (v3.32): phone "Tus cambios" area uses the app background (softer contrast with the cards) instead of the player's pure black.   //   // CHANGED (v3.31): desktop: "Tus cambios" drawer stays closed once the person closes it, library accordion in a dark card (no border, inset dividers, question outside above it); phone: "Tus cambios" uses the player background + subtle divider.   // CHANGED (v3.30): month calendar stops on the last plan day (days after the plan end in the last week are empty).   // CHANGED (v3.29): side panel copy on the Renovación page ("Aquí no hay reels" + a hint to go back) instead of repeating the renewal message.   // CHANGED (v3.28): the end of the plan is a hairline + a quiet "Renovar plan ›" link (no dashed box, no green button in the strip); the desktop side panel stays on the Renovación page so the top bar does not jump.   // CHANGED (v3.27): "Renovación" page: a virtual page after the last week (next arrow on the last week, or the Renovar button in the strip), no days; works even when the plan ends on a Sunday.   // CHANGED (v3.26): the "Renovar" button is always green (removed the gray / urgent stages and RR.renewStage).   // CHANGED (v3.25): removed the renewal bar (it could cover the video); the block after the plan end has a small "Renovar" button under "Fin del plan" (gray, green in the last 2 days). CHANGED (v3.24 kept below):   // CHANGED (v3.24): redesign of the plan end: the dashed block after the last plan day is only a quiet boundary ("Fin del plan", no button); the renewal prompt is a bar under the week strip that appears in the last 7 days and escalates (RR.renewStage), so it no longer depends on the weekday the plan ends. CHANGED (v3.23): the days after the plan end are one "Renovar" block spanning all remaining columns (1 to 6). CHANGED (v3.22): removed the "Fin del plan" label; lighter selection ring on thumbnails (1.5px, 70%). CHANGED (v3.21): week strip: days after the plan end are faint, not selectable ("Fuera de tu plan") and the last plan day says "Fin del plan". CHANGED (v3.20): the week view reaches the whole 30-day plan (empty in-production weeks are added up to the plan end). CHANGED (v3.19): the plan lasts 30 days from its first day (RR.PLAN_DAYS), so it ends 30 days after the first week starts and follows today's date. CHANGED (v3.18): reels of sent weeks have no status icon on the thumbnails (week strip + month); discarded stay dimmed. CHANGED (v3.17): red dot on the week / month arrows that lead to reels waiting for a decision (RR.pendingAround). the divider above "¿Qué quieres cambiar?" is full width. CHANGED (v3.16): last week and this week are already reviewed (sent), next week is the batch to review; the accordion hairlines are inset. CHANGED (v3.15): the demo dates follow today's real week (RR.FOLLOW_TODAY), desktop: "¿Qué quieres cambiar?" is a heading on the accordion, softer selected sidebar item. CHANGED (v3.14): desktop: download button in the top-right of the Por aprobar stage (icon fix), month date labels back to v3.12, 2px more space between week thumbnails, "Pedir cambios" accordion without a box (rows only), selected sidebar item is a soft gray fill (was a white pill); DECISIONS.md §7 documents what happens after approving a design. CHANGED (v3.13):   // CHANGED (v3.13): Diseño › Por aprobar: no "N por aprobar" pill on the phone, names under the desktop thumbnails, download button (desktop + phone); desktop: YouTube-style tabs (as wide as their label), week status icons 2px smaller, empty-day icons match the status icons, quieter month dates. CHANGED (v3.12): idle / in-production panel texts (+ expected delivery), today highlight + "Hoy" button (desktop), tooltips for empty days, readable disabled "Enviar cambio", month tiles 1px margin + bottom padding, fixed-width Aprobar buttons (desktop), new DECISIONS.md. CHANGED (v3.11): status cues: red dot and red counts mean "Por aprobar" and clear only when the user decides (no more 3 s / 1.5 s "seen" timers), one count definition everywhere (RR.needsDecision), month pill "N por aprobar" jumps to the next reel waiting, Diseño: no gray count pill on desktop, strip thumbnails keep their dot, tooltips on status icons; desktop: bigger dot, icons and dates. CHANGED (v3.10): month preview uses the Semana player controls; picking a day in Mes no longer re-animates the calendar. CHANGED (v3.9): desktop: Mes shows a reel preview in the side panel (Pedir cambios goes to Semana with the text box open), date + status chip above the review panel, sidebar header without the film icon and the menu button folds the sidebar. CHANGED (v3.8): desktop: Aprobar + trash back under the picture (statuses stay in the panel), sidebar header fix, Back-key fix when opening Editar / Responder. CHANGED (v3.7): desktop 900-1099px: the sidebar is an icon rail that opens over the content. CHANGED (v3.6): desktop: the status and its buttons (Aprobar, trash, Deshacer) moved from under the picture into the side panel; green tint for approved, trash for redo. CHANGED (v3.5): desktop round 4 (day strip scales with screen height, dark stage on reels, arrows on the Diseño detail page). CHANGED (v3.4): desktop review polish round 3 (no "arriba" in hints, no timeline bubbles, Diseño detail as a page). CHANGED (v3.3): sticky composer + Tus cambios drawer, inline Por aprobar. CHANGED (v3.2): desktop polish round 2 (Esc, nav, panel dialogs, Diseño layout). CHANGED (v3.1): desktop polish (steady layout, resizable panel). CHANGED (v3.0): responsive update (desktop layout). v2.0 added the "Diseño" section

/* Turns a file path into a playable source.
   On your server it returns the path as-is. In the single-file test page
   the build step fills window.RR_EMBED with embedded copies of the media. */
RR.src = (path) => (window.RR_EMBED && window.RR_EMBED[path]) || path;

RR.USER_NAME = 'Marco';            // client's name (CHANGED v1.5: no longer shown on their own comment cards and replies)

RR.DAY_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
RR.DAY_LONG = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

/* The 6 dummy videos. Add a 7th here (and a poster image) when you have it.
   NEW (v3.139): fps = frames per second of the file (measured with ffprobe; 2.mp4 is 2997/125 = 23.976). A pin on a reel stores
   frame = Math.round(t * fps). Measure a new file with: ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate file.mp4 */
RR.VIDEOS = {
  1: { title: 'Receta de temporada', scriptName: 'Receta express en 3 pasos', file: 'assets/video/1.mp4', poster: 'assets/posters/1.jpg', fps: 30 },
  2: { title: 'Promo de fin de semana', scriptName: 'Promo 2x1 de fin de semana', file: 'assets/video/2.mp4', poster: 'assets/posters/2.jpg', fps: 23.976 },
  3: { title: 'Detrás de cámaras', scriptName: 'Un día en la cocina', file: 'assets/video/3.mp4', poster: 'assets/posters/3.jpg', fps: 30 },
  4: { title: 'Lanzamiento de producto', scriptName: 'Presentación del nuevo menú', file: 'assets/video/4.mp4', poster: 'assets/posters/4.jpg', fps: 30 },
  5: { title: 'Tip del día', scriptName: 'Tip rápido de conservación', file: 'assets/video/5.mp4', poster: 'assets/posters/5.jpg', fps: 30 },
  6: { title: 'Historia de la marca', scriptName: 'Nuestra historia en 30 segundos', file: 'assets/video/6.mp4', poster: 'assets/posters/6.jpg', fps: 24 },
};

/* Weeks. "videos" lists the video number for Mon..Sun; null = no video that day.
   "submitted: true" means the week was already sent to the team (read-only).
   NEW (v2.4): "start" = the Monday of that week (year-month-day); the "Mes" calendar uses it to place each day. */
RR.WEEKS = [
  /* NEW (v3.16): w46 = last week, w47 = this week: both already reviewed and sent. w48 = next week's batch (the one to review now). w49 = still in production. */
  { id: 'w46', start: '2026-11-09', label: '9 a 15 nov', dates: [9, 10, 11, 12, 13, 14, 15], videos: [2, 3, 4, 5, 6, 1, 3], submitted: true },
  { id: 'w47', start: '2026-11-16', label: '16 a 22 nov', dates: [16, 17, 18, 19, 20, 21, 22], videos: [3, 4, 5, 6, 1, 2, 4], submitted: true },
  /* "cutoff" (NEW) = until when the client can still change comments; shown on the summary sheet. Placeholder date: edit it. */
  { id: 'w48', start: '2026-11-23', label: '23 a 29 nov', dates: [23, 24, 25, 26, 27, 28, 29], videos: [1, 2, 3, 4, 5, 6, null], submitted: false, cutoff: 'el jueves 26 a las 6:00 pm' },
  { id: 'w49', start: '2026-11-30', label: '30 nov a 6 dic', dates: [30, 1, 2, 3, 4, 5, 6], videos: [null, null, null, null, null, null, null], submitted: false, delivery: '7 de diciembre' },   // NEW (v3.12): "delivery" = expected delivery of a week still in production (placeholder date: edit it; leave it out if unknown)
];
/* NEW (v2.4): month names for the "Mes" calendar */
RR.MONTH_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/* NEW (v2.5): the client's plan. Days after the last week above and up to "end" show as "en producción" in the "Mes"
   calendar. CHANGED (v2.6): days outside the plan show nothing, and the calendar stops in the month the plan ends,
   with a card to renew pinned at the bottom (was: one month after it). */
RR.PLAN = { end: '2026-12-16' };   // CHANGED (v3.19): recalculated below from the first week + RR.PLAN_DAYS; this value is only a fallback
RR.RENEW = {
  title: (date) => `Tu plan termina el ${date}`,           // e.g. "Tu plan termina el 16 de diciembre"
  body: 'Renuévalo para seguir recibiendo reels.',
  button: 'Renovar',                                        // placeholder: does nothing yet
  soonToast: 'Este reel todavía se está creando',           // tapping a future day of the plan
  endedTitle: (date) => `Tu plan terminó el ${date}`,       // NEW (v3.27): the "Renovación" page after the plan end
  pageLabel: 'Renovación',                                  // label between the week arrows on that page
  link: 'Renovar plan',                                     // NEW (v3.28): quiet link in the strip after the last plan day
  panelTitle: 'Aquí no hay reels',                      // NEW (v3.28): desktop side panel on the Renovación page (keeps the layout steady)
  panelBody: 'Para revisar tus reels, vuelve a la semana anterior.',
  boundary: 'Fin del plan',                                 // text of the quiet dashed block after the last plan day (3+ free columns only)
  outside: 'Fuera de tu plan',                              // its tooltip / accessible name
};
/* NEW (v3.12): texts of the desktop side panel when there is nothing to review yet */
RR.IDLE = {
  pick: 'Elige un reel para revisarlo, aprobarlo o pedir cambios.',
  producing: (month) => `Tus reels de ${month} están en producción`,
  deliveryKnown: (date) => `Los esperamos para el ${date}. Te avisaremos cuando estén listos.`,
  deliveryUnknown: 'Te avisaremos cuando estén listos para revisar.',
};
RR.START_WEEK = 2;   // which week opens first (0 = first in the list): CHANGED (v3.16) the batch to review, i.e. next week

/* NEW (v3.15): the demo follows the real calendar. The week BEFORE RR.START_WEEK (the current week, already reviewed) is moved to the week of
   TODAY (device clock), so the batch to review is next week; the other weeks, the plan end, the labels, the cutoff ("el jueves …") and the expected delivery are all
   re-dated around it, so the previous / next week and month always make sense whenever the prototype is opened.
   Only dates change: ids (w47…), statuses, comments and counts are untouched, so notifications behave exactly as before.
   To pin the demo to its original dates (16 nov – 16 dic 2026), set RR.FOLLOW_TODAY = false. */
RR.FOLLOW_TODAY = true;
(function reDate() {
  if (!RR.FOLLOW_TODAY) return;
  const DAY = 86400000;
  const parse = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const addDays = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);   // calendar days (safe across DST)
  const days = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
  const mon = (dt) => addDays(dt, -((dt.getDay() + 6) % 7));
  const now = new Date();
  const shift = days(parse(RR.WEEKS[RR.START_WEEK - 1].start), mon(now));   // days to move everything (a multiple of 7)
  if (!shift) return;
  const short = (dt) => RR.MONTH_LONG[dt.getMonth()].slice(0, 3);
  RR.WEEKS.forEach((w) => {
    const a = addDays(parse(w.start), shift), z = addDays(a, 6);
    w.start = iso(a);
    w.dates = Array.from({ length: 7 }, (_, i) => addDays(a, i).getDate());
    w.label = a.getMonth() === z.getMonth() ? `${a.getDate()} a ${z.getDate()} ${short(z)}` : `${a.getDate()} ${short(a)} a ${z.getDate()} ${short(z)}`;
    if (w.cutoff) { const th = addDays(a, 3); w.cutoff = `el jueves ${th.getDate()} a las 6:00 pm`; }
    if (w.delivery) { const nx = addDays(a, 7); w.delivery = `${nx.getDate()} de ${RR.MONTH_LONG[nx.getMonth()]}`; }
  });
})();
/* NEW (v3.19): a 30-day plan. It ends 30 days after its first day (the first week's Monday), so it follows the dates above (23 nov -> 23 dic).
   Change RR.PLAN_DAYS to simulate another length. */
RR.PLAN_DAYS = 30;
(function planEnd() {
  const [y, m, d] = RR.WEEKS[0].start.split('-').map(Number);
  const e = new Date(y, m - 1, d + RR.PLAN_DAYS);
  RR.PLAN.end = `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, '0')}-${String(e.getDate()).padStart(2, '0')}`;
  /* NEW (v3.20): the week view must cover the whole plan: add empty "in production" weeks until the plan end falls inside the last one */
  const pad = (n) => String(n).padStart(2, '0');
  for (;;) {
    const last = RR.WEEKS[RR.WEEKS.length - 1];
    const [ly, lm, ld] = last.start.split('-').map(Number);
    const lastEnd = new Date(ly, lm - 1, ld + 6);
    if (lastEnd >= e) break;
    const a = new Date(ly, lm - 1, ld + 7), z = new Date(ly, lm - 1, ld + 13);
    const sh = (dt) => RR.MONTH_LONG[dt.getMonth()].slice(0, 3);
    RR.WEEKS.push({
      id: `w${Number(last.id.slice(1)) + 1}`, start: `${a.getFullYear()}-${pad(a.getMonth() + 1)}-${pad(a.getDate())}`,
      label: a.getMonth() === z.getMonth() ? `${a.getDate()} a ${z.getDate()} ${sh(z)}` : `${a.getDate()} ${sh(a)} a ${z.getDate()} ${sh(z)}`,
      dates: Array.from({ length: 7 }, (_, i) => new Date(ly, lm - 1, ld + 7 + i).getDate()),
      videos: [null, null, null, null, null, null, null], submitted: false });
  }
})();

/* Element categories, in the order the chips appear */
RR.CATEGORIES = [
/* placeholder = hint while that library is open; about = used in "Escribe tu comentario sobre {about}";
   newAbout = used in "Comenta {newAbout} (opcional)" after picking a replacement (watch the gender: el nuevo / la nueva) */
  /* CHANGED (v3.4): hints no longer say "arriba": on desktop the libraries are below the text box, not above it */
  { id: 'personaje', label: 'Personaje', icon: 'user', placeholder: 'Comenta el personaje actual o elige otro', about: 'el personaje', newAbout: 'el nuevo personaje' },
  { id: 'musica', label: 'Música', icon: 'music', placeholder: 'Comenta la música actual o elige otra', about: 'la música', newAbout: 'la nueva música' },
  { id: 'voz', label: 'Voz', icon: 'microphone', placeholder: 'Comenta la voz actual o elige otra', about: 'la voz', newAbout: 'la nueva voz' },
  { id: 'guion', label: 'Guion', icon: 'file-lines', placeholder: 'Comenta el guion actual o edítalo', about: 'el guion', newAbout: 'el guion editado' },
];

/* Text box hints (placeholders) in the "Pedir cambios" composer.
   Hints never end in "..." so they all read the same way. */
RR.HINTS = {
  default: 'Escribe tu comentario',   // CHANGED (v1.4, was 'Describe qué quieres cambiar del reel'): nothing staged, no library open
  noteAbout: (about) => `Escribe tu comentario sobre ${about}`,           // one topic tag, e.g. "...sobre la música"
  noteAboutMany: (abouts) => `Escribe tu comentario sobre ${RR.joinList(abouts)}`,   // e.g. "...sobre la música y la voz"
  // CHANGED (v1.12): replaces swapReady / scriptReady and names every tag, plus the open library (see changes.js),
  // e.g. "Comenta la nueva voz (opcional)", "Comenta el guion editado (opcional)", "Comenta la nueva música y la voz (opcional)"
  ready: (abouts) => `Comenta ${RR.joinList(abouts)} (opcional)`,          // at least one replacement / edited script
  manyReady: 'Comenta los cambios (opcional)',                              // CHANGED (v1.12): only for 4 tags, so the hint stays short
  reply: 'Escribe tu respuesta',                                            // reply sheet
  edit: 'Escribe tu comentario',                                            // edit sheet, if the text is cleared
};
RR.SAVE_LABEL = 'Enviar cambio';
/* NEW: short line above the element chips in "Pedir cambios" (was "Toca un elemento para comentar o cambiarlo:") */
RR.CHIPS_LABEL = 'O cambia algo específico';   // CHANGED (v3.93): was '¿Qué quieres cambiar?'

/* NEW (v1.6): small badges in the Música / Voz / Personaje libraries (shown in capitals).
   current = the item that is in the reel now (was "Actual"); chosen = a choice already sent in an earlier change */
RR.BADGES = { current: 'En el reel', chosen: 'Elegido' };

/* NEW: wording for "Rehacer por completo" (this used to be "Descartar"): the team makes the reel again entirely */
RR.REDO = {
  title: '¿Rehacer este reel por completo?',
  body: 'El equipo lo volverá a hacer. Puedes deshacerlo mientras no envíes tu revisión.',
  reasonLabel: '¿Por qué? (opcional)',
  reasonHint: 'Ej.: no es el producto correcto',
  confirm: 'Rehacer reel',              // dialog button (also the label read aloud for the main-screen button)
  status: 'Se rehará por completo',        // bottom bar after confirming
  statusSent: 'Se rehará por completo',    // bottom bar once the week was sent to the team (CHANGED: was "Se rehace", now same as "status")
  summary: 'Se rehacen por completo',      // row in the summary sheet
};   // the composer's send button (comments reach the team right away; they stay editable until the week's cutoff)

/* NEW (Round 14): wording of the "replace an earlier choice" sheet in "Pedir cambios".
   "about" is e.g. "la voz" or "la música y la voz". */
RR.REPLACE = {
  title: (about) => `¿Cambiar ${about} otra vez?`,
  // CHANGED (v1.2): one verb, "Cambiar", like the rest of the app ("Pedir cambios", "Enviar cambio", "Cambiar el personaje por…").
  // "comentario" in the buttons is the earlier one: the preview box is captioned "Tu comentario anterior".
  previousCaption: 'Tu comentario anterior:',            // CHANGED (v1.3): caption above the preview box (was inside it)
  previousCaptionMany: 'Tus comentarios anteriores:',     // NEW (v1.3): same, when the change touches more than one earlier comment
  keepOne: 'Cambiar y conservar comentario',      // main button: the earlier comment stays, its old choice crossed out
  editOne: 'Cambiar y editar comentario',         // same, then opens the earlier comment to edit it
  keepMany: 'Cambiar y conservar comentarios',    // the change touches several earlier comments with text (rare)
  confirm: 'Cambiar',                             // the earlier comment had no text (its old choice is just removed)
  editTitle: 'Editando comentario anterior',      // title of the edit sheet opened by "Cambiar y editar comentario"
  replacedLabel: 'Anterior',      // CHANGED (v1.2, was "Reemplazado"): shown after a crossed-out choice on a comment card
  // NEW (v1.4), used when RR.REPLACE_MODE is 'undo' (see below):
  // CHANGED (v1.5, was "Reemplaza tu elección anterior: …"): reads as a continuation of the tag above it ("→ Rodrigo")
  ahead: (name) => `En lugar de ${name}`,                      // gray line under a tag in the text box, before sending
  aheadScript: 'En lugar de tu edición anterior del guion',      // same, for the edited script
  done: (oldName, newName) => `Se cambió ${oldName} por ${newName}`,   // toast after sending, e.g. "Se cambió Mateo por Toño"
  doneScript: 'Se reemplazó tu edición del guion',                // toast, edited script
  doneMany: (n) => `Se cambiaron ${n} elecciones anteriores`,     // toast, several at once (rare)
  undo: 'Deshacer',                                               // toast button
};

/* NEW (v1.4): what happens when a new change replaces an earlier choice (e.g. a second character for the same reel).
   'undo'  = (current) no question. A gray line under the tag says what will be replaced; after sending, the earlier
             card is highlighted and a toast offers "Deshacer".
   'sheet' = the v1.3 behaviour: a "¿Cambiar … otra vez?" bottom sheet asks first.
   To go back to the v1.3 behaviour, change 'undo' to 'sheet' below. Nothing else needs to change. */
RR.REPLACE_MODE = 'undo';

/* Sentence shown (gray, italic) on a comment card that has a replacement but no written comment, e.g.
   "Cambiar la voz por Valeria y la música por Ritmo Urbano". Edit the words between the backticks/quotes. */
RR.SWAP_SENTENCE = {
  swap: (about, name) => `${about} por ${name}`,   // "la voz por Valeria"
  start: 'Cambiar',                                 // first word when there is at least one replacement
  script: 'usar el guion editado',                  // for an edited script
};

/* ["la música", "la voz", "el guion"] -> "la música, la voz y el guion" */
RR.joinList = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a[a.length - 1]}`);

/* Music library. The first item is the track currently in the video (badge "EN EL REEL").
   Only 2 music files were provided, so they're reused across the 5 slots. */
RR.MUSIC = [
  { id: 'm1', name: 'Guitarra Tranquila', meta: 'Acústica, relajada', file: 'assets/music/1.mp3' },
  { id: 'm2', name: 'Ritmo Urbano', meta: 'Hip hop suave', file: 'assets/music/2.mp3' },
  { id: 'm3', name: 'Cumbia Ligera', meta: 'Alegre, bailable', file: 'assets/music/1.mp3' },
  { id: 'm4', name: 'Piano Inspirador', meta: 'Emotiva, lenta', file: 'assets/music/2.mp3' },
  { id: 'm5', name: 'Pop Brillante', meta: 'Energética', file: 'assets/music/1.mp3' },
];

/* Voice library (first = current voice) */
RR.VOICES = [
  { id: 'v1', name: 'Lucía', meta: 'Cálida y cercana', file: 'assets/voice/1.mp3' },
  { id: 'v2', name: 'Andrés', meta: 'Firme y profesional', file: 'assets/voice/2.mp3' },
  { id: 'v3', name: 'Valeria', meta: 'Juvenil y enérgica', file: 'assets/voice/3.mp3' },
  { id: 'v4', name: 'Ramiro', meta: 'Grave y pausada', file: 'assets/voice/4.mp3' },
  { id: 'v5', name: 'Fernanda', meta: 'Neutra y clara', file: 'assets/voice/5.mp3' },
];

/* Character library (first = current character) */
RR.CHARACTERS = [
  { id: 'p01', name: 'Sofía', file: 'assets/characters/personaje-01.webp' },
  { id: 'p02', name: 'Toño', file: 'assets/characters/personaje-02.jpg' },
  { id: 'p03', name: 'Mariana', file: 'assets/characters/personaje-03.jpg' },
  { id: 'p04', name: 'Diego', file: 'assets/characters/personaje-04.jpg' },
  { id: 'p05', name: 'Valentina', file: 'assets/characters/personaje-05.jpg' },
  { id: 'p06', name: 'Mateo', file: 'assets/characters/personaje-06.jpg' },
  { id: 'p07', name: 'Camila', file: 'assets/characters/personaje-07.jpg' },
  { id: 'p08', name: 'Santiago', file: 'assets/characters/personaje-08.jpg' },
  { id: 'p09', name: 'Lupita', file: 'assets/characters/personaje-09.jpg' },
  { id: 'p10', name: 'Emiliano', file: 'assets/characters/personaje-10.jpg' },
  { id: 'p11', name: 'Ximena', file: 'assets/characters/personaje-11.jpg' },
  { id: 'p12', name: 'Rodrigo', file: 'assets/characters/personaje-12.gif' },
];

/* The video script (same text as assets/script/guion.txt) */
RR.SCRIPT = `Video gastronómico estilo ASMR vertical
9:16, iluminación cálida de cafetería, enfoque nítido y detalles realistas.

0-3s: Primer plano de un croissant recién horneado con capas doradas y brillantes sobre una tabla de madera.
3-7s: Unas manos toman el croissant y lo parten lentamente por la mitad haciendo volar pequeñas migajas crujientes.
7-10s: Del centro del pan fluye lentamente crema espesa de chocolate y avellana en cámara lenta.
10-12s: Enfoque final en las capas internas alveoladas y el relleno brillante.`;

/* Starting state of each video. Key = "weekId-dayIndex" (0 = Monday).
   Videos not listed start as new (unseen). */
const MIN = 60 * 1000;
RR.SEED = {
  // Current week
  'w48-0': { approved: true, seen: true },
  'w48-1': {
    seen: true,
    comments: [
      { id: 'c1', text: 'El descuento de la promoción es del 25%, no del 50%.', time: 4, tags: [{ kind: 'cat', cat: 'guion' }], minutesAgo: 16 },
      { id: 'c2', text: 'Hacer el logo más grande.', time: 8, tags: [], minutesAgo: 2 },
    ],
  },
  // Previous week (already sent to the team)
  'w46-0': { approved: true, seen: true }, 'w46-1': { approved: true, seen: true }, 'w46-2': { approved: true, seen: true }, 'w46-3': { approved: true, seen: true },
  'w46-4': { approved: true, seen: true }, 'w46-5': { approved: true, seen: true }, 'w46-6': { approved: true, seen: true },
  'w47-0': { approved: true, seen: true },
  'w47-1': {
    seen: true,
    comments: [
      { id: 'c3', text: 'Mejor una persona más joven para este reel.', time: null, tags: [{ kind: 'swap', cat: 'personaje', assetId: 'p05' }], minutesAgo: 60 * 24 * 6,
        replies: [{ id: 'r1', text: 'Y que sonría al final, por favor.', minutesAgo: 60 * 24 * 6 - 5 }] },
    ],
  },
  'w47-2': { approved: true, seen: true },
  'w47-3': { discarded: true, seen: true },
  'w47-4': {
    seen: true,
    comments: [
      { id: 'c4', text: 'La música se siente muy lenta para el ritmo del video.', time: 3, tags: [{ kind: 'swap', cat: 'musica', assetId: 'm2' }], minutesAgo: 60 * 24 * 5 },
    ],
  },
  'w47-5': { approved: true, seen: true },
  'w47-6': { approved: true, seen: true },
};

/* =====================================================================
   NEW (v2.0): "DISEÑO" SECTION (library of design assets + designs waiting for approval)
   Images: placeholders in assets/diseño/, reused on purpose. Swap a file name to show a real design.
   ===================================================================== */
const D_IMG = ['assets/diseño/f273893346e46e1d56662adf7afdf960.jpg', 'assets/diseño/003d4481b8f6b05cc6397c800943ca1f.jpg', 'assets/diseño/83d390576f85356755c0e7ef8cadb9af.jpg'];

/* Tabs at the top of "Diseño". "review" is the "Por aprobar" tab (its badge counts the designs still to review). */
RR.DESIGN_TABS = [
  { id: 'imprimibles', label: 'Imprimibles' },
  { id: 'identidad', label: 'Identidad' },
  { id: 'review', label: 'Por aprobar' },
];
/* Filter chips of each library tab ("Todas" is added automatically) */
RR.DESIGN_CHIPS = {
  imprimibles: [{ id: 'venta', label: 'Punto de venta' }, { id: 'eventos', label: 'Eventos' }, { id: 'empaque', label: 'Empaque' }],
  identidad: [{ id: 'logotipo', label: 'Logotipo' }, { id: 'colores', label: 'Colores' }, { id: 'tipografia', label: 'Tipografía' }, { id: 'papeleria', label: 'Papelería' }],
};

/* The library. tab + cat place it in a tab and chip. size / format show on the detail screen.
   CHANGED (v2.2): approvedAgo (was updatedDays) = how long ago it was approved, counted back from the moment the prototype
   opens, so every date style always shows: '30m' (minutes), '2h' (hours), '1d' (ayer), '6d' (hace 6 días), '30d' / '400d'
   (a date, with the year only if it isn't this year). See RR.dateStamp in js/ui.js. */
RR.DESIGNS = [
  { id: 'd1', name: 'Vinil de hielera', tab: 'imprimibles', cat: 'venta', size: '90 × 60 cm', format: 'PDF', img: D_IMG[0], approvedAgo: '30m' },
  { id: 'd2', name: 'X-Banner 60 × 160 cm', tab: 'imprimibles', cat: 'venta', size: '60 × 160 cm', format: 'PDF', img: D_IMG[1], approvedAgo: '2h' },
  { id: 'd3', name: 'Lona 1 × 2 m', tab: 'imprimibles', cat: 'eventos', size: '100 × 200 cm', format: 'PDF', img: D_IMG[2], approvedAgo: '1d' },
  { id: 'd4', name: 'Póster de mostrador', tab: 'imprimibles', cat: 'venta', size: '60 × 90 cm', format: 'PDF', img: D_IMG[1], approvedAgo: '6d' },
  { id: 'd5', name: 'Mantel para stand', tab: 'imprimibles', cat: 'eventos', size: '180 × 75 cm', format: 'PDF', img: D_IMG[0], approvedAgo: '12d' },
  { id: 'd6', name: 'Gafete de evento', tab: 'imprimibles', cat: 'eventos', size: '9 × 13 cm', format: 'PDF', img: D_IMG[2], approvedAgo: '20d' },
  { id: 'd7', name: 'Etiqueta de botella', tab: 'imprimibles', cat: 'empaque', size: '20 × 8 cm', format: 'AI', img: D_IMG[0], approvedAgo: '24d' },
  { id: 'd8', name: 'Caja para llevar', tab: 'imprimibles', cat: 'empaque', size: '30 × 30 × 10 cm', format: 'PDF', img: D_IMG[1], approvedAgo: '30d' },
  { id: 'd9', name: 'Bolsa de papel', tab: 'imprimibles', cat: 'empaque', size: '26 × 33 cm', format: 'PDF', img: D_IMG[2], approvedAgo: '41d' },
  { id: 'i1', name: 'Logotipo principal', tab: 'identidad', cat: 'logotipo', size: 'Vectorial', format: 'SVG', img: D_IMG[2], approvedAgo: '400d' },
  { id: 'i2', name: 'Logotipo horizontal', tab: 'identidad', cat: 'logotipo', size: 'Vectorial', format: 'SVG', img: D_IMG[1], approvedAgo: '400d' },
  { id: 'i3', name: 'Isotipo', tab: 'identidad', cat: 'logotipo', size: 'Vectorial', format: 'SVG', img: D_IMG[0], approvedAgo: '400d' },
  { id: 'i4', name: 'Paleta de colores', tab: 'identidad', cat: 'colores', size: '6 colores', format: 'PDF', img: D_IMG[1], approvedAgo: '90d' },
  { id: 'i5', name: 'Tipografía de marca', tab: 'identidad', cat: 'tipografia', size: '2 familias', format: 'ZIP', img: D_IMG[2], approvedAgo: '90d' },
  { id: 'i6', name: 'Tarjeta de presentación', tab: 'identidad', cat: 'papeleria', size: '9 × 5 cm', format: 'PDF', img: D_IMG[0], approvedAgo: '45d' },
  { id: 'i7', name: 'Hoja membretada', tab: 'identidad', cat: 'papeleria', size: 'Carta', format: 'DOCX', img: D_IMG[2], approvedAgo: '45d' },
  { id: 'i8', name: 'Sobre', tab: 'identidad', cat: 'papeleria', size: '22 × 11 cm', format: 'PDF', img: D_IMG[1], approvedAgo: '45d' },
];

/* Designs waiting for the client ("Por aprobar"). Once approved, a design also shows in its library tab (tab + cat).
   seed (optional) = starting state, same idea as RR.SEED for reels: { seen, approved, discarded, comments: [...] } */
RR.DESIGN_REVIEW = [
  { id: 'r1', name: 'Póster promoción diciembre', tab: 'imprimibles', cat: 'venta', size: '60 × 90 cm', format: 'PDF', img: D_IMG[1] },
  /* CHANGED (v3.60): all 3 designs are back (v3.58 tested with only r1). */
  { id: 'r2', name: 'Tarjeta de presentación 2027', tab: 'identidad', cat: 'papeleria', size: '9 × 5 cm', format: 'PDF', img: D_IMG[0] },
  { id: 'r3', name: 'Lona evento navideño', tab: 'imprimibles', cat: 'eventos', size: '200 × 100 cm', format: 'PDF', img: D_IMG[2] },
];

/* Wording of the review flow (same pattern as RR.REDO for reels) */
RR.DESIGN_WORDS = {
  approved: 'Diseño aprobado',
  approvedToast: (name) => `${name} aprobado`,
  redoTitle: '¿Rehacer este diseño por completo?',
  redoBody: 'El equipo lo volverá a hacer. Puedes deshacerlo desde aquí.',
  redoConfirm: 'Rehacer diseño',
  hint: 'Escribe qué quieres cambiar',
  allDone: 'Revisaste todos los diseños',
  allDoneBody: 'El equipo ya tiene tus respuestas. Te avisaremos cuando haya diseños nuevos.',
  /* NEW (v3.138): pins (points marked on the design) */
  pinHint: 'Haz clic en el diseño para marcar un punto',
  pinLabel: (n) => `Punto ${n}`,
  pinRemove: 'Quitar punto',
  pinPlaceholder: 'Escribe qué quieres cambiar en este punto',
};
/* NEW (v3.139): pins on a reel (desktop "Pedir cambios"); the chip and the card number reuse RR.DESIGN_WORDS.pinLabel / pinRemove */
RR.REEL_PIN_WORDS = {
  hint: 'Haz clic en el video para marcar un punto',
  placeholder: 'Escribe qué quieres cambiar en este punto del video',
  timeLocked: 'El punto ya marca este momento del video',
};

/* NEW: LONG-NAME TEST MODE. Add #largos to the end of the address (e.g. .../index.html#largos) to replace every
   name the client chooses (tracks, voices, characters, descriptions and the client's own name) with very long ones,
   to see how the screens cope. Remove #largos to go back to normal. Your real names above are not changed. */
RR.LONG_NAMES = /largos/.test(window.location.hash);
if (RR.LONG_NAMES) {
  RR.USER_NAME = 'Marco Antonio Hernández de la Garza';
  const MUSIC_L = [
    ['Guitarra acústica tranquila para mañanas de domingo (versión extendida 2)', 'Acústica, relajada, ideal para recetas y contenido de estilo de vida'],
    ['Ritmo urbano con bajo profundo y aplausos para promociones de fin de semana', 'Hip hop suave con toques de R&B y ritmo constante para mostrar productos'],
    ['Cumbia', 'Alegre'],
    ['PianoInspiradorEmotivoVersionFinalDefinitiva_2026_master', 'Emotiva, lenta, con cuerdas que entran a la mitad y un final abierto'],
    ['Pop brillante y energético con sintetizadores ochenteros y coros', 'Energética'],
  ];
  RR.MUSIC.forEach((m, i) => { m.name = MUSIC_L[i][0]; m.meta = MUSIC_L[i][1]; });
  const VOICE_L = [
    ['María Fernanda de los Ángeles Villaseñor', 'Cálida, cercana y con acento norteño, perfecta para promociones'],
    ['Andrés', 'Firme y profesional'],
    ['Valeria Guadalupe Castañeda Montemayor', 'Juvenil, enérgica y muy expresiva, para lanzamientos y ofertas especiales'],
    ['Ramiro Alejandro', 'Grave y pausada'],
    ['Locutora institucional oficial de la marca', 'Neutra y clara'],
  ];
  RR.VOICES.forEach((v, i) => { v.name = VOICE_L[i][0]; v.meta = VOICE_L[i][1]; });
  const CHAR_L = ['Sofía la repostera de Monterrey', 'Toño', 'Mariana Elizabeth', 'Don Diego el panadero del barrio', 'Valentina Guadalupe', 'Mateo',
    'Camila (versión navideña)', 'Santiago Emiliano', 'Lupita', 'EmilianoElChefDeLaCasaOficial', 'Ximena', 'Rodrigo el repartidor en bicicleta'];
  RR.CHARACTERS.forEach((c, i) => { c.name = CHAR_L[i]; });
  // Extra sample comment (no written text) so the "Cambiar ... por ..." sentence shows long names too
  RR.SEED['w48-1'].comments.push({ id: 'c9', text: '', time: 6, tags: [{ kind: 'swap', cat: 'musica', assetId: 'm2' }, { kind: 'swap', cat: 'voz', assetId: 'v3' }], minutesAgo: 1 });
}
window.addEventListener('hashchange', () => {
  if (/largos/.test(window.location.hash) !== RR.LONG_NAMES) window.location.reload();
});
