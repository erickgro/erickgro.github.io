# Paso 3a · reporte (v3.142)

## Qué se hizo
- Teléfono: botón **"Marcar punto"** en el cuadro de texto de "Pedir cambios / Ver cambios" del diseño (`DesignChanges`), solo si el diseño acepta cambios (misma regla `editable` que escritorio).
- Modo marcar: `blur`, se ocultan la lista y el cuadro de texto, aparece una barra "Toca el diseño para marcar un punto" + "Cancelar". La imagen (object-contain, sin zoom) ocupa todo el alto y casi todo el ancho (margen 12 px; arriba 60 px para el ✕).
- Un toque en el diseño: `RR.primeKeyboard()` síncrono → `RR.makePin` (mismo número si ya hay) → sale del modo → `RR.takeKeyboard(textarea)`. Un toque en las franjas: nada, el modo sigue. Se cancela con "Cancelar", el ✕ de la imagen o Atrás.
- Borrador en `RR.designPinDrafts` (el de escritorio); chip "Punto N" con ✕ y placeholder del punto, como en escritorio. Enviar sigue exigiendo texto.
- iPad: `pick` de `DesignReview` llama `RR.primeKeyboard()` (dentro del pointerup de `SwipeImage`) solo si el toque cae en el diseño. Pista del escenario "Toca el diseño…" en pantallas táctiles.

## Archivos
- `js/screens/design.js` (`DesignChanges`, `pick` y pista en `DesignReview`) · `css/theme.css` (`.is-marking`) · `js/data.js` (v3.142, `pinHintTouch`, `pinMark`)
- `DECISIONS.md` §8 (apartado "Phones and iPad, step 3a") · `AGENTS.md` (punto 3: dónde se usa `primeKeyboard`)
- `drafts/pines-check.js`: `PC.mark()`, `PC.tips()`, `PC.tap()` (paso 3a)

## Decisiones/desviaciones
- En el modo marcar se quita el margen lateral de 56 px: en 390 px la imagen pasa de 278 a 366 px (blanco más grande).
- El ✕ de la imagen cancela el modo (no cierra "Pedir cambios") mientras se marca.
- "Deshacer devuelve el pin como en escritorio": en Diseño de escritorio no hay un Deshacer que toque el pin; el borrador no se toca al aprobar ni al deshacer, y en el teléfono pasa igual. No se agregó nada.
- No hizo falta resincronizar el borrador al girar el iPad: los layouts de teléfono y de escritorio montan `DesignReview`/`DesignChanges` de nuevo y leen `RR.designPinDrafts`.

## Verificación (navegador integrado, `PC.backup()` → `PC.restore()` = "restaurado idéntico")
- 390×844 (táctil emulado): vista de marcar 366 px, normal 278 px y foco en el campo: `maxPx 0` y `PC.tips()` iguales. Con alto 470 (teclado simulado): 176 px vs 326 px, mismo píxel del archivo.
- Mover conserva el número; ✕ del chip lo quita; franja vacía: nada y el modo sigue; Cancelar / ✕: el pin no cambia; cerrar y reabrir: el chip sigue; sin texto, Enviar desactivado; con texto se envía con pin n.º 1.
- El botón no aparece en la vista principal del diseño; un diseño aprobado sin cambios no ofrece "Pedir cambios" en el teléfono.
- `PC.counts()` igual antes y después de colocar/mover (solo cambia al enviar).
- iPad 1024×768 (toques simulados): coloca y mueve, sin zoom, foco en el campo; con zoom +/− el toque coloca (`maxPx 0` a 1160 px). Pin colocado a 1024, movido a 820×1180 (layout de teléfono) y de vuelta a 1024: mismo píxel (182,391).
- Escritorio 1440 con clic real: pin, foco, Esc y zoom +/− como antes; no se crea el campo oculto (sin táctil). Reels: pin rápido `maxPx 0`, `PC.time` ok.
- Consola: sin errores de la app (solo dos de `setPointerCapture` causados por el primer `PC.tap` con un `pointerId` inventado; corregido en el banco).

## No comprobado
- El navegador integrado no emula toques a ≥ 768 px: el iPad se probó con `PointerEvent` `pointerType: 'touch'` (pointerId 1) y el `RR.isTouch` de la carga.
- Teclado real, zoom de página, lupa y menú de selección; Samsung Internet; descartado (no se llega a "Pedir cambios" en el teléfono, la regla `editable` lo cubre).

## Pruebas para teléfonos reales
1. iPhone Safari: "Marcar punto" → tocar el diseño: el teclado se abre solo y el cursor queda en el cuadro de texto.
2. iPhone: el toque no hace zoom de página ni abre la lupa o el menú de "Copiar/Guardar imagen".
3. La punta del pin queda justo bajo el dedo (probar cerca de una esquina).
4. Con el teclado abierto, el pin sigue en el mismo punto del diseño.
5. iPad horizontal: tocar el diseño coloca el pin y abre el teclado; arrastrar con zoom no coloca pin.
6. iPad: colocar en horizontal, girar a vertical (abrir "Pedir cambios"): mismo lugar y "Punto N"; y al revés.
7. Samsung Internet: el botón, el modo y el teclado funcionan; no aparece el "Video assistant" ni nada encima.
8. Botón Atrás de Android en el modo marcar: cancela el modo, no cierra la pantalla.

## Preguntas para el Paso 3b
- ¿Mismo botón "Marcar punto" en Reels del teléfono (pausa + `contain` mientras marca) o un toque sobre el video pausado?
- En el modo marcar del reel, ¿se permite mover la barra de tiempo para elegir el cuadro antes de tocar?
- ¿El snapshot se toma al colocar (como escritorio) aunque el video esté en `contain` temporalmente?

Commit propuesto: `v. 3.142: pines en Diseño desde el teléfono ("Marcar punto") y el iPad`
