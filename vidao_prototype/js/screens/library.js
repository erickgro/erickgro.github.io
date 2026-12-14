/* =====================================================================
   ELEMENT LIBRARIES (Screen 2, Mode 2B) + LIGHTBOX
   Música / Voz lists, Personaje grid, Guion card, and the full-screen
   character preview.
   ===================================================================== */
(function () {
  const { useState, useRef, useEffect, useLayoutEffect } = React;
  const { html, cx, Icon, Button } = RR;

  /* CHANGED: badges are now in capitals with a little letter spacing (class "badge-caps" in css/theme.css) */
  /* CHANGED (v1.6): badge wording comes from RR.BADGES in data.js ("EN EL REEL", was "ACTUAL"; "ELEGIDO") */
  const ActualBadge = () => html`<span class="badge-caps shrink-0 whitespace-nowrap rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">${RR.BADGES.current}</span>`;
  const SentBadge = () => html`<span class="badge-caps shrink-0 whitespace-nowrap rounded-md border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted">${RR.BADGES.chosen}</span>`;

  /* Radio indicator: filled when selected.
     NEW (v1.11): on character photos, the SELECTED one also gets rr-radio-halo (a 2px page-colour border, css/theme.css) */
  const Radio = ({ on, class: className = '' }) => html`<span aria-hidden="true"
    class=${cx('inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2', on ? 'rr-radio-on' : 'border-foreground/50 bg-black/30', className)}>
    ${on && html`<${Icon} name="check" class="text-[11px]" />`}</span>`;

  /* NEW (v1.8): progress ring around the play / pause circle of the sample that is playing.
     A faint full circle (the track) with a white arc that grows as the sample plays, starting at the top.
     It is white (--foreground), NOT the accent colour, so "playing" is never mistaken for "selected"
     (selection = accent outline on the card + filled round selector). Styles: .rr-play-ring in css/theme.css.
     The arc is moved directly on screen every frame (no React re-render), so it stays smooth. */
  const RING_R = 20.5;                       // ring sits on the edge of the 44px circle (stroke 3px)
  const RING_LEN = 2 * Math.PI * RING_R;
  function PlayRing() {
    const arcRef = useRef(null);
    useEffect(() => {
      let raf = 0;
      const tick = () => {
        if (arcRef.current) arcRef.current.style.strokeDashoffset = String(RING_LEN * (1 - RR.audio.progress()));
        raf = requestAnimationFrame(tick);
      };
      tick();
      return () => cancelAnimationFrame(raf);
    }, []);
    return html`<svg class="rr-play-ring" viewBox="0 0 44 44" aria-hidden="true">
      <circle class="rr-play-ring-track" cx="22" cy="22" r=${RING_R} />
      <circle ref=${arcRef} class="rr-play-ring-arc" cx="22" cy="22" r=${RING_R}
        style=${{ strokeDasharray: RING_LEN, strokeDashoffset: RING_LEN }} />
    </svg>`;
  }

  /* ---------- Música / Voz ---------- */
  function AudioList({ cat, selectedId, loggedId, playingId, onToggle, onPreview }) {
    const items = RR.libraryFor(cat);
    /* CHANGED (v1.4): tapping a row now PLAYS its sample (listening is what people do most here, and a name alone
       says little about how a track sounds). Choosing is done with the round selector on the right, which has a
       44px tap area. Before, tapping anywhere on the row chose it, which made accidental choices easy. */
    return html`<div role="radiogroup" aria-label=${RR.category(cat).label} class="flex flex-col gap-2">
      ${items.map((a, i) => {
        const selected = selectedId ? selectedId === a.id : i === 0;
        const playing = playingId === a.id;
        // CHANGED (v1.5): data-asset lets a tapped tag in the text box scroll to this row
        return html`<div key=${a.id} data-asset=${a.id} style=${{ scrollMarginTop: 8 }} role="button" tabIndex="0" aria-label=${`${playing ? 'Detener' : 'Escuchar'} ${a.name}`}
          onClick=${() => onPreview(a)} onKeyDown=${(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onPreview(a))}
          class=${cx('rr-audio-row flex cursor-pointer items-center gap-3 rounded-xl border py-2 pl-2 pr-1 transition-colors', selected ? 'rr-sel-border bg-surface-2' : 'border-border bg-surface')}>
          ${/* CHANGED (v1.8): the circle is now "relative" so the progress ring can sit on top of it while playing */''}
          <span aria-hidden="true"
            class="rr-audio-play relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-foreground">
            <${Icon} name=${playing ? 'pause' : 'play'} class=${playing ? '' : 'ml-0.5'} />
            ${playing && html`<${PlayRing} />`}
          </span>
          <div class="min-w-0 flex-1">
            ${/* CHANGED (long names): the name may use 2 lines before it is cut with "…" (was 1) */''}
            <div class="flex items-start gap-2">
              <p class="clamp-2 wrap-any text-[15px] font-medium leading-snug">${a.name}</p>
              ${i === 0 && html`<${ActualBadge} />`}
              ${loggedId === a.id && i !== 0 && html`<${SentBadge} />`}
            </div>
            ${/* CHANGED (Round 12): voices show only their description (the "Muestra de voz, " prefix was removed) */''}
            <p class="truncate text-[13px] text-muted">${a.meta}</p>
          </div>
          <button type="button" role="radio" aria-checked=${selected} aria-label=${`Elegir ${a.name}`}
            onClick=${(e) => { e.stopPropagation(); onToggle(a, i); }}
            class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
            <${Radio} on=${selected} />
          </button>
        </div>`;
      })}
    </div>`;
  }

  /* NEW (v1.8): badge on a character photo ("EN EL REEL" / "ELEGIDO").
     Problem it fixes: when a label breaks into 2 lines, browsers keep the box as wide as the space it is
     allowed, not as wide as its longest line, which left an empty dark strip on the right ("EN EL ▮▮▮ / REEL").
     Now the browser breaks the lines as usual, then the box is measured and narrowed to the longest line.
     If a single word is wider than the space (e.g. "ELEGIDO" on most phones), it first loses its letter spacing
     and some padding (.rr-badge-tight in css/theme.css), and only on very narrow phones also gets 10px text
     (.rr-badge-tighter), instead of spilling out of the box.
     It re-measures when the grid changes width and once the app's font has loaded.
     The space limit (100% - 46px) keeps the badge clear of the round selector at the top-right. */
  function GridBadge({ text }) {
    const ref = useRef(null);
    useLayoutEffect(() => {
      const el = ref.current;
      if (!el) return undefined;
      const textWidth = () => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
      const pad = () => { const cs = getComputedStyle(el); return parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight); };
      const overflows = () => textWidth() > el.clientWidth - pad() + 0.5;
      const fit = () => {
        el.style.width = '';
        el.classList.remove('rr-badge-tight', 'rr-badge-tighter');
        if (overflows()) el.classList.add('rr-badge-tight');      // 1st try: no letter spacing, less padding
        if (overflows()) el.classList.add('rr-badge-tighter');    // 2nd try: also 10px text
        el.style.width = `${Math.ceil(textWidth() + pad())}px`;
      };
      fit();
      const ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
      if (ro && el.parentElement) ro.observe(el.parentElement);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      return () => { if (ro) ro.disconnect(); };
    }, [text]);
    return html`<span ref=${ref} class="badge-caps pointer-events-none absolute left-2 top-2 rounded-md bg-black/65 px-1.5 py-0.5 text-[11px] font-medium leading-tight text-white"
      style=${{ maxWidth: 'calc(100% - 46px)' }}>${text}</span>`;
  }

  /* ---------- Personaje grid ---------- */
  function CharacterGrid({ selectedId, loggedId, onToggle, onZoom }) {
    // NEW: the bottom edge always cuts a row in the middle, so part of the next row peeks (RR.useRowPeek in ui.js)
    const gridRef = useRef(null);
    RR.useRowPeek(gridRef);
    return html`<div ref=${gridRef} class="grid grid-cols-3 gap-x-2.5 gap-y-4">
      ${RR.CHARACTERS.map((c, i) => {
        const selected = selectedId ? selectedId === c.id : i === 0;
        // CHANGED (v1.5): small scroll margin (was scroll-mt-16, for chips that used to sit on top of the grid)
        return html`<div key=${c.id} data-asset=${c.id} class="min-w-0" style=${{ scrollMarginTop: 8 }}>
          <div class="rr-char relative">
            <button type="button" role="radio" aria-checked=${selected} aria-label=${`Elegir a ${c.name}`} onClick=${() => onToggle(c, i)}
              class=${cx('peek-img block w-full overflow-hidden rounded-xl aspect-[4/5] bg-surface-2', selected ? 'rr-sel-ring' : '')}>
              <img src=${RR.src(c.file)} alt="" loading="lazy" draggable="false" class="h-full w-full object-cover" />
            </button>
            <${Radio} on=${selected} class=${cx('pointer-events-none absolute right-2 top-2', selected && 'rr-radio-halo')} />
            ${/* CHANGED: the ACTUAL / ELEGIDO badge now sits on the photo (top-left), so the name below gets the full width */''}
            ${/* CHANGED (v1.6): "EN EL REEL" is longer than "ACTUAL", so on the grid the badge may wrap to 2 lines ("EN EL / REEL");
                 its width stops before the round selector at the top-right, so the two never overlap on any phone */''}
            ${/* CHANGED (v1.8): the badge is now GridBadge (above), so its dark box hugs the text when it breaks into 2 lines */''}
            ${(i === 0 || (loggedId === c.id && i !== 0)) && html`<${GridBadge} text=${i === 0 ? RR.BADGES.current : RR.BADGES.chosen} />`}
            <button type="button" aria-label=${`Ver a ${c.name} en grande`} onClick=${() => onZoom(i)}
              class="rr-zoom absolute bottom-0 right-0 inline-flex h-11 w-11 items-center justify-center">
              <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white"><${Icon} name="magnifying-glass-plus" class="text-[13px]" /></span>
            </button>
          </div>
          ${/* CHANGED (long names): the name may use 2 lines before it is cut with "…" */''}
          <p class=${cx('clamp-2 wrap-any mt-1.5 text-[14px] leading-snug', selected ? 'font-semibold' : '')}>${c.name}</p>
        </div>`;
      })}
    </div>`;
  }

  /* ---------- Guion card ---------- */
  /* NEW (v3.112): GitHub-style diff (desktop). CHANGED (v3.113): not granular: spaces, blank lines, capitals and punctuation are ignored
     (a line only counts as changed when its words changed), and a pair of lines that share few words is shown as a whole
     line replaced instead of word by word. */
  const wordKey = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const lineKey = (l) => l.split(/\s+/).map(wordKey).filter(Boolean).join(' ');
  function lcs(a, b) {
    const n = a.length, m = b.length, t = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i].k === b[j].k ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i].k === b[j].k) { out.push({ t: '=', v: b[j].v }); i++; j++; }
      else if (t[i + 1][j] >= t[i][j + 1]) out.push({ t: '-', v: a[i++].v });
      else out.push({ t: '+', v: b[j++].v });
    }
    while (i < n) out.push({ t: '-', v: a[i++].v });
    while (j < m) out.push({ t: '+', v: b[j++].v });
    return out;
  }
  const toLines = (txt) => txt.split('\n').map((v) => ({ v, k: lineKey(v) })).filter((x) => x.k);   // blank lines don't count
  const toWords = (l) => l.split(/(\s+)/).filter((x) => x !== '').map((v) => ({ v, k: /^\s+$/.test(v) ? ' ' : wordKey(v) })).filter((x) => x.k);
  function wordParts(oldL, newL) {
    const ow = toWords(oldL), nw = toWords(newL);
    const ops = lcs(ow, nw);
    const same = ops.filter((o) => o.t === '=').length;
    if (same < Math.max(ow.length, nw.length) * 0.4) return null;   // too different: whole line
    return ops;
  }
  RR.ScriptDiff = function ScriptDiff({ base, text }) {
    const ops = lcs(toLines(base), toLines(text));
    const rows = []; let k = 0;
    for (let i = 0; i < ops.length; i++) {
      const o = ops[i];
      if (o.t === '=') { rows.push({ t: '=', parts: [{ t: '=', v: o.v }] }); continue; }
      // gather a run of removals followed by additions and pair them up line by line
      const dels = [], adds = [];
      while (i < ops.length && ops[i].t === '-') dels.push(ops[i++].v);
      while (i < ops.length && ops[i].t === '+') adds.push(ops[i++].v);
      i--;
      const pairs = Math.min(dels.length, adds.length);
      const wp = Array.from({ length: pairs }, (_, x) => wordParts(dels[x], adds[x]));
      dels.forEach((d, x) => rows.push({ t: '-', parts: wp[x] ? wp[x].filter((q) => q.t !== '+') : [{ t: '=', v: d }], whole: !wp[x] }));
      adds.forEach((a, x) => rows.push({ t: '+', parts: wp[x] ? wp[x].filter((q) => q.t !== '-') : [{ t: '=', v: a }], whole: !wp[x] }));
    }
    const added = rows.filter((r) => r.t === '+').length, removed = rows.filter((r) => r.t === '-').length;
    if (!added && !removed) return html`<p class="text-[13px] text-muted">Sin cambios relevantes respecto al guion original.</p>`;
    return html`<div class="rr-diff" role="group" aria-label="Cambios en el guion">
      ${rows.map((r) => html`<div key=${k++} class=${cx('rr-diff-row', r.t === '+' && 'is-add', r.t === '-' && 'is-del')}>
        <span class="rr-diff-sign" aria-hidden="true">${r.t === '=' ? '' : r.t === '+' ? '+' : '\u2212'}</span>
        <span class="rr-diff-line">${r.parts.map((p, x) => p.t === '=' ? html`<${React.Fragment} key=${x}>${p.v}<//>` : html`<mark key=${x} class=${r.t === '+' ? 'rr-diff-add' : 'rr-diff-del'}>${p.v}</mark>`)}</span>
        <span class="sr-only">${r.t === '+' ? ' (añadido)' : r.t === '-' ? ' (eliminado)' : ''}</span>
      </div>`)}
    </div>`;
  };

  /* ---------- Guion card ---------- */
  /* CHANGED (v3.112): on desktop an edited script shows what changed (GitHub-style diff against the original); the phone keeps the plain text
     CHANGED (v3.113): desktop: no box around the script (no border / fill / padding); the title is the script's own name */
  function ScriptCard({ text, base, name, edited, onEdit }) {
    const desk = RR.useDesktop();
    const diff = desk && edited && base != null && lineKey(text) !== lineKey(base);
    return html`<div class=${desk ? 'px-4 pb-1 pt-1' : 'rounded-xl border border-border bg-surface p-4'}>
      ${/* CHANGED (v3.114): desktop: no header (icon + title + "Editado"); the phone keeps it */''}
      ${!desk && html`<div class="mb-2 flex items-center gap-2">
        <${Icon} name="file-lines" class="text-muted" />
        <p class="min-w-0 flex-1 truncate text-[15px] font-medium">Guion del reel</p>
        ${edited && html`<span class="rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">Editado</span>`}
      </div>`}
      ${diff ? html`<${RR.ScriptDiff} base=${base} text=${text} />` : html`<p class=${cx('whitespace-pre-line leading-relaxed', desk ? 'rr-script-text' : 'text-[14px] text-muted')}>${text}</p>`}
      ${/* CHANGED (v3.115): no pencil icon; label "Editar guion" */''}
      <${Button} variant="secondary" class="mt-4 w-full" onClick=${onEdit}>Editar guion<//>
    </div>`;
  }

  /* Inline script editor (Zone 2) */
  /* CHANGED (v3.112): desktop: the box is as tall as its text (no inner scroll); the panel around it scrolls instead */
  RR.ScriptEditor = function ScriptEditor({ text, onChange }) {
    const ref = useRef(null);
    const desk = RR.useDesktop();
    const grow = () => { const el = ref.current; if (desk && el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; } };
    useEffect(() => { ref.current && ref.current.focus({ preventScroll: true }); }, []);
    useLayoutEffect(grow, [text, desk]);
    useEffect(() => { window.addEventListener('resize', grow); return () => window.removeEventListener('resize', grow); }, [desk]);
    return html`<div class="px-4 pb-4 pt-2">
      <p class="mb-2 text-[15px] font-semibold">Editando guion</p>
      <textarea ref=${ref} value=${text} onInput=${grow} onChange=${(e) => onChange(e.target.value)} aria-label="Texto del guion"
        class=${cx('w-full resize-none rounded-xl border border-border bg-surface p-3 text-[15px] leading-relaxed text-foreground outline-none focus:border-foreground/60', desk ? 'min-h-[260px] overflow-hidden' : 'min-h-[260px]')}></textarea>
    </div>`;
  };

  /* ---------- Library panel (Mode 2B) ---------- */
  RR.LibraryPanel = function LibraryPanel({ cat, staged, logged, onToggleAsset, onZoom, onPreview, scriptText, scriptBase, scriptName, scriptEdited, onEditScript }) {
    const playingId = RR.useAudioCurrent();
    const stagedSwap = staged.find((p) => p.cat === cat && p.kind === 'swap');
    const loggedId = logged[cat];
    // CHANGED (v1.6): with no new pick, the choice already sent (ELEGIDO) shows as selected, not the item EN EL REEL
    const selectedId = stagedSwap ? stagedSwap.assetId : (loggedId || null);
    return html`<div class="px-4 pb-4">
      ${(cat === 'musica' || cat === 'voz') && html`<${AudioList} cat=${cat} selectedId=${selectedId} loggedId=${loggedId} playingId=${playingId} onToggle=${onToggleAsset} onPreview=${onPreview} />`}
      ${cat === 'personaje' && html`<${CharacterGrid} selectedId=${selectedId} loggedId=${loggedId} onToggle=${onToggleAsset} onZoom=${onZoom} />`}
      ${cat === 'guion' && html`<${ScriptCard} text=${scriptText} base=${scriptBase} name=${scriptName} edited=${scriptEdited} onEdit=${onEditScript} />`}
    </div>`;
  };

  /* ---------- Lightbox ----------
     mode "carousel": thumbnails + "Elegir este personaje" button
     mode "single": one image only (opened from a comment badge) */
  RR.Lightbox = function Lightbox({ index: startIndex, mode, selectedId, hasEarlier = false, onChoose, onClose }) {
    RR.usePauseVideos();   // NEW (v1.7): the preview covers the reel, so it pauses it (see ui.js)
    const [index, setIndex] = useState(startIndex);
    const thumbsRef = useRef(null);
    const desk = RR.useDesktop();   // NEW (v3.2)
    const item = RR.CHARACTERS[index];
    // NEW (v3.2): desktop: left / right arrow keys and on-screen arrows move between characters (carousel only)
    useEffect(() => {
      if (mode !== 'carousel') return undefined;
      const key = (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        setIndex((i) => Math.max(0, Math.min(RR.CHARACTERS.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1))));
      };
      document.addEventListener('keydown', key);
      return () => document.removeEventListener('keydown', key);
    }, [mode]);
    useEffect(() => {
      const el = thumbsRef.current && thumbsRef.current.children[index];
      if (el) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }, [index]);
    const isCurrent = index === 0;
    const isSelected = selectedId ? selectedId === item.id : isCurrent;
    /* NEW (v1.4): swipe the big photo. Left / right = next / previous character (carousel only); down = close.
       The photo follows the finger while dragging; a short or mostly-vertical move left/right does nothing. */
    const [drag, setDrag] = useState(null);   // { x, y, dx, dy, axis }
    const last = RR.CHARACTERS.length - 1;
    const onDown = (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } setDrag({ x: e.clientX, y: e.clientY, dx: 0, dy: 0, axis: null }); };
    const onMove = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x; const dy = e.clientY - drag.y;
      let axis = drag.axis;
      if (!axis && Math.hypot(dx, dy) > 10) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (axis === 'x' && mode !== 'carousel') axis = 'none';
      setDrag({ ...drag, dx, dy, axis });
    };
    const onUp = () => {
      if (!drag) return;
      const { dx, dy, axis } = drag;
      setDrag(null);
      if (axis === 'x' && Math.abs(dx) > 50) setIndex((i) => Math.max(0, Math.min(last, i + (dx < 0 ? 1 : -1))));
      else if (axis === 'y' && dy > 90) onClose();
    };
    let imgStyle = { transition: drag ? 'none' : 'transform .2s ease, opacity .2s ease' };
    if (drag && drag.axis === 'x') {
      // resist at the first / last photo
      const edge = (index === 0 && drag.dx > 0) || (index === last && drag.dx < 0);
      imgStyle = { ...imgStyle, transform: `translateX(${edge ? drag.dx / 4 : drag.dx}px)` };
    } else if (drag && drag.axis === 'y' && drag.dy > 0) {
      imgStyle = { ...imgStyle, transform: `translateY(${drag.dy}px) scale(${1 - Math.min(drag.dy, 300) / 1500})`, opacity: 1 - Math.min(drag.dy, 300) / 600 };
    }
    return html`<div class="rr-lightbox absolute inset-0 z-50 flex flex-col bg-black fade-in" role="dialog" aria-modal="true" aria-label=${item.name}>
      <div class="flex items-center justify-between px-4 py-2">
        <p class="text-[16px] font-semibold text-white">${item.name}${isCurrent && html`<span class="badge-caps ml-2 text-[12px] font-medium text-white/60">${RR.BADGES.current}</span>`}</p>
        <${RR.IconButton} icon="xmark" label="Cerrar" onClick=${onClose} class="text-white hover:bg-white/10" />
      </div>
      <div class="relative flex min-h-0 flex-1 select-none items-center justify-center px-4" style=${{ touchAction: 'none' }}
        onPointerDown=${onDown} onPointerMove=${onMove} onPointerUp=${onUp} onPointerCancel=${() => setDrag(null)}>
        <img key=${item.id} src=${RR.src(item.file)} alt=${item.name} draggable="false" style=${imgStyle}
          class="pointer-events-none max-h-full max-w-full rounded-xl object-contain" />
        ${desk && mode === 'carousel' && [['chevron-left', -1, 'left-3', 'Anterior'], ['chevron-right', 1, 'right-3', 'Siguiente']].map(([ic, d, pos, lb]) => html`
          <button key=${ic} type="button" aria-label=${lb} disabled=${index + d < 0 || index + d > last}
            onPointerDown=${(e) => e.stopPropagation()} onClick=${() => setIndex((i) => Math.max(0, Math.min(last, i + d)))}
            class=${cx('absolute top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 disabled:opacity-0', pos)}><${Icon} name=${ic} /></button>`)}
      </div>
      ${mode === 'carousel' && html`
        ${/* FIXED (Round 12): 4px padding above and below the strip so the selection ring isn't cut off
             (a sideways-scrolling row also clips anything that sticks out at the top and bottom).
             The ring is now the accent colour, like the other selected items. */''}
        <div ref=${thumbsRef} class=${cx('mt-2 flex gap-2 overflow-x-auto px-4', desk ? 'rr-thin-scroll' : 'no-scrollbar')} style=${{ paddingTop: 4, paddingBottom: desk ? 10 : 4 }}>   ${/* CHANGED (v3.2): desktop thumbnails keep one size and show a thin scrollbar (a mouse can't swipe) */''}
          ${RR.CHARACTERS.map((c, i) => html`<button key=${c.id} type="button" aria-label=${c.name} onClick=${() => setIndex(i)}
            style=${{ flex: desk ? '0 0 76px' : '0 0 calc((100% - 5 * 8px) / 5.5)' }}
            class=${cx('aspect-[4/5] overflow-hidden rounded-lg', i === index ? 'rr-sel-ring' : 'opacity-60')}>
            <img src=${RR.src(c.file)} alt="" class="h-full w-full object-cover" /></button>`)}
        </div>
        <div class="p-4">
          <${Button} class="w-full" disabled=${isSelected} onClick=${() => onChoose(item, index)}>
            ${/* CHANGED (v1.6): with a choice already sent, the character in the reel says "Volver al personaje actual" (it is a real change now) */''}
            ${isSelected ? html`<${Icon} name="check" />${isCurrent ? 'Personaje actual' : 'Personaje elegido'}` : isCurrent ? (hasEarlier ? 'Volver al personaje actual' : 'Mantener personaje actual') : 'Elegir este personaje'}
          <//>
        </div>`}
      ${mode !== 'carousel' && html`<div class="h-6"></div>`}
    </div>`;
  };
})();
