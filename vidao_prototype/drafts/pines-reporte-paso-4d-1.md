# Reporte Paso 4d-1 (v4.5)

## Qué se hizo
- **Etiqueta** al pasar el ratón sobre un pin enviado: crece desde el pin (90 ms), "Punto N · tiempo" y el texto en 2 líneas con "…"; una a la vez, dentro del video; resalta la tarjeta (como hoy). Se quitó el anillo blanco del hover.
- **Globo** al hacer clic en un pin enviado: texto, etiquetas, Editar / Eliminar (solo si la semana no se envió). Editar en el mismo globo con Guardar; Eliminar con el diálogo del panel.
- **Pulso** (una onda de 600 ms) al hacer clic en el número / tiempo de una tarjeta.
- Se queda igual: arrastre, flechas, Diseño y teléfono, puntos rojos y contadores (solo cambian como con el panel).

## Archivos
`js/pins.js` (`RR.PointBox` modos `tip` / `sent`, `jumpTo(n, pulse)`, observador ignora todo `.rr-ctx`), `js/screens/main.js` (`globeN`, `sentBoxFor`, `Player`: etiqueta, globo, pulso), `js/screens/changes.js` (`RR.panelApi.edit` / `.remove`, `jumpTo(pn, true)`), `css/theme.css`, `DECISIONS.md` §8, `AGENTS.md`, pruebas `drafts/pines-pruebas-paso-4d-1.md`.

## Decisiones/desviaciones
- Eliminar **no tiene "Deshacer"** en el panel (solo diálogo de confirmación): el globo usa ese diálogo.
- Editar en el globo conserva el tiempo del cambio (no muestra la casilla "En 0:08"). Un cambio de guion abre el editor de guion del panel.
- Pin nuevo con texto + clic en pin enviado: el nuevo se queda y el enviado solo se selecciona (sin globo). Si la caja nueva está vacía, se cierra y abre el globo.
- Soltar un arrastre y el pulso no abren el globo. Un clic en un pin cierra cualquier globo antes de abrir el suyo.
- `RR.VERSION` ya estaba en v4.5 en el árbol (no hay v4.4 aparte); se dejó v4.5.
- La "tarjeta resaltada" es el ring de su número (`PinBadge`), igual que hoy; no hay otro resalte de la tarjeta.

## Verificación (navegador, 1024 px, 1 reel)
- Hover: 1 etiqueta, dentro del video (x 8–256 de 308), visible, 2 líneas con "…"; número de la tarjeta con `is-hover`; pin sin anillo.
- Clic: un solo `dialog`, etiqueta fuera; pin `is-on`. Editar → Guardar cambió la misma tarjeta del panel. Esc → globo cerrado y pin aún seleccionado; segunda Esc suelta.
- Clic en el número de la tarjeta: pin `is-on is-pulse` y animación `rr-pin-pulse`, sin globo.
- Eliminar: diálogo "¿Eliminar este cambio?"; confirmado, pin y tarjeta fuera y el reel vuelve a 4 por aprobar (igual que el panel).
- `PC.mounts()`: 0 altas / 0 bajas con hover, clic, edición y pulso. Consola sin errores. `PC.restore()` hecho.

## No comprobado
Semana enviada, pin junto a bordes, varios pines juntos, cambio con guion, iPad real, `prefers-reduced-motion`, pantalla completa, `#demo`, Safari/Firefox, capturas de la animación (la de 90 ms no se midió cuadro a cuadro).

## Preguntas
- ¿La tarjeta debería resaltarse entera (no solo su número) al pasar sobre el pin?

Commit propuesto: `v. 4.5: pin enviado en reels de escritorio: etiqueta al pasar el ratón, globo con editar / eliminar y pulso desde la tarjeta`
