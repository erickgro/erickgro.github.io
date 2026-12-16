Eres el implementador del **Paso 3b** del milestone "Pines" del prototipo "Revisión de reels" (carpeta actual; sin build: React 18 + htm por CDN). **No hagas commits.** Responde en español.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra: los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo (los tres workarounds: canvas de Samsung, `RR.lockVideo` y `RR.primeKeyboard` / `RR.takeKeyboard`; las secciones "Pins" y "Comments") y `DECISIONS.md` §1 y §8 (incluido "Phones and iPad, step 3a").
3. **Cómo lo resolvió Diseño en el 3a** (cópialo en lo posible): en `js/screens/design.js`, `DesignChanges` (`marking`, `startMark`, `markAt`, `markTick`, `ownPin`/`setOwnPin`, `RR.useBack(marking, …)`) y las reglas `.rr-dmodal.is-marking` de `css/theme.css`.
4. Reels:
   - `RR.ChangesScreen` en `js/screens/changes.js` es la vista "Pedir cambios / Ver cambios" del teléfono cuando no es `panel`. Ahí están `togglePlay`, `holdKeyboard`, `markKeep`, `vBoxRef`, el video con `object-cover`, el ícono de reproducir superpuesto y la capa de pines de solo lectura.
   - En `js/screens/main.js`: `Player` (`pick`, `mapNow`, `shownMedia`, `videoSize`, el snapshot con `seeked`) y `RR.MainScreen` (`reelPins`, `setReelPin`, `placeReelPin`, `snapReelPin`, `RR.reelPinDrafts`).
   - En `js/pins.js`: `RR.makePin`, `RR.videoSnapshot`, `RR.pinNear` y `RR.PinLayer` (`getNatural`).

## Objetivo
El cliente puede **crear** un pin en un **fotograma de un reel** desde el teléfono (< 900 px) y desde el iPad (≥ 900 px con dedo). Las reglas de datos son las mismas que en escritorio:
- `x`, `y` de 0 a 1 respecto al video (`videoWidth` / `videoHeight`);
- el punto guardado es la punta de la gota;
- el número es estable;
- el pin guarda `t` (exacto), `frame`, `snapshot` y `media`;
- hay como máximo un pin sin enviar por reel;
- marcar un punto nunca es decidir.

Además, este paso agranda el medio en el layout de escritorio de pantallas medianas (iPad).

## Decisiones confirmadas por el usuario (no las reabras)
1. **Botón "Marcar punto"** (no un toque largo).
   - Solo aparece en "Pedir cambios / Ver cambios" del reel en el teléfono (`ChangesScreen` sin `panel`). Nunca en la vista principal (Semana).
   - Solo aparece si el reel acepta cambios (la misma regla que `pinAccepts` en escritorio).
   - Al activarlo se pausa el video.
   - Un toque en el video coloca el pin en el fotograma que se ve (o lo mueve, con el mismo número) y el modo termina.
   - Un toque en las franjas vacías no hace nada y el modo sigue.
   - El modo se cancela con "Cancelar", con el ✕ o con Atrás (`RR.useBack`).
   - Fuera del modo, tocar el video sigue reproduciendo o pausando, como hoy.
2. **Vista predecible al marcar**:
   - Se cierra el teclado, y se ocultan los comentarios, la librería abierta (personajes, voz, música…) y el cuadro de texto.
   - El video ocupa todo el alto disponible con **`contain`** (no `cover`), para que se vea el fotograma completo, sin zoom.
   - **Siguen visibles la barra de tiempo y el botón de reproducir/pausar**, para elegir el fotograma antes de tocar. Si se reproduce, el toque que coloca el pin pausa primero.
   - Al terminar o cancelar vuelve el layout normal, y el pin no se mueve.
   - En el modo canvas de Samsung, el `<canvas>` también debe pasar a `contain`.
3. **Teclado del iPhone**:
   - El toque que coloca el pin llama a `RR.primeKeyboard()` de forma síncrona, antes de cualquier `setState`, `seek` o temporizador.
   - Cuando vuelve el layout normal, `RR.takeKeyboard(inputRef.current)` lleva el foco al cuadro de texto.
   - Revisa que `holdKeyboard` / `markKeep` no se interpongan.
   - En el iPad, igual (en `pick` de `Player`).
4. **Snapshot al colocar**, igual que en escritorio: se busca exactamente `t` (redondeado), se espera a `seeked` y se toma `RR.videoSnapshot`. No depende de `contain` ni de `cover`. En canvas, se dibuja desde el `<video>` oculto.
5. **Reproducir en el teléfono**:
   - En "Pedir cambios" se quita el ícono superpuesto de reproducir.
   - A la fila de controles se le agrega un botón de reproducir/pausar.
   - La pantalla principal del teléfono conserva su ícono (es la señal para el primer toque, porque no hay autoplay).
6. **Volver a un reel con un pin sin enviar**: el video salta a su `t` y queda en pausa. Aplica al teléfono y al escritorio.
7. **Borrador compartido**:
   - El pin sin enviar vive en `RR.reelPinDrafts` (clave `weekId-day`, el mismo que usa escritorio). Así sobrevive a cerrar y abrir y a girar el iPad entre layouts.
   - Hoy `RR.MainScreen` solo lo maneja en escritorio (`reelPinMode = desk && …`): unifícalo sin romper escritorio.
   - En la fila de etiquetas aparece el chip "Punto N" con ✕. Enviar sigue exigiendo texto.
   - Un cambio con pin siempre lleva su momento ("En 0:04").
8. **Cuota de localStorage**:
   - Hoy `save()` en `js/store.js` se traga el error en silencio.
   - Si `setItem` falla al enviar un cambio con snapshot, vuelve a guardar sin los snapshots nuevos (o sin el de ese pin) y avisa con `console.warn`. Nunca se pierde el cambio.
   - Pruébalo forzando el error (por ejemplo, sustituyendo temporalmente `localStorage.setItem` en la consola).
9. **iPad (≥ 900 px con dedo)**:
   - El layout de escritorio funciona con toques: el toque coloca el pin y abre el teclado con el mismo truco. La barra espaciadora no aplica.
   - **Medio más grande en pantallas medianas.** A 1024×768, Diseño › Por aprobar muestra el diseño en una columna de solo ~176 px (lista + diseño + panel), y Reels a 950 px muestra el video de ~167 px.
   - Entre 900 px y ~1200 px de ancho (por ancho, no por táctil), oculta o estrecha la lista lateral (lista de diseños y lista de días). Por ejemplo: un ícono para abrirla encima, o una lista compacta de miniaturas.
   - Objetivo orientativo a 1024×768: el diseño ≥ 320 px de ancho, y el video del reel claramente más grande que hoy.
   - No rompas los separadores para redimensionar (`rr.panelW` y el de la lista), ni el escritorio ≥ 1200 px.
   - Mide antes y después.

## Fuera de alcance
- Elementos detectados y recuadros (pasos 4 y 5).
- Cambiar el workaround del canvas de Samsung en sí (`RR.ReelCanvas`): solo su `object-fit` en el modo marcar.
- Cambiar el comportamiento de Diseño del 3a, salvo el layout de pantallas medianas.

## Arreglo pequeño pendiente
El título de `DECISIONS.md` §8 tiene un paréntesis sin cerrar ("(step 2, Reels on desktop, v3.142 …"). Corrígelo al añadir el apartado del 3b.

## Reglas del proyecto
- `RR.VERSION` en `js/data.js` pasa de `v3.142` a **`v3.143`**. No hay change log: no lo crees.
- Los comentarios siguen la sección "Comments" de `AGENTS.md`: estado actual y porqué, sin etiquetas de versión ni historia.
- Los estilos nuevos van en `css/theme.css`. `css/tailwind.css` está precompilado.
- Reutiliza `js/ui.js` y `js/pins.js`.
- Actualiza `DECISIONS.md` §8 con un apartado "Phones and iPad, step 3b" (en inglés), y `AGENTS.md` si cambia algo que otro deba saber (por ejemplo, dónde vive ahora el borrador del reel).

## Banco de pruebas
- `drafts/pines-check.js` ya existe (`backup` / `restore` / `check` / `time` / `counts` / `line` / `mark` / `tips` / `tap`). Amplíalo y anota "paso 3b" junto a cada función nueva. Por ejemplo: un `mark()` para Reels (modo, `object-fit` del video o canvas, tamaño, qué partes se ven) y un `tap` que sirva también para `<video>` y `<canvas>`.
- Ojo: `PC.time()` busca el video dentro de `.rr-reel-box`. En el teléfono hay **dos videos** (pantalla de atrás y de encima): mide el de la capa de pines, que es lo que hace `PC.check()`.

## Verificación en el navegador integrado
Usa el servidor del usuario: http://127.0.0.1:5500/vidao_prototype/
- Muestra el panel del navegador antes de medir.
- `PC.backup()` al empezar y `PC.restore()` al final, que debe dar "restaurado idéntico".
- Toma como máximo 4 capturas, a escala ≤ 0.5. Toma una captura pequeña antes del primer clic con coordenadas, y prefiere clics por `ref`.

Casos:
- **Teléfono 390×844**:
  - "Ver cambios" de un reel por aprobar → "Marcar punto" (el video se pausa y pasa a `contain`) → mover la barra de tiempo → tocar.
  - `PC.check()` debe dar `maxPx ≤ 1` en la vista de marcar y en la normal (`cover`).
  - `|currentTime − t| < 1/fps`, `frame = round(t × fps)` y snapshot de 8–30 KB.
  - Prueba también: mover el pin (mismo número); franja vacía; Cancelar / ✕; enviar con texto; cerrar y reabrir; reel cuadrado (`assets` 556×556: con `contain` se puede marcar en la zona que `cover` recorta, y en la vista normal ese pin queda oculto, que es lo correcto).
- **Teléfono + `#canvas`**: el mismo flujo, medido sobre el canvas con el tamaño del video.
- **Dónde aparece el botón**: no en la vista principal (Semana), ni en un reel que no acepta cambios.
- **Volver a un reel con un pin sin enviar**: el video salta a `t` y queda en pausa, en el teléfono y en escritorio.
- **Contadores**: `PC.counts()` debe dar lo mismo antes y después de colocar o mover un pin sin enviar.
- **Cuota**: con `setItem` forzado a fallar, el cambio se guarda sin snapshot y aparece el aviso en consola.
- **iPad**: emula 1024×768 y 820×1180 con toques simulados (`pointerType: 'touch'`; el navegador integrado no emula toques a ≥ 768 px).
  - En Reels, el pin se coloca y el foco va al campo.
  - Al girar entre layouts, el pin conserva el mismo píxel (`PC.tips()`).
  - Reporta el ancho de diseño y de video antes y después del cambio de layout a 1024×768 y 950 px.
- **Sin regresiones**: escritorio a 1440 px con ratón en Reels (clic = pin + pausa, Espacio, salto desde la tarjeta) y en Diseño (pin, zoom +/−), y el teléfono de Diseño del 3a.
- **Consola** sin errores.

## Si te acercas al límite de uso
Antes de quedarte sin margen, guarda en `drafts/pines-paso-3b-notas.md` lo leído, lo hecho y lo que falta, para que otra sesión siga sin repetir lecturas. Haz primero lo de Reels en el teléfono (decisiones 1–8) y deja el layout de pantallas medianas (decisión 9) al final.

## Pruebas para el usuario en teléfonos reales
Al final del reporte, deja una lista de ≤ 8 puntos para iPhone Safari, iPad y Samsung Internet. Por ejemplo:
- el teclado se abre al colocar el pin;
- en Samsung no aparece el "Video assistant" ni nada encima del video en el modo marcar;
- el toque no reproduce ni pausa en el modo marcar;
- el pin queda bajo el dedo;
- girar el iPad conserva el pin.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3b.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Pruebas para teléfonos reales · Preguntas para el Paso 4. Al final, propón un mensaje de commit de una línea con el formato `v. 3.143: …`.

No hagas commits.
