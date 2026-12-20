# Reporte · Paso 4d-2 (v4.9)

## Qué se hizo
- **Primer cuadro**: el `<video>` en pausa mostraba el `poster`; al poner un pin el primer seek cambiaba la imagen. Ahora `Player` hace seek a 0.001 (o `holdAt`) al cargar metadatos, como el teléfono. Medido: `currentTime` = 0.001.
- **Fila de puntitos**: franja propia de 28 px sobre la barra; el área de clic ya no entra en la barra (franja termina exactamente donde empieza la barra).
- **Etiqueta sobre puntito** (solo ratón): `RR.PointBox` modo `'tip'` con `anchor: 'mark'`. Individual (pin o comentario sin pin) y agrupado ("0:00 · 2 cambios" + líneas + "y N más"). Una sola etiqueta a la vez.
- **Tarjeta entera resaltada** (`.rr-cm.is-hl`, fondo surface-2 + anillo interior 1 px) con pin o puntito; un grupo resalta todas sus tarjetas (`hoverKeys`).
- **"Con cambios · N"** donde estaba "Aprobar reel" (el encabezado del reel), solo informativo; vuelve "Aprobar reel" al borrar todos.

## Archivos
`js/screens/main.js`, `js/pins.js`, `js/screens/changes.js`, `js/data.js` (v4.6 + texto), `css/theme.css`, `DECISIONS.md` §8, `AGENTS.md`, `drafts/pines-pruebas-paso-4d-2.md`.

## Decisiones/desviaciones
- "Aprobar reel" está en el encabezado del reel (no bajo el video); el estado ocupa ese mismo lugar.
- La papelera sigue sin mostrarse con cambios enviados (como hoy).
- Componentes compartidos tocados: `PointBox` (anchor/lines) y `usePinFocus` (`hoverKeys`); Diseño y teléfono sin cambio visible. El arreglo del primer cuadro vive en `Player`.

## Verificación
- `node --check` en los 4 JS. Consola sin errores. v4.6 visible.
- Escritorio 1440 px: franja 28 px; etiqueta grupal con texto correcto, dentro del reproductor, 2 tarjetas resaltadas; etiqueta individual "Punto 3 · 0:10" + texto, 1 tarjeta resaltada; al salir, 0 etiquetas y 0 tarjetas resaltadas.
- Pines: hover/salir no cambia `PC.mounts()`. Estado restaurado con `PC.restore()`.

## No comprobado
- `#canvas` (Samsung), pantalla completa, iPad real, `prefers-reduced-motion`, semana enviada, comentario sin pin, "y N más", borrar el último cambio (vuelve "Aprobar reel").
- Que el cuadro 0 sea idéntico al que se ve (solo medí `currentTime`).
- `PC.counts()`: al enviar el cambio cambió (reels 4→3, `dotsVisibles` 5→6); es el comportamiento previo de enviar un cambio, no lo toqué, pero no lo comparé contra v4.5.

## Preguntas
- ¿Quieres la papelera junto a "Con cambios · N"? Hoy no aparece.

Commit propuesto: `v. 4.9: primer cuadro real, puntitos en fila propia con etiqueta, tarjeta entera resaltada y "Con cambios · N"`
- v4.7: arrow on edges, clock icon for no-pin comments, mixed groups drawn as pins, label "Con cambios · N" (no icon, no "solicitados").
- v4.8: flechas en orillas para todo `PointBox` (medido: flecha = pin a izquierda y derecha); reloj en `TimeBadge` (escritorio y teléfono); etiqueta de grupo sin icono en el título y líneas con icono + número + texto; sin "Punto" en badge, chip, títulos de caja y aviso de salida (aria conserva "Punto N"; el título de la caja de Diseño ahora es solo el número); "Con cambios · N" arriba con el título.
- No re-medido tras el último ajuste de margen: alineación vertical de "Con cambios · N" y teléfono real.
- v4.9: "Con cambios · N"; iconos 11 px (.8) y tiempos en mono (títulos de caja y etiqueta); líneas "icono N · texto"; medido: tiempo en Geist Mono y "Con cambios" alineado con el título (32 px ambos).
