# Reporte Paso 4c · v4.3

## Qué se hizo
- Un clic sobre el video de un reel que acepta cambios = "comentar aquí": pausa y pone el pin (con `t` y `frame`). Nunca reproduce. Cursor de pin (SVG, la punta es el punto activo); flecha en las franjas vacías.
- Se quitó el modo y botón "Señalar en el video" (aviso, borde blanco, botón de pantalla completa y sus textos y estilos). `RR.AimButton` queda para Diseño.
- Caja con pin abierto: vacía → el clic mueve el pin (mismo número); con texto o etiquetas → no crea ni mueve y la caja parpadea.
- Pantalla completa: ahora el elemento es la columna completa (`.rr-reel-col`: imagen, pines, caja y controles). El botón alterna "Salir de pantalla completa".
- Globo del pin nuevo sin "Eliminar" (solo X y "Enviar cambio"); vale también en Diseño.
- Enfocar "Escribe tu comentario" pausa el video (el tiempo de "En 0:00" queda fijo; la casilla no cambia).
- Pines sobre el video ocultos mientras se reproduce; ojo / ojo tachado (`eye` / `eye-slash`) en lugar del botón de pines.
- `#demo`: los recuadros salen al pasar el ratón sobre el video en pausa (prop `hover`).

## Archivos
`js/screens/main.js` (Player, PlayerControls, MainScreen), `js/screens/changes.js`, `js/screens/design.js` (sin `deleteLabel`), `js/pins.js` (PointBox), `js/data.js` (v4.3, palabras), `js/demo-detections.js`, `css/theme.css`, `DECISIONS.md` §8, `AGENTS.md`, `drafts/pines-pruebas-paso-4c.md`.

## Decisiones/desviaciones
- Pin seleccionado al dar Play: se oculta y sigue seleccionado. Ojo apagado = tachado a media opacidad (regla `.rr-pins-toggle` existente).
- La ventana de un pin se queda como hoy (±1 s, `RR.PIN_WINDOW`), no ±0,5 s.
- Se exentó la imagen de la regla "clic fuera cierra la caja vacía" para que mover conserve el número.
- Clic en las franjas vacías ya no suelta la selección (solo Esc, o clic sobre el pin seleccionado).
- Quedó sin usar el estilo `.is-playing` de pines (ahora ocultos al reproducir); no se tocó (lo usa el teléfono).
- `aria-pressed` y el cambio de etiqueta conviven como se pidió.

## Verificación
- `PC.backup()` / `PC.restore()` (restaurado idéntico). Clic simulado con el video reproduciendo: pausa, pin con `t` = tiempo pausado, `PC.check()` maxPx 0 (normal y `#canvas`); `PC.counts()` sin cambios.
- Caja vacía mueve el pin con su número; con texto no se mueve y parpadea (`is-flash`). Clic en controles y arrastre desde la barra: sin pines. La caja solo tiene X y "Enviar cambio".
- Pin enviado: visible en pausa en su segundo, oculto al reproducir; ojo alterna etiqueta, `aria-pressed` e ícono. Enfocar el cuadro general pausa y deja la casilla desactivada.
- Distribución de pantalla completa comprobada con una copia del CSS (`:fullscreen` simulado): imagen 364×647 y controles debajo. `node --check` sin errores; consola sin errores.

## No comprobado
- Pantalla completa real (el navegador integrado rechaza `requestFullscreen`): clic, caja y controles dentro (pruebas 11–13).
- iPad real (teclado al tocar), Samsung real, `#demo` visual, Diseño en navegador.

## Preguntas
- ¿Quieres una franja de seguridad dentro de la imagen junto a los controles? Hoy no hay.

Commit: `v. 4.3: clic sobre el video = pin (pausa y coloca), sin modo Señalar, pantalla completa con caja y controles, globo sin Eliminar, pausa al escribir y pines ocultos al reproducir con ojo`
