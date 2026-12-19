# Reporte Paso 3d-3 (v3.156) — pines en Diseño, escritorio

## Qué se hizo
- **Señalar en el diseño** (1): botón bajo la caja general (solo si el diseño acepta cambios), borde blanco, cruz, aviso fijo con ✕, Esc sale; un clic en la imagen pone el punto y apaga el modo; las franjas vacías no hacen nada. Sin el modo, un clic suelto solo quita la selección (no pone punto ni hace zoom). Si no acepta cambios, el clic hace zoom como antes. El aviso viejo `rr-pin-hint` se fue. `pick` y los textos (`RR.DESIGN_WORDS`) quedan listos para el Paso 4.
- **Caja junto al punto** (2): `PointBox` se movió de `main.js` a `js/pins.js` como `RR.PointBox` (la usan Reels y Diseño). Diseño no tiene librería, así que solo texto. Cierre, aviso al salir (también al aprobar) y giro del iPad como Reels. La caja sigue al punto con zoom / arrastre y se esconde si el punto sale de lo visible.
- **Selección y hover** (4): igual que Reels; sin atenuar vecinos; hover cruzado pin ↔ etiqueta; `aria-pressed`. En escritorio la tarjeta ya no es clicable entera (solo la etiqueta).
- **Mover pines** (3): arrastrar (4 px) / flechas (1 %, Shift 5 %) vía `RR.PinLayer` `api`; se guarda una vez al soltar con `D_UPDATE_COMMENT` (ahora acepta `pin: { x, y }`).
- **Hover de marcas en Reels** (5): resalta lo que seleccionaría el siguiente clic (etiqueta y, si está a la vista, el pin); el hover se actualiza tras cada clic.

## Archivos
`js/pins.js` (RR.PointBox, RR.AimButton, borradores de Diseño, RR.askLeave) · `js/screens/design.js` · `js/screens/main.js` · `js/screens/changes.js` (usa AimButton) · `js/store.js` · `js/data.js` (v3.156, textos) · `css/theme.css` · `DECISIONS.md` §8 · `AGENTS.md` · `drafts/pines-check.js` (`PC.dstage()`) · `drafts/pines-pruebas-paso-3d3.md`.

## Decisiones/desviaciones
- El borrador de Diseño pasó de ser el pin suelto a `{ tok, pin, text }` en `RR.designPinDrafts` (movido de design.js a pins.js). El teléfono lee el mismo `pin`.
- Diseño no tenía aviso al salir: ahora lo tiene para la caja del punto (otro diseño, pestaña, búsqueda, sección) y al aprobar. El texto de la caja general sigue sin avisar (nunca lo hizo).
- Giro del iPad: `DesignScreen` se reconstruye entero, así que lo resuelve con una nota (`RR.designTurn`) en vez de `app.js`. El texto general viaja por `RR.designDrafts` en los dos sentidos. Agregué `data-rr-composer` a la caja del teléfono para que el cursor la encuentre.
- La caja se esconde cuando el punto queda fuera de la vista con zoom (no pedido; si prefieres que se quede pegada al borde, es un cambio pequeño).
- Esc: primero cierra caja / modo, luego quita la selección (igual que Reels).

## Verificación
Navegador 1024×768, Diseño: modo y banner, punto, caja con texto, zoom 2,5× (la caja sigue), enviar, pin arrastrado (guardado una vez; `PC.check()` OK), contadores de rojos iguales al marcar / mover, selección y deselección (pin, clic suelto), hoja "¿Salir sin enviar?" y "Salir sin enviar". Giro (768 px y vuelta, dos veces OK): punto y texto conservados, lleva al mismo diseño, cursor sigue. Teléfono: "Marcar punto" coloca el chip. Reels: caja, `PC.check()` normal y `#canvas` OK, hover de marca enciende pin y etiqueta. Consola sin errores. `PC.restore()` dejó el localStorage idéntico.

## No comprobado
Ratón real para hover cruzado pin ↔ etiqueta en Diseño, teclado real (flechas en un pin, Tab), iPad físico (toque, teclado, giro), Samsung, aviso al aprobar con texto en la caja, y búsqueda → otro diseño. Una vez, en el primer giro, no abrió el teléfono en "Pedir cambios" (no pude reproducirlo en cuatro intentos más; aparece como prueba 28/29). Drag con zoom no medido a ojo (la lógica es la de Reels). Ctrl+Enter se probó solo con foco en el botón de zoom, no en la caja.

## Preguntas
- ¿Diseño necesita un interruptor "Mostrar puntos" para ver el diseño limpio?
- ¿La caja debe esconderse cuando el punto sale de lo visible con zoom, o quedarse pegada al borde?

Commit propuesto: `v. 3.156: pines en Diseño (escritorio): "Señalar en el diseño", caja junto al punto, mover pines, selección y hover sin atenuar, aviso al salir y giro del iPad; hover de marcas en Reels`
