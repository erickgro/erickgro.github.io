/* =====================================================================
   PINS
   The client can mark a point on a design or on a reel frame while asking for changes. An admin app (not built yet)
   will receive those marks and must show them on EXACTLY the same spot, on another screen, at another window size, or on
   another copy of the file. So:

   THE ONE RULE: a pin is stored in normalised coordinates (0–1) of the ORIGINAL file's content (naturalWidth / naturalHeight
   for an image, videoWidth / videoHeight for a video), never in screen px and never relative to the box that holds it.
   x = 0 is the left edge of the file, x = 1 the right edge; y = 0 the top, y = 1 the bottom. Rounded to 4 decimals
   (0.0001 of a 3000px file = 0.3px, well under one pixel).

   THE STORED POINT IS THE TIP OF THE DROP, not its centre: the drawn pin hangs above the point it marks, like a map pin.

   What lives here (shared by Diseño and Reels):
   - RR.mediaMap(el)        where the file's real content is on screen (removes object-fit bands / crop and follows transforms)
   - RR.toMedia / RR.fromMedia   screen px <-> normalised file coordinates
   - RR.makePin(...)        the stored shape of a pin (schema 1)
   - RR.PinLayer            draws pins over any <img> / <video> / <canvas> and keeps them glued to their point
   - RR.Pin / RR.PinChip / RR.PinBadge   the visuals (drop on the picture, number chip (icon + N) in the text box, number on a card)
   - RR.usePinFocus()       which pin is highlighted (hover / click on a card or a pin)
   - RR.reelPinDrafts …     the reel point not sent yet, shared by the desktop player and the phone "Pedir cambios"
   - RR.designPinDrafts …   the same for a design (desktop box next to the point + phone chip)
   - RR.PointBox   the box next to a point (desktop, reels and designs); RR.usePinTip / RR.usePinPulse: hover label and pulse of a sent pin
   - RR.exportPins()        console helper: the JSON the admin app would receive
   The pin number rule (stable, never reused) lives in js/store.js (RR.nextPinN), next to the reducer that applies it.
   ===================================================================== */
(function () {
  const { useState, useRef, useEffect, useLayoutEffect } = React;
  const { html, cx, Icon } = RR;

  RR.PIN_SCHEMA = 1;
  const round4 = (v) => Math.round(v * 10000) / 10000;

  /* Size of the file itself (not of the element). For a <canvas> that shows a copy of a video (Samsung workaround),
     pass the VIDEO's size as `natural` so the pin refers to the video file, not to the canvas bitmap. */
  function naturalSize(el) {
    if (!el) return null;
    const tag = el.tagName;
    if (tag === 'IMG') return el.naturalWidth && el.naturalHeight ? { w: el.naturalWidth, h: el.naturalHeight } : null;
    if (tag === 'VIDEO') return el.videoWidth && el.videoHeight ? { w: el.videoWidth, h: el.videoHeight } : null;
    if (tag === 'CANVAS') return el.width && el.height ? { w: el.width, h: el.height } : null;
    return null;
  }
  RR.naturalSize = naturalSize;

  const rectOf = (l, t, w, h) => ({ left: l, top: t, width: w, height: h, right: l + w, bottom: t + h });
  const intersect = (a, b) => {
    const l = Math.max(a.left, b.left), t = Math.max(a.top, b.top);
    const r = Math.min(a.right, b.right), btm = Math.min(a.bottom, b.bottom);
    return rectOf(l, t, Math.max(0, r - l), Math.max(0, btm - t));
  };
  // object-position: computed values are "50% 50%" or lengths ("0px 10px"); free = the space left over on that axis
  const posPart = (tok, free, scale) => {
    if (!tok) return free / 2;
    if (tok.endsWith('%')) return (parseFloat(tok) / 100) * free;
    if (tok.endsWith('px')) return parseFloat(tok) * scale;
    if (tok === 'left' || tok === 'top') return 0;
    if (tok === 'right' || tok === 'bottom') return free;
    return free / 2;
  };

  /* Where the file's content is on screen, in client px (the same space as pointer events' clientX / clientY).
     - getBoundingClientRect() of a transformed element already returns the TRANSFORMED box (SwipeImage zooms and drags the
       <img> with translate + scale). Its untransformed size is offsetWidth / offsetHeight, so their ratio is the transform's scale.
       Only translate + scale are supported (no rotation / skew: nothing in the app rotates media).
     - Border and padding are removed (scaled), then object-fit places the file inside the content box:
       contain = bands on two sides, cover = cropped (the content is bigger than the box), fill = stretched, none / scale-down.
     Returns null until the file has loaded (its natural size is unknown before that). */
  RR.mediaMap = (el, natural) => {
    const nat = natural || naturalSize(el);
    if (!nat || !el) return null;
    const ow = el.offsetWidth, oh = el.offsetHeight;
    if (!ow || !oh) return null;
    const r = el.getBoundingClientRect();
    const sx = r.width / ow, sy = r.height / oh;
    const cs = getComputedStyle(el);
    const px = (k) => parseFloat(cs[k]) || 0;
    const bl = px('borderLeftWidth') + px('paddingLeft'), br = px('borderRightWidth') + px('paddingRight');
    const bt = px('borderTopWidth') + px('paddingTop'), bb = px('borderBottomWidth') + px('paddingBottom');
    const box = rectOf(r.left + bl * sx, r.top + bt * sy, (ow - bl - br) * sx, (oh - bt - bb) * sy);
    let w = box.width, h = box.height;
    const fit = cs.objectFit || 'fill';
    const kContain = Math.min(box.width / nat.w, box.height / nat.h);
    const kCover = Math.max(box.width / nat.w, box.height / nat.h);
    if (fit === 'contain') { w = nat.w * kContain; h = nat.h * kContain; }
    else if (fit === 'cover') { w = nat.w * kCover; h = nat.h * kCover; }
    else if (fit === 'none') { w = nat.w * sx; h = nat.h * sy; }
    else if (fit === 'scale-down') { const k = Math.min(kContain, sx); w = nat.w * k; h = nat.h * k; }
    const [tx, ty] = String(cs.objectPosition || '50% 50%').split(/\s+/);
    const content = rectOf(box.left + posPart(tx, box.width - w, sx), box.top + posPart(ty, box.height - h, sy), w, h);
    // What can actually be clicked: the content, minus what object-fit: cover crops away
    const visible = intersect(content, box);
    return {
      natural: nat, content, visible,
      // Screen px -> file (0–1), or null when the point is outside the content (the empty bands, or the cropped part)
      toMedia(clientX, clientY) {
        if (clientX < visible.left || clientX > visible.right || clientY < visible.top || clientY > visible.bottom) return null;
        if (!content.width || !content.height) return null;
        const x = Math.min(1, Math.max(0, (clientX - content.left) / content.width));
        const y = Math.min(1, Math.max(0, (clientY - content.top) / content.height));
        return { x: round4(x), y: round4(y) };
      },
      // File (0–1) -> screen px
      fromMedia(p) { return { x: content.left + p.x * content.width, y: content.top + p.y * content.height }; },
    };
  };
  RR.toMedia = (el, clientX, clientY) => { const m = RR.mediaMap(el); return m ? m.toMedia(clientX, clientY) : null; };
  RR.fromMedia = (el, p) => { const m = RR.mediaMap(el); return m ? m.fromMedia(p) : null; };

  /* The stored shape of a pin (schema 1). `n` is set by the store when the change is sent (RR.nextPinN, js/store.js).
     media.src is the file path: the design files are named by their hash, so the path also identifies the VERSION of the file
     the point refers to. media.w / media.h = the file's natural size when the pin was made (lets the admin app check it has the
     same file, and convert to its own pixels: px = x * w). For a reel, media.id is the reel's key (weekId-day) and media.src its
     video path. kind may later gain 'box' and 'element'; readers must ignore kinds and fields they don't know. */
  /* Video fields (only when t is given, so a design pin keeps its shape):
     t = video.currentTime when the point was placed, rounded to 3 decimals (the instant the admin app must seek to);
     frame = Math.round(t * fps) with the reel's fps from RR.VIDEOS (a label for humans: seeking uses t).
     No picture of the frame is stored (DECISIONS.md §8 explains what production should do instead). */
  const round3 = (v) => Math.round(v * 1000) / 1000;
  RR.makePin = ({ n = null, kind = 'point', x, y, media, createdAt, t = null, fps = null, element = null }) => {
    const pin = {
      schema: RR.PIN_SCHEMA, n, kind, x: round4(x), y: round4(y),
      media: { id: media.id, src: media.src, w: media.w, h: media.h },
      createdAt: createdAt || Date.now(),
    };
    if (t != null) { pin.t = round3(t); pin.frame = fps ? Math.round(pin.t * fps) : null }
    // element = the detected element the person chose { id, label, box }; the box is copied so the pin reads without the detections file
    if (element) pin.element = { id: element.id, label: element.label, box: { ...element.box } };
    return pin;
  };

  /* ---------- Detected elements (DECISIONS.md §9) ----------
     Static JSON per design / reel (assets/detections/), read only. Keyed by the media's src (the same string as pin.media.src).
     RR.loadDetections(src) -> Promise of the parsed file, or null when it is missing or broken (one console warning, nothing else changes).
     Loaded files stay in memory: RR.detectionsFor(src) reads them synchronously. */
  const detectionCache = {};
  RR.detectionPath = (src) => 'assets/detections/' + String(src).replace(/^.*\//, '').replace(/\.[^.]+$/, '') + '.json';
  RR.loadDetections = (src) => {
    if (!detectionCache[src]) {
      detectionCache[src] = fetch(RR.src ? RR.src(RR.detectionPath(src)) : RR.detectionPath(src))
        .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .catch((e) => { console.warn('RR.loadDetections: no detections for ' + src + ' (' + e.message + ')'); return null; });
      detectionCache[src].then((d) => { detectionCache[src].value = d; });
    }
    return detectionCache[src];
  };
  // "#recuadros" in the address draws the boxes over the visible design / reel to review them by eye (drafts/pines-check.js, PC.boxes); without it nothing runs
  if (/(^|[#&,])recuadros\b/.test(window.location.hash)) {
    window.addEventListener('load', () => {
      const sc = document.createElement('script');
      sc.src = 'drafts/pines-check.js';
      sc.onload = () => window.PC && window.PC.boxes();
      document.head.appendChild(sc);
    });
  }
  /* PORTFOLIO-DEMO hook: inert unless #demo (see AGENTS.md): with `#demo` the portfolio demo (js/demo-detections.js, not a product feature) is written into the page right here, so it exists before
     the screens render; without it nothing is requested. */
  if (/(^|[#&,])demo\b/.test(window.location.hash)) document.write('<script src="js/demo-detections.js"><\/script>');
  RR.detectionsFor = (src) => (detectionCache[src] && detectionCache[src].value) || null;
  // Design: its elements. Reel: the last sample at or before `t` (what was on screen at that instant; the player shows whole seconds, so the
  // "closest" sample would show the next second's elements up to 0.5 s early). Before the first sample: the first. Returns [] when there is nothing.
  RR.elementsAt = (det, t = 0) => {
    if (!det) return [];
    if (det.elements) return det.elements;
    const list = det.samples || [];
    let best = list[0] || null;
    for (const s of list) if (s.t <= t + 0.001) best = s; else break;
    return best ? best.elements : [];
  };


  /* Pauses and seeks to exactly `t` (already rounded: the stored instant), so the frame on screen is the stored one. Works on the hidden
     <video> of the Samsung canvas mode too. */
  RR.seekTo = (video, t) => {
    if (!video.paused) video.pause();
    video.currentTime = t;
  };

  /* ---------- The reel point not sent yet (one per reel) ----------
     Shared by the desktop player (RR.MainScreen, js/screens/main.js) and the phone "Pedir cambios" (RR.ChangesScreen), so it
     survives closing "Pedir cambios" and turning an iPad between layouts. Key = reel key (weekId-day); value = { pin, text, tags }
     (text / tags = what the desktop box next to the point holds; the phone's one
     box edits the same text while a point exists, its tags stay in the draft). On desktop the draft IS the open box: it exists while the box is open. UI state
     only: never saved in progress, and placing it changes nothing in the store (DECISIONS.md §1, §8). */
  RR.reelPinDrafts = {};
  RR.setReelPinDraft = (key, fn) => {
    const old = RR.reelPinDrafts[key] || null;
    const val = typeof fn === 'function' ? fn(old) : fn;
    if (val === old) return;
    const next = { ...RR.reelPinDrafts };
    if (val) next[key] = val; else delete next[key];
    RR.reelPinDrafts = next;
    window.dispatchEvent(new Event('rr-reel-pins'));
  };
  // changes the text / tags of the open box (no effect when there is none)
  RR.patchReelDraft = (key, patch) => RR.setReelPinDraft(key, (old) => (old ? { ...old, ...(typeof patch === 'function' ? patch(old) : patch) } : old));
  // the box has something in it (text, or at least one library tag): it stays open until sent or discarded
  RR.reelDraftHasContent = (d) => !!d && (((d.text || '').trim().length > 0) || (d.tags || []).length > 0);
  // the same rule as the general box's "Enviar cambio": text, or a library choice that counts
  RR.reelDraftCanSend = (d) => !!d && (((d.text || '').trim().length > 0) || (d.tags || []).some((p) => p.kind === 'swap' || p.kind === 'script'));
  RR.useReelPinDrafts = () => {
    const [, bump] = useState(0);
    useEffect(() => { const h = () => bump((x) => x + 1); window.addEventListener('rr-reel-pins', h); return () => window.removeEventListener('rr-reel-pins', h); }, []);
    return RR.reelPinDrafts;
  };
  /* A point already open that is placed again (a click elsewhere) moves with a 180 ms glide, for the pin and its box (RR.PinLayer, RR.PointBox).
     Both look at `glideId` the next time they measure and glide once per id; a drag or an arrow key never calls this. */
  RR.glideId = 0; RR.glideUntil = 0;
  RR.glide = () => { if (!window.matchMedia('(min-width: 900px)').matches) return; RR.glideId++; RR.glideUntil = performance.now() + 250; };
  RR.glideNow = (el) => {
    if (!el || el._glide === RR.glideId || performance.now() > RR.glideUntil) return false;
    el._glide = RR.glideId;
    el.classList.add('is-glide');
    clearTimeout(el._glideTm);
    el._glideTm = setTimeout(() => el.classList.remove('is-glide'), 200);
    return true;
  };
  /* Places (or moves: same number, same createdAt, same box content) the reel's point not sent yet; 
     at = { x, y, t, w, h }: file coordinates, the rounded instant and the video's size. */
  RR.placeReelDraft = (video, at) => {
    const key = video.key; const media = video.media;
    if (RR.reelPinDrafts[key]) RR.glide();
    RR.setReelPinDraft(key, (old) => ({ ...(old || {}), pin: RR.makePin({
      n: old ? old.pin.n : RR.nextPinN(video), x: at.x, y: at.y, t: at.t, fps: media.fps, createdAt: old && old.pin.createdAt, element: at.element,
      media: { id: key, src: media.file, w: at.w, h: at.h } }) }));
  };
  /* can a point be marked on this reel? The same rules that make "Pedir cambios" editable: week not sent, reel not
     "se rehará", not approved without changes. */
  RR.reelTakesPins = (video) => !!video.key && !video.locked && video.status !== 'discarded'
    && !(video.status === 'approved' && video.comments.length === 0);

  /* is a sent video pin on screen at time `now`? Only within ±1 s of its instant (playing or paused). */
  RR.PIN_WINDOW = 1;
  RR.pinNear = (pin, now) => pin.t == null || Math.abs(now - pin.t) <= RR.PIN_WINDOW + 1e-6;

  /* ---------- Highlight: which pin is "on" (the rest are dimmed) ----------
     hover = mouse over a card (desktop only); sel = clicked card or pin (click again to let go); jump = a pin was clicked:
     the panel scrolls its card into view. */
  /* A selection is one key for pins and comments alike: a pin's number (1, 2…) or 'c:' + id for a reel comment that has a second but no pin
     (its mark on the scrubber and its card's time label). Diseño and the phones only ever use numbers. selN / hoverN / jump.n carry that key.
     alive = the keys that still exist (pin numbers, plus 'c:' + id of the comments with a time on the reels' desktop layout). Deleting the highlighted change would otherwise leave its number
     "on" (the mouse never left a card that was gone), so every other card and pin stayed dimmed. A number that no longer exists is let go. */
  RR.usePinFocus = (alive = null) => {
    const [hoverN, setHoverN] = useState(null);
    const [selN, setSelN] = useState(null);
    const [hoverKeys, setHoverKeys] = useState(null);   // the mouse over a group of marks: every card of the group is lit (hoverN is only the one its next click selects)
    const [jump, setJump] = useState(null);
    const aliveKey = alive ? alive.join(',') : null;
    useEffect(() => {
      if (!alive) return;
      if (hoverN != null && !alive.includes(hoverN)) setHoverN(null);
      if (selN != null && !alive.includes(selN)) setSelN(null);
    }, [aliveKey, hoverN, selN]);
    return {
      on: hoverN != null ? hoverN : selN,
      hoverN, selN, jump, setHoverN, hoverKeys, setHoverKeys,
      toggle: (n) => setSelN((s) => (s === n ? null : n)),
      deselect: () => setSelN(null),
      jumpTo: (n, pulse = false) => { setSelN(n); setJump({ n, t: Date.now(), pulse }); },   // pulse: the pin makes a wave (a click on its card)
      clear: () => { setSelN(null); setHoverN(null); setHoverKeys(null); },
    };
  };

  /* ---------- A sent pin on the desktop layout (reels and designs, DECISIONS §8 "A sent pin") ---------- */
  /* The label over the hovered sent pin (mouse only): { n, out }; `out` plays the shrinking before it goes. It stays while that pin is pressed and dragged
     (the label follows it) and until the mouse leaves. onPress: a press on any pin (it closes an open globe). Returns [tip, hover(n | null), clear]. */
  RR.usePinTip = (onPress) => {
    const [tip, setTip] = useState(null);
    const press = useRef(onPress);
    press.current = onPress;
    useEffect(() => { if (!tip || !tip.out) return undefined; const id = setTimeout(() => setTip(null), 110); return () => clearTimeout(id); }, [tip]);
    useEffect(() => {
      const h = (e) => { if (press.current && e.target && e.target.closest && e.target.closest('.rr-pin-drop')) press.current(); };
      document.addEventListener('pointerdown', h, true);
      return () => document.removeEventListener('pointerdown', h, true);
    }, []);
    return [tip, (n) => setTip((o) => (n != null ? { n, out: false } : o && { ...o, out: true })), () => setTip(null)];
  };
  // the label's anchor: the pin's own element (while it is dragged it is drawn from a local copy, not from the saved point), or null while it is not drawn
  RR.pinTipPoint = (wrap, n) => {
    const pe = wrap && wrap.querySelector(`.rr-pin[data-pin-state="sent"][data-pin-n="${n}"]`);
    if (!pe || pe.style.visibility === 'hidden') return null;
    const r = pe.getBoundingClientRect();
    return { x: r.left, y: r.top };
  };
  // a click on a card (jump.pulse): once the pin is drawn it makes one wave (.is-pulse in css/theme.css; a class on the existing element, no remount)
  RR.usePinPulse = (wrapRef, jump) => {
    useEffect(() => {
      if (!jump || !jump.pulse || typeof jump.n !== 'number') return undefined;
      let tries = 12, tm = 0, off = 0;
      const go = () => {
        const pe = wrapRef.current && wrapRef.current.querySelector(`.rr-pin[data-pin-n="${jump.n}"][data-pin-state="sent"]`);
        if (pe && pe.style.visibility !== 'hidden') {
          pe.classList.remove('is-pulse'); void pe.offsetWidth; pe.classList.add('is-pulse');
          off = setTimeout(() => pe.classList.remove('is-pulse'), 700);
        } else if (tries-- > 0) tm = setTimeout(go, 60);
      };
      tm = setTimeout(go, 80);
      return () => { clearTimeout(tm); clearTimeout(off); };
    }, [jump]);
  };

  /* ---------- Visuals ---------- */
  /* The drop: a rounded square with one sharp corner, turned -45° so that corner points down. Its size is fixed in screen px
     (it lives outside the zoomed element), so it stays the same size at any zoom. Geometry in css/theme.css (.rr-pin). */
  /* Two states that do not replace each other: sel = the selected pin (stays until another is selected), hov = the one under the mouse
     (a card's badge, or the pin itself). The selected one keeps its ring while another is hovered. On Diseño and phones the rest step back
     (dimOthers); on the reels' desktop layer (api) they keep their look, also while a point is being placed. */
  function pinClass(p, sel, hov, hasNew, dimOthers = true) {
    if (p.state === 'new') return 'is-new';
    if (p.n === sel) return 'is-on';
    if (p.n === hov) return 'is-hover';
    return dimOthers && (sel != null || hov != null || hasNew) ? 'is-dim' : '';   // placing a new point: the sent ones step back (as in drafts/pines-en-diseno.png)
  }

  // pointerdown handler for buttons that must not move the focus off the text box when a finger taps them (the keyboard would close)
  RR.keepKeyboard = (e) => { if (e.pointerType === 'touch') e.preventDefault(); };

  /* Removing the point not sent yet (chip ✕ or Esc) on the desktop layout: placing it had moved the focus to the text box, and while
     a field has the focus Space does not play / pause the reel (DECISIONS §8). So if the box is still empty, let go of the focus;
     with text in it the person is writing, and the focus stays. Phones keep the focus (closing the keyboard there would be a surprise). */
  RR.releaseEmptyField = () => {
    if (window.innerWidth < RR.DESKTOP_MIN) return;
    const el = document.activeElement;
    if (el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') && !String(el.value || '').trim()) el.blur();
  };

  /* Icon + number (+ moment) in the text box. RR.TagBadge is not reused: it is built around the reels' library categories (RR.category /
     RR.tagLabel need a cat from RR.CATEGORIES), so this copies its "staged" look (.rr-tag-staged / .rr-tag-accent) instead. */
  RR.PinChip = function PinChip({ n, time = null, onJump = null, onRemove }) {
    const label = n + (time != null ? ' · ' + RR.formatTime(Math.floor(time)) : '');   // icon + number (+ moment): no word "Punto" on any pin label
    const aria = RR.DESIGN_WORDS.pinLabel(n) + (time != null ? ', segundo ' + RR.formatTime(Math.floor(time)) : '');
    // onJump (reels, phone): the label is a button that takes the video back to the point's moment, paused
    return html`<span class="rr-pin-chip inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg rr-tag-staged pl-2.5 pr-1 text-[13px] text-foreground pill-pop">
      <${Icon} name="location-dot" class="rr-tag-accent text-[11px]" />${onJump
        ? html`<button type="button" onClick=${onJump} onPointerDown=${RR.keepKeyboard} onMouseDown=${(e) => e.preventDefault()} aria-label=${aria + ', ir a ese momento'}
            class="-my-1 h-8 whitespace-nowrap px-0.5">${label}</button>`
        : label}
      <button type="button" aria-label=${RR.DESIGN_WORDS.pinRemove} data-tip=${RR.DESIGN_WORDS.pinRemove} onMouseDown=${(e) => e.preventDefault()} onClick=${onRemove}
        class="ml-0.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-foreground"><${Icon} name="xmark" class="text-[12px]" /></button>
    </span>`;
  };
  /* The pin's number on a change card: a chip shaped like the card's tags (same height, fill and icon weight) with the pin's own icon.
     With onClick it is a button (the card itself is not): it highlights the pin and shows its moment; onHover(true / false)
     follows the mouse so the pin on the picture lights up too. */
  /* With `time` (a reel's pin) the badge is one label, icon + "2 · 0:04", like the header of the box next to the point; without it just the number.
     state 'on' | 'hover' draws the thin ring that matches the pin's own selected / hover look on the picture. */
  RR.PinBadge = function PinBadge({ n, time = null, state = null, onClick, onHover, static: isStatic = false }) {
    const label = RR.DESIGN_WORDS.pinLabel(n) + (time != null ? ', segundo ' + RR.formatTime(time) : '');
    const inner = time != null
      ? html`<${Icon} name="location-dot" class="text-[11px] opacity-80" /><span class="font-medium">${n}</span><span class="opacity-50" aria-hidden="true">·</span><span class="font-mono">${RR.formatTime(time)}</span>`
      : html`<${Icon} name="location-dot" class="text-[11px] opacity-80" /><span class="font-medium">${n}</span>`;
    const cls = cx('rr-pin-badge inline-flex h-6 shrink-0 items-center gap-1.5 rounded-lg bg-surface-2 px-2 text-xs text-foreground', state === 'on' && 'is-on', state === 'hover' && 'is-hover');
    if (isStatic) return html`<span class=${cls}>${inner}</span>`;   // box headers and labels: same look, nothing to point at (no title, hover or focus)
    if (!onClick) return html`<span class=${cls} aria-label=${label} title=${label}>${inner}</span>`;
    return html`<button type="button" data-space-plays class=${cls + ' is-btn hover:bg-surface-2/70'} aria-label=${label} title=${label} aria-pressed=${state === 'on'} onClick=${onClick}
      onPointerEnter=${(e) => { if (onHover && e.pointerType === 'mouse') onHover(true); }} onPointerLeave=${(e) => { if (onHover && e.pointerType === 'mouse') onHover(false); }}>${inner}</button>`;
  };

  /* ---------- The layer ----------
     Drop it inside a positioned container that also holds the media. It draws `pins` ({ key, n, x, y, state: 'sent' | 'new' })
     over the element returned by getMedia() and keeps each tip on its point.
     It re-measures (without re-rendering React) when:
       - the container, the layer or the media change size (ResizeObserver), or the window is resized;
       - the media loads (load events don't bubble, so they are caught in the capture phase);
       - anything inside the container changes its style / class / src (MutationObserver): SwipeImage's zoom and drag write the
         <img>'s transform on every move; then it keeps measuring every frame for 260ms, which covers the 220ms zoom easing;
       - a CSS transition or animation runs inside the container (slide to the next design): measured every frame until it ends.
     clipRef: the element that clips the media (overflow: hidden). A pin whose tip is outside it, or outside the file's visible
     content, is hidden (zoomed in, part of the design is out of view). The drop itself may hang over the clip's edge, so a
     point at the very top of a design is still fully visible. */
  /* getNatural (optional) = the file's size when the element on screen is not the file itself: the Samsung
     <canvas> copy of a reel passes the VIDEO's { w: videoWidth, h: videoHeight }. While it returns null (metadata not loaded) the
     pins stay hidden, rather than being placed with the canvas' default 300×150 bitmap. */
  /* api (optional, desktop reels only) makes the pins buttons of a full pointer / keyboard model:
       { playing, movable(pin) -> bool, onMove(pin, { x, y }, final), onOpen(pin), focusAfterDrag (the open box's pin: releasing a drag calls onOpen), onHover(n | null) (mouse over a sent pin) }.
       - playing: the sent pins are drawn small and a little transparent (the highlighted and the new one stay normal);
       - movable pins follow a drag (a movement under 4 px is a click) and the arrow keys (1 % of the picture, Shift 5 %); the point
         never leaves the file's content (the empty bands do not count) and is stored in file coordinates. onMove is called while
         dragging with final = false and once more on release / every key press with final = true;
       - a click or Enter on a sent pin calls onPinClick(n), on the new pin api.onOpen(pin). Arrow keys on a focused pin never reach
         anything else (video, lists), movable or not; Space is left to the player (data-space-plays). */
  const FADE_MS = 180;   // keep in step with the pin fade in css/theme.css
  const DROP_H = 38, INV_GAP = 8;   // height of a pin's head above its tip (28px drop + ring) and the margin before it turns back
  RR.PinLayer = function PinLayer({ pins, focusN = null, getMedia, getNatural = null, clipRef = null, onPinClick = null, api: pinApi = null, selN, hoverN = null }) {
    const sel = selN !== undefined ? selN : focusN;   // callers with a single highlight (Diseño, phone) pass focusN
    const layerRef = useRef(null);
    const els = useRef(new Map());
    const live = useRef({});
    const dragRef = useRef(null);   // { key, x, y, final }: where a pin being moved is drawn until the pins prop says the same
    const press = useRef(null);
    const loupeRef = useRef(null);
    const keepField = useRef(null);     // the text box that had the focus when a finger pressed a pin: it gets it back if the browser took it
    const touchPress = useRef(false);   // the press in progress is a finger: it must not steal the focus from the text box (the keyboard would close)
    /* with `api`, a pin that leaves the list (its window ended, "Mostrar puntos" went off) stays drawn for FADE_MS with .is-leaving so it fades out
       instead of vanishing; entering pins fade in by CSS (.rr-pin-layer.is-fade). The leaving list is worked out while rendering (not in an effect):
       a pin missing from one commit would unmount its element and mount a new one at opacity 0, which is the flicker. A pin that comes back
       before its fade ends keeps the same element and fades back in. */
    const leaving = useRef(new Map());   // key -> { pin, at }
    const prevPins = useRef(new Map());
    const [, bump] = useState(0);
    if (pinApi) {
      const cur = new Map(pins.map((p) => [p.key, p]));
      const nowMs = performance.now();
      prevPins.current.forEach((p, k) => { if (!cur.has(k) && p.state !== 'new' && !leaving.current.has(k)) leaving.current.set(k, { pin: p, at: nowMs }); });
      cur.forEach((_, k) => leaving.current.delete(k));
      prevPins.current = cur;
    }
    useEffect(() => {
      if (!leaving.current.size) return undefined;
      const end = Math.min(...[...leaving.current.values()].map((e) => e.at)) + FADE_MS + 40;
      const tm = setTimeout(() => {
        const n = performance.now();
        leaving.current.forEach((e, k) => { if (n >= e.at + FADE_MS + 39) leaving.current.delete(k); });
        bump((x) => x + 1);
      }, Math.max(0, end - performance.now()));
      return () => clearTimeout(tm);
    });
    /* always in the same order (by number): a keyed element that changes place is taken out of the page and put back, which restarts its fade
       (a pin that started to leave jumped to the end of the list and flashed) */
    const shown = pinApi ? [...pins, ...[...leaving.current.values()].map((e) => ({ ...e.pin, leaving: true }))].sort((x, y) => x.n - y.n) : pins;
    live.current = { pins: shown, getMedia, getNatural, clipRef, drag: dragRef, pinApi };
    const api = useRef(null);

    if (!api.current) {
      let raf = 0, until = 0, lastMedia = null, ro = null;
      const measure = () => {
        const layer = layerRef.current;
        if (!layer) return;
        const { pins: list, getMedia: gm, getNatural: gn, clipRef: cr } = live.current;
        const media = gm ? gm() : null;
        if (ro && media !== lastMedia) { if (lastMedia) ro.unobserve(lastMedia); if (media) ro.observe(media); lastMedia = media; }
        const nat = gn ? gn() : null;
        const map = media && (!gn || nat) ? RR.mediaMap(media, nat) : null;
        const L = layer.getBoundingClientRect();
        let vis = map && map.visible;
        const clipEl = cr && cr.current;
        if (vis && clipEl) vis = intersect(vis, clipEl.getBoundingClientRect());
        const o = live.current.drag.current;
        if (o && o.final && list.some((p) => p.key === o.key && p.x === o.x && p.y === o.y)) live.current.drag.current = null;
        list.forEach((p) => {
          const el = els.current.get(p.key);
          if (!el) return;
          const at = live.current.drag.current && live.current.drag.current.key === p.key ? live.current.drag.current : p;
          const s = map && vis ? map.fromMedia(at) : null;
          const show = s && s.x >= vis.left - 0.5 && s.x <= vis.right + 0.5 && s.y >= vis.top - 0.5 && s.y <= vis.bottom + 0.5;
          if (!show) { el.style.visibility = 'hidden'; return; }
          const fresh = el.style.visibility === 'hidden';   // new on screen (mounted or revealed): it appears already turned, the turn is only for a pin that moves
          el.style.visibility = '';
          if (p.state === 'new' && !(live.current.drag.current && live.current.drag.current.key === p.key)) RR.glideNow(el);
          /* A tip near the top edge of what is visible has its head out of view (and out of reach of a finger): the drop turns upside down, head below
             the tip. Back to normal only once the head fits with INV_GAP px to spare, so it does not flicker at the limit. The stored point stays the tip. */
          const room = s.y - vis.top, inv = el.dataset.inv === '1' ? room < DROP_H + INV_GAP : room < DROP_H;
          if (fresh) el.classList.add('is-noturn');
          if (inv) el.dataset.inv = '1'; else delete el.dataset.inv;
          if (fresh) { el.querySelectorAll('.rr-pin-drop, .rr-pin-drop > span').forEach((n) => getComputedStyle(n).transform); el.classList.remove('is-noturn'); }   // reading the style applies it with no transition
          el.style.transform = `translate(${s.x - L.left}px, ${s.y - L.top}px)`;
        });
      };
      // Every frame while something moves. Plus one last measure by timer when it should have stopped: browsers pause
      // requestAnimationFrame in background tabs / hidden panes, and the pins must still end up in the right place.
      let tail = 0;
      const loop = () => { measure(); raf = performance.now() < until ? requestAnimationFrame(loop) : 0; };
      const burst = (ms) => {
        until = Math.max(until, performance.now() + ms);
        if (!raf) raf = requestAnimationFrame(loop);
        clearTimeout(tail); tail = setTimeout(measure, until - performance.now() + 20);
      };
      api.current = {
        measure, burst,
        setRO(r) { ro = r; lastMedia = null; },
        stop() { if (raf) cancelAnimationFrame(raf); raf = 0; clearTimeout(tail); },
      };
    }

    // After every render (pins added / moved / design changed): place them now, before the browser paints
    useLayoutEffect(() => { api.current.measure(); });

    useEffect(() => {
      const layer = layerRef.current;
      const box = layer && layer.parentElement;
      if (!box) return undefined;
      const { measure, burst } = api.current;
      const ro = new ResizeObserver(() => measure());
      ro.observe(box); ro.observe(layer);
      api.current.setRO(ro);
      const mo = new MutationObserver((records) => {
        // Our own pins move by writing their style: ignore those, or the layer would wake itself up forever
        if (records.some((r) => !layer.contains(r.target))) burst(260);
      });
      mo.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'src'] });
      const onLoad = () => measure();
      const onAnim = (e) => { if (/end$/.test(e.type)) measure(); burst(400); };   // at the end: place them now, don't wait for a frame
      const onWin = () => burst(120);
      box.addEventListener('load', onLoad, true);
      // a <video> only knows its size after 'loadedmetadata' (and 'resize' if it changes); neither bubbles
      box.addEventListener('loadedmetadata', onLoad, true);
      box.addEventListener('resize', onLoad, true);
      ['transitionrun', 'transitionend', 'animationstart', 'animationend'].forEach((t) => box.addEventListener(t, onAnim, true));
      window.addEventListener('resize', onWin);
      measure();
      return () => {
        ro.disconnect(); mo.disconnect(); api.current.stop();
        box.removeEventListener('load', onLoad, true);
        box.removeEventListener('loadedmetadata', onLoad, true);
        box.removeEventListener('resize', onLoad, true);
        ['transitionrun', 'transitionend', 'animationstart', 'animationend'].forEach((t) => box.removeEventListener(t, onAnim, true));
        window.removeEventListener('resize', onWin);
      };
    }, []);

    const hasNew = pins.some((p) => p.state === 'new');
    const setEl = (key) => (el) => { if (el) els.current.set(key, el); else els.current.delete(key); };

    const mapNow = () => {
      const { getMedia: gm, getNatural: gn } = live.current;
      const media = gm ? gm() : null, nat = gn ? gn() : null;
      return media && (!gn || nat) ? RR.mediaMap(media, nat) : null;
    };
    const clamp01 = (v) => round4(Math.min(1, Math.max(0, v)));
    const moveTo = (p, x, y, final) => {
      const at = { x: clamp01(x), y: clamp01(y) };
      dragRef.current = { key: p.key, ...at, final };
      if (final) setTimeout(() => { if (dragRef.current && dragRef.current.final && dragRef.current.key === p.key) { dragRef.current = null; api.current.measure(); } }, 700);
      api.current.measure();
      if (press.current && press.current.touch && pinApi.loupe) { if (final) hideLoupe(); else showLoupe(at); }
      pinApi.onMove(p, at, final);
      return at;
    };
    /* Finger loupe (api.loupe() -> { src } | { video, w, h }): while a pin is dragged with a finger, a round magnified view of the spot under its tip is drawn
       beside the finger so the hand does not hide it. Its place is chosen once, when the gesture starts, and kept until release (it never jumps sideways
       while the pin moves): up and to the LEFT of the finger by default (most people use the right hand, whose palm and knuckles lie below and to the right);
       when there is no room above (a small player near the top) it sits beside the finger, on the left, or on the right when the left has no room either.
       It may leave the picture's box but stays inside the screen. */
    const LOUPE_R = 48, LOUPE_Z = 3;
    const loupeMode = useRef(null);
    const hideLoupe = () => { loupeMode.current = null; if (loupeRef.current) loupeRef.current.classList.remove('is-on'); };
    const showLoupe = (at) => {
      const el = loupeRef.current, src = pinApi && pinApi.loupe ? pinApi.loupe() : null, map = mapNow(), lay = layerRef.current;
      if (!el || !src || !map || !lay) return;
      const tip = map.fromMedia(at), c = map.content, lr = lay.getBoundingClientRect();
      if (!tip) return;
      // the visible screen, not the layout viewport: with the iPhone keyboard open the page is scrolled up and y = 0 is above what the person sees
      const vv = window.visualViewport, vw = document.documentElement.clientWidth, top = vv ? vv.offsetTop : 0;
      if (!loupeMode.current) loupeMode.current = tip.y - top - 92 - LOUPE_R >= 6 ? 'up' : tip.x - 82 - LOUPE_R >= 6 ? 'left' : 'right';
      const m = loupeMode.current;
      let cx = m === 'up' ? tip.x - 56 : m === 'left' ? tip.x - 82 : tip.x + 82;
      let cy = m === 'up' ? tip.y - 92 : tip.y - 24;
      cx = Math.min(Math.max(cx, LOUPE_R + 4), Math.max(LOUPE_R + 4, vw - LOUPE_R - 4));
      cy = Math.max(cy, top + LOUPE_R + 4);
      el.style.transform = `translate(${cx - lr.left - LOUPE_R}px, ${cy - lr.top - LOUPE_R}px)`;
      if (src.video) {
        // a reel: the current frame of the <video> (also in Samsung's canvas mode: the hidden <video> still decodes) drawn into a small canvas;
        // the source rectangle is the part of the file that LOUPE_Z times magnified fills the circle, centred on the tip
        let cv = el.firstChild;
        if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = LOUPE_R * 4; cv.className = 'rr-loupe-cv'; el.appendChild(cv); }
        const g = cv.getContext('2d'), k = src.w / c.width, sw = (LOUPE_R * 2 / LOUPE_Z) * k;
        g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
        try { g.drawImage(src.video, at.x * src.w - sw / 2, at.y * src.h - sw / 2, sw, sw, 0, 0, cv.width, cv.height); } catch (err) { /* frame not ready */ }
      } else {
        if (el.dataset.src !== src.src) { el.dataset.src = src.src; el.style.backgroundImage = `url(${JSON.stringify(src.src)})`; }
        el.style.backgroundSize = `${c.width * LOUPE_Z}px ${c.height * LOUPE_Z}px`;
        el.style.backgroundPosition = `${LOUPE_R - (tip.x - c.left) * LOUPE_Z}px ${LOUPE_R - (tip.y - c.top) * LOUPE_Z}px`;
      }
      el.classList.add('is-on');
    };
    const openPin = (p) => { if (p.state === 'sent') { if (onPinClick) onPinClick(p.n); } else if (pinApi.onOpen) pinApi.onOpen(p); };
    const onDown = (e, p) => {
      if (e.button != null && e.button > 0) return;
      const touch = e.pointerType === 'touch';
      touchPress.current = touch;
      if (touch) {
        e.preventDefault();   // no compatibility mouse events, so the browser does not move the focus off the text box (the keyboard would close)
        const a = document.activeElement;
        keepField.current = a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT') ? a : null;
      } else e.currentTarget.focus({ preventScroll: true });   // Safari does not focus a clicked button: the arrow keys need the focus here
      const map = pinApi.movable(p) ? mapNow() : null;
      // a finger moves a pin only after holding still on it for 250 ms (then the loupe shows and it follows the finger at once); moving 8 px or more before that
      // cancels the press, so a quick or accidental swipe over a pin does nothing. A mouse drags after 4 px (DECISIONS §8, "Phones, step 3e")
      const s = { id: e.pointerId, cx: e.clientX, cy: e.clientY, p, map, moved: false, last: null, touch, thr: touch ? 8 : 4, held: false, cancelled: false, timer: 0 };
      if (touch && map) {
        s.timer = setTimeout(() => { if (press.current === s && !s.moved && !s.cancelled) { s.held = true; showLoupe(dragRef.current && dragRef.current.key === p.key ? dragRef.current : p); } }, 250);
      }
      if (map) {
        const tip = map.fromMedia(dragRef.current && dragRef.current.key === p.key ? dragRef.current : p);
        s.ox = e.clientX - tip.x; s.oy = e.clientY - tip.y;   // the finger / mouse keeps its distance to the tip
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      press.current = s;
    };
    const onMovePtr = (e) => {
      const s = press.current;
      if (!s || s.id !== e.pointerId || !s.map) return;
      if (s.cancelled) return;
      if (!s.moved && !s.held) {
        if (Math.hypot(e.clientX - s.cx, e.clientY - s.cy) < s.thr) return;
        if (s.touch) { s.cancelled = true; clearTimeout(s.timer); return; }
      }
      s.moved = true;
      if (layerRef.current) layerRef.current.setAttribute('data-drag', '');   // keeps the grabbing cursor for the whole drag (css/theme.css)
      clearTimeout(s.timer);
      const c = (mapNow() || s.map).content;
      if (!c.width || !c.height) return;
      s.last = moveTo(s.p, (e.clientX - s.ox - c.left) / c.width, (e.clientY - s.oy - c.top) / c.height, false);
    };
    const onUp = (e) => {
      const s = press.current;
      if (!s || s.id !== e.pointerId) return;
      press.current = null;
      clearTimeout(s.timer);
      hideLoupe();
      if (layerRef.current) layerRef.current.removeAttribute('data-drag');
      if (s.touch && keepField.current && document.activeElement !== keepField.current && keepField.current.isConnected) keepField.current.focus({ preventScroll: true });
      if (s.moved && s.last) {
        moveTo(s.p, s.last.x, s.last.y, true);
        // the open box (desktop / iPad layout) takes the cursor back, ready to type; inside this gesture so the iPad keyboard opens (js/ui.js, RR.primeKeyboard)
        if (pinApi.focusAfterDrag && s.p.state === 'new' && e.type === 'pointerup') { RR.primeKeyboard(); pinApi.onOpen(s.p); }
      } else if (e.type === 'pointerup' && !s.cancelled) openPin(s.p);
    };
    const onKey = (e, p) => {
      if (e.key.indexOf('Arrow') !== 0) return;
      e.stopPropagation(); e.preventDefault();
      if (!pinApi.movable(p)) return;
      const step = e.shiftKey ? 0.05 : 0.01;
      const o = dragRef.current && dragRef.current.key === p.key ? dragRef.current : live.current.pins.find((q) => q.key === p.key);
      if (!o) return;
      const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
      const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
      moveTo(p, o.x + dx, o.y + dy, true);
    };

    const dropOf = (p, label) => {
      if (pinApi) {
        const mv = pinApi.movable(p) && !p.leaving;
        return html`<button type="button" class=${cx('rr-pin-drop is-click', mv && 'is-move')} data-space-plays aria-label=${label} title=${label} tabIndex=${p.leaving ? -1 : null} aria-pressed=${p.state === 'sent' ? p.n === sel : null}
          onPointerDown=${(e) => onDown(e, p)} onPointerMove=${onMovePtr} onPointerUp=${onUp} onPointerCancel=${onUp}
          onKeyDown=${(e) => onKey(e, p)} onClick=${(e) => { if (e.detail === 0) openPin(p); }}
          onMouseDown=${(e) => { if (touchPress.current) e.preventDefault(); }} onContextMenu=${(e) => { if (touchPress.current) e.preventDefault(); }}
          onPointerEnter=${(e) => { if (pinApi.onHover && e.pointerType === 'mouse' && p.state === 'sent') pinApi.onHover(p.n); }} onPointerLeave=${(e) => { if (pinApi.onHover && e.pointerType === 'mouse' && p.state === 'sent') pinApi.onHover(null); }}><span>${p.n}</span></button>`;
      }
      return onPinClick && p.state === 'sent'
        ? html`<button type="button" class="rr-pin-drop is-click" aria-label=${label} title=${label} onClick=${() => onPinClick(p.n)}><span>${p.n}</span></button>`
        : html`<span class="rr-pin-drop"><span>${p.n}</span></span>`;
    };
    return html`<div ref=${layerRef} class=${cx('rr-pin-layer', pinApi && 'is-fade', pinApi && pinApi.playing && 'is-playing')} aria-hidden=${onPinClick || pinApi ? null : 'true'}>
      ${shown.map((p) => {
        const cls = cx(pinClass(p, sel, hoverN, hasNew, !pinApi), p.leaving && 'is-leaving');
        const label = RR.DESIGN_WORDS.pinLabel(p.n) + (p.t != null ? ', segundo ' + RR.formatTime(Math.floor(p.t)) : '');
        // The anchor is a 0×0 box AT the tip; the drop hangs above it (see .rr-pin in css/theme.css). Starts hidden until measured.
        return html`<span key=${p.key} ref=${setEl(p.key)} class=${cx('rr-pin', cls)} data-pin-n=${p.n} data-pin-state=${p.state} style=${{ visibility: 'hidden' }}>
          ${dropOf(p, label)}
        </span>`;
      })}
      ${pinApi && pinApi.loupe && html`<div ref=${loupeRef} class="rr-loupe" aria-hidden="true"></div>`}
    </div>`;
  };

  /* ---------- The design point not sent yet (one per design) ----------
     Same idea as RR.reelPinDrafts: shared by the desktop stage (RR.DesignReview) and the phone "Pedir cambios" (RR.DesignChanges), so it
     survives closing "Pedir cambios" and turning an iPad between layouts. Key = design id; value = { pin, text }. On desktop the draft IS
     the open box next to the point (text = what is typed in it; the phone's one box edits that same text while a point exists, and shows the point as its chip). UI state only:
     never saved in progress, and placing it changes nothing in the store (DECISIONS.md §1, §8). */
  RR.designPinDrafts = {};
  RR.setDesignPinDraft = (id, fn) => {
    const old = RR.designPinDrafts[id] || null;
    const val = typeof fn === 'function' ? fn(old) : fn;
    if (val === old) return;
    const next = { ...RR.designPinDrafts };
    if (val) next[id] = val; else delete next[id];
    RR.designPinDrafts = next;
    window.dispatchEvent(new Event('rr-design-pins'));
  };
  RR.patchDesignDraft = (id, patch) => RR.setDesignPinDraft(id, (old) => (old ? { ...old, ...patch } : old));
  RR.useDesignPinDrafts = () => {
    const [, bump] = useState(0);
    useEffect(() => { const h = () => bump((x) => x + 1); window.addEventListener('rr-design-pins', h); return () => window.removeEventListener('rr-design-pins', h); }, []);
    return RR.designPinDrafts;
  };
  /* Places (or moves: same number, same createdAt, same text) the design's point not sent yet. at = { x, y, w, h }: file coordinates and the file's size. */
  RR.placeDesignDraft = (design, at) => {
    if (RR.designPinDrafts[design.id]) RR.glide();
    RR.setDesignPinDraft(design.id, (old) => ({ ...(old || {}), pin: RR.makePin({
      n: old ? old.pin.n : RR.nextPinN(design), x: at.x, y: at.y, createdAt: old && old.pin.createdAt, element: at.element,
      media: { id: design.id, src: design.img, w: at.w, h: at.h } }) }));
  };

  /* The general text of a design (the general box), per design id, shared by the desktop panel and the phone's "Pedir cambios". A phone with a point
     shows the POINT's text in its one box (RR.designPinDrafts) and keeps this one aside (DECISIONS.md §8, iPad). UI state only. */
  RR.designDrafts = {};
  RR.setDesignGeneral = (id, v) => {
    if ((RR.designDrafts[id] || '') === v) return;
    RR.designDrafts = { ...RR.designDrafts, [id]: v };
    window.dispatchEvent(new Event('rr-design-pins'));
  };
  RR.useDesignGeneral = () => { RR.useDesignPinDrafts(); return RR.designDrafts; };
  /* "Mostrar puntos" on designs: one choice for every design while the app is open (not saved on reload); apart from the reels' one (RR.playerPrefs.showPins) */
  RR.designPrefs = { showPins: true };

  /* "¿Salir sin enviar tu cambio?" / "¿Aprobar el diseño sin enviar tu cambio?": each unsent box is drawn like the change it will become (its point's number,
     then its text; a box without a point has no number). items = [{ n, text }]. onSend runs for "Enviar y salir" / "Enviar cambio", onDiscard for the other button. */
  RR.DesignLeaveSheet = function DesignLeaveSheet({ approving, items, onSend, onDiscard, onClose }) {
    return html`<${RR.ActionSheet} onClose=${onClose}
      title=${approving ? '¿Aprobar el diseño sin enviar tu cambio?' : '¿Salir sin enviar tu cambio?'}
      body=${approving ? 'Aún no se lo has enviado al equipo. Si apruebas ahora, se descartará:' : 'Aún no se lo has enviado al equipo:'}
      extra=${html`<div class="mt-3 flex flex-col gap-2">${items.map((it, i) => html`<div key=${i} class="rr-cm-pending min-w-0 rounded-2xl px-3.5 py-3">
        ${it.n != null && html`<div class="flex flex-wrap items-center gap-1.5"><${RR.PinBadge} n=${it.n} /></div>`}
        <p class=${cx('wrap-any whitespace-pre-line text-[15px] leading-relaxed', it.n != null && 'mt-1')} style=${{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>${it.text}</p>
      </div>`)}</div>`}
      actions=${[
        { label: approving ? 'Enviar cambio' : 'Enviar y salir', variant: 'primary', onClick: onSend },
        { label: approving ? 'Aprobar sin enviar' : 'Salir sin enviar', variant: 'dangerGhost', onClick: onDiscard },
      ]} />`;
  };

  /* Something unsent that the person would lose by leaving (another design, tab or section): the screen that holds it registers itself in
     RR.pendingDraft (Reels: js/screens/changes.js, Diseño: RR.DesignReview) and this asks first. True = the question was shown, `proceed` runs later. */
  RR.askLeave = (proceed) => { const g = RR.pendingDraft; return !!(g && g.active && g.askLeave && g.askLeave(proceed)); };

  /* The box next to a point (desktop; reels and designs): number N (+ " · 0:04" on a reel) + ✕ (discards the point), optional library tags, a text box (the cursor goes
     there by itself) and "Enviar cambio". Text and tags live in the draft (RR.reelPinDrafts / RR.designPinDrafts), the sending rules
     with whoever owns the box. It opens below the point when the point is in the top half of the picture and above it otherwise, with an arrow to
     the point, and is kept inside the wrapper (sideways too: only the arrow keeps pointing). getPoint() = the tip on screen, or null while it is
     out of view: the box hides. getPoint() may also return { x, y, out: true } (zoomed designs: the point is off the visible part): the box then stays
     on screen, against the edge of the wrapper nearest to the point, with no arrow, and goes back next to the point when it returns.
     box = { draft: { text, tags? }, title, placeholder, closeLabel, ariaLabel, focusTick, canSend, onText, onRemoveTag?, onSend, onDiscard }. */
  /* the header of a box or label: the same badges as the cards (RR.PinBadge / RR.TimeBadge), static. box.badge = { n, time } (a point) or { time } (a comment
     with a second and no point); box.label = the words after it ("3 cambios"). */
  const BoxBadge = ({ b }) => (b.n != null ? html`<${RR.PinBadge} static=${true} n=${b.n} time=${b.time ?? null} />` : html`<${RR.TimeBadge} static=${true} time=${b.time} bare=${!!b.bare} />`);
  const headTitle = (box, extra) => html`<span class="rr-ctx-title"><${BoxBadge} b=${box.badge} />${box.label ? html`<span>${box.label}</span>` : null}${extra || null}</span>`;
  RR.PointBox = function PointBox({ box, pin, getPoint, wrapRef }) {
    const mode = box.mode || 'new';   // 'new': the point not sent yet (text, tags, send) · 'tip': label over a hovered sent pin · 'sent': a sent pin's text with Editar / Eliminar
    const onMark = box.anchor === 'mark';   // a tip anchored to a mark under the picture (the scrubber's strip), not to a pin: it always sits above its anchor
    const pinSel = mode === 'new' ? '.rr-pin[data-pin-state="new"]' : `.rr-pin[data-pin-state="sent"][data-pin-n="${pin.n}"]`;
    const [edit, setEdit] = useState(null);   // 'sent' mode: the text being edited, or null
    const elRef = useRef(null);
    const taRef = useRef(null);
    const sideRef = useRef(null);   // 'down' | 'up': the side the box is on
    const flipTm = useRef(0);
    const gapRef = useRef(null);   // { v: current gap, from, to, t0 } of the box below a pin
    const gapRaf = useRef(0);
    const liveRef = useRef(null);
    const d = box.draft || {};
    const text = mode === 'sent' ? (edit == null ? '' : edit) : (d.text || '');
    const tags = d.tags || [];
    const place = () => {
      const el = elRef.current, wrap = wrapRef.current;
      if (!el || !wrap) return;
      const pt = getPoint();
      if (!pt) { el.style.visibility = 'hidden'; return; }
      const wr = wrap.getBoundingClientRect();
      const W = wrap.clientWidth, H = wrap.clientHeight;
      const px = pt.x - wr.left, py = pt.y - wr.top;
      const bw = Math.min(box.width || 296, W - 16);
      el.style.width = bw + 'px';
      const bh = el.offsetHeight;
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      /* Which side: the half rule picks it when the box opens; after that it stays on its side for as long as it fits, so dragging the point
         across the middle does not make it jump. It changes only when it no longer fits (then it glides over, .is-flip). */
      /* Gap between the point and a box below it: 12 px while the drop stands above the tip, DROP_H + 8 once the drop is turned (head below the tip, `data-inv`, set by
         RR.PinLayer) so the box clears it. It follows the pin's real state, never a distance: a ramp left a big gap under a drop that had not turned yet. */
      const pe = wrap.querySelector(pinSel);
      const inverted = !!(pe && pe.dataset.inv === '1');
      /* the gap follows the drop's own turn: same 220 ms ease-in-out, computed here every frame (a CSS transition on `top` restarts on every frame of a drag and made the box
         stall for a moment). Nothing animates when the pin does not turn, and none with reduced motion. */
      const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const gapTo = inverted ? DROP_H + 8 : 12, nowMs = performance.now();
      const g = gapRef.current;
      if (!g || !pe || pe.style.visibility === 'hidden') gapRef.current = { v: gapTo, from: gapTo, to: gapTo, t0: 0 };
      else if (g.to !== gapTo) { g.from = g.v; g.to = gapTo; g.t0 = nowMs; }
      const ga = gapRef.current;
      const pr = ga.t0 ? Math.min(1, (nowMs - ga.t0) / 220) : 1;
      ga.v = calm || pr >= 1 ? ga.to : ga.from + (ga.to - ga.from) * (pr < .5 ? 2 * pr * pr : 1 - Math.pow(-2 * pr + 2, 2) / 2);
      if (pr < 1 && !calm && !gapRaf.current) gapRaf.current = requestAnimationFrame(() => { gapRaf.current = 0; if (liveRef.current) liveRef.current(); });
      const below = ga.v;
      const fitsDown = py + below + bh <= H - 8, fitsUp = onMark || py - 34 - 12 - bh >= 8;
      let down = onMark ? false : sideRef.current == null ? pin.y < 0.5 : sideRef.current === 'down';
      if (onMark) down = false;
      else if (down && !fitsDown && fitsUp) down = false;
      else if (!down && !fitsUp && fitsDown) down = true;
      else if (!fitsDown && !fitsUp) down = H - py > py;   // neither fits: the roomier side
      if (sideRef.current != null && (sideRef.current === 'down') !== down) { el.classList.add('is-flip'); clearTimeout(flipTm.current); flipTm.current = setTimeout(() => el.classList.remove('is-flip'), 220); }
      sideRef.current = down ? 'down' : 'up';
      // the drop hangs 34px above the tip (css/theme.css .rr-pin-drop): below the point the arrow touches the tip, above it the top of the drop
      // a pin turned upside down (near the top edge, see RR.PinLayer) has its head below the tip: the box clears it

      let top = onMark ? Math.max(8, py - 8 - bh) : clamp(down ? py + below : py - 34 - 12 - bh, 8, Math.max(8, H - bh - 8));   // a mark's tip may reach below the picture (the strip is under it)
      // near either edge the box may stick out of the picture a little so its arrow still points at the point (pins and marks alike)
      const lo = Math.min(8, px - 14), hi = Math.max(lo, W - bw - Math.min(8, W - px - 14));
      let left = clamp(px - bw / 2, lo, hi);
      if (pt.out) {
        /* the point is off the visible part: the box sticks to the nearest edge of the wrapper (60 px from the top where the stage's corner buttons are) */
        const ex = (px - W / 2) / (W / 2), ey = (py - H / 2) / (H / 2);
        if (Math.abs(ex) >= Math.abs(ey)) { left = ex < 0 ? 8 : Math.max(8, W - bw - 8); top = clamp(py - bh / 2, ex < 0 ? 8 : 60, Math.max(8, H - bh - 8)); }
        else { top = ey < 0 ? 60 : Math.max(8, H - bh - 8); left = clamp(px - bw / 2, 8, Math.max(8, W - bw - 8)); }
      }
      /* PORTFOLIO-DEMO hook: inert unless #demo (see AGENTS.md). A point tied to an element: the box of a point being added or of a selected pin goes above
         or below the whole element (the roomier side, kept while it fits); with no room on either, over it, along its top or bottom edge, away from the pin. */
      const ar = RR.demo && !pt.out && mode !== 'tip' ? RR.demo.around(wrap, pin) : null;
      if (ar) {
        const pinTop = py - (inverted ? 0 : 34), pinBottom = py + (inverted ? DROP_H : 0);
        const elTop = ar.t - wr.top, elBottom = ar.b - wr.top;
        const above = Math.min(elTop, pinTop), under = Math.max(elBottom, pinBottom);
        const upOk = above - 10 - bh >= 8, downOk = under + 10 + bh <= H - 8;
        if (upOk || downOk) {
          down = upOk && downOk ? (el.dataset.around ? el.dataset.around === 'down' : H - under >= above) : downOk;
          el.dataset.around = down ? 'down' : 'up';
          top = down ? under + 10 : above - 10 - bh;
        } else {
          delete el.dataset.around;
          const fit = (v) => clamp(v, 8, Math.max(8, H - bh - 8));
          const edges = [fit(elTop + 8), fit(elBottom - 8 - bh)];
          const free = edges.filter((v) => v > pinBottom || v + bh < pinTop);
          const far = (v) => Math.abs(v + bh / 2 - (pinTop + pinBottom) / 2);
          top = (free.length ? free : edges).sort((a, b) => far(b) - far(a))[0];
        }
      }
      let top2 = top;
      // iPad keyboard: the layout does not shrink on this width, only the visual viewport does; lift the box so it stays above the keys
      const vv = window.visualViewport;
      if (vv && RR.isTouch) {
        const room = vv.offsetTop + vv.height - 8 - wr.top;   // lowest point the box may reach, in the wrapper's coordinates
        if (top2 + bh > room) top2 = Math.max(vv.offsetTop - wr.top + 8, room - bh);
      }
      RR.glideNow(el);
      el.style.left = left + 'px'; el.style.top = top2 + 'px';
      const ax = clamp(px - left, 14, bw - 14);
      el.style.setProperty('--arrow-x', ax + 'px');
      el.style.transformOrigin = ax + 'px ' + (down ? '0' : '100%');   // the opening animation grows from the arrow
      const apart = ar && Math.abs(down ? top2 - py - below : py - 34 - 12 - top2 - bh) > 6;
      el.dataset.side = pt.out || top2 !== top || apart ? 'none' : down ? 'down' : 'up';   // lifted above the keyboard, or away from the point: no arrow
      el.style.visibility = '';
    };
    liveRef.current = place;
    useLayoutEffect(place);
    // the hover label follows its pin while the pin is dragged (the pin layer's writes are ignored by the observer below), so it re-places every frame while it shows
    useEffect(() => {
      if (mode !== 'tip') return undefined;
      let raf = 0;
      const loop = () => { if (liveRef.current) liveRef.current(); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }, [mode]);
    useEffect(() => {
      const wrap = wrapRef.current;
      if (!wrap) return undefined;
      const now = () => liveRef.current && liveRef.current();
      const ro = new ResizeObserver(now);
      ro.observe(wrap);
      /* the picture under the point can move without this box re-rendering (a design zoomed or dragged writes its transform; a slide runs a
         transition): follow it every frame for a moment. Writes by the box itself and by the pins are ignored, or they would wake it up forever. */
      let raf = 0, until = 0, tail = 0;
      const loop = () => { now(); raf = performance.now() < until ? requestAnimationFrame(loop) : 0; };
      const burst = (ms) => {
        until = Math.max(until, performance.now() + ms);
        if (!raf) raf = requestAnimationFrame(loop);
        clearTimeout(tail); tail = setTimeout(now, until - performance.now() + 20);
      };
      const mo = new MutationObserver((records) => {
        const own = (n) => n.closest && n.closest('.rr-ctx, .rr-pin-layer, .rr-demo-layer, .rr-demo-tip');   // any box (this one, the tip, the sent pin's), the pins and the #demo marks
        if (records.some((r) => !own(r.target))) burst(260);
      });
      mo.observe(wrap, { subtree: true, attributes: true, attributeFilter: ['style', 'class', 'src'] });
      window.addEventListener('resize', now);
      const vv = window.visualViewport;
      if (vv) { vv.addEventListener('resize', now); vv.addEventListener('scroll', now); }
      return () => {
        ro.disconnect(); mo.disconnect(); cancelAnimationFrame(raf); clearTimeout(tail);
        window.removeEventListener('resize', now);
        if (vv) { vv.removeEventListener('resize', now); vv.removeEventListener('scroll', now); }
      };
    }, []);
    RR.useAutosize(taRef, text, 96);
    // a point was just placed or moved: the cursor goes to the text box
    useEffect(() => { if (box.focusTick) RR.takeKeyboard(taRef.current); }, [box.focusTick]);
    useEffect(() => { if (edit != null && taRef.current && document.activeElement !== taRef.current) RR.takeKeyboard(taRef.current); }, [edit == null]);
    if (mode === 'tip') {
      return html`<div ref=${elRef} role="tooltip" class=${'rr-ctx rr-tip' + (box.out ? ' is-out' : '')} style=${{ visibility: 'hidden' }}>
        <div class="rr-ctx-head">${headTitle(box)}</div>
        ${box.body && html`<p class="rr-tip-body">${box.body}</p>`}
        ${box.lines && html`<ul class="rr-tip-lines">${box.lines.map((l, i) => html`<li key=${i}>${typeof l === 'string' ? l : html`<${BoxBadge} b=${{ n: l.n, time: l.time }} /><span>${l.text}</span>`}</li>`)}</ul>`}
      </div>`;
    }
    if (mode === 'sent') {
      const saveEdit = () => { const v = (edit || '').trim(); if (!v && !box.canSaveEmpty) return; box.onSave(v); setEdit(null); };
      return html`<div ref=${elRef} role="dialog" aria-label=${box.ariaLabel} class="rr-ctx" style=${{ visibility: 'hidden' }}>
        <div class="rr-ctx-head">${headTitle(box)}
          <button type="button" aria-label=${edit != null ? 'Cancelar la edición' : 'Cerrar'} data-tip=${edit != null ? 'Cancelar la edición' : 'Cerrar'} data-tip-keys="Esc" onClick=${() => (edit != null ? setEdit(null) : box.onClose())} class="rr-ctx-x"><${Icon} name="xmark" /></button></div>
        ${edit == null && box.tags.length > 0 && html`<div class="flex flex-wrap gap-1.5 px-3 pt-1">${box.tags.map((tg, i) => html`<${RR.TagBadge} key=${i} tag=${tg} size="sm" />`)}</div>`}
        ${edit == null
          ? (box.body ? html`<p class="rr-sent-text">${box.body}</p>` : null)
          : html`<textarea ref=${taRef} rows="1" value=${edit} aria-label=${'Comentario del ' + box.ariaLabel} class="rr-ctx-input"
              onChange=${(e) => setEdit(e.target.value)}
              onKeyDown=${(e) => {
                if (e.key === 'Escape') { e.preventDefault(); setEdit(null); }   // first Esc cancels the edit; the screen's Esc (close, then let go) waits
                else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) { e.preventDefault(); saveEdit(); }
              }}></textarea>`}
        <div class="rr-ctx-actions">
          ${edit != null
            ? html`<${RR.Button} variant="ghost" size="sm" onClick=${() => setEdit(null)}>Cancelar<//>
              <${RR.Button} variant="primary" size="sm" disabled=${!edit.trim() && !box.canSaveEmpty} data-tip-off="Escribe algo para guardar" onClick=${saveEdit}>Guardar<//>`
            : box.editable && html`
              <${RR.Button} variant="dangerGhost" size="sm" onClick=${box.onDelete}>Eliminar<//>
              <${RR.Button} variant="secondary" size="sm" onClick=${() => { if (box.external) box.onEditExternal(); else { RR.primeKeyboard(); setEdit(box.body || ''); } }}>Editar<//>`}
        </div>
      </div>`;
    }
    return html`<div ref=${elRef} role="dialog" aria-label=${box.ariaLabel} class="rr-ctx" style=${{ visibility: 'hidden' }}>
      <div class="rr-ctx-head">${headTitle(box, /* PORTFOLIO-DEMO hook: inert unless #demo (see AGENTS.md) */ RR.demo ? RR.demo.suffix(pin) : '')}
        <button type="button" aria-label=${box.closeLabel} data-tip=${box.closeLabel} data-tip-keys="Esc" onClick=${box.onDiscard} class="rr-ctx-x"><${Icon} name="xmark" /></button></div>
      ${tags.length > 0 && html`<div class="flex flex-wrap gap-1.5 px-3 pt-1">${tags.map((tg) => html`<${RR.TagBadge} key=${tg.cat + tg.kind + (tg.assetId || '')} tag=${tg} size="sm" staged=${true} onRemove=${() => box.onRemoveTag(tg)} />`)}</div>`}
      <textarea ref=${taRef} rows="1" value=${text} placeholder=${box.placeholder} aria-label=${box.textLabel}
        onChange=${(e) => box.onText(e.target.value)}
        onKeyDown=${(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) { e.preventDefault(); if (box.canSend) box.onSend(); } }}
        class="rr-ctx-input"></textarea>
      <div class="rr-ctx-actions">
        <${RR.Button} variant="primary" size="sm" disabled=${!box.canSend} onClick=${box.onSend} data-tip-off="Escribe un comentario para enviarlo" data-tip=${RR.SAVE_LABEL} data-tip-keys=${RR.SEND_KEYS}>${RR.SAVE_LABEL}<//>
      </div>
    </div>`;
  };

  /* ---------- Hand-off to the admin app (simulated) ----------
     RR.exportPins() in the browser console returns the JSON the admin app would receive: every change that has a pin, with its
     context. It also tries to copy it to the clipboard (browsers may refuse that from the console; the JSON is returned anyway). */
  /* The marks on a reel's phone scrubber: a filled dot per pin and a ring per comment that has a second but no pin ({ key, kind: 'pin' | 'cm', n, t, state, sel }).
     Only indicators: no pointer events (a touch goes to the scrubber under them), no height of their own (they sit inside the scrubber's 24 px, above its track),
     so a small player never grows. Marks closer than 8 px share one dot. The selected pin's dot is bigger; `off` (pins hidden) dims the pin dots. */
  RR.ScrubTicks = function ScrubTicks({ marks, dur, selN = null, off = false }) {
    const ref = useRef(null);
    const [w, setW] = useState(0);
    useLayoutEffect(() => {
      const el = ref.current;
      if (!el) return undefined;
      setW(el.clientWidth);
      const ro = new ResizeObserver(() => setW(el.clientWidth));
      ro.observe(el);
      return () => ro.disconnect();
    }, []);
    const groups = [];
    if (dur && marks) {
      const X = (t) => 6.5 + Math.max(0, w - 13) * (Math.min(t, dur) / dur);   // the range thumb travels 6.5 px in from each edge
      [...marks].sort((a, b) => a.t - b.t).forEach((m) => { const x = X(m.t), g = groups[groups.length - 1]; if (g && x - g.x < 8) g.ms.push(m); else groups.push({ x, ms: [m] }); });
    }
    return html`<div ref=${ref} class="rr-ticks" aria-hidden="true">${w > 0 && groups.map((g) => {
      const allPins = g.ms.every((m) => m.kind === 'pin');
      return html`<i key=${g.ms.map((m) => m.key).join('+')} style=${{ left: g.x + 'px' }}
        class=${cx('rr-tick', allPins ? 'is-pin' : 'is-cm', allPins && off && 'is-off', g.ms.some((m) => m.kind === 'pin' && m.n === selN) && 'is-on', g.ms.some((m) => m.state === 'new') && 'is-new')}></i>`;
    })}</div>`;
  };

  RR.exportPins = () => {
    const state = RR.lastState;
    if (!state) return null;
    const items = [];
    RR.DESIGN_REVIEW.forEach((info) => {
      const d = state.designs[info.id];
      (d && d.comments || []).forEach((c) => {
        if (!c.pin) return;
        items.push({
          kind: 'design', designId: info.id, designName: info.name, designStatus: RR.getDesign(state, info.id).status,
          commentId: c.id, text: c.text, createdAt: new Date(c.createdAt).toISOString(), pin: c.pin,
        });
      });
    });
    /* Reel changes with a pin. reelKey = weekId-day (also pin.media.id); date = the reel's day (YYYY-MM-DD);
       tags = the change's tags in plain form (kind, cat, the chosen item, its label, crossed out or not). */
    RR.WEEKS.forEach((w, wi) => w.videos.forEach((num, day) => {
      if (num == null) return;
      const key = RR.videoKey(w.id, day);
      const v = state.videos[key];
      (v && v.comments || []).forEach((c) => {
        if (!c.pin) return;
        const dt = RR.weekDate(wi, day);
        const pad = (k) => String(k).padStart(2, '0');
        items.push({
          kind: 'reel', reelKey: key, reelTitle: (RR.VIDEOS[num] || {}).title || '', weekId: w.id,
          date: `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`, reelStatus: RR.getVideo(state, wi, day).status,
          commentId: c.id, text: c.text, time: c.time,
          tags: (c.tags || []).map((tg) => ({ kind: tg.kind, cat: tg.cat, assetId: tg.assetId || null, label: RR.tagLabel(tg), replaced: !!tg.replaced })),
          createdAt: new Date(c.createdAt).toISOString(), pin: c.pin,
        });
      });
    }));
    const json = JSON.stringify({ schema: RR.PIN_SCHEMA, app: 'Revisión de reels', version: RR.VERSION, exportedAt: new Date().toISOString(), items }, null, 2);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(json).then(
          () => console.info(`RR.exportPins: ${items.length} pin(s) copied to the clipboard.`),
          () => console.info('RR.exportPins: the browser did not allow the clipboard; use the returned JSON.'));
      }
    } catch (e) { /* ignore */ }
    return json;
  };
})();
