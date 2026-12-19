/* =====================================================================
   STATE & RULES
   How a video's status is decided, and every action the app can take.
   Progress is saved in the browser so a refresh doesn't lose drafts.
   ===================================================================== */
(function () {
  // the long-name test mode (#largos) keeps its own saved progress, so it never mixes with the normal one
  const STORAGE_KEY = RR.LONG_NAMES ? 'rr-prototype-v1-largos' : 'rr-prototype-v1';
  const newId = (p) => p + Math.random().toString(36).slice(2, 9);

  RR.videoKey = (weekId, day) => `${weekId}-${day}`;

  /* ---------- Initial state built from data.js ---------- */
  function buildInitial() {
    const now = Date.now();
    const videos = {};
    const weeks = {};
    RR.WEEKS.forEach((w) => {
      weeks[w.id] = { submitted: !!w.submitted };
      w.videos.forEach((v, day) => {
        if (v == null) return;
        const seed = RR.SEED[RR.videoKey(w.id, day)] || {};
        videos[RR.videoKey(w.id, day)] = {
          approved: !!seed.approved,
          discarded: !!seed.discarded,
          seen: !!seed.seen,
          pinSeq: Math.max(0, ...(seed.comments || []).map((c) => (c.pin && c.pin.n) || 0)),
          script: null, // latest edited script for this video
          comments: (seed.comments || []).map((c) => ({
            id: c.id, text: c.text, time: c.time != null ? c.time : null, tags: c.tags || [],
            createdAt: now - (c.minutesAgo || 0) * 60000,
            ...(c.pin ? { pin: { ...c.pin, createdAt: now - (c.minutesAgo || 0) * 60000 } } : {}),
            replies: (c.replies || []).map((r) => ({ id: r.id, text: r.text, createdAt: now - (r.minutesAgo || 0) * 60000 })),
          })),
        };
      });
    });
    const week = RR.WEEKS[RR.START_WEEK];
    const firstPending = week.videos.findIndex((v, d) => v != null && !(videos[RR.videoKey(week.id, d)] && videos[RR.videoKey(week.id, d)].approved) && !(videos[RR.videoKey(week.id, d)] && videos[RR.videoKey(week.id, d)].comments.length));
    // + section (which part of the app is open) and designs (state of the "Por aprobar" designs)
    return { weekIdx: RR.START_WEEK, day: Math.max(0, firstPending), view: 'semana', weeks, videos, section: 'reels', designs: buildDesigns() };
  }

  /* starting state of each design waiting for approval (from RR.DESIGN_REVIEW in data.js) */
  function buildDesigns() {
    const now = Date.now();
    const out = {};
    RR.DESIGN_REVIEW.forEach((d) => {
      const seed = d.seed || {};
      out[d.id] = {
        seen: !!seed.seen, approved: !!seed.approved, discarded: !!seed.discarded, redoReason: '',
        comments: (seed.comments || []).map((c) => ({ id: c.id, text: c.text, createdAt: now - (c.minutesAgo || 0) * 60000, replies: [] })),
      };
    });
    return out;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // progress saved by v1.x has no "Diseño" state yet: add it, keep the reels progress
      // progress saved before the week list changed (a week id is missing) can't be used: start fresh
      if (raw) { const s = JSON.parse(raw); snapIds(s).forEach((id) => storedSnaps.add(id)); if (!RR.WEEKS.every((w) => s.weeks && s.weeks[w.id])) return buildInitial(); return { section: 'reels', ...s, designs: { ...buildDesigns(), ...(s.designs || {}) } }; }
    } catch (e) { /* storage unavailable: start fresh */ }
    return buildInitial();
  }
  /* Reel pins carry a JPEG snapshot (~15–30 KB each, js/pins.js), so a change can be what fills the storage quota. If saving
     fails, save again without the snapshots that were not stored yet (then, if still too big, without any): the change itself is
     never lost, only its still, and the console says so. The snapshot stays in memory for this visit. */
  const storedSnaps = new Set();   // "reelKey:n" of the snapshots already saved
  const snapIds = (state) => Object.entries(state.videos || {}).flatMap(([k, v]) => (v.comments || [])
    .filter((c) => c.pin && c.pin.snapshot).map((c) => k + ':' + c.pin.n));
  const withoutSnaps = (state, keep) => ({ ...state, videos: Object.fromEntries(Object.entries(state.videos).map(([k, v]) => [k,
    !(v.comments || []).some((c) => c.pin && c.pin.snapshot && !keep(k + ':' + c.pin.n)) ? v
      : { ...v, comments: v.comments.map((c) => (c.pin && c.pin.snapshot && !keep(k + ':' + c.pin.n) ? { ...c, pin: { ...c.pin, snapshot: null } } : c)) }])) });
  function save(state) {
    const tries = [() => state, () => withoutSnaps(state, (id) => storedSnaps.has(id)), () => withoutSnaps(state, () => false)];
    for (let i = 0; i < tries.length; i += 1) {
      const s = tries[i]();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
        storedSnaps.clear(); snapIds(s).forEach((id) => storedSnaps.add(id));
        if (i > 0) console.warn('[RR] localStorage está lleno: el cambio se guardó sin la imagen del fotograma del punto.');
        return;
      } catch (e) {
        if (!state.videos) return;   // storage unavailable: nothing else to try
      }
    }
    console.warn('[RR] No se pudo guardar el progreso en localStorage.');
  }

  /* ---------- Status rules ----------
     empty | new | pending | approved | changes | discarded
     "locked" is true once the week was sent to the team. */
  RR.getVideo = (state, weekIdx, day) => {
    const week = RR.WEEKS[weekIdx];
    const num = week.videos[day];
    if (num == null) return { status: 'empty', locked: false, key: null };
    const key = RR.videoKey(week.id, day);
    const v = state.videos[key];
    let status = 'new';
    if (v.discarded) status = 'discarded';
    else if (v.approved) status = 'approved';
    else if (v.comments.length) status = 'changes';
    else if (v.seen) status = 'pending';
    return { ...v, status, locked: state.weeks[week.id].submitted, key, num, media: RR.VIDEOS[num], day, weekIdx };
  };
  RR.isPending = (s) => s === 'new' || s === 'pending';
  /* ONE definition of "waiting for the user's decision", used by every red dot and every red count (sidebar badges,
     tab badge, pills). It clears only when the user approves, sends changes or discards (or the week is sent), NEVER because
     the reel or design was viewed. */
  RR.needsDecision = (v) => !!v && !!v.key && !v.locked && RR.isPending(v.status);
  /* next reel waiting for the user after (weekIdx, day), in any week not yet sent (wraps around); null if none */
  RR.nextWaiting = (state, weekIdx, day) => {
    const days = 7; const total = RR.WEEKS.length * days; const at = weekIdx * days + day;
    for (let i = 1; i <= total; i++) {
      const p = (at + i) % total; const w = Math.floor(p / days); const d = p % days;
      if (RR.needsDecision(RR.getVideo(state, w, d))) return { weekIdx: w, day: d };
    }
    return null;
  };

  /* is something waiting for the user BEFORE / AFTER the week (or month) on screen? Drives the red dot on the
     navigation arrows. Uses RR.needsDecision, so sent weeks never count. For months, a reel belongs to the month of its own date
     (same rule as the dots on the calendar, which hide the faded days of neighbouring months). */
  /* before / after are COUNTS (0 = nothing waiting, falsy for the phone's dot); desktop shows the number on the arrow */
  RR.pendingAround = (state, weekIdx) => {
    let before = 0, after = 0;
    RR.WEEKS.forEach((w, wi) => { if (wi === weekIdx) return; w.videos.forEach((n, d) => { if (RR.needsDecision(RR.getVideo(state, wi, d))) { if (wi < weekIdx) before++; else after++; } }); });
    return { before, after };
  };
  RR.pendingAroundMonth = (state, month) => {
    let before = 0, after = 0;
    RR.WEEKS.forEach((w, wi) => w.videos.forEach((n, d) => {
      if (!RR.needsDecision(RR.getVideo(state, wi, d))) return;
      const m = RR.monthOf(wi, d); if (m < month) before++; else if (m > month) after++;
    }));
    return { before, after };
  };

  RR.weekStats = (state, weekIdx) => {
    const out = { total: 0, approved: [], changes: [], discarded: [], pending: [] };
    RR.WEEKS[weekIdx].videos.forEach((n, day) => {
      if (n == null) return;
      out.total++;
      const st = RR.getVideo(state, weekIdx, day).status;
      if (st === 'approved') out.approved.push(day);
      else if (st === 'changes') out.changes.push(day);
      else if (st === 'discarded') out.discarded.push(day);
      else out.pending.push(day);
    });
    return out;
  };

  /* Next pending video after "day" (wraps around). Returns null if none left. */
  RR.nextPending = (state, weekIdx, day) => {
    const n = RR.WEEKS[weekIdx].videos.length;
    let skipped = false;
    for (let i = 1; i < n; i++) {
      const d = (day + i) % n;
      const st = RR.getVideo(state, weekIdx, d).status;
      if (RR.isPending(st)) return { day: d, skipped };
      if (st !== 'empty') skipped = true;
    }
    return null;
  };

  /* a design waiting for approval, with its status (same rules as a reel, see RR.getVideo) */
  RR.getDesign = (state, id) => {
    const info = RR.DESIGN_REVIEW.find((d) => d.id === id);
    const d = state.designs[id];
    let status = 'new';
    if (d.discarded) status = 'discarded';
    else if (d.approved) status = 'approved';
    else if (d.comments.length) status = 'changes';
    else if (d.seen) status = 'pending';
    return { ...info, ...d, status };
  };
  /* reels still to review in weeks not yet sent (badge on "Reels" in the menu, dot on Diseño's menu button) */
  RR.reelsPending = (state) => RR.WEEKS.reduce((n, w, i) => n + (state.weeks[w.id].submitted ? 0 : RR.weekStats(state, i).pending.length), 0);
  /* Number of the next pin on a design or a reel: the highest number ever given on it + 1. Stable: it is stored on the pin and
     never recomputed, and pinSeq keeps deleted numbers taken (deleting change 3 doesn't make the next one 3 again).
     Progress saved before pins existed has no pinSeq: that is simply 1. */
  RR.nextPinN = (d) => (d ? Math.max(d.pinSeq || 0, ...(d.comments || []).map((c) => (c.pin && c.pin.n) || 0)) : 0) + 1;
  RR.designsPending = (state) => RR.DESIGN_REVIEW.filter((d) => RR.isPending(RR.getDesign(state, d.id).status)).length;

  /* ---------- Actions ---------- */
  const patchDesign = (state, id, fn) => ({ ...state, designs: { ...state.designs, [id]: fn(state.designs[id]) } });
  const patchVideo = (state, key, fn) => ({ ...state, videos: { ...state.videos, [key]: fn(state.videos[key]) } });
  const patchComment = (v, id, fn) => ({ ...v, comments: v.comments.map((c) => (c.id === id ? fn(c) : c)) });

  function reducer(state, a) {
    switch (a.type) {
      case 'SET_WEEK': return { ...state, weekIdx: a.weekIdx, day: a.day != null ? a.day : 0 };
      case 'SET_DAY': return { ...state, day: a.day };
      case 'SET_VIEW': return { ...state, view: a.view };
      case 'MARK_SEEN': return state.videos[a.key].seen ? state : patchVideo(state, a.key, (v) => ({ ...v, seen: true }));
      case 'APPROVE': return patchVideo(state, a.key, (v) => ({ ...v, approved: true }));
      case 'UNAPPROVE': return patchVideo(state, a.key, (v) => ({ ...v, approved: false }));
      // "discarded" = the team redoes the reel from scratch; keeps the optional reason (redoReason).
      case 'DISCARD': return patchVideo(state, a.key, (v) => ({ ...v, discarded: true, redoReason: a.reason || '' }));
      case 'RESTORE': return patchVideo(state, a.key, (v) => ({ ...v, discarded: false, redoReason: '' }));
      case 'ADD_COMMENT': {
        // a comment can be put back with its original date (createdAt); it then goes back to its place in the list
        const c = { id: a.id || newId('c'), text: a.text, time: a.time, tags: a.tags, createdAt: a.createdAt || Date.now(), replies: [] };
        return patchVideo(state, a.key, (v) => {
          /* a reel change may carry a pin (a point on a frame, js/pins.js). Same number rule as a design (RR.nextPinN,
             pinSeq kept on the reel, a deleted number is never reused). A change with a pin always says its moment ("En 0:04"),
             because the pin already is an instant. Nothing else changes: sending is the decision, as always (DECISIONS.md §1, §8). */
          if (a.pin) {
            const n = RR.nextPinN(v);
            return { ...v, pinSeq: n, comments: [...v.comments, { ...c, time: Math.floor(a.pin.t || 0), pin: { ...a.pin, n } }] };
          }
          if (!a.createdAt) return { ...v, comments: [...v.comments, c] };
          const i = v.comments.findIndex((x) => x.createdAt > c.createdAt);
          const list = [...v.comments]; list.splice(i < 0 ? list.length : i, 0, c);
          return { ...v, comments: list };
        });
      }
      // "Deshacer" after a replacement puts the comments and the script back exactly as they were
      case 'RESTORE_COMMENTS': return patchVideo(state, a.key, (v) => ({ ...v, comments: a.comments, script: a.script }));
      case 'UPDATE_COMMENT':
        return patchVideo(state, a.key, (v) => patchComment(v, a.id, (c) => ({ ...c, ...a.changes })));
      case 'DELETE_COMMENT':
        return patchVideo(state, a.key, (v) => ({ ...v, comments: v.comments.filter((c) => c.id !== a.id) }));
      case 'ADD_REPLY':
        return patchVideo(state, a.key, (v) => patchComment(v, a.commentId, (c) => ({ ...c, replies: [...c.replies, { id: newId('r'), text: a.text, createdAt: Date.now() }] })));
      case 'UPDATE_REPLY':
        return patchVideo(state, a.key, (v) => patchComment(v, a.commentId, (c) => ({ ...c, replies: c.replies.map((r) => (r.id === a.id ? { ...r, text: a.text } : r)) })));
      case 'DELETE_REPLY':
        return patchVideo(state, a.key, (v) => patchComment(v, a.commentId, (c) => ({ ...c, replies: c.replies.filter((r) => r.id !== a.id) })));
      case 'CLEAR_COMMENTS': return patchVideo(state, a.key, (v) => ({ ...v, comments: [], script: null }));
      case 'SET_SCRIPT': return patchVideo(state, a.key, (v) => ({ ...v, script: a.text }));
      case 'SUBMIT_WEEK': return { ...state, weeks: { ...state.weeks, [a.weekId]: { submitted: true } } };
      /* "Diseño" section */
      case 'SET_SECTION': return { ...state, section: a.section };
      case 'D_SEEN': return state.designs[a.id].seen ? state : patchDesign(state, a.id, (d) => ({ ...d, seen: true }));
      case 'D_APPROVE': return patchDesign(state, a.id, (d) => ({ ...d, approved: true, seen: true, approvedAt: Date.now() }));
      case 'D_UNAPPROVE': return patchDesign(state, a.id, (d) => ({ ...d, approved: false }));
      case 'D_DISCARD': return patchDesign(state, a.id, (d) => ({ ...d, discarded: true, redoReason: a.reason || '' }));
      case 'D_RESTORE': return patchDesign(state, a.id, (d) => ({ ...d, discarded: false, redoReason: '' }));
      /* A change may carry a pin (a point marked on the design, see js/pins.js). Its number is given HERE, from
         RR.nextPinN, and the design remembers the highest number ever given (pinSeq) so a deleted change never frees its number.
         A change without a pin is a "cambio general". Sending is the decision; marking a point
         before sending changes nothing in the state, so dots and counts can't move because of a pin (DECISIONS.md §1, §8). */
      case 'D_ADD_COMMENT': return patchDesign(state, a.id, (d) => {
        const c = { id: newId('c'), text: a.text, createdAt: Date.now(), replies: [] };
        if (!a.pin) return { ...d, comments: [...d.comments, c] };
        const n = RR.nextPinN(d);
        return { ...d, pinSeq: n, comments: [...d.comments, { ...c, pin: { ...a.pin, n } }] };
      });
      // a.text edits the words; a.pin = { x, y } moves a pin that was already sent (only x / y change: number, createdAt and media stay)
      case 'D_UPDATE_COMMENT': return patchDesign(state, a.id, (d) => ({ ...d, comments: d.comments.map((c) => (c.id !== a.commentId ? c
        : { ...c, ...(a.text != null ? { text: a.text } : null), ...(a.pin && c.pin ? { pin: { ...c.pin, x: a.pin.x, y: a.pin.y } } : null) })) }));
      case 'D_DELETE_COMMENT': return patchDesign(state, a.id, (d) => ({ ...d, comments: d.comments.filter((c) => c.id !== a.commentId) }));
      // replies on a design change, like the reels' (ADD_REPLY / UPDATE_REPLY / DELETE_REPLY)
      case 'D_ADD_REPLY': return patchDesign(state, a.id, (d) => ({ ...d, comments: d.comments.map((c) => (c.id === a.commentId
        ? { ...c, replies: [...(c.replies || []), { id: newId('r'), text: a.text, createdAt: Date.now() }] } : c)) }));
      case 'D_UPDATE_REPLY': return patchDesign(state, a.id, (d) => ({ ...d, comments: d.comments.map((c) => (c.id === a.commentId
        ? { ...c, replies: (c.replies || []).map((r) => (r.id === a.replyId ? { ...r, text: a.text } : r)) } : c)) }));
      case 'D_DELETE_REPLY': return patchDesign(state, a.id, (d) => ({ ...d, comments: d.comments.map((c) => (c.id === a.commentId
        ? { ...c, replies: (c.replies || []).filter((r) => r.id !== a.replyId) } : c)) }));
      // "Reiniciar prototipo" keeps you in the section you are in
      case 'RESET': return { ...buildInitial(), section: state.section };
      default: return state;
    }
  }

  RR.newId = newId;
  RR.useStore = function () {
    const [state, dispatch] = React.useReducer(reducer, null, load);
    React.useEffect(() => { save(state); }, [state]);
    RR.lastState = state;   // read by RR.exportPins() (console helper, js/pins.js)
    return [state, dispatch];
  };
})();
