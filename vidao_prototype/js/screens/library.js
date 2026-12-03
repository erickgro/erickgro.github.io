/* =====================================================================
   ELEMENT LIBRARIES (Screen 2, Mode 2B) + LIGHTBOX
   Música / Voz lists, Personaje grid, Guion card, and the full-screen
   character preview.
   ===================================================================== */
(function () {
  const { useState, useRef, useEffect } = React;
  const { html, cx, Icon, Button } = RR;

  /* CHANGED: badges are now in capitals with a little letter spacing (class "badge-caps" in css/theme.css) */
  /* CHANGED (v1.6): badge wording comes from RR.BADGES in data.js ("EN EL REEL", was "ACTUAL"; "ELEGIDO") */
  const ActualBadge = () => html`<span class="badge-caps shrink-0 whitespace-nowrap rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">${RR.BADGES.current}</span>`;
  const SentBadge = () => html`<span class="badge-caps shrink-0 whitespace-nowrap rounded-md border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted">${RR.BADGES.chosen}</span>`;

  /* Radio indicator: filled when selected */
  const Radio = ({ on, class: className = '' }) => html`<span aria-hidden="true"
    class=${cx('inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2', on ? 'rr-radio-on' : 'border-foreground/50 bg-black/30', className)}>
    ${on && html`<${Icon} name="check" class="text-[11px]" />`}</span>`;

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
          class=${cx('flex cursor-pointer items-center gap-3 rounded-xl border py-2 pl-2 pr-1 transition-colors', selected ? 'rr-sel-border bg-surface-2' : 'border-border bg-surface')}>
          <span aria-hidden="true"
            class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-foreground">
            <${Icon} name=${playing ? 'pause' : 'play'} class=${playing ? '' : 'ml-0.5'} />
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
          <div class="relative">
            <button type="button" role="radio" aria-checked=${selected} aria-label=${`Elegir a ${c.name}`} onClick=${() => onToggle(c, i)}
              class=${cx('peek-img block w-full overflow-hidden rounded-xl aspect-[4/5] bg-surface-2', selected ? 'rr-sel-ring' : '')}>
              <img src=${RR.src(c.file)} alt="" loading="lazy" draggable="false" class="h-full w-full object-cover" />
            </button>
            <${Radio} on=${selected} class="pointer-events-none absolute right-2 top-2" />
            ${/* CHANGED: the ACTUAL / ELEGIDO badge now sits on the photo (top-left), so the name below gets the full width */''}
            ${/* CHANGED (v1.6): "EN EL REEL" is longer than "ACTUAL", so on the grid the badge may wrap to 2 lines ("EN EL / REEL");
                 its width stops before the round selector at the top-right, so the two never overlap on any phone */''}
            ${(i === 0 || (loggedId === c.id && i !== 0)) && html`<span class="badge-caps pointer-events-none absolute left-2 top-2 rounded-md bg-black/65 px-1.5 py-0.5 text-[11px] font-medium leading-tight text-white"
              style=${{ maxWidth: 'calc(100% - 46px)' }}>${i === 0 ? RR.BADGES.current : RR.BADGES.chosen}</span>`}
            <button type="button" aria-label=${`Ver a ${c.name} en grande`} onClick=${() => onZoom(i)}
              class="absolute bottom-0 right-0 inline-flex h-11 w-11 items-center justify-center">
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
  function ScriptCard({ text, edited, onEdit }) {
    return html`<div class="rounded-xl border border-border bg-surface p-4">
      <div class="mb-2 flex items-center gap-2">
        <${Icon} name="file-lines" class="text-muted" />
        <p class="flex-1 text-[15px] font-medium">Guion del reel</p>
        ${edited && html`<span class="rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-muted">Editado</span>`}
      </div>
      <p class="whitespace-pre-line text-[14px] leading-relaxed text-muted">${text}</p>
      <${Button} variant="secondary" class="mt-4 w-full" onClick=${onEdit}><${Icon} name="pen" />Editar texto<//>
    </div>`;
  }

  /* Inline script editor (Zone 2) */
  RR.ScriptEditor = function ScriptEditor({ text, onChange }) {
    const ref = useRef(null);
    useEffect(() => { ref.current && ref.current.focus({ preventScroll: true }); }, []);
    return html`<div class="px-4 pb-4 pt-2">
      <p class="mb-2 text-[15px] font-semibold">Editando guion</p>
      <textarea ref=${ref} value=${text} onChange=${(e) => onChange(e.target.value)} aria-label="Texto del guion"
        class="min-h-[260px] w-full resize-none rounded-xl border border-border bg-surface p-3 text-[15px] leading-relaxed text-foreground outline-none focus:border-foreground/60"></textarea>
    </div>`;
  };

  /* ---------- Library panel (Mode 2B) ---------- */
  RR.LibraryPanel = function LibraryPanel({ cat, staged, logged, onToggleAsset, onZoom, onPreview, scriptText, scriptEdited, onEditScript }) {
    const playingId = RR.useAudioCurrent();
    const stagedSwap = staged.find((p) => p.cat === cat && p.kind === 'swap');
    const loggedId = logged[cat];
    // CHANGED (v1.6): with no new pick, the choice already sent (ELEGIDO) shows as selected, not the item EN EL REEL
    const selectedId = stagedSwap ? stagedSwap.assetId : (loggedId || null);
    return html`<div class="px-4 pb-4">
      ${(cat === 'musica' || cat === 'voz') && html`<${AudioList} cat=${cat} selectedId=${selectedId} loggedId=${loggedId} playingId=${playingId} onToggle=${onToggleAsset} onPreview=${onPreview} />`}
      ${cat === 'personaje' && html`<${CharacterGrid} selectedId=${selectedId} loggedId=${loggedId} onToggle=${onToggleAsset} onZoom=${onZoom} />`}
      ${cat === 'guion' && html`<${ScriptCard} text=${scriptText} edited=${scriptEdited} onEdit=${onEditScript} />`}
    </div>`;
  };

  /* ---------- Lightbox ----------
     mode "carousel": thumbnails + "Elegir este personaje" button
     mode "single": one image only (opened from a comment badge) */
  RR.Lightbox = function Lightbox({ index: startIndex, mode, selectedId, hasEarlier = false, onChoose, onClose }) {
    RR.usePauseVideos();   // NEW (v1.7): the preview covers the reel, so it pauses it (see ui.js)
    const [index, setIndex] = useState(startIndex);
    const thumbsRef = useRef(null);
    const item = RR.CHARACTERS[index];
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
    return html`<div class="absolute inset-0 z-50 flex flex-col bg-black fade-in" role="dialog" aria-modal="true" aria-label=${item.name}>
      <div class="flex items-center justify-between px-4 py-2">
        <p class="text-[16px] font-semibold text-white">${item.name}${isCurrent && html`<span class="badge-caps ml-2 text-[12px] font-medium text-white/60">${RR.BADGES.current}</span>`}</p>
        <${RR.IconButton} icon="xmark" label="Cerrar" onClick=${onClose} class="text-white hover:bg-white/10" />
      </div>
      <div class="flex min-h-0 flex-1 select-none items-center justify-center px-4" style=${{ touchAction: 'none' }}
        onPointerDown=${onDown} onPointerMove=${onMove} onPointerUp=${onUp} onPointerCancel=${() => setDrag(null)}>
        <img key=${item.id} src=${RR.src(item.file)} alt=${item.name} draggable="false" style=${imgStyle}
          class="pointer-events-none max-h-full max-w-full rounded-xl object-contain" />
      </div>
      ${mode === 'carousel' && html`
        ${/* FIXED (Round 12): 4px padding above and below the strip so the selection ring isn't cut off
             (a sideways-scrolling row also clips anything that sticks out at the top and bottom).
             The ring is now the accent colour, like the other selected items. */''}
        <div ref=${thumbsRef} class="no-scrollbar mt-2 flex gap-2 overflow-x-auto px-4" style=${{ paddingTop: 4, paddingBottom: 4 }}>
          ${RR.CHARACTERS.map((c, i) => html`<button key=${c.id} type="button" aria-label=${c.name} onClick=${() => setIndex(i)}
            style=${{ flex: '0 0 calc((100% - 5 * 8px) / 5.5)' }}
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
