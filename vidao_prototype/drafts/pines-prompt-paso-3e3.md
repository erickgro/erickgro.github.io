Eres el implementador del **Paso 3e-3** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Tu mensaje final debe ser sencillo: qué cambió y qué probar.
- Es un paso corto de pulido. Los cambios ya están decididos (abajo): **no hace falta proponer un plan**. Pregunta solo si algo no se puede hacer como se pide.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra, sobre todo la regla de **pruebas manuales**.
   - Los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`.
   - Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`: §3 y §8 (sobre todo "Phones, step 3e").
3. `drafts/pines-reporte-paso-3e.md`: lo que hicieron las partes 1 y 2 del 3e (v3.158–v3.162, commit `e6c436c`).
4. El código de hoy:
   - `js/pins.js`: `RR.PinLayer` (cómo se dibuja la gota `.rr-pin-drop` y su zona de toque, la lupa).
   - `js/screens/changes.js`: el `scrubber` (`<input type="range" class="scrubber">`, cerca de la línea 990), el globo `.rr-scrub-bubble`, la franja de "Marcar punto" y su botón ✕ sobre el video.
   - `js/screens/design.js`: `DesignChanges` sin `panel` (la franja `pinHintTouch` y el cuadro de texto del teléfono).
   - `js/data.js`: los textos `RR.DESIGN_WORDS` y `RR.REEL_PIN_WORDS` (`pinPlaceholder`, `placeholder`, `hintTouch`, `pinHintTouch`).
   - `css/theme.css`: `.rr-pin-drop`, `.rr-scrub-bubble`, `.scrubber`.

## Objetivo
Cerrar los pines en el teléfono con cuatro arreglos que el usuario encontró en sus pruebas reales (Android e iPad) de la v3.162.
Fuera de alcance: todo lo demás. El escritorio (≥ 1200 px) y el iPad horizontal no deben cambiar, salvo donde se dice.

## Cambios confirmados por el usuario (no los reabras)

### 1. Pin cerca del borde de arriba: invertir la gota
- Hoy, un pin cuya punta queda cerca del borde superior del video o del diseño tiene la cabeza fuera de lo visible, y no se puede agarrar para arrastrarlo hacia adentro.
- Cuando la cabeza no cabe arriba de la punta, la gota se dibuja **invertida**: la cabeza queda debajo de la punta y apunta hacia arriba. El número se sigue leyendo derecho.
- El punto guardado sigue siendo **la punta** (no cambian las coordenadas ni `RR.toMedia` / `RR.fromMedia`). `PC.check()` debe seguir en maxPx 0 con la gota invertida.
- Se decide en vivo: al arrastrar el pin hacia abajo, vuelve a la forma normal cuando ya cabe. Evita que parpadee justo en el límite (un margen de unos px).
- Aplícalo en `RR.PinLayer`, para teléfono, iPad y escritorio (en escritorio el mismo problema existe, aunque menos). La caja junto al punto del escritorio (`RR.PointBox`) debe seguir bien colocada.
- La lupa sigue funcionando con el pin invertido.

### 2. Texto de ayuda del punto en una línea, sin salto
- Hoy el texto de ayuda de la caja con punto ocupa dos líneas en el teléfono. Al escribir desaparece y la caja se encoge: el layout salta.
- Textos nuevos: Reels **"¿Qué quieres cambiar en este punto?"** (hoy `RR.REEL_PIN_WORDS.placeholder`); Diseño, el mismo texto (hoy `RR.DESIGN_WORDS.pinPlaceholder`).
- Además, la caja no debe cambiar de alto entre vacía y con la primera línea escrita. Comprueba a 360 y 390 px de ancho que el texto de ayuda cabe en una línea.

### 3. "Marcar punto": la franja va arriba y su ✕ reemplaza a "Cancelar"
- Hoy, en el modo "Marcar punto" del teléfono, hay una franja **debajo** del video o del diseño con "Toca el video para marcar un punto" (o "Toca el diseño…") y "Cancelar".
  Además hay una ✕ **encima del video**, que estorba: alguien puede querer marcar justo ahí.
- Cambio: la franja pasa **arriba** del video o del diseño (fuera de él), con el mismo texto, y su botón "Cancelar" se convierte en una **✕** (zona de toque ≥ 44 px, `aria-label="Cancelar"`).
  Quita la ✕ que está sobre el video. Reels y Diseño igual.
- Comprueba que el video o el diseño no se encoge ni salta al entrar y salir del modo, más allá de lo que ya pasaba.

### 4. Línea de tiempo del reel en el teléfono (iPad y Android)
Lo que vio el usuario:
- **iPad**: el arrastre de la barra no siempre funciona. A veces sale una lupa del navegador, y otras veces aparece el globo del segundo pero ni la bolita ni el video se mueven por más que arrastra.
  Causa probable: es el control nativo del navegador (`<input type="range">`), y en Safari ese control solo se arrastra si el dedo empieza justo sobre la bolita. La lupa sale porque el sistema cree que es una pulsación larga sobre texto.
- **Android**: funciona, pero la imagen del video se actualiza a saltos (en el iPad va fluida).
- **Globo del segundo**: su pico no tiene el borde claro que tiene el globo, y se ve como un triángulo negro.

Arreglos:
- Maneja tú el arrastre de la barra en el teléfono: tocar en cualquier punto de la barra mueve la bolita ahí, y arrastrar la sigue (`setPointerCapture`, `touch-action: none`).
  La zona de toque tiene ≥ 44 px de alto aunque la barra se vea fina. Quita la lupa y la selección del sistema en esa zona (`-webkit-user-select: none`, `-webkit-touch-callout: none`).
  Conserva la accesibilidad del control (que siga siendo un deslizador para lectores de pantalla y teclado: puedes mantener el `<input type="range">` y poner tu capa de toque encima, o usar `role="slider"`; explica qué elegiste).
- Al arrastrar, pide al video un cuadro nuevo **solo cuando ya llegó el anterior** (espera `seeked` y usa el último valor pendiente). Si existe `video.fastSeek`, valora usarlo durante el arrastre y el valor exacto al soltar. Al soltar, el video queda exactamente en el segundo elegido.
- El pico del globo lleva el mismo borde claro que el globo.
- Las marcas de la barra, el marcador verde del punto nuevo y el descarte del punto vacío al mover la barra (v3.162) siguen igual.
- No toques el workaround del canvas de Samsung: en modo canvas (`#canvas`) la barra debe seguir moviendo el video oculto y el canvas debe mostrar el cuadro.
- Si el mismo arreglo mejora la barra del escritorio (`js/screens/main.js`, cerca de la línea 582), no la cambies en este paso: anótalo en el reporte.

## Reglas que no cambian
- Señalar, mover, seleccionar y la barra **nunca** cambian puntos rojos ni contadores (DECISIONS §1).
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`. Tocar la barra no debe cerrar el teclado si hoy no lo cierra.
- Los borradores se cambian solo con sus funciones y se escriben en vivo, nunca al desmontar (`AGENTS.md`).
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`.
- Sube `RR.VERSION` en `js/data.js` a **v3.163** (y 0,1 más por cada corrección posterior). Comentarios según `AGENTS.md` (qué hace y por qué, sin historia; la causa del fallo de Safari sí, en una línea, porque explica por qué no se usa el control nativo).
- Actualiza `DECISIONS.md` §8 "Phones, step 3e" (gota invertida, franja arriba con ✕, barra propia) y `AGENTS.md` si algo se rompe con facilidad (por ejemplo, la barra propia del teléfono).

## Verificación
- Mínima y automática (lo que el usuario no puede hacer a mano): a 390×844 con toque simulado, `PC.check()` en Diseño y Reels con un pin a 2 % del borde de arriba (gota invertida, maxPx 0) y tras arrastrarlo hacia abajo;
  el texto de ayuda en una línea a 360 y 390 px y el alto de la caja igual vacía y con texto; la franja arriba y sin ✕ sobre el video; barra: un toque lejos de la bolita la mueve y `currentTime` coincide al soltar;
  `#canvas` sigue mostrando el cuadro; consola sin errores; `PC.backup()` / `PC.restore()`. Si amplías `drafts/pines-check.js`, documéntalo en el archivo. Máximo 2 capturas pequeñas.
- Deja una lista en **lenguaje muy sencillo** en `drafts/pines-pruebas-paso-3e3.md`, **numerada y sin columna de ✅/❌** (el usuario contesta en el chat con los números que fallen).
  Cada prueba dice qué hacer, qué debe pasar y su prioridad (Vital, Alta, Media u Opcional). Incluye iPad real (barra desde cualquier punto, sin lupa del sistema), Android real (fluidez de la imagen), iPhone y que el escritorio sigue igual.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-3e3-notas.md` lo leído, lo hecho y lo que falta.

Orden de trabajo: 4 (barra), 1 (gota invertida), 3 (franja), 2 (texto de ayuda).

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3e3.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 3.163: …` (usa la versión final si hubo correcciones).

No hagas commits.
