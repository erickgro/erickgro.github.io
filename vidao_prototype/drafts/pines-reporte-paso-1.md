# Pines · Paso 1 · Reporte (v3.138)

## Qué se hizo
- **Base compartida (`js/pins.js`, cargado después de `js/ui.js`)**
  - `RR.mediaMap(el)`: rectángulo en pantalla del contenido real de un `<img>` / `<video>` / `<canvas>`. Descuenta borde y padding, las franjas de `object-fit: contain`, el recorte de `cover` (también `fill`, `none`, `scale-down`), `object-position` y la transformación (escala = `getBoundingClientRect` ÷ `offsetWidth`, porque el rect ya viene transformado). Solo traslación y escala (nada en la app rota los medios).
  - `toMedia(clientX, clientY)` → `{x, y}` redondeado a 4 decimales, o `null` fuera del contenido visible; `fromMedia({x, y})` → px de pantalla. También hay atajos: `RR.toMedia(el, …)` y `RR.fromMedia(el, …)`.
  - `RR.PinLayer`: capa reutilizable. Coloca los pines sin re-render de React y se recoloca con ResizeObserver (contenedor, capa y medio), el resize de la ventana, `load` (en fase de captura), un MutationObserver de style/class/src (zoom y arrastre de SwipeImage) con mediciones por fotograma durante 260 ms, y los eventos de transición y animación (deslizar al otro diseño). Al final siempre mide una vez más con un temporizador, porque rAF se pausa en pestañas en segundo plano. Oculta un pin si su punta queda fuera de la parte visible.
  - Pin visual (`.rr-pin` en `css/theme.css`): ancla de 0×0 **en la punta**; la gota de 28 px va 19,8 px (14·√2) arriba. Estados: enviado, nuevo (verde con halo), atenuado y resaltado. Tamaño fijo en pantalla con cualquier zoom.
  - `RR.PinChip` ("Punto N"), `RR.PinBadge` (número en la tarjeta), `RR.usePinFocus` (hover, clic y saltar a la tarjeta), `RR.makePin` (forma schema 1) y `RR.exportPins()`.
- **Datos (`js/store.js`)**: `D_ADD_COMMENT` acepta `pin`. El reducer le pone `n` con `RR.nextPinN` (mayor número que se haya dado + 1) y guarda `pinSeq` en el diseño, así un número borrado no se reutiliza. Sin pin, todo sigue igual. `RR.lastState` existe para la exportación.
- **Escritorio (Diseño › Por aprobar)**: si el panel acepta cambios, un clic sin arrastre coloca el pin (`SwipeImage` recibe `onPick`). Otro clic lo mueve con el mismo número. Escape o la ✕ del chip lo quitan. Cursor de mira sobre el diseño, flecha normal en las franjas (donde el clic no hace nada). Zoom solo con +/−; con zoom, arrastrar mueve la imagen y un clic pone el pin. El pin sin enviar vive en `DesignReview`, un mapa por diseño (`RR.designPinDrafts`). El cuadro recibe el foco y muestra el chip. Las tarjetas llevan su número, y hover o clic resaltan su pin. Un clic en un pin enviado lo resalta y lleva hasta su tarjeta (con scroll y flash). Hay una pista en el escenario ("Haz clic en el diseño para marcar un punto") que no captura clics y se oculta con zoom o con un pin nuevo.
- **Teléfono**: los pines enviados se ven, de solo lectura, sobre la imagen de `DesignChanges`; las tarjetas llevan su número. Tocar la imagen sigue cerrando solo el teclado.
- **Docs**: DECISIONS.md §8 "Pines", nota en AGENTS.md, fila de `js/pins.js` en README.md. `RR.VERSION` pasa de v3.137 a v3.138. Textos nuevos en `RR.DESIGN_WORDS`: `pinHint`, `pinLabel`, `pinRemove` y `pinPlaceholder`.

## Archivos tocados
`js/pins.js` (nuevo), `index.html`, `js/store.js`, `js/data.js`, `js/screens/design.js`, `css/theme.css`, `DECISIONS.md`, `AGENTS.md`, `README.md`.
Capturas: `drafts/pines-paso-1-escritorio-nuevo.jpg`, `…-escritorio-resaltado.jpg`, `…-escritorio-zoom.jpg`, `…-telefono.jpg`.

## Decisiones y desviaciones del brief
- **No se reutiliza `RR.TagBadge`**: depende de `RR.category()` y `RR.CATEGORIES`, que son las bibliotecas de los reels. `RR.PinChip` copia su aspecto "staged" (`.rr-tag-staged` / `.rr-tag-accent`).
- **`n` se calcula con `pinSeq`**, no solo con el "mayor n del diseño". Si no, borrar el cambio con el número más alto dejaría reutilizar ese número.
- **La capa vive en el escenario**, fuera del recuadro recortado, para que la gota de un punto en el borde superior se vea completa. El *recorte* lo decide la punta: si la punta cae fuera de lo visible, el pin se oculta.
- **Pines visibles solo cuando el panel acepta cambios**. En un diseño descartado no se muestran, porque el panel no muestra las tarjetas.
- **Atenuación**: con un pin nuevo, los enviados se atenúan (como en el cuadro 2 del borrador). Con una tarjeta resaltada, también se atenúan los cambios generales.
- Un clic de ratón puede durar lo que sea (antes, el toque para zoom exigía menos de 400 ms). El clic derecho o central ya no hace zoom ni pone pin.
- `RR.exportPins()` devuelve un **string** JSON. Copiarlo al portapapeles desde la consola casi siempre falla porque el navegador exige un gesto del usuario; se avisa en la consola.
- En el JSON exportado, `createdAt` del cambio va en ISO y `pin.createdAt` (cuándo se marcó el punto) en milisegundos, como se guarda.

## Verificación (navegador integrado, servidor `python3 -m http.server 8765`)
Medición por pin: punta en pantalla (centro inferior del rect de la gota) contra `fromMedia(pin)`, y contra un cálculo independiente de `contain` a partir del rect del `<img>`. Además, la punta convertida de vuelta con `toMedia` cae en el **mismo píxel del original** (`floor(x·w), floor(y·h)`). Probado con 3 archivos: 1199×1200, 1200×1786 (franjas laterales) y 735×524 (franjas arriba y abajo).

| Caso | Ancho img | Dif. máx. | Mismo píxel |
|---|---|---|---|
| 1440 px (panel por defecto 364) | 644 / 443 px | 0,002 px | sí |
| 1100 px | 304 px | 0,002 px | sí |
| 950 px (barra lateral en íconos, 64 px) | 194 px | 0,002 px | sí |
| Panel al máximo (560, arrastrando el tirador) | 464 / 443 px | 0,002 px | sí |
| Panel al mínimo (320) | 658 / 443 px | 0,002 px | sí |
| Zoom 2.5× + arrastre (ratón real) | 1610 px | 0,002 px (pines visibles; los que quedan fuera se ocultan) | sí |
| Durante la animación de zoom (220 ms), cada fotograma | — | 0,002 px | — |
| Durante el arrastre (37 fotogramas) | — | 0,002 px | — |
| Pin colocado con zoom: clic contra punta | — | 0,08 px (redondeo a 4 decimales con 2.5×) | — |
| Teléfono 375 px y 850 px (`DesignChanges`) | 263 / 366 px | 0,002 px | sí |

- Recargar la página: los pines siguen ahí. Progreso guardado sin pines (incluso un comentario viejo sin `pin` ni `pinSeq`): carga sin errores, y el primer pin nuevo es el 1.
- Número estable: con 1–4 enviados, borré el 4 y el siguiente fue "Punto 5".
- Contadores: con un pin **sin enviar**, los puntos rojos y los contadores no cambian (designs 1, reels 4, 3 puntos). Enviar un cambio **con** pin se cuenta igual que uno sin pin: quitar todos los pines del estado da los mismos estados y conteos. Ojo: enviar un cambio (con o sin pin) sí quita el punto rojo de ese diseño, porque enviar cambios es decidir (regla de siempre).
- Descartado y aprobado sin cambios: el clic hace zoom y no hay pin ni pista. Deslizar con el ratón al diseño siguiente funciona y no crea pin. Escape y la ✕ quitan el pin. Otro clic lo mueve con el mismo número. El borrador (pin + texto) se conserva al ir a otro diseño y volver.
- Reels: el video se reproduce. En la consola solo apareció un error, que provoqué yo con un `PointerEvent` sintético de prueba (`setPointerCapture` rechaza un puntero falso). Con clics reales, después de recargar, no hay ningún error.
- Al terminar se restauró el progreso del navegador que había antes de las pruebas. Único efecto que quedó: "Lona evento navideño" fue aprobado y luego deshecho, así que pasó de "new" a "pending" (`seen`); sigue en Por aprobar con su punto rojo y los conteos no cambian.

## Lo que no se pudo comprobar
- Teléfonos y navegadores reales (Safari de iPhone, Samsung Internet) y pantallas con otro `devicePixelRatio`: solo se probó en el navegador integrado con tamaños emulados.
- El JSON exportado no lo ha consumido todavía ningún administrador.

## Riesgos y preguntas para el Paso 2 (Reels)
- **Lienzo de Samsung**: hay que pasar a `RR.mediaMap(canvas, {w: video.videoWidth, h: video.videoHeight})` el tamaño del **video**, no el del bitmap del lienzo, para que el pin se refiera al archivo. Revisar también que el `object-fit` del lienzo sea igual al del `<video>`.
- **`t` y `frame`**: `currentTime` no siempre cae en un fotograma exacto. Habrá que definir la fps de cada reel (no está en los datos) para calcular `frame`, y decidir si el pin se coloca con el video pausado. Para `snapshot` hay que elegir formato y tamaño (¿dataURL JPEG del fotograma a tamaño natural?).
- `media.src` hoy es la ruta (ya con hash). En los reels, `RR.VIDEOS[n].src` debe cumplir la misma condición para que sirva como versión.
- Los reels se paginan por día y semana, y `media.id` sería la clave `weekId-day`. Hay que confirmar si el administrador identifica el reel por esa clave o por el archivo.
- El clamp de arrastre de `SwipeImage` usa el tamaño de la caja y no el de la imagen, así que con zoom no siempre se puede llegar al borde mismo del diseño (por ejemplo, un pin en y≈0). Ya pasaba antes, pero ahora importa más.
- La pista del escenario se superpone a la parte baja del diseño en escenarios bajos. No captura clics, pero tapa la vista. ¿Moverla al panel?
