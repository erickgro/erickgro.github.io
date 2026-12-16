# Paso 3b · Pines en Reels desde el teléfono y el iPad (v3.143)

## Qué se hizo
- Teléfono: botón **"Marcar punto"** en la esquina superior derecha del reproductor de "Pedir cambios / Ver cambios" (solo si `RR.reelTakesPins`). Al activarlo, el video se pausa, se cierra el teclado y se ocultan los comentarios, la librería, las etiquetas y el cuadro de texto (siguen montados). El video pasa a `contain` a todo el alto (el canvas también). La barra de tiempo y reproducir/pausar siguen visibles. Un toque coloca o mueve el pin, con el mismo número; una franja vacía no hace nada; se sale con Cancelar, ✕ o Atrás.
- Teclado: `RR.primeKeyboard()` se llama síncrono en el toque y `RR.takeKeyboard` cuando vuelve el layout normal. En iPad, `pick` de `Player` también lo llama, y el hint dice "Toca el video…" (`RR.REEL_PIN_WORDS.hintTouch`).
- Se quitó el ícono de reproducir sobre el video en "Pedir cambios" del teléfono y se agregó un botón reproducir/pausar en la fila de controles.
- El borrador es compartido: `RR.reelPinDrafts` + `RR.setReelPinDraft` / `useReelPinDrafts` / `placeReelDraft` / `snapReelDraft` / `reelTakesPins` / `seekAndSnap` en `js/pins.js`. `RR.MainScreen` (escritorio) y `ChangesScreen` (teléfono) usan el mismo.
- Volver a un reel con un pin sin enviar → salta a `t` y queda en pausa: `Player` `holdAt` (sin autoplay) y `startAt` en `ChangesScreen`.
- Cuota: `save()` reintenta sin los snapshots no guardados aún, y luego sin ninguno, y avisa con `console.warn`.

## Archivos
`js/pins.js`, `js/screens/changes.js`, `js/screens/main.js`, `js/store.js`, `js/data.js` (v3.143 + `hintTouch`), `css/theme.css` (reglas `.rr-mark-btn`, `.rr-cs-*`, `.is-marking`), `DECISIONS.md` §8 (título corregido + "step 3b"), `AGENTS.md` (Pins: dónde vive el borrador), `drafts/pines-check.js`.

## Decisiones/desviaciones
- "Marcar punto" va sobre el reproductor (arriba a la derecha, como el ✕ a la izquierda), no en la fila del composer como en Diseño. A 390 px, "En 0:04" + "Marcar punto" + "Enviar cambio" no caben en esa fila.
- En el modo marcar, la caja del video deja de ser 9:16 y ocupa todo el ancho y el alto. Con un reel 9:16 aparecen franjas arriba y abajo; tocar en ellas no hace nada.
- Si la cuota falla, el snapshot sigue en memoria y se guarda en el siguiente `save()` que sí quepa. No se borra del estado.
- Sin cambios en `RR.ReelCanvas` (solo recibe `fit`) ni en Diseño.

## Verificación (navegador integrado, servidor del usuario, consola sin errores, `PC.restore()` = "restaurado idéntico")
- **Teléfono 390×844**, "Pedir cambios" de un reel por aprobar (3.mp4, 576×1024):
  - Con el video en marcha, "Marcar punto" lo pausa → `contain` 366×712. Se ve la barra y play; lo demás se oculta.
  - Barra a 4,2 s → toque en una franja (el modo sigue) → toque (0,3; 0,4): t 4,2, frame 126, snapshot 14 KB, foco en TEXTAREA, chip "Punto 1".
  - `PC.time` dt 0. `PC.check` maxPx 0 en `contain` y en `cover`. `PC.tips` es el mismo píxel en las dos vistas.
  - Mover (sigue n.º 1); Cancelar, ✕ y Atrás salen del modo.
  - Cerrar → la pantalla principal queda en 4,2 s en pausa. Reabrir → t 4,2, en pausa, con el chip.
  - Enviar → n.º 1, "En 0:04"; los reels por aprobar pasan de 4 a 3. Segundo pin enviado → n.º 2, snapshot guardado (14 KB).
- **Reel cuadrado** (4.mp4, 556×556): pin en x 0,098. Visible en `contain` y oculto en `cover` (`should=false`); maxPx 0.
- **`#canvas`**: `canvas/cover` → `canvas/contain` al marcar. Pin medido sobre el canvas con 720×1280; maxPx 0 en las dos vistas, dt 0, snapshot 11 KB.
- **Dónde aparece el botón**: no aparece en la pantalla principal (Semana) ni en "Ver cambios enviados" de una semana enviada (w47). Un reel aprobado sin cambios no tiene "Pedir cambios".
- **Contadores**: `PC.counts()` es idéntico antes y después de colocar o mover un pin sin enviar.
- **Cuota** (`PC.quota(2000)`): el cambio se guardó con su texto, `time` y n.º 1, y `snapshot: null`. Hubo un `console.warn`.
- **Escritorio 1440**:
  - Clic real = pin + pausa (t 6,966; snapshot 7 KB) y foco en el campo; maxPx 0.
  - Ir a otro día y volver → 6,966 en pausa.
  - Espacio reproduce. La tarjeta del pin 2 salta a 8,000 y pausa.
- **iPad 1024×768**, toque simulado con `RR.isTouch = true`: `primeKeyboard` se llamó 1 vez, foco en el campo, maxPx 0. Píxel 287,766 en 1024 → 820×1180 (layout de teléfono, normal y marcar) → 1024: siempre el mismo. Al girar, el reel abre en `t`, en pausa.
- **Diseño en el teléfono (3a)**: marcar 366 px → pin → 278 px, foco en el campo, maxPx 0.

## No comprobado
- Teclado real del iPhone/iPad y Video assistant de Samsung (solo emulación). `RR.isTouch` se forzó a mano a 1024 px.
- Tamaño del medio en el iPad: el video mide 208 px a 1024×768 y no se probó con el teclado abierto (Paso 3c).
- "Deshacer" (modo `undo`) con un pin en el teléfono: el código es el mismo que en escritorio, pero no se probó.
- Un snapshot del reel cuadrado en t=0 pesó 5 KB (menos de 8): es un fotograma oscuro de 240×240, no es un error.

## Pruebas para teléfonos reales
1. iPhone: al tocar el video en "Marcar punto", el pin queda bajo el dedo y el teclado se abre solo.
2. iPhone: en el modo marcar, tocar el video no reproduce ni pausa, y no aparece la lupa ni el menú de selección.
3. Samsung Internet: en el modo marcar no aparece el "Video assistant" ni nada encima del video; el canvas se ve completo (`contain`).
4. Samsung: el pin colocado coincide con el punto tocado; el número sigue igual al moverlo.
5. Teléfono: con la barra y el botón de reproducir, elegir un fotograma y marcar; el chip dice "En 0:0X" correcto.
6. Cerrar "Pedir cambios" y volver: el video está en el fotograma del pin, en pausa.
7. iPad: tocar el video coloca el pin y abre el teclado.
8. iPad: girar entre vertical y horizontal conserva el pin en el mismo punto.

## Preguntas para el Paso 4
- ¿Los elementos detectados de un reel se calculan por fotograma o por escena (cada N s)? Eso define el tamaño del JSON y qué se muestra al marcar.
- En el modo marcar del teléfono, ¿los recuadros de elementos se muestran siempre o solo al tocar cerca?

Commit propuesto: `v. 3.143: pines en Reels desde el teléfono ("Marcar punto") y el iPad`
