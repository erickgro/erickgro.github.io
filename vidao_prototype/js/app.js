/* =====================================================================
   APP SHELL
   Connects the screens, the side menu and toasts. Also keeps the app
   sized to the visible screen (so the keyboard never covers controls).
   ===================================================================== */
(function () {
  const { useState, useRef, useEffect } = React;
  const { html, cx, Icon } = RR;

  /* ---------- Side menu ---------- */
  /* one menu row, shared by the phone's side menu and the desktop sidebar */
  function navItem({ id, icon, label, badge, active, onClick, strong = false }) {
    return html`<button key=${id} type="button" onClick=${onClick} aria-current=${active}
      class=${cx('flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium', active ? (strong ? 'bg-surface-2 font-semibold text-foreground' : 'bg-surface-2') : 'hover:bg-surface-2/60')}>   ${/* desktop sidebar (strong): the open section is a soft gray fill with white text and icon (a solid white pill was too heavy and competed with today's white date pill) */''}
      <${Icon} name=${icon} class=${cx('w-5', active && strong ? 'text-foreground' : 'text-muted')} /><span class="rr-nav-label flex-1">${label}</span>
      ${/* desktop sidebar (strong): no red badge on the section that is open (you are already looking at it; the tab badges inside still show the count) */''}
      ${badge > 0 && !(strong && active) && html`<span class="rr-nav-badge inline-flex h-5 min-w-5 items-center justify-center rounded-full rr-notify px-1.5 text-[11px] font-semibold text-white">${badge}</span>`}
    </button>`;
  }

  /* desktop sidebar (replaces the hamburger menu from 900px wide) */
  /* Between 900px and 1099px the sidebar is a 64px icon rail (labels hidden, badges shrink to a dot) so the reel and the
     panel get the room; the top button opens it over the content (a scrim closes it, so does Esc or choosing a section). From 1100px it is
     the full sidebar. The widths live in css/theme.css (.rr-side-slot / .rr-sidebar). */
  function Sidebar({ section, onSection, reelsBadge, designBadge, onReset }) {
    const [open, setOpen] = useState(false);
    // from 1100px the menu button folds the sidebar into the icon rail and back (kept for the visit); 900-1099px keeps the overlay
    // the sidebar starts collapsed (icon rail) on every desktop size; the menu button still opens it
    if (RR.sideCollapsed === undefined) RR.sideCollapsed = true;
    const [collapsed, setCollapsed] = useState(!!RR.sideCollapsed);
    const toggle = () => {
      if (window.matchMedia && window.matchMedia('(min-width: 1100px)').matches) { RR.sideCollapsed = !collapsed; setCollapsed(!collapsed); }
      else setOpen(!open);
    };
    useEffect(() => {
      if (!open) return undefined;
      const h = (e) => { if (e.key === 'Escape') setOpen(false); };
      window.addEventListener('keydown', h);
      return () => window.removeEventListener('keydown', h);
    }, [open]);
    const go = (id) => { setOpen(false); onSection(id); };
    // hover intent: the rail expands only after the pointer has stayed ~250ms (a fly-by does nothing); leaving collapses it at once
    const [hover, setHover] = useState(false);
    const hoverTimer = useRef(null);
    const hoverIn = () => { clearTimeout(hoverTimer.current); hoverTimer.current = setTimeout(() => setHover(true), 250); };
    const hoverOut = () => { clearTimeout(hoverTimer.current); setHover(false); };
    useEffect(() => () => clearTimeout(hoverTimer.current), []);
    return html`<div class=${cx('rr-side-slot', open && 'is-open', collapsed && 'is-collapsed', hover && 'is-hover')} onMouseEnter=${hoverIn} onMouseLeave=${hoverOut}>
      ${open && html`<div class="rr-side-scrim fade-in" onClick=${() => setOpen(false)}></div>`}
      <nav aria-label="Menú principal" class="rr-sidebar">
        <div class="mb-4 flex items-center gap-2 pt-1">
          <button type="button" class="rr-side-toggle inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-surface-2/60"
            aria-label=${open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded=${open || !collapsed} onClick=${toggle}><${Icon} name=${open ? 'xmark' : 'bars'} class="text-[16px]" /></button>
          <p class="rr-nav-label rr-side-name text-[17px] font-semibold">Centro Vidao</p>
        </div>
        ${navItem({ id: 'reels', icon: 'film', label: 'Reels', badge: reelsBadge, active: section === 'reels', strong: true, onClick: () => go('reels') })}
        ${navItem({ id: 'diseno', icon: 'palette', label: 'Diseño', badge: designBadge, active: section === 'diseno', strong: true, onClick: () => go('diseno') })}
        <div class="flex-1"></div>
        <button type="button" onClick=${() => { setOpen(false); onReset(); }} aria-label="Reiniciar prototipo" class="flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] text-muted hover:bg-surface-2/60">
          <${Icon} name="rotate-left" class="w-5" /><span class="rr-nav-label flex-1 text-left">Reiniciar prototipo</span>
          <span class="rr-nav-label font-mono text-[12px] text-muted">${RR.VERSION}</span>
        </button>
      </nav>
    </div>`;
  }

  // The menu switches between "Reels" and "Diseño" (section) and shows the designs still to review
  // Reels gets the same count badge as Diseño (reels still to review in weeks not yet sent)
  function SideMenu({ section, onSection, reelsBadge, designBadge, onClose, onReset }) {
    RR.useBack(true, onClose);   // the phone's Back key closes the menu
    RR.usePauseVideos();         // the menu covers the reel, so it pauses it (see ui.js)
    const item = (id, icon, label, badge) => navItem({ id, icon, label, badge, active: section === id, onClick: () => (section === id ? onClose() : onSection(id)) });
    return html`<div class="absolute inset-0 z-50">
      <div class="absolute inset-0 bg-black/60 fade-in" onClick=${onClose}></div>
      <nav aria-label="Menú principal" class="slide-right absolute inset-y-0 left-0 flex w-[80%] max-w-[320px] flex-col border-r border-border bg-surface p-3">
        <div class="mb-2 flex items-center justify-between pl-3">
          <p class="text-[17px] font-semibold">Menú</p>
          <${RR.IconButton} icon="xmark" label="Cerrar menú" onClick=${onClose} />
        </div>
        ${item('reels', 'film', 'Reels', reelsBadge)}
        ${item('diseno', 'palette', 'Diseño', designBadge)}
        <div class="flex-1"></div>
        <button type="button" onClick=${onReset} class="flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] text-muted hover:bg-surface-2/60">
          ${/* icon + label left-aligned together (text-left); the version stays on the right */''}
          <${Icon} name="rotate-left" class="w-5" /><span class="flex-1 text-left">Reiniciar prototipo</span>
          ${/* prototype version, set in RR.VERSION (js/data.js) */''}
          <span class="font-mono text-[12px] text-muted">${RR.VERSION}</span>
        </button>
      </nav>
    </div>`;
  }

  /* the resizable right panel. Shared by "Pedir cambios" (Reels) and the comments of "Por aprobar" (Diseño).
     Its width is --rr-panel-w on .rr-content (see theme.css); RR.panelWidth keeps it for the visit. */
  /* the widths the viewer sets (reel list column and right panel) are remembered across visits in localStorage. */
  const loadNum = (k) => { try { const n = parseInt(localStorage.getItem(k), 10); return Number.isFinite(n) ? n : null; } catch (e) { return null; } };
  const saveNum = (k, n) => { try { if (n == null) localStorage.removeItem(k); else localStorage.setItem(k, String(n)); } catch (e) { /* ignore */ } };
  if (RR.panelWidth == null) RR.panelWidth = loadNum('rr.panelW');
  RR.PanelWrap = function PanelWrap({ children, stage }) {
    const box = () => document.querySelector('.rr-content');
    const set = (w) => { RR.panelWidth = w; saveNum('rr.panelW', w); if (RR.setPanelW) RR.setPanelW(w); };
    const drag = (e) => {
      const el = box(); if (!el) return;
      e.preventDefault();
      const grip = e.currentTarget;
      const right = el.getBoundingClientRect().right;
      const grab = (right - e.clientX) - grip.parentNode.getBoundingClientRect().width;   // the handle may sit off the panel's edge (on the stage's edge), so keep the grab offset: no jump
      const move = (ev) => set(Math.round(Math.min(560, Math.max(320, right - ev.clientX - grab))));
      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); document.body.classList.remove('rr-resizing'); grip.classList.remove('is-dragging'); };
      document.body.classList.add('rr-resizing'); grip.classList.add('is-dragging');   // only the dragged handle is highlighted
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    };
    const nudge = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const cur = RR.panelWidth || e.currentTarget.parentNode.getBoundingClientRect().width;
      set(Math.round(Math.min(560, Math.max(320, cur + (e.key === 'ArrowLeft' ? 16 : -16)))));
    };
    return html`<div class="rr-panel-wrap">
      <div role="separator" aria-orientation="vertical" aria-label="Ajustar el ancho del panel" tabIndex="0" class="rr-panel-grip"
        onPointerDown=${drag} onKeyDown=${nudge} onDoubleClick=${() => set(null)}></div>
      <div class=${stage ? "rr-panel-box is-stage" : "rr-panel-box"}>${children}</div>
    </div>`;
  };

  /* the left column of "Reels" (week controls + day list) and of "Por aprobar" (designs).
     From RR.LIST_DRAWER_MAX (1200px) it is a resizable column: width unit = 8px, default 256px, from 208px to 400px. Drag the strip on its
     right edge, use the arrow keys (8px per press) or double-click it to go back to the default; kept across visits (localStorage "rr.sideW").
     From 900px up to that width (iPad held sideways) the column would leave the reel or the design too small for a finger, so it is a drawer:
     a list button (with the red "Por aprobar" dot: `badge`, counted by the caller with RR.needsDecision / RR.isPending) opens it OVER the
     content, at the saved width; the scrim, Esc / Back (RR.useBack) or choosing an item (.rr-day-row) closes it. It stays mounted while
     closed, so the list keeps its scroll. Positions of the button: .rr-side-drawer in css/theme.css. */
  const SIDE = { def: 256, min: 208, max: 400, unit: 8 };
  const snapSide = (w) => Math.min(SIDE.max, Math.max(SIDE.min, Math.round(w / SIDE.unit) * SIDE.unit));
  RR.sideWidth = RR.sideWidth || (loadNum('rr.sideW') != null ? snapSide(loadNum('rr.sideW')) : SIDE.def);
  RR.SideCol = function SideCol({ label, badge = 0, children }) {
    const [w, setW] = useState(RR.sideWidth);
    const ref = useRef(null);
    const drawer = RR.useListDrawer();
    const [open, setOpen] = useState(false);
    useEffect(() => { if (!drawer) setOpen(false); }, [drawer]);
    RR.useBack(drawer && open, () => setOpen(false));
    const set = (v) => { const c = v == null ? SIDE.def : snapSide(v); RR.sideWidth = c; saveNum('rr.sideW', c === SIDE.def ? null : c); setW(c); };
    const drag = (e) => {
      const el = ref.current; if (!el) return;
      e.preventDefault();
      const grip = e.currentTarget;
      const left = el.getBoundingClientRect().left;
      const grab = (e.clientX - left) - w;   // keep the grab offset (the handle sits on the stage's edge, 16px past the column)
      const move = (ev) => set(ev.clientX - left - grab);
      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); document.body.classList.remove('rr-resizing'); grip.classList.remove('is-dragging'); };
      document.body.classList.add('rr-resizing'); grip.classList.add('is-dragging');
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    };
    const nudge = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      set(w + (e.key === 'ArrowRight' ? SIDE.unit : -SIDE.unit));
    };
    if (drawer) {
      const pick = (e) => { if (e.target.closest && e.target.closest('.rr-day-row')) setOpen(false); };
      return html`<div class="rr-side-drawer">
        <${RR.IconButton} icon="list" label=${label} class="rr-side-open" dot=${badge > 0 ? badge : false} aria-expanded=${open}
          aria-label=${badge > 0 ? `${label} (${badge} por aprobar)` : label} title=${label} onClick=${() => setOpen(true)} />
        ${open && html`<div class="rr-side-scrim fade-in" onClick=${() => setOpen(false)}></div>`}
        <aside class=${cx('rr-side-col', 'is-drawer', open && 'is-open')} style=${{ width: w }} aria-label=${label} aria-hidden=${!open} onClick=${pick}>
          ${children}
        </aside>
      </div>`;
    }
    return html`<aside ref=${ref} class="rr-side-col" style=${{ width: w }} aria-label=${label}>
      ${children}
      <div role="separator" aria-orientation="vertical" aria-label="Ajustar el ancho de la lista" aria-valuenow=${w} aria-valuemin=${SIDE.min} aria-valuemax=${SIDE.max} tabIndex="0" class="rr-side-grip"
        onPointerDown=${drag} onKeyDown=${nudge} onDoubleClick=${() => set(null)}></div>
    </aside>`;
  };

  function App() {
    const [state, storeDispatch] = RR.useStore();
    /* Desktop leave warning: moving to another day, week, month or section while the Reels panel holds an unsent change (in its general
       box or in the box next to a point) first asks "¿Salir sin enviar tu cambio?" (RR.pendingDraft, js/screens/changes.js), then
       resumes the move. Everything else goes straight through. */
    const dispatchRef = useRef(null);
    dispatchRef.current = storeDispatch;
    const dispatch = useRef((a) => {
      const g = RR.pendingDraft, s = RR.lastState;
      const leaves = !!s && ((a.type === 'SET_WEEK' && (a.weekIdx !== s.weekIdx || (a.day != null ? a.day : 0) !== s.day))
        || (a.type === 'SET_DAY' && a.day !== s.day) || (a.type === 'SET_VIEW' && a.view !== s.view) || (a.type === 'SET_SECTION' && a.section !== s.section));
      if (leaves && g && g.active && g.askLeave && g.askLeave(() => dispatchRef.current(a))) return;
      dispatchRef.current(a);
    }).current;
    const [changes, setChanges] = useState(null);   // which video Screen 2 shows
    const [summary, setSummary] = useState(false);
    const [menu, setMenu] = useState(false);
    const [toast, setToast] = useState(null);
    const desk = RR.useDesktop();
    const videoRef = useRef(null);
    const toastTimer = useRef(null);

    /* App height (--app-h / --app-top on .app-shell, css/theme.css).
       - Phone layout (< RR.DESKTOP_MIN wide), top-level page: the app follows the visible screen, so it shrinks when the keyboard
         opens and the composer and the sheets stay above it.
       - Desktop layout (iPad held sideways included): the app keeps the window's height and the keyboard covers its lower part.
         Shrinking left the reel ~40px tall exactly when a tap places a pin (that tap opens the keyboard on purpose); the text boxes
         sit at the top of the panel, above the keyboard. Decided by width, not by RR.isTouch, so a touch laptop behaves like any other.
       - Inside a frame (e.g. the shared link) nothing is measured: the CSS fills the frame (height: 100%); mixing the frame's size
         with the visual viewport moved the screen. */
    useEffect(() => {
      const root = document.documentElement;
      const vv = RR.inFrame ? null : window.visualViewport;
      const sync = () => {
        if (vv && window.innerWidth < RR.DESKTOP_MIN) {
          root.style.setProperty('--app-h', vv.height + 'px');
          root.style.setProperty('--app-top', vv.offsetTop + 'px');
        } else {
          root.style.removeProperty('--app-h');
          root.style.removeProperty('--app-top');
        }
      };
      sync();
      if (vv) { vv.addEventListener('resize', sync); vv.addEventListener('scroll', sync); }
      return () => {
        if (vv) { vv.removeEventListener('resize', sync); vv.removeEventListener('scroll', sync); }
      };
    }, []);

    /* while the "Resumen de la revisión" sheet is open the video stays paused
       (also blocks the automatic start after sliding to another reel; see RR.playerHold in main.js) */
    RR.playerHold = summary;
    useEffect(() => {
      if (summary && videoRef.current) videoRef.current.pause();
    }, [summary]);

    const showToast = (t) => {
      clearTimeout(toastTimer.current);
      setToast({ ...t, id: Date.now() });
      toastTimer.current = setTimeout(() => setToast(null), 4000);
    };
    const onToastAction = () => { if (toast && toast.onAction) toast.onAction(); clearTimeout(toastTimer.current); setToast(null); };

    const openChanges = (video) => {
      // on desktop "Pedir cambios" is always on screen (a side panel), so this only moves the cursor into its text box
      if (desk) { const box = document.querySelector('[data-rr-composer]'); if (box) box.focus(); return; }
      const v = videoRef.current;
      if (v) v.pause();
      setToast(null);
      setChanges({ weekIdx: video.weekIdx, day: video.day, startTime: v ? v.currentTime : 0 });
    };
    const closeChanges = (time) => {
      setChanges(null);
      requestAnimationFrame(() => { if (videoRef.current && time) videoRef.current.currentTime = time; });
    };
    const changesVideo = changes && RR.getVideo(state, changes.weekIdx, changes.day);
    /* An iPad turned between landscape and portrait swaps the desktop layout for the phone one (or back), so everything on screen is
       rebuilt. Two things carry over (DECISIONS.md §8, "iPad: turning the screen"):
       - Intent: turned to portrait with intent shown on this reel (a point, text, a tag, or a box / library touched), the phone's changes
         view opens instead of the home screen. `changes` is cleared when going back to landscape so a later turn never reopens an old reel.
       - Typing: if a text box had the cursor (or lost it a moment ago, because the turn rebuilt it), the new layout's box gets it back. */
    const wasDesk = useRef(desk);
    const typing = useRef(0);   // last time a text box had the cursor
    useEffect(() => {
      const mark = (e) => { if (e.target && e.target.tagName === 'TEXTAREA') typing.current = Date.now(); };
      document.addEventListener('focusin', mark); document.addEventListener('focusout', mark);
      return () => { document.removeEventListener('focusin', mark); document.removeEventListener('focusout', mark); };
    }, []);
    useEffect(() => {
      const was = wasDesk.current; wasDesk.current = desk;
      if (was === desk) return undefined;
      const wasTyping = Date.now() - typing.current < 1500 || (document.activeElement && document.activeElement.tagName === 'TEXTAREA');
      if (desk) setChanges(null);
      else if (state.section !== 'diseno' && state.view === 'semana') {
        const v = RR.getVideo(state, state.weekIdx, state.day);
        if (v && v.key && RR.reelTakesPins(v)) {
          const pd = RR.panelDrafts[v.key];
          const intent = !!RR.reelPinDrafts[v.key] || (pd && (pd.intent || pd.text || (pd.staged || []).length || pd.stagedScript));
          if (intent) setChanges({ weekIdx: v.weekIdx, day: v.day, startTime: 0 });
        }
      }
      if (!wasTyping) return undefined;
      const tm = setTimeout(() => {
        const el = document.querySelector(desk ? '.rr-ctx-input, [data-rr-composer]' : '[data-rr-composer]');
        if (el) { el.focus(); const n = el.value.length; try { el.setSelectionRange(n, n); } catch (e) { /* not a text field */ } }
      }, 250);
      return () => clearTimeout(tm);
    }, [desk]);

    const hideToast = () => { clearTimeout(toastTimer.current); setToast(null); };
    // Menu → Reels / Diseño. Only the open section is on screen (leaving Reels stops the video).
    const isDesign = state.section === 'diseno';
    const goSection = (section) => { setMenu(false); setChanges(null); setSummary(false); hideToast(); dispatch({ type: 'SET_SECTION', section }); };

    const onReset = () => { dispatch({ type: 'RESET' }); setMenu(false); setChanges(null); showToast({ icon: 'rotate-left', text: 'Prototipo reiniciado' }); };
    // The desktop side panel is ALWAYS on screen in "Reels" (if it disappeared in "Mes" and on empty days, the
    // whole layout would jump). When there is nothing to ask for (month view, no reel, approved, redo, sent) it shows an icon + a label.
    // It is as wide as the viewer dragged it (RR.panelWidth, kept for the visit only); see the handle below and .rr-panel-wrap in theme.css.
    const [panelW, setPanelW] = useState(RR.panelWidth || null);
    const contentRef = useRef(null);
    RR.setPanelW = setPanelW;   // used by RR.PanelWrap (reels and Por aprobar share the same resizable panel)
    // The desktop side panel for Reels is built inside RR.MainScreen (its buttons need that screen's approve / discard)
    const screens = html`<${React.Fragment}>
      ${isDesign
        ? html`<${RR.DesignScreen} state=${state} dispatch=${dispatch} showToast=${showToast} hideToast=${hideToast} openMenu=${() => setMenu(true)} />`
        : html`<${RR.MainScreen} state=${state} dispatch=${dispatch} videoRef=${videoRef}
        showToast=${showToast} openChanges=${openChanges} changesOpen=${!!changes}
        openSummary=${() => setSummary(true)} openMenu=${() => setMenu(true)} />`}
      <${RR.Toast} toast=${toast} onAction=${onToastAction} />
      ${!desk && changesVideo && changesVideo.key && html`<${RR.ChangesScreen} key=${changesVideo.key} video=${changesVideo}
        dispatch=${dispatch} startTime=${changes.startTime} onClose=${closeChanges} />`}
      ${summary && html`<${RR.SummarySheet} state=${state}
        onClose=${() => setSummary(false)}
        onJump=${(day) => { setSummary(false); dispatch({ type: 'SET_DAY', day }); }}
        onSubmit=${() => {
          dispatch({ type: 'SUBMIT_WEEK', weekId: RR.WEEKS[state.weekIdx].id });
          setSummary(false);
          showToast({ icon: 'check', text: 'Revisión enviada al equipo' });
        }} />`}
      ${menu && !desk && html`<${SideMenu} section=${isDesign ? 'diseno' : 'reels'} onSection=${goSection} reelsBadge=${RR.reelsPending(state)} designBadge=${RR.designsPending(state)} onClose=${() => setMenu(false)}
        onReset=${onReset} />`}
    <//>`;
    // from 900px wide the sidebar sits beside the screens (overlays stay inside the content area)
    return html`<div class="app-shell">
      ${desk
        ? html`<${Sidebar} section=${isDesign ? 'diseno' : 'reels'} onSection=${goSection} reelsBadge=${RR.reelsPending(state)} designBadge=${RR.designsPending(state)} onReset=${onReset} />
          <div ref=${contentRef} class="rr-content" style=${panelW ? { '--rr-panel-w': panelW + 'px' } : undefined}>${screens}</div>`
        : screens}
    </div>`;
  }

  ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
})();
