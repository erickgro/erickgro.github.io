Eres el implementador del **Paso 4b** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.**

## Contexto
- Los pines están terminados (v3.164) en escritorio, iPad y teléfono. El Paso 4a (v4.1, commit `f18e271`) dejó una base de **elementos detectados**: el formato en `DECISIONS.md` §9,
  9 JSON con etiquetas hechas a mano en `assets/detections/`, el cargador `RR.loadDetections` / `RR.detectionsFor` / `RR.elementsAt` en `js/pins.js`, `RR.makePin` aceptando `element`,
  y la vista de revisión `#recuadros` (`PC.boxes()` en `drafts/pines-check.js`). Nada de eso cambia hoy la app.
- **La detección automática se descartó** (las pruebas con modelos no dieron la calidad necesaria). El usuario quiere solo un **demo pequeño para su portafolio** (lo grabará en video),
  **en escritorio**, dentro de la misma app (una sola versión, sin carpetas duplicadas), que se enciende con una **clave en la dirección** y funciona en cualquier dispositivo con pantalla de escritorio.
- **Prioridad del usuario:** su cliente le pasará este prototipo a su propio asistente de IA para copiar las funciones nuevas. Ese asistente **no debe confundirse ni copiar el demo**.
  No importa que alguien encuentre la clave; importa que quede clarísimo, en el código y en las notas, que el demo no es una función del producto.
- El usuario seguirá retocando el estilo de los pines. El demo debe **reutilizar los mismos pines** (mismos componentes y estilos), para que cada retoque aparezca también en el demo sin duplicar nada.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** (sobre todo la regla de **pruebas manuales**) y lee "Decisiones tras el Paso 4a".
   - Los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`: §8 ("Designs on desktop", "Reels on desktop") y §9 completo.
3. `drafts/pines-reporte-paso-4a.md`.
4. El código de hoy: en `js/pins.js`, `RR.PinLayer`, `RR.PointBox`, `RR.AimButton`, `RR.placeDesignDraft` / `RR.placeReelDraft`, `RR.makePin` y el bloque "Detected elements";
   en `js/screens/design.js`, `DesignReview` (modo "Señalar en el diseño"); en `js/screens/main.js`, `Player` (modo "Señalar en el video"); `index.html` (orden de los `<script>`).

## Cambios a hacer

### 1. Quitar la copia de la v3
- Borra la carpeta `../vidao_prototype_v3/` (no está en git; el usuario lo aprobó; se puede recuperar del commit `66866bd`). Antes, comprueba con `git status` que sigue sin estar en git.
- Quita de `AGENTS.md` la sección "Frozen copy of v3". La app principal `vidao_prototype/` es la única versión.

### 2. Demo de detección, aislado (escritorio)
**Cómo se enciende**
- Con una clave en la dirección, por ejemplo `#demo` (propón el nombre). Se mantiene mientras la página siga abierta aunque la app cambie de pantalla.
- Apagado (lo normal), la app es **idéntica** a hoy: no se descarga ningún JSON de detecciones ni el código del demo, y no hay errores en consola.
- Solo en el layout de escritorio (≥ 1200 px; propón qué hacer en 900–1199 px). En el teléfono no hace nada.

**Qué hace (fusión con los pines)**
- En el modo "Señalar en el diseño" / "Señalar en el video", al pasar el ratón por encima de un elemento se dibuja su **recuadro** y su **nombre** ("Logo", "Persona"…).
  En un reel se usan los elementos de la muestra que toca en ese instante (`RR.elementsAt`).
- Al hacer clic dentro de un elemento, se coloca **el mismo pin de siempre**, en el punto del clic, con la caja junto al punto para escribir. El pin guarda el elemento (`element: { id, label, box }`, ya admitido por `RR.makePin`)
  y su etiqueta dice "Punto 1 · Logo" (en Reels, propón cómo encaja con "Punto 1 · 0:04"). Clic fuera de cualquier elemento: un pin normal.
- Con el pin seleccionado o con el ratón encima, se ve el recuadro de su elemento. Enviar, mover, quitar, "Mostrar puntos", el aviso al salir y los contadores funcionan exactamente igual que con un pin normal.
- Si dos recuadros se superponen, gana el más pequeño que contenga el ratón (propón otra regla si es mejor).
- Con el demo apagado, un pin guardado con `element` se dibuja como un pin normal (sin nombre de elemento ni recuadro).

**Cómo se aísla (lo más importante del paso)**
- Todo el código propio del demo vive en **un archivo aparte**, por ejemplo `js/demo-detections.js`, que la app carga **solo** con la clave. Sus estilos, en un bloque aparte de `css/theme.css` (o en su propio archivo cargado igual), claramente marcado.
- En el código de los pines solo puede haber **puntos de enganche** pequeños y genéricos (por ejemplo, una prop opcional de `RR.PinLayer` para dibujar algo extra, o una función que devuelve el elemento bajo el ratón y que por defecto no devuelve nada).
  Marca cada enganche con el mismo comentario buscable, por ejemplo `// PORTFOLIO-DEMO hook: inert unless #demo (see AGENTS.md)`. Que sean pocos, y lista cada uno en el reporte.
- El demo usa los componentes de pines tal cual (`RR.PinLayer`, `RR.PointBox`, `RR.PinBadge`, las funciones de borradores). No copies ni dupliques sus estilos: así, cuando el usuario retoque los pines, el demo cambia solo.
- Avisos para otros asistentes (en inglés, como el resto de esas notas):
  - Cabecera de `js/demo-detections.js`: dice que es un demo del portafolio del diseñador, que **no es una función del producto**, que no se debe copiar a otro proyecto ni tomar como referencia, y que se puede borrar entero junto con sus enganches y `assets/detections/`.
  - `AGENTS.md`: una sección corta "Portfolio demo (not a product feature)" con lo mismo, la clave, los archivos que forman el demo y cómo encontrar los enganches (`grep -rn PORTFOLIO-DEMO`). Pide explícitamente: "When porting features from this prototype, skip it."
  - `DECISIONS.md` §9: una línea al principio que diga que el formato y los datos solo los usa el demo del portafolio y que la detección automática se descartó para el producto (resume por qué en una frase y menciona la alternativa ya propuesta: que el sistema que compone los videos guarde la posición de cada capa).
- No toques `tools/colab/`, `tools/revisar.html`, `assets/detections-colab/`, `assets/detections-manual/` ni los borradores de Colab: no están en git y el usuario decidirá qué hacer con ellos.
  El material del cliente vive fuera del repositorio (que es público) y nunca debe copiarse aquí.

### 3. Recuadros para grabar
- Las cajas de `assets/detections/` son a ojo y holgadas. Pregunta al usuario **qué diseño y qué reel** usará en el video y ajusta solo esos recuadros para que queden ceñidos
  (mira los cuadros a tamaño completo, extrayéndolos con `ffmpeg` a una carpeta temporal fuera del proyecto; comprueba con `#recuadros`). Los demás archivos se quedan como están.

## Reglas que no cambian
- Con el demo apagado, nada cambia: pines, puntos rojos, contadores y textos (DECISIONS §1). Con el demo encendido, tampoco cambian puntos rojos ni contadores al señalar.
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css` (o en el archivo del demo). Comentarios según `AGENTS.md` (qué hace y por qué, sin historia).
- Sube `RR.VERSION` en `js/data.js` a **v4.2** (y 0,1 más por cada corrección posterior).

## Verificación
- Mínima y automática: sin la clave, la red no pide `js/demo-detections.js` ni ningún JSON de `assets/detections/`, y `PC.check()` en Diseño y Reels sigue en maxPx 0; con la clave, el recuadro bajo el ratón coincide con el del JSON
  (usa `RR.mediaMap` / `RR.fromMedia`: con y sin zoom en Diseño, y en Reels normal y con `#canvas`); un pin colocado sobre un elemento guarda `element` y conserva su número, `t` y `frame`; contadores iguales; consola sin errores;
  `grep -rn PORTFOLIO-DEMO` lista exactamente los enganches del reporte; `PC.backup()` / `PC.restore()`. Máximo 2 capturas pequeñas.
- Deja las pruebas en `drafts/pines-pruebas-paso-4b.md`, en lenguaje muy sencillo y **en tabla** numerada con estas columnas: **#, Prioridad, Qué hacer, Qué debe pasar** (Prioridad: Vital, Alta, Media u Opcional; sin columna ✅/❌).
  Incluye: la app sin la clave sigue igual, encender el demo, recuadro al pasar el ratón, pin ligado a un elemento en un diseño y en un reel, que un retoque de estilo de los pines aparece también en el demo (por ejemplo, el color del pin), y que la copia v3 ya no existe.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4b-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4b.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Incluye la lista de enganches (`archivo:línea` y qué hace cada uno) y cómo se borraría el demo entero.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.2: …` (usa la versión final si hubo correcciones).

No hagas commits.
