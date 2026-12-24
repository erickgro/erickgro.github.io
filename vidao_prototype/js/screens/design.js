/* =====================================================================
   "DISEÑO" SECTION
   A library of the client's design assets (posters, banners, business cards...) and a "Por aprobar" tab
   where new designs are reviewed. The review reuses the reels patterns on purpose (same bottom bar states,
   same "Pedir cambios" look), without video: a design is a still image.
   Content (names, sizes, chips, images) lives in js/data.js → "DISEÑO" SECTION.
   - RR.DesignScreen   the section itself: header, tabs, chips, grid
   - DesignDetail      tap a design in the library: big image (tap to zoom, swipe to the next one) + details
   - DesignReview      tap a design in "Por aprobar": Aprobar / Pedir cambios / Rehacer, like a reel
   - DesignChanges     "Pedir cambios" for a design: written comments, optionally with a pin (no element chips, no time)
   ===================================================================== */
(function () {
  const { useState, useRef, useEffect } = React;
  const { html, cx, Icon, Button, IconButton } = RR;

  const tabLabel = (id) => (RR.DESIGN_TABS.find((t) => t.id === id) || {}).label;
  const chipLabel = (tab, id) => ((RR.DESIGN_CHIPS[tab] || []).find((c) => c.id === id) || {}).label;
  const metaLine = (d) => [d.format, d.size, chipLabel(d.tab, d.cat)].filter(Boolean).join(' · ');
  // "Aprobado hace 2 h" / "Aprobado ayer" / "Aprobado el 7 de noviembre"
  const approvedText = (d) => (d.approvedAt ? `Aprobado ${RR.dateStamp(d.approvedAt)}` : 'Aprobado recientemente');

  /* Library of one tab: designs approved in "Por aprobar" first (newest), then the rest from RR.DESIGNS */
  // each design carries approvedAt (a time), for the "Aprobado …" line
  RR.designLibrary = (state, tab) => [
    ...RR.DESIGN_REVIEW.filter((d) => d.tab === tab && state.designs[d.id] && state.designs[d.id].approved)
      .map((d) => ({ ...d, approvedAt: state.designs[d.id].approvedAt })).sort((a, b) => (b.approvedAt || 0) - (a.approvedAt || 0)),
    ...RR.DESIGNS.filter((d) => d.tab === tab).map((d) => ({ ...d, approvedAt: RR.agoToTime(d.approvedAgo) })),
  ];

  /* ---------- Swipe + zoom image (shared by the detail screen and the review) ----------
     - Not zoomed: left / right swipe = next / previous design (the image follows the finger).
     - Tap, or the round button: zoom to 2.5× on that spot / zoom back out. The button shows "+" or "−" so zooming out
     is never hidden behind a gesture.
     - Pinch with two fingers: zoom anywhere between 1× and 4× around the fingers; letting go near 1× snaps back.
     - Zoomed: one finger drags the image around (it can't be dragged past its own edges).
     The parent only knows "zoomed or not" (for the phone's Back key: it zooms out first). */
  const Z_TAP = 2.5, Z_MAX = 4;
  const NO_ZOOM = { s: 1, x: 0, y: 0 };
  /* Desktop "Por aprobar" while the panel accepts changes (onPick / onBlank set; zoom stays on the +/− button, zoomed in a drag still moves the image):
     with onPick, a click without dragging (any length) calls onPick(clientX, clientY) and the picture wears the pin cursor (.is-pinning); with only
     onBlank() it lets go of the selection; with neither it zooms, as on the phone. The <img> carries data-rr-media so the pin layer (js/pins.js)
     can find it. */
  function SwipeImage({ src, alt, onPrev, onNext, zoomed, setZoomed, onPick = null, onBlank = null }) {
    const [view, setViewRaw] = useState(NO_ZOOM);   // scale + offset from the centre, in px
    const [drag, setDrag] = useState(null);         // swipe to the next design: { dx }
    const [live, setLive] = useState(false);        // a finger is moving the image: no easing
    const [grabbing, setGrabbing] = useState(false);   // past the drag threshold: the closed-hand cursor
    const boxRef = useRef(null);
    const g = useRef({ pts: new Map(), start: null });   // gesture bookkeeping (not drawn)

    // Keep the offset inside the image's own edges (approximated by the box: the image fills it on one side)
    const clamp = (v) => {
      const el = boxRef.current;
      if (!el || v.s <= 1) return NO_ZOOM;
      const mx = ((v.s - 1) * el.clientWidth) / 2, my = ((v.s - 1) * el.clientHeight) / 2;
      return { s: v.s, x: Math.max(-mx, Math.min(mx, v.x)), y: Math.max(-my, Math.min(my, v.y)) };
    };
    const setView = (v) => { const c = clamp(v); setViewRaw(c); if ((c.s > 1) !== zoomed) setZoomed(c.s > 1); };
    // The parent zoomed out (Back key, another design): follow it
    useEffect(() => { if (!zoomed && view.s > 1) setViewRaw(NO_ZOOM); }, [zoomed]);
    // A point on screen, relative to the centre of the box
    const rel = (p) => { const r = boxRef.current.getBoundingClientRect(); return { x: p.x - r.left - r.width / 2, y: p.y - r.top - r.height / 2 }; };
    const zoomAt = (p, s) => { const c = rel(p); setView({ s, x: c.x - ((c.x - view.x) / view.s) * s, y: c.y - ((c.y - view.y) / view.s) * s }); };

    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;   // a right / middle click never zooms or marks a point
      e.currentTarget.setPointerCapture(e.pointerId);
      const pts = g.current.pts;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const list = [...pts.values()];
      if (list.length === 2) {
        const mid = { x: (list[0].x + list[1].x) / 2, y: (list[0].y + list[1].y) / 2 };
        g.current.start = { pinch: true, dist: Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y), mid: rel(mid), view };
        setDrag(null);
      } else if (list.length === 1) {
        g.current.start = { x: e.clientX, y: e.clientY, t: Date.now(), view, axis: null, moved: false };
      }
      setLive(true);
    };
    const onMove = (e) => {
      const pts = g.current.pts, st = g.current.start;
      if (!pts.has(e.pointerId) || !st) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const list = [...pts.values()];
      if (st.pinch && list.length >= 2) {
        const dist = Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y);
        const mid = rel({ x: (list[0].x + list[1].x) / 2, y: (list[0].y + list[1].y) / 2 });
        const s = Math.max(1, Math.min(Z_MAX, st.view.s * (dist / st.dist)));
        // The spot that was under the fingers stays under the fingers
        setView({ s, x: mid.x - ((st.mid.x - st.view.x) / st.view.s) * s, y: mid.y - ((st.mid.y - st.view.y) / st.view.s) * s });
        return;
      }
      if (st.pinch) return;
      const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) { st.moved = true; setGrabbing(true); }
      if (st.view.s > 1) { setView({ ...st.view, x: st.view.x + dx, y: st.view.y + dy }); return; }   // pan
      if (!st.axis && st.moved) st.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      // No design on that side: the image only moves a little (rubber band)
      const blocked = (dx > 0 && !onPrev) || (dx < 0 && !onNext);
      if (st.axis === 'x') setDrag({ dx: blocked ? dx / 4 : dx });
    };
    const onUp = (e) => {
      const pts = g.current.pts, st = g.current.start;
      pts.delete(e.pointerId);
      setGrabbing(false);
      if (!st) return;
      if (st.pinch) {
        // One finger left after a pinch: wait for it to lift; then snap back if it ended close to 1×
        if (pts.size === 0) { g.current.start = null; setLive(false); if (view.s < 1.1) setView(NO_ZOOM); }
        return;
      }
      g.current.start = null; setLive(false);
      if (drag && drag.dx < -60 && onNext) onNext();
      else if (drag && drag.dx > 60 && onPrev) onPrev();
      else if (!st.moved && onPick) onPick(e.clientX, e.clientY);   // any click length (a mouse click can be slow)
      else if (!st.moved && onBlank) onBlank();
      else if (!st.moved && Date.now() - st.t < 400) {
        if (view.s > 1) setView(NO_ZOOM); else zoomAt({ x: e.clientX, y: e.clientY }, Z_TAP);
      }
      setDrag(null);
    };
    const onCancel = () => { g.current.pts.clear(); g.current.start = null; setLive(false); setDrag(null); setGrabbing(false); };
    const onButton = () => {
      if (view.s > 1) { setView(NO_ZOOM); return; }
      const r = boxRef.current.getBoundingClientRect();
      zoomAt({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, Z_TAP);
    };

    const tx = view.x + (drag ? drag.dx : 0);
    return html`<div class="absolute inset-0 overflow-hidden">
      ${/* onPick: the pin cursor on the design itself, plain arrow on the empty bands (a click there only lets go) */''}
      <div ref=${boxRef} class=${cx('absolute inset-0 flex items-center justify-center p-4', grabbing && 'rr-grabbing')} style=${{ touchAction: 'none', cursor: view.s > 1 ? 'grab' : onPick || onBlank ? 'default' : 'zoom-in' }}
        onPointerDown=${onDown} onPointerMove=${onMove} onPointerUp=${onUp} onPointerCancel=${onCancel}>
        <img src=${RR.src(src)} alt=${alt} draggable="false" data-rr-media=""
          style=${{ transform: `translate(${tx}px, ${view.y}px) scale(${view.s})`, transition: live ? 'none' : 'transform 220ms ease-out' }}
          class=${cx('max-h-full max-w-full select-none rounded-lg object-contain', onPick && 'is-pinning')} />
      </div>
      ${/* A real button, "+" to zoom in and "−" to zoom out. Dark fill with a
           thin light outline and a shadow, so it stays visible over white and black designs alike. */''}
      <button type="button" onClick=${onButton} aria-label=${view.s > 1 ? 'Alejar' : 'Acercar'} data-tip=${view.s > 1 ? 'Alejar' : 'Acercar'}
        class="rr-zoom-btn absolute bottom-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-white">
        <${Icon} name=${view.s > 1 ? 'magnifying-glass-minus' : 'magnifying-glass-plus'} class="text-[16px]" />
      </button>
    </div>`;
  }

  /* Slide direction when moving to another design (same animation as the reels) */
  function useSlide(index) {
    const prev = useRef(index);
    const ref = useRef({ index, slide: '' });
    if (ref.current.index !== index) ref.current = { index, slide: index > prev.current ? 'reel-from-right' : 'reel-from-left' };
    useEffect(() => { prev.current = index; }, [index]);
    return ref.current.slide;
  }

  /* Top bar of the full-screen views: back arrow, name, "2 de 9" */
  // Optional `action` (e.g. the download button) on the right
  function TopBar({ title, index, total, onBack, action = null }) {
    return html`<div class="flex shrink-0 items-center gap-1 px-2 py-1">
      <${IconButton} icon="arrow-left" label="Volver" onClick=${onBack} />
      <h2 class="min-w-0 flex-1 truncate text-[17px] font-semibold">${title}</h2>
      ${total > 1 && html`<span class="shrink-0 pr-2 text-[14px] text-muted">${index + 1} de ${total}</span>`}
      ${action}
    </div>`;
  }

  /* ---------- Library: detail screen ---------- */
  function DesignDetail({ items, index: startIndex, onClose, showToast, page = false }) {
    const [index, setIndex] = useState(startIndex);
    const [zoomed, setZoomed] = useState(false);
    RR.useBack(true, () => (zoomed ? setZoomed(false) : onClose()));
    const slide = useSlide(index);
    const d = items[index];
    const go = (i) => { setZoomed(false); setIndex(i); };
    // desktop page: left / right arrow keys move between designs too
    useEffect(() => {
      if (!page) return undefined;
      const h = (e) => {
        if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
        if (e.key === 'ArrowLeft' && index > 0) go(index - 1);
        if (e.key === 'ArrowRight' && index < items.length - 1) go(index + 1);
      };
      window.addEventListener('keydown', h);
      return () => window.removeEventListener('keydown', h);
    }, [index]);
    /* Desktop: a dedicated page (not a modal) that covers the tabs, chips and the other designs: back arrow + the name
       as a real title, its details under it, the actions on the right, the design on a dark card. No "2 de 9" counter. */
    if (page) return html`<div class="absolute inset-0 z-30 flex flex-col bg-background slide-up">
      <div class="flex shrink-0 items-center gap-3 px-6 pb-4 pt-5">
        <${IconButton} icon="arrow-left" label="Volver" onClick=${onClose} class="-ml-2 shrink-0" />
        <div class="min-w-0 flex-1">
          <h1 class="truncate text-[22px] font-semibold leading-tight tracking-tight">${d.name}</h1>
          <p class="mt-0.5 truncate text-[14px] text-muted">${metaLine(d)} · ${approvedText(d)}</p>
        </div>
        <${Button} variant="secondary" class="shrink-0" onClick=${() => showToast({ icon: 'link', text: 'Enlace copiado' })}>
          <${Icon} name="share-nodes" />Compartir<//>
        <${Button} class="shrink-0" onClick=${() => showToast({ icon: 'download', text: 'Descargando', sub: `${d.name}.${d.format.toLowerCase()}` })}>
          <${Icon} name="download" />Descargar<//>
      </div>
      <div class="relative mx-6 mb-6 min-h-0 flex-1 overflow-hidden rounded-2xl bg-player">
        <div key=${index} class=${cx('absolute inset-0', slide)}>
          <${SwipeImage} src=${d.img} alt=${d.name} zoomed=${zoomed} setZoomed=${setZoomed}
            onPrev=${index > 0 ? () => go(index - 1) : null} onNext=${index < items.length - 1 ? () => go(index + 1) : null} />
        </div>
        ${/* previous / next arrows (hidden at the ends) */''}
        ${index > 0 && html`<button type="button" onClick=${() => go(index - 1)} aria-label="Diseño anterior" data-tip="Diseño anterior"
          class="rr-zoom-btn absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white"><${Icon} name="chevron-left" class="text-[16px]" /></button>`}
        ${index < items.length - 1 && html`<button type="button" onClick=${() => go(index + 1)} aria-label="Diseño siguiente" data-tip="Diseño siguiente"
          class="rr-zoom-btn absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white"><${Icon} name="chevron-right" class="text-[16px]" /></button>`}
      </div>
    </div>`;
    return html`<div class="rr-dmodal absolute inset-0 z-30 flex flex-col bg-background slide-up">
      <${TopBar} title=${d.name} index=${index} total=${items.length} onBack=${onClose} />
      <div class="relative min-h-0 flex-1 overflow-hidden bg-player">
        <div key=${index} class=${cx('absolute inset-0', slide)}>
          <${SwipeImage} src=${d.img} alt=${d.name} zoomed=${zoomed} setZoomed=${setZoomed}
            onPrev=${index > 0 ? () => go(index - 1) : null} onNext=${index < items.length - 1 ? () => go(index + 1) : null} />
        </div>
      </div>
      <div class="rr-bottom-bar shrink-0 border-t border-border bg-background px-4 pb-3 pt-3">
        <p class="truncate text-[15px] font-medium">${metaLine(d)}</p>
        <p class="mt-0.5 text-[13px] text-muted">${approvedText(d)}</p>
        <div class="mt-3 flex gap-2">
          ${/* No real files in the prototype: both buttons only confirm with a toast */''}
          <${Button} class="flex-1" onClick=${() => showToast({ icon: 'download', text: 'Descargando', sub: `${d.name}.${d.format.toLowerCase()}` })}>
            <${Icon} name="download" />Descargar<//>
          <${Button} variant="secondary" class="flex-1" onClick=${() => showToast({ icon: 'link', text: 'Enlace copiado' })}>
            <${Icon} name="share-nodes" />Compartir<//>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Review: bottom bar (same states as the reels' bar in js/screens/main.js) ---------- */
  function ReviewBar({ d, approving, onApprove, onUndoApprove, onDiscard, onRestore, onOpenChanges, onNext, onOpenReason, onDownload, desk = false }) {
    const n = d.comments.length;
    const wrap = (children) => html`<div class=${desk ? 'rr-dreview-actions' : 'rr-bottom-bar flex shrink-0 items-center gap-2 border-t border-border bg-background px-4 py-3'}>${children}</div>`;
    // desktop (the header): "Aprobar diseño" + trash, or "Con cambios · N" (information only); the other states are shown in the side panel (see DesignReview)
    if (desk) {
      // The download button sits in the stage's top-right corner (see DesignReview). No "regular" download icon exists in the free Font Awesome (it showed an exclamation mark): use the solid one.
      if (d.status === 'discarded' || d.status === 'approved') return null;
      if (n > 0) return wrap(html`<p class="rr-desk-requested">${RR.REEL_PIN_WORDS.changesRequested(n)}</p>`);
      return wrap(html`
        <${Button} variant=${approving ? 'success' : 'primary'} onClick=${approving ? undefined : onApprove} class="rr-approve-desk">
          <${Icon} name="check" />${approving ? 'Aprobado' : 'Aprobar diseño'}
        <//>
        <button type="button" onClick=${onDiscard} aria-label=${RR.DESIGN_WORDS.redoConfirm} data-tip=${RR.DESIGN_WORDS.redoConfirm}
          class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border hover:bg-surface-2">
          <${Icon} name="trash-can" variant="regular" class="text-[17px]" />
        </button>`);
    }
    if (d.status === 'discarded') {
      return wrap(html`
        <button type="button" onClick=${onOpenReason} class="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl text-left">
          <${Icon} name="trash-can" class="shrink-0 text-muted" />
          <span class="min-w-0 truncate text-[15px] font-medium">${RR.REDO.status}</span>
          <${Icon} name="chevron-right" class="shrink-0 text-[13px] text-muted" />
        </button>
        <${Button} variant="secondary" class="shrink-0" onClick=${onRestore}><${Icon} name="rotate-left" />Deshacer<//>`);
    }
    if (d.status === 'approved' && !approving) {
      return wrap(html`
        <p class="flex flex-1 items-center gap-2 text-[15px] font-medium"><${Icon} name="check" class="text-muted" />${RR.DESIGN_WORDS.approved}</p>
        <${Button} variant="secondary" onClick=${onUndoApprove}><${Icon} name="rotate-left" />Deshacer<//>`);
    }
    if (n > 0) {
      return wrap(html`
        <button type="button" onClick=${onOpenChanges}
          class="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-border bg-surface px-4 text-left text-[15px] text-muted hover:bg-surface-2">
          <${RR.CommentCount} n=${n} /><span class="flex-1 truncate">Ver cambios</span>
        </button>
        <${Button} onClick=${onNext}>Siguiente <${Icon} name="arrow-right" /><//>`);
    }
    return wrap(html`
      ${html`<button type="button" onClick=${onOpenChanges}
        class="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-border bg-surface px-4 text-left text-[15px] text-muted hover:bg-surface-2">
        <${RR.CommentCount} n=${0} outline=${true} muted=${true} /><span class="truncate">Pedir cambios</span>
      </button>`}
      <${Button} variant=${approving ? 'success' : 'primary'} onClick=${approving ? undefined : onApprove} class="min-w-[124px]">
        <${Icon} name="check" />${approving ? 'Aprobado' : 'Aprobar'}
      <//>
      <button type="button" onClick=${onDiscard} aria-label=${RR.DESIGN_WORDS.redoConfirm} data-tip=${RR.DESIGN_WORDS.redoConfirm}
        class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border hover:bg-surface-2">
        <${Icon} name="trash-can" variant="regular" class="text-[17px]" />
      </button>`);
  }

  /* ---------- Review: one design at a time, swipe between all designs of "Por aprobar" ---------- */
  function DesignReview({ state, dispatch, startId, onClose, showToast, onOpenChanges, inline = false }) {
    const list = RR.DESIGN_REVIEW;
    const [index, setIndex] = useState(Math.max(0, list.findIndex((d) => d.id === startId)));
    const [zoomed, setZoomed] = useState(false);
    const [approving, setApproving] = useState(false);
    const [confirmRedo, setConfirmRedo] = useState(false);
    const [redoReason, setRedoReason] = useState('');
    const [reasonSheet, setReasonSheet] = useState(false);
    const stateRef = useRef(state);
    stateRef.current = state;
    RR.useBack(!inline, () => (zoomed ? setZoomed(false) : onClose()));   // not when inline (nothing to close)
    const slide = useSlide(index);
    const d = RR.getDesign(state, list[index].id);
    /* Pins (desktop). The point not sent yet is the open box next to it: one per design in RR.designPinDrafts (js/pins.js, shared with the phone's
       "Pedir cambios", so turning an iPad keeps it), { pin, text }. A click on the design places it, here on the stage, and it is sent from here.
       Placing it is NOT a decision: nothing in the store changes, so no dot or count can move (DECISIONS.md §1, §8). */
    const drafts = RR.useDesignPinDrafts();
    const general = RR.useDesignGeneral()[d.id] || '';   // the general box's text (it lives in RR.designDrafts, js/pins.js)
    // The panel accepts changes (DesignChanges is shown, see the panel below): only then can a point be marked
    const editable = d.status !== 'discarded' && !(d.status === 'approved' && d.comments.length === 0);
    const boxDraft = inline && editable ? drafts[d.id] || null : null;
    if (inline) RR.designReviewId = d.id;   // which design the desktop page shows (read when an iPad turns, see RR.DesignScreen)
    const newPin = boxDraft ? boxDraft.pin : null;
    // + the numbers that exist, so deleting the highlighted change lets go of the highlight
    const pinFocus = RR.usePinFocus(d.comments.filter((c) => c.pin).map((c) => c.pin.n));
    /* the sent pin whose globe (text, Editar / Eliminar) was opened by a click on it; only while it stays the selected one and no point box is open */
    const [globeN, setGlobeN] = useState(null);
    const globeOpen = globeN != null && pinFocus.selN === globeN && !boxDraft;
    useEffect(() => { if (globeN != null && pinFocus.selN !== globeN) setGlobeN(null); }, [pinFocus.selN, globeN]);
    const [boxTick, setBoxTick] = useState(0);     // +1 = the cursor goes into the box (a point was just placed)
    const [leave, setLeave] = useState(null);      // the "¿Salir sin enviar tu cambio?" sheet: { mode: 'leave' | 'approve', proceed }
    const stageRef = useRef(null);
    const clipRef = useRef(null);
    const stageMedia = () => (stageRef.current ? stageRef.current.querySelector('img[data-rr-media]') : null);
    const takes = inline && editable;
    const hasBoxContent = RR.reelDraftHasContent(boxDraft);
    const hasGeneral = general.trim().length > 0;
    const hasUnsent = takes && (hasBoxContent || hasGeneral);   // something typed in either box: leaving or approving asks first
    // "Mostrar puntos": the sent pins on the picture (the point not sent yet always shows)
    const [showPins, setShowPinsRaw] = useState(RR.designPrefs.showPins !== false);
    const setShowPins = (v) => { RR.designPrefs.showPins = v; setShowPinsRaw(v); };
    useEffect(() => { pinFocus.clear(); setGlobeN(null); }, [d.id]);
    /* no box survives leaving the design or the screen on a desktop layout (a box with something in it asked first, see askLeave). Turning an
       iPad to portrait also unmounts this: the point is kept then (the cleanup reads the width itself, because the render-time layout is the old one). */
    useEffect(() => () => {
      if (inline && RR.designPinDrafts[d.id] && window.matchMedia('(min-width: 900px)').matches) RR.setDesignPinDraft(d.id, null);
    }, [d.id]);
    const closeBox = () => RR.setDesignPinDraft(d.id, null);
    /* A click (or tap) on the design marks the point there, or moves the open one with its text. On the empty bands it only lets go of the selection.
       In step 4 ("Seleccionar elemento") this is where the click picks the element under the cursor instead. */
    const pick = (clientX, clientY) => {
      const img = stageMedia();
      const map = img && RR.mediaMap(img);
      const at = map && map.toMedia(clientX, clientY);
      if (!at) { pinFocus.deselect(); return; }
      RR.primeKeyboard();   // iPad: still inside the tap (SwipeImage calls pick from pointerup), see js/ui.js
      const element = RR.demo ? RR.demo.pick(d.img, 0, at) : null;   // PORTFOLIO-DEMO hook: inert unless #demo (see AGENTS.md)
      RR.placeDesignDraft(d, { x: at.x, y: at.y, w: map.natural.w, h: map.natural.h, element });
      pinFocus.clear();
      setBoxTick((k) => k + 1);
    };
    // Esc: closes the box (discarding its point); with none open, the globe and then the selection, one step each (the globe's own edit takes the Esc first).
    // A dialog / menu / sheet open on top handles Esc first (RR.backStack marks it handled).
    useEffect(() => {
      if (!boxDraft && pinFocus.selN == null) return undefined;
      const h = (e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        if (boxDraft) closeBox();
        else if (globeOpen) setGlobeN(null);
        else {
          pinFocus.deselect();
          // the pin / label that was clicked keeps the focus, and after a key press the browser draws its focus ring: it would look still selected
          const a = document.activeElement;
          if (a && a.closest && a.closest('.rr-pin-layer, .rr-pin-badge')) a.blur();
        }
      };
      window.addEventListener('keydown', h);
      return () => window.removeEventListener('keydown', h);
    }, [!!boxDraft, d.id, pinFocus.selN != null, globeOpen]);
    // an empty box closes with any click outside it (also the zoom button; not the design, where a click moves it); one with content never closes by itself
    useEffect(() => {
      if (!boxDraft) return undefined;
      const h = (e) => {
        if (e.target && e.target.closest && e.target.closest('.rr-ctx, [data-keep-ctx], [data-pin-state="new"], .rr-dstage img.is-pinning')) return;
        const dr = RR.designPinDrafts[d.id];
        if (dr && !RR.reelDraftHasContent(dr)) RR.setDesignPinDraft(d.id, null);
      };
      document.addEventListener('pointerdown', h, true);
      return () => document.removeEventListener('pointerdown', h, true);
    }, [!!boxDraft, d.id]);
    // sends the box next to the point as one more change of this design (same rule as the general box: it needs text)
    const sendBox = () => {
      const dr = RR.designPinDrafts[d.id];
      if (!RR.reelDraftCanSend(dr)) return;
      dispatch({ type: 'D_ADD_COMMENT', id: d.id, text: dr.text.trim(), pin: dr.pin });
      RR.setDesignPinDraft(d.id, null);
    };
    // leaving (another design, tab or section) with something typed in the box: asks first (RR.pendingDraft, RR.askLeave); approving does too
    const sendBoxRef = useRef(null);
    sendBoxRef.current = sendBox;
    useEffect(() => {
      if (!inline) return undefined;
      const mine = { key: d.id, active: hasUnsent, askLeave: (proceed) => { setLeave({ mode: 'leave', proceed }); return true; } };
      RR.pendingDraft = mine;
      window.dispatchEvent(new Event('rr-pending'));
      return () => { if (RR.pendingDraft === mine) { RR.pendingDraft = null; window.dispatchEvent(new Event('rr-pending')); } };
    }, [hasUnsent, d.id, inline]);
    const sentPins = d.comments.filter((c) => c.pin).map((c) => ({ key: c.id, n: c.pin.n, x: c.pin.x, y: c.pin.y, state: 'sent' }));
    const shownSent = showPins ? sentPins : [];
    const layerPins = !inline || !editable ? [] : newPin ? [...shownSent, { key: 'new', n: newPin.n, x: newPin.x, y: newPin.y, state: 'new' }] : shownSent;
    // a change just sent, or a card's pin label picked, turns the switch back on (a pin must never vanish the moment it is added or asked for)
    const prevSent = useRef(sentPins.length);
    useEffect(() => { if (sentPins.length > prevSent.current && !showPins) setShowPins(true); prevSent.current = sentPins.length; }, [sentPins.length]);
    useEffect(() => { if (pinFocus.jump && !showPins) setShowPins(true); }, [pinFocus.jump]);
    /* Over a sent pin, as on the reels (DECISIONS §8 "A sent pin"): the hover label and the globe are RR.PointBox 'tip' / 'sent'. Deleting goes through
       the panel's own dialog (RR.panelApi, registered by DesignChanges); editing saves like the panel's "Editar". */
    const [tip, hoverTip, clearTip] = RR.usePinTip(() => setGlobeN(null));
    const hoverPin = (n) => { pinFocus.setHoverN(n); hoverTip(n); };
    RR.usePinPulse(stageRef, pinFocus.jump);
    const sentBoxFor = (n, mode) => {
      const c = d.comments.find((x) => x.pin && x.pin.n === n);
      if (!c) return null;
      return {
        mode, pin: c.pin, badge: { n }, body: c.text || '', tags: [],
        ariaLabel: RR.DESIGN_WORDS.pinLabel(n), width: mode === 'tip' ? 248 : 296, editable,
        onSave: (v) => dispatch({ type: 'D_UPDATE_COMMENT', id: d.id, commentId: c.id, text: v }),
        onDelete: () => { const api = RR.panelApi['design:' + d.id]; if (api) api.remove(c.id); },
        onClose: () => setGlobeN(null),
      };
    };
    const clickPin = (n) => {
      if (pinFocus.selN === n) { pinFocus.deselect(); return; }
      pinFocus.jumpTo(n);
      const dr = RR.designPinDrafts[d.id];
      if (!(dr && RR.reelDraftHasContent(dr))) setGlobeN(n);   // a point with text keeps its box: the globe does not open over it
    };
    // the eye button and P: hiding also closes the label and the globe
    const canTogglePins = inline && editable && (sentPins.length > 0 || !!newPin);
    const togglePins = () => { if (showPins) { setGlobeN(null); clearTip(); } setShowPins(!showPins); };
    /* P = the eye button. Its own listener, not the player's: Diseño has nothing to play, so Space, K, M and F stay as they are. */
    const toggleRef = useRef(null);
    toggleRef.current = canTogglePins ? togglePins : null;
    useEffect(() => {
      if (!inline) return undefined;
      const h = (e) => {
        if (e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || String(e.key).toLowerCase() !== 'p' || !toggleRef.current) return;
        const el = e.target;
        if (el && el.closest && (el.isContentEditable || el.closest('textarea, select, input, [contenteditable]:not([contenteditable="false"]), [role="dialog"]'))) return;
        if (document.querySelector('[aria-modal="true"]')) return;
        e.preventDefault();
        toggleRef.current();
        // a pressed key makes the browser draw the focus ring on the clicked pin / label: it would look still selected
        if (el && el.blur && el.closest && el.closest('.rr-pin-layer, .rr-pin-badge')) el.blur();
      };
      window.addEventListener('keydown', h);
      return () => window.removeEventListener('keydown', h);
    }, [inline]);

    /* The pins' pointer / keyboard model (RR.PinLayer `api`): drag or arrow keys move a point (1 %, Shift 5 %). Only x / y change. The open box's point
       lives in the draft and its box follows; a sent pin is saved once, on release (or on each arrow key), while its change can still be edited
       (same rule as the comments). Moving is not a decision (§1). */
    const pinApi = inline ? {
      movable: () => editable,
      onMove: (p, at, final) => {
        if (p.state === 'new') { RR.setDesignPinDraft(d.id, (old) => (old ? { ...old, pin: { ...old.pin, x: at.x, y: at.y } } : old)); return; }
        if (final) dispatch({ type: 'D_UPDATE_COMMENT', id: d.id, commentId: p.key, pin: at });
      },
      onOpen: () => setBoxTick((k) => k + 1),
      focusAfterDrag: true,
      onHover: hoverPin,
      loupe: () => ({ src: RR.src(d.img) }),
    } : null;
    const box = boxDraft ? {
      draft: boxDraft, focusTick: boxTick, canSend: RR.reelDraftCanSend(boxDraft),
      badge: { n: boxDraft.pin.n }, placeholder: RR.DESIGN_WORDS.boxPlaceholder, closeLabel: RR.DESIGN_WORDS.boxClose,
      ariaLabel: RR.DESIGN_WORDS.pinLabel(boxDraft.pin.n), textLabel: 'Comentario del ' + RR.DESIGN_WORDS.pinLabel(boxDraft.pin.n),
      onText: (v) => RR.patchDesignDraft(d.id, { text: v }), onSend: sendBox, onDiscard: closeBox,
    } : null;
    // the tip of a point on screen ({ out: true } while it is outside the visible part of the design, zoomed in), or null while there is nothing to measure
    const screenPoint = (pin) => {
      const img = stageMedia(), clip = clipRef.current;
      const m = img && pin && RR.mediaMap(img);
      const s = m && m.fromMedia(pin);
      if (!s || !clip) return null;
      const r = clip.getBoundingClientRect(), v = m.visible;
      const inside = s.x >= Math.max(r.left, v.left) - 0.5 && s.x <= Math.min(r.right, v.right) + 0.5 && s.y >= Math.max(r.top, v.top) - 0.5 && s.y <= Math.min(r.bottom, v.bottom) + 0.5;
      return inside ? s : { x: s.x, y: s.y, out: true };   // off the visible part (zoomed in): the box stays against the nearest edge, without its arrow
    };
    const boxPoint = () => { const cur = RR.designPinDrafts[d.id]; return cur ? screenPoint(cur.pin) : null; };
    const sentShown = (n) => layerPins.some((p) => p.n === n && p.state === 'sent');
    const tipBox = tip && sentShown(tip.n) && !(globeOpen && globeN === tip.n) ? sentBoxFor(tip.n, 'tip') : null;
    const globeBox = globeOpen && sentShown(globeN) ? sentBoxFor(globeN, 'sent') : null;
    const stripRef = useRef(null);
    // inline: keep the open design's thumbnail in view
    useEffect(() => {
      const el = inline && stripRef.current && stripRef.current.children[index];
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, [index]);

    // Being on screen does not clear the red dot; it clears when the user decides
    useEffect(() => { setApproving(false); setReasonSheet(false); }, [d.id]);

    const go = (i) => { setZoomed(false); setIndex(i); };
    // the person moves to another design (list, arrows): with something typed in the box next to a point, it asks first
    const goUser = (i) => {
      if (i === index) return;
      if (hasUnsent) { setLeave({ mode: 'leave', proceed: () => go(i) }); return; }
      go(i);
    };
    // Next design still to review after position i (wraps around), or -1
    const nextPending = (s, i) => {
      for (let k = 1; k < list.length; k++) {
        const j = (i + k) % list.length;
        if (RR.isPending(RR.getDesign(s, list[j].id).status)) return j;
      }
      return -1;
    };
    /* WHAT HAPPENS AFTER APPROVING (product decision, see DECISIONS.md §7): the design does NOT disappear and there is no timer.
       It stays in "Por aprobar" (desktop: in the strip, with the green check; phone: it moves from the pending tiles down to "Revisados"),
       the review jumps to the next design still waiting, and a toast offers "Deshacer". The approved design is also placed first in its
       category library (RR.designLibrary). Do not add a "move after N seconds" timer or auto-remove it from this tab. */
    const approve = () => {
      if (hasUnsent) { setLeave({ mode: 'approve', proceed: approveNow }); return; }
      approveNow();
    };
    const approveNow = () => {
      const id = d.id, at = index;
      setApproving(true);
      setTimeout(() => {
        dispatch({ type: 'D_APPROVE', id });
        const s = stateRef.current;
        const sim = { ...s, designs: { ...s.designs, [id]: { ...s.designs[id], approved: true } } };
        const next = nextPending(sim, at);
        if (next >= 0) go(next);
        showToast({
          icon: 'check', text: RR.DESIGN_WORDS.approvedToast(d.name), sub: next < 0 ? RR.DESIGN_WORDS.allDone : null, action: 'Deshacer',
          onAction: () => { dispatch({ type: 'D_UNAPPROVE', id }); go(at); },
        });
        setApproving(false);
      }, 600);
    };
    // no real files in the prototype: it only confirms with a toast (same as the library's Descargar)
    const download = () => showToast({ icon: 'download', text: 'Descargando', sub: `${d.name}.${d.format.toLowerCase()}` });
    const share = () => showToast({ icon: 'link', text: 'Enlace copiado' });   // same confirmation as the library's "Compartir"
    const onNext = () => { const j = nextPending(state, index); go(j >= 0 ? j : (index + 1) % list.length); };

    // each unsent box is drawn like the saved change it will become: the point's one with its number, the general one without
    const sendGeneral = () => { if (hasGeneral) { dispatch({ type: 'D_ADD_COMMENT', id: d.id, text: general.trim() }); RR.setDesignGeneral(d.id, ''); } };
    const leaveSheet = () => {
      const approving = leave.mode === 'approve';
      const items = [...(hasBoxContent ? [{ n: boxDraft.pin.n, text: boxDraft.text.trim() }] : []), ...(hasGeneral ? [{ n: null, text: general.trim() }] : [])];
      return html`<${RR.DesignLeaveSheet} approving=${approving} items=${items} onClose=${() => setLeave(null)}
        onSend=${() => {
          if (hasBoxContent) sendBoxRef.current();   // the point's change goes first
          sendGeneral();
          const f = leave.proceed; setLeave(null);
          if (!approving && f) f();   // approving: the design stays under review with its new change
        }}
        onDiscard=${() => { RR.setDesignPinDraft(d.id, null); RR.setDesignGeneral(d.id, ''); const f = leave.proceed; setLeave(null); if (f) f(); }} />`;
    };
    const dialogs = html`<${React.Fragment}>
      ${leave && (hasBoxContent || hasGeneral) && leaveSheet()}
      ${confirmRedo && html`<${RR.Dialog}
        title=${RR.DESIGN_WORDS.redoTitle}
        body=${RR.DESIGN_WORDS.redoBody}
        extra=${html`<div class="mt-4">
          <label for="d-redo-reason" class="mb-1.5 block text-[14px] font-medium">${RR.REDO.reasonLabel}</label>
          <textarea id="d-redo-reason" rows="3" value=${redoReason} onChange=${(e) => setRedoReason(e.target.value)} placeholder=${RR.REDO.reasonHint}
            class="block w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-[16px] leading-6 text-foreground outline-none placeholder:text-muted focus:border-foreground/60"></textarea>
        </div>`}
        onClose=${() => setConfirmRedo(false)}
        actions=${[
          { label: 'Cancelar', variant: 'secondary', onClick: () => setConfirmRedo(false) },
          { label: RR.DESIGN_WORDS.redoConfirm, variant: 'inverse', onClick: () => { setConfirmRedo(false); dispatch({ type: 'D_DISCARD', id: d.id, reason: redoReason.trim() }); } },
        ]} />`}
      ${reasonSheet && d.status === 'discarded' && html`<${RR.RedoReasonSheet}
        reason=${d.redoReason} editable=${true}
        onClose=${() => setReasonSheet(false)}
        onSave=${(val) => { setReasonSheet(false); dispatch({ type: 'D_DISCARD', id: d.id, reason: val }); }} />`}
    <//>`;
    /* Desktop "Por aprobar" is a page, not a modal: a left column with a vertical list (thumbnail + name + status text), the design
       on the dark stage to its right, and the comments in the resizable panel on the right. */
    if (inline) {
      const todo = list.filter((x) => RR.isPending(RR.getDesign(state, x.id).status)).length;
      const STATUS_TXT = { approved: 'Aprobado', changes: 'Cambios solicitados', discarded: 'Se rehará' };
      return html`<div class="rr-dsplit flex min-h-0 flex-1">
        ${/* with a single design the list column is not needed */''}
        ${list.length > 1 && html`<${RR.SideCol} label="Diseños por aprobar" badge=${todo}>
          ${todo === 0 && html`<div class="rr-side-head"><span class="inline-flex h-8 shrink-0 items-center self-start whitespace-nowrap rounded-full bg-surface-2 px-3 text-[13px] font-medium"><${Icon} name="check" class="mr-1.5 text-[11px]" />Todo revisado</span></div>`}
          <div ref=${stripRef} class="rr-day-list">
            ${list.map((x, i) => {
              const dd = RR.getDesign(state, x.id);
              const icon = RR.STATUS_ICON[dd.status];
              return html`<button key=${x.id} type="button" aria-label=${dd.name} aria-current=${i === index} onClick=${() => goUser(i)} class=${cx('rr-day-row', i === index && 'is-on')}>
                <div class=${cx('rr-day-thumb relative rounded-lg', i === index && 'rr-sel-ring')}>
                  <div class="absolute inset-0 overflow-hidden rounded-lg bg-surface">
                    <img src=${RR.src(dd.img)} alt="" draggable="false" class=${cx('h-full w-full object-cover', dd.status === 'discarded' && 'opacity-35 grayscale')} />
                  </div>
                </div>
                <span class="min-w-0 text-left">
                  <span class="rr-row-line">
                    <span class=${cx('block truncate text-[14px] leading-tight', i === index ? 'font-semibold text-foreground' : 'text-foreground')}>${dd.name}</span>
                  </span>
                  <span class=${cx('rr-row-status mt-1 text-[12px] leading-tight', RR.isPending(dd.status) ? 'text-foreground' : 'text-muted')}>
                    <span class="rr-row-ic" aria-hidden="true">${RR.isPending(dd.status) ? html`<span class="rr-row-dot rr-notify"></span>` : icon ? RR.rowIcon(icon.glyph) : null}</span>
                    <span class="min-w-0">${RR.isPending(dd.status) ? 'Por aprobar' : (STATUS_TXT[dd.status] || '')}</span>
                  </span>
                </span>
              </button>`;
            })}
          </div>
        <//>`}
        <div class="flex min-h-0 min-w-0 flex-1 flex-col">
          ${/* title + details above the stage, left-aligned, same type as the library detail page (22px title, 14px muted details) */''}
          ${/* "Aprobar diseño" + trash in this header, right-aligned (fixed 72px high so the resize handles can match the stage's edges, see .rr-d-head) */''}
          <div class="rr-d-head flex shrink-0 items-center gap-4 px-6 pt-5">
            <div class="min-w-0 flex-1">
              <h1 class="truncate text-[22px] font-semibold leading-tight tracking-tight" title=${d.name}>${d.name}</h1>
              <p class="mt-0.5 truncate text-[14px] text-muted">${metaLine(d)}</p>
            </div>
            <${ReviewBar} desk=${true} d=${d} approving=${approving} onApprove=${approve}
              onDiscard=${() => { setRedoReason(''); setConfirmRedo(true); }} onDownload=${download} />
          </div>
          <div ref=${stageRef} style=${{ margin: '16px 8px 24px' }} class="rr-dstage relative flex min-h-0 flex-1 flex-col items-center rounded-2xl bg-player px-6 pb-5 pt-4">
            ${/* download: top-right corner of the stage, same look as the library page's actions (solid icon) */''}
            ${canTogglePins && html`<button type="button" onClick=${togglePins} aria-pressed=${showPins} aria-keyshortcuts="P" onPointerDown=${RR.keepKeyboard} onMouseDown=${(e) => e.preventDefault()} aria-label=${RR.REEL_PIN_WORDS.showPoints} data-tip=${showPins ? RR.REEL_PIN_WORDS.hidePoints : RR.REEL_PIN_WORDS.showPoints} data-tip-keys="P"
              class=${cx('rr-zoom-btn rr-stage-pins rr-pins-toggle inline-flex h-11 w-11 items-center justify-center rounded-full text-white', showPins && 'is-on')}><${Icon} name=${showPins ? RR.REEL_PIN_WORDS.pinsOnIcon : RR.REEL_PIN_WORDS.pinsOffIcon} class="text-[16px]" /></button>`}
            <button type="button" onClick=${share} aria-label="Compartir" data-tip="Compartir"
              class="rr-zoom-btn rr-stage-share inline-flex h-11 w-11 items-center justify-center rounded-full text-white"><${Icon} name="share-nodes" class="text-[16px]" /></button>
            <button type="button" onClick=${download} aria-label="Descargar" data-tip="Descargar"
              class="rr-zoom-btn rr-stage-dl inline-flex h-11 w-11 items-center justify-center rounded-full text-white"><${Icon} name="download" class="text-[16px]" /></button>
            <div ref=${clipRef} class="relative min-h-0 w-full flex-1 overflow-hidden">
              <div key=${index} class=${cx('absolute inset-0', slide)}>
                <${SwipeImage} src=${d.img} alt=${d.name} zoomed=${zoomed} setZoomed=${setZoomed} onPick=${editable ? pick : null}
                  onPrev=${index > 0 ? () => goUser(index - 1) : null} onNext=${index < list.length - 1 ? () => goUser(index + 1) : null} />
              </div>
            </div>
            ${/* the pins sit on the stage (not inside the clipped picture), so a point at the top edge still shows its whole drop. One layer per design, so a
                 pin of the design left behind never fades out over the next one. */''}
            <${RR.PinLayer} key=${d.id} pins=${layerPins} focusN=${pinFocus.on} selN=${pinFocus.selN} hoverN=${pinFocus.hoverN} getMedia=${stageMedia} clipRef=${clipRef}
              onPinClick=${clickPin} api=${pinApi} />
            ${/* PORTFOLIO-DEMO hook: inert unless #demo (see AGENTS.md) */ inline && RR.DemoLayer && html`<${RR.DemoLayer} src=${d.img} getMedia=${stageMedia} clipRef=${clipRef} hover=${takes} selN=${pinFocus.selN} hoverN=${pinFocus.hoverN} sent=${d.comments} draft=${boxDraft} />`}
            ${box && html`<${RR.PointBox} box=${box} pin=${box.draft.pin} wrapRef=${stageRef} getPoint=${boxPoint} />`}
            ${tipBox && html`<${RR.PointBox} key="tip" box=${{ ...tipBox, out: tip.out }} pin=${tipBox.pin} wrapRef=${stageRef}
              getPoint=${() => RR.pinTipPoint(stageRef.current, tip.n) || screenPoint(tipBox.pin)} />`}
            ${globeBox && html`<${RR.PointBox} key=${'globe' + globeN} box=${globeBox} pin=${globeBox.pin} wrapRef=${stageRef} getPoint=${() => screenPoint(globeBox.pin)} />`}
          </div>
        </div>
        ${/* same rules as the reels' panel; the status and its buttons live here */''}
        <${RR.PanelWrap}>${d.status === 'discarded'
          ? html`<${RR.RedoPanel} key=${d.id + (d.redoReason || '')} reason=${d.redoReason} editable=${true} noun="diseño"
              onUndo=${() => dispatch({ type: 'D_RESTORE', id: d.id })}
              onSave=${(val) => dispatch({ type: 'D_DISCARD', id: d.id, reason: val })} />`
          : d.status === 'approved' && d.comments.length === 0
            ? html`<${RR.PanelEmpty} icon="check" tone="ok" title=${RR.DESIGN_WORDS.approved} body="Deshaz la aprobación para pedir cambios.">
                <${Button} variant="secondary" onClick=${() => dispatch({ type: 'D_UNAPPROVE', id: d.id })}><${Icon} name="rotate-left" />Deshacer<//><//>`
            : html`<${DesignChanges} key=${d.id} panel=${true} d=${d} dispatch=${dispatch} onClose=${() => {}}
                pinFocus=${pinFocus}
                headerAction=${d.status === 'approved'
                  ? html`<${RR.PanelApproved} label=${RR.DESIGN_WORDS.approved} onUndo=${() => dispatch({ type: 'D_UNAPPROVE', id: d.id })} />`
                  : null} />`}<//>
        ${dialogs}
      </div>`;
    }

    return html`<div class="rr-dmodal absolute inset-0 z-30 flex flex-col bg-background slide-up">
      <${TopBar} title=${d.name} index=${index} total=${list.length} onBack=${onClose}
        action=${html`<${IconButton} icon="share-nodes" label="Compartir" onClick=${share} /><${IconButton} icon="download" label="Descargar" onClick=${download} />`} />
      <div class="relative min-h-0 flex-1 overflow-hidden bg-player">
        <div key=${index} class=${cx('absolute inset-0', slide)}>
          <${SwipeImage} src=${d.img} alt=${d.name} zoomed=${zoomed} setZoomed=${setZoomed}
            onPrev=${index > 0 ? () => go(index - 1) : null} onNext=${index < list.length - 1 ? () => go(index + 1) : null} />
        </div>
      </div>
      <p class="shrink-0 truncate px-4 pt-2.5 text-[13px] text-muted">${tabLabel(d.tab)} · ${metaLine(d)}</p>
      <${ReviewBar} d=${d} approving=${approving}
        onApprove=${approve}
        onUndoApprove=${() => dispatch({ type: 'D_UNAPPROVE', id: d.id })}
        onDiscard=${() => { setRedoReason(''); setConfirmRedo(true); }}
        onRestore=${() => dispatch({ type: 'D_RESTORE', id: d.id })}
        onOpenChanges=${() => {
          /* "Pedir cambios" (no changes yet) opens with the keyboard up, because the text box is the only
             thing to do there. "Ver cambios" (changes already sent) doesn't: the person came to read the list.
             primeKeyboard must run here, inside the tap (iPhone workaround, see js/ui.js). */
          const typeNow = d.comments.length === 0;
          if (typeNow) RR.primeKeyboard();
          onOpenChanges(d.id, typeNow);
        }}
        onOpenReason=${() => setReasonSheet(true)}
        onNext=${onNext} />
      ${dialogs}
    </div>`;
  }

  /* ---------- "Pedir cambios" for a design ----------
     Same layout as the reels' version (image on top, "Tus cambios" list, composer docked at the bottom),
     but a comment is only text (plus an optional pin on desktop): no element chips, no libraries, no time stamp. Comments are saved right away. */
  /* Also used to answer a change ("Responder") and to edit an answer, like the reels' EditSheet.
     mode: 'edit' | 'reply' | 'editReply'; quote = the change being answered (shown above the text box) */
  function EditCommentSheet({ text: start, mode = 'edit', quote, onSave, onClose }) {
    const [title, action, hint] = {
      edit: ['Editar cambio', 'Guardar', RR.HINTS.edit],
      reply: ['Respondiendo', 'Enviar', RR.HINTS.reply],
      editReply: ['Editando respuesta', 'Guardar', RR.HINTS.reply],
    }[mode];
    const [val, setVal] = useState(start);
    const ref = useRef(null);
    RR.useAutosize(ref, val, 168);
    useEffect(() => { const el = ref.current; if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, []);
    return html`<${RR.Sheet} onClose=${onClose} z="z-50">
      <div class="flex shrink-0 items-center justify-between gap-2 pb-1 pl-4 pr-2">
        <p class="text-[16px] font-semibold">${title}</p>
        <${IconButton} icon="xmark" label="Cerrar" onClick=${onClose} />
      </div>
      ${quote && html`<div class="min-h-0 shrink overflow-y-auto px-4 pb-2">
        <p class="rr-quote wrap-any whitespace-pre-line rounded-lg bg-background p-3 text-[14px] leading-relaxed text-muted">${quote}</p>
      </div>`}
      <div class="min-h-0 shrink-0 px-4 pb-3">
        <div class="rounded-2xl border border-border bg-background focus-within:border-foreground/50">
          <textarea ref=${ref} value=${val} rows="3" onChange=${(e) => setVal(e.target.value)} placeholder=${hint} aria-label=${title}
            onKeyDown=${(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) { e.preventDefault(); if (val.trim() && (mode === 'reply' || val.trim() !== start.trim())) onSave(val.trim()); } }}
            class="block w-full resize-none bg-transparent px-3 pb-1 pt-3 text-[16px] leading-6 text-foreground outline-none placeholder:text-muted"></textarea>
          <div class="flex justify-end px-2 pb-2">
            <${RR.Button} disabled=${!val.trim() || (mode !== 'reply' && val.trim() === start.trim())} data-tip-off=${!val.trim() ? "Escribe algo para guardar" : "Cambia el texto para guardar"} onMouseDown=${(e) => e.preventDefault()} onClick=${() => onSave(val.trim())}
              variant="primary" size="sm">${action}<//>
          </div>
        </div>
      </div>
    <//>`;
  }

  /* Pins. Desktop panel: the point has its own box next to it on the stage (RR.DesignReview owns it, see RR.designPinDrafts in js/pins.js) and is
     independent of this general box; `pinFocus` = the highlight
     shared with the stage. Phone: this screen keeps its own highlight and places the point with "Marcar punto"; the point is a chip in the one composer.
     Cards of changes with a pin show its number; on the desktop panel only that label is a button (it selects the pin, which lights up on the stage). */
  function DesignChanges({ d, dispatch, onClose, typeNow = false, panel = false, headerAction = null, pinFocus = null }) {
    const [menu, setMenu] = useState(null);       // { id, replyId?, top, left }: the change (or answer) whose "⋮" menu is open, and where
    const composerRef = useRef(null);
    const [edit, setEdit] = useState(null);       // { mode: 'edit' | 'reply' | 'editReply', c, r? }
    const [dialog, setDialog] = useState(null);
    const [flashId, setFlashId] = useState(null);
    const inputRef = useRef(null);
    const listRef = useRef(null);
    const ownFocus = RR.usePinFocus(d.comments.filter((c) => c.pin).map((c) => c.pin.n));   // see DesignReview
    const pf = pinFocus || ownFocus;
    const imgRef = useRef(null);
    const imgBoxRef = useRef(null);
    /* Phone: the point not sent yet lives here, in RR.designPinDrafts (the same store as desktop), so it survives closing
       "Pedir cambios" and turning an iPad between layouts. In the desktop panel it comes from DesignReview (pin / onClearPin).
       Same rule as desktop for when a point can be marked. Placing it changes nothing in the store (DECISIONS §1). */
    const editable = d.status !== 'discarded' && !(d.status === 'approved' && d.comments.length === 0);
    const drafts = RR.useDesignPinDrafts();
    const general = RR.useDesignGeneral()[d.id] || '';   // the general box's text, per design (RR.designDrafts, js/pins.js): the desktop panel, the phone without a point and the iPad's turns share it
    const ownDraft = !panel && editable && drafts[d.id] ? drafts[d.id] : null;
    const ownPin = ownDraft ? ownDraft.pin : null;
    /* Phone with a point: the one box edits the POINT's text (it lives in the draft, so landscape's box next to the point shows the same) and the general
       text stays aside; without a point the box is the general one (DECISIONS.md §8, "iPad: turning the screen"). The desktop panel is always the general box. */
    const text = ownDraft ? (ownDraft.text || '') : general;
    const setText = (v) => (ownDraft ? RR.patchDesignDraft(d.id, { text: v }) : RR.setDesignGeneral(d.id, v));
    const hiddenGen = !!ownDraft && general.trim().length > 0;
    // moving the point keeps the draft's text
    const setOwnPin = (p) => RR.setDesignPinDraft(d.id, (old) => (p ? { ...(old || {}), pin: p } : null));
    const curPin = ownPin;
    // removing the chip (unsent point): its text moves to the general box when that is empty, otherwise it is added after the general text, so nothing is lost or repeated
    const clearPin = () => {
      const pt = ownDraft ? (ownDraft.text || '').trim() : '';
      if (pt) RR.setDesignGeneral(d.id, general.trim() ? general.replace(/\s+$/, '') + '\n' + pt : pt);
      setOwnPin(null);
    };
    /* "Marcar punto" (phone): the keyboard closes and the list and composer hide, so the image has a predictable size
       (all the height, object-contain, no zoom) while the person aims. One tap on the design places the point (or moves it,
       same number) and ends the mode; a tap on the empty bands does nothing and the mode stays on. */
    const [marking, setMarking] = useState(false);
    const [markTick, setMarkTick] = useState(0);   // +1 = a point was just placed: the text box takes the keyboard
    const startMark = () => { if (inputRef.current) inputRef.current.blur(); setMenu(null); pf.clear(); setMarking(true); };
    const markAt = (e) => {
      const map = imgRef.current && RR.mediaMap(imgRef.current);
      const at = map && map.toMedia(e.clientX, e.clientY);
      if (!at) return;
      RR.primeKeyboard();   // iPhone: must run inside the tap, before any state change (see js/ui.js)
      setOwnPin(RR.makePin({
        n: ownPin ? ownPin.n : RR.nextPinN(d), x: at.x, y: at.y, createdAt: ownPin && ownPin.createdAt,
        media: { id: d.id, src: d.img, w: map.natural.w, h: map.natural.h },
      }));
      setMarking(false);
      setMarkTick((t) => t + 1);
    };
    // runs once the normal layout is back, so the text box is on screen again
    useEffect(() => { if (markTick) RR.takeKeyboard(inputRef.current); }, [markTick]);
    /* Phone pins use the same model as the desktop stage (RR.PinLayer `api`): drag with a finger (with a loupe), tap to select, tap the picture to
       let go, and "Mostrar puntos" (RR.designPrefs.showPins, the same switch as desktop). A selection or a new change turns the pins back on. */
    const [showPins, setShowPinsRaw] = useState(RR.designPrefs.showPins !== false);
    const setShowPins = (v) => { RR.designPrefs.showPins = v; setShowPinsRaw(v); };
    const sentPins = panel ? [] : d.comments.filter((c) => c.pin).map((c) => ({ key: c.id, n: c.pin.n, x: c.pin.x, y: c.pin.y, state: 'sent' }));
    const prevSent = useRef(sentPins.length);
    useEffect(() => { if (sentPins.length > prevSent.current && !showPins) setShowPins(true); prevSent.current = sentPins.length; }, [sentPins.length]);
    useEffect(() => { if (!panel && pf.selN != null && !showPins) setShowPins(true); }, [pf.selN]);
    const phonePinApi = {
      movable: () => editable && !marking,
      onMove: (p, at, final) => {
        if (p.state === 'new') { RR.setDesignPinDraft(d.id, (old) => (old ? { ...old, pin: { ...old.pin, x: at.x, y: at.y } } : old)); return; }
        if (final) dispatch({ type: 'D_UPDATE_COMMENT', id: d.id, commentId: p.key, pin: at });
      },
      onOpen: () => RR.takeKeyboard(inputRef.current),   // still inside the tap: the keyboard opens on the text box
      loupe: () => ({ src: RR.src(d.img) }),
    };
    // a pin was clicked on the design: bring its card into view and flash it
    useEffect(() => {
      if (!pf.jump || !listRef.current) return;
      const el = listRef.current.querySelector(`[data-pin-n="${pf.jump.n}"]`);
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const c = d.comments.find((x) => x.pin && x.pin.n === pf.jump.n);
      if (c) setFlashId(c.id);
    }, [pf.jump]);
    RR.useAutosize(inputRef, text, 72);   // max 3 rows, then it scrolls inside
    // opened from "Pedir cambios": put the cursor in the text box (the keyboard was opened during the tap)
    useEffect(() => { if (typeNow && !panel) RR.takeKeyboard(inputRef.current); }, []);
    // phone: leaving with something typed (in the point's box or the general one) asks the same question as the reels: send it or leave without sending
    const [leaveAsk, setLeaveAsk] = useState(false);
    const unsent = () => [...(ownDraft && (ownDraft.text || '').trim() ? [{ n: ownDraft.pin.n, text: ownDraft.text.trim() }] : []), ...(general.trim() ? [{ n: null, text: general.trim() }] : [])];
    const tryClose = () => {
      // a point with no text cannot be sent and would come back as a ghost: it goes, as an empty box does on the desktop (DECISIONS §8)
      if (ownDraft && !(ownDraft.text || '').trim()) RR.setDesignPinDraft(d.id, null);
      if (!unsent().length) { onClose(); return; }
      setLeaveAsk(true);
    };
    RR.useBack(!panel, tryClose);   // not in the desktop panel
    RR.useBack(marking, () => setMarking(false));
    const prevCount = useRef(d.comments.length);
    useEffect(() => {
      // A new comment: scroll it into view and give it the same "pop" as in the reels
      if (d.comments.length > prevCount.current) {
        const last = d.comments[d.comments.length - 1];
        setFlashId(last.id);
        requestAnimationFrame(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; });
      }
      prevCount.current = d.comments.length;
    }, [d.comments.length]);
    // the point not sent yet (if any) goes with the text; the text is still required
    const send = () => {
      if (!text.trim()) return;
      dispatch({ type: 'D_ADD_COMMENT', id: d.id, text: text.trim(), pin: curPin || undefined });
      if (curPin) setOwnPin(null);   // the point and its text are gone; the general text stays for later
      else RR.setDesignGeneral(d.id, '');
    };
    /* The "⋮" menu is placed with exact screen coordinates (position: fixed), like the reels' menu in
       js/screens/changes.js: inside the scrolling list, the list would cut it off and the composer would cover it.
       It opens below the button, or upwards when there's no room, and never covers the composer. */
    const openMenu = (e, c, reply) => {
      if (menu && menu.id === c.id && menu.replyId === (reply ? reply.id : undefined)) { setMenu(null); return; }
      const r = e.currentTarget.getBoundingClientRect();                 // the "⋮" button
      const area = listRef.current.getBoundingClientRect();              // top edge = bottom of the design
      const floor = panel ? window.innerHeight : composerRef.current ? composerRef.current.getBoundingClientRect().top : area.bottom;
      const h = (reply ? 2 : 3) * 44 + 10;                                    // menu height (rows + padding + border); 3 rows on a change
      let top = r.bottom + 4;
      if (top + h > floor) top = r.top - h - 4;
      // it may rise over the design (a still image, nothing to hide there), so a short list never pushes it onto the composer
      top = Math.max(8, Math.min(top, floor - h - 4));
      const left = Math.max(8, Math.min(r.right - 176, window.innerWidth - 176 - 8));   // w-44 = 176px, right edge on the button
      setMenu({ id: c.id, replyId: reply ? reply.id : undefined, top, left });
    };
    RR.useBack(!!menu, () => setMenu(null));
    const confirmDelete = (c, r) => {
      setMenu(null);
      setDialog({
        title: r ? '¿Eliminar esta respuesta?' : '¿Eliminar este cambio?', body: 'El equipo ya no lo verá.',
        actions: [
          { label: 'Cancelar', variant: 'secondary', onClick: () => setDialog(null) },
          { label: 'Eliminar', variant: 'danger', onClick: () => {
            setDialog(null);
            dispatch(r ? { type: 'D_DELETE_REPLY', id: d.id, commentId: c.id, replyId: r.id } : { type: 'D_DELETE_COMMENT', id: d.id, commentId: c.id });
          } },
        ],
      });
    };

    // desktop: the globe over a sent pin deletes through this panel's own dialog (the 'design:' prefix keeps the key apart from a reel's)
    useEffect(() => {
      if (!panel) return undefined;
      const key = 'design:' + d.id;
      RR.panelApi[key] = { remove: (id) => { const c = d.comments.find((x) => x.id === id); if (c) confirmDelete(c); } };
      return () => { delete RR.panelApi[key]; };
    });

    /* The "⋮" menu of a change has Responder / Editar / Eliminar, like a reel's change; answers show
       under the change with a gray line on the left and their own Editar / Eliminar menu (same look as js/screens/changes.js) */
    const menuList = (items) => html`<div role="menu" style=${{ top: menu.top, left: menu.left }} class="fixed z-20 w-44 overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-xl shadow-black/50 fade-in">
      ${items.map((it) => html`<button key=${it.label} type="button" role="menuitem" onClick=${it.onClick}
        class=${cx('flex h-11 w-full items-center gap-3 px-3 text-left text-[15px] hover:bg-surface-2', it.danger && 'text-danger')}>
        <${Icon} name=${it.icon} variant=${it.variant || 'solid'} class=${cx('w-4', !it.danger && 'text-muted')} />${it.label}</button>`)}
    </div>`;
    const card = (c) => {
      const replies = c.replies || [];
      /* A change with a pin: its number leads the text; hover (mouse) or click highlights its pin and dims the others.
         Clicks on the card's own buttons (⋮, replies' menus) are left alone. */
      const pn = c.pin ? c.pin.n : null;
      const pinCls = panel ? null : pn != null && pf.on != null ? (pf.on === pn ? 'is-pin-on' : 'is-pin-dim') : pf.on != null ? 'is-pin-dim' : null;
      const pinProps = pn == null || panel ? {} : {
        'data-pin-n': pn,
        onPointerEnter: (e) => { if (e.pointerType === 'mouse') pf.setHoverN(pn); },
        onPointerLeave: (e) => { if (e.pointerType === 'mouse') pf.setHoverN(null); },
        onClick: (e) => { if (e.target.closest('button')) return; if (!showPins) { setShowPins(true); pf.jumpTo(pn); } else pf.toggle(pn); },
      };
      return html`<div key=${c.id} data-pin-n=${panel && pn != null ? pn : undefined} ...${pinProps} class=${cx('rr-cm relative min-w-0 rounded-2xl bg-surface px-3.5 py-3 shadow-sm shadow-black/30', flashId === c.id && 'flash-pop', pn != null && !panel && 'has-pin', pinCls, panel && pn != null && pf.hoverN === pn && 'is-hl')}>
      <div class="rr-cm-row flex items-start gap-2">
        ${pn != null
          ? html`<div class="rr-cm-head flex min-w-0 flex-1 flex-wrap items-center gap-1.5">${panel
            ? html`<${RR.PinBadge} n=${pn} state=${pf.selN === pn ? 'on' : pf.hoverN === pn ? 'hover' : null}
                onClick=${() => (pf.selN === pn && RR.designPrefs.showPins !== false ? pf.deselect() : pf.jumpTo(pn, true))} onHover=${(on) => pf.setHoverN(on ? pn : null)} />`
            : html`<${RR.PinBadge} n=${pn} />`}</div>`
          : html`<p class="wrap-any whitespace-pre-line min-w-0 flex-1 text-[15px] leading-relaxed">${c.text}</p>`}
        <span class="rr-cm-time mt-0.5 whitespace-nowrap text-[13px] text-muted">${RR.timeAgo(c.createdAt)}</span>
        <div class=${cx('rr-cm-dots relative -mr-2 -mt-2.5', menu && menu.id === c.id && !menu.replyId && 'is-open')}>
          <${IconButton} icon="ellipsis-vertical" label="Opciones del cambio" onClick=${(e) => openMenu(e, c)} size="h-10 w-10" />
          ${menu && menu.id === c.id && !menu.replyId && menuList([
            { label: 'Responder', icon: 'reply', onClick: () => { setMenu(null); setEdit({ mode: 'reply', c }); } },
            { label: 'Editar', icon: 'pen', onClick: () => { setMenu(null); setEdit({ mode: 'edit', c }); } },
            { label: 'Eliminar', icon: 'trash-can', variant: 'regular', danger: true, onClick: () => confirmDelete(c) },
          ])}
        </div>
      </div>
      ${pn != null && html`<p class="rr-cm-body wrap-any whitespace-pre-line mt-1 text-[15px] leading-relaxed">${c.text}</p>`}
      ${replies.length > 0 && html`<div class="ml-1 mt-2 flex flex-col gap-2 border-l-2 border-border pl-3">
        ${replies.map((r) => html`<div key=${r.id} class="rr-reply">
          <div class="rr-reply-row flex items-center gap-2">
            <${RR.ReplyHead} createdAt=${r.createdAt} />
            <div class=${cx('rr-cm-dots rr-cm-dots-sm relative -my-2 -mr-2', menu && menu.replyId === r.id && 'is-open')}>
              <${IconButton} icon="ellipsis-vertical" label="Opciones de la respuesta" onClick=${(e) => openMenu(e, c, r)} size="h-9 w-9" />
              ${menu && menu.replyId === r.id && menuList([
                { label: 'Editar', icon: 'pen', onClick: () => { setMenu(null); setEdit({ mode: 'editReply', c, r }); } },
                { label: 'Eliminar', icon: 'trash-can', variant: 'regular', danger: true, onClick: () => confirmDelete(c, r) },
              ])}
            </div>
          </div>
          <p class="wrap-any whitespace-pre-line mt-0.5 text-[14px] leading-relaxed">${r.text}</p>
        </div>`)}
      </div>`}
    </div>`;
    };

    const overlays = html`<${React.Fragment}>
      ${menu && html`<div class="absolute inset-0 z-10" onClick=${() => setMenu(null)}></div>`}
      ${edit && html`<${EditCommentSheet} mode=${edit.mode} onClose=${() => setEdit(null)}
        text=${edit.mode === 'reply' ? '' : edit.mode === 'editReply' ? edit.r.text : edit.c.text}
        quote=${edit.mode === 'reply' ? edit.c.text : null}
        onSave=${(val) => {
          const ids = { id: d.id, commentId: edit.c.id, text: val };
          if (edit.mode === 'edit') dispatch({ type: 'D_UPDATE_COMMENT', ...ids });
          if (edit.mode === 'reply') dispatch({ type: 'D_ADD_REPLY', ...ids });
          if (edit.mode === 'editReply') dispatch({ type: 'D_UPDATE_REPLY', ...ids, replyId: edit.r.id });
          setFlashId(edit.c.id); setEdit(null);
        }} />`}
      ${dialog && html`<${RR.Dialog} ...${dialog} onClose=${() => setDialog(null)} />`}
    <//>`;
    /* Desktop panel: title + text box pinned on top, the changes list scrolls under them (same order as the reels' panel) */
    if (panel) return html`<aside aria-label="Pedir cambios" class="rr-panel flex h-full flex-col bg-background">
      <div class="flex min-h-[40px] shrink-0 items-center justify-between gap-2 px-4 pb-3 pt-5">
        <h2 class="rr-panel-title min-w-0 font-semibold tracking-tight">Pedir cambios</h2>${headerAction}
      </div>
      <div ref=${composerRef} class="shrink-0 px-4 pb-4">
        <div class="rr-input rounded-2xl border border-border bg-background focus-within:border-foreground/50">
          <textarea ref=${inputRef} data-rr-composer rows="2" value=${text} placeholder=${RR.DESIGN_WORDS.hint} aria-label="Describe los cambios"
            onChange=${(e) => setText(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) { e.preventDefault(); if (text.trim()) send(); } }}
            class="block w-full resize-none bg-transparent px-3 pb-1 pt-3 text-[16px] leading-6 text-foreground outline-none placeholder:text-muted"></textarea>
          <div class="flex items-center justify-end px-2 pb-2">
            <${RR.Button} disabled=${!text.trim()} data-tip-off="Escribe un comentario para enviarlo" onMouseDown=${(e) => e.preventDefault()} onClick=${send}
              data-tip=${RR.SAVE_LABEL} data-tip-keys=${RR.SEND_KEYS} variant="primary" size="sm">${RR.SAVE_LABEL}<//>
          </div>
        </div>
      </div>
      <div ref=${listRef} onScroll=${() => { if (menu) setMenu(null); }} class="min-h-0 flex-1 overflow-y-auto overscroll-contain">   ${/* no "Aún no hay cambios" text while there are no changes */''}
        ${d.comments.length > 0
          ? html`<div class="pb-6">
            ${/* same as the reels' panel: caption outside, one surface card, inset hairlines (no count icon, no top line) */''}
            <div class="rr-cm-card"><h3 class="rr-cm-title">Tus cambios <span class="rr-cm-count">· ${d.comments.length}</span></h3>
            <div class="rr-cm-list flex min-w-0 flex-col gap-2.5">${/* desktop panel: newest change on top (reversed copy) */''}${[...d.comments].reverse().map(card)}</div></div>
          </div>`
          : null}
      </div>
      ${overlays}
    </aside>`;

    return html`<div class=${cx('rr-dmodal absolute inset-0 z-30 flex flex-col overflow-hidden bg-background slide-up', marking && 'is-marking')}>
      ${marking && html`<div class="rr-dc-markbar relative z-[7] flex shrink-0 items-center gap-3 bg-surface py-1 pl-4 pr-1">
        <${Icon} name="location-dot" class="rr-tag-accent" />
        <p class="min-w-0 flex-1 text-[15px]">${RR.DESIGN_WORDS.pinHintTouch}</p>
        <button type="button" onClick=${() => setMarking(false)} aria-label="Cancelar" class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-foreground/10">
          <${Icon} name="xmark" class="text-[18px]" /></button>
      </div>`}
      <div ref=${imgBoxRef} class="relative flex min-h-0 flex-1 flex-col bg-player" style=${{ minHeight: 180 }}>
        ${!marking && html`<button type="button" onClick=${tryClose} aria-label="Cerrar"
          class="absolute left-2 top-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10">
          <${Icon} name="xmark" class="text-[18px]" />
        </button>`}
        ${/* Tapping the design closes the keyboard, so the image gets its full size back; in "Marcar punto" it places the point */''}
        <div class="rr-dc-stage flex min-h-0 flex-1 items-center justify-center px-14 py-3" onClick=${marking ? markAt : () => { if (pf.selN != null) { pf.deselect(); return; } if (inputRef.current) inputRef.current.blur(); }}>
          <img ref=${imgRef} src=${RR.src(d.img)} alt=${d.name} draggable="false" class="max-h-full max-w-full rounded-lg object-contain" />
        </div>
        ${editable && (sentPins.length > 0 || ownPin) && html`<button type="button" onClick=${() => { if (showPins) pf.deselect(); setShowPins(!showPins); }} aria-pressed=${showPins} aria-label=${RR.REEL_PIN_WORDS.showPoints}
          onPointerDown=${RR.keepKeyboard} onMouseDown=${(e) => e.preventDefault()}
          class=${cx('rr-zoom-btn rr-pins-toggle rr-dc-pins inline-flex h-11 w-11 items-center justify-center rounded-full text-white', showPins && 'is-on')}><${Icon} name=${RR.REEL_PIN_WORDS.showIcon} class="text-[16px]" /></button>`}
        <${RR.PinLayer} pins=${[...(showPins || marking ? sentPins : []), ...(ownPin ? [{ key: 'new', n: ownPin.n, x: ownPin.x, y: ownPin.y, state: 'new' }] : [])]}
          focusN=${pf.on} getMedia=${() => imgRef.current} clipRef=${imgBoxRef} api=${phonePinApi}
          onPinClick=${(n) => (pf.selN === n ? pf.deselect() : pf.jumpTo(n))} />
      </div>
      <div ref=${listRef} onScroll=${() => { if (menu) setMenu(null); }} class="rr-dc-list relative flex min-h-0 shrink flex-col overflow-y-auto overscroll-contain">
        ${d.comments.length > 0 && html`<div class="px-4 pb-1 pt-4">
          <h2 class="flex items-center gap-2 text-[17px] font-semibold tracking-tight">
            <${RR.CommentCount} n=${d.comments.length} muted=${true} />Tus cambios
          </h2>
        </div>
        <div class="flex min-w-0 flex-col gap-2.5 px-4 pb-3 pt-1">${d.comments.map(card)}</div>`}
      </div>
      ${leaveAsk && html`<${RR.DesignLeaveSheet} approving=${false} items=${unsent()} onClose=${() => setLeaveAsk(false)}
        onSend=${() => {
          if (ownDraft && (ownDraft.text || '').trim()) { dispatch({ type: 'D_ADD_COMMENT', id: d.id, text: ownDraft.text.trim(), pin: ownDraft.pin }); RR.setDesignPinDraft(d.id, null); }
          if (general.trim()) { dispatch({ type: 'D_ADD_COMMENT', id: d.id, text: general.trim() }); RR.setDesignGeneral(d.id, ''); }
          setLeaveAsk(false); onClose();
        }}
        onDiscard=${() => { RR.setDesignPinDraft(d.id, null); RR.setDesignGeneral(d.id, ''); setLeaveAsk(false); onClose(); }} />`}
      <div ref=${composerRef} class="rr-dc-composer relative z-[5] shrink-0 rounded-t-2xl bg-surface px-4 pb-3 pt-3">
        <div class="rounded-2xl border border-border bg-background focus-within:border-foreground/50">
          ${ownPin && html`<div class="flex gap-1.5 px-3 pt-3"><${RR.PinChip} key=${ownPin.n} n=${ownPin.n} onRemove=${clearPin} /></div>`}
          <textarea ref=${inputRef} data-rr-composer rows="1" value=${text} placeholder=${ownPin ? RR.DESIGN_WORDS.pinPlaceholder : RR.DESIGN_WORDS.hint} aria-label="Describe los cambios"
            onChange=${(e) => setText(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) { e.preventDefault(); if (text.trim()) send(); } }}
            class=${cx('block w-full resize-none bg-transparent px-3 pb-1 text-[16px] leading-6 text-foreground outline-none placeholder:text-muted', ownPin ? 'pt-2' : 'pt-3')}></textarea>
          <div class="flex items-center justify-between gap-2 px-2 pb-2">
            ${editable ? html`<button type="button" onClick=${startMark}
              class="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-[14px] text-muted hover:text-foreground"><${Icon} name="location-dot" />${RR.DESIGN_WORDS.pinMark}</button>` : html`<span></span>`}
            <${RR.Button} disabled=${!text.trim()} data-tip-off="Escribe un comentario para enviarlo" onMouseDown=${(e) => e.preventDefault()} onClick=${send}
              data-tip=${RR.SAVE_LABEL} data-tip-keys=${RR.SEND_KEYS} variant="primary" size="sm">${RR.SAVE_LABEL}<//>
          </div>
        </div>
      </div>
      ${overlays}
    </div>`;
  }

  /* ---------- Grid tile ---------- */
  function Tile({ d, status, onClick }) {
    const [loaded, setLoaded] = useState(false);
    const icon = status && RR.STATUS_ICON[status];
    return html`<button type="button" onClick=${onClick} class="flex min-w-0 flex-col text-left">
      <div class="relative w-full aspect-square rounded-lg">
        <div class="absolute inset-0 overflow-hidden rounded-lg bg-surface">
          ${!loaded && html`<div class="absolute inset-0 flex items-center justify-center text-muted/60"><${Icon} name="image" variant="regular" class="text-[18px]" /></div>`}
          <img src=${RR.src(d.img)} alt="" loading="lazy" draggable="false" onLoad=${() => setLoaded(true)}
            class=${cx('absolute inset-0 h-full w-full object-cover', !loaded && 'opacity-0', status === 'discarded' && 'opacity-35 grayscale')} />
        </div>
        ${icon && html`<${RR.StatusGlyph} ...${icon} />`}
        ${RR.isPending(status) && html`<${RR.PendingDot} />`}
      </div>
      <span class="mt-1.5 w-full truncate text-[13px] leading-tight">${d.name}</span>
    </button>`;
  }
  // "rr-dgrid" turns into as many columns as fit on desktop (css/theme.css); 3 on a phone
  const grid = (children) => html`<div class="rr-dgrid grid grid-cols-3 gap-x-3 gap-y-4 px-4">${children}</div>`;

  function Empty({ icon, title, body }) {
    return html`<div class="flex flex-col items-center px-10 py-12 text-center">
      <span class="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-muted"><${Icon} name=${icon} class="text-xl" /></span>
      <h2 class="text-[17px] font-semibold">${title}</h2>
      ${body && html`<p class="mt-2 max-w-[30ch] text-[15px] leading-relaxed text-muted">${body}</p>`}
    </div>`;
  }

  /* ---------- Search ----------
     Searches the whole Diseño section (Imprimibles, Identidad and Por aprobar), not only the open tab.
     It matches the name, the category, the tab, the size and the format; accents and capitals don't matter
     ("tipografia" finds "Tipografía"). */
  const fold = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const haystack = (d) => fold([d.name, chipLabel(d.tab, d.cat), tabLabel(d.tab), d.size, d.format].join(' '));
  RR.searchDesigns = (state, query) => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    const hit = (d) => words.every((w) => haystack(d).includes(w));
    return [
      { id: 'imprimibles', items: RR.designLibrary(state, 'imprimibles').filter(hit) },
      { id: 'identidad', items: RR.designLibrary(state, 'identidad').filter(hit) },
      // An approved design already shows in its library tab, so it isn't listed a second time under Por aprobar
      { id: 'review', items: RR.DESIGN_REVIEW.filter(hit).map((d) => RR.getDesign(state, d.id)).filter((d) => d.status !== 'approved') },
    ].filter((g) => g.items.length);
  };
  // Recent searches: last 5, newest first, kept in this browser
  const RECENT_KEY = 'rr-design-searches';
  const loadRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch (e) { return []; } };
  const saveRecent = (list) => { try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ } };

  /* The search takes over the whole screen (like Gmail): no tabs, no chips, only the box and what it finds. */
  function SearchScreen({ state, onClose, onOpenLibrary, onOpenReview, desk = false, slot = null }) {
    const [query, setQuery] = useState('');
    const [recent, setRecent] = useState(loadRecent);
    const inputRef = useRef(null);
    RR.useBack(true, onClose);
    useEffect(() => { if (inputRef.current) inputRef.current.focus(); }, []);
    const remember = (t) => {
      const v = t.trim();
      if (!v) return;
      const next = [v, ...recent.filter((r) => fold(r) !== fold(v))].slice(0, 5);
      setRecent(next); saveRecent(next);
    };
    const forget = (t) => { const next = recent.filter((r) => r !== t); setRecent(next); saveRecent(next); };
    const run = (t) => { setQuery(t); remember(t); if (inputRef.current) inputRef.current.blur(); };
    const q = query.trim();
    const groups = q ? RR.searchDesigns(state, q) : [];
    const total = groups.reduce((n, g) => n + g.items.length, 0);
    const label = 'px-4 pb-2.5 text-[14px] font-medium text-muted';
    // Every category of every tab, as shortcuts before typing
    const shortcuts = Object.keys(RR.DESIGN_CHIPS).reduce((all, tab) => all.concat(RR.DESIGN_CHIPS[tab]), []);

    let body;
    if (!q) {
      body = html`<div class="pb-8 pt-3">
        ${recent.length > 0 && html`<p class=${label}>Recientes</p>
          <div class="pb-4">${recent.map((r) => html`<div key=${r} class="flex items-center pr-2">
            <button type="button" onClick=${() => run(r)} class="flex h-12 min-w-0 flex-1 items-center gap-3 px-4 text-left text-[15px]">
              <${Icon} name="clock-rotate-left" class="w-5 shrink-0 text-muted" /><span class="truncate">${r}</span>
            </button>
            <${IconButton} icon="xmark" label=${`Quitar ${r}`} onClick=${() => forget(r)} class="text-muted" />
          </div>`)}</div>`}
        <p class=${label}>Explorar</p>
        <div class="flex flex-wrap gap-2 px-4">
          ${shortcuts.map((c) => html`<button key=${c.id} type="button" onClick=${() => run(c.label)}
            class="rr-chip inline-flex h-9 items-center rounded-xl px-3.5 text-[14px] font-medium">${c.label}</button>`)}
        </div>
      </div>`;
    } else if (!total) {
      body = html`<${Empty} icon="magnifying-glass" title="Sin resultados" body=${`Nada coincide con “${q}”. Prueba con el nombre, una medida o una categoría.`} />`;
    } else {
      body = html`<div class="pb-8 pt-3">
        ${groups.map((g, gi) => html`<section key=${g.id} class=${gi > 0 ? 'pt-6' : ''}>
          <p class=${label}>${tabLabel(g.id)} · ${g.items.length}</p>
          ${grid(g.items.map((d, i) => html`<${Tile} key=${d.id} d=${d} status=${g.id === 'review' ? d.status : null}
            onClick=${() => { remember(q); if (g.id === 'review') onOpenReview(d.id); else onOpenLibrary(g.items, i); }} />`))}
        </section>`)}
      </div>`;
    }

    const field = html`<div class=${cx('relative min-w-0 flex-1', desk && 'w-[360px] max-w-full flex-none')}>
          <input ref=${inputRef} type="text" enterkeyhint="search" value=${query} onChange=${(e) => setQuery(e.target.value)}
            onKeyDown=${(e) => { if (e.key === 'Enter') run(query); }}
            placeholder="Buscar en Diseño" aria-label="Buscar en Diseño"
            class="rr-input rr-search-input h-11 w-full rounded-xl border border-border bg-surface pl-3 pr-11 text-[16px] text-foreground outline-none placeholder:text-muted focus:border-foreground/50" />
          ${/* desktop already has the close X beside the box, so the inner clear button is phone only (two X's) */''}
          ${query && !desk && html`<button type="button" aria-label="Borrar búsqueda" onMouseDown=${(e) => e.preventDefault()}
            onClick=${() => { setQuery(''); if (inputRef.current) inputRef.current.focus(); }}
            class="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-muted"><${Icon} name="circle-xmark" class="text-[16px]" /></button>`}
        </div>`;
    // Desktop: the tabs row stays where it is. The search box takes the place of the search button (right side of
    // that row, through `slot`) and only the results area is replaced, so the layout never changes between states.
    if (desk) return html`<${React.Fragment}>
      ${slot && ReactDOM.createPortal(html`<div class="flex items-center gap-1">${field}<${IconButton} icon="xmark" label="Cerrar búsqueda" onClick=${onClose} /></div>`, slot)}
      ${/* Opening the search only swaps the button for the box; the screen underneath stays as it is. The results
           cover it only once something is typed (the recent searches / shortcuts of the phone are not used on desktop). */''}
      ${q && html`<div class="absolute inset-0 z-20 flex flex-col bg-background fade-in">
        ${total > 0 && html`<p class="shrink-0 px-6 pt-3 text-[13px] text-muted">${total} ${total === 1 ? 'resultado' : 'resultados'}</p>`}
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain">${body}</div>
      </div>`}
    <//>`;
    return html`<div class="flex h-full flex-col fade-in">
      <header class="flex items-center gap-1 px-3 pt-2 pb-2">
        <${IconButton} icon="arrow-left" label="Cerrar búsqueda" onClick=${onClose} />
        ${field}
      </header>
      ${q && total > 0 && html`<p class="shrink-0 px-4 pt-1 text-[13px] text-muted">${total} ${total === 1 ? 'resultado' : 'resultados'}</p>`}
      <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain">${body}</div>
    </div>`;
  }

  /* ---------- The section ---------- */
  RR.DesignScreen = function DesignScreen({ state, dispatch, showToast, hideToast, openMenu }) {
    const [tab, setTab] = useState('imprimibles');
    const [chips, setChips] = useState({});          // chosen chip per tab (none = "Todas")
    const [search, setSearch] = useState(false);     // full-screen search
    const [detail, setDetail] = useState(null);      // { items, index }
    const [review, setReview] = useState(null);      // id of the design opened in "Por aprobar"
    const [reviewSel, setReviewSel] = useState(null);  // desktop: design chosen in the inline "Por aprobar" page
    const [changes, setChanges] = useState(null);    // design in "Pedir cambios": { id, typeNow }
    const chipRowRef = useRef(null);
    const [slot, setSlot] = useState(null);   // where the desktop search box goes (right side of the tabs row)
    const desk = RR.useDesktop();   // the sidebar replaces the hamburger
    RR.useChipPeek(chipRowRef);
    const pending = RR.designsPending(state);
    const chip = chips[tab] || null;

    /* An iPad turned between landscape and portrait rebuilds the whole screen (DECISIONS.md §8, "iPad: turning the screen"): the unmounting screen leaves a note
       (RR.designTurn) and the new one puts the person back on the same design. Landscape → portrait opens the phone's "Pedir cambios" of that design when
       there is something in it (a point, or text in the general box); portrait → landscape lands on the same design in "Por aprobar", where the point's box
       and the text come back from their drafts. The cursor follows in js/app.js. */
    const here = useRef(null);
    /* The design the desktop page shows is read when the screen unmounts, not while rendering: RR.designReviewId is written by RR.DesignReview, which renders
       AFTER this screen when the "Por aprobar" tab has just opened. A render with the new layout can also run before the old screen unmounts (then `desk` is
       already false while the state is still the desktop's), so a screen that was ever a desktop one answers with that id. */
    const wasDesk = useRef(false);
    if (desk) wasDesk.current = true;
    here.current = { tab, phoneId: !desk ? (changes ? changes.id : review) : null };
    useEffect(() => () => {
      const h = here.current, id = h.phoneId || (wasDesk.current ? RR.designReviewId : null);
      RR.designTurn = h.tab === 'review' && id ? { id, at: Date.now() } : null;
    }, []);
    useEffect(() => {
      const tn = RR.designTurn; RR.designTurn = null;
      if (!tn || Date.now() - tn.at > 2000) return;
      if (desk) { setTab('review'); setReviewSel(tn.id); return; }
      const dd = RR.getDesign(state, tn.id);
      const takes = dd.status !== 'discarded' && !(dd.status === 'approved' && dd.comments.length === 0);
      if (takes && (RR.designPinDrafts[tn.id] || (RR.designDrafts[tn.id] || '').trim())) { setTab('review'); setChanges({ id: tn.id, typeNow: false }); }
    }, []);

    let body;
    if (tab === 'review') {
      const all = RR.DESIGN_REVIEW.map((d) => RR.getDesign(state, d.id));
      const todo = all.filter((d) => RR.isPending(d.status));
      const done = all.filter((d) => !RR.isPending(d.status));
      const tiles = (list) => grid(list.map((d) => html`<${Tile} key=${d.id} d=${d} status=${d.status} onClick=${() => setReview(d.id)} />`));
      /* The count says what's left ("3 por aprobar"), not "N of N", because designs have no batch to finish and send.
         When nothing is left it turns into "Todo revisado". It isn't tappable: unlike the reels pill, there is no summary sheet behind it. */
      body = html`<div class="pb-8 pt-3">
        ${/* no "N por aprobar" pill on the phone (the tab badge shows the count); "Todo revisado" stays */''}
        ${!todo.length && html`<div class="px-4 pb-3">
          <span class="inline-flex h-8 items-center rounded-full bg-surface-2 px-3 text-[13px] font-medium"><${Icon} name="check" class="mr-1.5 text-[11px]" />Todo revisado</span>
          <p class="mt-2 text-[14px] leading-relaxed text-muted">${RR.DESIGN_WORDS.allDoneBody}</p>
        </div>`}
        ${todo.length > 0 && tiles(todo)}
        ${done.length > 0 && html`<p class=${cx('px-4 pb-2.5 text-[14px] font-medium text-muted', todo.length > 0 && 'pt-6')}>Revisados</p>${tiles(done)}`}
      </div>`;
    } else {
      const items = RR.designLibrary(state, tab).filter((d) => !chip || d.cat === chip);
      const chipBtn = (id, label) => html`<button key=${id || 'all'} type="button" aria-pressed=${chip === id} onClick=${() => setChips({ ...chips, [tab]: id })}
        class=${cx('rr-chip peek-chip inline-flex h-9 shrink-0 items-center justify-center rounded-xl px-3.5 text-[14px] font-medium', chip === id && 'is-selected')}>${label}</button>`;
      // Chips sized by RR.useChipPeek (same as Pedir cambios), so when they don't all fit,
      // the last visible one is always cut through the middle (a cue that the row scrolls)
      body = html`<div class="pb-8">
        <div ref=${chipRowRef} class="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 pt-3">
          ${chipBtn(null, 'Todas')}
          ${RR.DESIGN_CHIPS[tab].map((c) => chipBtn(c.id, c.label))}
        </div>
        ${items.length
          ? grid(items.map((d, i) => html`<${Tile} key=${d.id} d=${d} onClick=${() => setDetail({ items, index: i })} />`))
          : html`<${Empty} icon="image" title="Aún no hay diseños aquí" body="Cuando apruebes un diseño de esta categoría aparecerá aquí." />`}
      </div>`;
    }

    const changesDesign = changes && RR.getDesign(state, changes.id);
    const tabButtons = (cls) => RR.DESIGN_TABS.map((t) => html`<button key=${t.id} type="button" role="tab" aria-selected=${tab === t.id} onClick=${() => { const go = () => { setSearch(false); setTab(t.id); }; if (t.id !== tab && RR.askLeave(go)) return; go(); }}
              class=${cx('rr-dtab relative flex h-12 items-center justify-center text-[15px] font-medium', cls, tab === t.id && !search ? 'is-on text-foreground' : 'text-muted')}>
              <span class="relative">${t.label}
                ${t.id === 'review' && pending > 0 && html`<span class="rr-dtab-badge rr-notify">${pending}</span>`}
              </span>
            </button>`);
    // Desktop: no "Diseño" title, the whole width is used, tabs are small and sit on the left (like Gmail's),
    // and the search button is on the same row, on the right. Searching keeps this row (see SearchScreen).
    if (desk) return html`<div class="rr-design relative flex h-full flex-col">
      <h1 class="sr-only">Diseño</h1>
      <div class="rr-dbar">
        <div role="tablist" class="rr-dtabs flex">${tabButtons('rr-dtab-desk')}</div>
        <div ref=${setSlot} class="rr-dslot">
          ${!search && html`<${IconButton} icon="magnifying-glass" label="Buscar" onClick=${() => setSearch(true)} />`}
        </div>
      </div>
      <div class="relative flex min-h-0 flex-1 flex-col">
        ${tab === 'review'
          ? html`<${DesignReview} key=${reviewSel || 'first'} inline=${true} state=${state} dispatch=${dispatch} showToast=${showToast}
              startId=${reviewSel || (RR.DESIGN_REVIEW.find((x) => RR.isPending(RR.getDesign(state, x.id).status)) || RR.DESIGN_REVIEW[0]).id}
              onClose=${() => {}} onOpenChanges=${() => {}} />`
          : html`<div key=${tab} class="min-h-0 flex-1 overflow-y-auto overscroll-contain fade-in">${body}</div>`}
        ${search && html`<${SearchScreen} desk=${true} slot=${slot} state=${state} onClose=${() => setSearch(false)}
            onOpenLibrary=${(items, index) => setDetail({ items, index })} onOpenReview=${(id) => { const go = () => { setReviewSel(id); setTab('review'); setSearch(false); }; if (!RR.askLeave(go)) go(); }} />`}
      </div>
      ${detail && html`<${DesignDetail} page=${true} items=${detail.items} index=${detail.index} showToast=${showToast} onClose=${() => setDetail(null)} />`}
      ${changesDesign && html`<${DesignChanges} d=${changesDesign} typeNow=${changes.typeNow} dispatch=${dispatch} onClose=${() => setChanges(null)} />`}
    </div>`;
    return html`<div class="rr-design flex h-full flex-col">
      ${search
        ? html`<${SearchScreen} state=${state} onClose=${() => setSearch(false)}
            onOpenLibrary=${(items, index) => setDetail({ items, index })} onOpenReview=${(id) => setReview(id)} />`
        : html`
          <header class="flex items-center justify-between px-3 pt-2 pb-1">
            <div class="flex items-center">
              ${!desk && html`<button type="button" onClick=${openMenu} aria-label="Abrir menú" class="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2">
                <${Icon} name="bars" class="text-[18px]" />
                ${/* the dot only shows when another section (Reels) has something waiting */''}
                ${RR.reelsPending(state) > 0 && html`<span class="absolute right-2 top-2.5 h-2 w-2 rounded-full rr-notify ring-2 ring-background"></span>`}
              </button>`}
              <h1 class="ml-1 text-[22px] font-semibold tracking-tight">Diseño</h1>
            </div>
            <${IconButton} icon="magnifying-glass" label="Buscar" onClick=${() => setSearch(true)} />
          </header>
          <div role="tablist" class="rr-dtabs mx-4 flex">
            ${RR.DESIGN_TABS.map((t) => html`<button key=${t.id} type="button" role="tab" aria-selected=${tab === t.id} onClick=${() => setTab(t.id)}
              class=${cx('rr-dtab relative flex h-12 flex-1 items-center justify-center text-[15px] font-medium', tab === t.id ? 'is-on text-foreground' : 'text-muted')}>
              <span class="relative">${t.label}
                ${t.id === 'review' && pending > 0 && html`<span class="rr-dtab-badge rr-notify">${pending}</span>`}
              </span>
            </button>`)}
          </div>
          <div key=${tab} class="min-h-0 flex-1 overflow-y-auto overscroll-contain fade-in">${body}</div>`}

      ${detail && html`<${DesignDetail} items=${detail.items} index=${detail.index} showToast=${showToast} onClose=${() => setDetail(null)} />`}
      ${review && html`<${DesignReview} state=${state} dispatch=${dispatch} startId=${review} showToast=${showToast}
        onClose=${() => setReview(null)} onOpenChanges=${(id, typeNow) => { hideToast(); setChanges({ id, typeNow }); }} />`}
      ${changesDesign && html`<${DesignChanges} d=${changesDesign} typeNow=${changes.typeNow} dispatch=${dispatch} onClose=${() => setChanges(null)} />`}
    </div>`;
  };
})();
