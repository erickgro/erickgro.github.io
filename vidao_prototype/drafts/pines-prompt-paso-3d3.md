Eres el implementador del **Paso 3d-3** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Tu mensaje final debe ser sencillo: qué cambió y qué probar.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra, sobre todo la regla de **pruebas manuales**.
   - Los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`.
   - Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`, §1 y §8 completo (Diseño en escritorio, Reels en escritorio, iPad y giro).
3. `drafts/pines-prompt-paso-3d1.md` y `drafts/pines-prompt-paso-3d2.md`: cómo se hizo en **Reels** lo que ahora toca en Diseño. Y `drafts/pines-reporte-paso-3d2b.md` (el último paso, v3.155).
4. El código de hoy:
   - Reels (el modelo a copiar): en `js/screens/main.js`, `PointBox`, `Player` (`aiming`, `pick`, `stopAim`, `clickPin`, el clic en el video), `RR.MainScreen` (modo, borrador, Esc, `pinFocus`), `ScrubMarks`; en `js/screens/changes.js`, el botón "Señalar en el video", `RR.panelApi`, las tarjetas con `RR.PinBadge` y el aviso al salir.
   - `js/pins.js`: `RR.PinLayer` (prop `api`: arrastrar, flechas, `onHover`; `selN` / `hoverN`; `pinClass` y `dimOthers`), `RR.usePinFocus`, `RR.reelPinDrafts` y sus funciones, `RR.releaseEmptyField`.
   - Diseño: en `js/screens/design.js`, `SwipeImage` (`onPick`, zoom con +/−), `DesignReview` (`editable`, `pick`, `newPin`, `layerPins`, `stageMedia`, `pinFocus`, `rr-pin-hint`) y `DesignChanges` (con `panel` en escritorio; sin `panel`, el teléfono con "Marcar punto").
   - `js/app.js`: el `dispatch` envuelto (aviso al salir) y el efecto de giro del iPad.

## Objetivo
Llevar a **Diseño en escritorio** (≥ 900 px: ordenador e iPad, pantalla "Por aprobar" con el panel de cambios) lo que ya tienen los pines de **Reels en escritorio**.
Reutiliza las piezas de Reels; si alguna vive dentro de `js/screens/main.js` (por ejemplo `PointBox`), muévela a un sitio compartido (`js/pins.js` o `js/ui.js`)
en lugar de copiarla, y comprueba que Reels sigue igual.
Fuera de alcance: el **teléfono** (< 900 px) no cambia: sigue con "Marcar punto" y el chip (tendrá su propio paso).

## Decisiones confirmadas por el usuario (no las reabras)

### 1. Botón "Señalar en el diseño"
- Igual que en Reels: un botón **debajo de la caja general** del panel, solo cuando el diseño acepta cambios (la misma regla de bloqueo que los comentarios; hoy `editable`).
- Al pulsarlo: borde blanco, cursor en cruz, aviso fijo y ✕; Esc sale del modo. Un clic en la imagen coloca el punto y apaga el modo. Un clic en las bandas vacías no hace nada.
- Sin el modo, **un clic suelto en el diseño solo quita la selección** (no pone punto). Cuando el diseño no acepta cambios, el clic hace zoom como hoy.
- El zoom sigue en el botón +/−. Con zoom, arrastrar mueve la imagen; con el modo activo, un clic (sin arrastrar) coloca el punto.
- El aviso `rr-pin-hint` de hoy ("haz clic para marcar") se sustituye por el del modo. Textos en `RR.DESIGN_WORDS`, como `RR.REEL_PIN_WORDS` en Reels.
- Deja el clic en una función (`pick`) lista para "Seleccionar elemento" del Paso 4, como en Reels.

### 2. Caja junto al punto
- Igual que `PointBox` en Reels: "Punto N" + ✕, texto, "Eliminar" / "Enviar cambio", flecha, abre abajo o arriba según la mitad, dentro del marco, `role="dialog"`.
  Si Diseño tiene etiquetas de librería en su panel, se agregan a la caja abierta con el aviso "Se agregará al Punto N", como en Reels; si no las tiene, solo texto.
- Independiente de la caja general. Solo una caja a la vez. Ctrl/⌘ + Enter envía (ya existe).
- Cierre (mismas reglas que Reels): vacía → clic fuera, Esc, ✕ o cambiar el zoom; con contenido → solo al enviar o al descartar. Al cerrar, el foco vuelve a lo que la abrió.
- "¿Salir sin enviar tu cambio?" también avisa por la caja del punto de Diseño, diciendo de qué punto es.
- **iPad**: el toque que coloca el punto llama a `RR.primeKeyboard()` de forma síncrona y la caja toma el foco con `RR.takeKeyboard`. Al girar a vertical no se pierde
  punto, texto ni etiquetas (mismas reglas que DECISIONS §8 "iPad: turning the screen"): el borrador debe vivir donde ambos diseños lo lean, como `RR.reelPinDrafts` en Reels.
- Colocar el punto o escribir nunca cambia puntos rojos ni contadores.

### 3. Mover pines enviados
- Igual que en Reels: arrastrar (umbral de 4 px, `setPointerCapture`; la caja sigue al punto), flechas a 1 % (Shift 5 %). Se guarda **una vez al soltar** (o por flecha) con `UPDATE_COMMENT`,
  que solo cambia `x` / `y`. No despaches en cada `pointermove`.
- Mismo bloqueo que los comentarios y no se arrastra con el modo activo. Arrastrar un pin nunca mueve la imagen (aunque haya zoom).
- El punto nunca sale del contenido del archivo y se guarda en coordenadas del archivo (`RR.mediaMap` resuelve el zoom).

### 4. Selección y hover
- Igual que Reels en escritorio: clic en un pin lo selecciona y desplaza su tarjeta a la vista; volver a pulsar el pin o la etiqueta "Punto N" de su tarjeta lo deselecciona; Esc también
  (primero cierra la caja o sale del modo; un segundo Esc quita la selección y el foco). Nada más la quita salvo el clic suelto en el diseño (decisión 1).
- **Sin atenuar** a los vecinos al seleccionar, hacer hover o colocar un punto (hoy Diseño atenúa: usa `dimOthers` como Reels).
- Hover cruzado: ratón sobre un pin = anillo tenue en el pin y en la etiqueta de su tarjeta, y al revés. El seleccionado conserva su anillo firme. `aria-pressed` en pines y etiquetas.
- Sin línea de tiempo, Diseño no tiene marcas ni fundidos por tiempo.

### 5. Retoque en Reels: hover sobre una marca
- Marca con **un solo** elemento: el hover resalta la etiqueta de su tarjeta y, si el pin está a la vista en el video, también el pin (anillo tenue).
- Marca **agrupada** (varios puntos): el hover resalta solo el elemento que **seleccionaría el próximo clic** (el siguiente del recorrido), para que el hover anticipe el clic.
  El `title` / `aria-label` de la marca sigue nombrando a todos ("Puntos 3, 4, segundo 0:04").
- Las marcas de comentario siguen la misma regla (hoy resaltan el primer comentario del grupo).

## Reglas que no cambian
- Señalar, mover, seleccionar o pulsar **nunca** cambia puntos rojos ni contadores (DECISIONS §1).
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`.
- El teléfono (< 900 px) se ve y funciona igual en Diseño y en Reels.
- Reels en escritorio sigue igual salvo la decisión 5 (si mueves `PointBox` u otra pieza, compruébalo).
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`.
- Sube `RR.VERSION` en `js/data.js` a **v3.156** (y 0,1 más por cada corrección posterior). Comentarios según `AGENTS.md` (qué hace y por qué, sin historia).
- Actualiza `DECISIONS.md` §8: reescribe el apartado de Diseño en escritorio (estado actual, no historia) y quita las frases "Diseño and phones still dim" / "Phones and Diseño keep the old toggle"
  donde ya no sean ciertas. Actualiza `AGENTS.md` si cambia dónde vive el borrador o algo que se rompe con facilidad.

## Verificación
- Mínima y automática (lo que el usuario no puede hacer a mano): `PC.check()` en Diseño **con y sin zoom** y en Reels (maxPx 0, normal y `#canvas`), un pin movido cae en el mismo
  píxel del original con y sin zoom, contadores iguales antes y después, consola sin errores, `PC.backup()` / `PC.restore()` y recargar. Si amplías `drafts/pines-check.js`, documéntalo
  en el archivo. Máximo 2 capturas pequeñas.
- Deja una lista en **lenguaje muy sencillo** en `drafts/pines-pruebas-paso-3d3.md`, **numerada y sin columna de ✅/❌**. El usuario contestará en el chat con los números que fallen.
  - Cada prueba dice qué hacer, qué debe pasar y su prioridad: Vital, Alta, Media u Opcional.
  - Cubre las decisiones 1 a 5, el zoom, el iPad (toque, teclado y giro) y que el teléfono y Reels siguen igual.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-3d3-notas.md` lo leído, lo hecho y lo que falta.

Orden de trabajo:
1. Botón y modo "Señalar en el diseño" y el clic suelto (1).
2. Caja junto al punto, cierre, aviso al salir y giro del iPad (2).
3. Selección, hover y sin atenuar (4).
4. Mover pines (3).
5. Hover de las marcas de Reels (5).

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3d3.md`, con **≤ 60 líneas** y estas secciones:
- Qué se hizo
- Archivos
- Decisiones/desviaciones
- Verificación
- No comprobado
- Preguntas (por ejemplo: ¿Diseño necesita un interruptor "Mostrar puntos" para ver el diseño limpio?)

Al final, propón un mensaje de commit de una línea con el formato `v. 3.156: …`. Usa la versión final si hubo correcciones.

No hagas commits.
