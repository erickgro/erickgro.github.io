/* =====================================================================
   SHARED UI BUILDING BLOCKS
   Buttons, icons, sheets, dialogs and small helpers used by every screen.
   Changing a style here changes it everywhere.
   ===================================================================== */
(function () {
  const { useEffect, useRef, useState } = React;

  /* Lets us write HTML-like templates with "class" (like plain HTML).
     Only plain HTML tags are converted; our own components receive "class" as-is. */
  const h = (type, props, ...children) => {
    if (typeof type === 'string' && props && ('class' in props || 'for' in props)) {
      const p = { ...props };
      if ('class' in p) { p.className = p.class; delete p.class; }
      if ('for' in p) { p.htmlFor = p.for; delete p.for; }
      props = p;
    }
    return React.createElement(type, props, ...children);
  };
  const html = htm.bind(h);
  RR.html = html;

  /* Join class names, skipping empty ones */
  RR.cx = (...a) => a.filter(Boolean).join(' ');

  /* 8.4 -> "0:08" */
  RR.formatTime = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  /* Relative time in Spanish */
  RR.timeAgo = (ts) => {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'ahora';
    if (m < 60) return `hace ${m} min`;
    const hrs = Math.round(m / 60);
    if (hrs < 24) return `hace ${hrs} h`;
    const d = Math.round(hrs / 24);
    return d === 1 ? 'ayer' : `hace ${d} días`;
  };

  /* When something happened, in the way people say it. Recent = relative, older = a date:
     "hace un momento" · "hace 30 min" · "hace 2 h" (today) · "ayer" · "hace 6 días" · "el 7 de noviembre"
     · "el 7 de noviembre de 2025" (the year only when it isn't this year, so January never reads as "next November").
     Used for "Aprobado …" in Diseño. (Comment cards use RR.timeAgo above.) */
  const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  RR.dateStamp = (ts) => {
    const now = new Date(), d = new Date(ts);
    const m = Math.floor((now - d) / 60000);
    if (m < 1) return 'hace un momento';
    if (m < 60) return `hace ${m} min`;
    const dayStart = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const days = Math.round((dayStart(now) - dayStart(d)) / 86400000);   // calendar days, not 24 h blocks
    if (days === 0) return `hace ${Math.floor(m / 60)} h`;
    if (days === 1) return 'ayer';
    if (days <= 6) return `hace ${days} días`;
    return `el ${d.getDate()} de ${MONTHS[d.getMonth()]}${d.getFullYear() !== now.getFullYear() ? ` de ${d.getFullYear()}` : ''}`;
  };
  /* '30m' / '2h' / '6d' (RR.DESIGNS → approvedAgo) → a time, counted back from when the prototype opened */
  const OPENED = Date.now();
  RR.agoToTime = (ago) => {
    const n = parseFloat(ago) || 0, unit = String(ago).slice(-1);
    return OPENED - n * (unit === 'm' ? 60000 : unit === 'h' ? 3600000 : 86400000);
  };
  /* ---------- open the phone keyboard for a text box on a screen that isn't on screen yet ----------
     WORKAROUND (iPhone / iPad Safari): the keyboard only opens if focus happens *during* the tap. A screen that slides
     in afterwards and then calls .focus() gets a cursor but NO keyboard. So, during the tap, we focus a hidden text
     field (this opens the keyboard); the new screen then moves the focus to its real text box (RR.takeKeyboard) and
     the keyboard stays up. Android doesn't need it, but it does no harm there. Don't remove it "to simplify":
     without it, "Pedir cambios" in Diseño opens without a keyboard on iPhone.
     How to check it's still needed: remove the RR.primeKeyboard() call in js/screens/design.js and tap "Pedir cambios"
     on an iPhone. If the keyboard still opens, it isn't. */
  let primer = null;
  RR.primeKeyboard = () => {
    if (!RR.isTouch) return;   // a computer has no on-screen keyboard: nothing to prepare
    if (!primer) {
      primer = document.createElement('input');
      primer.type = 'text';
      primer.setAttribute('aria-hidden', 'true');
      primer.tabIndex = -1;
      // Invisible but "real" (iOS ignores display:none / visibility:hidden). 16px so iOS doesn't zoom the page.
      primer.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;border:0;padding:0;pointer-events:none;';
      document.body.appendChild(primer);
    }
    primer.focus({ preventScroll: true });
  };
  /* Moves the focus (and the keyboard) from the hidden field to the real text box, cursor at the end */
  RR.takeKeyboard = (el) => {
    if (!el) return;
    el.focus({ preventScroll: true });
    const n = el.value.length;
    try { el.setSelectionRange(n, n); } catch (e) { /* ignore */ }
  };

  RR.isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  /* Desktop layout. True from 900px wide (same number as the @media rule in css/theme.css, keep both in step).
     Below that the phone layout is used (this includes a tablet held upright). Screens call this hook
     and render a different structure; it re-renders when the window crosses the line. */
  RR.DESKTOP_MIN = 900;
  RR.useDesktop = () => {
    const mq = window.matchMedia ? window.matchMedia(`(min-width: ${RR.DESKTOP_MIN}px)`) : null;
    const [on, setOn] = React.useState(!!(mq && mq.matches));
    React.useEffect(() => {
      if (!mq) return undefined;
      const h = () => setOn(mq.matches);
      h();
      mq.addEventListener ? mq.addEventListener('change', h) : mq.addListener(h);
      return () => { mq.removeEventListener ? mq.removeEventListener('change', h) : mq.removeListener(h); };
    }, []);
    return on;
  };
  /* Narrow desktop (900px up to RR.LIST_DRAWER_MAX, e.g. an iPad held sideways): the list column of Reels and of Diseño › Por aprobar
     becomes a drawer, so the reel or the design gets that width (RR.SideCol in js/app.js; the same 1199px in the @media rules of css/theme.css). */
  RR.LIST_DRAWER_MAX = 1200;
  RR.useListDrawer = () => {
    const q = `(min-width: ${RR.DESKTOP_MIN}px) and (max-width: ${RR.LIST_DRAWER_MAX - 1}px)`;
    const mq = window.matchMedia ? window.matchMedia(q) : null;
    const [on, setOn] = React.useState(!!(mq && mq.matches));
    React.useEffect(() => {
      if (!mq) return undefined;
      const h = () => setOn(mq.matches);
      h();
      mq.addEventListener ? mq.addEventListener('change', h) : mq.addListener(h);
      return () => { mq.removeEventListener ? mq.removeEventListener('change', h) : mq.removeListener(h); };
    }, []);
    return on;
  };
  RR.inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

  /* Remembers what the viewer last chose on the main player (manual pause / mute),
     so the next reel starts the same way. Automatic pauses are never stored. */
  RR.playerPrefs = { paused: false, muted: false };

  /* Asks the browser not to add its own video buttons (fullscreen / pop-up player / download / cast).
     Some browsers (e.g. Samsung Internet's "video assistant") may still show theirs; that's a browser setting. */
  RR.lockVideo = (el) => {
    if (!el) return;
    el.disablePictureInPicture = true;
    el.disableRemotePlayback = true;
    el.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback noplaybackrate');
    el.setAttribute('x-webkit-airplay', 'deny');
    el.controls = false;
  };

  /* =====================================================================================================
     SAMSUNG INTERNET VIDEO WORKAROUND. READ THIS BEFORE REMOVING OR "SIMPLIFYING" IT.
     (Notes for people and AI assistants. Also summarised in AGENTS.md.)

     WHAT IT DOES
       In Samsung Internet only, the reel's real <video> is hidden (display: none) and what the viewer sees is
       a copy of it painted frame by frame onto a <canvas> (RR.ReelCanvas, below). Sound, timing, play/pause,
       seeking and every video event still come from the real, hidden <video>; nothing else in the app changes.
       Every other browser (iPhone / iPad Safari, Chrome, desktop) gets the plain <video>, exactly as before.

     WHY
       Samsung Internet's "Video assistant" puts its own floating buttons (blue "fullscreen", gray "pop-up
       player") on top of any visible <video>. They cover the prototype's own controls and often get stuck
       where the video used to be after the layout changes (keyboard, library, character preview).
       Websites cannot turn this off: Samsung only lets the phone's owner do it (Settings → Useful features →
       Video assistant). RR.lockVideo above (disablePictureInPicture, controlsList…) only greys out the pop-up
       button; it does not hide the buttons.

     EVIDENCE (Dec 2026, Samsung Internet 31.0, Android 10), with samsung-test.html in this folder:
       1. Plain <video> (what the app did before)                          → buttons appeared
       2. Plain <video> under an invisible tap layer                       → buttons appeared
       3. Hidden <video> + <canvas> copy  (the approach used here)          → no buttons; smooth, with sound
       4. <video> parked off-screen + <canvas> copy                         → no buttons; smooth, with sound
       Version 3 was picked over 4 because the video stays in its normal place in the page, so the safety
       net below can show it again instantly without reloading it.

     SAFETY NET
       If the canvas has painted nothing ~1.2 s after the reel starts playing (e.g. a future Samsung Internet
       version stops giving frames of hidden videos), RR.ReelCanvas calls onFallback: the player shows the
       real <video> again (Samsung's buttons come back, but the reel always plays) and RR.canvasFailed keeps
       every later reel on the plain <video> for the rest of the visit.

     SWITCHES FOR TESTING (add to the end of the address)
       #nocanvas → plain <video> even in Samsung Internet (to see the buttons again)
       #canvas   → canvas mode in any browser (to check it on a computer)

     BEFORE REMOVING IT
       Open samsung-test.html in the newest Samsung Internet with Video assistant ON. If version 1 shows no
       buttons any more, this workaround can go: delete RR.ReelCanvas / RR.CANVAS_VIDEO and their uses in
       js/screens/main.js and js/screens/changes.js (search for "ReelCanvas"), and .rr-video-hidden /
       .rr-reel-box in css/theme.css.
     ===================================================================================================== */
  RR.isSamsungInternet = /SamsungBrowser\//i.test(navigator.userAgent);
  RR.CANVAS_VIDEO = /(^|[#&,])canvas\b/.test(window.location.hash)
    || (RR.isSamsungInternet && !/nocanvas/.test(window.location.hash));
  RR.canvasFailed = false;   // set by the safety net; once true, every reel uses the plain <video>

  /* The canvas copy of a reel (only used when RR.CANVAS_VIDEO is on; see the note above).
     videoRef: ref to the hidden <video>.  poster: image shown until the first frame is painted.
     fit: 'contain' or 'cover', same as the video it replaces.  onFallback: called by the safety net. */
  RR.ReelCanvas = function ReelCanvas({ videoRef, poster, fit = 'contain', onFallback }) {
    const canvasRef = useRef(null);
    const [painted, setPainted] = useState(false);
    useEffect(() => {
      const video = videoRef.current; const canvas = canvasRef.current;
      if (!video || !canvas) return undefined;
      const ctx = canvas.getContext('2d');
      let raf = 0; let netTimer = 0; let didPaint = false; let gone = false;
      const size = () => {
        if (video.videoWidth && (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight)) {
          canvas.width = video.videoWidth; canvas.height = video.videoHeight;
        }
      };
      const fail = () => { if (gone) return; gone = true; RR.canvasFailed = true; if (onFallback) onFallback(); };
      const paint = () => {
        if (video.readyState < 2) return;
        size();
        try { ctx.drawImage(video, 0, 0, canvas.width, canvas.height); } catch (e) { fail(); return; }
        if (!didPaint) { didPaint = true; setPainted(true); }
      };
      const loop = () => { paint(); if (!video.paused && !video.ended) raf = requestAnimationFrame(loop); };
      // Did the canvas really receive a picture? A canvas that got nothing is fully transparent.
      const hasPicture = () => {
        try {
          const w = Math.max(1, canvas.width >> 2); const h = Math.max(1, canvas.height >> 2);
          const d = ctx.getImageData((canvas.width - w) >> 1, (canvas.height - h) >> 1, w, h).data;
          for (let i = 3; i < d.length; i += 4 * 7) if (d[i] !== 0) return true;
          return false;
        } catch (e) { return true; }   // can't read it (shouldn't happen with our own files): trust it
      };
      const onPlay = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
      const onPlaying = () => {
        clearTimeout(netTimer);
        netTimer = setTimeout(() => { if (!video.paused && (!didPaint || !hasPicture())) fail(); }, 1200);
      };
      const onStill = () => requestAnimationFrame(paint);   // after a jump or once the first frame is ready
      video.addEventListener('play', onPlay);
      video.addEventListener('playing', onPlaying);
      video.addEventListener('seeked', onStill);
      video.addEventListener('loadeddata', onStill);
      video.addEventListener('loadedmetadata', size);
      size();
      if (video.currentTime > 0) onStill();      // e.g. "Pedir cambios" opens at the moment the reel was at
      if (!video.paused) { onPlay(); onPlaying(); }
      return () => {
        gone = true; cancelAnimationFrame(raf); clearTimeout(netTimer);
        video.removeEventListener('play', onPlay); video.removeEventListener('playing', onPlaying);
        video.removeEventListener('seeked', onStill); video.removeEventListener('loadeddata', onStill);
        video.removeEventListener('loadedmetadata', size);
      };
    }, []);
    return html`<canvas ref=${canvasRef} aria-hidden="true" class="pointer-events-none absolute inset-0 block h-full w-full" style=${{ objectFit: fit }}></canvas>
      ${!painted && poster && html`<img src=${poster} alt="" draggable="false" aria-hidden="true"
        class="pointer-events-none absolute inset-0 h-full w-full" style=${{ objectFit: fit }} />`}`;
  };

  /* ---------- Libraries & tags ---------- */
  RR.category = (id) => RR.CATEGORIES.find((c) => c.id === id);
  RR.libraryFor = (cat) => (cat === 'musica' ? RR.MUSIC : cat === 'voz' ? RR.VOICES : cat === 'personaje' ? RR.CHARACTERS : []);
  RR.asset = (cat, id) => RR.libraryFor(cat).find((a) => a.id === id);
  /* A tag is { kind: 'cat' | 'swap' | 'script', cat, assetId?, text? } */
  RR.tagLabel = (t) => {
    if (t.kind === 'swap') return RR.asset(t.cat, t.assetId)?.name || '';
    if (t.kind === 'script') return 'Guion editado';
    return RR.category(t.cat).label;
  };

  /* Turns a comment's tags into a plain sentence, e.g. "Cambiar la voz por Valeria y usar el guion editado".
     Only replacements and the edited script count; plain category tags are ignored. Returns '' if there are none. */
  RR.swapSentence = (tags) => {
    const W = RR.SWAP_SENTENCE;
    tags = tags.filter((t) => !t.replaced);   // replaced choices are not part of the sentence
    const swaps = tags.filter((t) => t.kind === 'swap').map((t) => W.swap(RR.category(t.cat).about, RR.tagLabel(t)));
    const script = tags.some((t) => t.kind === 'script');
    const parts = [];
    if (swaps.length) parts.push(`${W.start} ${script ? swaps.join(', ') : RR.joinList(swaps)}`);
    if (script) parts.push(W.script);
    const s = parts.join(' y ');
    return s ? s[0].toUpperCase() + s.slice(1) : '';
  };

  /* ---------- Icon (Font Awesome) ----------
     name: icon name from fontawesome.com without "fa-" (e.g. "music")
     variant: "solid" or "regular" */
  /* Font Awesome Free has no crossed-out location-dot (it is a Pro icon), so it is drawn here with the metrics of fa-eye-slash (same 640×512 box, same
     slash from top-left to bottom-right) and the same gap cut out under the line. It takes the size and colour of the text, like the other icons. */
  let slashIds = 0;
  function PinSlash({ class: className }) {
    const id = React.useState(() => 'rr-pin-slash-' + ++slashIds)[0];
    return html`<svg class=${RR.cx('svg-inline--fa', className)} style=${{ width: '1.25em', height: '1em', verticalAlign: '-0.125em', overflow: 'visible' }} viewBox="0 0 640 512" aria-hidden="true">
      <mask id=${id} maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="512"><rect width="640" height="512" fill="#fff" />
        <path d="M2 55L596 521" stroke="#000" strokeWidth="56" fill="none" /></mask>
      <path mask=${'url(#' + id + ')'} fill="currentColor" transform="translate(128 0)" d="M215.7 499.2C267 435 384 279.4 384 192C384 86 298 0 192 0S0 86 0 192c0 87.4 117 243 168.3 307.2c12.3 15.3 35.1 15.3 47.4 0zM192 128a64 64 0 1 1 0 128 64 64 0 1 1 0-128z" />
      <path d="M32 32L608 484" stroke="currentColor" strokeWidth="48" strokeLinecap="round" fill="none" />
    </svg>`;
  }
  RR.Icon = function Icon({ name, variant = 'solid', class: className = '' }) {
    if (name === 'location-dot-slash') return html`<${PinSlash} key="pin-slash" class=${className} />`;
    return html`<i key=${variant + name} class=${RR.cx(`fa-${variant} fa-${name}`, className)} aria-hidden="true"></i>`;
  };
  const Icon = RR.Icon;

  /* Comment count drawn inside a filled speech bubble.
     18x16px, a hair bigger than the 15px icons around it, so a 2-character count fits. Bubble = foreground colour
     (white), number = background colour (black). More than 9 comments shows "+9". */
  /* muted={true} = same icon with a gray bubble (lighter), used next to the "Tus cambios" heading (an outline version looked too heavy). */
  /* outline=true draws the same bubble as a line (no fill, no number), e.g. on "Pedir cambios" before there are any changes. */
  const BUBBLE = 'M4 0h10a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4H8.6l-3.4 2.8a.6.6 0 0 1-1-.46V13H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z';
  /* The line that opens a reply: the author's name ("Marco", RR.USER_NAME) with its "hace X min" right beside it. Replies simulate someone else
     answering, so they carry a name (comments do not). Used by reels and designs, phone and desktop. */
  RR.ReplyHead = function ReplyHead({ createdAt }) {
    return html`<div class="rr-reply-head flex min-w-0 flex-1 items-baseline gap-2">
      <span class="min-w-0 truncate text-[13px] font-semibold">${RR.USER_NAME}</span>
      <span class="whitespace-nowrap text-[13px] text-muted">${RR.timeAgo(createdAt)}</span>
    </div>`;
  };

  RR.CommentCount = function CommentCount({ n, muted = false, outline = false, class: className = '' }) {
    const label = n > 9 ? '+9' : String(n);
    // Sizes and colours live in css/theme.css (".comment-count" and ".comment-count.is-muted")
    if (outline) return html`<span class=${RR.cx('comment-count', muted && 'is-muted', className)} aria-hidden="true">
      <svg viewBox="-0.8 -0.8 19.6 17.6">
        <path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d=${BUBBLE} />
      </svg>
    </span>`;
    return html`<span class=${RR.cx('comment-count', muted && 'is-muted', className)} aria-hidden="true">
      <svg viewBox="0 0 18 16">
        <path fill="currentColor" d=${BUBBLE} />
      </svg>
      <span class="comment-count-n">${label}</span>
    </span>`;
  };

  /* ---------- Button ----------
     One scale for every text button (DECISIONS §5). Never write a one-off button: use variant + size.
     variant (level): primary | secondary | ghost (tertiary) | dangerGhost (tertiary, red text) | danger (red fill, only the delete dialog) | outline | inverse | success
     size: sm (40px: boxes, globe, composers, "Deshacer") | md (48px: panels, dialogs, phone) | icon.
     Heights, padding, letter size and radius come from the --btn-* variables in css/theme.css. */
  const VARIANTS = {
    primary: 'rr-btn-fill',   // calmer green fill + dark text, see .rr-btn-fill in css/theme.css
    secondary: 'bg-surface-2 text-foreground hover:bg-surface-2/80',
    outline: 'border border-border bg-transparent text-foreground hover:bg-surface-2',
    ghost: 'bg-transparent text-foreground hover:bg-surface-2',   // tertiary: text without fill
    danger: 'rr-btn-danger',   // red fill + dark text, like "Aprobar reel" (.rr-btn-danger in css/theme.css)
    dangerGhost: 'bg-transparent text-danger hover:bg-surface-2',   // tertiary in red: a quiet destructive choice
    inverse: 'rr-btn-inverse',   // white with dark text, a strong but neutral confirm (e.g. "Rehacer reel")
    success: 'rr-btn-fill',   // same green and dark text as primary
  };
  const SIZES = { md: 'rr-btn-md', sm: 'rr-btn-sm', icon: 'h-12 w-12 rounded-xl' };
  // disabled buttons keep their pointer events on purpose: the tooltip shows the reason (data-tip-off); a disabled <button> never clicks
  RR.Button = function Button({ variant = 'primary', size = 'md', class: className = '', children, ...rest }) {
    return html`<button type="button" ...${rest}
      class=${RR.cx('rr-btn inline-flex items-center justify-center gap-2 transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed select-none', VARIANTS[variant], SIZES[size], className)}>
      ${children}
    </button>`;
  };

  /* Round icon-only button (44px touch target) */
  /* The red "Por aprobar" dot on a tile or thumbnail (the parent must be position: relative). Size and ring: .rr-dot in css/theme.css
     (bigger on desktop). Has a tooltip and an accessible label. */
  RR.PendingDot = function PendingDot() {
    return html`<span class="rr-dot rr-notify" role="img" title="Por aprobar" aria-label="Por aprobar"></span>`;
  };

  /* Own tooltip (DECISIONS §8 "Tooltips"): any element with data-tip="Name" (and optional data-tip-keys="M") gets it; RR.IconButton sets both.
     One element built by hand and appended to <body> (or to the fullscreen element, which hides everything else): outside React and outside the
     reel stage, so it never remounts a pin and RR.PointBox's observers never see it. pointer-events: none (never a click, never under the
     cursor), aria-hidden (the control's own aria-label already names it; a shortcut is announced with aria-keyshortcuts). Mouse hover opens it
     after 400 ms (right away if another one just closed); keyboard focus (:focus-visible) opens it right away; Esc, leaving, pressing, blur and
     scroll close it. Touch never shows it. Do not also set a title on these controls (the system one would show on top). */
  const tip = { el: null, timer: 0, anchor: null, pending: null, lastClosed: 0 };
  const tipKey = (e) => { if (e.key === 'Escape') RR.tipHide(); };
  RR.tipHide = () => {
    clearTimeout(tip.timer); tip.pending = null;
    if (tip.el) { tip.el.remove(); tip.el = null; tip.lastClosed = Date.now(); }
    if (tip.anchor) { tip.anchor = null; window.removeEventListener('keydown', tipKey, true); window.removeEventListener('scroll', RR.tipHide, true); }
  };
  RR.tipShow = (anchor, text, keys, instant = false) => {
    RR.tipHide();
    const open = () => {
      tip.pending = null;
      if (!anchor.isConnected) return;
      const el = document.createElement('div');
      el.className = 'rr-tooltip';
      el.setAttribute('aria-hidden', 'true');
      el.append(text);
      if (keys) { const k = document.createElement('kbd'); k.textContent = keys; el.append(k); }
      (document.fullscreenElement || document.webkitFullscreenElement || document.body).appendChild(el);
      const r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, gap = 8;
      const above = r.top - h - gap >= 4;
      el.style.left = Math.max(4, Math.min(window.innerWidth - w - 4, r.left + r.width / 2 - w / 2)) + 'px';
      el.style.top = (above ? r.top - h - gap : r.bottom + gap) + 'px';
      el.classList.add('is-in');
      tip.el = el; tip.anchor = anchor;
      window.addEventListener('keydown', tipKey, true);
      window.addEventListener('scroll', RR.tipHide, true);
    };
    tip.pending = anchor;
    if (instant || Date.now() - tip.lastClosed < 300) open(); else tip.timer = setTimeout(open, 400);
  };
  {
    const target = (n) => (n && n.closest ? n.closest('[data-tip]') : null);
    const off = (el) => el.disabled || el.getAttribute('aria-disabled') === 'true';
    // a control that looks disabled shows its data-tip-off (the reason) instead of its name (Chrome and Safari send pointer events to disabled buttons; they cannot take the keyboard focus)
    const show = (el, instant) => { if (!el) return; const text = off(el) ? el.getAttribute('data-tip-off') : el.getAttribute('data-tip'); if (text && el !== tip.anchor && el !== tip.pending) RR.tipShow(el, text, off(el) ? null : el.getAttribute('data-tip-keys'), instant); };
    document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') show(target(e.target), false); });
    document.addEventListener('pointerout', (e) => { const el = target(e.target); if (el && !el.contains(e.relatedTarget)) RR.tipHide(); });
    document.addEventListener('pointerdown', () => RR.tipHide(), true);
    document.addEventListener('focusin', (e) => { const el = target(e.target); if (el && el.matches(':focus-visible')) show(el, true); });
    document.addEventListener('focusout', () => RR.tipHide());
  }
  /* shortcut to send a text box (Cmd+Enter on Apple devices, Ctrl+Enter elsewhere) */
  RR.SEND_KEYS = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘↵' : 'Ctrl+↵';

  RR.IconButton = function IconButton({ icon, label, variant = 'solid', size = 'h-11 w-11', class: className = '', dot = false, keys = null, tipOff = null, ...rest }) {
    // dot = red "Por aprobar" dot on the corner (arrows that lead to reels waiting for a decision); keys = the shortcut shown in the tooltip
    return html`<button type="button" aria-label=${dot ? `${label} (${typeof dot === 'number' ? dot + (dot === 1 ? ' reel por aprobar' : ' reels por aprobar') : 'hay reels por aprobar'})` : label} data-tip=${label} data-tip-off=${tipOff} data-tip-keys=${keys} aria-keyshortcuts=${keys === 'Espacio' ? 'Space' : keys} ...${rest}
      class=${RR.cx(dot && 'relative', 'inline-flex shrink-0 items-center justify-center rounded-full text-foreground hover:bg-surface-2 transition-colors', size, className)}>
      <${Icon} name=${icon} variant=${variant} class="text-[17px]" />
      ${/* when dot is a number it is printed inside the dot on desktop ("9+" from 10); the phone keeps the plain dot (CSS) */''}
      ${!!dot && html`<span class="rr-dot rr-arrow-dot rr-notify" aria-hidden="true">${typeof dot === 'number' ? (dot > 9 ? '9+' : dot) : ''}</span>`}
    </button>`;
  };

  /* Tag badge (with optional ✕ to remove, or tappable)
     Small badges (comment cards) may use the full width of the card before the name is cut
     with "…"; badges in the composer may grow to 240px. */
  /* A replaced tag (tag.replaced) is faded, its name crossed out, followed by "Anterior" (RR.REPLACE.replacedLabel).
     "struck" gives the same faded + crossed-out look without the word (used in the replace sheet's preview). */
  /* staged={true} = a tag waiting in the text box (not sent yet). It gets a faint tint of the accent colour,
     with the icon and arrow in the accent, so it reads as "what you just chose". Once sent, the same tag on a comment card is
     neutral gray again. Colours in css/theme.css (.rr-tag-staged). */
  RR.TagBadge = function TagBadge({ tag, onRemove, onClick, size = 'md', pop = false, struck = false, staged = false }) {
    const cat = RR.category(tag.cat);
    const content = html`
      <${Icon} name=${cat.icon} class=${staged ? 'rr-tag-accent text-[11px]' : 'text-[11px] opacity-80'} />
      ${tag.kind === 'swap' && html`<${Icon} name="arrow-right" class=${staged ? 'rr-tag-accent text-[10px]' : 'text-[10px] opacity-60'} />`}
      <span class="rr-tag-name min-w-0 truncate" style=${size === 'sm' ? null : { maxWidth: 240 }}>${RR.tagLabel(tag)}</span>
      ${tag.replaced && html`<span class="shrink-0 text-muted">${RR.REPLACE.replacedLabel}</span>`}`;
    const base = RR.cx('inline-flex items-center gap-1.5 rounded-lg text-foreground shrink-0', staged ? 'rr-tag-staged' : 'bg-surface-2', size === 'sm' ? 'h-6 max-w-full px-2 text-xs' : 'h-8 pl-2.5 text-[13px]', onRemove ? 'pr-1' : size === 'sm' ? '' : 'pr-2.5', pop && 'pill-pop', (struck || tag.replaced) && 'rr-tag-replaced');
    /* a tag can be tappable AND removable (tags waiting in the text box): the name opens the element,
       the "x" removes the tag. Two separate buttons side by side. */
    if (onClick && onRemove) return html`<span class=${base}>
      <button type="button" aria-label=${`Abrir ${cat.label}: ${RR.tagLabel(tag)}`} onMouseDown=${(e) => e.preventDefault()} onClick=${onClick}
        class="inline-flex h-full min-w-0 items-center gap-1.5">${content}</button>
      <button type="button" aria-label="Quitar etiqueta" onClick=${onRemove}
        class="ml-0.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-foreground"><${Icon} name="xmark" class="text-[12px]" /></button>
    </span>`;
    if (onClick) return html`<button type="button" class=${RR.cx(base, 'hover:bg-surface-2/70')} onClick=${onClick}>${content}</button>`;
    return html`<span class=${base}>
      ${content}
      ${onRemove && html`<button type="button" aria-label="Quitar etiqueta" onClick=${onRemove}
        class="ml-0.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-foreground"><${Icon} name="xmark" class="text-[12px]" /></button>`}
    </span>`;
  };

  /* Time badge, e.g. 0:04 (tappable to jump the video there). With `onHover` (reels, desktop) it behaves like RR.PinBadge: state 'on' = selected
     (firm ring), 'hover' = faint ring, and the pointer drives the hover shared with the comment's mark on the scrubber. */
  RR.TimeBadge = function TimeBadge({ time, onClick, state = null, onHover = null, static: isStatic = false, bare = false }) {
    // static: a plain <span> with the same look (box headers and labels): no hover, hand cursor, focus or tooltip. bare: just the time, no clock (the header of a group label); no time: just the clock (a line of a group label)
    if (isStatic) return html`<span class="rr-pin-badge inline-flex h-6 shrink-0 items-center gap-1 rounded-md bg-surface-2 px-1.5 font-mono text-xs text-foreground">${!bare && time != null && html`<${RR.Icon} name="clock" class="text-[11px] opacity-80" />`}${time != null && RR.formatTime(time)}${time == null && html`<${RR.Icon} name="clock" class="text-[11px] opacity-80" />`}</span>`;
    const label = 'Comentario, segundo ' + RR.formatTime(time);
    return html`<button type="button" data-space-plays=${onHover ? '' : null} onClick=${onClick} aria-pressed=${onHover ? state === 'on' : null} aria-label=${onHover ? label : null} title=${onHover ? label : null}
      onPointerEnter=${(e) => { if (onHover && e.pointerType === 'mouse') onHover(true); }} onPointerLeave=${(e) => { if (onHover && e.pointerType === 'mouse') onHover(false); }}
      class=${RR.cx('rr-pin-badge inline-flex h-6 items-center gap-1 rounded-md bg-surface-2 px-1.5 font-mono text-xs text-foreground hover:bg-surface-2/70', onHover && 'is-btn', state === 'on' && 'is-on', state === 'hover' && 'is-hover')}><${RR.Icon} name="clock" class="text-[11px] opacity-80" />${RR.formatTime(time)}</button>`;
  };

  /* ---------- Pause the reel when something covers it ----------
     Any sheet, dialog, the character preview or the side menu pauses the video(s) on screen when it opens: its dark
     backdrop covers the player (and tapping the backdrop closes the layer), so the person couldn't pause it themselves.
     The video is NOT started again when the layer closes (the person taps play). This pause is not remembered as a
     "manual pause", so the next reel still starts by itself. */
  RR.usePauseVideos = () => {
    useEffect(() => { document.querySelectorAll('video').forEach((v) => { if (!v.paused) v.pause(); }); }, []);
  };

  /* ---------- Bottom sheet ---------- */
  RR.Sheet = function Sheet({ onClose, children, class: className = '', z = 'z-40' }) {
    RR.useBack(true, onClose);   // the phone's Back key closes the sheet
    RR.usePauseVideos();         // also covers the action sheets, which are built on this one
    return html`<div class=${RR.cx('rr-sheet-wrap absolute inset-0 flex flex-col justify-end', z)}>
      <div class="absolute inset-0 bg-black/60 fade-in" onClick=${onClose}></div>
      <div role="dialog" aria-modal="true"
        style=${{ maxHeight: 'min(90%, calc(var(--app-h, 100dvh) - 24px))' }}
        class=${RR.cx('rr-sheet relative slide-up rounded-t-2xl border-t border-border bg-surface pb-2 flex flex-col min-h-0', className)}>
        ${/* The sheet can never be taller than the visible screen (keyboard included); its content scrolls inside */''}
        <div class="rr-sheet-grab mx-auto mt-2 mb-1 h-1 w-10 shrink-0 rounded-full bg-surface-2"></div>
        ${children}
      </div>
    </div>`;
  };

  /* ---------- action sheet ----------
     A short question that slides up from the bottom (instead of a centred dialog), with full-width buttons.
     Tapping outside it, dragging it down or the phone's Back key closes it = "keep doing what I was doing",
     so it never needs a "Cancelar / Seguir editando" button of its own.
     title, body (line under the title), extra (preview box), note (small gray line under the box), actions. */
  RR.ActionSheet = function ActionSheet({ title, body, extra, note, actions, onClose }) {
    return html`<${RR.Sheet} onClose=${onClose} z="z-50">
      <div class="min-h-0 overflow-y-auto px-5 pt-2" style=${{ paddingBottom: 'calc(8px + env(safe-area-inset-bottom, 0px))' }}>
        ${/* An "X" at the top-right, on the title's line (same as the edit / reply sheet). It closes the sheet
             = "keep doing what I was doing", like tapping outside, dragging down or the Back key. */''}
        <div class="flex items-start gap-2">
          <h2 class="min-w-0 flex-1 pt-2 text-[17px] font-semibold leading-snug">${title}</h2>
          <${RR.IconButton} icon="xmark" label="Cerrar" onClick=${onClose} class="-mr-3" />
        </div>
        ${body && html`<p class="mt-2 text-[15px] leading-relaxed text-muted">${body}</p>`}
        ${extra}
        ${note && html`<p class="mt-3 text-[14px] leading-relaxed text-muted">${note}</p>`}
        <div class="mt-5 flex flex-col gap-2">
          ${actions.map((a) => html`<${RR.Button} key=${a.label} variant=${a.variant || 'secondary'} class="w-full" onClick=${a.onClick}>${a.label}<//>`)}
        </div>
      </div>
    <//>`;
  };

  /* ---------- Phone "Back" button (Android back key / back gesture, browser back) ----------
     Every layer that sits on top of something (Pedir cambios, a sheet, a dialog, the side menu, a library...)
     calls RR.useBack(isOpen, closeIt). While at least one layer is open we keep ONE extra entry in the browser
     history, so the Back key doesn't leave the page: it runs the close action of the layer on top.
     When the last layer closes by itself (X, Cancelar...), that extra entry is removed again. */
  RR.backStack = (() => {
    const stack = [];        // open layers, last = on top
    let guard = false;       // is our extra history entry in place?
    let ignore = 0;          // "back" steps we caused ourselves (not the user)
    const push = () => { try { history.pushState({ rrBack: true }, ''); guard = true; } catch (e) { /* ignore */ } };
    window.addEventListener('popstate', () => {
      if (ignore > 0) { ignore--; return; }
      guard = false;
      const top = stack[stack.length - 1];
      if (!top) return;
      push();                                  // layers are still open: keep the next Back press inside the app
      top.run();
    });
    // desktop only: Esc closes the layer on top (dialog, sheet, image viewer, menu...), the same action as the phone's Back key
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || !stack.length) return;
      if (!window.matchMedia || !window.matchMedia('(min-width: 900px)').matches) return;
      e.preventDefault();
      stack[stack.length - 1].run();
    });
    return {
      add(entry) { stack.push(entry); if (!guard) push(); },
      remove(entry) {
        const i = stack.indexOf(entry);
        if (i >= 0) stack.splice(i, 1);
        // The extra history entry is only dropped once the stack is STILL empty a moment later. Closing one layer and opening
        // another in the same step (the "⋮" menu -> "Editar" / "Responder" sheet) would otherwise drop and re-add it in a way that loses the entry,
        // so closing the sheet would send the browser Back, out of the prototype.
        if (!stack.length && guard) {
          setTimeout(() => { if (!stack.length && guard) { guard = false; ignore++; history.back(); } }, 0);
        }
      },
    };
  })();
  RR.useBack = (active, onBack) => {
    const fn = useRef(onBack);
    fn.current = onBack;
    useEffect(() => {
      if (!active) return undefined;
      const entry = { run: () => fn.current && fn.current() };
      RR.backStack.add(entry);
      return () => RR.backStack.remove(entry);
    }, [!!active]);
  };

  /* ---------- Confirmation dialog ----------
     actions: [{ label, variant, onClick }] */
  /* "extra" (optional) = anything to show between the text and the buttons (e.g. a preview of the pending draft).
     With 3 or more actions the buttons stack vertically, the first one on top. */
  RR.Dialog = function Dialog({ title, body, extra, actions, onClose }) {
    RR.useBack(true, onClose);   // the phone's Back key closes the dialog
    RR.usePauseVideos();
    const stacked = actions.length > 2;
    /* Enter confirms a delete dialog (the one with a 'danger' action), unless focus is on a button or a field (then Enter does what that control does,
       so a person who tabbed to "Cancelar" cancels). Held-down keys are ignored. */
    const doDelete = actions.find((a) => a.variant === 'danger');
    const boxRef = useRef(null);
    // focus moves into the dialog (not onto a button), so the button that opened it does not take the Enter
    useEffect(() => { if (doDelete && boxRef.current) boxRef.current.focus({ preventScroll: true }); }, []);
    useEffect(() => {
      if (!doDelete) return undefined;
      const h = (e) => {
        if (e.key !== 'Enter' || e.repeat || e.defaultPrevented || e.isComposing) return;
        const t = e.target;
        if (t && t.closest && t.closest('button, a, input, textarea, select, [contenteditable="true"]')) return;
        e.preventDefault(); doDelete.onClick();
      };
      window.addEventListener('keydown', h);
      return () => window.removeEventListener('keydown', h);
    }, [doDelete && doDelete.onClick]);
    return html`<div class="absolute inset-0 z-50 flex items-center justify-center p-6">
      <div class="absolute inset-0 bg-black/70 fade-in" onClick=${onClose}></div>
      <div ref=${boxRef} tabindex="-1" role="alertdialog" aria-modal="true" class="relative fade-in w-full max-w-sm rounded-2xl border border-border bg-surface p-5 outline-none">
        <${RR.IconButton} icon="xmark" label="Cerrar" onClick=${onClose} size="h-11 w-11" class="absolute right-2 top-2" />
        <h2 class="pr-10 text-[17px] font-semibold leading-snug">${title}</h2>
        ${body && html`<p class="mt-2 text-[15px] leading-relaxed text-muted">${body}</p>`}
        ${extra}
        <div class=${RR.cx('mt-5 flex gap-2', stacked && 'flex-col')}>
          ${actions.map((a) => html`<${RR.Button} key=${a.label} variant=${a.variant || 'secondary'} class=${stacked ? 'w-full' : 'flex-1'} onClick=${a.onClick}>${a.label}<//>`)}
        </div>
      </div>
    </div>`;
  };

  /* ---------- Toast ----------
     Position in CSS (.rr-toast: bottom of the screen on phone, so it doesn't cover the video's timeline and buttons; top-centre on desktop). */
  RR.Toast = function Toast({ toast, onAction }) {
    if (!toast) return null;
    /* The icon + text are one flex row, so they line up vertically */
    return html`<div class="rr-toast pointer-events-none absolute inset-x-0 z-30 px-3">
      <div key=${toast.id} role="status" class="toast-in pointer-events-auto flex h-12 w-full items-center justify-between gap-2 rounded-2xl bg-foreground pl-4 pr-1.5 text-background shadow-lg shadow-black/50">
        <p class="flex min-w-0 items-center text-[13px] font-medium leading-none">${toast.icon && html`<${Icon} name=${toast.icon} class="mr-1.5 shrink-0" />`}<span class="min-w-0 truncate">${toast.text}${toast.sub && html`<span class="font-normal text-background/60"> · ${toast.sub}</span>`}</span></p>
        ${toast.action ? html`<button type="button" onClick=${onAction} class="h-8 shrink-0 rounded-full bg-background px-3 text-[13px] font-semibold text-foreground">${toast.action}</button>` : html`<span class="w-2"></span>`}
      </div>
    </div>`;
  };

  /* Sizes the element chips so the row never ends in an empty gap while a chip is hidden off-screen.
     If every chip fits, nothing changes. Otherwise all chips get the same small extra width until the screen edge
     cuts one chip roughly in the middle (at least PEEK_MIN px of it visible and PEEK_HIDDEN px hidden).
     Runs after every render and whenever the row changes size (rotation, the pinned comments button appearing). */
  const PEEK_MIN = 32, PEEK_HIDDEN = 24;
  RR.useChipPeek = (ref) => {
    React.useLayoutEffect(() => {
      const row = ref.current;
      if (!row) return undefined;
      /* To measure, this briefly puts every chip back to its natural width, which makes the row shorter for an instant and the
         browser pulls the row's scroll position back (a chip at the end would end up half off-screen). So the scroll position is
         remembered before measuring and put back after (if the row was scrolled to the very end, it stays at the end). */
      const fit = () => {
        const keep = row.scrollLeft;
        const atEnd = keep > 0 && keep >= row.scrollWidth - row.clientWidth - 2;
        measure();
        row.scrollLeft = atEnd ? row.scrollWidth : keep;
      };
      const measure = () => {
        const chips = Array.from(row.querySelectorAll('.peek-chip'));
        chips.forEach((c) => { c.style.minWidth = ''; });
        if (chips.length < 2) return;
        const cs = getComputedStyle(row);
        const padL = parseFloat(cs.paddingLeft) || 0;
        const padR = parseFloat(cs.paddingRight) || 0;
        const gap = parseFloat(cs.columnGap) || 8;
        const view = row.clientWidth;
        const w = chips.map((c) => c.getBoundingClientRect().width);
        const total = padL + w.reduce((a, b) => a + b, 0) + gap * (chips.length - 1);
        if (total <= view - padR) return;                       // everything is fully visible
        for (let extra = 0; extra <= 120; extra++) {
          let x = padL; let ok = false;
          for (let i = 0; i < chips.length; i++) {
            const end = x + w[i] + extra;
            if (x < view && end > view) { ok = view - x >= PEEK_MIN && end - view >= PEEK_HIDDEN; break; }
            if (x >= view) break;                               // the edge fell in a gap
            x = end + gap;
          }
          if (ok) { if (extra) chips.forEach((c, i) => { c.style.minWidth = (w[i] + extra) + 'px'; }); return; }
        }
      };
      fit();
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
      // Also re-measure when a chip itself changes size (e.g. its icon finishes drawing a moment later)
      if (ro) { ro.observe(row); row.querySelectorAll('.peek-chip').forEach((c) => ro.observe(c)); }
      return () => { if (ro) ro.disconnect(); };
    });
  };

  /* Vertical version of useChipPeek, for grids (the Personaje gallery).
     When the grid doesn't fit, the bottom edge of the visible area should cut a row through the middle, so the user
     always sees part of the next row (a cue that there is more below). It makes every photo a few px taller or
     shorter (as little as possible, between -ROW_SHRINK and +ROW_GROW) until the edge lands inside a row with at
     least ROW_PEEK_MIN px of it visible and ROW_PEEK_HIDDEN px hidden.
     gridRef = the grid; each card is a direct child; the photo inside each card has class "peek-img".
     Runs once when the gallery opens (plus once its slide-in ends), then only if the width changes. */
  const ROW_PEEK_MIN = 44, ROW_PEEK_HIDDEN = 56, ROW_GROW = 40, ROW_SHRINK = 24;
  RR.useRowPeek = (gridRef) => {
    React.useLayoutEffect(() => {
      const grid = gridRef.current;
      if (!grid) return undefined;
      // Desktop (panel): no row-peek. The photos keep their normal 4:5 shape; the peek stretched them whenever the accordion opened or the scrollbar appeared. Phone / tablet keep it.
      if (window.matchMedia && window.matchMedia('(min-width: 900px)').matches) return undefined;
      const scroller = grid.closest('.overflow-y-auto');
      if (!scroller) return undefined;
      const fit = () => {
        const imgs = Array.from(grid.querySelectorAll('.peek-img'));
        imgs.forEach((im) => { im.style.height = ''; im.style.aspectRatio = ''; });   // back to the normal 4:5 photo
        if (!imgs.length) return;
        const sTop = scroller.getBoundingClientRect().top - scroller.scrollTop;
        const view = scroller.clientHeight;                      // visible height (measured from the top of the content)
        // Group the cards into rows: { top, bottom } in content coordinates
        const rows = [];
        Array.from(grid.children).forEach((card) => {
          const r = card.getBoundingClientRect();
          const top = Math.round(r.top - sTop); const bottom = r.bottom - sTop;
          const row = rows.find((x) => Math.abs(x.top - top) < 4);
          if (row) row.bottom = Math.max(row.bottom, bottom); else rows.push({ top, bottom });
        });
        if (rows[rows.length - 1].bottom <= view) return;        // everything fits: nothing to do
        const okWith = (e) => {
          for (let i = 0; i < rows.length; i++) {
            const top = rows[i].top + i * e; const bottom = rows[i].bottom + (i + 1) * e;
            if (top < view && bottom > view) return view - top >= ROW_PEEK_MIN && bottom - view >= ROW_PEEK_HIDDEN;
            if (top >= view) return false;                       // the edge fell in the gap between two rows
          }
          return false;
        };
        for (let step = 0; step <= ROW_GROW; step++) {           // smallest change first: 0, +1, -1, +2, -2...
          for (const e of step ? [step, -step] : [0]) {
            if (e < -ROW_SHRINK || !okWith(e)) continue;
            if (e) { const h = imgs[0].getBoundingClientRect().height + e; imgs.forEach((im) => { im.style.height = h + 'px'; im.style.aspectRatio = 'auto'; }); }   // width stays, only height changes
            return;
          }
        }
      };
      fit();
      /* The photos are sized once when the gallery opens, and again only if the screen WIDTH changes (e.g. the phone is
         rotated). Re-sizing every time the gallery got shorter made every photo jump when a character was picked
         (picking adds the "→ Toño" tag above the text box). */
      let lastW = scroller.clientWidth;
      const onResize = () => { if (Math.abs(scroller.clientWidth - lastW) < 2) return; lastW = scroller.clientWidth; fit(); };
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
      if (ro) ro.observe(scroller);
      // The gallery slides in (".drawer-in"); measure again once that animation ends, when it sits in its real place
      const onAnim = (e) => { if (e.target.classList && e.target.classList.contains('drawer-in')) fit(); };
      scroller.addEventListener('animationend', onAnim);
      return () => { if (ro) ro.disconnect(); scroller.removeEventListener('animationend', onAnim); };
    }, []);
  };

  /* Text area that grows with its content up to maxPx, then scrolls */
  RR.useAutosize = (ref, value, maxPx) => {
    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      // When empty, measure the placeholder so long hints aren't cut off
      const empty = !el.value && el.placeholder;
      if (empty) el.value = el.placeholder;
      el.style.height = 'auto';
      const full = el.scrollHeight;
      if (empty) el.value = '';
      el.style.height = Math.min(full, maxPx) + 'px';
      el.style.overflowY = full > maxPx ? 'auto' : 'hidden';
    });
  };

  /* Counts real playback time (seeks are ignored). Call the returned function
     from the video's onTimeUpdate; it runs onReached once, after `seconds` of
     actual playing. Pass active=false to switch it off. */
  RR.useWatchTimer = (active, onReached, seconds = 3) => {
    const acc = useRef(0); const last = useRef(null); const fired = useRef(false);
    return (video) => {
      const now = video.currentTime;
      const dt = last.current == null ? 0 : now - last.current;
      last.current = now;
      if (!active || fired.current || video.paused) return;
      if (dt > 0 && dt < 1) acc.current += dt;   // a jump of 1s+ is a scrub, not playback
      if (acc.current >= seconds) { fired.current = true; onReached(); }
    };
  };

  /* How many pixels of the top of `ref` are cut off by the page that hosts us.
     Needed when the app is embedded in a frame: opening the phone keyboard makes the
     host page scroll, and the top of our screen slides out of view. Returns 0 when not in a frame. */
  RR.useClippedTop = (ref, enabled) => {
    const [clip, setClip] = useState(0);
    useEffect(() => {
      const el = ref.current;
      if (!enabled || !el || !RR.inFrame || !('IntersectionObserver' in window)) { setClip(0); return undefined; }
      const io = new IntersectionObserver((entries) => {
        const e = entries[entries.length - 1];
        setClip(e.intersectionRatio > 0 ? Math.max(0, Math.round(e.intersectionRect.top - e.boundingClientRect.top)) : 0);
      }, { threshold: Array.from({ length: 101 }, (_, i) => i / 100) });
      io.observe(el);
      return () => { io.disconnect(); setClip(0); };
    }, [enabled]);
    return clip;
  };

  /* True while the visible screen is much shorter than it was (phone keyboard open).
     Only meaningful when the app is the top-level page. */
  RR.useViewportShrunk = () => {
    const [shrunk, setShrunk] = useState(false);
    useEffect(() => {
      const vv = window.visualViewport;
      if (!vv || RR.inFrame) return undefined;
      let base = Math.max(vv.height, window.innerHeight);
      let cur = false;
      // flushSync: update the screen in the same frame the visible area changes, so the layout never lags a frame behind it
      const check = () => {
        base = Math.max(base, vv.height);
        const v = vv.height < base - 120;
        if (v !== cur) { cur = v; ReactDOM.flushSync(() => setShrunk(v)); }
      };
      vv.addEventListener('resize', check);
      return () => vv.removeEventListener('resize', check);
    }, []);
    return shrunk;
  };

  /* Inside a frame: the frame's own height (it can change when the host resizes it) */
  RR.useInnerHeight = () => {
    const [h, setH] = useState(window.innerHeight);
    useEffect(() => {
      const f = () => setH(window.innerHeight);
      window.addEventListener('resize', f);
      return () => window.removeEventListener('resize', f);
    }, []);
    return h;
  };

  /* Inside a frame: height of the screen area the phone is really showing (the visual viewport), if the
     browser tells the frame about it. Returns null when it gives nothing useful. */
  RR.useFrameViewport = () => {
    const [h, setH] = useState(null);
    useEffect(() => {
      const vv = window.visualViewport;
      if (!vv || !RR.inFrame) return undefined;
      const read = () => setH(vv.height > 100 ? Math.round(vv.height) : null);
      read();
      vv.addEventListener('resize', read); vv.addEventListener('scroll', read);
      return () => { vv.removeEventListener('resize', read); vv.removeEventListener('scroll', read); };
    }, []);
    return h;
  };

  /* ---------- Audio preview manager ----------
     Only one preview plays at a time across the whole app. */
  RR.audio = (() => {
    let el = null; let current = null; const subs = new Set();
    const emit = () => subs.forEach((f) => f(current));
    return {
      play(id, src, { loop = false } = {}) {
        if (!el) { el = new Audio(); el.addEventListener('ended', () => { current = null; emit(); }); }
        el.pause(); el.src = src; el.loop = loop; el.currentTime = 0;
        el.play().catch(() => { current = null; emit(); });
        current = id; emit();
      },
      stop() { if (el) el.pause(); if (current) { current = null; emit(); } },
      /* How far the sample has played, from 0 to 1 (0 while the length isn't known yet).
         Used by the progress ring on the Música / Voz play buttons. A looping sample starts again at 0. */
      progress() { return el && el.duration > 0 && isFinite(el.duration) ? Math.min(1, el.currentTime / el.duration) : 0; },
      get current() { return current; },
      subscribe(f) { subs.add(f); return () => subs.delete(f); },
    };
  })();
  RR.useAudioCurrent = () => {
    const [cur, setCur] = useState(RR.audio.current);
    useEffect(() => RR.audio.subscribe(setCur), []);
    return cur;
  };
})();
