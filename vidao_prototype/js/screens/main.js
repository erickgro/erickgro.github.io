/* =====================================================================
   SCREEN 1 — MAIN VIDEO PLAYER VIEW
   Header, week navigation, day thumbnails, video player and the
   bottom action bar (states A to E from the brief).
   ===================================================================== */
(function () {
  const { useState, useRef, useEffect, useLayoutEffect, useMemo } = React;
  const { html, cx, Icon, Button, IconButton } = RR;

  /* ---------- Header: menu + title + Semana/Mes toggle ---------- */
  function Header({ view, onView, onMenu, dot }) {
    return html`<header class="flex items-center justify-between px-3 pt-2 pb-1">
      <div class="flex items-center">
        <button type="button" onClick=${onMenu} aria-label="Abrir menú" class="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2">
          <${Icon} name="bars" class="text-[18px]" />
          ${/* the dot only shows when another section (Diseño) has something waiting */''}
          ${dot && html`<span class="absolute right-2 top-2.5 h-2 w-2 rounded-full rr-notify ring-2 ring-background"></span>`}
        </button>
        <h1 class="ml-1 text-[22px] font-semibold tracking-tight">Reels</h1>
      </div>
      <${ViewToggle} view=${view} onView=${onView} />
    </header>`;
  }

  /* After a mouse / finger press the keyboard is "not navigating": the reel player's Space then plays whatever button, link or tab holds the focus (the list item or
     week arrow just pressed). Tab, Enter or an arrow key hands the focus back to the keyboard. Module-level because a new reel mounts a new player right after the press. */
  let pointerMode = false;
  window.addEventListener('pointerdown', () => { pointerMode = true; }, true);
  window.addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key === 'Enter' || e.key.startsWith('Arrow')) pointerMode = false; }, true);

  /* Direction of the last change of an ordered value (week index, month number): 'rr-nav-next' / 'rr-nav-prev', '' before any change.
     Week and month navigation slide their title, list and calendar a few px sideways (css/theme.css), the way the arrow points. */
  function useNavDir(v) {
    const r = useRef({ v, dir: '' });
    if (r.current.v !== v) r.current = { v, dir: v > r.current.v ? 'rr-nav-next' : 'rr-nav-prev' };
    return r.current.dir;
  }
  function MonthTitle({ month }) {
    const dir = useNavDir(month);
    return html`<span class="min-w-[92px] whitespace-nowrap text-center text-[15px] font-semibold"><span key=${month} class=${cx('rr-nav-title inline-block', dir)}>${cap(RR.MONTH_LONG[month % 12])}${Math.floor(month / 12) < new Date().getFullYear() ? ' ' + Math.floor(month / 12) : ''}</span></span>`;
  }

  /* the Semana / Mes switch, shared by the phone header and the desktop top row */
  /* The desktop layouts build a new switch for Semana and for Mes, so the pill remembers where it was: it mounts on the previous option and slides to the current one. */
  let lastToggleView = null;
  function ViewToggle({ view, onView }) {
    const [shown, setShown] = useState(lastToggleView || view);
    useEffect(() => {
      lastToggleView = view;
      if (shown === view) return undefined;
      let r2 = 0;
      const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setShown(view)); });
      return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
    }, [view]);
    return html`<div role="tablist" data-view=${shown} class="rr-toggle rounded-xl p-1">
      ${[['semana', 'Semana'], ['mes', 'Mes']].map(([id, label]) => html`
        <button key=${id} type="button" role="tab" aria-selected=${view === id} onClick=${() => onView(id)}
          class=${cx('h-9 rounded-lg px-3.5 text-[14px] font-medium transition-colors', view === id ? 'rr-toggle-on text-foreground' : 'text-muted')}>${label}</button>`)}
    </div>`;
  }

  /* "Hoy" button of the desktop top row (Semana and Mes) */
  function HoyButton({ onClick }) {
    return html`<button type="button" onClick=${onClick} data-tip="Ir a hoy" aria-label="Hoy" class="rr-hoy inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-[13px] font-medium hover:bg-surface-2">Hoy</button>`;
  }

  /* ---------- Status badge + week navigation ---------- */
  function WeekRow({ state, dispatch, onSummary, onJump, desk = false, side = false, onView, renewOpen = false, setRenewOpen }) {
    const week = RR.WEEKS[state.weekIdx];
    const stats = RR.weekStats(state, state.weekIdx);
    const submitted = state.weeks[week.id].submitted;
    const lastWeek = state.weekIdx === RR.WEEKS.length - 1;
    const go = (dir) => {
      // "next" on the last week opens the renewal page; "previous" on that page goes back to the last week
      if (renewOpen) { if (dir < 0) setRenewOpen(false); return; }
      if (dir > 0 && lastWeek) { setRenewOpen(true); return; }
      const weekIdx = state.weekIdx + dir;
      const w = RR.WEEKS[weekIdx];
      let day = w.videos.findIndex((v, d) => v != null && RR.isPending(RR.getVideo(state, weekIdx, d).status));
      if (day < 0) day = Math.max(0, w.videos.findIndex((v) => v != null));
      dispatch({ type: 'SET_WEEK', weekIdx, day });
    };
    /* the status pill: same text and look on both layouts (statusBadge). "N por aprobar": desktop jumps to the next reel waiting (any week);
       with "Todo revisado" (week not sent) it opens the summary.
       The phone's pill always opens the summary (its only way in: that is when the team is told). */
    const videos = week.videos.map((n, d) => (n == null ? null : RR.getVideo(state, state.weekIdx, d))).filter(Boolean);
    const status = statusBadge(videos, { allSent: submitted, inProduction: !videos.length && !submitted, none: 'Sin reels esta semana' });
    const pillCls = 'inline-flex h-8 items-center whitespace-nowrap rounded-full bg-surface-2 px-3 text-[13px] font-medium';
    let pill;
    if (renewOpen) pill = html`<span class="rr-status-spacer"></span>`;
    else if (desk && videos.length && !submitted && !status.count) pill = html`<button type="button" onClick=${onSummary} aria-label=${`${status.text}. Abrir resumen de la semana`}
        class=${cx(pillCls, 'rr-side-pill rr-pill-link')}>${pillContent(status)}</button>`;
    else if (desk) pill = monthPill(status, onJump, pillCls, true);
    else if (!stats.total) pill = html`<span class=${cx(pillCls, 'rr-phone-pill is-plain')}>${pillContent(status)}</span>`;
    else pill = html`<button type="button" onClick=${onSummary} aria-label=${`${status.text}. Abrir resumen de la semana`}
        class=${cx(pillCls, 'rr-phone-pill')}>${pillContent(status, true)}</button>`;
    const around = RR.pendingAround(state, state.weekIdx);
    const navDir = useNavDir(state.weekIdx + (renewOpen ? 1 : 0));
    const nav = html`<div class="flex items-center">
        <${IconButton} icon="chevron-left" label="Semana anterior" dot=${around.before} disabled=${state.weekIdx === 0 && !renewOpen} tipOff="Es la primera semana" onClick=${() => go(-1)} class="disabled:opacity-30" />
        <span class="min-w-[92px] text-center text-[15px] font-semibold"><span key=${renewOpen ? 'renew' : week.label} class=${cx('rr-nav-title inline-block', navDir)}>${renewOpen ? RR.RENEW.pageLabel : week.label}</span></span>
        <${IconButton} icon="chevron-right" label="Semana siguiente" dot=${renewOpen ? false : around.after} disabled=${renewOpen} tipOff="Es el final del plan" onClick=${() => go(1)} class="disabled:opacity-30" />
      </div>`;
    // desktop = one row: toggle left, week arrows centre, status pill right
    // "Hoy" (desktop) jumps to today's week and day (or the nearest one when today is outside the plan)
    const today = html`<${HoyButton} onClick=${() => { if (setRenewOpen) setRenewOpen(false); const p = RR.todayPos(); dispatch({ type: 'SET_WEEK', weekIdx: p.weekIdx, day: p.day }); }} />`;
    // desktop "Semana": the controls stack in the left column above the day list (toggle + Hoy, arrows, status pill)
    if (desk && side) return html`<div class="rr-side-head"><div class="flex items-center justify-between gap-2"><${ViewToggle} view="semana" onView=${onView} /></div>${nav}${pill}</div>`;   // no "Hoy" in desktop Semana (the week of today is already reviewed; the pill jumps to what is waiting)
    if (desk) return html`<div class="rr-desk-bar"><div class="flex items-center gap-2"><${ViewToggle} view="semana" onView=${onView} /></div>${nav}${pill}</div>`;
    return html`<div class="flex items-center justify-between px-4 py-1.5">${pill}${nav}</div>`;
  }

  /* ---------- Day thumbnails with status icons ----------
     Solid icons drawn as small SVGs (24x24 grid, shown at 16px). Each icon is a list of shapes:
       t = shape type, a = its geometry, m = "fill" (solid) | "stroke" (thick line) | "cut" (a detail drawn in the background colour),
       c = colour, w = line width, halo:false = no border around this shape (inner details only).
     Every shape except the inner details also gets a 2px border in the page-background colour, drawn outside it,
     so the icon stays readable over any picture. To change a colour, edit WHITE / GREEN / GRAY just below.
     To change the border thickness, edit HALO (in 24-grid units: 3 = 2px at 16px, drawn on both sides of the edge, so 6). */
  const BG = 'rgb(var(--background))';
  const WHITE = '#ffffff';
  const GREEN = 'rgb(var(--success))';   // approved
  const GRAY = 'rgb(var(--muted))';      // "rehacer por completo" (redo arrow)
  const HALO = 6;
  const GLYPHS = {
    approved: [
      { t: 'circle', a: { cx: 12, cy: 12, r: 10 }, m: 'fill', c: GREEN },
      // the check is drawn in the border colour (BG), so it looks cut out of the green circle
      { t: 'path', a: { d: 'm7.5 12.5 3 3 6-6.5' }, m: 'cut', c: BG, w: 2.6, halo: false },
    ],
    /* A gray circle with a circular arrow cut out of it (not used: the thumbnails show the gray trash can, see below) */
    redo: [
      { t: 'circle', a: { cx: 12, cy: 12, r: 10 }, m: 'fill', c: GRAY },
      { t: 'path', a: { d: 'M16.8 12a4.8 4.8 0 1 1-1.4-3.4l1.4 1.4' }, m: 'cut', c: BG, w: 2.4, halo: false },
      { t: 'path', a: { d: 'M16.8 6.9v3.1h-3.1' }, m: 'cut', c: BG, w: 2.4, halo: false },
    ],
    changes: [
      { t: 'path', a: { d: 'M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }, m: 'fill', c: WHITE },
    ],
    discarded: [
      { t: 'path', a: { d: 'M5 6h14v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z' }, m: 'fill', c: GRAY },
      { t: 'path', a: { d: 'M3 6h18' }, m: 'stroke', c: GRAY, w: 2.4 },
      { t: 'path', a: { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }, m: 'stroke', c: GRAY, w: 2.4 },
      { t: 'path', a: { d: 'M10 11v6M14 11v6' }, m: 'cut', c: BG, w: 2, halo: false },
    ],
    locked: [
      { t: 'path', a: { d: 'M7 11V7a5 5 0 0 1 10 0v4' }, m: 'stroke', c: WHITE, w: 2.6 },
      { t: 'rect', a: { x: 3, y: 11, width: 18, height: 11, rx: 2 }, m: 'fill', c: WHITE },
      { t: 'path', a: { d: 'M12 15.5v3' }, m: 'cut', c: BG, w: 2.2, halo: false },
    ],
    /* "por revisar" (only used in the summary sheet; thumbnails show no icon for it): a neutral clock */
    pending: [
      { t: 'circle', a: { cx: 12, cy: 12, r: 9 }, m: 'stroke', c: GRAY, w: 2.2 },
      { t: 'path', a: { d: 'M12 7.5V12l3 2' }, m: 'stroke', c: GRAY, w: 2.2 },
    ],
  };

  /* the same status icons, without the border, for use outside the thumbnails (the summary sheet).
     "cut" = colour of the details cut out of the icon (the check, the trash lines); pass the colour behind the icon. */
  /* mono={true} draws every icon in white only (no green / gray), used by the summary sheet */
  RR.StatusIcon = function StatusIcon({ glyph, cut = BG, size = 16, mono = false, color = null }) {
    const round = { strokeLinecap: 'round', strokeLinejoin: 'round' };
    const shapes = GLYPHS[glyph].map((s, i) => {
      const c = mono ? WHITE : (color || s.c);   // color = one colour for the whole icon (muted rows in the desktop lists)
      return React.createElement(s.t, {
        key: i, ...s.a, ...round,
        fill: s.m === 'fill' ? c : 'none', stroke: s.m === 'fill' ? 'none' : (s.m === 'cut' ? cut : c), strokeWidth: s.w });
    });
    return html`<svg viewBox="0 0 24 24" width=${size} height=${size} aria-hidden="true">${shapes}</svg>`;
  };
  const STATUS_ICON = {
    approved: { glyph: 'approved' },
    changes: { glyph: 'changes' },
    discarded: { glyph: 'discarded' },   // the gray trash can ('redo' shapes above are not used)
    locked: { glyph: 'locked' },
  };
  const GLYPH_LABEL = { approved: 'Aprobado', changes: 'Cambios solicitados', discarded: 'Descartado', locked: 'Enviado al equipo', pending: 'Por aprobar' };
  function StatusGlyph({ glyph }) {
    const shapes = GLYPHS[glyph];
    const round = { strokeLinecap: 'round', strokeLinejoin: 'round' };
    // Pass 1: the background-colour border (outside every shape). Pass 2: the icon itself, on top.
    const border = shapes.filter((s) => s.halo !== false).map((s, i) => React.createElement(s.t, {
      key: 'b' + i, ...s.a, ...round, stroke: BG, strokeWidth: s.m === 'fill' ? HALO : s.w + HALO, fill: s.m === 'fill' ? BG : 'none' }));
    // only the red dot is loud: approved = dimmed green, every other resolved state = muted gray (details cut out in the background colour keep their colour)
    const tone = (sh) => (sh.m === 'cut' ? sh.c : glyph === 'approved' ? 'rgb(var(--success) / .6)' : 'rgb(var(--muted))');
    const icon = shapes.map((s, i) => React.createElement(s.t, {
      key: 'i' + i, ...s.a, ...round,
      fill: s.m === 'fill' ? tone(s) : 'none', stroke: s.m === 'fill' ? 'none' : tone(s), strokeWidth: s.w }));
    // Inside the thumbnail, top-right corner (4px from the top and right edges)
    // tooltip + accessible label (GLYPH_LABEL); size class rr-glyph (bigger on desktop, css/theme.css)
    const label = GLYPH_LABEL[glyph];
    return html`<span class="rr-glyph absolute right-1 top-1 h-4 w-4" title=${label} role="img" aria-label=${label}>
      <svg viewBox="0 0 24 24" class="h-full w-full overflow-visible" aria-hidden="true">${border}${icon}</svg>
    </span>`;
  }
  RR.StatusGlyph = StatusGlyph;   // also used on the "Por aprobar" thumbnails in Diseño (js/screens/design.js)
  RR.STATUS_ICON = STATUS_ICON;
  /* icon of a status in the desktop lists. Only "Por aprobar" (red dot) is loud: approved is a dimmed green, every other resolved state is the muted gray. */
  RR.rowIcon = function rowIcon(glyph) {
    return html`<${RR.StatusIcon} glyph=${glyph} size=${14} color=${glyph === 'approved' ? null : 'rgb(var(--muted))'} />`;
  };

  /* Thumbnail locked to a 3:4 box. Shows a placeholder when there's no video
     or the image hasn't loaded, so it never looks like a broken gap. */
  function Thumb({ src, dim, emptyIcon = 'calendar-xmark' }) {
    const [failed, setFailed] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const showImg = src && !failed;
    return html`<div class="absolute inset-0 overflow-hidden rounded-lg">
      ${(!showImg || !loaded) && html`<div title=${!src ? (emptyIcon === 'clapperboard' ? 'En producción: este reel todavía se está creando' : 'Sin reel programado este día') : undefined} class=${cx('absolute inset-0 flex items-center justify-center rounded-lg border bg-surface/60 text-muted/60', src ? 'border-border' : 'border-dashed border-border')}>
        <${Icon} name=${src ? 'film' : emptyIcon} variant=${src ? 'solid' : emptyIcon === 'clapperboard' ? 'solid' : 'regular'} class="rr-empty-ic text-[13px]" /></div>`}
      ${showImg && html`<img src=${RR.src(src)} alt="" draggable="false" onLoad=${() => setLoaded(true)} onError=${() => setFailed(true)}
        class=${cx('absolute inset-0 h-full w-full object-cover', !loaded && 'opacity-0', dim && 'opacity-35 grayscale')} />`}
    </div>`;
  }

  function DayStrip({ state, dispatch, desk = false, list = false, onRenew }) {
    const week = RR.WEEKS[state.weekIdx];
    const weekEmpty = week.videos.every((v) => v == null);   // reels still in production: same icon as the empty screen
    const navDir = useNavDir(state.weekIdx);
    // list = desktop Semana: one row per day (thumbnail + date + status text) in the left column instead of a 7-column strip
    return html`<div key=${state.weekIdx} class=${cx(list ? 'rr-day-list' : desk ? 'rr-day-strip grid grid-cols-7 gap-1.5' : 'grid grid-cols-7 gap-1.5 px-3 pb-2 pt-1', navDir)}>
      ${week.videos.map((num, day) => {
        const v = RR.getVideo(state, state.weekIdx, day);
        const selected = state.day === day;
        // Days after the plan's end are ONE block (1 to 6 columns wide), not one slot per day, not selectable, with a tooltip.
        const dt = RR.weekDate(state.weekIdx, day);
        if (dt > PLAN_END) {
          if (day > 0 && RR.weekDate(state.weekIdx, day - 1) > PLAN_END) return null;
          // The end of the plan is a BOUNDARY, not an object: a hairline after the last plan day, nothing else in the blank columns, and (3+ columns)
          // a quiet text link "Renovar plan ›" that opens the Renovación page. With 1 or 2 columns only the hairline: the next arrow + the page cover renewal.
          // The green button lives only on the Renovación page (a dashed box with a green button here was redundant).
          const n = 7 - day;
          if (list) return html`<div key=${day} class="rr-plan-over rr-plan-over-list" title=${RR.RENEW.outside}>
            <button type="button" onClick=${onRenew} class="rr-plan-over-link">${RR.RENEW.link}<${Icon} name="chevron-right" class="text-[10px]" /></button></div>`;
          return html`<div key=${day} class="rr-plan-over" style=${{ gridColumn: `span ${n}` }} title=${RR.RENEW.outside}>
            ${n >= 3 && html`<button type="button" onClick=${onRenew} class="rr-plan-over-link">${RR.RENEW.link}<${Icon} name="chevron-right" class="text-[10px]" /></button>`}
          </div>`;
        }
        // reels of a week already sent show no status icon (the week says "Revisión enviada"); a discarded one stays dimmed
        const icon = v.locked ? null : STATUS_ICON[v.status];
        if (list) {
          const label = num == null ? (weekEmpty ? 'En producción' : 'Sin reel') : RR.reelStatus(v).label;
          return html`<button key=${day} type="button" onClick=${() => dispatch({ type: 'SET_DAY', day })}
            aria-label=${`${RR.DAY_LONG[day]} ${week.dates[day]}`} aria-current=${selected} class=${cx('rr-day-row', selected && 'is-on')}>
            <div class=${cx('rr-day-thumb relative rounded-lg', selected && 'rr-sel-ring')}>
              <${Thumb} src=${num != null ? v.media.poster : null} dim=${v.status === 'discarded'} emptyIcon=${weekEmpty ? 'clapperboard' : 'calendar-xmark'} />
            </div>
            <span class="min-w-0 text-left">
              <span class="rr-row-line">
                <span class=${cx('rr-date block text-[14px] leading-tight whitespace-nowrap', selected ? 'font-semibold text-foreground is-on' : 'text-foreground')} title=${RR.isToday(RR.weekDate(state.weekIdx, day)) ? 'Hoy' : undefined}>${cap(RR.DAY_LONG[day])} ${week.dates[day]}${RR.isToday(RR.weekDate(state.weekIdx, day)) ? ' · Hoy' : ''}</span>
              </span>
              ${/* the icon sits left of the status text, and EVERY row has one (sent weeks use the lock; no reel / in production use their calendar / clapperboard), so the status texts always line up */''}
              <span class=${cx('rr-row-status mt-1 text-[12px] leading-tight', RR.needsDecision(v) ? 'text-foreground' : 'text-muted')}>
                <span class="rr-row-ic" aria-hidden="true">${RR.needsDecision(v) ? html`<span class="rr-row-dot rr-notify"></span>`
                  : num == null ? html`<${Icon} name=${weekEmpty ? 'clapperboard' : 'calendar-xmark'} variant=${weekEmpty ? 'solid' : 'regular'} class="text-[11px]" />`
                  : RR.rowIcon((STATUS_ICON[v.status] || { glyph: 'locked' }).glyph)}</span>
                <span class="min-w-0">${label}</span>
              </span>
            </span>
          </button>`;
        }
        return html`<button key=${day} type="button" onClick=${() => dispatch({ type: 'SET_DAY', day })}
          aria-label=${`${RR.DAY_LONG[day]} ${week.dates[day]}`} aria-current=${selected}
          class="relative flex min-w-0 flex-col items-center gap-1.5">
          <div class=${cx('relative w-full aspect-[3/4] rounded-lg', selected && 'rr-sel-ring')}>
            <${Thumb} src=${num != null ? v.media.poster : null} dim=${v.status === 'discarded'} emptyIcon=${weekEmpty ? 'clapperboard' : 'calendar-xmark'} />
            ${icon && html`<${StatusGlyph} ...${icon} />`}
            ${/* "new" dot: centred on the thumbnail's rounded top-right corner (its centre sits on the curve, 2.5px in from each edge) */''}
            ${/* the border around the dot is 3px, in the background colour */''}
            ${RR.needsDecision(v) && html`<${RR.PendingDot} />`}
          </div>
          <span class=${cx('rr-date text-[12px] leading-none whitespace-nowrap', selected ? 'font-semibold text-foreground is-on' : 'text-muted', RR.isToday(RR.weekDate(state.weekIdx, day)) && 'rr-today')} title=${RR.isToday(RR.weekDate(state.weekIdx, day)) ? 'Hoy' : undefined}>
            ${RR.DAY_SHORT[day]} ${week.dates[day]}</span>
        </button>`;
      })}
    </div>`;
  }

  /* ---------- "Mes" calendar ----------
     A month grid (Monday first) with the same thumbnails, status icons and "new" dot as the week strip, so the
     client sees the whole month at a glance. Tapping a day opens that day in "Semana" (the toggle follows), with the
     reel ready to play; the phone's Back key then returns to the month. Days of the next/previous month that share a
     week with this one are shown faded and still work, because reviews are sent per week. The selected week is
     highlighted so the client never loses track of where "Semana" will open. Dates come from "start" in RR.WEEKS. */
  RR.weekDate = (weekIdx, day) => {
    const [y, m, d] = RR.WEEKS[weekIdx].start.split('-').map(Number);
    return new Date(y, m - 1, d + day);
  };
  const dayKey = (dt) => `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
  const monthNum = (dt) => dt.getFullYear() * 12 + dt.getMonth();   // one number per month, easy to compare
  const PLAN = (() => {   // every planned day: "y-m-d" -> { weekIdx, day }
    const map = {};
    RR.WEEKS.forEach((w, weekIdx) => { for (let day = 0; day < 7; day++) map[dayKey(RR.weekDate(weekIdx, day))] = { weekIdx, day }; });
    return map;
  })();
  // The calendar stops in the month the plan ends
  const PLAN_END = (() => { const [py, pm, pd] = RR.PLAN.end.split('-').map(Number); return new Date(py, pm - 1, pd); })();
  const LAST_WEEK_END = RR.weekDate(RR.WEEKS.length - 1, 6);
  const FIRST_MONTH = monthNum(RR.weekDate(0, 0));
  const LAST_MONTH = monthNum(PLAN_END);
  /* What a calendar day is. week = a day of RR.WEEKS (tappable) · soon = in the plan, reels not made yet ·
     over = after the plan ends · none = before the first week. over and none show nothing at all */
  // 'over' is checked first, so days of the last week that fall after the plan's end are empty too (the grid stops on the last plan day)
  const dayKind = (dt) => (dt > PLAN_END ? 'over' : PLAN[dayKey(dt)] ? 'week' : dt > LAST_WEEK_END ? 'soon' : 'none');
  /* today, from the device clock. RR.todayPos -> { weekIdx, day, inPlan } of today, or of the nearest planned day when
     today is before the first week / after the last one (so "Hoy" always lands somewhere). RR.isToday marks the highlighted date. */
  RR.isToday = (dt) => dayKey(dt) === dayKey(new Date());
  RR.todayPos = () => {
    const now = new Date(); const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const exact = PLAN[dayKey(t)];
    if (exact) return { ...exact, inPlan: true };
    const first = RR.weekDate(0, 0);
    return t < first ? { weekIdx: 0, day: 0, inPlan: false } : { weekIdx: RR.WEEKS.length - 1, day: 6, inPlan: false };
  };
  RR.monthOf = (weekIdx, day) => monthNum(RR.weekDate(weekIdx, day));
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  /* date + status of a reel, shown above the title of the desktop review panel (both views) and in the month preview.
     RR.reelDateLabel -> "Mié 25 nov"; RR.reelStatus -> the chip text ("Por aprobar", "Aprobado", "Con cambios", "Se rehará", "Enviado"). */
  RR.reelDateLabel = (weekIdx, day) => {
    const dt = RR.weekDate(weekIdx, day);
    return `${RR.DAY_SHORT[day]} ${dt.getDate()} ${RR.MONTH_LONG[dt.getMonth()].slice(0, 3)}`;
  };
  RR.reelStatus = (v) => {
    /* desktop drops the "· enviado" suffix (a sent week is already announced by the "Revisión enviada" label); sent reels with changes read "Con cambios". The phone keeps it. */
    const wide = window.matchMedia('(min-width: 900px)').matches;
    if (v.status === 'discarded') return { label: v.locked && !wide ? 'Se rehará · enviado' : 'Se rehará' };
    if (v.status === 'approved') return { label: v.locked && !wide ? 'Aprobado · enviado' : 'Aprobado', tone: 'ok' };
    if (v.locked && !wide) return { label: 'Enviado al equipo' };
    if (v.status === 'changes') return { label: 'Con cambios' };
    return { label: 'Por aprobar' };
  };
  RR.ReelMeta = function ReelMeta({ video, class: klass = '' }) {
    if (!video || !video.key) return null;
    const st = RR.reelStatus(video);
    return html`<div class=${cx('flex flex-wrap items-center gap-2', klass)}>
      <span class="text-[14px] font-medium">${RR.reelDateLabel(video.weekIdx, video.day)}</span>
      <span class=${cx('rr-status', st.tone === 'ok' && 'is-ok')}>${st.label}</span>
    </div>`;
  };

  /* the month arrows + name (phone row and desktop top row) */
  function monthNav(month, onMonth, state) {
    const around = RR.pendingAroundMonth(state, month);
    return html`<div class="flex shrink-0 items-center">
      <${IconButton} icon="chevron-left" label="Mes anterior" dot=${around.before} disabled=${month <= FIRST_MONTH} tipOff="Es el primer mes" onClick=${() => onMonth(month - 1)} class="disabled:opacity-30" />
      <${MonthTitle} month=${month} />
      <${IconButton} icon="chevron-right" label="Mes siguiente" dot=${around.after} disabled=${month >= LAST_MONTH} tipOff="Es el último mes" onClick=${() => onMonth(month + 1)} class="disabled:opacity-30" />
    </div>`;
  }

  /* the month's status badge, shared by the phone's month row and the desktop top row */
  /* ONE place decides the status text of a week or a month (DECISIONS.md §1). `videos` = the reels in that scope (RR.getVideo);
     `count` = those waiting for a decision (RR.needsDecision), 0 when there is nothing to jump to. */
  function statusBadge(videos, { allSent, inProduction, none }) {
    const count = videos.filter(RR.needsDecision).length;
    if (videos.length && allSent) return { text: 'Revisión enviada', icon: 'lock', count: 0 };
    if (videos.length) return count ? { text: `${count} por aprobar`, count } : { text: 'Todo revisado', icon: 'check', count: 0 };
    if (inProduction) return { text: 'En producción', icon: 'clapperboard', count: 0 };
    return { text: none, count: 0 };
  }
  /* icon + text; with `emphasise`, the number of "N por aprobar" stands out */
  function pillContent(badge, emphasise = false) {
    const m = emphasise && /^(\d+)\s(.*)$/.exec(badge.text);
    if (m) return html`<span class="rr-pill-num">${m[1]}</span><span class="rr-pill-rest">${m[2]}</span>`;
    return html`${badge.icon && html`<${Icon} name=${badge.icon} class="mr-1.5 text-[11px]" />`}${badge.text}`;
  }

  function monthBadge(state, month) {
    const y = Math.floor(month / 12); const m = month % 12;
    const offset = (new Date(y, m, 1).getDay() + 6) % 7;
    const rows = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7);
    const cells = Array.from({ length: rows * 7 }, (_, i) => new Date(y, m, 1 - offset + i));
    const inMonthCells = cells.filter((dt) => dt.getMonth() === m);
    const videos = [];
    inMonthCells.forEach((dt) => {
      const p = PLAN[dayKey(dt)];
      if (p && RR.WEEKS[p.weekIdx].videos[p.day] != null) videos.push(RR.getVideo(state, p.weekIdx, p.day));
    });
    // months with reels still being made say so; months past the plan say there's no plan
    const inProduction = inMonthCells.some((dt) => dayKind(dt) === 'soon' || (PLAN[dayKey(dt)] && RR.WEEKS[PLAN[dayKey(dt)].weekIdx].videos.every((n) => n == null)));
    return statusBadge(videos, { allSent: videos.every((v) => v.locked), inProduction, none: 'Sin reels este mes' });
  }

  /* the status pill of a month (and of the desktop week). With reels waiting ("4 por aprobar") it is a button that jumps to the next one, even in another month.
     desktop side pill (side = true): fits its content; plain text when it does nothing; as a button it is a hairline-bordered
     pill with the number emphasised ("6" bright, "por aprobar" muted), no red dot (red stays for the reels themselves) and no chevron.
     The phone (.rr-phone-pill) looks the same, at its own height. */
  function monthPill(badge, onJump, cls, side = false) {
    const look = side ? 'rr-side-pill' : 'rr-phone-pill';
    if (!badge.count) return html`<span class=${cx(cls, look, 'is-plain')}>${pillContent(badge)}</span>`;
    return html`<button type="button" onClick=${onJump} title="Ir al siguiente reel por aprobar" aria-label=${`${badge.text}. Ir al siguiente`}
      class=${cx(cls, look, 'rr-pill-link')}>${pillContent(badge, true)}</button>`;
  }

  /* desktop "Mes": the left column lists the month's reels waiting for a decision (same ones the "N por aprobar" pill counts and the red dots mark).
     Picking one highlights it in the calendar and opens it in the side panel (same as clicking its tile). */
  function MonthWaitingList({ state, month, onPick }) {
    const y = Math.floor(month / 12); const m = month % 12;
    const items = [];
    for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
      const dt = new Date(y, m, d);
      const p = PLAN[dayKey(dt)];
      if (!p || RR.WEEKS[p.weekIdx].videos[p.day] == null) continue;
      const v = RR.getVideo(state, p.weekIdx, p.day);
      if (RR.needsDecision(v)) items.push({ p, dt, v });
    }
    if (!items.length) return html`<p class="px-1 pt-2 text-[13px] text-muted">Nada por aprobar este mes.</p>`;
    return html`<div class="rr-day-list">
      ${items.map(({ p, dt, v }) => {
        const selected = p.weekIdx === state.weekIdx && p.day === state.day;
        return html`<button key=${dayKey(dt)} type="button" onClick=${() => onPick(p.weekIdx, p.day)}
          aria-label=${`${RR.DAY_LONG[p.day]} ${dt.getDate()}, por aprobar`} aria-current=${selected} class=${cx('rr-day-row', selected && 'is-on')}>
          <div class="rr-day-thumb relative rounded-lg"><${Thumb} src=${v.media.poster} dim=${false} /></div>
          <span class="min-w-0 text-left">
            <span class="rr-row-line"><span class=${cx('rr-date block text-[14px] leading-tight whitespace-nowrap', selected ? 'font-semibold text-foreground is-on' : 'text-foreground')}>${cap(RR.DAY_LONG[p.day])} ${dt.getDate()}</span></span>
            <span class="rr-row-status mt-1 text-[12px] leading-tight text-foreground"><span class="rr-row-ic" aria-hidden="true"><span class="rr-row-dot rr-notify"></span></span><span class="min-w-0">Por aprobar</span></span>
          </span>
        </button>`;
      })}
    </div>`;
  }

  function MonthView({ state, month, onMonth, onPick, onSoon, onJump, desk = false }) {
    const y = Math.floor(month / 12); const m = month % 12;
    const first = new Date(y, m, 1);
    const offset = (first.getDay() + 6) % 7;                         // Monday = 0
    const rows = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7);
    const cells = Array.from({ length: rows * 7 }, (_, i) => new Date(y, m, 1 - offset + i));
    const badge = monthBadge(state, month);   // shared with the desktop top row
    const navDir = useNavDir(month);
    const showRenew = month === monthNum(PLAN_END);   // only the month the plan ends (the last one the arrows reach)

    const cell = (dt) => {
      const kind = dayKind(dt);
      const inMonth = dt.getMonth() === m;
      const label = `${RR.DAY_LONG[(dt.getDay() + 6) % 7]} ${dt.getDate()} de ${RR.MONTH_LONG[dt.getMonth()]}`;
      const num = (cls) => html`<span class=${cx('rr-date text-[12px] leading-none', cls, RR.isToday(dt) && 'rr-today')} title=${RR.isToday(dt) ? 'Hoy' : undefined}>${dt.getDate()}</span>`;
      // a day outside the plan (before it started or after it ends) is an empty cell, not even its number,
      // so the calendar shows exactly what the plan covers. Weeks with no day in the plan are left out (see rows below).
      if (kind === 'over' || kind === 'none') return html`<div key=${dayKey(dt)} aria-hidden="true"></div>`;
      if (kind === 'soon') {
        // a day of the plan whose reel isn't made yet: the clapperboard (as in a week whose reels aren't
        // ready), and a short message when tapped
        return html`<button key=${dayKey(dt)} type="button" onClick=${onSoon} aria-label=${`${label}, en producción`} title="En producción: este reel todavía se está creando"
          class=${cx('rr-mcell flex min-w-0 flex-col items-center gap-1', !inMonth && 'rr-out-month')}>
          ${num('text-muted')}
          <div class="relative w-full aspect-[3/4] flex items-center justify-center rounded-lg border border-dashed border-border bg-surface/60 text-muted/60">
            <${Icon} name="clapperboard" class="rr-empty-ic text-[13px]" />
          </div>
        </button>`;
      }
      const p = PLAN[dayKey(dt)];
      const week = RR.WEEKS[p.weekIdx];
      const vnum = week.videos[p.day];
      const v = RR.getVideo(state, p.weekIdx, p.day);
      const selected = p.weekIdx === state.weekIdx && p.day === state.day;
      const icon = v.locked ? null : STATUS_ICON[v.status];   // same rule as the week strip
      const weekEmpty = week.videos.every((n) => n == null);
      return html`<button key=${dayKey(dt)} type="button" onClick=${() => onPick(p.weekIdx, p.day)}
        aria-label=${label} aria-current=${selected} class=${cx('rr-mcell flex min-w-0 flex-col items-center gap-1', !inMonth && 'rr-out-month')}>
        ${num(selected ? 'font-semibold text-foreground' : 'text-muted')}
        <div class=${cx('rr-mthumb relative w-full aspect-[3/4] rounded-lg', selected && 'rr-sel-ring')}>
          <${Thumb} src=${vnum != null ? v.media.poster : null} dim=${v.status === 'discarded'} emptyIcon=${weekEmpty ? 'clapperboard' : 'calendar-xmark'} />
          ${icon && html`<${StatusGlyph} ...${icon} />`}
          ${/* faded days of the next / previous month show no dot, so the month count equals the dots in the month */''}
          ${inMonth && RR.needsDecision(v) && html`<${RR.PendingDot} />`}
        </div>
      </button>`;
    };

    const endDate = `${PLAN_END.getDate()} de ${RR.MONTH_LONG[PLAN_END.getMonth()]}`;
    return html`<div class="flex min-h-0 flex-1 flex-col">
      ${/* on desktop this row lives in the shared top row (MonthBar), so it doesn't move between Semana and Mes */''}
      ${!desk && html`<div class="flex items-center justify-between gap-2 px-4 py-1.5">
        ${monthPill(badge, onJump, 'inline-flex h-8 min-w-0 items-center truncate whitespace-nowrap rounded-full bg-surface-2 px-3 text-[13px] font-medium')}
        ${monthNav(month, onMonth, state)}
      </div>`}
      ${/* the weekday letters stay put (outside the scrolling weeks), like the renewal card */''}
      <div class="rr-mes-days grid shrink-0 grid-cols-7 gap-1.5 px-3 pb-1 pt-1" aria-hidden="true">
        ${/* desktop has room for "Lun, Mar, Mié…" (RR.DAY_SHORT); the phone keeps the single letters */''}
        ${(desk ? RR.DAY_SHORT : ['L', 'M', 'X', 'J', 'V', 'S', 'D']).map((d) => html`<span key=${d} class="text-center text-[11px] font-medium text-muted">${d}</span>`)}
      </div>
      <div class="rr-month-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pb-3">
        <div key=${month} class=${cx('flex flex-col gap-1', navDir || 'fade-in')}>
          ${Array.from({ length: rows }, (_, r) => {
            const row = cells.slice(r * 7, r * 7 + 7);
            if (row.every((dt) => { const k = dayKind(dt); return k === 'over' || k === 'none'; })) return null;   // week outside the plan
            const p = PLAN[dayKey(row[0])];
            const current = p && p.weekIdx === state.weekIdx;   // the week "Semana" opens on
            return html`<div key=${r} class=${cx('grid grid-cols-7 gap-1.5 rounded-xl px-1.5 pb-2 pt-2', current && 'bg-surface')}>${row.map(cell)}</div>`;
          })}
        </div>
      </div>
      ${/* Plan ending, in the month the plan ends: pinned to the bottom of the screen, outside the
           scrolling grid, so it's always visible; the weeks scroll above it. */''}
      ${showRenew && html`<div class="shrink-0 px-3 pb-3 pt-1">
          <div class="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-lg shadow-black/50">
            <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-muted"><${Icon} name="calendar" variant="regular" class="text-[16px]" /></span>
            <div class="min-w-0 flex-1">
              <p class="text-[15px] font-semibold leading-snug">${RR.RENEW.title(endDate)}</p>
              <p class="mt-0.5 text-[13px] leading-snug text-muted">${RR.RENEW.body}</p>
            </div>
            <${RR.Button} variant="primary" size="sm" class="shrink-0">${RR.RENEW.button}<//>
          </div>
        </div>`}
    </div>`;
  }

  /* ---------- Video loading order ----------
     The reel on screen always gets the full connection first (it streams straight from the server).
     Once it can play without stopping, the other reels of the week are downloaded one at a time, in list order
     starting from the day after the one on screen. A finished reel is kept in memory, so opening it later is instant.
     If the browser can't do this (e.g. the file is opened by double-click), nothing breaks: reels just stream as usual. */
  RR.videoCache = (() => {
    const done = {};            // file path -> playable address, once fully downloaded
    let order = [];             // files still waiting, in priority order
    let held = true;            // true until the reel on screen is ready
    let running = false;
    let ctrl = null;            // lets us cancel a download that is no longer the priority
    let failSafe = null;
    const run = async () => {
      if (running) return;
      running = true;
      while (!held && order.length) {
        const file = order[0];
        const url = RR.src(file);
        try {
          if (url !== file) done[file] = url;   // already embedded in the page
          else if (!done[file]) {
            ctrl = new AbortController();
            const res = await fetch(url, { signal: ctrl.signal });
            if (!res.ok) throw new Error('bad response');
            done[file] = URL.createObjectURL(await res.blob());
          }
        } catch (e) { /* cancelled or failed: that reel will simply stream when opened */ }
        ctrl = null;
        order = order.filter((f) => f !== file);
      }
      running = false;
    };
    return {
      /* Address to give a <video>: the downloaded copy if there is one, otherwise the normal file */
      src: (file) => done[file] || RR.src(file),
      /* Call when the reel on screen changes. "rest" = the other files, in the order they should download. */
      prioritize(current, rest) {
        if (ctrl) ctrl.abort();                     // the new reel gets the whole connection
        order = rest.filter((f) => f !== current && !done[f]);
        held = !done[current];
        clearTimeout(failSafe);
        if (held) failSafe = setTimeout(() => this.release(), 8000);   // never wait forever (some browsers don't pre-buffer)
        else run();
      },
      /* Call when the reel on screen is ready to play: now the others may download */
      release() { clearTimeout(failSafe); held = false; run(); },
    };
  })();

  /* ---------- Video player ---------- */
  /* becomes true at the person's first tap or key press on the page.
     Before that, no reel starts by itself (no autoplay when someone lands on the site). */
  RR.userActed = false;
  const markActed = () => {
    RR.userActed = true;
    document.removeEventListener('pointerdown', markActed, true);
    document.removeEventListener('keydown', markActed, true);
  };
  document.addEventListener('pointerdown', markActed, true);
  document.addEventListener('keydown', markActed, true);

  /* the scrubber / play / time / mute / expand row, shared by the main player and the month preview panel */
  /* The marks above the scrubber (reels, desktop): a filled circle per pin and a hollow ring per comment that has a second but no pin
     ({ key, sel, kind: 'pin' | 'cm', n, t, state }; sel = the selection key, see RR.usePinFocus). A click jumps there, paused, and selects
     the pin (or the comment) and its card; clicking the selected one lets go without moving the video. They sit in their own strip above
     the track so they never catch a scrubber drag. Each button's hit area reaches up to 22 px to each side but stops halfway to its
     neighbour, so two close marks never overlap and the nearest one wins; marks closer than 10 px (the circle's size) share one button
     that steps through them on each click (that button never lets go: Esc, the card's label or the pin do). The mouse over a mark lights up the thing its NEXT click
     would select (its card's label and, when the pin is on the video, the pin), so a group shows one element at a time. "Mostrar puntos" off crosses
     out only the marks that are all pins; comment marks never change. Marks are ordered by second, then pins by number, then comments. */
  function ScrubMarks({ marks, dur, focusN, hoverN = null, onMark, onDeselect, onHover = null, onTip = null, off = false }) {
    const rowRef = useRef(null);
    const [w, setW] = useState(0);
    useLayoutEffect(() => {
      const el = rowRef.current;
      if (!el) return undefined;
      setW(el.clientWidth);
      const ro = new ResizeObserver(() => setW(el.clientWidth));
      ro.observe(el);
      return () => ro.disconnect();
    }, []);
    if (!marks || !marks.length || !dur) return html`<div ref=${rowRef} class="rr-marks"></div>`;
    const X = (t) => 6.5 + Math.max(0, w - 13) * (t / dur);   // the range input's thumb travels 6.5 px in from each edge
    const groups = [];
    [...marks].sort((a, b) => a.t - b.t).forEach((m) => { const g = groups[groups.length - 1]; if (g && X(m.t) - X(g[0].t) < 10) g.push(m); else groups.push([m]); });
    return html`<div ref=${rowRef} class="rr-marks">${w > 0 && groups.map((g, i) => {
      const x = X(g[0].t);
      const left = Math.min(22, i > 0 ? (x - X(groups[i - 1][0].t)) / 2 : 22), right = Math.min(22, i < groups.length - 1 ? (X(groups[i + 1][0].t) - x) / 2 : 22);
      const sec = RR.formatTime(Math.floor(g[0].t));
      const allPins = g.every((m) => m.kind === 'pin');
      const name = (m) => (m.kind === 'pin' ? RR.DESIGN_WORDS.pinLabel(m.n) : 'Comentario');
      const label = g.length === 1 ? `${name(g[0])}, segundo ${sec}` : allPins ? `Puntos ${g.map((m) => m.n).join(', ')}, segundo ${sec}` : `${g.map(name).join(', ')}, segundo ${sec}`;
      const at = g.findIndex((m) => m.sel === focusN);
      const isNew = g.some((m) => m.state === 'new');
      const hov = g.some((m) => m.sel === hoverN);
      return html`<button key=${g.map((m) => m.key).join('+')} type="button" data-space-plays data-mark-n=${g[0].n} data-mark-kind=${g[0].kind} data-pin-state=${isNew ? 'new' : 'sent'} aria-label=${label} title=${label}
        aria-pressed=${isNew ? null : at >= 0}
        class=${cx('rr-mark', at >= 0 && 'is-on', hov && 'is-hover', isNew && 'is-new', g.every((m) => m.kind === 'cm') ? 'is-cm' : 'is-pin', off && g.some((m) => m.kind === 'pin') && !isNew && 'is-off')} style=${{ left: (x - left) + 'px', width: (left + right) + 'px', '--cx': left + 'px' }}
        onPointerEnter=${(e) => { if (e.pointerType !== 'mouse' || isNew) return; if (onHover) onHover(g[(at + 1) % g.length].sel); if (onTip) onTip(g, e.currentTarget); }}
        onPointerLeave=${(e) => { if (e.pointerType !== 'mouse') return; if (onHover) onHover(null); if (onTip) onTip(null); }}
        onClick=${(e) => {
          if (g.length === 1 && at === 0 && !isNew) onDeselect(); else onMark(g[(at + 1) % g.length], e.detail === 0);
          // the hover follows the click: it keeps showing what the NEXT click would select
          if (onHover && e.pointerType === 'mouse' && e.detail > 0 && !isNew) onHover(g[((g.length === 1 && at === 0 ? -1 : (at + 1) % g.length) + 1) % g.length].sel);
        }}><span></span></button>`;
    })}</div>`;
  }

  /* Frame preview over the scrubber (desktop, mouse only), like YouTube. The pictures are made beforehand (tools/miniaturas.mjs:
     one grid per reel, assets/miniaturas/) because the reels have a keyframe only every 5-8 s: seeking a second <video> would stutter.
     They are fetched the first time the mouse enters that reel's bar; until then, or without the file, only the time shows. */
  const thumbs = {};
  const loadThumbs = (file) => {
    if (!thumbs[file]) {
      const base = file.replace('assets/video/', 'assets/miniaturas/').replace(/\.mp4$/, '');
      thumbs[file] = fetch(RR.src(base + '.json')).then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
        .then((d) => new Promise((done, fail) => { const img = new Image(); img.onload = () => done({ ...d, url: img.src }); img.onerror = fail; img.src = RR.src(base + '.webp'); }))
        .catch(() => null).then((d) => { thumbs[file].value = d; return d; });
    }
    return thumbs[file];
  };
  /* Wraps the scrubber only: over a mark, the mark's own label shows instead. It is moved by writing on its elements (once per frame),
     never with state, so the player and its pins do not re-render while the mouse moves. `caption(t)` = an optional title for that moment. */
  function ScrubPreview({ file, dur, caption = null, children }) {
    const areaRef = useRef(null), cardRef = useRef(null), imgRef = useRef(null), atRef = useRef(null), titleRef = useRef(null), timeRef = useRef(null);
    const live = useRef({});
    live.current.dur = dur; live.current.caption = caption; live.current.file = file;
    const api = useMemo(() => {
      let x = 0, raf = 0, over = false, down = false, on = false;
      const draw = () => {
        raf = 0;
        const area = areaRef.current, card = cardRef.current, { dur: d, caption: cap, file: f } = live.current;
        if (!on || !area || !card || !d) return;
        const r = area.getBoundingClientRect();
        // the same count as the marks (X in ScrubMarks): the thumb travels 6.5 px in from each edge, so a click lands on what is shown
        const t = Math.max(0, Math.min(1, (x - r.left - 6.5) / Math.max(1, r.width - 13))) * d;
        const s = thumbs[f] && thumbs[f].value, img = imgRef.current;
        card.classList.add('is-on');
        if (s) {
          const w = s.h > s.w ? 96 : 128, h = Math.round((w * s.h) / s.w), i = Math.min(s.count - 1, Math.round(t / s.interval));
          img.style.cssText = `display:block;width:${w}px;height:${h}px;background-image:url("${s.url}");background-size:${s.cols * w}px ${s.rows * h}px;background-position:${-(i % s.cols) * w}px ${-Math.floor(i / s.cols) * h}px`;
        }
        // with a scene, one line "time  title" (like YouTube) takes the place of the time on its own
        const title = (cap && cap(t)) || '';
        titleRef.current.textContent = title;
        atRef.current.textContent = timeRef.current.textContent = RR.formatTime(t);
        card.classList.toggle('has-line', !!title);
        card.style.transform = `translateX(${Math.round(Math.max(0, Math.min(r.width - card.offsetWidth, x - r.left - card.offsetWidth / 2)))}px)`;
      };
      const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
      const hide = () => { on = false; if (cardRef.current) cardRef.current.classList.remove('is-on'); };
      const show = (e) => {
        x = e.clientX; on = true;
        const p = loadThumbs(live.current.file);
        if (p.value === undefined) p.then(() => { if (on) ask(); });
        ask();
      };
      // while the bar is being dragged the mouse may leave it: follow it on the window until the button is released
      const drag = (e) => { x = e.clientX; ask(); };
      const up = () => { down = false; stop(); if (!over) hide(); };
      const stop = () => { window.removeEventListener('pointermove', drag); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
      return {
        onPointerEnter: (e) => { if (e.pointerType !== 'mouse') return; over = true; show(e); },
        onPointerMove: (e) => { if (e.pointerType === 'mouse' && !down) show(e); },
        onPointerLeave: (e) => { if (e.pointerType !== 'mouse') return; over = false; if (!down) hide(); },
        onPointerDown: (e) => {
          if (e.pointerType !== 'mouse' || e.button !== 0) return;
          down = true; show(e);
          window.addEventListener('pointermove', drag); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
        },
        dispose: () => { stop(); cancelAnimationFrame(raf); },
      };
    }, []);
    useEffect(() => api.dispose, []);
    const { dispose, ...handlers } = api;
    return html`<div ref=${areaRef} ...${handlers}>${children}</div>
      <div ref=${cardRef} class="rr-preview" aria-hidden="true">
        <div ref=${imgRef} class="rr-preview-img"></div>
        <span class="rr-preview-text"><span ref=${atRef} class="rr-preview-at"></span><span ref=${titleRef} class="rr-preview-title"></span></span>
        <span ref=${timeRef} class="rr-preview-time"></span>
      </div>`;
  }

  /* The scrubber split into scenes: a drawing UNDER the native range (which keeps keyboard, screen reader and dragging).
     Gaps sit where the marks and the preview put that second (X: the thumb travels 6.5 px in from each edge). The wrapper is
     there with or without scenes, so the range is not rebuilt when the script arrives. The scene under the mouse gets a class
     written on the element, never state. */
  function SceneTrack({ scenes, dur, t, children }) {
    const areaRef = useRef(null);
    const [w, setW] = useState(0);
    useLayoutEffect(() => {
      const el = areaRef.current;
      setW(el.clientWidth);
      const ro = new ResizeObserver(() => setW(el.clientWidth));
      ro.observe(el);
      return () => ro.disconnect();
    }, []);
    const X = (s) => 6.5 + Math.max(0, w - 13) * Math.min(1, s / dur);
    const light = (i) => [...areaRef.current.querySelectorAll('.rr-scene')].forEach((el, k) => el.classList.toggle('is-over', k === i));
    const move = (e) => {
      if (!scenes || e.pointerType !== 'mouse') return;
      const r = areaRef.current.getBoundingClientRect();
      const at = Math.max(0, Math.min(1, (e.clientX - r.left - 6.5) / Math.max(1, r.width - 13))) * dur;
      light(RR.sceneAt(scenes, at).n - 1);
    };
    return html`<div ref=${areaRef} class="rr-scenes" onPointerMove=${move} onPointerLeave=${() => light(-1)}>
      ${scenes && w > 0 && html`<div class="rr-scene-track" aria-hidden="true">${scenes.map((s, i) => {
        const left = i === 0 ? 0 : X(s.start) + 1.25;
        const width = Math.max(3, (i === scenes.length - 1 ? w : X(scenes[i + 1].start) - 1.25) - left);
        return html`<span key=${s.n} class="rr-scene" style=${{ left: left + 'px', width: width + 'px' }}>
          <span style=${{ width: (t > 0 ? Math.max(0, Math.min(width, X(t) - left)) : 0) + 'px' }}></span></span>`;
      })}</div>`}
      ${children}
    </div>`;
  }

  function PlayerControls({ scenes = null, preview = null, desk, t, dur, pct, playing, muted, onToggle, onSeek, onMute, onFullscreen, marks = null, focusN = null, hoverN = null, onMark = null, onDeselect = null, onMarkHover = null, onMarkTip = null, marksOff = false, pinsHidden = false, pinsOn = true, onTogglePins = null, isFs = false }) {
    // desktop: square buttons of the "sm" button size (DECISIONS §5); the phone keeps the round 44px icon buttons, whose glyphs line up with the video's edges
    const btnSize = desk ? 'rr-ctrl-btn' : undefined;
    const hasMarks = !!marks;   // the strip is always there on a reel's player, so the first mark never changes the height
    return html`<div class=${desk ? cx('rr-controls', hasMarks && 'has-marks') : 'px-5 pb-2 pt-3'}>
        <div class="relative">
          ${hasMarks && html`<${ScrubMarks} marks=${marks} dur=${dur} focusN=${focusN} hoverN=${hoverN} onMark=${onMark} onDeselect=${onDeselect} onHover=${onMarkHover} onTip=${onMarkTip} off=${marksOff} />`}
          ${(() => {
            const at = scenes && RR.sceneAt(scenes, t);
            const range = html`<${SceneTrack} scenes=${scenes} dur=${dur} t=${t}><input type="range" class=${cx('scrubber', scenes && 'has-scenes')} data-space-plays min="0" max=${dur || 0} step="0.05" value=${t} style=${{ '--pct': pct + '%' }}
            aria-label="Posición del reel" aria-valuetext=${at ? `${RR.formatTime(t)}, ${at.title}` : null} onChange=${(e) => onSeek(parseFloat(e.target.value))} /><//>`;
            const caption = scenes ? (s) => RR.sceneAt(scenes, s).title : null;
            return preview ? html`<${ScrubPreview} key=${preview} file=${preview} dur=${dur} caption=${caption}>${range}<//>` : range;
          })()}
        </div>
        <div class=${cx('flex items-center justify-between', desk && 'rr-ctrl-row')}>
          <div class=${cx('flex items-center', desk ? 'gap-3' : 'gap-1')}>
            <${IconButton} icon=${playing ? 'pause' : 'play'} label=${playing ? 'Pausar' : 'Reproducir'} keys=${desk ? 'Espacio' : null} onClick=${onToggle} size=${btnSize} class=${desk ? cx('rr-play', !playing && 'is-play') : '-ml-3'} />
            <span class="font-mono text-[13px]">${RR.formatTime(t)}<span class="text-muted"> / ${RR.formatTime(dur)}</span></span>
          </div>
          <div class="flex items-center">
            ${onTogglePins && html`<${IconButton} icon=${pinsOn && !pinsHidden ? RR.REEL_PIN_WORDS.pinsOnIcon : RR.REEL_PIN_WORDS.pinsOffIcon} label=${pinsOn && !pinsHidden ? RR.REEL_PIN_WORDS.hidePoints : RR.REEL_PIN_WORDS.showPoints} keys=${desk ? 'P' : null}
              onClick=${onTogglePins} aria-pressed=${pinsOn && !pinsHidden} size=${btnSize} class=${cx('rr-pins-toggle', pinsOn && !pinsHidden && 'is-on')} />`}
            <${IconButton} icon=${muted ? 'volume-xmark' : 'volume-high'} label=${muted ? 'Activar sonido' : 'Silenciar'} keys=${desk ? 'M' : null} onClick=${onMute} size=${btnSize} />
            <${IconButton} icon=${isFs ? 'compress' : 'expand'} label=${isFs ? 'Salir de pantalla completa' : 'Pantalla completa'} keys=${desk ? 'F' : null} onClick=${onFullscreen} size=${btnSize} class=${desk ? '' : '-mr-3'} />
          </div>
        </div>
      </div>`;
  }

  /* Keyboard on the desktop reel players, week and month preview (DECISIONS §8 "Player keys"): single keys without Cmd / Ctrl / Alt, not while a sheet holds the player
     (RR.playerHold), not while typing (text fields, editable things, an open dialog / the point's box).
     Space and K play / pause, M mute, F fullscreen, P "Mostrar puntos". A button, link or tab (a reel in the list, the player's buttons...) that was last pressed with the mouse or a finger
     (not reached with Tab) lets Space through: it plays (like YouTube) and lets go of the focus; one reached with Tab keeps Space (and Enter) for pressing it. */
  function usePlayerKeys(keyApi, on) {
    useEffect(() => {
      if (!on) return undefined;
      const typing = (el) => !!(el && el.closest && (el.isContentEditable || el.closest('textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"], input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"])')));
      const PRESSABLE = 'button:not([role="checkbox"]):not([role="radio"]):not([role="switch"]), a[href], summary, [role="tab"], [role="menuitem"], [role="option"], [role="link"], [role="button"]';
      const mouseFocused = (el) => pointerMode && !!(el && el.closest && el.closest(PRESSABLE));
      const h = (e) => {
        if (e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || RR.playerHold) return;
        const isSpace = e.key === ' ' || e.code === 'Space';
        const key = isSpace ? ' ' : String(e.key || '').toLowerCase();
        const act = { ' ': 'toggle', k: 'toggle', m: 'mute', f: 'fullscreen', p: 'pins' }[key];
        if (!act) return;
        const el = e.target;
        if (typing(el)) return;
        if (isSpace && el && el.closest && !el.closest('[data-space-plays]') && !mouseFocused(el) && el.closest('input, textarea, select, button, a[href], summary, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="menuitem"], [role="option"], [role="slider"], [role="link"]')) return;
        const fn = act === 'toggle' ? keyApi.current.toggle : act === 'mute' ? keyApi.current.mute : act === 'fullscreen' ? keyApi.current.fullscreen : keyApi.current.pins;
        if (!fn) return;
        e.preventDefault();
        fn();
        // a pressed key makes the browser draw the focus ring on what was clicked (scrubber, card labels, the player's buttons): let go of the focus so it does not stay "selected"
        if (el && el.blur && (mouseFocused(el) || (el.closest && el.closest('input.scrubber, .rr-pin-badge')))) el.blur();
      };
      // elements that Space plays through (marks, scrubber, card labels, mouse-focused player buttons): their keyup must not press them too
      const up = (e) => { if ((e.key === ' ' || e.code === 'Space') && e.target && e.target.closest && (e.target.closest('[data-space-plays]') || mouseFocused(e.target))) e.preventDefault(); };
      window.addEventListener('keydown', h);
      window.addEventListener('keyup', up);
      return () => { window.removeEventListener('keydown', h); window.removeEventListener('keyup', up); };
    }, [on]);
  }

  /* pinMode (desktop only, null otherwise) = pins on this reel, from RR.MainScreen:
     { accepts, pins: [{ key, n, x, y, t, state }], hasNew, focusN, onPlace({ x, y, t, w, h }),
       onPinClick(n), onActivity() (the reel played or was scrubbed), box (the open box next to the point, or null),
       movable(pin), onMove(pin, { x, y }, final), onOpen(pin) (the pin's drag / arrow keys and Enter on the box's pin, see RR.PinLayer) }.
     accepts = the panel takes changes. Then a click on the picture always means "comment here" (pause + point on that frame); it never plays / pauses
     (Space and the Play button do). Fullscreen is the whole column (picture, pins, the point's box and our controls: `colRef`). */
  function Player({ video, videoRef, autoPlay, actions = null, slideClass = '', pinMode = null, holdAt = null }) {
    const ref = useRef(null);
    const boxRef = useRef(null);   // the reel's frame (the picture): what a click is measured on
    const colRef = useRef(null);   // the picture's column (picture + pins + point's box + controls): the element that goes fullscreen on desktop
    const wrapRef = useRef(null);   // positioned wrapper of the picture: the pin layer and the point's box live in it
    /* Samsung Internet only: show the reel through a canvas copy (RR.ReelCanvas in js/ui.js;
       read the note there before removing). Falls back to the plain <video> if the canvas gets no picture. */
    const [useCanvas, setUseCanvas] = useState(() => RR.CANVAS_VIDEO && !RR.canvasFailed);
    const [playing, setPlaying] = useState(false);
    const [t, setT] = useState(0);
    const [dur, setDur] = useState(0);
    const [buffering, setBuffering] = useState(true);   // true while the video is loading or stalled -> spinner
    const [src] = useState(() => RR.videoCache.src(video.media.file));   // chosen once, so it never reloads mid-play
    const prefs = RR.playerPrefs;
    const [muted, setMuted] = useState(prefs.muted);   // starts the way the viewer last left it
    const [showPins, setShowPins] = useState(prefs.showPins !== false);   // "Mostrar puntos": one choice for every reel while the app is open
    const setRef = (el) => { ref.current = el; if (videoRef) videoRef.current = el; RR.lockVideo(el); if (el) el.muted = prefs.muted || RR.previewMuted; };   // this runs on every render, so it must also respect a music preview (RR.previewMuted)
    // Watching does not clear the red dot (it clears only when the user decides)

    // After sliding to a new reel, start playing it ~500ms later
    // Never on arrival. A reel only starts by itself once the person has tapped something
    // on the page (RR.userActed, set below). Until then, the first reel waits for a tap on the video.
    /* holdAt = the moment of this reel's point not sent yet (phone and desktop): arriving at the reel shows that frame, paused,
       so the point is on screen. Only read on arrival (the Player is keyed by reel). */
    const startAt = useRef(holdAt).current;
    useEffect(() => {
      const v = ref.current;
      if (startAt == null || !v) return undefined;
      const go = () => { v.pause(); v.currentTime = startAt; };
      if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
      return () => v.removeEventListener('loadedmetadata', go);
    }, []);
    /* A paused <video> that was never seeked keeps showing its `poster`, not its first frame, and the first seek (a click that places a pin) swaps
       the picture. Seeking to 0.001 on arrival makes the browser paint the real first frame (the same as the phone's ChangesScreen). */
    const firstFrame = (v) => { if (v && v.currentTime === 0 && v.paused) v.currentTime = startAt != null ? startAt : 0.001; };
    useEffect(() => { const v = ref.current; if (v && v.readyState >= 1) firstFrame(v); }, []);
    useEffect(() => {
      if (startAt != null || !autoPlay || prefs.paused || !RR.userActed) return;   // a manual pause is remembered
      const tm = setTimeout(() => {
        const v = ref.current; if (!v || RR.playerHold) return;   // never start under the summary sheet
        v.play().catch(() => { v.muted = true; setMuted(true); v.play().catch(() => {}); });
      }, 500);
      return () => clearTimeout(tm);
    }, []);

    // Manual play / pause is remembered for the next reels (automatic pauses are not)
    const toggle = () => {
      const v = ref.current; if (!v) return;
      if (v.paused) { prefs.paused = false; v.play().catch(() => {}); } else { prefs.paused = true; v.pause(); }
    };
    const seek = (s) => { if (ref.current) { ref.current.currentTime = s; setT(s); } if (pinMode && pinMode.onActivity) pinMode.onActivity(); };
    const fullscreen = () => {
      const v = ref.current; if (!v) return;
      const cur = document.fullscreenElement || document.webkitFullscreenElement;
      if (cur && (cur === colRef.current || cur === boxRef.current)) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      // on desktop the whole column always goes fullscreen, also for reels that take no changes: a <video> in native fullscreen takes no elements
      // of ours (and shows no controls at all, see RR.lockVideo). Canvas mode needs it too: the <video> is hidden and the canvas must go along
      const el = desk ? colRef.current : boxRef.current;
      const rf = el && (el.requestFullscreen || el.webkitRequestFullscreen);
      if ((desk || useCanvas) && rf) { rf.call(el); return; }
      if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    };
    const pct = dur ? (t / dur) * 100 : 0;
    const desk = RR.useDesktop();

    const keyApi = useRef({});
    usePlayerKeys(keyApi, desk);

    /* pins (desktop). The element on screen is the <video>, or in Samsung canvas mode the <canvas> copy (the <video> is
       hidden). Either way the coordinates refer to the VIDEO file, so its videoWidth / videoHeight are passed as the natural size. */
    const aims = !!(desk && pinMode && pinMode.accepts);
    const shownMedia = () => { const box = boxRef.current; if (!box) return null; return useCanvas ? box.querySelector('canvas') : ref.current; };
    const videoSize = () => { const v = ref.current; return v && v.videoWidth ? { w: v.videoWidth, h: v.videoHeight } : null; };
    const mapNow = () => { const el = shownMedia(); const nat = videoSize(); return el && nat ? RR.mediaMap(el, nat) : null; };
    /* A click (or a tap on an iPad) on the picture: pause and mark the point on this frame, in one action (the empty bands do nothing). An open box
       moves with its point (same number, text and tags). The reel is then seeked to exactly
       the stored (rounded) t, so the frame on screen is the one the admin will see. A press that started elsewhere (the scrubber) is no click here. */
    const downOnPicture = useRef(false);
    const pick = (e) => {
      const starts = downOnPicture.current; downOnPicture.current = false;
      if (!starts) return;
      const map = mapNow();
      const at = map && map.toMedia(e.clientX, e.clientY);
      const v = ref.current;
      if (!at || !v) return;
      RR.primeKeyboard();   // iPad: still inside the tap, before any state change (iPhone/iPad workaround, see js/ui.js)
      if (!v.paused) v.pause();
      const tt = Math.round(v.currentTime * 1000) / 1000;
      const element = RR.demo ? RR.demo.pick(video.media.file, tt, at) : null;   // PORTFOLIO-DEMO hook: inert unless #demo (see AGENTS.md)
      pinMode.onPlace({ x: at.x, y: at.y, t: tt, w: map.natural.w, h: map.natural.h, element });
      RR.seekTo(v, tt);
    };
    // the pin cursor (css/theme.css, its tip is the hot spot) on the picture itself, the plain arrow on the empty bands
    const aimCursor = (e) => {
      const map = mapNow();
      e.currentTarget.style.cursor = map && map.toMedia(e.clientX, e.clientY) ? '' : 'default';
    };
    const [isFs, setIsFs] = useState(false);
    useEffect(() => {
      const h = () => { const cur = document.fullscreenElement || document.webkitFullscreenElement; setIsFs(!!cur && (cur === colRef.current || cur === boxRef.current)); };
      document.addEventListener('fullscreenchange', h); document.addEventListener('webkitfullscreenchange', h);
      return () => { document.removeEventListener('fullscreenchange', h); document.removeEventListener('webkitfullscreenchange', h); };
    }, []);
    /* A sent pin shows only within ±1 s of its moment (RR.PIN_WINDOW) (RR.pinNear). The time is read from the <video> itself on every render, and a
       per-frame check while playing re-renders only when a pin enters or leaves its window (timeupdate alone fires ~4 times a second). */
    const pinsRef = useRef([]);
    pinsRef.current = pinMode ? pinMode.pins : [];
    /* --near on each sent pin: 1 within 0.3 s of its second, down to 0 at the edge of the ±1 s window (css/theme.css), set straight on the
       elements so a playing reel does not re-render on every frame */
    const updateNear = () => {
      const v = ref.current, wrap = wrapRef.current;
      if (!v || !wrap) return;
      pinsRef.current.forEach((p) => {
        if (p.state === 'new' || p.t == null) return;
        const el = wrap.querySelector(`.rr-pin[data-pin-n="${p.n}"]`);
        if (el) el.style.setProperty('--near', String(Math.max(0, Math.min(1, (RR.PIN_WINDOW - Math.abs(v.currentTime - p.t)) / (RR.PIN_WINDOW - 0.3)))));
      });
    };
    useLayoutEffect(updateNear);
    const [, setNearSig] = useState('');
    useEffect(() => {
      const v = ref.current;
      if (!v || !desk) return undefined;
      let raf = 0;
      const sig = () => pinsRef.current.filter((p) => p.state !== 'new' && RR.pinNear(p, v.currentTime)).map((p) => p.key).join(',');
      const tick = () => { setNearSig(sig()); updateNear(); raf = !v.paused && !v.ended ? requestAnimationFrame(tick) : 0; };
      const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
      const evs = ['play', 'seeked', 'pause', 'loadedmetadata'];
      evs.forEach((ev) => v.addEventListener(ev, start));
      return () => { cancelAnimationFrame(raf); evs.forEach((ev) => v.removeEventListener(ev, start)); };
    }, [desk]);
    const nowT = ref.current ? ref.current.currentTime : t;
    /* the open box's point always shows; the sent ones only while the reel is paused, within ±1 s of their moment, and with the eye on.
       Play lets go of the selection (below). A change just sent or a mark clicked turns the eye back on (a pin that vanishes the
       moment it is added looks like nothing happened). */
    const layerPins = pinMode ? pinMode.pins.filter((p) => p.state === 'new' || (showPins && !playing && RR.pinNear(p, nowT))) : [];
    const sentCount = pinMode ? pinMode.pins.filter((p) => p.state === 'sent').length : 0;
    const prevSent = useRef(sentCount);
    useEffect(() => { if (sentCount > prevSent.current && !showPins) { prefs.showPins = true; setShowPins(true); } prevSent.current = sentCount; }, [sentCount]);
    /* the label over the hovered sent pin (mouse only): { n, out }; `out` plays the shrinking before it goes. It stays while that pin is pressed and dragged (the label follows it)
       and until the mouse leaves; a press on a pin closes an open globe. */
    const [tip, setTip] = useState(null);
    const [markTip, setMarkTip] = useState(null);   // the label over a hovered mark of the strip: { g: the sent marks there, el: its button, out }; never together with the pin's
    const hoverPin = (n) => { pinMode.setHoverN(n); if (n != null) setMarkTip(null); setTip((o) => (n != null ? { n, out: false } : o && { ...o, out: true })); };
    const hoverMark = (g, el) => {
      const sent = g ? g.filter((m) => m.state !== 'new') : [];
      if (sent.length) { setTip(null); setMarkTip({ g: sent, el, out: false }); pinMode.setHoverKeys(sent.length > 1 ? sent.map((m) => m.sel) : null); }
      else { setMarkTip((o) => o && { ...o, out: true }); pinMode.setHoverKeys(null); }
    };
    useEffect(() => { if (!tip || !tip.out) return undefined; const id = setTimeout(() => setTip(null), 110); return () => clearTimeout(id); }, [tip]);
    useEffect(() => { if (!markTip || !markTip.out) return undefined; const id = setTimeout(() => setMarkTip(null), 110); return () => clearTimeout(id); }, [markTip]);
    useEffect(() => {
      if (!pinMode) return undefined;
      const h = (e) => { if (e.target && e.target.closest && e.target.closest('.rr-pin-drop')) pinMode.closeGlobe(); };   // the hover label stays through a press and a drag
      document.addEventListener('pointerdown', h, true);
      return () => document.removeEventListener('pointerdown', h, true);
    }, [!!pinMode]);
    useEffect(() => { if (playing && pinMode) { setTip(null); setMarkTip(null); pinMode.closeGlobe(); pinMode.onDeselect(); pinMode.setHoverN(null); } }, [playing]);   // Play also lets go of the selected pin / mark
    const pinApi = pinMode ? { playing, movable: (p) => !!pinMode.movable && pinMode.movable(p), onMove: pinMode.onMove, onOpen: pinMode.onOpen, focusAfterDrag: true, onHover: hoverPin } : null;
    // a mark: the reel jumps to the pin's second, paused, and the pin and its card light up (the box's own mark just takes the cursor to the box)
    const goMark = (m, byKey) => {
      const v = ref.current;
      if (!v) return;
      v.pause(); v.currentTime = m.t; setT(m.t);
      if (m.state === 'new') { if (pinMode.onOpen) pinMode.onOpen(m); return; }
      if (pinMode.onActivity) pinMode.onActivity();
      if (m.kind === 'cm') { pinMode.onSelectKey(m.sel); return; }   // a comment without a pin: nothing on the video, its card is selected
      if (!showPins) { prefs.showPins = true; setShowPins(true); }
      pinMode.onPinClick(m.n);
      // the pin takes the focus once it is drawn, so the arrow keys move it (the keyboard path: Tab to a mark, Enter, arrows)
      const focusPin = (tries) => {
        const d = wrapRef.current && wrapRef.current.querySelector(`.rr-pin[data-pin-n="${m.n}"][data-pin-state="sent"] .rr-pin-drop`);
        if (d && d.offsetParent !== null && d.closest('.rr-pin').style.visibility !== 'hidden') d.focus({ preventScroll: true });
        else if (tries > 0) setTimeout(() => focusPin(tries - 1), 60);
      };
      focusPin(8);
    };
    // a click on a sent pin selects it and takes the reel to the pin's own second, paused (also when it shows faintly at the edge of its window);
    // clicking the selected one only lets go of it, the video stays
    const clickPin = (n) => {
      const p = pinMode.pins.find((q) => q.n === n && q.state === 'sent'), v = ref.current;
      if (p && v && p.t != null && pinMode.selN !== n) { v.pause(); v.currentTime = p.t; setT(p.t); }
      pinMode.onPinClick(n);
      if (pinMode.selN !== n && pinMode.openGlobe) pinMode.openGlobe(n);   // selecting it (not letting go) also opens its globe
    };
    // the eye button and P: playing pins are not drawn, so there it always means "show me the points": pause and turn them on
    const togglePins = () => {
      const v = ref.current;
      if (v && !v.paused) { prefs.paused = true; v.pause(); prefs.showPins = true; setShowPins(true); return; }
      prefs.showPins = !showPins; setShowPins(!showPins);
    };
    const muteNow = () => { const m = !muted; prefs.muted = m; setMuted(m); if (ref.current) ref.current.muted = m; };
    keyApi.current = { toggle, mute: muteNow, fullscreen, pins: pinMode && pinMode.pins.length ? togglePins : null };
    // a pin picked from its card (or from the video) turns "Mostrar puntos" back on, as a mark does; comment keys ('c:…') do not
    const jumpTick = pinMode ? pinMode.jump : null;
    useEffect(() => { if (jumpTick && typeof jumpTick.n === 'number' && !showPins) { prefs.showPins = true; setShowPins(true); } }, [jumpTick]);
    // a click on a card: once the pin is drawn at its moment it makes one wave (.is-pulse in css/theme.css; a class on the existing element, no remount)
    useEffect(() => {
      if (!jumpTick || !jumpTick.pulse || typeof jumpTick.n !== 'number') return undefined;
      let tries = 12, tm = 0, off = 0;
      const go = () => {
        const pe = wrapRef.current && wrapRef.current.querySelector(`.rr-pin[data-pin-n="${jumpTick.n}"][data-pin-state="sent"]`);
        if (pe && pe.style.visibility !== 'hidden') {
          pe.classList.remove('is-pulse'); void pe.offsetWidth; pe.classList.add('is-pulse');
          off = setTimeout(() => pe.classList.remove('is-pulse'), 700);
        } else if (tries-- > 0) tm = setTimeout(go, 60);
      };
      tm = setTimeout(go, 80);
      return () => { clearTimeout(tm); clearTimeout(off); };
    }, [jumpTick]);
    const tipBox = desk && pinMode && tip && layerPins.some((p) => p.n === tip.n && p.state === 'sent') && pinMode.globeN !== tip.n ? pinMode.sentBoxFor(tip.n, 'tip') : null;
    const markBox = desk && pinMode && markTip ? pinMode.markTipFor(markTip.g) : null;
    const globeBox = desk && pinMode && pinMode.globeN != null && layerPins.some((p) => p.n === pinMode.globeN && p.state === 'sent') ? pinMode.sentBoxFor(pinMode.globeN, 'sent') : null;

    const picture = html`
        ${/* the frame has a ref + "rr-reel-box" (fullscreen look in canvas mode); in canvas mode the
             <video> gets "rr-video-hidden" and RR.ReelCanvas shows the picture. See the note in js/ui.js. */''}
        ${/* desktop reels that take changes: a click marks a point (pick) and never plays / pauses; the pin cursor is .is-pinning (css/theme.css). Where the reel takes none, a click does nothing. */''}
        <div ref=${boxRef} class=${cx('rr-reel-box relative overflow-hidden rounded-xl bg-surface', desk ? 'w-full aspect-[9/16]' : 'h-full max-w-full aspect-[9/16]', aims && 'is-pinning')}
          onPointerDown=${aims ? () => { downOnPicture.current = true; } : undefined}
          onClick=${aims ? pick : desk && pinMode ? undefined : toggle} onMouseMove=${aims ? aimCursor : undefined}>
          <video ref=${setRef} src=${src} poster=${RR.src(video.media.poster)}
            playsInline=${true} preload="auto" class=${cx('h-full w-full object-contain', useCanvas && 'rr-video-hidden')}
            onLoadStart=${() => setBuffering(true)} onWaiting=${() => setBuffering(true)}
            onCanPlay=${() => setBuffering(false)} onPlaying=${() => setBuffering(false)} onError=${() => setBuffering(false)}
            onSuspend=${(e) => { if (e.target.readyState < 3) setBuffering(false); }}
            onCanPlayThrough=${() => RR.videoCache.release()}
            onPlay=${() => { setPlaying(true); if (pinMode && pinMode.onActivity) pinMode.onActivity(); }} onPause=${() => setPlaying(false)} onEnded=${() => setPlaying(false)}
            onTimeUpdate=${(e) => { setT(e.target.currentTime); }} onLoadedMetadata=${(e) => { setDur(e.target.duration); firstFrame(e.target); }}></video>
          ${useCanvas && html`<${RR.ReelCanvas} videoRef=${ref} poster=${RR.src(video.media.poster)} fit="contain" onFallback=${() => setUseCanvas(false)} />`}
          ${buffering && html`<span role="status" aria-label="Cargando reel" style=${{ animation: 'rr-fade 200ms ease-out 250ms both' }}
            class="pointer-events-none absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70">
            <span class="h-7 w-7 animate-spin rounded-full border-[3px] border-white/25 border-t-white"></span></span>`}
          ${/* Desktop has no big play icon over the paused picture (nothing should cover the frame; play / pause is a click, the
               controls' button or Space). The loading spinner stays. Phones keep the icon. */''}
          ${!playing && !buffering && !desk && html`<span class="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white">
            <${Icon} name="play" class="ml-1 text-xl" /></span>`}
        </div>`;

    const scenes = RR.useScenes(desk ? video.media : null, dur);
    const controls = html`<${PlayerControls} scenes=${scenes} preview=${desk ? video.media.file : null} desk=${desk} t=${t} dur=${dur} pct=${pct} playing=${playing} muted=${muted}
      onToggle=${toggle} onSeek=${seek} onFullscreen=${fullscreen}
      marks=${desk && pinMode ? pinMode.marks : null} focusN=${pinMode ? pinMode.selN : null} hoverN=${pinMode ? pinMode.hoverN : null} onMark=${goMark}
      onDeselect=${pinMode ? pinMode.onDeselect : null} onMarkHover=${pinMode ? pinMode.setHoverN : null} onMarkTip=${desk && pinMode ? hoverMark : null} marksOff=${!showPins || playing} isFs=${isFs}
      pinsOn=${showPins} pinsHidden=${playing} onTogglePins=${desk && pinMode && pinMode.pins.length ? togglePins : null}
      onMute=${muteNow} />`;

    // on desktop the picture and its controls form one column, centred on the dark stage (see .rr-stage in css/theme.css)
    const head = video.key ? html`<p class="rr-reel-head">${cap(RR.DAY_LONG[video.day])} ${RR.reelDateLabel(video.weekIdx, video.day).split(' ').slice(1).join(' ')}</p>` : null;
    // The title + date are a left-aligned header INSIDE the black stage (top-left); the stage reserves room for it (.rr-stage:has(.rr-reel-header) in css/theme.css).
    // It lives outside the narrow reel column, so it never wraps letter by letter when the window shrinks; it truncates with an ellipsis instead.
    const dateLine = video.key ? `${cap(RR.DAY_LONG[video.day])} ${RR.reelDateLabel(video.weekIdx, video.day).split(' ').slice(1).join(' ')}` : '';
    // Header + reel column live in ONE wrapper (.rr-stage-in) that carries the vertical slide, so the title moves with the reel; the stage clips it
    if (desk) return html`<div class="rr-stage min-h-0 flex-1 bg-player">
      <div class=${cx('rr-stage-in', slideClass)}>
        ${/* "Aprobar reel" + trash in the header, right-aligned */''}
        ${((video.media && video.media.title) || actions) && html`<header class="rr-reel-header rr-reel-header-in">
          <div class="min-w-0 flex-1">
            ${video.media && video.media.title && html`<h2 class="truncate" title=${video.media.title}>${video.media.title}</h2>`}
            <p class="truncate">${dateLine}</p>
          </div>
          ${actions}
        </header>`}
        ${/* the picture sits in a positioned wrapper with the pin layer, outside the clipped frame (a point at the top edge
             still shows its whole drop); pins whose tip leaves the frame are hidden (clipRef) */''}
        <div ref=${colRef} class="rr-reel-col"><div ref=${wrapRef} class="relative rr-reel-pic">${picture}${pinMode && html`<${RR.PinLayer} pins=${layerPins} focusN=${pinMode.focusN} selN=${pinMode.selN} hoverN=${pinMode.hoverN}
          getMedia=${shownMedia} getNatural=${videoSize} clipRef=${boxRef} onPinClick=${clickPin} api=${pinApi} />`}
          ${/* PORTFOLIO-DEMO hook: inert unless #demo (see AGENTS.md) */ desk && pinMode && RR.DemoLayer && html`<${RR.DemoLayer} src=${video.media.file} getMedia=${shownMedia} getNatural=${videoSize} clipRef=${boxRef} getT=${() => (ref.current ? ref.current.currentTime : t)}
            hover=${aims && !playing} selN=${pinMode.selN} hoverN=${pinMode.hoverN} sent=${video.comments} draft=${video.key ? RR.reelPinDrafts[video.key] : null} />`}
          ${aims && pinMode.box && html`<${RR.PointBox} box=${pinMode.box} pin=${pinMode.box.draft.pin} wrapRef=${wrapRef}
            getPoint=${() => { const m = mapNow(); return m ? m.fromMedia(pinMode.box.draft.pin) : null; }} />`}
          ${tipBox && html`<${RR.PointBox} key="tip" box=${{ ...tipBox, out: tip.out }} pin=${tipBox.pin} wrapRef=${wrapRef} getPoint=${() => {
            // the pin's own element: while it is dragged it is drawn from a local copy, not from the saved point
            const pe = wrapRef.current && wrapRef.current.querySelector(`.rr-pin[data-pin-state="sent"][data-pin-n="${tipBox.pin.n}"]`);
            if (pe && pe.style.visibility !== 'hidden') { const r = pe.getBoundingClientRect(); return { x: r.left, y: r.top }; }
            const m = mapNow(); return m ? m.fromMedia(tipBox.pin) : null;
          }} />`}
          ${markBox && html`<${RR.PointBox} key="mark-tip" box=${{ ...markBox, out: markTip.out }} pin=${{ n: -1, y: 1 }} wrapRef=${wrapRef} getPoint=${() => {
            const s = markTip.el && markTip.el.isConnected && markTip.el.querySelector('span');
            if (!s) return null;
            const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top };
          }} />`}
          ${globeBox && html`<${RR.PointBox} key=${'globe' + pinMode.globeN} box=${globeBox} pin=${globeBox.pin} wrapRef=${wrapRef} getPoint=${() => { const m = mapNow(); return m ? m.fromMedia(globeBox.pin) : null; }} />`}</div>${controls}</div>
      </div>
    </div>`;
    return html`<div class="flex min-h-0 flex-1 flex-col bg-player">
      <div class="flex min-h-0 flex-1 items-center justify-center px-4 pt-3">${picture}</div>
      ${controls}
    </div>`;
  }

  /* ---------- Empty placeholders ---------- */
  function EmptyState({ icon, title, body, children }) {
    return html`<div class="flex min-h-0 flex-1 flex-col items-center justify-center bg-player px-10 text-center">
      <span class="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-muted"><${Icon} name=${icon} class="text-xl" /></span>
      <h2 class="text-[17px] font-semibold">${title}</h2>
      <p class="mt-2 max-w-[30ch] text-[15px] leading-relaxed text-muted">${body}</p>
      ${children}
    </div>`;
  }

  /* the "Renovación" page: a virtual page after the LAST week of the plan (reached with the "next week" arrow on the last week or the
     "Renovar" button in the strip). It has no days, no reel and no status: just the plan end and one green button (does nothing yet).
     It always exists, so a plan that ends on a Sunday (no dashed block in the strip) can still be renewed. */
  function RenewPage() {
    const endTxt = `${PLAN_END.getDate()} de ${RR.MONTH_LONG[PLAN_END.getMonth()]}`;
    const t = new Date(); const over = new Date(t.getFullYear(), t.getMonth(), t.getDate()) > PLAN_END;
    return html`<${EmptyState} icon="calendar" title=${over ? RR.RENEW.endedTitle(endTxt) : RR.RENEW.title(endTxt)} body=${RR.RENEW.body}>
      <${RR.Button} variant="primary" size="md" class="rr-renew-cta">${RR.RENEW.button}<//>
    <//>`;
  }

  /* ---------- Bottom bar (states A–E) ---------- */
  /* "¿Por qué?" sheet for a reel marked "Se rehará por completo". Opened by tapping the status in the bottom bar.
     Editable while the week hasn't been sent; after that it only shows the reason. */
  function RedoReasonSheet({ reason, editable, onSave, onClose }) {
    const [val, setVal] = useState(reason || '');
    const ref = useRef(null);
    RR.useAutosize(ref, val, 168);   // grows up to 7 rows, then scrolls inside
    useEffect(() => { if (editable && ref.current) { const el = ref.current; el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, []);
    const changed = val.trim() !== (reason || '').trim();
    return html`<${RR.Sheet} onClose=${onClose}>
      <div class="flex shrink-0 items-center justify-between gap-2 pb-1 pl-4 pr-2">
        <p class="text-[16px] font-semibold">${editable ? RR.REDO.reasonLabel : 'Motivo'}</p>
        <${IconButton} icon="xmark" label="Cerrar" onClick=${onClose} />
      </div>
      <div class="min-h-0 overflow-y-auto px-4 pb-3">
        <div class="rounded-2xl border border-border bg-background focus-within:border-foreground/50">
          <textarea ref=${ref} value=${val} rows="3" readOnly=${!editable} onChange=${(e) => setVal(e.target.value)}
            placeholder=${editable ? RR.REDO.reasonHint : 'Sin motivo'} aria-label=${RR.REDO.reasonLabel}
            class="block w-full resize-none bg-transparent px-3 pb-1 pt-3 text-[16px] leading-6 text-foreground outline-none placeholder:text-muted"></textarea>
          ${editable && html`<div class="flex justify-end px-2 pb-2">
            <${RR.Button} disabled=${!changed} data-tip-off="Cambia el texto para guardar" onMouseDown=${(e) => e.preventDefault()} onClick=${() => onSave(val.trim())}
              variant="primary" size="sm">Guardar<//>
          </div>`}
        </div>
      </div>
    <//>`;
  }

  /* desktop side panel for a status with nothing to type (approved, redo, sent, no reel...): an icon tile, a title, an optional
     line and optional buttons. tone="ok" tints the tile green (approved); the trash of "se rehará" stays neutral. */
  RR.PanelEmpty = function PanelEmpty({ icon, tone, title, body, children }) {
    return html`<aside class="rr-panel flex h-full flex-col items-center justify-center px-8 text-center" aria-label="Panel de cambios">
      <span class=${cx('mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl', tone === 'ok' ? 'rr-tile-ok' : 'bg-surface text-muted')}><${Icon} name=${icon} class="text-xl" /></span>
      <p class="text-[16px] font-semibold">${title}</p>
      ${body && html`<p class="mt-2 max-w-[30ch] text-[14px] leading-relaxed text-muted">${body}</p>`}
      ${children && html`<div class="mt-5">${children}</div>`}
    </aside>`;
  };

  /* Desktop side panel for a reel (or design) that will be redone from scratch: shows the reason ("¿Por qué?").
     Editable until the week is sent (editable=false afterwards: read only).
     The status lives here only: trash icon + "Deshacer" (onUndo, not when sent). */
  RR.RedoPanel = function RedoPanel({ meta, reason, editable, onSave, onUndo, noun = 'reel' }) {
    const [val, setVal] = useState(reason || '');
    const ref = useRef(null);
    RR.useAutosize(ref, val, 200);
    const changed = val.trim() !== (reason || '').trim();
    const head = html`<div class="shrink-0 px-4 pb-3 pt-5">
        ${meta && html`<${RR.ReelMeta} video=${meta} class="mb-3" />`}
        <span class="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-muted"><${Icon} name="trash-can" class="text-[16px]" /></span>
        <h2 class="rr-panel-title font-semibold tracking-tight">${RR.REDO.status}</h2>
        <p class="mt-1 text-[14px] text-muted">El equipo volverá a hacer este ${noun} desde cero.</p>
        ${onUndo && html`<${Button} variant="secondary" size="sm" class="mt-3" onClick=${onUndo}><${Icon} name="rotate-left" />Deshacer<//>`}
      </div>`;
    // read only and no reason written: nothing to show (an empty, unusable box was confusing)
    if (!editable) return html`<aside aria-label="Motivo" class="rr-panel flex h-full flex-col bg-background">
      ${head}
      ${reason && html`<div class="px-4"><p class="mb-1.5 text-[14px] font-medium">Motivo</p>
        <p class="wrap-any whitespace-pre-line rounded-2xl bg-surface px-3.5 py-3 text-[15px] leading-relaxed">${reason}</p></div>`}
    </aside>`;
    return html`<aside aria-label="Motivo" class="rr-panel flex h-full flex-col bg-background">
      ${head}
      <div class="px-4">
        <label for="redo-panel-reason" class="mb-1.5 block text-[14px] font-medium">${RR.REDO.reasonLabel}</label>
        <div class="rounded-2xl border border-border bg-background focus-within:border-foreground/50">
          <textarea id="redo-panel-reason" ref=${ref} value=${val} rows="3" onChange=${(e) => setVal(e.target.value)}
            placeholder=${RR.REDO.reasonHint}
            class="block w-full resize-none bg-transparent px-3 pb-1 pt-3 text-[16px] leading-6 text-foreground outline-none placeholder:text-muted"></textarea>
          <div class="flex justify-end px-2 pb-2">
            <${RR.Button} disabled=${!changed} data-tip-off="Cambia el texto para guardar" onClick=${() => onSave(val.trim())}
              variant="primary" size="sm">Guardar<//>
          </div>
        </div>
      </div>
    </aside>`;
  };

  /* approved reel that still has changes listed: a green check next to "Deshacer" in the panel's title row */
  RR.PanelApproved = function PanelApproved({ onUndo, label }) {
    return html`<div class="flex shrink-0 items-center gap-2">
      <span class="rr-tile-ok inline-flex h-10 w-10 items-center justify-center rounded-xl" role="img" aria-label=${label} title=${label}><${Icon} name="check" class="text-[15px]" /></span>
      ${onUndo && html`<${Button} variant="secondary" size="sm" onClick=${onUndo}><${Icon} name="rotate-left" />Deshacer<//>`}
    </div>`;
  };

  function BottomBar({ video, approving, onApprove, onUndoApprove, onDiscard, onRestore, onOpenChanges, onNext, onOpenReason }) {
    const n = video.comments.length;
    const desk = RR.useDesktop();
    const pend = RR.usePendingDraft(video.key);   // an unsent change is in the panel
    // rr-bottom-bar (css/theme.css) keeps the bar the same height in every state
    const wrap = (children) => html`<div class=${desk ? 'rr-desk-actions' : 'rr-bottom-bar flex items-center gap-2 border-t border-border bg-background px-4 py-3'}>${children}</div>`;
    // desktop: "Aprobar reel" + trash stay under the picture; every other status is shown in the side panel
    // (RR.PanelEmpty / RR.RedoPanel / RR.PanelApproved), so there is no bar for them.
    if (desk) {
      if (video.locked || video.status === 'discarded' || video.status === 'approved') return null;
      if (n > 0) return wrap(html`<p class="rr-desk-requested">${RR.REEL_PIN_WORDS.changesRequested(n)}</p>`);
      return wrap(html`
        ${/* with an unsent change the button looks disabled (like "Enviar cambio") but stays clickable: it asks before approving */''}
        <${Button} variant=${approving ? 'success' : 'primary'} aria-disabled=${pend ? 'true' : undefined} data-tip-off=${pend ? 'Tienes un cambio sin enviar: te lo recordaremos antes de aprobar' : undefined}
          onClick=${approving ? undefined : pend ? () => pend.ask(onApprove) : onApprove} class="rr-approve-desk">
          <${Icon} name="check" />${approving ? 'Aprobado' : 'Aprobar reel'}
        <//>
        <button type="button" onClick=${onDiscard} aria-label=${RR.REDO.confirm} data-tip=${RR.REDO.confirm}
          class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border hover:bg-surface-2">
          <${Icon} name="trash-can" variant="regular" class="text-[17px]" />
        </button>`);
    }
    const calm = (icon, text, action) => wrap(html`
      <p class="flex flex-1 items-center gap-2 text-[15px] font-medium"><${Icon} name=${icon} class="text-muted" />${text}</p>
      ${action}`);

    // State E: week already sent to the team (read-only)
    if (video.locked) {
      if (video.status === 'approved') return calm('check', 'Aprobado y enviado al equipo');
      // If a reason was written, tapping the row opens it (read only) in a sheet
      if (video.status === 'discarded') return wrap(html`
        <button type="button" disabled=${!video.redoReason} onClick=${onOpenReason}
          class="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left text-[15px] font-medium disabled:pointer-events-none">
          <${Icon} name="trash-can" class="text-muted" /><span class="flex-1">${RR.REDO.statusSent}</span>
          ${video.redoReason && html`<${Icon} name="chevron-right" class="text-[13px] text-muted" />`}
        </button>`);
      return wrap(html`
        <p class="flex min-w-0 flex-1 items-center gap-2 text-[14px] font-medium leading-tight"><${Icon} name="lock" class="shrink-0 text-muted" /><span>En edición por el equipo</span></p>
        ${/* The count sits in the comment bubble (same icon as "Ver cambios" and "Pedir cambios") */''}
        ${n > 0 && html`<${Button} variant="secondary" class="shrink-0" onClick=${onOpenChanges}><${RR.CommentCount} n=${n} />Ver cambios enviados<//>`}`);
    }
    // State D: "rehacer por completo".
    if (video.status === 'discarded') {
      return wrap(html`
        ${/* The whole row is a button that opens the reason
             in a sheet (to read, add or edit it). The ">" arrow shows it can be tapped. */''}
        <button type="button" onClick=${onOpenReason} aria-label=${`${RR.REDO.status}. ${video.redoReason ? 'Ver motivo' : 'Añadir motivo'}`}
          class="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl text-left">
          <${Icon} name="trash-can" class="shrink-0 text-muted" />
          <span class="min-w-0 truncate text-[15px] font-medium">${RR.REDO.status}</span>
          <${Icon} name="chevron-right" class="shrink-0 text-[13px] text-muted" />
        </button>
        <${Button} variant="secondary" class="shrink-0" onClick=${onRestore}><${Icon} name="rotate-left" />Deshacer<//>`);
    }
    // State C: approved
    if (video.status === 'approved' && !approving) {
      return calm('check', 'Reel aprobado', html`<${Button} variant="secondary" onClick=${onUndoApprove}><${Icon} name="rotate-left" />Deshacer<//>`);
    }
    // State B: has comments
    if (n > 0) {
      return wrap(html`
        <button type="button" onClick=${onOpenChanges}
          class="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-border bg-surface px-4 text-left text-[15px] text-muted hover:bg-surface-2">
          ${/* The count sits inside a filled comment bubble (same as in "Pedir cambios") */''}
          <${RR.CommentCount} n=${n} /><span class="flex-1 truncate">Ver cambios</span>
        </button>
        <${Button} onClick=${onNext}>Siguiente <${Icon} name="arrow-right" /><//>`);
    }
    // State A: nothing logged yet
    return wrap(html`
      <button type="button" onClick=${onOpenChanges}
        class="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-border bg-surface px-4 text-left text-[15px] text-muted hover:bg-surface-2">
        ${/* line version of the app's own comment bubble */''}
        <${RR.CommentCount} n=${0} outline=${true} muted=${true} /><span class="truncate">Pedir cambios</span>
      </button>
      <${Button} variant=${approving ? 'success' : 'primary'} onClick=${approving ? undefined : onApprove} class="min-w-[124px]">
        <${Icon} name="check" />${approving ? 'Aprobado' : 'Aprobar'}
      <//>
      <button type="button" onClick=${onDiscard} aria-label=${RR.REDO.confirm} data-tip=${RR.REDO.confirm}
        class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border hover:bg-surface-2">
        <${Icon} name="trash-can" variant="regular" class="text-[17px]" />
      </button>`);
  }

  /* desktop "Mes": clicking a day shows that reel in the right panel instead of jumping to "Semana".
     Date + status on top, the reel with a play button (nothing starts by itself), a "Pantalla completa" button, and the buttons that
     apply to the status. "Pedir cambios" goes to "Semana" on this reel with the text box focused (see askChanges in RR.MainScreen). */
  RR.MonthPreview = function MonthPreview({ video, onApprove, onUndoApprove, onRestore, onAsk, onDiscard }) {
    const vRef = useRef(null);
    const boxRef = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [t, setT] = useState(0);
    const [dur, setDur] = useState(0);
    const scenes = RR.useScenes(video.media, dur);
    const [muted, setMuted] = useState(RR.playerPrefs.muted);
    const setRef = (el) => { vRef.current = el; RR.lockVideo(el); if (el) el.muted = RR.playerPrefs.muted; };
    const seek = (x) => { if (vRef.current) { vRef.current.currentTime = x; setT(x); } };
    const mute = () => { const m = !muted; RR.playerPrefs.muted = m; setMuted(m); if (vRef.current) vRef.current.muted = m; };
    const toggle = () => {
      const v = vRef.current; if (!v) return;
      if (v.paused) { v.muted = RR.playerPrefs.muted; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); } else v.pause();
    };
    // fullscreen takes the picture and our controls together (native <video> fullscreen would have no controls, see RR.lockVideo)
    const colRef = useRef(null);
    const full = () => {
      if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      const el = colRef.current, rf = el && (el.requestFullscreen || el.webkitRequestFullscreen);
      if (rf) rf.call(el);
    };
    const keyApi = useRef({});
    keyApi.current = { toggle, mute, fullscreen: full };
    usePlayerKeys(keyApi, true);
    const ask = () => {
      const r = boxRef.current ? boxRef.current.getBoundingClientRect() : null;
      onAsk(r ? { left: r.left, top: r.top, width: r.width, height: r.height, poster: RR.src(video.media.poster) } : null);
    };
    let actions;
    if (video.locked) {
      actions = html`<p class="mb-3 text-center text-[14px] text-muted">Este reel ya se envió al equipo.</p>
        ${video.comments.length > 0 && html`<${Button} variant="secondary" class="w-full" onClick=${ask}><${RR.CommentCount} n=${video.comments.length} />Ver cambios enviados<//>`}`;
    } else if (video.status === 'approved') {
      actions = html`<${Button} variant="secondary" class="w-full" onClick=${onUndoApprove}><${Icon} name="rotate-left" />Deshacer aprobación<//>`;
    } else if (video.status === 'discarded') {
      // smaller "Deshacer" with the "Se rehará por completo" label on its left
      actions = html`<div class="flex items-center justify-between gap-3">
        <span class="min-w-0 text-[14px] text-muted">${RR.REDO.status}</span>
        <${Button} variant="secondary" size="sm" class="shrink-0" onClick=${onRestore}><${Icon} name="rotate-left" />Deshacer<//>
      </div>`;
    } else if (video.status === 'changes') {
      actions = html`<${Button} variant="secondary" class="w-full" onClick=${ask}><${RR.CommentCount} n=${video.comments.length} />Pedir cambios<//>`;
    } else {
      actions = html`<div class="flex gap-2">
        <${Button} onClick=${onApprove} class="min-w-0 flex-1"><${Icon} name="check" />Aprobar<//>
        <${Button} variant="secondary" onClick=${ask} class="min-w-0 flex-1">Pedir cambios<//>
        ${/* "Se rehará" (trash) to the right of "Pedir cambios", same button as under the picture in Semana */''}
        ${onDiscard && html`<button type="button" onClick=${onDiscard} aria-label=${RR.REDO.confirm} data-tip=${RR.REDO.confirm}
          class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border hover:bg-surface-2">
          <${Icon} name="trash-can" variant="regular" class="text-[17px]" /></button>`}
      </div>`;
    }
    return html`<aside aria-label="Vista previa del reel" class="rr-panel flex h-full flex-col bg-background">
      ${/* same title header as the Semana player (title, then date + status) */''}
      ${video.media && video.media.title
        ? html`<header class="rr-reel-header shrink-0 px-4" style=${{ paddingTop: 4 }}>
            <h2 class="truncate" title=${video.media.title}>${video.media.title}</h2>
            <${RR.ReelMeta} video=${video} class="mt-1" />
          </header>`
        : html`<${RR.ReelMeta} video=${video} class="shrink-0 px-4 pb-3 pt-5" />`}
      ${/* the action buttons sit between the header and the video */''}
      <div class="shrink-0 px-4 pb-3 pt-3">${actions}</div>
      <div ref=${colRef} class="rr-prev-col">
      <div class="rr-prev-stage">
        <div ref=${boxRef} class="rr-prev-box rr-reel-box relative overflow-hidden rounded-xl bg-surface" onClick=${toggle}>
          <video ref=${setRef} src=${RR.src(video.media.file)} poster=${RR.src(video.media.poster)} playsInline=${true} preload="metadata"
            class="h-full w-full object-contain" onPlay=${() => setPlaying(true)} onPause=${() => setPlaying(false)} onEnded=${() => setPlaying(false)}
            onTimeUpdate=${(e) => setT(e.target.currentTime)} onLoadedMetadata=${(e) => setDur(e.target.duration)}></video>
          ${!playing && html`<span class="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white">
            <${Icon} name="play" class="ml-1 text-xl" /></span>`}
        </div>
      </div>
      ${/* same controls as the Semana player (scrubber, play, time, mute, expand) */''}
      <div class="rr-prev-controls shrink-0 px-4"><${PlayerControls} scenes=${scenes} desk=${true} t=${t} dur=${dur} pct=${dur ? (t / dur) * 100 : 0} playing=${playing} muted=${muted}
        onToggle=${toggle} onSeek=${seek} onMute=${mute} onFullscreen=${full} /></div>
      </div>
    </aside>`;
  };

  /* the reel "grows" from the month panel into the main area when "Pedir cambios" switches to "Semana":
     a copy of the poster flies from the panel's picture to the reel's new place (the real picture is hidden until it lands). */
  function flyIn(from, target = '.rr-reel-box') {   // target = where the picture lands (.rr-prev-box = the month panel's picture)
    const el = document.querySelector(target);
    if (!from || !el || !el.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const to = el.getBoundingClientRect();
    const clone = document.createElement('div');
    const px = (n) => n + 'px';
    Object.assign(clone.style, { position: 'fixed', zIndex: '200', pointerEvents: 'none', borderRadius: '12px', backgroundColor: '#000',
      backgroundImage: `url("${from.poster}")`, backgroundSize: 'cover', backgroundPosition: 'center',
      left: px(to.left), top: px(to.top), width: px(to.width), height: px(to.height) });
    document.body.appendChild(clone);
    el.style.opacity = '0';
    const end = () => { clone.remove(); el.style.opacity = ''; };
    const a = clone.animate([
      { left: px(from.left), top: px(from.top), width: px(from.width), height: px(from.height) },
      { left: px(to.left), top: px(to.top), width: px(to.width), height: px(to.height) }],
      { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    a.onfinish = end; a.oncancel = end;
  }

  /* ---------- Screen 1 ---------- */
  RR.RedoReasonSheet = RedoReasonSheet;   // reused by the design review (js/screens/design.js)

  RR.MainScreen = function MainScreen({ state, dispatch, showToast, openChanges, changesOpen, openSummary, openMenu, videoRef }) {
    const [approving, setApproving] = useState(false);
    const [confirmDiscard, setConfirmDiscard] = useState(false);
    const [redoReason, setRedoReason] = useState('');   // optional "¿Por qué?" in the redo dialog
    const [reasonSheet, setReasonSheet] = useState(false);   // sheet that shows / edits that reason
    // month shown in "Mes" (starts on the month of the selected day) and whether "Semana" was opened from it
    const [month, setMonth] = useState(() => RR.monthOf(state.weekIdx, state.day));
    const [fromMonth, setFromMonth] = useState(false);
    const [renewOpen, setRenewOpen] = useState(false);   // showing the "Renovación" page (after the last week); any other navigation closes it
    const setView = (view) => {
      // desktop: the Semana <-> Mes switch moves the picture the same way "Pedir cambios" does (it flies between the main area and the month panel)
      if (desk && view !== state.view && video && video.media && !RR.flip && !RR.flipOut) {
        const src = view === 'semana' ? '.rr-prev-box' : '.rr-reel-box';
        const el = document.querySelector(src);
        if (el) {
          const r = el.getBoundingClientRect();
          const rect = { left: r.left, top: r.top, width: r.width, height: r.height, poster: RR.src(video.media.poster) };
          if (view === 'semana') RR.flip = rect; else RR.flipOut = rect;
        }
      }
      setFromMonth(false);
      if (view === 'mes') setMonth(RR.monthOf(state.weekIdx, state.day));
      dispatch({ type: 'SET_VIEW', view });
    };
    const focusComposer = useRef(false);
    const pickDay = (weekIdx, day) => {
      dispatch({ type: 'SET_WEEK', weekIdx, day });
      // desktop: the day only gets selected (highlighted tile + preview in the side panel); "Semana" opens from "Pedir cambios"
      if (desk) return;
      dispatch({ type: 'SET_VIEW', view: 'semana' });
      setFromMonth(true);
    };
    // the month pill ("4 por aprobar"): select the next reel waiting for the user, in any month (the calendar follows it)
    const jumpWaiting = () => {
      const n = RR.nextWaiting(stateRef.current, state.weekIdx, state.day);
      if (!n) return;
      setMonth(RR.monthOf(n.weekIdx, n.day));
      dispatch({ type: 'SET_WEEK', weekIdx: n.weekIdx, day: n.day });
    };
    // "Hoy" in Mes: show today's month and select today's day (or the nearest planned one)
    const goToday = () => {
      const p = RR.todayPos();
      setMonth(Math.min(Math.max(RR.monthOf(p.weekIdx, p.day), FIRST_MONTH), LAST_MONTH));
      dispatch({ type: 'SET_WEEK', weekIdx: p.weekIdx, day: p.day });
    };
    // "Pedir cambios" in the month preview: go to "Semana" on this reel, grow the picture into place, open the text box
    const askChanges = (from) => {
      RR.flip = from;
      focusComposer.current = true;
      setView('semana');
    };
    // Opened from the calendar: the phone's Back key goes back to the month (same month as before)
    RR.useBack(fromMonth && state.view === 'semana', () => { setFromMonth(false); dispatch({ type: 'SET_VIEW', view: 'mes' }); });
    const stateRef = useRef(state);
    stateRef.current = state;
    useEffect(() => { setRenewOpen(false); }, [state.weekIdx, state.day, state.view]);
    RR.useBack(renewOpen, () => setRenewOpen(false));   // the phone's Back key returns to the last week
    const desk = RR.useDesktop();

    const week = RR.WEEKS[state.weekIdx];
    const video = RR.getVideo(state, state.weekIdx, state.day);
    const stats = RR.weekStats(state, state.weekIdx);
    const dayName = (d) => `del ${RR.DAY_LONG[d]}`;

    // Reset the approve animation when switching videos
    useEffect(() => { setApproving(false); setReasonSheet(false); }, [video.key]);

    /* pins on reels. The point not sent yet is shared with the phone "Pedir cambios" (RR.reelPinDrafts in js/pins.js, one per
       reel), so turning an iPad between layouts keeps it. On desktop the draft IS the open box next to the point: it is placed on the
       player (a click on the video), its text and tags live in the draft, and RR.ChangesScreen sends it (RR.panelApi). Placing
       it is NOT a decision: nothing in the store changes, so no red dot or count can move (DECISIONS.md §1, §8). */
    const reelPins = RR.useReelPinDrafts();
    const takesPins = state.view === 'semana' && !renewOpen && RR.reelTakesPins(video);
    // desktop: only while the panel takes changes can a point be marked
    const pinAccepts = desk && takesPins;
    const draftReelPin = takesPins && reelPins[video.key] ? reelPins[video.key].pin : null;
    const newReelPin = pinAccepts ? draftReelPin : null;
    const boxDraft = pinAccepts && reelPins[video.key] ? reelPins[video.key] : null;
    // selection keys: a pin's number, or 'c:' + id for a comment with a second and no pin (see RR.usePinFocus)
    const pinFocus = RR.usePinFocus(video.key ? video.comments.filter((c) => c.pin || c.time != null).map((c) => (c.pin ? c.pin.n : 'c:' + c.id)) : []);
    const [boxTick, setBoxTick] = useState(0);     // +1 = the cursor goes into the box (a point was just placed)
    /* the sent pin whose globe (text, Editar / Eliminar) was opened by a click on it. It shows only while that pin is still the selected one and no point
       box is open (Player also checks that the pin is drawn); one globe or box at a time. */
    const [globeN, setGlobeN] = useState(null);
    const globeOpen = globeN != null && pinFocus.selN === globeN && !boxDraft;
    useEffect(() => { pinFocus.clear(); setGlobeN(null); }, [video.key]);
    /* no box survives leaving the reel or the "Semana" view (the leave warning, RR.guardedDispatch, asked first when it held something).
       Turning an iPad unmounts this screen too and the point must survive: only a screen that was built as the desktop one (`builtDesk`) drops it, and
       only while the window is still wide (landscape → portrait: the width is already narrow; portrait → landscape: the unmounting screen is the phone's). */
    const builtDesk = useRef(desk).current;
    useEffect(() => () => { if (builtDesk && video.key && window.matchMedia('(min-width: 900px)').matches) RR.setReelPinDraft(video.key, null); }, [video.key]);
    useEffect(() => { if (desk && !pinAccepts && video.key && RR.reelPinDrafts[video.key]) RR.setReelPinDraft(video.key, null); }, [desk, pinAccepts, video.key]);
    const closeBox = () => RR.setReelPinDraft(video.key, null);
    // Esc: closes the box (discarding its point); with none open, lets go of the selection (so with a box open it takes two). A dialog / sheet on top handles Esc first and marks it handled.
    useEffect(() => {
      if (!boxDraft && pinFocus.selN == null) return undefined;
      const h = (e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        if (boxDraft) closeBox();
        else if (globeOpen) setGlobeN(null);   // the globe first, the selection with the next Esc
        else {
          pinFocus.deselect();
          // the pin / mark / label that was clicked keeps the focus, and after a key press the browser draws its focus ring: it would look still selected
          const a = document.activeElement;
          if (a && a.closest && a.closest('.rr-pin-layer, .rr-marks, .rr-pin-badge')) a.blur();
        }
      };
      window.addEventListener('keydown', h);
      return () => window.removeEventListener('keydown', h);
    }, [!!boxDraft, video.key, pinFocus.selN != null, globeOpen]);
    // an empty box closes with any click outside it (the library, which fills it, counts as inside: data-keep-ctx; so does the picture, where a click moves the point), with Play and with the scrubber
    const closeEmptyBox = () => { const d = RR.reelPinDrafts[video.key]; if (d && !RR.reelDraftHasContent(d)) RR.setReelPinDraft(video.key, null); };
    useEffect(() => {
      if (!boxDraft) return undefined;
      const h = (e) => { if (!(e.target && e.target.closest && e.target.closest('.rr-ctx, [data-keep-ctx], [data-pin-state="new"], .rr-reel-box.is-pinning'))) closeEmptyBox(); };
      document.addEventListener('pointerdown', h, true);
      return () => document.removeEventListener('pointerdown', h, true);
    }, [!!boxDraft, video.key]);
    const placeReelPin = (at) => {
      RR.placeReelDraft(video, at);
      pinFocus.clear();
      setGlobeN(null);
      setBoxTick((k) => k + 1);
    };
    const sentReelPins = video.key && video.status !== 'discarded'
      ? video.comments.filter((c) => c.pin).map((c) => ({ key: c.id, n: c.pin.n, x: c.pin.x, y: c.pin.y, t: c.pin.t, state: 'sent' })) : [];
    const marksSecond = (c) => (c.time != null && !c.pin ? { key: 'c:' + c.id, sel: 'c:' + c.id, kind: 'cm', n: undefined, t: c.time, state: 'sent' } : null);
    const reelMarks = !video.key ? [] : [
      ...[...sentReelPins].sort((a, b) => a.n - b.n).map((p) => ({ ...p, sel: p.n, kind: 'pin' })),
      ...(newReelPin ? [{ key: 'new', sel: newReelPin.n, kind: 'pin', n: newReelPin.n, t: newReelPin.t, state: 'new' }] : []),
      ...(video.status !== 'discarded' ? video.comments.map(marksSecond).filter(Boolean) : []),
    ];
    /* what the box over a sent pin shows ('tip': the hover label, 'sent': the globe). Editing and deleting go through the panel's own actions
       (RR.panelApi: the same UPDATE_COMMENT, the same "¿Eliminar este cambio?" dialog, the script editor for a script change), allowed while the week is not sent. */
    const sentBoxFor = (n, mode) => {
      const c = video.comments.find((x) => x.pin && x.pin.n === n);
      if (!c) return null;
      const api = () => RR.panelApi[video.key];
      return {
        mode, pin: c.pin, badge: { n, time: Math.floor(c.pin.t || 0) }, body: c.text || '', tags: c.tags || [],
        ariaLabel: RR.DESIGN_WORDS.pinLabel(n), width: mode === 'tip' ? 248 : 296,
        editable: !video.locked, external: c.tags.some((tg) => tg.kind === 'script' && !tg.replaced), canSaveEmpty: c.tags.length > 0,
        onSave: (v) => dispatch({ type: 'UPDATE_COMMENT', key: video.key, id: c.id, changes: { text: v, time: v ? c.time : null } }),
        onEditExternal: () => { const a = api(); if (a) a.edit(c.id); },
        onDelete: () => { const a = api(); if (a) a.remove(c.id); },
        onClose: () => setGlobeN(null),
      };
    };
    const reelPinMode = desk && video.key ? {
      markTipFor: (g) => {
        // what the label over a mark says: one change = the pin's own label (a comment with a second and no pin has no point number); several = their count and up to 3 lines
        const cmOf = (m) => video.comments.find((c) => (m.kind === 'pin' ? c.pin && c.pin.n === m.n : 'c:' + c.id === m.sel));
        const cut = (s) => (s || '').replace(/\s+/g, ' ').trim();
        if (g.length === 1) {
          const c = cmOf(g[0]);
          if (!c) return null;
          if (c.pin) return { ...sentBoxFor(c.pin.n, 'tip'), anchor: 'mark' };
          return { mode: 'tip', anchor: 'mark', width: 248, badge: { time: Math.floor(g[0].t) }, body: c.text || '', ariaLabel: 'Comentario' };
        }
        const lines = g.map((m) => { const c = cmOf(m); return c ? (m.kind === 'pin' ? { n: m.n, time: null, text: cut(c.text) || 'Cambio' } : { n: null, time: null, text: cut(c.text) || 'Cambio' }) : null; }).filter(Boolean);
        return { mode: 'tip', anchor: 'mark', width: 248, badge: { time: Math.floor(g[0].t), bare: true }, label: `${g.length} cambios`, lines: [...lines.slice(0, 3), ...(lines.length > 3 ? [`y ${lines.length - 3} más`] : [])], ariaLabel: 'Cambios en este segundo' };
      },
      setHoverKeys: pinFocus.setHoverKeys,
      sentBoxFor, globeN: globeOpen ? globeN : null, closeGlobe: () => setGlobeN(null),
      openGlobe: (n) => { const d = RR.reelPinDrafts[video.key]; if (!(d && RR.reelDraftHasContent(d))) setGlobeN(n); },   // a point with text keeps its box: the globe does not open over it
      marks: reelMarks, jump: pinFocus.jump, setHoverN: pinFocus.setHoverN, onDeselect: pinFocus.deselect,
      onSelectKey: pinFocus.jumpTo,
      accepts: pinAccepts, onActivity: closeEmptyBox,
      hasNew: !!newReelPin, focusN: pinFocus.on, selN: pinFocus.selN, hoverN: pinFocus.hoverN, onPinClick: (n) => (pinFocus.selN === n ? pinFocus.deselect() : pinFocus.jumpTo(n)),
      pins: newReelPin ? [...sentReelPins, { key: 'new', n: newReelPin.n, x: newReelPin.x, y: newReelPin.y, t: newReelPin.t, state: 'new' }] : sentReelPins,
      onPlace: placeReelPin,
      /* moving changes only x / y (t, frame and number stay). The open box's point lives in the draft and the box follows it;
         a sent pin is saved once, on release (or on each arrow key), with the same rule as the card's "Editar" (the week not sent,
         the reel not discarded). Moving is not a decision (§1). */
      movable: () => pinAccepts,
      onMove: (p, at, final) => {
        if (p.state === 'new') { RR.setReelPinDraft(video.key, (old) => (old ? { ...old, pin: { ...old.pin, x: at.x, y: at.y } } : old)); return; }
        if (!final) return;
        const c = video.comments.find((x) => x.id === p.key);
        if (c && c.pin) dispatch({ type: 'UPDATE_COMMENT', key: video.key, id: c.id, changes: { pin: { ...c.pin, x: at.x, y: at.y } } });
      },
      onOpen: () => setBoxTick((k) => k + 1),
      box: boxDraft ? {
        draft: boxDraft, focusTick: boxTick, canSend: RR.reelDraftCanSend(boxDraft),
        badge: { n: boxDraft.pin.n, time: Math.floor(boxDraft.pin.t || 0) }, placeholder: RR.REEL_PIN_WORDS.boxPlaceholder,
        closeLabel: RR.REEL_PIN_WORDS.boxClose,
        ariaLabel: RR.DESIGN_WORDS.pinLabel(boxDraft.pin.n), textLabel: 'Comentario del ' + RR.DESIGN_WORDS.pinLabel(boxDraft.pin.n),
        onText: (v) => RR.patchReelDraft(video.key, { text: v }),
        onRemoveTag: (tag) => RR.patchReelDraft(video.key, (d) => ({ tags: (d.tags || []).filter((p) => p !== tag) })),
        onSend: () => { const api = RR.panelApi[video.key]; if (api) api.sendCtx(); },
        onDiscard: closeBox,
      } : null,
    } : null;

    /* Slide direction: compare the new position with the previous one */
    const pos = state.weekIdx * 7 + state.day;
    const prevPos = useRef(pos);
    const navigated = useRef(false);
    let slide = '';
    let vslide = '';   // vertical version for the desktop day list (down the list = enters from below)
    // in "Mes" picking another day only moves the highlight: no slide, and the calendar is not rebuilt (see the key below)
    if (pos !== prevPos.current && state.view === 'mes') navigated.current = true;
    else if (pos !== prevPos.current) { navigated.current = true; slide = pos > prevPos.current ? 'reel-from-right' : 'reel-from-left'; vslide = pos > prevPos.current ? 'reel-from-below' : 'reel-from-above'; }
    useEffect(() => { prevPos.current = pos; }, [pos]);
    // switching Semana ⇄ Mes uses a soft zoom (view-in) instead of the sideways slide
    const prevView = useRef(state.view);
    if (state.view !== prevView.current) slide = (RR.flip || RR.flipOut) ? '' : 'view-in';   // (no zoom while the reel flies in from the month panel)
    useEffect(() => { prevView.current = state.view; }, [state.view]);
    useEffect(() => {
      if (desk && state.view === 'mes') { const out = RR.flipOut; RR.flipOut = null; if (out) flyIn(out, '.rr-prev-box'); return undefined; }   // Semana -> Mes
      if (!desk || state.view !== 'semana') return undefined;
      const from = RR.flip; RR.flip = null;
      if (from) flyIn(from);
      if (!focusComposer.current) return undefined;
      focusComposer.current = false;
      const tm = setTimeout(() => { const b = document.querySelector('[data-rr-composer]'); if (b) b.focus(); }, 80);
      return () => clearTimeout(tm);
    }, [state.view]);
    const slideRef = useRef({ pos, view: state.view, slide, vslide });
    if (slideRef.current.pos !== pos || slideRef.current.view !== state.view) slideRef.current = { pos, view: state.view, slide, vslide };

    /* Loading order: the reel on screen first, then the rest of the week in list order (see RR.videoCache) */
    useEffect(() => {
      const days = week.videos.map((n, d) => (n != null ? d : null)).filter((d) => d != null);
      if (!days.includes(state.day)) return;
      const at = days.indexOf(state.day);
      const ordered = days.slice(at + 1).concat(days.slice(0, at));
      RR.videoCache.prioritize(
        RR.getVideo(state, state.weekIdx, state.day).media.file,
        ordered.map((d) => RR.getVideo(state, state.weekIdx, d).media.file));
    }, [state.weekIdx, state.day]);

    const allReviewed = stats.total > 0 && stats.pending.length === 0 && !state.weeks[week.id].submitted;

    /* When the last pending reel gets resolved, open the "Resumen de la revisión" sheet by itself
       (after leaving "Pedir cambios" if that's where it happened). Never on first load or week change. */
    const reviewSeen = useRef({ weekId: week.id, all: allReviewed, waiting: false });
    useEffect(() => {
      const r = reviewSeen.current;
      if (r.weekId !== week.id) { reviewSeen.current = { weekId: week.id, all: allReviewed, waiting: false }; return; }
      if (allReviewed && !r.all) r.waiting = true;
      if (!allReviewed) r.waiting = false;
      r.all = allReviewed;
      if (r.waiting && !changesOpen) { r.waiting = false; openSummary(); }
    }, [allReviewed, week.id, changesOpen]);

    /* Go to the next pending reel. If none is left, stay (the "Todo revisado" banner appears). */
    const goNext = (s, fromDay, toast) => {
      const next = RR.nextPending(s, state.weekIdx, fromDay);
      if (next) dispatch({ type: 'SET_DAY', day: next.day });
      if (toast) showToast({ ...toast, sub: next && next.skipped ? 'Saltando reels ya revisados' : toast.sub });
      return next;
    };

    const approve = () => {
      const key = video.key; const day = video.day;
      setApproving(true);
      setTimeout(() => {
        dispatch({ type: 'APPROVE', key });
        const s = stateRef.current;
        const sim = { ...s, videos: { ...s.videos, [key]: { ...s.videos[key], approved: true } } };
        goNext(sim, day, {
          icon: 'check', text: `Reel ${dayName(day)} aprobado`, action: 'Deshacer',
          onAction: () => { dispatch({ type: 'UNAPPROVE', key }); dispatch({ type: 'SET_DAY', day }); },
        });
        setApproving(false);
      }, 600);
    };

    /* "Siguiente": next pending reel, or simply the next reel once everything is reviewed */
    const onNext = () => {
      if (goNext(state, state.day, null)) return;
      const days = week.videos.map((v, d) => (v != null ? d : null)).filter((d) => d != null);
      const after = days.find((d) => d > state.day);
      dispatch({ type: 'SET_DAY', day: after != null ? after : days[0] });
    };

    let body;
    if (state.view === 'mes') {
      body = html`<${MonthView} desk=${desk} state=${state} month=${month} onMonth=${setMonth} onPick=${pickDay} onJump=${jumpWaiting}
        onSoon=${() => showToast({ icon: 'clapperboard', text: RR.RENEW.soonToast })} />`;
    } else if (!stats.total) {
      body = html`<${EmptyState} icon="clapperboard" title="Reels en producción" body="Los reels de esta semana todavía se están creando. Te avisaremos cuando estén listos para revisar." />`;
    } else if (video.status === 'empty') {
      body = html`<${EmptyState} icon="calendar-xmark" title=${`Sin reel el ${RR.DAY_LONG[state.day]}`} body="No hay reel programado para este día. Elige otro día de la semana para seguir revisando." />`;
    } else {
      // desktop: only "Aprobar reel" + trash sit under the picture (inside the reel column); the other states are in the side panel
      const bar = html`<${BottomBar} video=${video} approving=${approving}
          onApprove=${approve}
          onUndoApprove=${() => dispatch({ type: 'UNAPPROVE', key: video.key })}
          onDiscard=${() => { setRedoReason(''); setConfirmDiscard(true); }}
          onRestore=${() => dispatch({ type: 'RESTORE', key: video.key })}
          onOpenChanges=${() => openChanges(video)}
          onOpenReason=${() => setReasonSheet(true)}
          onNext=${onNext} />`;
      body = html`
        <${Player} key=${video.key} video=${video} videoRef=${videoRef} autoPlay=${navigated.current}
          actions=${desk ? bar : null} slideClass=${desk ? slideRef.current.vslide : ''} pinMode=${reelPinMode} holdAt=${draftReelPin ? draftReelPin.t : null} />
        ${!desk && bar}`;
    }

    /* The desktop side panel is built here because its buttons need this screen's
       approve / discard. It is ALWAYS on screen in "Reels" so the layout never jumps. Per state:
       nothing logged -> "Pedir cambios" (Aprobar + trash stay under the picture); approved -> green check + Deshacer; redo -> trash + Deshacer;
       sent to the team -> read only. */
    if (renewOpen && state.view === 'semana') body = html`<${RenewPage} />`;
    let panel = null;
    if (desk && renewOpen && state.view === 'semana') {
      // the side panel stays on screen on the Renovación page, otherwise the top bar (toggle, arrows) jumps
      panel = html`<${RR.PanelWrap}><${RR.PanelEmpty} icon="clapperboard" title=${RR.RENEW.panelTitle} body=${RR.RENEW.panelBody} /><//>`;
    } else if (desk) {
      const pv = video;
      const undoOk = () => dispatch({ type: 'UNAPPROVE', key: pv.key });
      let inner;
      // "Mes": the panel previews the highlighted day's reel (always the same one as the highlighted tile)
      if (state.view === 'mes') {
        inner = !stats.total || !pv.key
          ? (!stats.total ? html`<${RR.PanelEmpty} icon="clapperboard" title=${RR.IDLE.producing(RR.MONTH_LONG[RR.weekDate(state.weekIdx, state.day).getMonth()])}
              body=${week.delivery ? RR.IDLE.deliveryKnown(week.delivery) : RR.IDLE.deliveryUnknown} />`
            : html`<${RR.PanelEmpty} icon="calendar-xmark" title="Sin reel este día" body=${RR.IDLE.pick} />`)
          : html`<${RR.MonthPreview} key=${pv.key} video=${pv} onAsk=${askChanges} onDiscard=${() => { setRedoReason(''); setConfirmDiscard(true); }}
              onApprove=${() => { dispatch({ type: 'APPROVE', key: pv.key }); showToast({ icon: 'check', text: `Reel ${dayName(pv.day)} aprobado`, action: 'Deshacer', onAction: () => dispatch({ type: 'UNAPPROVE', key: pv.key }) }); }}
              onUndoApprove=${undoOk} onRestore=${() => dispatch({ type: 'RESTORE', key: pv.key })} />`;
      } else if (!pv) inner = html`<${RR.PanelEmpty} icon="hand-pointer" title="Selecciona un reel" body=${RR.IDLE.pick} />`;
      else if (!pv.key) inner = !stats.total
        ? html`<${RR.PanelEmpty} icon="clapperboard" title=${RR.IDLE.producing(RR.MONTH_LONG[RR.weekDate(state.weekIdx, state.day).getMonth()])}
            body=${week.delivery ? RR.IDLE.deliveryKnown(week.delivery) : RR.IDLE.deliveryUnknown} />`
        : html`<${RR.PanelEmpty} icon="calendar-xmark" title="Sin reel este día" body=${RR.IDLE.pick} />`;
      else if (pv.status === 'discarded') inner = html`<${RR.RedoPanel} key=${pv.key + (pv.redoReason || '')} meta=${pv} reason=${pv.redoReason} editable=${!pv.locked} noun="reel"
        onUndo=${pv.locked ? null : () => dispatch({ type: 'RESTORE', key: pv.key })}
        onSave=${(val) => dispatch({ type: 'DISCARD', key: pv.key, reason: val })} />`;
      else if (pv.comments.length === 0 && (pv.locked || pv.status === 'approved')) {
        inner = pv.status === 'approved'
          ? html`<${RR.PanelEmpty} icon="check" tone="ok" title=${pv.locked ? 'Aprobado y enviado al equipo' : 'Reel aprobado'} body=${pv.locked ? null : 'Deshaz la aprobación para pedir cambios.'}>
              ${!pv.locked && html`<${Button} variant="secondary" onClick=${undoOk}><${Icon} name="rotate-left" />Deshacer<//>`}<//>`
          : html`<${RR.PanelEmpty} icon="lock" title="Este reel ya se envió al equipo" />`;
      } else {
        // title-row buttons: only an approved reel that still lists changes (green check + Deshacer)
        const headerAction = pv.locked ? null
          : pv.status === 'approved' ? html`<${RR.PanelApproved} label="Reel aprobado" onUndo=${undoOk} />`
          : null;
        // + the highlight shared with the player (pinFocus) (the click-to-comment lives in Player)
        inner = html`<${RR.ChangesScreen} key=${pv.key} panel=${true} videoRef=${videoRef} video=${pv} dispatch=${dispatch} headerAction=${headerAction} onClose=${() => {}}
          pinFocus=${pinFocus} />`;
      }
      panel = html`<${RR.PanelWrap} stage=${state.view === 'mes'}>${inner}<//>`;   // Mes: the panel has the stage's surface
    }

    const semana = state.view === 'semana';
    const split = desk;   // Semana and Mes share the left column (the controls never move); in Mes it lists the reels waiting for approval
    const area = html`<div class=${cx('relative flex min-h-0 flex-1 overflow-hidden', desk && state.view === 'semana' && 'rr-desk-wrap')}>
        <div key=${state.view === 'mes' ? 'mes' : state.view + pos} class=${cx('flex min-h-0 w-full flex-1 flex-col', slideRef.current.slide)}>${body}</div>
      </div>`;
    return html`<${React.Fragment}><div class="flex h-full flex-col">
      ${/* desktop has no hamburger header: the toggle moves into the top row (WeekRow), and "Mes" gets a row with just the toggle */''}
      ${desk
        ? html`<h1 class="sr-only">Reels</h1>`
        : html`<${Header} dot=${RR.designsPending(state) > 0} view=${state.view} onView=${setView} onMenu=${openMenu} />`}
      ${semana && !split && html`
        ${!desk && html`<${WeekRow} state=${state} dispatch=${dispatch} onSummary=${openSummary} renewOpen=${renewOpen} setRenewOpen=${setRenewOpen} />`}
        ${!renewOpen && html`<${DayStrip} desk=${desk} state=${state} dispatch=${dispatch} onRenew=${() => setRenewOpen(true)} />`}`}
      ${/* desktop Semana = two columns: week controls + day list on the left, the reel on the right */''}
      ${split ? html`<div class="rr-split">
        <${RR.SideCol} label=${semana ? 'Días de la semana' : 'Reels por aprobar del mes'} badge=${semana
          ? [...stats.approved, ...stats.changes, ...stats.discarded, ...stats.pending].filter((d) => RR.needsDecision(RR.getVideo(state, state.weekIdx, d))).length
          : monthBadge(state, month).count}>
          ${semana
            ? html`<${WeekRow} desk=${true} side=${true} onView=${setView} state=${state} dispatch=${dispatch} onSummary=${openSummary} onJump=${jumpWaiting} renewOpen=${renewOpen} setRenewOpen=${setRenewOpen} />
              ${!renewOpen && html`<${DayStrip} desk=${true} list=${true} state=${state} dispatch=${dispatch} onRenew=${() => setRenewOpen(true)} />`}`
            : html`<div class="rr-side-head"><div class="flex items-center justify-between gap-2"><${ViewToggle} view=${state.view} onView=${setView} />${/* "Hoy" only when the month on screen is not today's month */''}${month !== RR.monthOf(RR.todayPos().weekIdx, RR.todayPos().day) && html`<${HoyButton} onClick=${goToday} />`}</div>${monthNav(month, setMonth, state)}
                ${monthPill(monthBadge(state, month), jumpWaiting, 'inline-flex h-8 items-center rounded-full bg-surface-2 px-3 text-[13px] font-medium', true)}</div>
              ${/* a heading so it is clear this list is filtered (only reels waiting), unlike Semana's full week */''}
              ${/* with nothing waiting, only the status line stays ("Todo revisado" ...): no heading + "Nada por aprobar" repeating it */''}
              ${monthBadge(state, month).count > 0 && html`<p class="rr-list-title">Por aprobar este mes</p>
              <${MonthWaitingList} state=${state} month=${month} onPick=${pickDay} />`}`}
        <//>
        <div class=${cx('relative flex min-h-0 min-w-0 flex-1 overflow-hidden', semana && 'rr-desk-wrap')}>
          <div key=${semana ? state.view + pos : 'mes'} class=${cx('flex min-h-0 w-full flex-1 flex-col', !semana && slideRef.current.slide)}>${body}</div>
        </div>
      </div>` : area}
      ${/* "Descartar" means the team redoes the reel from scratch. Wording lives in RR.REDO (data.js). */''}
      ${/* The "Rehacer reel" button is white (variant inverse), not green: green means "approve / go". */''}
      ${confirmDiscard && html`<${RR.Dialog}
        title=${RR.REDO.title}
        body=${RR.REDO.body}
        extra=${html`<div class="mt-4">
          <label for="redo-reason" class="mb-1.5 block text-[14px] font-medium">${RR.REDO.reasonLabel}</label>
          <textarea id="redo-reason" rows="3" value=${redoReason} onChange=${(e) => setRedoReason(e.target.value)} placeholder=${RR.REDO.reasonHint}
            class="block w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-[16px] leading-6 text-foreground outline-none placeholder:text-muted focus:border-foreground/60"></textarea>
        </div>`}
        onClose=${() => setConfirmDiscard(false)}
        actions=${[
          { label: 'Cancelar', variant: 'secondary', onClick: () => setConfirmDiscard(false) },
          { label: RR.REDO.confirm, variant: 'inverse', onClick: () => { setConfirmDiscard(false); dispatch({ type: 'DISCARD', key: video.key, reason: redoReason.trim() }); } },
        ]} />`}
      ${/* reason sheet. Editable until the week is sent; read-only after that. */''}
      ${reasonSheet && video.status === 'discarded' && html`<${RedoReasonSheet}
        reason=${video.redoReason} editable=${!video.locked}
        onClose=${() => setReasonSheet(false)}
        onSave=${(val) => { setReasonSheet(false); dispatch({ type: 'DISCARD', key: video.key, reason: val }); }} />`}
    </div>${panel}<//>`;
  };
})();
