# Reporte · Paso 4e (Diseño en escritorio) · v4.25

## Qué se hizo
- En Diseño (escritorio) un clic sobre la imagen pone o mueve el punto. Se quitó "Señalar en el diseño" (botón, marco, aviso, Esc).
- Un clic en las bandas vacías suelta la selección y cierra globo y caja vacía. Al arrastrar, cursor de mano cerrada.
- Pin enviado: etiqueta, globo con Editar / Eliminar y pulso, con las mismas reglas que Reels.
- Tarjeta entera resaltada, "Con cambios · N", icono tachado y tecla P.
- `#demo`: el recuadro al pasar el ratón en Diseño no salía (se le enviaba `aiming` y la capa lee `hover`). Corregido.

## Ajustes de v4.25
- Miniatura de la barra de tiempo: borde blanco interior de 2 px y negro exterior de 1 px.
- `#demo`: recuadros con borde blanco de 2 px y sombra en los cuatro lados; el nombre es un tooltip que sigue al cursor.
- `#demo`: con un elemento elegido no se resalta ningún otro. Un clic en otro sitio sigue moviendo el punto.
- `#demo`: la caja (y el globo de un pin enviado) va arriba o abajo del elemento, donde haya más espacio; si no cabe, encima de él, en la orilla superior o inferior. Si queda lejos del punto, no lleva flecha.
- Archivos: `js/demo-detections.js`, `css/theme.css`, `js/pins.js` (un gancho en `RR.PointBox`), `js/data.js`, `DECISIONS.md`.
- Probado a 1024×768: arriba, abajo, encima, globo y tooltip, sin errores en consola. Sin comprobar: zoom en Diseño, pantalla completa, `#canvas`.

## Archivos
- `js/screens/design.js`: lo anterior; `DesignChanges` registra `RR.panelApi['design:' + id].remove`.
- `js/pins.js`: nuevos `RR.usePinTip`, `RR.pinTipPoint`, `RR.usePinPulse`; se borró `RR.AimButton`.
- `js/screens/main.js`: usa esos hooks (sin cambio de comportamiento buscado).
- `css/theme.css`: cursor con `.is-pinning`, `.rr-grabbing`; se borraron estilos del modo.
- `js/data.js` (v4.24, textos `aim*` borrados), comentarios en `js/demo-detections.js` y `js/screens/changes.js`.
- `DECISIONS.md` §8, `AGENTS.md`, `drafts/pines-check.js` (`PC.dstage`).

## Decisiones/desviaciones
- La P tiene su propia escucha en Diseño; `usePlayerKeys` no se tocó.
- Si el pin seleccionado cambia, el globo se olvida (no reaparece solo al volver a ese pin). Solo en Diseño.
- El globo no muestra las respuestas (igual que en Reels); Eliminar borra el cambio con sus respuestas, como en el panel.
- Ocultar los puntos cierra etiqueta y globo, pero el pin sigue seleccionado.

## Verificación (navegador, 1280×800)
- `node --check` en los archivos JS tocados; consola sin errores.
- `PC.check()` 0 px, con y sin zoom.
- `PC.mounts()`: mover, abrir, editar y Esc no montan ni desmontan pines (enviar sí cambia "nuevo" por "enviado", como antes).
- Con zoom, etiqueta y caja a la vez: caja y pines en reposo. La etiqueta se recoloca en cada cuadro mientras está visible (así funciona ya en Reels).
- Probado: clic y mover, enviar, etiqueta, tarjeta resaltada, globo, editar, Esc por pasos, eliminar, pulso, botón y P, bandas vacías, caja en la orilla con zoom, aviso de salir, recuadro de `#demo`, y en Reels etiqueta, globo y pulso.
- Los contadores no cambian al colocar o mover; bajan al enviar (es una decisión). El almacenamiento se restauró.

## No comprobado
- iPad real o táctil: toque, teclado, dos dedos y giro.
- El cursor durante el arrastre (mano cerrada) y el aspecto del cursor de gota.
- Globo sobre un punto fuera de la vista con zoom; respuestas tras editar; diseño que no acepta cambios.

## Preguntas
- Ninguna.

## Commit propuesto
`v. 4.24: Diseño en escritorio como Reels: clic para comentar, etiqueta y globo en los pines, «Con cambios» y tecla P`
