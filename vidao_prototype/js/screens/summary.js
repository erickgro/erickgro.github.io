/* =====================================================================
   SCREEN 3 — BATCH SUMMARY & FINAL SUBMISSION (bottom sheet)
   ===================================================================== */
(function () {
  const { html, cx, Icon, Button } = RR;

  RR.SummarySheet = function SummarySheet({ state, onJump, onSubmit, onClose }) {
    const week = RR.WEEKS[state.weekIdx];
    const stats = RR.weekStats(state, state.weekIdx);
    const submitted = state.weeks[week.id].submitted;
    // CHANGED: each row now uses the same icon as the day thumbnails ("glyph", drawn by RR.StatusIcon in main.js):
    // check circle, comment bubble, trash can; "Por revisar" = clock (CHANGED v1.4, was an empty ring).
    // CHANGED: all drawn in white only (mono), no green or gray.
    const rows = [
      { label: 'Aprobados', glyph: 'approved', days: stats.approved },
      { label: 'Con cambios', glyph: 'changes', days: stats.changes },
      { label: RR.REDO.summary, glyph: 'discarded', days: stats.discarded },
    ];
    if (stats.pending.length) rows.push({ label: 'Por aprobar', glyph: 'pending', days: stats.pending });

    return html`<${RR.Sheet} onClose=${onClose} z="z-40">
      <div class="px-5 pb-2 pt-2">
        <h2 class="text-[19px] font-semibold tracking-tight">${submitted ? 'Revisión enviada' : 'Resumen de la revisión'}</h2>
        <p class="mt-1 text-[15px] text-muted">${submitted
          ? `El equipo ya está trabajando en los reels de la semana del ${week.label}.`
          : stats.pending.length
            ? `Te ${stats.pending.length === 1 ? 'falta 1 reel' : `faltan ${stats.pending.length} reels`} por aprobar. Lo que ya revisaste ya está con el equipo.`
            : `Listo, revisaste todos los reels. El equipo ya recibió tus cambios y empezará a trabajar ${week.cutoff || 'cuando cierre la revisión'}. Hasta entonces puedes cambiarlos.`}</p>
      </div>
      <div class="overflow-y-auto px-5">
        ${rows.map((r) => html`<div key=${r.label} class="flex items-start gap-3 border-b border-border py-3 last:border-0">
          <span class="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-2"><${RR.StatusIcon} glyph=${r.glyph} mono=${true} cut="rgb(var(--surface-2))" /></span>
          <div class="min-w-0 flex-1">
            <p class="text-[15px] font-medium">${r.label} <span class="text-muted">(${r.days.length})</span></p>
            ${r.days.length > 0 && html`<div class="mt-2 flex flex-wrap gap-1.5">
              ${/* NEW (v1.4): a day whose reel hasn't been watched yet gets the same red "new" dot as its thumbnail */''}
              ${r.days.map((d) => {
                const isNew = r.glyph === 'pending';   // CHANGED (v3.11): every reel still waiting has the dot (was only the unwatched ones)
                return html`<button key=${d} type="button" onClick=${() => onJump(d)} aria-label=${isNew ? `${RR.DAY_SHORT[d]} ${week.dates[d]}, por aprobar` : undefined}
                  class="relative inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-[13px] hover:bg-surface-2">${RR.DAY_SHORT[d]} ${week.dates[d]}
                  ${/* CHANGED (v1.6): 3px border around the dot (was 2px), like the day thumbnails */''}
                  ${isNew && html`<span aria-hidden="true" class="absolute right-[-2.5px] top-[-2.5px] h-2.5 w-2.5 rounded-full rr-notify" style=${{ boxShadow: '0 0 0 3px rgb(var(--surface))' }}></span>`}</button>`;
              })}
            </div>`}
          </div>
        </div>`)}
      </div>
      <div class="flex flex-col gap-1 px-5 pb-2 pt-4">
        ${submitted
          ? html`<${Button} variant="secondary" class="w-full" onClick=${onClose}>Cerrar<//>`
          : stats.pending.length > 0
            ? html`<${Button} variant="secondary" class="w-full" onClick=${onClose}>Cerrar<//>`
            : html`<${Button} class="w-full" onClick=${onClose}>Entendido<//>
                <${Button} variant="ghost" class="w-full" onClick=${onSubmit}>Ya terminé, avisar al equipo<//>`}
      </div>
    <//>`;
  };
})();
