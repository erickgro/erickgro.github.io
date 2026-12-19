Eres el implementador del **Paso 3d-4** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Tu mensaje final debe ser sencillo: qué cambió y qué probar.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra, sobre todo la regla de **pruebas manuales**.
   - Los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`.
   - Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`, §1 y §8 completo (Diseño en escritorio, Reels en escritorio, "iPad: turning the screen", "Mostrar puntos").
3. `drafts/pines-reporte-paso-3d3.md`: lo que hizo el paso anterior (v3.156, ya en el commit `8432752`). Este paso cierra el escritorio.
4. El código de hoy:
   - `js/pins.js`: `RR.PointBox`, `RR.AimButton`, `RR.designPinDrafts` / `RR.setDesignPinDraft`, `RR.reelPinDrafts` y sus funciones, `RR.askLeave` / `RR.pendingDraft`, `RR.PinLayer`, `RR.usePinFocus`.
   - `js/screens/design.js`: `DesignReview` (caja junto al punto y cuándo se esconde con zoom), `DesignChanges` (con `panel` en escritorio; sin `panel`, el teléfono con un solo campo y el chip), `RR.designDrafts`, `RR.designTurn` y `RR.DesignScreen`.
   - `js/screens/main.js`: `Player` (el botón "Mostrar puntos", `RR.playerPrefs.showPins`, `RR.REEL_PIN_WORDS`). `js/screens/changes.js`: `RR.panelDrafts`, el aviso al salir, la vista de teléfono.
   - `js/app.js`: el `dispatch` envuelto (aviso al salir) y el efecto de giro del iPad de Reels.

## Objetivo
Cerrar los pines de escritorio con dos cosas nuevas en **Diseño**, dos arreglos que el usuario encontró al probar la v3.156 y quitar la imagen del fotograma de los pines de reel.
Fuera de alcance: el teléfono no cambia su aspecto ni su forma de marcar (sigue con "Marcar punto" y el chip); solo se arregla cómo recibe y devuelve el texto al girar el iPad.

## Cambios confirmados por el usuario (no los reabras)

### 1. Interruptor "Mostrar puntos" en Diseño
- El mismo botón que en Reels (mismo ícono, textos y `aria-pressed`), junto a los botones de la imagen de Diseño en escritorio (zoom, compartir, descargar), solo en un diseño con al menos un pin (enviado o sin enviar).
- Apagado: los pines enviados no se dibujan; el punto sin enviar y su caja siguen siempre a la vista. Con el modo "Señalar en el diseño" activo los pines enviados se ven (como "adding" en Reels) o explica en el reporte por qué no.
- Pulsar la etiqueta "Punto N" de una tarjeta con el interruptor apagado lo enciende y muestra el pin (la misma regla que Reels).
- Preferencia aparte de la de Reels (apagarlo en Reels no apaga Diseño): vale para todos los diseños mientras la app está abierta y no se guarda al recargar, como en Reels.
- No cambia puntos rojos ni contadores.

### 2. La caja junto al punto no se esconde con zoom
- Hoy, con zoom, la caja se esconde si su punto sale de lo visible. Debe **quedarse a la vista, pegada al borde** más cercano del marco (dentro del marco), sin flecha mientras su punto no se vea.
- Cuando el punto vuelve a la vista, la caja vuelve a su lugar junto al punto con su flecha.
- Escribir en ella sigue funcionando; enviar, ✕ y descartar igual que hoy.

### 3. Aviso al salir también por la caja general de Diseño
- En Diseño, si la **caja general** tiene texto sin enviar y la persona cambia a otro diseño (lista, flechas), otra pestaña, la búsqueda u otra sección, o aprueba el diseño,
  aparece la misma hoja "¿Salir sin enviar tu cambio?" que ya sale por la caja del punto (dibujada como el cambio que sería: el texto, sin número de pin).
- Si hay algo en las dos cajas, la hoja muestra las dos, como en Reels.
- Escritorio y teléfono: comprueba qué hace hoy el teléfono de Diseño y de Reels con la caja general y deja Diseño igual que Reels; explícalo en el reporte.

### 4. Giro del iPad: el texto no se pierde ni se duplica (Diseño y Reels)
Lo que vio el usuario en Diseño:
- En vertical (teléfono), con un punto, escribe texto y gira a horizontal sin enviar: el texto aparece en la caja **general**, no en la del punto.
- En horizontal escribe en la caja del punto, gira a vertical y otra vez a horizontal: el texto aparece **duplicado**, en la caja del punto y en la general.

Regla elegida por el usuario (aplícala a Diseño y a Reels; comprueba si Reels tiene el mismo fallo):
- En vertical hay una sola caja. **Si hay punto, esa caja (con el chip) muestra y edita el texto del punto**; al girar a horizontal ese texto va a la caja del punto.
- El texto general se guarda **aparte**: en vertical con punto no se muestra en la caja, y al volver a horizontal reaparece en su caja general. Si en vertical no hay punto, la caja es la general, como hoy.
- Quitar el chip en vertical (sin enviar) borra el punto; su texto pasa a la caja (se vuelve general) solo si la caja general estaba vacía; si no, explica en el reporte qué hiciste para no perder nada.
- Enviar en vertical envía solo el texto del punto (con su pin); el texto general guardado sigue ahí para después.
- **Nunca** se duplica un texto ni se pierde, por muchos giros que haya. Las tarjetas y el aviso al salir cuentan las dos cajas.
- Mantén el resto de "iPad: turning the screen" (intención abre la vista de cambios, el cursor sigue). Una vez el implementador anterior vio que el primer giro no abría "Pedir cambios" en el teléfono; si lo reproduces, arréglalo.

### 5. Quitar la imagen del fotograma (`snapshot`) de los pines de reel
- Hoy cada pin de reel guarda `snapshot` (un JPEG pequeño en data URL, `RR.videoSnapshot`, `RR.seekAndSnap`, `RR.snapReelDraft`, el `tok` que lo empareja, `snapReelPin` en `js/screens/main.js`).
  El usuario decidió quitarlo: en el prototipo no tiene utilidad real y ocupa localStorage.
- El pin de reel guarda solo `x`, `y`, `t`, `frame`, `n`, `media` (clave del reel, archivo, tamaño) y lo demás que ya tenía. `RR.makePin` deja de aceptar y guardar `snapshot`;
  `RR.exportPins()` no lo incluye. Quita el código que lo genera y lo empareja; si el `tok` del borrador ya no sirve para nada más, quítalo también (compruébalo antes: puede usarse para otra cosa).
- Hoy hay lógica para cuando la imagen no cabe en localStorage (el pin se guarda sin ella y se avisa; ver `drafts/pines-milestone.md`, verificación del Paso 3b y `PC.quota`). Quita lo que ya no tenga sentido sin la imagen y conserva el aviso general de almacenamiento lleno si existe para otros datos.
- Pines ya guardados con `snapshot` (progreso de una versión anterior): ignóralo al leer y no lo vuelvas a escribir; no hace falta migrar ni pedir "Reiniciar prototipo".
- No toques el workaround del canvas de Samsung (el `<canvas>` copia del video es otra cosa).
- **Deja escrita la recomendación para producción** en `DECISIONS.md` §8 (donde hoy se describe lo que guarda un pin de video y la limitación de que los videos no tienen hash), con una
  línea en `AGENTS.md` que apunte a ella. Texto a dejar (en inglés, como el resto de esos archivos; reescríbelo con tus palabras si hace falta):
  > **For a real platform (recommendation to raise with the client; they decide):** the prototype stores no picture of the frame, only the position, `t`, `frame` and `media`.
  > Video files have no version id, so a re-cut uploaded with the same name would silently move every point. Before building this for real, recommend one of:
  > (a) give every uploaded video a version id or content hash and store it on the pin (preferred: points stay exact and nothing extra is stored); or
  > (b) have the server render a small thumbnail of the frame when the change is received (from the video and `t`), so the editor can check it sees the same picture.
  > Do not generate the thumbnail in the browser and store it with each comment: it fills local storage and duplicates what the server can make.

## Reglas que no cambian
- Señalar, mover, seleccionar, el interruptor y los giros **nunca** cambian puntos rojos ni contadores (DECISIONS §1).
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`.
- Los borradores se cambian solo con sus funciones (`RR.setDesignPinDraft`, `RR.setReelPinDraft`, `RR.patchReelDraft`…), como dice `AGENTS.md`.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`.
- Sube `RR.VERSION` en `js/data.js` a **v3.157** (y 0,1 más por cada corrección posterior). Comentarios según `AGENTS.md` (qué hace y por qué, sin historia).
- Actualiza `DECISIONS.md` §8 (interruptor en Diseño, caja pegada al borde, aviso por la caja general, regla de una caja en vertical en "iPad: turning the screen", lo que guarda un pin de video sin `snapshot` y la recomendación del cambio 5) y `AGENTS.md` si cambia algo que se rompe con facilidad.

## Verificación
- Mínima y automática (lo que el usuario no puede hacer a mano): simula los giros (ancho 1024 ↔ 768, varias veces seguidas) con texto en la caja del punto, en la general y en las dos,
  en Diseño y en Reels, y comprueba que cada texto queda una sola vez en su caja; `PC.check()` en Diseño (con y sin zoom) y en Reels; contadores iguales; consola sin errores;
  un pin de reel nuevo (escritorio y teléfono) se guarda sin `snapshot` y `PC.check()` sigue en maxPx 0; `PC.backup()` / `PC.restore()` y recargar. Si amplías `drafts/pines-check.js`, documéntalo en el archivo. Máximo 2 capturas pequeñas.
- Deja una lista en **lenguaje muy sencillo** en `drafts/pines-pruebas-paso-3d4.md`, **numerada y sin columna de ✅/❌**. El usuario contestará en el chat con los números que fallen.
  - Cada prueba dice qué hacer, qué debe pasar y su prioridad: Vital, Alta, Media u Opcional.
  - Cubre los cambios 1 a 5 (los giros en iPad real, en Diseño y en Reels; crear, mover y enviar pines de reel sin la imagen) y que el teléfono sigue igual.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-3d4-notas.md` lo leído, lo hecho y lo que falta.

Orden de trabajo:
1. Giro del iPad sin perder ni duplicar texto (4).
2. Aviso por la caja general (3).
3. Caja pegada al borde con zoom (2).
4. "Mostrar puntos" en Diseño (1).
5. Quitar `snapshot` y dejar la recomendación escrita (5).

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3d4.md`, con **≤ 60 líneas** y estas secciones:
- Qué se hizo
- Archivos
- Decisiones/desviaciones
- Verificación
- No comprobado
- Preguntas

Incluye en una o dos frases la causa del texto duplicado. Al final, propón un mensaje de commit de una línea con el formato `v. 3.157: …`. Usa la versión final si hubo correcciones.

No hagas commits.
