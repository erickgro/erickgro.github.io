/* =====================================================================
   SCREEN 1 — MAIN VIDEO PLAYER VIEW
   Header, week navigation, day thumbnails, video player and the
   bottom action bar (states A to E from the brief).
   ===================================================================== */
(function () {
  const { useState, useRef, useEffect } = React;
  const { html, cx, Icon, Button, IconButton } = RR;

  /* ---------- Header: menu + title + Semana/Mes toggle ---------- */
  function Header({ view, onView, onMenu }) {
    return html`<header class="flex items-center justify-between px-3 pt-2 pb-1">
      <div class="flex items-center">
        <button type="button" onClick=${onMenu} aria-label="Abrir menú" class="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2">
          <${Icon} name="bars" class="text-[18px]" />
          <span class="absolute right-2 top-2.5 h-2 w-2 rounded-full bg-foreground ring-2 ring-background"></span>
        </button>
        <h1 class="ml-1 text-[22px] font-semibold tracking-tight">Reels</h1>
      </div>
      <div role="tablist" class="flex rounded-xl bg-surface-2 p-1">
        ${[['semana', 'Semana'], ['mes', 'Mes']].map(([id, label]) => html`
          <button key=${id} type="button" role="tab" aria-selected=${view === id} onClick=${() => onView(id)}
            class=${cx('h-9 rounded-lg px-3.5 text-[14px] font-medium transition-colors', view === id ? 'bg-background text-foreground' : 'text-muted')}>${label}</button>`)}
      </div>
    </header>`;
  }

  /* ---------- Status badge + week navigation ---------- */
  function WeekRow({ state, dispatch, onSummary }) {
    const week = RR.WEEKS[state.weekIdx];
    const stats = RR.weekStats(state, state.weekIdx);
    const submitted = state.weeks[week.id].submitted;
    const go = (dir) => {
      const weekIdx = state.weekIdx + dir;
      const w = RR.WEEKS[weekIdx];
      let day = w.videos.findIndex((v, d) => v != null && RR.isPending(RR.getVideo(state, weekIdx, d).status));
      if (day < 0) day = Math.max(0, w.videos.findIndex((v) => v != null));
      dispatch({ type: 'SET_WEEK', weekIdx, day });
    };
    let badge;
    if (!stats.total) badge = 'Sin reels esta semana';
    else if (submitted) badge = html`<${Icon} name="lock" class="mr-1.5 text-[11px]" />Revisión enviada`;
    else badge = `${stats.approved.length} de ${stats.total} reels aprobados`;
    return html`<div class="flex items-center justify-between px-4 py-1.5">
      <button type="button" onClick=${onSummary} disabled=${!stats.total}
        class="inline-flex h-8 items-center rounded-full bg-surface-2 px-3 text-[13px] font-medium disabled:opacity-60">${badge}</button>
      <div class="flex items-center">
        <${IconButton} icon="chevron-left" label="Semana anterior" disabled=${state.weekIdx === 0} onClick=${() => go(-1)} class="disabled:opacity-30" />
        <span class="min-w-[92px] text-center text-[15px] font-semibold">${week.label}</span>
        <${IconButton} icon="chevron-right" label="Semana siguiente" disabled=${state.weekIdx === RR.WEEKS.length - 1} onClick=${() => go(1)} class="disabled:opacity-30" />
      </div>
    </div>`;
  }

  /* ---------- Day thumbnails with status icons ---------- */
  /* Solid icons with a border in the page-background colour (see .status-glyph in theme.css).
     "under" is the shape drawn behind to make the border and fill any holes. */
  const STATUS_ICON = {
    approved: { icon: 'circle-check', under: 'circle', cls: 'text-foreground' },
    changes: { icon: 'comment', under: 'comment', cls: 'text-foreground' },
    discarded: { icon: 'trash-can', under: 'trash-can', cls: 'text-danger' },
    locked: { icon: 'lock', under: 'lock', cls: 'text-foreground' },
  };
  function StatusGlyph({ icon, under, cls }) {
    return html`<span class="status-glyph pointer-events-none absolute left-1/2 top-[-2px] h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-[16px]">
      <${Icon} name=${under} class="sg-under" />
      <${Icon} name=${icon} class=${cx('sg-over', cls)} />
    </span>`;
  }
  /* Thumbnail locked to a 3:4 box. Shows a placeholder when there's no video
     or the image hasn't loaded, so it never looks like a broken gap. */
  function Thumb({ src, dim, emptyIcon = 'calendar-xmark' }) {
    const [failed, setFailed] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const showImg = src && !failed;
    return html`<div class="absolute inset-0 overflow-hidden rounded-lg">
      ${(!showImg || !loaded) && html`<div class=${cx('absolute inset-0 flex items-center justify-center rounded-lg border bg-surface/60 text-muted/60', src ? 'border-border' : 'border-dashed border-border')}>
        <${Icon} name=${src ? 'film' : emptyIcon} variant=${src ? 'solid' : emptyIcon === 'clapperboard' ? 'solid' : 'regular'} class="text-[13px]" /></div>`}
      ${showImg && html`<img src=${RR.src(src)} alt="" draggable="false" onLoad=${() => setLoaded(true)} onError=${() => setFailed(true)}
        class=${cx('absolute inset-0 h-full w-full object-cover', !loaded && 'opacity-0', dim && 'opacity-35 grayscale')} />`}
    </div>`;
  }

  function DayStrip({ state, dispatch }) {
    const week = RR.WEEKS[state.weekIdx];
    const weekEmpty = week.videos.every((v) => v == null);   // reels still in production: same icon as the empty screen
    return html`<div class="grid grid-cols-7 gap-1.5 px-3 pb-2 pt-1">
      ${week.videos.map((num, day) => {
        const v = RR.getVideo(state, state.weekIdx, day);
        const selected = state.day === day;
        let icon = STATUS_ICON[v.status];
        if (v.locked && v.status === 'changes') icon = STATUS_ICON.locked;
        return html`<button key=${day} type="button" onClick=${() => dispatch({ type: 'SET_DAY', day })}
          aria-label=${`${RR.DAY_LONG[day]} ${week.dates[day]}`} aria-current=${selected}
          class="flex min-w-0 flex-col items-center gap-1">
          <div class=${cx('relative w-full aspect-[3/4] rounded-lg', selected ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : '')}>
            <${Thumb} src=${num != null ? v.media.poster : null} dim=${v.status === 'discarded'} emptyIcon=${weekEmpty ? 'clapperboard' : 'calendar-xmark'} />
            ${icon && html`<${StatusGlyph} ...${icon} />`}
            ${v.status === 'new' && html`<span class="absolute left-1/2 top-[-2px] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ring-2 ring-background" aria-label="Nuevo"></span>`}
          </div>
          <span class=${cx('text-[12px] leading-none whitespace-nowrap', selected ? 'font-semibold text-foreground' : 'text-muted')}>
            ${RR.DAY_SHORT[day]} ${week.dates[day]}</span>
        </button>`;
      })}
    </div>`;
  }

  /* ---------- Video player ---------- */
  function Player({ video, videoRef, autoPlay, onSeen }) {
    const ref = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [t, setT] = useState(0);
    const [dur, setDur] = useState(0);
    const prefs = RR.playerPrefs;
    const [muted, setMuted] = useState(prefs.muted);   // starts the way the viewer last left it
    const setRef = (el) => { ref.current = el; if (videoRef) videoRef.current = el; RR.lockVideo(el); if (el) el.muted = prefs.muted; };
    // The "new" dot goes away only after 3 seconds of real playback
    const watch = RR.useWatchTimer(!video.seen && !video.locked, onSeen);

    // After sliding to a new reel, start playing it ~500ms later
    useEffect(() => {
      if (!autoPlay || prefs.paused) return;   // a manual pause is remembered
      const tm = setTimeout(() => {
        const v = ref.current; if (!v) return;
        v.play().catch(() => { v.muted = true; setMuted(true); v.play().catch(() => {}); });
      }, 500);
      return () => clearTimeout(tm);
    }, []);

    // Manual play / pause is remembered for the next reels (automatic pauses are not)
    const toggle = () => {
      const v = ref.current; if (!v) return;
      if (v.paused) { prefs.paused = false; v.play().catch(() => {}); } else { prefs.paused = true; v.pause(); }
    };
    const seek = (s) => { if (ref.current) { ref.current.currentTime = s; setT(s); } };
    const fullscreen = () => {
      const v = ref.current; if (!v) return;
      if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    };
    const pct = dur ? (t / dur) * 100 : 0;
    const markers = (video.comments || []).filter((c) => c.time != null);

    return html`<div class="flex min-h-0 flex-1 flex-col bg-player">
      <div class="flex min-h-0 flex-1 items-center justify-center px-4 pt-3">
        <div class="relative h-full max-w-full aspect-[9/16] overflow-hidden rounded-xl bg-surface" onClick=${toggle}>
          <video ref=${setRef} src=${RR.src(video.media.file)} poster=${RR.src(video.media.poster)}
            playsInline=${true} preload="metadata" class="h-full w-full object-contain"
            onPlay=${() => setPlaying(true)} onPause=${() => setPlaying(false)} onEnded=${() => setPlaying(false)}
            onTimeUpdate=${(e) => { setT(e.target.currentTime); watch(e.target); }} onLoadedMetadata=${(e) => setDur(e.target.duration)}></video>
          ${!playing && html`<span class="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white">
            <${Icon} name="play" class="ml-1 text-xl" /></span>`}
        </div>
      </div>
      <div class="px-5 pb-2 pt-3">
        <div class="relative">
          ${markers.map((c) => html`<button key=${c.id} type="button" aria-label=${`Comentario en ${RR.formatTime(c.time)}`}
            onClick=${() => seek(c.time)} style=${{ left: `${dur ? (c.time / dur) * 100 : 0}%` }}
            class="absolute -top-5 -translate-x-1/2 text-[13px] text-foreground"><${Icon} name="comment" /></button>`)}
          <input type="range" class="scrubber" min="0" max=${dur || 0} step="0.05" value=${t} style=${{ '--pct': pct + '%' }}
            aria-label="Posición del video" onChange=${(e) => seek(parseFloat(e.target.value))} />
        </div>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1">
            <${IconButton} icon=${playing ? 'pause' : 'play'} label=${playing ? 'Pausar' : 'Reproducir'} onClick=${toggle} class="-ml-3" />
            <span class="font-mono text-[13px]">${RR.formatTime(t)}<span class="text-muted"> / ${RR.formatTime(dur)}</span></span>
          </div>
          <div class="flex items-center">
            <${IconButton} icon=${muted ? 'volume-xmark' : 'volume-high'} label=${muted ? 'Activar sonido' : 'Silenciar'}
              onClick=${() => { const m = !muted; prefs.muted = m; setMuted(m); if (ref.current) ref.current.muted = m; }} />
            <${IconButton} icon="expand" label="Pantalla completa" onClick=${fullscreen} class="-mr-3" />
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Empty placeholders ---------- */
  function EmptyState({ icon, title, body }) {
    return html`<div class="flex min-h-0 flex-1 flex-col items-center justify-center bg-player px-10 text-center">
      <span class="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-muted"><${Icon} name=${icon} class="text-xl" /></span>
      <h2 class="text-[17px] font-semibold">${title}</h2>
      <p class="mt-2 max-w-[30ch] text-[15px] leading-relaxed text-muted">${body}</p>
    </div>`;
  }

  /* ---------- Bottom bar (states A–E) ---------- */
  function BottomBar({ video, approving, onApprove, onUndoApprove, onDiscard, onRestore, onOpenChanges, onNext }) {
    const n = video.comments.length;
    const wrap = (children) => html`<div class="flex items-center gap-2 border-t border-border bg-background px-4 py-3">${children}</div>`;
    const calm = (icon, text, action) => wrap(html`
      <p class="flex flex-1 items-center gap-2 text-[15px] font-medium"><${Icon} name=${icon} class="text-muted" />${text}</p>
      ${action}`);

    // State E: week already sent to the team (read-only)
    if (video.locked) {
      if (video.status === 'approved') return calm('check', 'Aprobado y enviado al equipo');
      if (video.status === 'discarded') return calm('trash-can', 'Descartado de este lote');
      return wrap(html`
        <p class="flex min-w-0 flex-1 items-center gap-2 text-[14px] font-medium leading-tight"><${Icon} name="lock" class="shrink-0 text-muted" /><span>En edición por el equipo</span></p>
        ${n > 0 && html`<${Button} variant="secondary" class="shrink-0 px-3 text-[14px]" onClick=${onOpenChanges}>Ver cambios enviados (${n})<//>`}`);
    }
    // State D: discarded
    if (video.status === 'discarded') {
      return calm('trash-can', 'Video descartado', html`<${Button} variant="secondary" onClick=${onRestore}><${Icon} name="rotate-left" />Restaurar<//>`);
    }
    // State C: approved
    if (video.status === 'approved' && !approving) {
      return calm('check', 'Video aprobado', html`<${Button} variant="secondary" onClick=${onUndoApprove}><${Icon} name="rotate-left" />Deshacer<//>`);
    }
    // State B: has comments
    if (n > 0) {
      return wrap(html`
        <button type="button" onClick=${onOpenChanges}
          class="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-border bg-surface px-4 text-left text-[15px] text-muted hover:bg-surface-2">
          <${Icon} name="comment" variant="regular" /><span class="flex-1 truncate">Ver cambios</span>
          <span class="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-surface-2 px-1.5 text-xs font-semibold text-foreground">${n}</span>
        </button>
        <${Button} onClick=${onNext}>Siguiente <${Icon} name="arrow-right" /><//>`);
    }
    // State A: nothing logged yet
    return wrap(html`
      <button type="button" onClick=${onOpenChanges}
        class="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-border bg-surface px-4 text-left text-[15px] text-muted hover:bg-surface-2">
        <${Icon} name="comment" variant="regular" /><span class="truncate">Pedir cambios</span>
      </button>
      <${Button} variant=${approving ? 'success' : 'primary'} onClick=${approving ? undefined : onApprove} class="min-w-[124px]">
        <${Icon} name="check" />${approving ? 'Aprobado' : 'Aprobar'}
      <//>
      <button type="button" onClick=${onDiscard} aria-label="Descartar video"
        class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border hover:bg-surface-2">
        <${Icon} name="trash-can" variant="regular" class="text-[17px]" />
      </button>`);
  }

  /* ---------- Screen 1 ---------- */
  RR.MainScreen = function MainScreen({ state, dispatch, showToast, openChanges, changesOpen, openSummary, openMenu, videoRef }) {
    const [approving, setApproving] = useState(false);
    const [confirmDiscard, setConfirmDiscard] = useState(false);
    const stateRef = useRef(state);
    stateRef.current = state;

    const week = RR.WEEKS[state.weekIdx];
    const video = RR.getVideo(state, state.weekIdx, state.day);
    const stats = RR.weekStats(state, state.weekIdx);
    const dayName = (d) => `del ${RR.DAY_LONG[d]}`;

    // Reset the approve animation when switching videos
    useEffect(() => { setApproving(false); }, [video.key]);

    /* Slide direction: compare the new position with the previous one */
    const pos = state.weekIdx * 7 + state.day;
    const prevPos = useRef(pos);
    const navigated = useRef(false);
    let slide = '';
    if (pos !== prevPos.current) { navigated.current = true; slide = pos > prevPos.current ? 'reel-from-right' : 'reel-from-left'; }
    useEffect(() => { prevPos.current = pos; }, [pos]);
    const slideRef = useRef({ pos, slide });
    if (slideRef.current.pos !== pos) slideRef.current = { pos, slide };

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
      if (toast) showToast({ ...toast, sub: next && next.skipped ? 'Saltando videos ya revisados' : toast.sub });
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
          icon: 'check', text: `Video ${dayName(day)} aprobado`, action: 'Deshacer',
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
      body = html`<${EmptyState} icon="calendar" title="Vista mensual" body="Muy pronto podrás ver todos los reels del mes en un calendario. Por ahora, revisa semana por semana." />`;
    } else if (!stats.total) {
      body = html`<${EmptyState} icon="clapperboard" title="Reels en producción" body="Los videos de esta semana todavía se están creando. Te avisaremos cuando estén listos para revisar." />`;
    } else if (video.status === 'empty') {
      body = html`<${EmptyState} icon="calendar-xmark" title=${`Sin reel el ${RR.DAY_LONG[state.day]}`} body="No hay video programado para este día. Elige otro día de la semana para seguir revisando." />`;
    } else {
      body = html`
        <${Player} key=${video.key} video=${video} videoRef=${videoRef} autoPlay=${navigated.current}
          onSeen=${() => dispatch({ type: 'MARK_SEEN', key: video.key })} />
        <${BottomBar} video=${video} approving=${approving}
          onApprove=${approve}
          onUndoApprove=${() => dispatch({ type: 'UNAPPROVE', key: video.key })}
          onDiscard=${() => setConfirmDiscard(true)}
          onRestore=${() => dispatch({ type: 'RESTORE', key: video.key })}
          onOpenChanges=${() => openChanges(video)}
          onNext=${onNext} />`;
    }

    return html`<div class="flex h-full flex-col">
      <${Header} view=${state.view} onView=${(v) => dispatch({ type: 'SET_VIEW', view: v })} onMenu=${openMenu} />
      ${state.view === 'semana' && html`
        <${WeekRow} state=${state} dispatch=${dispatch} onSummary=${openSummary} />
        <${DayStrip} state=${state} dispatch=${dispatch} />`}
      <div class="relative flex min-h-0 flex-1 overflow-hidden">
        <div key=${state.view + pos} class=${cx('flex min-h-0 w-full flex-1 flex-col', state.view === 'semana' && slideRef.current.slide)}>${body}</div>
      </div>
      ${confirmDiscard && html`<${RR.Dialog}
        title="¿Descartar este video?"
        body="Lo sacaremos del lote de esta semana y el equipo no trabajará en él. Puedes restaurarlo mientras no envíes tu revisión."
        onClose=${() => setConfirmDiscard(false)}
        actions=${[
          { label: 'Cancelar', variant: 'secondary', onClick: () => setConfirmDiscard(false) },
          { label: 'Descartar video', variant: 'danger', onClick: () => { setConfirmDiscard(false); dispatch({ type: 'DISCARD', key: video.key }); } },
        ]} />`}
    </div>`;
  };
})();
