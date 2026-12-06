/* =====================================================================
   APP SHELL
   Connects the screens, the side menu and toasts. Also keeps the app
   sized to the visible screen (so the keyboard never covers controls).
   ===================================================================== */
(function () {
  const { useState, useRef, useEffect } = React;
  const { html, cx, Icon } = RR;

  /* ---------- Side menu ---------- */
  /* NEW (v3.0): one menu row, shared by the phone's side menu and the desktop sidebar */
  function navItem({ id, icon, label, badge, active, onClick }) {
    return html`<button key=${id} type="button" onClick=${onClick} aria-current=${active}
      class=${cx('flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium', active ? 'bg-surface-2' : 'hover:bg-surface-2/60')}>
      <${Icon} name=${icon} class="w-5 text-muted" /><span class="flex-1">${label}</span>
      ${badge > 0 && html`<span class="inline-flex h-5 min-w-5 items-center justify-center rounded-full rr-notify px-1.5 text-[11px] font-semibold text-white">${badge}</span>`}
    </button>`;
  }

  /* NEW (v3.0): desktop sidebar (replaces the hamburger menu from 900px wide) */
  function Sidebar({ section, onSection, reelsBadge, designBadge, onReset }) {
    return html`<nav aria-label="Menú principal" class="rr-sidebar">
      <p class="mb-4 flex items-center gap-2 pl-3 pt-1 text-[17px] font-semibold"><${Icon} name="film" class="text-muted" />Logo</p>
      ${navItem({ id: 'reels', icon: 'film', label: 'Reels', badge: reelsBadge, active: section === 'reels', onClick: () => onSection('reels') })}
      ${navItem({ id: 'diseno', icon: 'palette', label: 'Diseño', badge: designBadge, active: section === 'diseno', onClick: () => onSection('diseno') })}
      <div class="flex-1"></div>
      <button type="button" onClick=${onReset} class="flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] text-muted hover:bg-surface-2/60">
        <${Icon} name="rotate-left" class="w-5" /><span class="flex-1 text-left">Reiniciar prototipo</span>
        <span class="font-mono text-[12px] text-muted">${RR.VERSION}</span>
      </button>
    </nav>`;
  }

  // CHANGED (v2.0): the menu now switches between "Reels" and "Diseño" (section) and shows the designs still to review
  // CHANGED (v2.1): Reels gets the same count badge as Diseño (reels still to review in weeks not yet sent)
  function SideMenu({ section, onSection, reelsBadge, designBadge, onClose, onReset }) {
    RR.useBack(true, onClose);   // NEW: the phone's Back key closes the menu
    RR.usePauseVideos();         // NEW (v1.7): the menu covers the reel, so it pauses it (see ui.js)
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
          ${/* FIXED (v1.2): icon + label left-aligned together again (text-left); the version stays on the right */''}
          <${Icon} name="rotate-left" class="w-5" /><span class="flex-1 text-left">Reiniciar prototipo</span>
          ${/* NEW: prototype version, set in RR.VERSION (js/data.js) */''}
          <span class="font-mono text-[12px] text-muted">${RR.VERSION}</span>
        </button>
      </nav>
    </div>`;
  }

  function App() {
    const [state, dispatch] = RR.useStore();
    const [changes, setChanges] = useState(null);   // which video Screen 2 shows
    const [summary, setSummary] = useState(false);
    const [menu, setMenu] = useState(false);
    const [toast, setToast] = useState(null);
    const desk = RR.useDesktop();   // NEW (v3.0)
    const videoRef = useRef(null);
    const toastTimer = useRef(null);

    /* Keep the app the size of the visible screen (keyboard aware) */
    useEffect(() => {
      const root = document.documentElement;
      // Only the top-level page follows the visual viewport. Inside a frame (e.g. the shared
      // link) the frame's own size is already right, and mixing the two moved the screen.
      const vv = RR.inFrame ? null : window.visualViewport;
      // On the top-level page we follow the visible screen (keyboard aware). Inside a frame we do NOT
      // measure anything: the CSS fills the frame (height: 100%), so it can never get out of step with it.
      const sync = () => {
        if (vv) {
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

    /* NEW: while the "Resumen de la revisión" sheet is open the video stays paused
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
      // NEW (v3.0): on desktop "Pedir cambios" is always on screen (a side panel), so this only moves the cursor into its text box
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

    const hideToast = () => { clearTimeout(toastTimer.current); setToast(null); };
    // NEW (v2.0): Menu → Reels / Diseño. Only the open section is on screen (leaving Reels stops the video).
    const isDesign = state.section === 'diseno';
    const goSection = (section) => { setMenu(false); setChanges(null); setSummary(false); hideToast(); dispatch({ type: 'SET_SECTION', section }); };

    const onReset = () => { dispatch({ type: 'RESET' }); setMenu(false); setChanges(null); showToast({ icon: 'rotate-left', text: 'Prototipo reiniciado' }); };
    // NEW (v3.0): desktop side panel for the reel on screen (only in "Semana"); see RR.ChangesScreen (panel mode)
    const panelVideo = desk && !isDesign && state.view === 'semana' ? RR.getVideo(state, state.weekIdx, state.day) : null;
    let panel = null;
    if (panelVideo && panelVideo.key) {
      const note = panelVideo.comments.length === 0 && (panelVideo.locked || panelVideo.status === 'approved' || panelVideo.status === 'discarded');
      panel = note
        ? html`<aside class="rr-panel flex h-full flex-col bg-background" aria-label="Pedir cambios">
            <h2 class="px-4 pb-2 pt-5 text-[20px] font-semibold tracking-tight">Pedir cambios</h2>
            <p class="px-4 text-[14px] leading-relaxed text-muted">${panelVideo.locked ? 'Este reel ya se envió al equipo.' : panelVideo.status === 'approved' ? 'Este reel está aprobado. Deshaz la aprobación para pedir cambios.' : 'Este reel se rehará por completo.'}</p>
          </aside>`
        : html`<${RR.ChangesScreen} key=${panelVideo.key} panel=${true} videoRef=${videoRef} video=${panelVideo} dispatch=${dispatch} onClose=${() => {}} />`;
    }
    const screens = html`<${React.Fragment}>
      ${isDesign
        ? html`<${RR.DesignScreen} state=${state} dispatch=${dispatch} showToast=${showToast} hideToast=${hideToast} openMenu=${() => setMenu(true)} />`
        : html`<${RR.MainScreen} state=${state} dispatch=${dispatch} videoRef=${videoRef}
        showToast=${showToast} openChanges=${openChanges} changesOpen=${!!changes}
        openSummary=${() => setSummary(true)} openMenu=${() => setMenu(true)} />`}
      <${RR.Toast} toast=${toast} onAction=${onToastAction} />
      ${panel}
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
    // CHANGED (v3.0): from 900px wide the sidebar sits beside the screens (overlays stay inside the content area)
    return html`<div class="app-shell">
      ${desk
        ? html`<${Sidebar} section=${isDesign ? 'diseno' : 'reels'} onSection=${goSection} reelsBadge=${RR.reelsPending(state)} designBadge=${RR.designsPending(state)} onReset=${onReset} />
          <div class="rr-content">${screens}</div>`
        : screens}
    </div>`;
  }

  ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
})();
