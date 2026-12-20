/* =====================================================================
   SCREEN 2 — "PEDIR CAMBIOS" WORKSPACE
   Zone 1: mini video player (large when empty, slim bar when busy)
   Zone 3: element chips (Personaje, Música, Voz, Guion)
   Zone 2: comments list (Mode 2A) or element library (Mode 2B)
   Zone 4: composer (pills + text + timestamp + send)
   ===================================================================== */
(function () {
  const { useState, useRef, useEffect, useLayoutEffect } = React;
  const { html, cx, Icon, Button, IconButton, TagBadge, TimeBadge } = RR;

    const isAssetPill = (p) => p.kind === 'swap' || p.kind === 'script';
  // a choice that is still in force (a replaced one stays visible on its comment, crossed out, but no longer counts)
  const isLiveAsset = (tg) => isAssetPill(tg) && !tg.replaced;
  /* identity of a staged tag. A tag that changes (e.g. [Música] -> [Música → Ritmo Urbano]) gets a new id, so it "pops" again. */
  const pillKey = (p) => p.cat + p.kind + (p.assetId || '');

  /* The box of the "En 0:08" checkbox (edit sheet and composer). The check is an inline SVG drawn
     in the middle of its own 12x12 grid: the Font Awesome check sat off-centre (its glyph isn't
     centred in its icon box, and at 9px inside a 14px space the half-pixel offset rounded the wrong way). */
  const TimeCheckBox = ({ on }) => html`<span aria-hidden="true"
    class=${cx('inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border', on ? 'border-foreground bg-foreground text-background' : 'border-muted')}>
    ${on && html`<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" style=${{ display: 'block' }}><polyline points="2.5 6.2 5 8.7 9.5 3.5" /></svg>`}</span>`;

  /* ---------- Edit / Reply bottom sheet ---------- */
  /* - An "X" at the top-right closes the sheet without saving (so does the phone's Back key); no "Cancelar".
     - The "Guardar" / "Enviar" button has no icons and sits INSIDE the text box, bottom-right, like "Enviar cambio"
     in the main composer.
     - The sheet never grows taller than the visible screen: the top part (comment being answered) scrolls,
     and the text box itself scrolls after 6 lines, so the button is always reachable. */
  /* Editing a comment shows the SAME "En 0:08" checkbox as the main composer, bottom-left:
     - the comment had a time  -> checked, showing that time; unchecking removes it, checking again brings it back
     - the comment had no time -> unchecked, showing the moment of the reel when the sheet opened (the reel is paused
     while the sheet is open, so that moment doesn't move while typing)
     Replies have no time, so they have no checkbox. As in the main composer, a time is only saved with written text. */
  function EditSheet({ sheet, comment, now, onCancel, onSubmit }) {
    const [val, setVal] = useState(sheet.text);
    const isEdit = sheet.type === 'edit';
    const [shownTime] = useState(() => (isEdit && comment.time != null ? comment.time : Math.floor(now || 0)));
    const [tsOn, setTsOn] = useState(isEdit && comment.time != null);
    const ref = useRef(null);
    RR.useAutosize(ref, val, 144);
    useEffect(() => { const el = ref.current; if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, []);
    const [defaultTitle, action] = { edit: ['Editando comentario', 'Guardar'], editReply: ['Editando respuesta', 'Guardar'], reply: ['Respondiendo', 'Enviar'] }[sheet.type];
    const title = sheet.title || defaultTitle;   // e.g. "Editando comentario anterior" after a change
    const canSubmit = val.trim().length > 0 || (sheet.type === 'edit' && comment.tags.length > 0);
    const showTags = isEdit && comment.tags.length > 0;
    return html`<${RR.Sheet} onClose=${onCancel}>
      <div class="flex shrink-0 items-center justify-between gap-2 pb-1 pl-4 pr-2">
        <p class="text-[16px] font-semibold">${title}</p>
        <${IconButton} icon="xmark" label="Cerrar sin guardar" onClick=${onCancel} />
      </div>
      ${sheet.type === 'reply' && (comment.tags.length > 0 || comment.text) && html`
        <div class="min-h-0 shrink overflow-y-auto px-4 pb-2">
          ${comment.tags.length > 0 && html`<div class="flex flex-wrap gap-1.5">${comment.tags.map((t, i) => html`<${TagBadge} key=${i} tag=${t} size="sm" />`)}</div>`}
          ${comment.text && html`<p class="rr-quote wrap-any whitespace-pre-line mt-2 rounded-lg bg-background p-3 text-[14px] leading-relaxed text-muted">${comment.text}</p>`}
        </div>`}
      <div class="shrink-0 px-4 pb-3 pt-1">
        <div class="rounded-2xl border border-border bg-background focus-within:border-foreground/50">
          ${showTags && html`<div class="flex flex-wrap gap-1.5 px-3 pt-3">
            ${comment.tags.map((t, i) => html`<${TagBadge} key=${i} tag=${t} />`)}
          </div>`}
          <textarea ref=${ref} value=${val} rows="2" onChange=${(e) => setVal(e.target.value)}
            placeholder=${sheet.type === 'reply' ? RR.HINTS.reply : RR.HINTS.edit}
            class="block w-full resize-none bg-transparent px-3 pb-1 pt-3 text-[16px] leading-6 text-foreground outline-none placeholder:text-muted"></textarea>
          <div class=${cx('flex items-center px-2 pb-2', isEdit ? 'justify-between' : 'justify-end')}>
            ${isEdit && html`<button type="button" role="checkbox" aria-checked=${tsOn} onMouseDown=${(e) => e.preventDefault()} onClick=${() => setTsOn(!tsOn)}
              class="inline-flex h-10 items-center gap-2 rounded-lg px-1.5 text-[13px] text-muted hover:text-foreground">
              <${TimeCheckBox} on=${tsOn} />
              En <span class="font-mono">${RR.formatTime(shownTime)}</span>
            </button>`}
            <button type="button" disabled=${!canSubmit} onMouseDown=${(e) => e.preventDefault()} onClick=${() => onSubmit(val.trim(), tsOn ? shownTime : null)}
              class="inline-flex h-10 items-center justify-center rounded-xl rr-btn-fill px-4 text-[14px] font-semibold transition-opacity disabled:opacity-30">${action}</button>
          </div>
        </div>
      </div>
    <//>`;
  }

  /* ---------- "..." menu on a comment or reply ---------- */
  /* The menu is placed with exact screen coordinates (position: fixed), so the list's edges and the video above
     can never cut it off. openMenu() below works out `pos` so it always stays between the video and the composer. */
  const MENU_ITEM_H = 44;   // height of one menu row (h-11)
  function CardMenu({ pos, items }) {
    return html`<div role="menu" style=${{ top: pos.top, left: pos.left }} class="fixed z-20 w-48 overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-xl shadow-black/50 fade-in">
      ${items.map((it) => html`<button key=${it.label} type="button" role="menuitem" onClick=${it.onClick}
        class=${cx('flex h-11 w-full items-center gap-3 px-4 text-left text-[15px] hover:bg-surface-2', it.danger && 'text-danger')}>
        <${Icon} name=${it.icon} variant=${it.variant || 'solid'} class="w-4" />${it.label}</button>`)}
    </div>`;
  }

  /* on desktop "Pedir cambios" is a PANEL beside the reel (panel=true) instead of a full-screen overlay.
     It drives the main screen's video (videoRef) and has no player, no phone-keyboard handling and no Back-key
     handling of its own. Everything else (composer, libraries, cards, sending rules) is the same code as the phone.
     Drafts are kept per reel (RR.panelDrafts), because the panel stays on screen while the person moves between reels. */
  RR.panelDrafts = {};
  RR.pendingDraft = null;
  /* the current reel's unsent change, or null (see the effect in ChangesScreen) */
  RR.usePendingDraft = (key) => {
    const [, bump] = useState(0);
    useEffect(() => { const h = () => bump((x) => x + 1); window.addEventListener('rr-pending', h); return () => window.removeEventListener('rr-pending', h); }, []);
    const p = RR.pendingDraft;
    return p && p.key === key && p.active ? p : null;
  };
  /* pins (js/pins.js). The point not sent yet is one per reel, in RR.reelPinDrafts (shared by both layouts).
     Desktop panel: the point has its own box next to it on the player (the draft IS the open box: ctx = its text and tags, drawn by
     RR.MainScreen's Player). This panel owns what sending needs: the general box and the box next to the point are independent,
     each keeps its own text and tags. The library adds its choices to the box next to the point while one is open (libStaged),
     otherwise to the general box. pinFocus = the highlight shared with the player. RR.panelApi[key] hands the player the box's "Enviar cambio".
     Phone: this screen reads and writes the draft itself and places it with "Marcar punto" (see marking below); its point is a
     chip in the one composer. Cards of changes with a pin show its number; hovering one highlights its pin, clicking it also
     jumps the reel to the pin's moment and pauses it. */
  RR.panelApi = {};
  RR.ChangesScreen = function ChangesScreen({ video, dispatch, startTime = 0, onClose, panel = false, videoRef: panelVideo = null, headerAction = null,
    pinFocus = null }) {
    const readOnly = video.locked;
    const comments = video.comments;
    const key = video.key;
    const ownFocus = RR.usePinFocus(comments.filter((c) => c.pin).map((c) => c.pin.n));
    const pf = pinFocus || ownFocus;
    const drafts = RR.useReelPinDrafts();
    const takesPins = RR.reelTakesPins(video);   // the same rule for the phone's "Marcar punto" and the desktop's "Señalar en el video"
    const ownPin = !panel && takesPins && drafts[key] ? drafts[key].pin : null;
    const ctx = panel && takesPins && drafts[key] ? drafts[key] : null;   // the open box next to the point (desktop)
    const pin = ownPin;   // phone: the chip in the composer; on desktop the general box never carries the point
    /* removing the chip (unsent point) on a phone: its text moves to the general box when that is empty, otherwise it is added after the general text, so nothing is lost or repeated */
    const dropPoint = () => {
      const d = RR.reelPinDrafts[key], pt = d ? (d.text || '').trim() : '';
      if (pt) setGenText((g) => (g.trim() ? g.replace(/\s+$/, '') + '\n' + pt : pt));
      RR.setReelPinDraft(key, null);
    };
    const onPin = (p) => RR.setReelPinDraft(key, p ? { pin: { ...p, n: RR.nextPinN(video) } } : null);
    const ctxCanSend = RR.reelDraftCanSend(ctx);
    // opening on a reel with a point not sent yet: show that frame, paused (only read on arrival)
    const startAt = useRef(!panel && ownPin ? ownPin.t : startTime).current;
    const [marking, setMarking] = useState(false);   // phone "Marcar punto" mode (see startMark)

    /* ----- Zone 1 player state ----- */
    const ownRef = useRef(null);
    const vRef = panel && panelVideo ? panelVideo : ownRef;
    /* Samsung Internet only: show the reel through a canvas copy (RR.ReelCanvas in js/ui.js;
       read the note there before removing). Falls back to the plain <video> if the canvas gets no picture. */
    const [useCanvas, setUseCanvas] = useState(() => RR.CANVAS_VIDEO && !RR.canvasFailed);
    const [videoSrc] = useState(() => RR.videoCache.src(video.media.file));   // downloaded copy if the main screen already has it
    const [playing, setPlaying] = useState(false);
    const [t, setT] = useState(panel ? 0 : startAt);
    const [dur, setDur] = useState(0);
    /* A reel that is not 9:16 (e.g. a square one) gets a frame with its own shape and object-fit: contain, so the whole picture is always on screen
       and a point near an edge is never cropped away (cover would hide it). 9:16 reels keep filling the frame. */
    const [vAspect, setVAspect] = useState(null);
    const oddShape = vAspect != null && Math.abs(vAspect - 9 / 16) > 0.04;
    const musicPreview = useRef(false);

    /* ----- Composer state (Zone 4) ----- */
    /* the general draft this reel had when a box was last on screen (the panel stays on screen while the person moves between reels; an iPad turned
       to portrait opens the phone view on it, js/app.js). Kept up to date by the effect below. */
    const draft = RR.panelDrafts[key] || null;
    /* two texts on a phone: with a point (chip) the one box edits the POINT's text (it lives in the draft, RR.reelPinDrafts, so landscape's box next to
       the point shows the same); without one it edits the general text. The general text stays aside while the point shows (DECISIONS.md §8, iPad). */
    const [genText, setGenText] = useState(draft ? draft.text : '');
    const text = ownPin ? (drafts[key].text || '') : genText;
    const setText = ownPin ? (v) => RR.patchReelDraft(key, { text: v }) : setGenText;
    const hiddenGen = !!ownPin && genText.trim().length > 0;   // the general text that the phone box is not showing
    const [staged, setStaged] = useState(draft ? draft.staged : []);           // pills waiting to be sent
    const [stagedScript, setStagedScript] = useState(draft ? draft.stagedScript : null);
    const [tsOn, setTsOn] = useState(draft ? draft.tsOn : false);
    const [focused, setFocused] = useState(false);
    const [kbOpenRaw, setKbOpen] = useState(false);        // phone keyboard open (see keyboard notes below)
    const kbOpen = panel ? false : kbOpenRaw;   // the panel never rearranges itself for a keyboard
    const kbSeen = useRef(false);
    const rootRef = useRef(null);
    const latestDraft = useRef(null);
    latestDraft.current = { text: genText, staged, stagedScript, tsOn };
    /* intent = the person already touched the boxes or a library on this reel (even with nothing typed yet): turning an iPad to
       portrait then takes them to this reel's changes view (RR.App, js/app.js) instead of the home screen */
    const intentRef = useRef(!!(draft && draft.intent));
    /* The draft is written after every render, by whichever layout is on screen. A turn builds the new screen BEFORE the old one unmounts, so a
       hand-over written in an unmount cleanup would arrive too late (the new box opened empty and the text showed up on the next turn). Closing the
       phone's view for good drops it (`closing`). */
    const closing = useRef(false);
    useEffect(() => { if (!closing.current) RR.panelDrafts[key] = { ...latestDraft.current, intent: intentRef.current }; });
    /* panel mode follows the main screen's video (time and length) */
    useEffect(() => {
      const v = panel ? vRef.current : null;
      if (!v) return undefined;
      const upd = () => { setT(v.currentTime || 0); setDur(v.duration || 0); };
      upd();
      v.addEventListener('timeupdate', upd); v.addEventListener('loadedmetadata', upd);
      return () => { v.removeEventListener('timeupdate', upd); v.removeEventListener('loadedmetadata', upd); };
    }, []);
    const savedScroll = useRef(0);
    const inputRef = useRef(null);
    const vBoxRef = useRef(null);   // the phone's video frame (pins are clipped to it)
    RR.useAutosize(inputRef, text, 72);   // max 3 rows (24px each), then it scrolls inside
    const composerRef = useRef(null);

    /* ----- Workspace state ----- */
    const [libCat, setLibCat] = useState(null);         // open library (Mode 2B)
    useEffect(() => { if (focused || libCat) intentRef.current = true; }, [focused, libCat]);
    const [scriptEdit, setScriptEdit] = useState(null); // { target: 'stage' | commentId, text }
    const [menu, setMenu] = useState(null);             // { commentId, replyId?, up }
    const [sheet, setSheet] = useState(null);           // edit / reply sheet
    const [dialog, setDialog] = useState(null);
    const [lightbox, setLightbox] = useState(null);     // { index, mode }
    const [scriptView, setScriptView] = useState(null);
    const [sendAfterScript, setSendAfterScript] = useState(false);
    const skipDrawerAnim = useRef(false);
    const [scriptLeaving, setScriptLeaving] = useState(false);       // desktop: the editor slides back out to the right before it closes
    const [flashId, setFlashId] = useState(null);
    const [scrollToAsset, setScrollToAsset] = useState(null);
    const [flashExtra, setFlashExtra] = useState([]);   // earlier cards highlighted together with the new one
    const scrollRef = useRef(null);
    /* toast shown just above the text box ("Se cambió Mateo por Toño · Deshacer") */
    const [toast, setToast] = useState(null);
    const toastTimer = useRef(null);
    const showToast = (tt) => { clearTimeout(toastTimer.current); setToast({ ...tt, id: Date.now() }); toastTimer.current = setTimeout(() => setToast(null), 6000); };
    useEffect(() => () => clearTimeout(toastTimer.current), []);

    /* ----- Derived ----- */
    const logged = {};
    comments.forEach((c) => c.tags.forEach((tg) => { if (tg.kind === 'swap' && !tg.replaced) logged[tg.cat] = tg.assetId; }));   // skips replaced choices
    const latestScript = stagedScript ?? video.script ?? RR.SCRIPT;
    const dirty = text.trim().length > 0 || staged.length > 0;
    // Saving needs text or a real replacement; category tags alone aren't enough
    const canSend = text.trim().length > 0 || staged.some((p) => p.kind === 'swap' || p.kind === 'script');
    /* which staged choices replace an earlier one still in force (one per element per reel).
       Worked out on every redraw so the text box, the "leave" sheet and Send all agree. */
    const undoMode = RR.REPLACE_MODE !== 'sheet';
    const conflictsOf = (list) => list.filter(isAssetPill).map((pill) => {
      const comment = comments.find((c) => c.tags.some((tg) => tg.cat === pill.cat && isLiveAsset(tg)));
      return comment ? { pill, comment, oldTag: comment.tags.find((tg) => tg.cat === pill.cat && isLiveAsset(tg)) } : null;
    }).filter(Boolean);
    const conflictsNow = conflictsOf(staged);
    /* where the library's choices go: into the open box next to the point, otherwise the general box (the script is always the general one's) */
    const libStaged = ctx ? (ctx.tags || []) : staged;
    const setLibStaged = (fn) => (ctx ? RR.patchReelDraft(key, (d) => ({ tags: fn(d.tags || []) })) : setStaged(fn));
    const libText = ctx ? (ctx.text || '') : text;
    const aheadText = (cf) => (cf.pill.kind === 'script' ? RR.REPLACE.aheadScript : RR.REPLACE.ahead(RR.tagLabel(cf.oldTag)));
    /* The line starts with the element's own icon (person, music note…),
       so with two waiting tags it's clear which one each line belongs to. Wording: RR.REPLACE.ahead ("En lugar de Ximena"). */
    const aheadLines = (list, cls = 'px-3 pt-2') => list.length > 0 && html`<div class=${cx('flex flex-col gap-1', cls)}>
      ${list.map((cf) => html`<p key=${cf.pill.cat} class="flex items-start gap-1.5 text-[13px] leading-snug text-muted">
        <span class="inline-flex shrink-0 justify-center text-[11px]" style=${{ marginTop: 2, width: 12 }}><${Icon} name=${RR.category(cf.pill.cat).icon} /></span><span class="min-w-0 wrap-any">${aheadText(cf)}</span></p>`)}
    </div>`;
    // Keyboard layout (list / library step aside). It follows the REAL visible area (kbVisible, defined just below),
    // not just the tap on the text box, so the screen never gets rearranged before the keyboard has actually
    // changed the screen size (that mismatch made the video stretch for a moment). See "Keyboard handling".
    /* Keyboard handling.
       - The keyboard counts as open from the moment the text box is focused/tapped until the page
         shows it has gone (screen back to full size) or the box loses focus. Android lets you hide the
         keyboard without the box losing focus, so focus alone can't be trusted.
       - Inside a frame the host page scrolls when the keyboard opens and hides the top of our screen;
         `clip` is how much, and we push our content down by that amount so nothing ends up off-screen. */
    const clip = RR.useClippedTop(rootRef, kbOpen);
    const shrunk = RR.useViewportShrunk();
    const innerH = RR.useInnerHeight();
    const frameVV = RR.useFrameViewport();            // only inside a frame, and only if the browser reports it
    const frameShrunk = RR.inFrame && frameVV != null && frameVV < innerH - 120;
    useEffect(() => {
      if (!kbOpen) { kbSeen.current = false; return undefined; }
      if (clip > 60 || shrunk || frameShrunk) { kbSeen.current = true; return undefined; }
      if (!kbSeen.current) return undefined;
      // Only treat the keyboard as gone if it stays gone for a moment (avoids flicker while it animates)
      const tm = setTimeout(() => { kbSeen.current = false; setKbOpen(false); }, 250);
      return () => clearTimeout(tm);
    }, [clip, shrunk, frameShrunk, kbOpen]);
    const padTop = kbOpen ? clip : 0;
    // Is the keyboard really on screen? (the visible area shrank, the host page scrolled, or the frame cap below applies)
    const est = Math.round((window.screen.height || 0) * 0.42);
    const capWhy = RR.inFrame && kbOpen && clip <= 20
      ? (frameVV != null && frameVV < innerH - 80 ? 'reported' : (est > 200 && innerH > est + 80 ? 'estimate' : 'none')) : 'none';
    const kbVisible = clip > 60 || shrunk || frameShrunk || capWhy !== 'none';
    const hideWorkspace = kbOpen && kbVisible && !scriptEdit;
    const libVisible = !!libCat && !scriptEdit && !hideWorkspace;  // library on screen (hidden while the keyboard is open)
    // No comments and nothing else open: the video grows to fill all the space above the chips
    const fillMode = comments.length === 0 && !libVisible && !scriptEdit;
    // Player is "flexible" (takes the space that is left) when empty or while the keyboard is open;
    // otherwise it is the small fixed-height player.
    // Video flexes to fill the free space whenever the comments list is the main view (it shrinks as comments are added,
    // down to a minimum size) and while the keyboard is open. With a library or the script editor open it is the small fixed player.
    const flexZone = hideWorkspace || (!libVisible && !scriptEdit);
    const MIN_ZONE1 = 'calc(clamp(130px, 20vh, 160px) + 60px)';   // smallest size of Zone 1 in list mode
    // The comments button lives in the chip row (pinned on the left), not on the video.
    // Shown only when there are comments AND the list is hidden (keyboard open or a library open).
    const showCommentsBtn = (hideWorkspace || libVisible) && comments.length > 0;
    const chipRowRef = useRef(null);
    const dockRef = useRef(null);   // the chips panel above the composer (outside the scrolling list)
    RR.useChipPeek(chipRowRef);

    /* The chip row keeps its sideways scroll position.
       The row is drawn in two places (under the comments, and on top of an open library), and it changes width
       when the keyboard opens (the pinned comments button appears); each time, the row would jump
       back to the start, pushing a chip the user had scrolled to out of view. So:
       1. the last position the user scrolled to is remembered (chipScroll) and put back, and
       2. if the selected chip would still be cut off, the row moves just enough to show it whole. */
    const chipScroll = useRef({ left: 0, atEnd: false });   // also remembers "scrolled all the way to the end"
    const chipRowSeen = useRef({ el: null, pinned: false, cat: null });
    useLayoutEffect(() => {
      const row = chipRowRef.current;
      const seen = chipRowSeen.current;
      if (!row) { seen.el = null; return; }
      if (seen.el === row && seen.pinned === showCommentsBtn && seen.cat === libCat) return;   // nothing changed
      chipRowSeen.current = { el: row, pinned: showCommentsBtn, cat: libCat };
      // If the user left the row at its end, keep it at the end (the row may now be narrower, e.g. keyboard open)
      row.scrollLeft = chipScroll.current.atEnd ? row.scrollWidth : chipScroll.current.left;
      const active = row.querySelector('[aria-pressed="true"]');
      if (active) {
        const r = row.getBoundingClientRect(); const a = active.getBoundingClientRect();
        const pad = 16;
        if (a.right > r.right - pad) row.scrollLeft += a.right - (r.right - pad);
        else if (a.left < r.left + pad) row.scrollLeft -= (r.left + pad) - a.left;
      }
    });
    const rememberChipScroll = (row) => {
      chipScroll.current = { left: row.scrollLeft, atEnd: row.scrollLeft > 0 && row.scrollLeft >= row.scrollWidth - row.clientWidth - 2 };
    };

    /* phone "Back" key. Each open layer closes in turn, from the top one down:
       "..." menu -> character preview -> (sheets & dialogs handle themselves) -> script editor -> library -> this screen.
       The last step uses the same rules as the X / arrow button (asks first if there's an unsent change). */
    RR.useBack(!panel, () => tryClose());   // not in the desktop panel (nothing to go back from)
    RR.useBack(!!menu, () => setMenu(null));
    RR.useBack(!!lightbox, () => setLightbox(null));


    /* Inside a frame (shared artifact link) the phone keyboard does not shrink the frame: it covers the bottom
       of it, and the browser slides the whole page up to keep the composer visible, which pushes the top of
       the frame (Zone 1) out of view. The frame cannot see that directly, so while the keyboard is open we
       make the app only as tall as the area that stays visible, stuck to the bottom of the frame:
         1. if the browser reports the visible height, use it;
         2. otherwise use a safe estimate (42% of the phone's screen height);
         3. if the page itself scrolled (measured above as `clip`), the padTop shift handles it instead.
       The estimate is only used when the frame is clearly taller than that. */
    const capVal = capWhy === 'reported' ? frameVV : capWhy === 'estimate' ? est : null;
    const capInfo = capVal ? `${capWhy} ${capVal}` : capWhy;
    useEffect(() => {
      if (!RR.inFrame) return undefined;
      const root = document.documentElement;
      if (capVal) {
        root.style.setProperty('--app-h', capVal + 'px');
        root.style.setProperty('--app-top', `calc(100% - ${capVal}px)`);
      }
      return () => { root.style.removeProperty('--app-h'); root.style.removeProperty('--app-top'); };
    }, [capVal]);

    /* Hidden debug read-out: tap the elapsed time (0:00, bottom-left of the video) 5 times, or open with #debug */
    const [debug, setDebug] = useState(() => /debug/.test(window.location.hash));
    const [dbg, setDbg] = useState('');
    const taps = useRef([]);
    const tapDebug = () => {
      const now = Date.now();
      taps.current = [...taps.current.filter((x) => now - x < 2500), now];
      if (taps.current.length >= 5) { taps.current = []; setDebug((d) => !d); }
    };
    useEffect(() => {
      if (!debug) return undefined;
      const read = () => {
        const vv = window.visualViewport; const r = rootRef.current; const c = composerRef.current;
        const rr = r && r.getBoundingClientRect(); const cr = c && c.getBoundingClientRect();
        setDbg([
          `frame ${window.innerHeight} | vv ${vv ? Math.round(vv.height) : '-'} top ${vv ? Math.round(vv.offsetTop) : '-'} | screen ${window.screen.height}`,
          `kb ${kbOpen} | clip ${clip} | cap ${capInfo}`,
          `root ${rr ? Math.round(rr.top) + '..' + Math.round(rr.bottom) : '-'} | composer bottom ${cr ? Math.round(cr.bottom) : '-'}`,
        ].join('\n'));
      };
      read(); const id = setInterval(read, 400);
      return () => clearInterval(id);
    }, [debug, kbOpen, clip, capInfo]);

    /* Keep the composer (Zone 4) pinned right above the keyboard. When the keyboard opens, and every
       time the composer grows (more text, more pills), ask the browser to scroll it into view.
       The browser also scrolls a host page when this prototype is shown inside one. */
    useEffect(() => {
      if (!kbOpen) return undefined;
      const nudge = () => { if (composerRef.current) composerRef.current.scrollIntoView({ block: 'end', inline: 'nearest' }); };
      const timers = [60, 300, 700].map((ms) => setTimeout(nudge, ms));   // the keyboard takes a moment to slide in
      return () => timers.forEach(clearTimeout);
    }, [kbOpen]);
    useEffect(() => {
      if (kbOpen && composerRef.current) composerRef.current.scrollIntoView({ block: 'end', inline: 'nearest' });
    }, [text, staged.length, kbOpen]);

    /* which composer tags are new or updated right now (they get the "pop" animation for ~0.6s).
       `seenPills` remembers tags already on screen, so tags don't pop again just because the composer redraws. */
    const seenPills = useRef(new Set());
    const [freshPills, setFreshPills] = useState(() => new Set());
    useEffect(() => {
      const keys = staged.map(pillKey);
      const added = keys.filter((k) => !seenPills.current.has(k));
      seenPills.current = new Set(keys);
      if (!added.length) return undefined;
      setFreshPills((f) => new Set([...f, ...added]));
      const tm = setTimeout(() => setFreshPills((f) => new Set([...f].filter((k) => !added.includes(k)))), 600);
      return () => clearTimeout(tm);
    }, [staged]);

    /* ----- Effects ----- */
    // once a new draft starts, "Deshacer" would overwrite it, so the undo toast goes away
    useEffect(() => { if (dirty && toast && toast.undo) setToast(null); }, [dirty]);
    useEffect(() => () => { RR.previewMuted = false; RR.audio.stop(); }, []);
    useEffect(() => { RR.audio.stop(); }, [libCat]);
    // When a music preview ends, give the video its sound back
    useEffect(() => RR.audio.subscribe((cur) => {
      if (!cur && musicPreview.current) {
        const v = vRef.current;
        RR.previewMuted = false;
        if (v) { v.pause(); v.muted = panel ? RR.playerPrefs.muted : false; v.loop = false; }
        musicPreview.current = false;
      }
    }), []);
    // Warn before leaving the page with unsent changes (a lone category tag with nothing to send doesn't count)
    useEffect(() => {
      if (!canSend && !ctxCanSend) return;
      const h = (e) => { e.preventDefault(); e.returnValue = ''; };
      window.addEventListener('beforeunload', h);
      return () => window.removeEventListener('beforeunload', h);
    }, [canSend, ctxCanSend]);
    // Put the comments list back exactly where the user left it after the keyboard closes
    useLayoutEffect(() => {
      const sc = scrollRef.current;
      if (sc && !hideWorkspace && !libVisible && !scriptEdit && !marking) sc.scrollTop = savedScroll.current;
    }, [hideWorkspace, marking]);
    // a pin was clicked on the reel: bring its card into view and flash it
    useEffect(() => {
      if (!pf.jump || !scrollRef.current) return;
      const el = scrollRef.current.querySelector(`.rr-cm[data-sel="${pf.jump.n}"]`);
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const c = comments.find((x) => x.pin && x.pin.n === pf.jump.n);
      if (c) setFlashId(c.id);   // a comment without a pin only gets the selection ring on its time label
    }, [pf.jump]);
    // Scroll to and flash a newly saved card
    useEffect(() => {
      if (!flashId) return;
      // after a replacement, scroll so the EARLIER card sits at the top of the list (the new card is below it)
      const earlier = flashExtra.map((id) => document.getElementById('cm-' + id)).find(Boolean);
      const el = earlier || document.getElementById('cm-' + flashId);
      const sc = scrollRef.current;
      if (el && sc) {
        const r = el.getBoundingClientRect(); const sr = sc.getBoundingClientRect();
        sc.scrollTo({ top: sc.scrollTop + (r.top - sr.top) - (earlier ? 12 : sr.height / 3), behavior: 'smooth' });
      }
      const tm = setTimeout(() => { setFlashId(null); setFlashExtra([]); }, 700);
      return () => clearTimeout(tm);
    }, [flashId]);

    // After choosing in the lightbox, bring that card into view in the grid
    // scrollToAsset can be { id, pop: true } (tapping a tag in the text box): the item also gets a small "pop"
    useEffect(() => {
      if (!scrollToAsset) return;
      const id = scrollToAsset.id || scrollToAsset;
      const tm = setTimeout(() => {
        const el = scrollRef.current && scrollRef.current.querySelector(`[data-asset="${id}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          // the pop waits until the scroll has (mostly) finished, so it's seen
          if (scrollToAsset.pop) setTimeout(() => { el.classList.remove('lib-pop'); void el.offsetWidth; el.classList.add('lib-pop'); setTimeout(() => el.classList.remove('lib-pop'), 600); }, 320);
        }
        setScrollToAsset(null);
      }, 60);
      return () => clearTimeout(tm);
    }, [scrollToAsset]);

    /* ----- Player actions ----- */
    const togglePlay = () => {
      if (RR.audio.current) RR.audio.stop();
      const v = vRef.current; if (!v) return;
      v.paused ? v.play().catch(() => {}) : v.pause();
    };
    /* Tapping the player must not steal focus from the text box (that would close the keyboard).
       `keepKb` is a short-lived flag set on touch/press; onBlur of the text box checks it. */
    const keepKb = useRef(false);
    const markKeep = () => {
      if (!kbOpen) return;
      keepKb.current = true;
      setTimeout(() => { keepKb.current = false; }, 400);
    };
    const holdKeyboard = (e) => { if (kbOpen) { e.preventDefault(); markKeep(); } };  // mouse-down: don't move focus
    /* "Marcar punto" (phone). The reel pauses, the keyboard closes and the comments, the open library and the composer hide, so the
       video has a predictable size (all the height, object-contain: the whole frame, no crop) while the person aims. The scrubber
       and play / pause stay, to choose the frame. One tap on the picture places the point on the frame on screen (or moves it, same
       number) and ends the mode; a tap on the empty bands does nothing and the mode stays on. Cancel: "Cancelar", the ✕ or Back. */
    const [markTick, setMarkTick] = useState(0);   // +1 = a point was just placed: the text box takes the keyboard
    const startMark = () => {
      if (inputRef.current) inputRef.current.blur();
      setKbOpen(false); setLibCat(null); setMenu(null); pf.clear();
      if (RR.audio.current) RR.audio.stop();
      const v = vRef.current; if (v && !v.paused) v.pause();
      setMarking(true);
    };
    const shownVideo = () => (useCanvas ? vBoxRef.current && vBoxRef.current.querySelector('canvas') : vRef.current);
    const videoSize = () => { const v = vRef.current; return v && v.videoWidth ? { w: v.videoWidth, h: v.videoHeight } : null; };
    const markAt = (e) => {
      const el = shownVideo(); const nat = videoSize(); const v = vRef.current;
      const map = el && nat ? RR.mediaMap(el, nat) : null;
      const at = map && map.toMedia(e.clientX, e.clientY);
      if (!at) return;
      RR.primeKeyboard();   // iPhone: must run inside the tap, before any state change, seek or timer (see js/ui.js)
      if (!v.paused) v.pause();   // playing while aiming: the tap pauses first, then marks the frame on screen
      const tt = Math.round(v.currentTime * 1000) / 1000;
      RR.placeReelDraft(video, { x: at.x, y: at.y, t: tt, w: map.natural.w, h: map.natural.h });
      RR.seekTo(v, tt);
      setT(tt);
      setMarking(false);
      setMarkTick((k) => k + 1);
    };
    // runs once the normal layout is back, so the text box is on screen again
    useEffect(() => { if (markTick) RR.takeKeyboard(inputRef.current); }, [markTick]);
    RR.useBack(marking, () => setMarking(false));
    /* Phone pins use the desktop player's model (RR.PinLayer `api`): drag with a finger after a 250 ms hold (with a loupe of the video frame), tap to select, a tap on the video
       with a selection only lets go of it, and "Mostrar puntos" (RR.playerPrefs.showPins, the same switch as desktop). A selection or a new change turns the pins back on. */
    const [showPins, setShowPinsRaw] = useState(RR.playerPrefs.showPins !== false);
    const setShowPins = (v) => { RR.playerPrefs.showPins = v; setShowPinsRaw(v); };
    const sentPinCount = panel || video.status === 'discarded' ? 0 : comments.filter((c) => c.pin).length;
    const prevSentPins = useRef(sentPinCount);
    useEffect(() => { if (sentPinCount > prevSentPins.current && !showPins) setShowPins(true); prevSentPins.current = sentPinCount; }, [sentPinCount]);
    useEffect(() => { if (!panel && pf.selN != null && !showPins) setShowPins(true); }, [pf.selN]);
    const phonePinApi = {
      playing,
      movable: () => takesPins && !marking && !readOnly,
      onMove: (p, at, final) => {
        if (p.state === 'new') { RR.setReelPinDraft(key, (old) => (old ? { ...old, pin: { ...old.pin, x: at.x, y: at.y } } : old)); return; }
        if (!final) return;
        const c = comments.find((x) => x.id === p.key);
        if (c && c.pin) dispatch({ type: 'UPDATE_COMMENT', key, id: c.id, changes: { pin: { ...c.pin, x: at.x, y: at.y } } });   // moving changes only x / y (t, frame and number stay)
      },
      onOpen: () => RR.takeKeyboard(inputRef.current),   // still inside the tap: the keyboard opens on the text box
      loupe: () => { const v = vRef.current; return v && v.videoWidth ? { video: v, w: v.videoWidth, h: v.videoHeight } : null; },
    };
    // a tap on the video with a pin selected only lets go of it (the keyboard stays); otherwise it plays / pauses
    const tapVideo = () => { if (pf.selN != null) { pf.deselect(); return; } togglePlay(); };
    // the scrubber's marks (indicators only) and the seconds bubble shown while the finger drags the thumb
    const [scrubbing, setScrubbing] = useState(false);
    const scrubWrapRef = useRef(null);
    useEffect(() => {
      if (!scrubbing) return undefined;
      /* Android takes over a drag on the range and sends pointercancel at once, so only the end of the touch (or pointerup) closes the bubble, a moment
         later so a tap still shows it; the idle timer is the safety net if no end event ever arrives. */
      let tm = setTimeout(() => setScrubbing(false), 1500);   // idle: no change for a while (e.g. a keyboard-driven change)
      const off = () => { clearTimeout(tm); tm = setTimeout(() => setScrubbing(false), 350); };
      window.addEventListener('pointerup', off); window.addEventListener('touchend', off); window.addEventListener('touchcancel', off);
      return () => { clearTimeout(tm); window.removeEventListener('pointerup', off); window.removeEventListener('touchend', off); window.removeEventListener('touchcancel', off); };
    }, [scrubbing, t]);
    const tickMarks = panel || video.status === 'discarded' ? [] : [
      ...comments.filter((c) => c.pin && c.pin.t != null).map((c) => ({ key: c.id, kind: 'pin', n: c.pin.n, t: c.pin.t, state: 'sent' })),
      ...(ownPin ? [{ key: 'new', kind: 'pin', n: ownPin.n, t: ownPin.t, state: 'new' }] : []),
      ...comments.filter((c) => c.time != null && !c.pin).map((c) => ({ key: 'c:' + c.id, kind: 'cm', t: c.time, state: 'sent' })),
    ];
    // "Ocultar teclado" button (in the composer row): closes the keyboard only. Whatever was behind it (comments or an open library) comes back.
    const seek = (s) => { const v = vRef.current; if (v) v.currentTime = s; setT(s); };
    // clicking a card with a pin: the reel jumps to the pin's exact moment and stays paused there
    const showPinMoment = (p) => {
      const v = vRef.current;
      if (RR.audio.current) RR.audio.stop();
      if (v) { v.pause(); v.currentTime = p.t; }
      setT(p.t);
    };
    // a point with nothing written, no tag and no script, left behind by playing or scrubbing, goes (as an empty box does on the desktop, DECISIONS §8): it marks nothing
    const dropEmptyPoint = () => {
      const d = RR.reelPinDrafts[key];
      if (d && !panel && !(d.text || '').trim() && !(d.tags || []).length && !staged.length && !stagedScript) RR.setReelPinDraft(key, null);
    };
    const scrub = (s) => { dropEmptyPoint(); seek(s); setTsOn(true); };  // scrubbing turns the timestamp on
    /* The phone's timeline is dragged by our own touch layer, not by the native <input type="range">: Safari only drags that control when the finger
       starts exactly on its thumb, and it takes a press elsewhere for a long press on text (system loupe). The <input> stays under the layer
       (no pointer events) as the slider for screen readers and keyboards. While dragging, a new frame is asked only when the previous one arrived
       (`seeked`), always with the last wanted value; on release the video goes to the exact second. (`fastSeek` is not used: it lands on keyframes.) */
    const scrubDrag = useRef(null);
    const seekDrag = (d, s) => {
      const v = vRef.current;
      if (!v || scrubDrag.current !== d) return;
      if (d.busy) { d.pending = s; return; }
      d.busy = true; d.pending = null;
      let over = false;
      const done = () => {
        if (over) return; over = true; clearTimeout(tm); v.removeEventListener('seeked', done); d.busy = false;
        if (d.pending != null) seekDrag(d, d.pending);
      };
      const tm = setTimeout(done, 400);   // a seek to the same instant may never fire `seeked`
      v.addEventListener('seeked', done);
      v.currentTime = s;
    };
    const scrubFrom = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      return dur ? Math.min(dur, Math.max(0, ((e.clientX - r.left - 6.5) / Math.max(1, r.width - 13)) * dur)) : 0;
    };
    /* the seconds bubble is also written straight into the page on every move: re-rendering this whole screen per touch event can lag behind a finger */
    const bubbleRef = useRef(null);
    const paintBubble = (s) => {
      const b = bubbleRef.current, w = scrubWrapRef.current;
      if (!b || !w || !dur) return;
      b.textContent = RR.formatTime(s);
      b.style.left = (6.5 + Math.max(0, w.clientWidth - 13) * (s / dur)) + 'px';
    };
    const scrubDown = (e) => {
      if (!dur || scrubDrag.current) return;
      e.preventDefault();   // the press must not take the focus (an open keyboard stays open)
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* no capture: the move events still arrive over the layer */ }
      const d = { id: e.pointerId, busy: false, pending: null, last: 0 };
      scrubDrag.current = d;
      dropEmptyPoint(); setTsOn(true); setScrubbing(true);
      d.last = scrubFrom(e); setT(d.last); paintBubble(d.last); seekDrag(d, d.last);
    };
    const scrubMove = (e) => {
      const d = scrubDrag.current;
      if (!d || d.id !== e.pointerId) return;
      d.last = scrubFrom(e); setT(d.last); paintBubble(d.last); seekDrag(d, d.last);
    };
    const scrubUp = (e) => {
      const d = scrubDrag.current;
      if (!d || d.id !== e.pointerId) return;
      scrubDrag.current = null;
      const v = vRef.current;
      if (v) v.currentTime = d.last;
      setT(d.last);
    };
    // playing does not clear the red dot (see RR.needsDecision)

    const preview = (asset) => {
      if (RR.audio.current === asset.id) { RR.audio.stop(); return; }
      const v = vRef.current;
      const isMusic = asset.id.startsWith('m');
      if (v) {
        if (isMusic) { RR.previewMuted = true; v.muted = true; v.loop = true;   // the main player would re-apply its own mute setting on every render (RR.previewMuted keeps it silent)
           v.play().catch(() => {}); }
        else v.pause();
      }
      musicPreview.current = isMusic;
      RR.audio.play(asset.id, RR.src(asset.file), { loop: isMusic });
    };

    /* ----- Pills ----- */
    const upsertPill = (pill) => (pill.kind === 'script' ? setStaged : setLibStaged)((s) => {
      const i = s.findIndex((p) => p.cat === pill.cat);
      if (i < 0) return [...s, pill];
      const n = [...s]; n[i] = pill; return n;
    });
    const addCatPill = (cat) => setLibStaged((s) => (s.some((p) => p.cat === cat) ? s : [...s, { kind: 'cat', cat }]));
    const unstageSwap = (cat) => {
      if (libText.trim()) upsertPill({ kind: 'cat', cat });
      else setLibStaged((s) => s.filter((p) => p.cat !== cat));
    };
    const removePill = (pill) => {
      if (pill.kind === 'script') setStagedScript(null);
      setStaged((s) => s.filter((p) => p !== pill));
    };
    /* One rule for choosing in a library (list, grid and the big character preview).
       The selected item always shows what the reel will use: the new pick if there is one, otherwise the choice
       already sent (ELEGIDO), otherwise the item that is in the reel now (EN EL REEL).
       - tapping that item, or the new pick again -> no new change (the new pick, if any, is removed); picking ELEGIDO again
         simply means "keep my earlier choice" (it must not create a second change for the same choice)
       - tapping any other item -> it becomes the new pick
       With an earlier choice, the item EN EL REEL can be picked to go back to it ("→ Sofía", "En lugar de Valentina"). */
    const pickAsset = (cat, asset) => {
      const current = libStaged.find((p) => p.cat === cat && p.kind === 'swap');
      const base = logged[cat] || RR.libraryFor(cat)[0].id;   // what the reel uses without a new pick
      if (asset.id === base || (current && current.assetId === asset.id)) { if (current) unstageSwap(cat); return; }
      upsertPill({ kind: 'swap', cat, assetId: asset.id });
    };
    const toggleAsset = (asset) => pickAsset(libCat || 'personaje', asset);

    /* ----- Chips & typing ----- */
    const closeLibrary = () => setLibCat(null);
    // Round comments button on the video: back to the comments list and close the keyboard
    const showComments = () => { setLibCat(null); setKbOpen(false); if (inputRef.current) inputRef.current.blur(); };
    const tapChip = (cat) => {
      skipDrawerAnim.current = false;
      if (libCat === cat) { closeLibrary(); return; }
      setLibCat(cat);
      if (libText.trim()) addCatPill(cat);
      if (focused && inputRef.current) inputRef.current.blur();
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    };
    /* tapping a tag in the text box (not its "x") takes you to that element:
       - a choice (e.g. "→ Rodrigo")  -> opens its library, scrolls to the chosen item and gives it a small "pop"
       - a topic tag (e.g. "Música")  -> opens its library at the top
       - "Guion editado"              -> reopens the script editor with the edited text
       The keyboard closes, as when tapping a chip. */
    const openFromTag = (p) => {
      if (inputRef.current) inputRef.current.blur();
      if (p.kind === 'script') { setLibCat(null); setScriptEdit({ target: 'stage', text: latestScript }); return; }
      setLibCat(p.cat);
      if (p.kind === 'swap') setScrollToAsset({ id: p.assetId, pop: true });
      else if (scrollRef.current) scrollRef.current.scrollTop = 0;
    };
    const onType = (val) => {
      setText(val);
      if (libCat && val.trim().length > 0) setStaged((s) => (s.some((p) => p.cat === libCat) ? s : [...s, { kind: 'cat', cat: libCat }]));
    };

    /* ----- Send (1 send = 1 change card) ----- */
    const toTag = (p) => (p.kind === 'script' ? { kind: 'script', cat: 'guion', text: stagedScript } : { ...p });
    const resetComposer = () => { setText(''); setStaged([]); setStagedScript(null); setTsOn(false); intentRef.current = false; };
    /* opts.ctx = send the box next to the point (its own text and tags, its point) instead of the general box */
    const send = (opts = {}) => {
      const fromCtx = !!opts.ctx && !!ctx;
      const src = fromCtx
        ? { text: ctx.text || '', staged: ctx.tags || [], ok: ctxCanSend, pin: ctx.pin, script: null, conflicts: conflictsOf(ctx.tags || []) }
        : { text, staged, ok: canSend, pin, script: stagedScript, conflicts: conflictsNow };
      const body = src.text.trim();
      if (!src.ok) return;
      // Single-override rule: one replacement per category per video (only choices still in force count)
      const conflicts = src.conflicts;   // worked out once per redraw (see conflictsNow above)
      /* ONE rule for every replacement: the newest choice always goes on its own NEW comment card
         (with the text just written, or with the gray sentence "Cambiar el personaje por Valentina" if there's none).
         The earlier comment:
         - has text or replies -> it stays as it is; only its old choice is crossed out and marked "Anterior"
         - has no text (only the choice) -> the old choice is removed, and the card too if nothing is left
         So a sentence written about one character never ends up next to another one. */
      // Group the conflicts by the comment they touch (one comment can hold several choices)
      const groups = [];
      conflicts.forEach((cf) => {
        let g = groups.find((x) => x.comment.id === cf.comment.id);
        if (!g) { g = { comment: cf.comment, items: [] }; groups.push(g); }
        g.items.push(cf);
      });
      const hasWords = (c) => !!c.text || c.replies.length > 0;
      // the sheet below is only used when RR.REPLACE_MODE is 'sheet' (data.js); 'undo' skips it
      if (conflicts.length && !opts.replace && !undoMode) {
        // A bottom sheet that SHOWS what changes. tags on top, the comment's text below (same order as a comment card)
        const W = RR.REPLACE;
        // the caption sits ABOVE the box(es), once: "Tu comentario anterior:" or, with more than one
        // earlier comment, "Tus comentarios anteriores:". It makes the buttons' "comentario" clearly mean these, not the text just written.
        const preview = html`<p class="mt-3 text-[14px] font-medium text-muted">${groups.length > 1 ? RR.REPLACE.previousCaptionMany : RR.REPLACE.previousCaption}</p>
        <div class="mt-1.5 flex flex-col gap-2">
          ${groups.map((g) => html`<div key=${g.comment.id} class="flex flex-col gap-2 rounded-xl bg-background p-3">
            ${g.items.map((cf) => html`<div key=${cf.pill.cat} class="flex min-w-0 flex-wrap items-center gap-1.5">
              <${TagBadge} tag=${cf.oldTag} size="sm" struck=${true} />
              <${Icon} name="arrow-right-long" class="text-[12px] text-muted" />
              <${TagBadge} tag=${cf.pill} size="sm" />
            </div>`)}
            ${g.comment.text && html`<p class="clamp-2 wrap-any whitespace-pre-line text-[14px] leading-relaxed">${g.comment.text}</p>`}
          </div>`)}
        </div>`;
        /* The buttons say what happens (no gray explanation line):
           - one earlier comment with text  -> "Cambiar y conservar comentario" (main) + "Cambiar y editar comentario"
           - several earlier comments with text (rare) -> "Cambiar y conservar comentarios" (editing would be ambiguous)
           - earlier comment(s) without text -> just "Cambiar" (its old choice is removed; nothing to keep or edit)
           Wording in RR.REPLACE (data.js). No "Cancelar": the X, tapping outside, dragging down or Back close the sheet. */
        const kept = groups.filter((g) => hasWords(g.comment));
        const go = (extra) => { setDialog(null); send({ ...opts, replace: true, ...extra }); };
        const actions = kept.length === 1
          ? [{ label: W.keepOne, variant: 'primary', onClick: () => go() },
             { label: W.editOne, variant: 'secondary', onClick: () => go({ editAfter: kept[0].comment }) }]
          : kept.length > 1
            ? [{ label: W.keepMany, variant: 'primary', onClick: () => go() }]
            : [{ label: W.confirm, variant: 'primary', onClick: () => go() }];
        setDialog({
          sheet: true,
          title: W.title(RR.joinList(groups.flatMap((g) => g.items.map((cf) => RR.category(cf.pill.cat).about)))),
          extra: preview,
          actions,
        });
        return;
      }
      let flash = null;
      // a snapshot of everything as it was, for "Deshacer"
      const before = { comments, script: video.script, text, staged, stagedScript, tsOn, pin, ctx: fromCtx ? RR.reelPinDrafts[key] : null };   // + the point (and its box)
      const earlierKept = [];
      groups.forEach(({ comment, items }) => {
        const replaces = (tg) => isLiveAsset(tg) && items.some((cf) => cf.pill.cat === tg.cat);
        if (hasWords(comment)) {
          dispatch({ type: 'UPDATE_COMMENT', key, id: comment.id, changes: { tags: comment.tags.map((tg) => (replaces(tg) ? { ...tg, replaced: true } : tg)) } });   // keep, cross out
          earlierKept.push(comment.id);
        } else {
          const tags = comment.tags.filter((tg) => !replaces(tg));                                                  // remove
          if (tags.length === 0) dispatch({ type: 'DELETE_COMMENT', key, id: comment.id });
          else { dispatch({ type: 'UPDATE_COMMENT', key, id: comment.id, changes: { tags } }); earlierKept.push(comment.id); }
        }
      });
      // Every staged choice goes on the new comment
      /* a choice that replaces an earlier one remembers it ("prev"), so deleting this new comment later
         brings the earlier choice back (un-crossed, or its card restored if it had been removed). */
      const rest = src.staged.map((p) => {
        const tag = toTag(p);
        const cf = conflicts.find((x) => x.pill === p);
        if (cf) tag.prev = { commentId: cf.comment.id, tag: cf.oldTag, kept: hasWords(cf.comment), time: cf.comment.time, createdAt: cf.comment.createdAt };
        return tag;
      });
      if (body || rest.length) {
        const id = RR.newId('c');
        // + the point not sent yet (its number and its "En 0:04" are set by the store, see ADD_COMMENT)
        dispatch({ type: 'ADD_COMMENT', key, id, text: body, time: body && tsOn && !fromCtx ? Math.floor(t) : null, tags: rest, pin: src.pin || undefined });
        flash = id;
        if (src.pin) RR.setReelPinDraft(key, null);
      }
      if (fromCtx) {
        // the box closed: nothing to focus (the point's box was the only thing that had it)
      } else {
        if (stagedScript != null) dispatch({ type: 'SET_SCRIPT', key, text: stagedScript });
        resetComposer();
        setLibCat(null);
        if (inputRef.current) inputRef.current.blur();
      }
      setFlashId(flash);
      /* 'undo' mode: highlight the earlier card(s) too and offer "Deshacer" (not when leaving the screen) */
      if (undoMode && conflicts.length && !opts.thenClose) {
        setFlashExtra(earlierKept);
        const W = RR.REPLACE;
        const one = conflicts[0];
        const msg = conflicts.length > 1 ? W.doneMany(conflicts.length)
          : one.pill.kind === 'script' ? W.doneScript : W.done(RR.tagLabel(one.oldTag), RR.tagLabel(one.pill));
        showToast({ text: msg, action: W.undo, undo: true, onAction: () => {
          dispatch({ type: 'RESTORE_COMMENTS', key, comments: before.comments, script: before.script });
          if (before.ctx) RR.setReelPinDraft(key, before.ctx);   // the box next to the point comes back as it was
          else { setText(before.text); setStaged(before.staged); setStagedScript(before.stagedScript); setTsOn(before.tsOn); }
          if (before.pin && onPin) { onPin(before.pin); RR.patchReelDraft(key, { text: before.text }); }   // the phone's point comes back too (with the next free number) and its text
          if (!before.ctx) seenPills.current = new Set(before.staged.map(pillKey));   // the tags come back without the "pop"
        } });
      }
      // "Cambiar y editar comentario" -> once saved, open the earlier comment in the edit sheet
      // The sheet is titled "Editando comentario anterior" so it isn't mistaken for the comment just sent
      if (opts.editAfter) setSheet({ type: 'edit', commentId: opts.editAfter.id, text: opts.editAfter.text || '', title: RR.REPLACE.editTitle });
      if (opts.thenClose) close();   // "Enviar y salir": leave only once the change has really been sent
      if (opts.after) opts.after();   // desktop: resume the navigation that was waiting
    };

    /* ----- Leaving ----- */
    const close = () => { closing.current = true; delete RR.panelDrafts[key]; RR.audio.stop(); onClose(vRef.current ? vRef.current.currentTime : 0); };
    const tryClose = () => {
      if (scriptEdit) { setScriptEdit(null); return; }
      // Inside a library the arrow means "back to the comments" (the pick stays in the composer)
      if (libCat) { showComments(); return; }
      // a point with nothing written and no tag cannot be sent and would come back as a ghost: it goes, as an empty box does on the desktop (DECISIONS §8)
      if (ownPin && !text.trim() && staged.length === 0 && !stagedScript) RR.setReelPinDraft(key, null);
      if (leaveGuard(null)) return;
      close();
    };
    /* the "unsent change" alert is shared. On the phone it guards closing this screen (proceed = null: leave through close());
       on desktop it guards navigating away (day list, week / month, sidebar): proceed = the navigation to resume after "Enviar y salir" / "Salir sin enviar".
       Returns true when the alert was shown. */
    const leaveGuard = (proceed, mode) => {
      // Only warn when there is something to send (a lone category tag is not worth a warning), in either box
      if ((canSend || ctxCanSend || hiddenGen) && !readOnly) {
        // the box next to the point: "2 · 0:04: «quitar la calabaza»" (or the gray sentence when it only has a replacement)
        // each unsent box is drawn like the saved change it will become (the thread's card): its point's number, tags and moment on top, then its text
        const pendingCard = (pn, tags, time, txt) => {
          const hasHead = pn != null || tags.length > 0 || time != null;
          const sentence = !txt && RR.swapSentence(tags);
          return html`<div class="rr-cm-pending min-w-0 rounded-2xl px-3.5 py-3">
            ${hasHead && html`<div class="flex flex-wrap items-center gap-1.5">
              ${pn != null && html`<${RR.PinBadge} n=${pn} time=${time} />`}
              ${tags.map((tg) => html`<${TagBadge} key=${pillKey(tg)} tag=${tg} size="sm" />`)}
              ${pn == null && time != null && html`<${TimeBadge} time=${time} />`}
            </div>`}
            ${txt && html`<p class=${cx('wrap-any whitespace-pre-line text-[15px] leading-relaxed', hasHead && 'mt-1')} style=${{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>${txt}</p>`}
            ${sentence && html`<p class=${cx('wrap-any text-[14px] italic leading-relaxed text-muted', hasHead && 'mt-1')}>${sentence}</p>`}
          </div>`;
        };
        const ctxPending = ctxCanSend && pendingCard(ctx.pin.n, ctx.tags || [], Math.floor(ctx.pin.t || 0), (ctx.text || '').trim());
        // phone with a point: the box edits the point's text, so the card carries its number and moment; the general text hidden behind it is a card of its own
        const generalPending = canSend && html`<div class="flex flex-col gap-2">
          ${undoMode && aheadLines(conflictsNow, '')}
          ${pendingCard(ownPin ? ownPin.n : null, staged, ownPin ? Math.floor(ownPin.t || 0) : tsOn && text.trim() ? Math.floor(t) : null, text.trim())}
        </div>`;
        const hiddenPending = hiddenGen && pendingCard(null, [], null, genText.trim());
        const pending = html`<div class="mt-3 flex flex-col gap-2">${ctxPending}${generalPending}${hiddenPending}</div>`;
        /* A bottom sheet, not a centred dialog. No "Seguir editando": tapping outside the
           sheet, dragging it down or the phone's Back key closes it and leaves everything as it was (the draft stays in
           the text box; the keyboard is NOT opened automatically). */
        setDialog({
          sheet: true,
          title: mode === 'approve' ? '¿Aprobar el reel sin enviar tu cambio?' : '¿Salir sin enviar tu cambio?',
          body: mode === 'approve' ? 'Aún no se lo has enviado al equipo. Si apruebas ahora, se descartará:' : 'Aún no se lo has enviado al equipo:',
          extra: pending,
          actions: [
            /* approving: the main action sends the change (the reel then stays under review, so there is nothing to approve); the other discards it and approves */
            { label: mode === 'approve' ? 'Enviar cambio' : 'Enviar y salir', variant: 'primary', onClick: () => {
              setDialog(null);
              const last = mode === 'approve' ? {} : proceed ? { after: proceed } : { thenClose: true };
              // the general text hidden behind a phone's point goes as its own change, first
              if (hiddenGen) { dispatch({ type: 'ADD_COMMENT', key, id: RR.newId('c'), text: genText.trim(), time: null, tags: [] }); setGenText(''); }
              // both boxes pending: the point's change goes first, then the general one (which then resumes the navigation)
              if (ctxCanSend && canSend) { send({ ctx: true }); send(last); } else if (ctxCanSend) send({ ...last, ctx: true }); else if (canSend) send(last);
              else if (last.thenClose) close(); else if (last.after) last.after();
            } },
            { label: mode === 'approve' ? 'Aprobar sin enviar' : 'Salir sin enviar', variant: 'dangerGhost', onClick: () => {
              setDialog(null);
              if (!proceed) { if (onPin) onPin(null); close(); return; }   // phone: the point and its text are dropped too
              resetComposer(); delete RR.panelDrafts[key];   // desktop: the draft is dropped, then the navigation goes ahead
              latestDraft.current = { text: '', staged: [], stagedScript: null, tsOn: false };   // (or unmounting would save it again)
              if (onPin) onPin(null);   // its point and its box too
              proceed();
            } },
          ],
        });
        return true;
      }
      return false;
    };
    const guardRef = useRef(null);
    guardRef.current = leaveGuard;
    /* tells the main screen whether this reel has an unsent change, so "Aprobar reel" can look disabled and ask first (RR.usePendingDraft) */
    useEffect(() => {
      if (!panel) return undefined;
      RR.pendingDraft = { key, active: (canSend || ctxCanSend) && !readOnly, ask: (proceed) => guardRef.current(proceed, 'approve'),
        askLeave: (proceed) => guardRef.current(proceed, 'leave') };   // askLeave: another day / week / month / section (RR.guardedDispatch, js/app.js)
      window.dispatchEvent(new Event('rr-pending'));
      return () => { RR.pendingDraft = null; window.dispatchEvent(new Event('rr-pending')); };
    }, [canSend, ctxCanSend, readOnly, key]);
    // the player's box sends through this (its text and tags live in the draft, the sending rules here)
    useEffect(() => {
      if (!panel) return undefined;
      // the player's globe over a sent pin edits a script change and deletes through the same functions as the card's menu
      const byId = (id) => comments.find((c) => c.id === id);
      RR.panelApi[key] = { sendCtx: () => send({ ctx: true }), edit: (id) => { const c = byId(id); if (c) startEdit(c); }, remove: (id) => { const c = byId(id); if (c) confirmDelete(c); } };
      return () => { delete RR.panelApi[key]; };
    });
    /* desktop: any click on the main menu or the day list / week / month controls asks first when there is an unsent change.
       Capture phase so it runs before the app's own handlers; the click is replayed (with the guard off) once the person decides. */
    useEffect(() => {
      if (!panel) return undefined;
      let bypass = false;
      const onClick = (e) => {
        if (bypass || !e.target.closest) return;
        const el = e.target.closest('button, [role="tab"], a');
        if (!el || !el.closest('nav[aria-label="Menú principal"], aside[aria-label="Días de la semana"]')) return;
        if (el.getAttribute('aria-label') === 'Abrir menú' || el.getAttribute('aria-current') === 'true' || el.getAttribute('aria-selected') === 'true') return;
        const resume = () => setTimeout(() => { bypass = true; try { el.click(); } finally { bypass = false; } }, 60);
        if (guardRef.current(resume)) { e.stopPropagation(); e.preventDefault(); }
      };
      document.addEventListener('click', onClick, true);
      return () => document.removeEventListener('click', onClick, true);
    }, []);

    /* ----- Script editing ----- */
    const leaveScript = (then) => {
      if (!panel) { then(); return; }
      setScriptLeaving(true);
      setTimeout(() => { skipDrawerAnim.current = true; setScriptLeaving(false); then(); }, 240);   // the accordion comes back already open (no unfolding animation)
    };
    const finishScript = (sendNow) => {
      const val = scriptEdit.text;
      if (scriptEdit.target === 'stage') {
        setStagedScript(val);
        upsertPill({ kind: 'script', cat: 'guion' });
        if (sendNow === true) setSendAfterScript(true);   // desktop "Enviar cambio" in the editor sends right away
      } else {
        const c = comments.find((x) => x.id === scriptEdit.target);
        if (c) {
          dispatch({ type: 'UPDATE_COMMENT', key, id: c.id, changes: { tags: c.tags.map((tg) => (tg.kind === 'script' && !tg.replaced ? { ...tg, text: val } : tg)) } });
          dispatch({ type: 'SET_SCRIPT', key, text: val });
          setFlashId(c.id);
        }
      }
      setScriptEdit(null);
    };

    // once the edited script is staged (next render), send it: the user needn't go back to the main text box
    useEffect(() => {
      if (!sendAfterScript) return;
      setSendAfterScript(false); send();
      /* after sending, the panel shows the "Guion" accordion open and scrolled to the first changed line */
      setLibCat('guion');
      setTimeout(() => { const root = scrollRef.current; const row = root && (root.querySelector('.rr-diff-row.is-add, .rr-diff-row.is-del') || root.querySelector('.rr-acc-open')); if (row) row.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
    }, [sendAfterScript]);

    /* ----- Card actions ----- */
    const openMenu = (e, commentId, replyId) => {
      const r = e.currentTarget.getBoundingClientRect();           // the "..." button
      const area = scrollRef.current.getBoundingClientRect();      // top edge = bottom of the video
      // the chips sit outside the list, so the menu stays above the whole bottom panel (chips + composer)
      const floorEl = panel ? null : (dockRef.current || composerRef.current);   // in the panel the list runs to the bottom of the window
      const floor = panel ? window.innerHeight : floorEl ? floorEl.getBoundingClientRect().top : area.bottom;
      const h = (replyId ? 2 : 3) * MENU_ITEM_H + 10;               // menu height (rows + padding + border)
      let top = r.bottom + 4;                                       // preferred: just below the button
      if (top + h > floor) top = r.top - h - 4;                     // no room below: open upwards
      top = Math.max(area.top + 4, Math.min(top, floor - h - 4));   // and always stay between the video and the composer
      const left = Math.max(8, Math.min(r.right - 192, window.innerWidth - 192 - 8));   // right edge lines up with the button
      setMenu({ commentId, replyId, top, left });
    };
    const startEdit = (c) => {
      setMenu(null);
      const scriptTag = c.tags.find((tg) => tg.kind === 'script' && !tg.replaced);   // a replaced script isn't edited
      if (scriptTag) { setLibCat(null); setScriptEdit({ target: c.id, text: scriptTag.text }); return; }
      setSheet({ type: 'edit', commentId: c.id, text: c.text });
    };
    const confirmDelete = (c, r) => {
      setMenu(null);
      // deleting a comment can bring an earlier card back (see restorePrev), so it isn't the "last" one then
      const last = !r && comments.length === 1 && !c.tags.some((tg) => tg.prev && !tg.replaced && !tg.prev.kept);
      // the whole card is a "cambio" (like "Tus cambios" / "Enviar cambio"); "comentario" is only its written text
      setDialog({
        title: r ? '¿Eliminar esta respuesta?' : '¿Eliminar este cambio?',
        body: last ? 'Es el único cambio de este reel, así que volverá a quedar pendiente.' : 'No podrás recuperarlo.',
        actions: [
          { label: 'Cancelar', variant: 'secondary', onClick: () => setDialog(null) },
          { label: 'Eliminar', variant: 'danger', onClick: () => {
            setDialog(null);
            if (r) dispatch({ type: 'DELETE_REPLY', key, commentId: c.id, id: r.id });
            else {
              restorePrev(c);
              /* deleting a change that edited the script puts the script back as it was before that change:
                 the text of the closest earlier script edit, or the original script when there is none */
              if (c.tags.some((tg) => tg.kind === 'script' && !tg.replaced && !tg.prev)) {   // with "prev", restorePrev above already put the earlier script back
                const earlier = comments.slice(0, comments.findIndex((x) => x.id === c.id)).flatMap((x) => x.tags).filter((tg) => tg.kind === 'script' && tg.text != null);
                dispatch({ type: 'SET_SCRIPT', key, text: earlier.length ? earlier[earlier.length - 1].text : null });
              }
              dispatch({ type: 'DELETE_COMMENT', key, id: c.id });
            }
          } },
        ],
      });
    };
    /* Deleting a comment whose choice replaced an earlier one brings that earlier choice back
       (otherwise it stays crossed out and the reel silently goes back to "Actual"):
       - earlier comment still there with the choice crossed out -> un-cross it
       - earlier comment still there but the choice was removed (it had no text) -> put the choice back on it
       - earlier comment gone because it only held that choice -> put the card back where it was */
    function restorePrev(c) {
      c.tags.forEach((tg) => {
        if (!tg.prev || tg.replaced) return;
        const pv = tg.prev;
        const P = comments.find((x) => x.id === pv.commentId && x.id !== c.id);
        if (P) {
          if (P.tags.some((t) => t.cat === tg.cat && t.replaced)) {
            dispatch({ type: 'UPDATE_COMMENT', key, id: P.id, changes: { tags: P.tags.map((t) => (t.cat === tg.cat && t.replaced ? { ...t, replaced: false } : t)) } });
          } else if (!pv.kept) {
            dispatch({ type: 'UPDATE_COMMENT', key, id: P.id, changes: { tags: [...P.tags, pv.tag] } });
          } else return;
        } else if (!pv.kept) {
          dispatch({ type: 'ADD_COMMENT', key, id: pv.commentId, text: '', time: pv.time != null ? pv.time : null, tags: [pv.tag], createdAt: pv.createdAt });
        } else return;
        if (tg.kind === 'script' && pv.tag.text != null) dispatch({ type: 'SET_SCRIPT', key, text: pv.tag.text });
      });
    }
    const submitSheet = (val, time) => {
      const s = sheet; setSheet(null);
      // editing also saves the time tag (null = the user removed it)
      if (s.type === 'edit') dispatch({ type: 'UPDATE_COMMENT', key, id: s.commentId, changes: { text: val, time: val ? time : null } });
      if (s.type === 'editReply') dispatch({ type: 'UPDATE_REPLY', key, commentId: s.commentId, id: s.replyId, text: val });
      if (s.type === 'reply') dispatch({ type: 'ADD_REPLY', key, commentId: s.commentId, text: val });
      setFlashId(s.commentId);
    };
    const onTagClick = (tg) => {
      if (tg.kind === 'swap' && tg.cat === 'personaje') return () => setLightbox({ mode: 'single', index: RR.CHARACTERS.findIndex((c) => c.id === tg.assetId) });
      if (tg.kind === 'swap') return () => preview(RR.asset(tg.cat, tg.assetId));
      if (tg.kind === 'script') return () => setScriptView(tg.text);
      return undefined;
    };

    /* =================== Render pieces =================== */
    const pct = dur ? (t / dur) * 100 : 0;
    const scrubber = html`<input type="range" class="scrubber is-phone" min="0" max=${dur || 0} step="0.05" value=${t}
      style=${{ '--pct': pct + '%' }} aria-label="Posición del reel" onChange=${(e) => { setScrubbing(true); scrub(parseFloat(e.target.value)); }}
      />`;
    const scrubHit = html`<div class="rr-scrub-hit" onPointerDown=${scrubDown} onPointerMove=${scrubMove} onPointerUp=${scrubUp} onPointerCancel=${scrubUp} onContextMenu=${(e) => e.preventDefault()}></div>`;

    /* Zone 1 — one video player. It is always the first thing at the top of the screen and never moves.
       - small player (130–160px): when there are comments or a library / script editor is open
       - flexible: takes ALL the space that is left (above the chips and the composer) when there are no
         comments, and while the keyboard is open. It shrinks as the composer grows, but it never disappears.
       - While the keyboard is open, the comments become a round button at the bottom-left of the player,
         just above the timeline.
       - "Marcar punto" mode: all the height and width, object-contain (the whole frame), the rest of the screen hidden.
       Play / pause: tapping the video or the button in the controls row (no icon over the video, so nothing covers the frame). */
    const fz = flexZone || marking;
    const zone1 = html`<div class=${cx('relative z-[6] flex flex-col bg-player', fz ? 'min-h-0 flex-1' : 'shrink-0', marking && 'rr-rc-marking justify-center')}
      style=${fz && !hideWorkspace && !marking ? { minHeight: MIN_ZONE1 } : null}>
      ${!marking && html`<button type="button" onClick=${tryClose} aria-label=${libCat || scriptEdit ? 'Volver' : 'Cerrar'}
        class="absolute left-2 top-2 z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10">
        <${Icon} name=${libCat || scriptEdit ? 'arrow-left' : 'xmark'} class="text-[18px]" />
      </button>`}
      ${!panel && takesPins && !marking && !scriptEdit && html`<button type="button" onClick=${startMark}
        class="rr-mark-btn absolute right-2 top-2 z-10 inline-flex h-11 items-center gap-2 rounded-full px-3.5 text-[14px] font-medium text-white">
        <${Icon} name="location-dot" />${RR.DESIGN_WORDS.pinMark}</button>`}
      <div class=${cx('relative flex', fz ? cx('min-h-0 items-center justify-center', marking ? 'rr-cs-stage shrink' : 'flex-1 px-4', hideWorkspace ? 'py-1' : 'py-2') : 'shrink-0 justify-center')}>
        <div ref=${vBoxRef} onClick=${marking ? markAt : tapVideo} onMouseDown=${marking ? undefined : holdKeyboard} onTouchStart=${marking ? undefined : markKeep}
          class=${cx('relative shrink-0 overflow-hidden rounded-lg', marking ? 'rr-cs-aim w-full max-h-full' : cx('cursor-pointer bg-surface aspect-[9/16]', fz ? (oddShape ? 'w-full max-h-full' : 'h-full max-w-full') : 'mt-2'))}
          style=${{ ...(fz ? null : { height: 'clamp(130px, 20vh, 160px)' }), ...(oddShape || marking ? { aspectRatio: String(vAspect) } : null) }}>
          <video ref=${(el) => { vRef.current = el; RR.lockVideo(el); }} src=${videoSrc} poster=${RR.src(video.media.poster)} playsInline=${true} preload="metadata"
            class=${cx('h-full w-full', marking || oddShape ? 'object-contain' : 'object-cover', useCanvas && 'rr-video-hidden')}
            onLoadedMetadata=${(e) => { setDur(e.target.duration); if (e.target.videoWidth) setVAspect(e.target.videoWidth / e.target.videoHeight); e.target.currentTime = startAt || 0.001; }}
            onTimeUpdate=${(e) => { if (!scrubDrag.current) setT(e.target.currentTime); }}
            onPlay=${() => { setPlaying(true); dropEmptyPoint(); }} onPause=${() => setPlaying(false)}></video>
          ${/* canvas copy of the reel in Samsung Internet (see the note in js/ui.js); it follows the video's object-fit */''}
          ${useCanvas && html`<${RR.ReelCanvas} videoRef=${vRef} poster=${RR.src(video.media.poster)} fit=${marking || oddShape ? 'contain' : 'cover'} onFallback=${() => setUseCanvas(false)} />`}
        </div>
        ${/* sent pins on their spot of the video, within ±0.5 s of their moment, and the point not sent yet always. In canvas mode
             the <canvas> copy is what is seen, measured with the VIDEO's size. A pin whose tip is cropped by object-cover is hidden. */''}
        ${!panel && (sentPinCount > 0 || ownPin) && html`<button type="button" onClick=${() => { if (showPins) pf.deselect(); setShowPins(!showPins); }} aria-pressed=${showPins} aria-label=${RR.REEL_PIN_WORDS.showPoints}
          onPointerDown=${RR.keepKeyboard} onMouseDown=${(e) => e.preventDefault()}
          class=${cx('rr-zoom-btn rr-pins-toggle rr-rc-pins inline-flex h-11 w-11 items-center justify-center rounded-full text-white', showPins && 'is-on')}><${Icon} name=${RR.REEL_PIN_WORDS.showIcon} class="text-[16px]" /></button>`}
        <${RR.PinLayer} pins=${[...(showPins || marking ? comments.filter((c) => c.pin && RR.pinNear(c.pin, t)).map((c) => ({ key: c.id, n: c.pin.n, x: c.pin.x, y: c.pin.y, t: c.pin.t, state: 'sent' })) : []),
          ...(ownPin && (marking || RR.pinNear(ownPin, t)) ? [{ key: 'new', n: ownPin.n, x: ownPin.x, y: ownPin.y, t: ownPin.t, state: 'new' }] : [])]}
          focusN=${pf.on} clipRef=${vBoxRef} getMedia=${shownVideo} getNatural=${videoSize} api=${phonePinApi}
          onPinClick=${(n) => (pf.selN === n ? pf.deselect() : pf.jumpTo(n))} />
      </div>
      <div class=${cx('flex shrink-0 items-center gap-2 rr-ctl-row', hideWorkspace ? 'h-9' : 'h-11')}>
        <button type="button" onClick=${togglePlay} onMouseDown=${holdKeyboard} onTouchStart=${markKeep} aria-label=${playing ? 'Pausar' : 'Reproducir'}
          class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"><${Icon} name=${playing ? 'pause' : 'play'} /></button>
        <span onClick=${tapDebug} class="w-9 shrink-0 font-mono text-[12px] text-white">${RR.formatTime(t)}</span>
        <div ref=${scrubWrapRef} class="relative min-w-0 flex-1">${scrubber}${scrubHit}
          ${!panel && html`<${RR.ScrubTicks} marks=${tickMarks} dur=${dur} selN=${pf.selN} off=${!showPins} />`}
          ${scrubbing && dur > 0 && scrubWrapRef.current && html`<span ref=${bubbleRef} class="rr-scrub-bubble" style=${{ left: (6.5 + Math.max(0, scrubWrapRef.current.clientWidth - 13) * (t / dur)) + 'px' }}>${RR.formatTime(t)}</span>`}
        </div>
        <span class="w-9 shrink-0 text-right font-mono text-[12px] text-white/45">${RR.formatTime(dur)}</span>
      </div>
    </div>`;
    // the "Marcar punto" strip sits above the video (never over it, so any spot can be aimed at); its ✕ leaves the mode
    const markBar = marking && html`<div class="relative z-[7] flex shrink-0 items-center gap-3 bg-surface py-1 pl-4 pr-1">
      <${Icon} name="location-dot" class="rr-tag-accent" />
      <p class="min-w-0 flex-1 text-[15px]">${RR.REEL_PIN_WORDS.hintTouch}</p>
      <button type="button" onClick=${() => setMarking(false)} aria-label="Cancelar" class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-foreground/10">
        <${Icon} name="xmark" class="text-[18px]" /></button>
    </div>`;

    /* Zone 3 — element chips
       - The label above the chips comes from RR.CHIPS_LABEL (data.js).
       - The selected chip shows no "x": it is only highlighted. Tapping it again closes it.
       - When the comments list is hidden (a library or the keyboard is open) and there is at least one comment,
       a "comments" button sits pinned on the left of the row, followed by a thin divider; the chips scroll behind it.
       - The chips are sized by RR.useChipPeek (ui.js) so the last visible chip is always cut in the middle
       (it "peeks"), or every chip is fully visible when there is room. */
    /* "Dock" look. Chips + composer form ONE raised panel at the bottom (lighter surface colour, rounded top
       corners, thin top line, soft shadow upwards), so they read as "where you act", separate from the comments
       (which stay on the darkest background, as reading material). Inside the dock only the text box is dark
       (recessed = "type here"); the chips are raised (see .rr-chip). The chips shown on top of an open library are not part of the dock. */
    const DOCK_TOP = { borderTop: '1px solid rgb(var(--border))', boxShadow: '0 -10px 24px -6px rgba(0,0,0,0.6)' };
    /* The chips are not inside the scrolling area, so its scrollbar starts below the chips (library) or stops
       above them (comments) instead of running through them. */
    const chips = (position) => html`<div ref=${position === 'bottom' ? dockRef : null} style=${position === 'bottom' ? DOCK_TOP : null}
      class=${cx('relative z-[5] shrink-0 px-4', position === 'top' ? 'bg-background border-b border-border py-2' : 'rounded-t-2xl bg-surface pb-2 pt-3', hideWorkspace && 'pb-2 pt-2')}>
      ${position === 'bottom' && !hideWorkspace && html`<p class="mb-2 text-[14px] text-muted">${RR.CHIPS_LABEL}</p>`}
      <div class="flex items-center">
        ${showCommentsBtn && html`
          <button type="button" onClick=${showComments} onMouseDown=${(e) => e.preventDefault()} aria-label=${`Ver comentarios (${comments.length})`}
            class="rr-chip inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-[14px] font-medium transition-colors">
            ${/* same raised look as the chips (.rr-chip in css/theme.css) */''}
            ${/* gray bubble, same style as the icon next to the "Tus cambios" heading */''}
            <${RR.CommentCount} n=${comments.length} muted=${true} />
          </button>
          <span aria-hidden="true" class="chip-divider shrink-0"></span>`}
        <div ref=${chipRowRef} onScroll=${(e) => rememberChipScroll(e.target)}
          class=${cx('chip-scroller no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto', showCommentsBtn && 'has-pinned')}>
          ${RR.CATEGORIES.map((c) => {
            const active = libCat === c.id;
            return html`<button key=${c.id} type="button" aria-pressed=${active}
              onMouseDown=${(e) => e.preventDefault()} onClick=${() => tapChip(c.id)}
              class=${cx('rr-chip peek-chip inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-[14px] font-medium transition-colors', active ? 'is-selected' : libCat && 'is-dimmed')}>
              ${/* "Lift and dim": raised chips, selected one lifted in the accent colour, the others gray
                   while a library is open. Colours live in css/theme.css (.rr-chip) */''}
              ${/* The icon sits in a fixed 14px box, so the chip has its final width from the very first moment
                   (the icon is drawn a moment later; otherwise the chip grows then and the row slides) */''}
              <span class="rr-chip-icon inline-flex shrink-0 justify-center" style=${{ width: 14 }}><${Icon} name=${c.icon} class="text-[13px]" /></span>${c.label}</button>`;
          })}
        </div>
      </div>
    </div>`;

    /* Mode 2A — one comment card */
    const hasHead = (c) => c.tags.length > 0 || c.time != null;   // does the card have tags or a time for its top row?
    /* Line breaks typed in the text box show on cards, replies and previews ("whitespace-pre-line" on those texts) */
    const card = (c) => {
      const menuOpen = menu && menu.commentId === c.id && !menu.replyId;
      /* a change with a pin: its number leads the tags row. Only the number and the time are buttons (they highlight the pin and
         show its moment); the card itself looks and acts like any other. */
      const pn = c.pin ? c.pin.n : null;
      /* desktop panel (reels): the label of the selected pin lets go of it, without moving the video (unless "Mostrar puntos" is off: then it
         is shown again); picking one goes through jumpTo so the player turns "Mostrar puntos" on. Phones and Diseño: as before. */
      const goToPin = () => {
        if (panel) {
          if (pf.selN === pn && RR.playerPrefs.showPins !== false) { pf.deselect(); return; }
          pf.jumpTo(pn, true);
        } else {
          if (!showPins) setShowPins(true);   // a pin that was hidden shows again (also when it was the one already selected)
          if (pf.selN !== pn) pf.toggle(pn);
        }
        if (c.pin.t != null) showPinMoment(c.pin);
      };
      const secKey = 'c:' + c.id;
      // the mouse over this card's pin, or over its mark (alone or in a group): the whole card is lit (desktop panel only)
      const cardLit = (cm) => { const k = cm.pin ? cm.pin.n : cm.time != null ? 'c:' + cm.id : null; return k != null && (pf.hoverN === k || (!!pf.hoverKeys && pf.hoverKeys.includes(k))); };
      const goToSecond = () => {
        if (!panel) { seek(c.time); return; }
        if (pf.selN === secKey) { pf.deselect(); return; }
        pf.jumpTo(secKey); showPinMoment({ t: c.time });
      };
      return html`<div key=${c.id} id=${'cm-' + c.id} data-pin-n=${pn == null ? undefined : pn} data-sel=${pn != null ? pn : c.time != null ? secKey : undefined} class=${cx('rr-cm relative min-w-0 rounded-2xl bg-surface px-3.5 py-3 shadow-sm shadow-black/30', (flashId === c.id || flashExtra.includes(c.id)) && 'flash-pop', panel && cardLit(c) && 'is-hl')}>
        ${/* no outline around the card; the lighter fill is enough */''}
        ${/* No author name ("Marco") on the client's own cards: the card starts with the change itself
             (tags first, then the time). A card with no tags and no time starts its text on this top row instead. */''}
        <div class="rr-cm-row flex items-start gap-2">
          ${hasHead(c)
            ? html`<div class="rr-cm-head flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                ${pn != null && html`<${RR.PinBadge} n=${pn} time=${c.pin.t != null ? Math.floor(c.pin.t) : null} state=${pf.selN === pn ? 'on' : pf.hoverN === pn ? 'hover' : null}
                  onClick=${goToPin} onHover=${(on) => pf.setHoverN(on ? pn : null)} />`}
                ${c.tags.map((tg, i) => html`<${TagBadge} key=${i} tag=${tg} size="sm" onClick=${onTagClick(tg)} />`)}
                ${c.time != null && pn == null && html`<${TimeBadge} time=${c.time} onClick=${goToSecond}
                  state=${panel ? (pf.selN === secKey ? 'on' : pf.hoverN === secKey ? 'hover' : null) : null} onHover=${panel ? (on) => pf.setHoverN(on ? secKey : null) : null} />`}
              </div>`
            : html`<p class="wrap-any whitespace-pre-line min-w-0 flex-1 text-[15px] leading-relaxed">${c.text}</p>`}
          <span class="rr-cm-time mt-0.5 whitespace-nowrap text-[13px] text-muted">${RR.timeAgo(c.createdAt)}</span>
          ${!readOnly && html`<div class=${cx('rr-cm-dots relative -mr-2 -mt-2.5', menuOpen && 'is-open')}>
            <${IconButton} icon="ellipsis-vertical" label="Opciones del comentario" onClick=${(e) => openMenu(e, c.id)} size="h-10 w-10" />
            ${menuOpen && html`<${CardMenu} pos=${menu} items=${[
              { label: 'Responder', icon: 'reply', onClick: () => { setMenu(null); setSheet({ type: 'reply', commentId: c.id, text: '' }); } },
              { label: 'Editar', icon: 'pen', onClick: () => startEdit(c) },
              { label: 'Eliminar', icon: 'trash-can', variant: 'regular', danger: true, onClick: () => confirmDelete(c) },
            ]} />`}
          </div>`}
        </div>
        ${hasHead(c) && c.text && html`<p class="rr-cm-body wrap-any whitespace-pre-line mt-1 text-[15px] leading-relaxed">${c.text}</p>`}
        ${/* no written comment -> say the replacement in words (gray italic, so it doesn't read as Marco's own text).
             Generated from the tags, never put into the edit box. Wording: RR.SWAP_SENTENCE in data.js. */''}
        ${!c.text && RR.swapSentence(c.tags) && html`<p class="rr-cm-body wrap-any mt-1 text-[14px] italic leading-relaxed text-muted">${RR.swapSentence(c.tags)}</p>`}
        ${c.replies.length > 0 && html`<div class="ml-1 mt-2 flex flex-col gap-2 border-l-2 border-border pl-3">
          ${c.replies.map((r) => {
            const rOpen = menu && menu.replyId === r.id;
            // Replies DO show an author name (RR.USER_NAME) with the time beside it, menu on the right, text below
            return html`<div key=${r.id} class="rr-reply">
              <div class="rr-reply-row flex items-center gap-2">
                <${RR.ReplyHead} createdAt=${r.createdAt} />
                ${!readOnly && html`<div class=${cx('rr-cm-dots rr-cm-dots-sm relative -my-2 -mr-2', rOpen && 'is-open')}>
                  <${IconButton} icon="ellipsis-vertical" label="Opciones de la respuesta" onClick=${(e) => openMenu(e, c.id, r.id)} size="h-9 w-9" />
                  ${rOpen && html`<${CardMenu} pos=${menu} items=${[
                    { label: 'Editar', icon: 'pen', onClick: () => { setMenu(null); setSheet({ type: 'editReply', commentId: c.id, replyId: r.id, text: r.text }); } },
                    { label: 'Eliminar', icon: 'trash-can', variant: 'regular', danger: true, onClick: () => confirmDelete(c, r) },
                  ]} />`}
                </div>`}
              </div>
              <p class="wrap-any whitespace-pre-line mt-0.5 text-[14px] leading-relaxed">${r.text}</p>
            </div>`;
          })}
        </div>`}
      </div>`;
    };

    /* Title */
    // "Tus cambios" (a name for the list, not an action), with the gray comment-count icon before it,
    // matching the comments button in the chip row.
    // 17px, not a sheet title's 19px: it names a list, so it should not compete
    // with the video for first look; same size as the main screen's empty-state titles.
    const header = html`<div class="px-4 pb-1 pt-4">
      <h2 class="flex items-center gap-2 text-[17px] font-semibold tracking-tight">
        <${RR.CommentCount} n=${comments.length} muted=${true} />
        ${readOnly ? 'Cambios enviados' : 'Tus cambios'}
      </h2>
    </div>`;

    /* Scrollable middle area */
    let middle;
    if (scriptEdit) {
      middle = html`<${RR.ScriptEditor} text=${scriptEdit.text} onChange=${(v) => setScriptEdit({ ...scriptEdit, text: v })} />`;
    } else if (libVisible) {
      // the chips row is drawn above the scrolling area (see "chipsAbove" in the layout below), not inside it
      middle = html`
        <div class="pt-2 drawer-in">
          <${RR.LibraryPanel} cat=${libCat} staged=${libStaged} logged=${logged}
            onToggleAsset=${toggleAsset} onPreview=${preview}
            onZoom=${(i) => setLightbox({ mode: 'carousel', index: i })}
            scriptText=${latestScript} scriptEdited=${stagedScript != null || video.script != null}
            onEditScript=${() => setScriptEdit({ target: 'stage', text: latestScript })} />
        </div>`;
    } else {
      // Mode 2A. While the keyboard is open the list is replaced by the round comments button on the video.
      middle = html`
        ${!hideWorkspace && comments.length > 0 && html`<div class="drawer-in">${header}</div>`}
        ${!hideWorkspace && comments.length > 0 && html`<div class="drawer-in flex min-w-0 flex-col gap-2.5 px-4 pb-3 pt-1">${comments.map(card)}</div>`}`;
      // the chips panel is drawn below the scrolling area (see "chipsBelow" in the layout below), not inside it
    }
    const chipsAbove = libVisible ? chips('top') : null;
    const chipsBelow = !libVisible && !scriptEdit && !readOnly ? chips('bottom') : null;

    /* Zone 4 — composer */
    /* Text box hint changes with what's staged (see RR.HINTS in data.js).
       Once something is tagged, the hint also counts the open library: typing with a library open
       adds that library's tag (see onType), so the hint describes the comment as it will be after the first
       keystroke. With nothing tagged, the library keeps its own hint. */
    const projected = staged.length && libCat && !staged.some((p) => p.cat === libCat)
      ? [...staged, { kind: 'cat', cat: libCat }] : staged;
    const swaps = projected.filter(isAssetPill);
    const catPills = projected.filter((p) => p.kind === 'cat');
    // "the new music" for a replacement / edited script, "the voice" for a topic tag
    const aboutOf = (p) => (isAssetPill(p) ? RR.category(p.cat).newAbout : RR.category(p.cat).about);
    let placeholder = RR.HINTS.default;
    if (!swaps.length && catPills.length === 1) placeholder = RR.HINTS.noteAbout(RR.category(catPills[0].cat).about);
    else if (!swaps.length && catPills.length > 1) placeholder = RR.HINTS.noteAboutMany(catPills.map((p) => RR.category(p.cat).about));
    // one or more replacements name each element; 4 stays generic so it fits
    else if (swaps.length && projected.length <= 3) placeholder = RR.HINTS.ready(projected.map(aboutOf));
    else if (swaps.length) placeholder = RR.HINTS.manyReady;
    else if (libCat) placeholder = RR.category(libCat).placeholder;
    if (pin && placeholder === RR.HINTS.default) placeholder = RR.REEL_PIN_WORDS.placeholder;
    const pinTime = pin ? Math.floor(pin.t || 0) : null;   // a change with a point always carries its moment
    /* the text box with its tags, time checkbox and send button, shared by the phone dock and the desktop panel */
    const composerBox = html`          <div class="rr-input overflow-y-auto rounded-2xl border border-border bg-background focus-within:border-foreground/50"
            style=${{ maxHeight: 'max(170px, calc(var(--app-h, 100dvh) * 0.35))' }}>
            ${(staged.length > 0 || pin) && html`<div class=${cx('flex gap-1.5 px-3 pt-3', panel ? 'flex-wrap' : 'no-scrollbar overflow-x-auto')}>   ${/* desktop tags wrap; the carousel is phone only */''}
              ${/* the point not sent yet leads the tags (icon + N, ✕ removes it) */''}
              ${pin && html`<${RR.PinChip} key=${'pin' + pin.n} n=${pin.n} time=${pin.t} onJump=${() => showPinMoment(pin)} onRemove=${() => { dropPoint(); RR.releaseEmptyField(); }} />`}
              ${/* tapping a tag (not its "x") opens its element; see openFromTag */''}
              ${staged.map((p) => html`<${TagBadge} key=${pillKey(p)} tag=${p} staged=${true} pop=${freshPills.has(pillKey(p))} onClick=${() => openFromTag(p)} onRemove=${() => removePill(p)} />`)}
            </div>`}
            ${/* says, before sending, which earlier choice this tag will replace (only in 'undo' mode) */''}
            ${undoMode && aheadLines(conflictsNow)}
            <textarea ref=${inputRef} data-rr-composer rows="1" value=${text} placeholder=${placeholder} aria-label="Describe los cambios"
              onChange=${(e) => onType(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) { e.preventDefault(); if (canSend) send(); } }}
              onFocus=${() => {
                setFocused(true);
                // desktop: writing a comment pauses the reel, so the "En 0:00" moment stops moving (a pause that is not remembered for the next reels)
                if (panel && vRef.current && !vRef.current.paused) vRef.current.pause();
                if (RR.isTouch && !panel) { kbSeen.current = false; setKbOpen(true); }
              }}
              onBlur=${() => {
                // Tapping the video player must not close the keyboard: put the cursor back in the box
                if (keepKb.current) { const el = inputRef.current; if (el) setTimeout(() => el.focus({ preventScroll: true }), 0); return; }
                setFocused(false); setKbOpen(false);
              }}
              onClick=${() => { if (RR.isTouch && !panel && !kbOpen) { kbSeen.current = false; setKbOpen(true); } }}
              class="block w-full resize-none bg-transparent px-3 pb-1 pt-3 text-[16px] leading-6 text-foreground outline-none placeholder:text-muted"></textarea>
            <div class="flex items-center justify-between px-2 pb-2">
              ${/* with a point the moment is fixed (the point's own), shown checked and not toggleable */''}
              <button type="button" role="checkbox" aria-checked=${pin ? true : tsOn} aria-disabled=${pin ? 'true' : undefined} title=${pin ? RR.REEL_PIN_WORDS.timeLocked : undefined}
                onMouseDown=${(e) => e.preventDefault()} onClick=${() => { if (!pin) setTsOn(!tsOn); }}
                style=${pin ? { cursor: 'default' } : null} class=${cx('inline-flex h-10 items-center gap-2 rounded-lg px-1.5 text-[13px] text-muted', !pin && 'hover:text-foreground')}>
                <${TimeCheckBox} on=${pin ? true : tsOn} />
                En <span class="font-mono">${RR.formatTime(pin ? pinTime : t)}</span>
              </button>
              <div class="flex items-center gap-1">
                <button type="button" disabled=${!canSend} onMouseDown=${(e) => e.preventDefault()} onClick=${() => send()}
                  class="inline-flex h-10 items-center justify-center rounded-xl rr-btn-fill px-4 text-[14px] font-semibold transition-opacity disabled:opacity-30">
                  ${RR.SAVE_LABEL}
                </button>
              </div>
            </div>
          </div>`;
    const scriptEditBase = scriptEdit ? (scriptEdit.target === 'stage' ? latestScript : ((comments.find((x) => x.id === scriptEdit.target) || { tags: [] }).tags.find((tg) => tg.kind === 'script' && !tg.replaced) || {}).text) : null;
    const zone4 = readOnly ? null : scriptEdit
      ? html`<div class=${cx('flex gap-2 bg-background px-4 py-3', !panel && 'border-t border-border')}>
          ${/* desktop: no divider above the buttons */''}
          <${Button} variant="secondary" class="flex-1" disabled=${scriptLeaving} onClick=${() => leaveScript(() => setScriptEdit(null))}>Cancelar<//>
          ${/* No check icon on this button. The check is kept for approving a reel and for
               selection controls (radios, checkboxes, the chosen character), so it keeps one meaning. */''}
          ${/* desktop: same label and behaviour as the main "Enviar cambio" (saves the edit AND sends it as a change; disabled until the text changes) */''}
          ${panel
            ? html`<button type="button" disabled=${scriptEdit.text === scriptEditBase || scriptLeaving} onClick=${() => leaveScript(() => finishScript(true))}
                class="inline-flex h-12 flex-1 items-center justify-center rounded-xl rr-btn-fill px-4 text-[14px] font-semibold transition-opacity disabled:opacity-30">${RR.SAVE_LABEL}</button>`
            : html`<${Button} class="flex-1" onClick=${finishScript}>Listo<//>`}
        </div>`
      : html`<div ref=${composerRef} style=${libVisible ? DOCK_TOP : null}
          class=${cx('relative z-[5] shrink-0 bg-surface px-4 pb-3', libVisible ? 'rounded-t-2xl pt-3' : 'pt-1')}>
          ${/* toast just above the dock (same light style as the main screen's toasts) */''}
          ${toast && html`<div class="pointer-events-none absolute inset-x-0 z-20 px-3" style=${{ bottom: 'calc(100% + 8px)' }}>
            <div key=${toast.id} role="status" class="toast-in pointer-events-auto flex h-12 w-full items-center justify-between gap-2 rounded-2xl bg-foreground pl-4 pr-1.5 text-background shadow-lg shadow-black/50">
              <p class="min-w-0 truncate text-[13px] font-medium">${toast.text}</p>
              ${toast.action && html`<button type="button" onMouseDown=${(e) => e.preventDefault()} onClick=${() => { const f = toast.onAction; clearTimeout(toastTimer.current); setToast(null); if (f) f(); }}
                class="h-8 shrink-0 rounded-full bg-background px-3 text-[13px] font-semibold text-foreground">${toast.action}</button>`}
            </div>
          </div>`}
          ${/* The composer is the lower half of the dock (lighter surface). With a library open the chips
               sit at the top of the library instead, so the composer becomes the whole dock (rounded top + line + shadow).
               The text box is the darkest colour, so it stands out inside the dock. */''}
          ${composerBox}
        </div>`;

    const menuComment = sheet && comments.find((c) => c.id === sheet.commentId);
    const stagedChar = libStaged.find((p) => p.cat === 'personaje' && p.kind === 'swap');

    /* desktop panel. Top to bottom: title, text box, "Comenta o cambia un elemento" accordion (one open at a time,
       same libraries as the phone), then the cards. While the script editor is open it takes the whole panel. */
    if (panel) {
      const valueOf = (cat) => {
        if (cat === 'guion') return (video.media && video.media.scriptName) || '';   // the script's name, like the other sections' selected item
        const pick = libStaged.find((p) => p.cat === cat && p.kind === 'swap');
        const a = RR.asset(cat, pick ? pick.assetId : (logged[cat] || (RR.libraryFor(cat)[0] || {}).id));
        return a ? a.name : '';
      };
      /* when the reel's item is being replaced (new pick or an earlier choice), the header reads
         "<reel's item, struck through> → <chosen item>" instead of only the chosen name */
      const fromOf = (cat) => {
        if (cat === 'guion') return '';
        const reelItem = RR.libraryFor(cat)[0];
        const now = valueOf(cat);
        return reelItem && reelItem.name !== now ? reelItem.name : '';
      };
      const accordion = RR.CATEGORIES.map((c) => {
        const open = libCat === c.id;
        // No bounding box: only the rows (hairline between them)
        return html`<div key=${c.id} class=${cx('rr-acc-row', open && 'rr-acc-open')}>
          <button type="button" aria-expanded=${open} onMouseDown=${(e) => e.preventDefault()} onClick=${() => tapChip(c.id)}
            class="rr-acc-btn flex h-12 w-full items-center gap-2 px-4 text-left text-[15px] font-medium">
            ${/* label + "· value" sit together on the left; the spacer keeps the chevron side on the right */''}
            ${/* the chevron leads the label and is always visible, but light (small, muted at 55%) */''}
            <${Icon} name=${open ? 'chevron-down' : 'chevron-right'} class="rr-acc-chev w-3 shrink-0 text-[11px] text-muted" />
            <span class="rr-acc-label shrink-0">${c.label}</span>
            ${/* the current choice as text (new pick > earlier choice > what the reel uses now), visible while the row is open; Guion has none */''}
            ${valueOf(c.id) && html`<span class="rr-acc-value flex min-w-0 items-center gap-2 text-[14px] font-normal text-muted"><span aria-hidden="true">·</span>
              ${fromOf(c.id)
                ? html`${/* both names share the muted grey; the struck one is inline-styled (no dependency on cached CSS) and is the first to be truncated (shrink 100 vs 1) */''}<span class="rr-acc-from truncate" style=${{ textDecoration: 'line-through', flex: '0 100 auto' }} title=${'Antes: ' + fromOf(c.id)}><span class="sr-only">Antes: </span>${fromOf(c.id)}</span><${Icon} name="arrow-right-long" class="shrink-0 text-[11px]" /><span class="truncate" style=${{ flex: '0 1 auto' }}><span class="sr-only">Ahora: </span>${valueOf(c.id)}</span>`
                : html`<span class="truncate">${valueOf(c.id)}</span>`}</span>`}
            <span class="flex-1"></span>
            ${/* no count badge on the accordion rows (the header text already shows the change) */''}
          </button>
          ${open && html`<div class=${cx(!skipDrawerAnim.current && 'drawer-in', 'pt-1')}>
            <${RR.LibraryPanel} cat=${c.id} staged=${libStaged} logged=${logged}
              onToggleAsset=${toggleAsset} onPreview=${preview}
              onZoom=${(i) => setLightbox({ mode: 'carousel', index: i })}
              scriptText=${latestScript} scriptBase=${RR.SCRIPT} scriptName=${video.media && video.media.scriptName} scriptEdited=${stagedScript != null || video.script != null}
              onEditScript=${() => setScriptEdit({ target: 'stage', text: latestScript })} />
          </div>`}
        </div>`;
      });
      return html`<aside ref=${rootRef} aria-label=${readOnly ? 'Cambios enviados' : 'Pedir cambios'} class="rr-panel flex h-full flex-col bg-background">
        ${scriptEdit
          ? html`<div class=${cx(scriptLeaving ? 'rr-edit-out' : 'rr-edit-in', 'min-h-0 flex-1 overflow-y-auto pt-4')}><${RR.ScriptEditor} text=${scriptEdit.text} onChange=${(v) => setScriptEdit({ ...scriptEdit, text: v })} />${/* the buttons sit right under the text box; when the box is taller than the panel they stick to the bottom */''}<div class="sticky bottom-0 z-[1] bg-background">${zone4}</div></div>`
          : html`<${React.Fragment}>
            ${/* title + text box are pinned to the top; only the libraries scroll underneath */''}
            <div class="shrink-0">
              ${/* date + status chip above the title (e.g. "Mié 25 nov · Por aprobar") */''}
              <${RR.ReelMeta} video=${video} class="px-4 pt-5" />
              ${/* the status buttons (Aprobar + trash, or the approved check + Deshacer) sit on the right of the title */''}
              <div class=${cx('flex min-h-[40px] items-center justify-between gap-2 px-4 pb-3', video.key ? 'pt-3' : 'pt-5')}>
                <h2 class="rr-panel-title min-w-0 font-semibold tracking-tight">${readOnly ? 'Cambios enviados' : 'Pedir cambios'}</h2>${headerAction}
              </div>
              ${!readOnly && html`<div class="px-4 pb-4">
                ${/* the toast sits at the bottom of the panel */''}
                ${toast && html`<div class="rr-panel-toast pointer-events-none absolute z-50">
                  <div key=${toast.id} role="status" class="toast-in pointer-events-auto flex h-12 w-full items-center justify-between gap-2 rounded-2xl bg-foreground pl-4 pr-1.5 text-background shadow-lg shadow-black/50">
                    <p class="min-w-0 truncate text-[13px] font-medium">${toast.text}</p>
                    ${toast.action && html`<button type="button" onClick=${() => { const f = toast.onAction; clearTimeout(toastTimer.current); setToast(null); if (f) f(); }}
                      class="h-8 shrink-0 rounded-full bg-background px-3 text-[13px] font-semibold text-foreground">${toast.action}</button>`}
                  </div>
                </div>`}
                <div ref=${composerRef}>${composerBox}</div>
              </div>`}
            </div>
            ${/* the libraries area only takes the height it needs, so "Tus cambios" sits right below the accordion; when the accordion is tall it shrinks and scrolls */''}
            <div ref=${scrollRef} class="min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain" style=${{ flex: '1 1 auto' }}>
              ${/* the question is the header row of the list (same hairline above it, tight to the rows below) so it reads as the title of the accordion, not a loose caption */''}
              ${!readOnly && html`<div class="rr-acc-wrap mb-4" data-keep-ctx><p class="rr-acc-head text-[13px] font-medium text-muted">${RR.CHIPS_LABEL}<span class="rr-colon">:</span></p>
                <div class="rr-acc-card">${accordion}</div></div>`}
              ${readOnly && comments.length > 0 && html`<div class="flex min-w-0 flex-col gap-2.5 px-4 pb-6 pt-2">${comments.map(card)}</div>`}
              ${readOnly && comments.length === 0 && html`<p class="px-4 text-[14px] text-muted">No hay cambios enviados para este reel.</p>`}
              ${/* "Tus cambios" is a plain section always visible right below the accordion (no drawer, no sticky, no auto fold); it scrolls with the panel */''}
              ${!readOnly && comments.length > 0 && html`<div class="pb-6">
                ${/* same pattern as the accordion above: caption outside, one surface card, inset hairlines between changes */''}
                ${/* the title lives INSIDE the card (Spotify-style), count in muted text next to it */''}
                <div class="rr-cm-card"><h3 class="rr-cm-title">Tus cambios <span class="rr-cm-count"><span aria-hidden="true">·</span><span>${comments.length}</span></span></h3>
                <div class="rr-cm-list flex min-w-0 flex-col gap-2.5">${/* desktop panel: newest change on top (reversed copy) */''}${[...comments].reverse().map(card)}</div></div>
              </div>`}
            </div>
          <//>`}
      ${menu && html`<div class="absolute inset-0 z-10" onClick=${() => setMenu(null)}></div>`}
      ${sheet && menuComment && html`<${EditSheet} sheet=${sheet} comment=${menuComment} now=${vRef.current ? vRef.current.currentTime : t} onCancel=${() => setSheet(null)} onSubmit=${submitSheet} />`}
      ${scriptView != null && html`<${RR.Sheet} onClose=${() => setScriptView(null)}>
        <div class="flex items-center justify-between px-4 pb-1">
          <p class="text-[16px] font-semibold">Guion editado</p>
          <${IconButton} icon="xmark" label="Cerrar" onClick=${() => setScriptView(null)} />
        </div>
        <p class="overflow-y-auto whitespace-pre-line px-4 pb-4 text-[14px] leading-relaxed text-muted">${scriptView}</p>
      <//>`}
      ${lightbox && html`<${RR.Lightbox} index=${lightbox.index} mode=${lightbox.mode}
        selectedId=${stagedChar ? stagedChar.assetId : (logged.personaje || null)} hasEarlier=${!!logged.personaje}
        onClose=${() => setLightbox(null)}
        onChoose=${(item, i) => { setLibCat('personaje'); toggleAssetFor('personaje', item, i); setLightbox(null); setScrollToAsset(item.id); }} />`}
      ${/* "sheet: true" shows it as a bottom sheet (replace + exit prompts); the rest stay centred dialogs */''}
      ${dialog && (dialog.sheet
        ? html`<${RR.ActionSheet} ...${dialog} onClose=${() => setDialog(null)} />`
        : html`<${RR.Dialog} ...${dialog} onClose=${() => setDialog(null)} />`)}
      </aside>`;
    }

    return html`<div ref=${rootRef} style=${{ paddingTop: padTop }} class=${cx('absolute inset-0 z-30 flex flex-col overflow-hidden bg-background slide-up', marking && 'is-marking')}>
      ${markBar}
      ${zone1}
      ${/* hidden (not unmounted) while marking, so the list keeps its scroll and the text box its draft and size */''}
      <div class="rr-cs-part">
      ${chipsAbove}
      <div ref=${scrollRef} onScroll=${(e) => { if (!hideWorkspace && !libVisible && !scriptEdit) savedScroll.current = e.target.scrollTop; }}
        class=${cx('relative flex min-h-0 flex-col overflow-y-auto overflow-x-hidden overscroll-contain',
          // phone: the "Tus cambios" list uses the video player's colour, separated from the player by a subtle line
          (!libVisible && !scriptEdit) && 'rr-changes-area',
          (libVisible || scriptEdit) ? 'flex-1' : (hideWorkspace || fillMode) ? 'shrink-0' : 'shrink')}>${middle}</div>
      ${chipsBelow}
      ${zone4}
      </div>

      ${debug && html`<pre class="pointer-events-none absolute bottom-[215px] left-1 z-[60] whitespace-pre-wrap rounded bg-black/80 p-1.5 font-mono text-[10px] leading-snug text-green-400">${dbg}</pre>`}
      ${menu && html`<div class="absolute inset-0 z-10" onClick=${() => setMenu(null)}></div>`}
      ${sheet && menuComment && html`<${EditSheet} sheet=${sheet} comment=${menuComment} now=${vRef.current ? vRef.current.currentTime : t} onCancel=${() => setSheet(null)} onSubmit=${submitSheet} />`}
      ${scriptView != null && html`<${RR.Sheet} onClose=${() => setScriptView(null)}>
        <div class="flex items-center justify-between px-4 pb-1">
          <p class="text-[16px] font-semibold">Guion editado</p>
          <${IconButton} icon="xmark" label="Cerrar" onClick=${() => setScriptView(null)} />
        </div>
        <p class="overflow-y-auto whitespace-pre-line px-4 pb-4 text-[14px] leading-relaxed text-muted">${scriptView}</p>
      <//>`}
      ${lightbox && html`<${RR.Lightbox} index=${lightbox.index} mode=${lightbox.mode}
        selectedId=${stagedChar ? stagedChar.assetId : (logged.personaje || null)} hasEarlier=${!!logged.personaje}
        onClose=${() => setLightbox(null)}
        onChoose=${(item, i) => { setLibCat('personaje'); toggleAssetFor('personaje', item, i); setLightbox(null); setScrollToAsset(item.id); }} />`}
      ${/* "sheet: true" shows it as a bottom sheet (replace + exit prompts); the rest stay centred dialogs */''}
      ${dialog && (dialog.sheet
        ? html`<${RR.ActionSheet} ...${dialog} onClose=${() => setDialog(null)} />`
        : html`<${RR.Dialog} ...${dialog} onClose=${() => setDialog(null)} />`)}
    </div>`;

    function toggleAssetFor(cat, asset) { pickAsset(cat, asset); }   // same rule as the library (see pickAsset)
  };
})();
