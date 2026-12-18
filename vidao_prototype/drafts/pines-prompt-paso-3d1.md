Eres el implementador del **Paso 3d-1** del milestone "Pines" del prototipo "Revisión de reels" (carpeta actual; sin build: React 18 + htm por CDN). **No hagas commits.** Responde en español. El usuario es diseñador, no desarrollador: tu mensaje final debe ser sencillo (qué cambió, qué probar).

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra (sobre todo la regla de **pruebas manuales**). Los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas: ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo y `DECISIONS.md` §1, §3 y §8 (sobre todo "Reels (v3.139, step 2: desktop)" y "step 3b").
3. El código de hoy:
   - En `js/screens/main.js`:
     - `Player`: `pick` (hoy el clic en el video crea el pin), `aims`, el aviso `.rr-pin-hint-reel`, `onFullscreen` (alrededor de `requestFullscreen`) y la barra de controles con "Pantalla completa".
     - `RR.MainScreen`: `reelPinMode`, `placeReelPin`, `snapReelPin`, `pinTick`, el Esc que quita el pin y `ChangesScreen` con `pin` / `onPin` / `pinFocus`.
   - En `js/screens/changes.js`, `RR.ChangesScreen` con `panel` (el panel de escritorio):
     - el composer: `text`, `staged`, `canSend`, `RR.PinChip` en la fila del composer;
     - la librería (`libCat`, `staged`);
     - `leaveGuard` ("¿Salir sin enviar tu cambio?") y el `beforeunload`;
     - el envío (`ADD_COMMENT` con `pin`).
   - En `js/pins.js`: `RR.reelPinDrafts`, `RR.setReelPinDraft`, `RR.placeReelDraft`, `RR.snapReelDraft`, `RR.seekAndSnap`, `RR.reelTakesPins`, `RR.PinLayer`, `RR.releaseEmptyField`.

## Objetivo
Rediseñar cómo se marca y se comenta un punto en un **reel**, en el **layout de escritorio** (≥ 900 px: ordenador e iPad). El teléfono (< 900 px) **no cambia** en este paso. Diseño tampoco, salvo Ctrl/⌘ + Enter (decisión 6). Después vendrán el 3d-2 (arrastrar pines, marcas en la línea de tiempo, "Mostrar puntos", accesibilidad completa) y el 3d-3 (lo mismo en Diseño).

## Decisiones confirmadas por el usuario (no las reabras)

### 1. Modo "Señalar en el video" con un botón
- El **clic en el video vuelve a ser reproducir / pausar**. Ya no crea un pin.
- Agrega un botón **"Señalar en el video"** en el panel "Pedir cambios", justo **debajo de la caja de comentarios global**. Solo aparece cuando el reel acepta cambios (`RR.reelTakesPins`).
- **Regla de bloqueo** (confirmada): los reels que ya no aceptan comentarios nuevos ni ediciones (semana enviada, "se rehará", aprobado sin cambios…) tampoco aceptan pines nuevos. Usa siempre la misma regla que los comentarios. No inventes otra.
- Al activarlo pasa esto:
  - el video se pausa;
  - aparece un **borde blanco** alrededor del video;
  - el cursor es una **cruz** sobre la imagen (flecha normal en las franjas vacías);
  - arriba del video aparece un **aviso fijo** "Haz clic sobre lo que quieres cambiar · Esc para salir";
  - el botón se ve **activo** y lleva una **✕** para salir.
- Con el modo activo, un clic en la imagen coloca el pin en ese fotograma (igual que hoy: `t` exacto, `frame`, `snapshot`, `media`) y **el modo se apaga solo**. Un clic en las franjas vacías no hace nada.
- Esc o la ✕ salen del modo.
- Quita el aviso actual "Haz clic en el video para marcar un punto" (`RR.REEL_PIN_WORDS.hint` / `hintTouch` en escritorio).
- **Pantalla completa**: agrega el mismo botón "Señalar en el video" a la vista de pantalla completa. Al pulsarlo, se sale de pantalla completa y se vuelve a la vista normal con el modo ya activado. Si en algún navegador la pantalla completa del `<video>` es nativa (iPhone/iPad `webkitEnterFullscreen`) y no admite botones propios, dilo en el reporte y no lo fuerces.
- **Prepáralo para el Paso 4**: en el 4 este botón será "Seleccionar elemento". Deja el texto, el ícono y lo que hace el clic en un solo lugar fácil de cambiar (palabras en `RR.REEL_PIN_WORDS`).
- iPad (≥ 900 px con dedo): igual, con toques. El toque que coloca el pin sigue llamando a `RR.primeKeyboard()` de forma síncrona, y el foco va al campo de la caja contextual con `RR.takeKeyboard` (ver AGENTS.md).

### 2. Caja de comentario contextual (pegada al pin)
- Al colocar un pin se abre una **caja flotante junto al pin**, con una **flecha que apunta a él**:
  - si el pin está en la mitad de arriba del video, la caja se abre **hacia abajo**;
  - si está en la mitad de abajo, se abre **hacia arriba**.
  - La caja nunca debe salirse del área del video ni del escenario: ajústala hacia los lados si hace falta, y la flecha sigue señalando el pin.
- Contenido:
  - encabezado **"Punto N · 0:04"** con **✕**;
  - un campo de texto, donde el cursor entra solo;
  - las etiquetas de la librería elegidas para este punto, si hay;
  - los botones **"Eliminar"** y **"Enviar cambio"**.
- "Enviar cambio" se activa con la **misma regla que la caja global** (`canSend`): hay texto, o hay al menos un elemento de la librería que cuenta.
- El pin **ya no agrega el chip "Punto N" a la caja global**. Las dos cajas son **independientes** y cada una conserva su contenido.
- Al enviar, el cambio aparece en "Tus cambios" igual que hoy (número, "En 0:04", tarjeta), con las mismas reglas de edición. Enviar sigue siendo la única decisión: marcar o escribir no mueve puntos rojos ni contadores (DECISIONS §1).
- **Solo una caja contextual abierta a la vez.**
- **Librería**: la caja contextual **no tiene librería propia**.
  - Si hay una caja contextual abierta, lo que se elija en la librería del panel se agrega como etiqueta **dentro de ella**.
  - Si no hay ninguna abierta, va a la caja global, como hoy.
  - Mientras haya una caja contextual abierta, la sección de la librería muestra el aviso **"Se agregará al Punto N"**.
  - Usar la librería **no cierra** la caja contextual.
- El contenido de la caja contextual (texto y etiquetas) vive junto al pin sin enviar, en `RR.reelPinDrafts` (cámbialo solo con sus funciones, como dice AGENTS.md). El teléfono sigue usando ese mismo borrador con su chip de siempre. Si el iPad gira a teléfono con una caja contextual con texto, no se pierde nada: decide lo más simple y explícalo en el reporte.

### 3. Cuándo se cierra la caja contextual (no hay borradores que sobrevivan al salir del reel)
- **Caja vacía** (sin texto ni elementos de la librería): se cierra con cualquier clic fuera de ella, con Esc, con la ✕, al reproducir o al mover la línea de tiempo. **El pin desaparece.**
- **Caja con contenido**: no se cierra sola.
  - Solo se cierra al **enviar** o al **descartarla** (✕, Esc o "Eliminar").
  - Puede seguir abierta mientras el usuario reproduce el video, usa la librería o escribe en la caja global.
  - Su pin sigue **visible mientras la caja esté abierta**, aunque el video esté en otro segundo.
- Si hay una caja abierta **con contenido** y el usuario vuelve a pulsar "Señalar en el video", **no se crea otro pin**: el foco vuelve a esa caja y esta se resalta brevemente.
- Al cerrar la caja, el foco vuelve al botón "Señalar en el video". Usa `RR.releaseEmptyField` si encaja: la barra espaciadora debe seguir funcionando cuando no se está escribiendo.

### 4. Aviso "¿Salir sin enviar tu cambio?"
- Se conserva, pero **solo al salir del reel** con algo sin enviar en **cualquiera de las dos cajas**: otro día, semana o mes, otra sección, cerrar o recargar la página.
- **No** debe salir por clics dentro del mismo reel (librería, reproductor, la otra caja, aprobar o rehacer siguen con su lógica de hoy). Comprueba con `leaveGuard` dónde se dispara hoy y corrige lo que sobre.
- Si lo pendiente está en una caja contextual, el aviso dice de qué punto es (por ejemplo, "Punto 2 · 0:04: «quitar la calabaza»"). Si hay algo en las dos cajas, muestra los dos.
- Recargar o cerrar la pestaña usa el `beforeunload` del navegador. Ese aviso es del navegador y **no admite texto propio**; el usuario lo sabe y lo acepta. Basta con que también salte cuando lo pendiente está en la caja contextual.
- Al salir sin enviar, el pin y su caja se descartan.

### 5. Numeración
No cambia: un número nunca se reutiliza (`RR.nextPinN`, `pinSeq`). Si se descarta un pin sin enviar, su número no se "gasta": el siguiente puede usarlo, como hoy.

### 6. Ctrl / ⌘ + Enter envía
En la caja contextual, en la caja global de "Pedir cambios" (escritorio y teléfono) y en las cajas de comentarios de Diseño. Solo envía si el botón "Enviar" de esa caja está activo. Enter solo sigue haciendo salto de línea donde lo hace hoy.

## Fuera de alcance (pasos siguientes)
- 3d-2:
  - arrastrar pines y moverlos con las flechas (1 % del video por pulsación, 5 % con Shift);
  - ventana de ±1 s y pines pequeños y algo transparentes al reproducir;
  - marcas en la línea de tiempo;
  - el interruptor "Mostrar puntos";
  - Tab / Enter sobre los pines.
  No los adelantes, pero no cierres el camino: el pin en la caja abierta debe poder moverse después.
- 3d-3: lo mismo en Diseño.
- El teléfono (< 900 px): sigue exactamente como hoy ("Marcar punto", chip en la caja de abajo).
- Elementos detectados y recuadros (pasos 4 y 5).
- Los workarounds (canvas de Samsung, `RR.lockVideo`, `RR.primeKeyboard`): no los cambies. En `#canvas` el pin se mide sobre el canvas con el tamaño del video, como hoy.

## Reglas del proyecto
- `RR.VERSION` en `js/data.js` pasa de `v3.144` a **`v3.145`**. No hay change log.
- Los comentarios siguen la sección "Comments" de `AGENTS.md`. Al cambiar el comportamiento del clic en `Player`, **reescribe** su comentario (hoy dice "click = pin").
- Los estilos nuevos van en `css/theme.css`. `css/tailwind.css` está precompilado.
- Reutiliza `js/ui.js` (`Button`, `IconButton`, `Icon`, `RR.useBack`) y `js/pins.js`. Los textos nuevos van en `RR.REEL_PIN_WORDS` (`js/data.js`).
- Accesibilidad mínima en este paso:
  - la caja contextual es un `role="dialog"` con nombre "Punto N";
  - los botones de solo ícono llevan `aria-label`;
  - las zonas de clic miden ≥ 44 px;
  - al cerrar la caja, el foco vuelve al botón.
- Actualiza `DECISIONS.md` §8: reescribe el apartado de Reels en escritorio (clic = reproducir, modo "Señalar en el video", caja contextual, cierre, aviso al salir, Ctrl/⌘ + Enter). Es el estado actual, no una historia. Actualiza `AGENTS.md` si cambia dónde vive el borrador.

## Pruebas (regla del milestone)
- Haz **solo** la comprobación automática mínima, lo que el usuario no puede hacer a mano:
  - `PC.check()` con `maxPx ≤ 1` al colocar un pin desde el modo (normal y `#canvas`);
  - `|currentTime − t| = 0`;
  - `PC.counts()` igual antes y después de colocar y escribir;
  - la consola sin errores;
  - `PC.backup()` / `PC.restore()` + recarga.
  Máximo 2 capturas pequeñas.
- Deja una lista en **lenguaje muy sencillo** en `drafts/pines-pruebas-paso-3d1.md`: prueba, qué hacer, qué debe pasar, prioridad (Vital / Alta / Media / Opcional). Cubre las decisiones 1 a 6, el iPad y "el teléfono sigue igual".
  - El usuario **no puede editar ese archivo**: **no pongas columna de ✅/❌**. Numera las pruebas para que te conteste en el chat solo con los números que fallaron.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-3d1-notas.md` lo leído, lo hecho y lo que falta. Orden de trabajo:
1. el botón y el modo (decisión 1);
2. la caja contextual (2 y 3);
3. el aviso al salir (4);
4. Ctrl/⌘ + Enter (6);
5. pantalla completa (al final).

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3d1.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas. Al final, propón un mensaje de commit de una línea con el formato `v. 3.145: …`.

No hagas commits.
