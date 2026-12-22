Eres el implementador del **Paso 4d-6** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.** El plan incluye el texto de los 2 guiones de ejemplo (cambio 4).

## Contexto
- La app va en v4.21 (commit `2928878`). En escritorio, al pasar el ratón por la barra de tiempo de un reel sale una miniatura con su tiempo (`ScrubPreview`, `js/screens/main.js`), que ya acepta una línea de texto: `caption(t)`.
- **Este paso divide la barra en escenas**, como los capítulos de YouTube, leyendo el guion del video. El cliente genera sus videos con guiones en un formato fijo, así que debe ser **automático**: poner el `.txt` y listo.
- Es una función del **producto**, no del demo: su código no va en `js/demo-detections.js`.
- Diseño en escritorio con la misma regla que Reels es el paso siguiente (**4e**). No va aquí.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`: **Reglas de economía** y "Alcance del Paso 4d-6".
   - `js/screens/*.js`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo, y de `DECISIONS.md`: §1 y, en §8, "Marks row…", "Player keys…" y "Frame preview over the scrubber".
3. `assets/guiones/*.txt` (los 2). En `js/screens/main.js`: `ScrubMarks`, `ScrubPreview`, `PlayerControls`, `WeekRow`, `monthPill`, `statusBadge`. En `css/theme.css`: `.scrubber` y `.rr-preview`.

## Cambios a hacer

### 1. Leer el guion
Formato: bloques de 4 líneas, uno por escena: tiempos (`00:03.5–00:08.5`), descripción, voz, texto en pantalla.
- Una función que recibe el texto y devuelve las escenas (`{ n, start, end, title }`), en un solo lugar y fácil de portar. Un campo en `RR.VIDEOS` dice qué guion tiene cada video; **los que no lo tienen no piden nada** (sin errores 404 en la consola). Se lee al abrir el reel, una vez por video.
- Reconoce los bloques por la **línea de tiempos**, no contando de 4 en 4. Acepta guion corto, medio o largo entre los tiempos, decimales, BOM y saltos de línea de Windows.
- **Título** (decisión del usuario): "Escena 4 · Una neurona con dos caminos". La descripción se corta en el primer signo `, ; : . … (` o guion **entre espacios**, y el signo solo cuenta si le sigue un espacio o el fin (el paréntesis corta siempre). Así no se rompen "0.2–1.5", "3/8″" ni "NOM-127", y desaparece "(la toma 3)". Lo que no quepa se trunca con "…".
  Comprobado por el orquestador con las 15 escenas: "Cerebro de plastilina", "Esquema sobre cuadrícula", "Acercamiento al cerebro con el punto encendido", "Una neurona con dos caminos"… "Gancho IA" y "Callback del flotador" son jerga del guion y se quedan.
- **Todo o nada:** si el guion no se puede leer, tiene tiempos desordenados o solapados, o su final difiere más de 1 s de la duración real del video (guion de otra versión), la barra queda como hoy, sin escenas, con un `console.warn` que diga por qué. La última escena llega hasta el final real.
- **Manda el guion.** No ajustes los límites a los cortes de imagen: en STN coinciden a ≤ 0,04 s; en PB hay transiciones suaves y el cambio visible llega hasta ~0,3 s después. Es aceptable.

### 2. La barra dividida (Reels, solo escritorio)
- Un tramo por escena con un hueco pequeño entre ellos (~2–3 px). Lo reproducido se rellena igual que hoy, también a mitad de un tramo. Con el ratón encima, **el tramo de esa escena se ve más grueso o más claro**, como YouTube. Sin guion, la barra es la de hoy.
- **Conserva el `<input type="range">` nativo** (teclado, lector de pantalla, arrastre): los tramos son un dibujo debajo, sin capturar el ratón. Ojo a la cuenta: la bolita recorre 6,5 px menos por lado (`X(t)` en `ScrubMarks`); los huecos deben usar la misma, o no coincidirán con la miniatura ni con los puntitos.
- Un clic salta al instante exacto, como hoy: **no** se pega al inicio de la escena.
- El tramo resaltado se cambia escribiendo en el elemento, sin `setState` por movimiento (igual que `ScrubPreview`). Al salir el ratón, o sobre un puntito, vuelve a su estado normal.
- Los tramos muy cortos deben seguir viéndose (ancho mínimo). También en pantalla completa y en la vista previa de Mes si usa los mismos controles. El teléfono no cambia.
- Lector de pantalla: el valor de la barra anuncia el tiempo y la escena (`aria-valuetext`).

### 3. La escena en la vista previa
- Usa `caption(t)`: miniatura, debajo "Escena 4 · Una neurona con dos caminos" en una línea truncada, y el tiempo. Sin salirse de la columna del reel.
- **El nombre de la escena solo sale al pasar el ratón** (decisión del usuario): no va junto al tiempo en la fila de botones.

### 4. Guiones
- Con `#demo`: conecta los 2 guiones reales a los videos 7 y 8 (en `js/demo-detections.js`, solo ese dato).
- Sin `#demo`: escribe **2 guiones de ejemplo**, en el mismo formato, para que la función también se vea en la versión normal; los demás reels quedan sin escenas. El usuario eligió "los de lunes y martes", pero el video 2 (martes) casi no tiene cortes: solo uno, hacia 20,4 s. **Propón los videos 1 y 3** (lunes y miércoles) y que el usuario lo confirme.
  Cortes medidos: video 1 → 6,93 · 13,5 · 15,43 · 16,4 · 21,4 s (dura 22,06); video 3 → 2,77 · 10,5 · 14,37 · 20,27 · 21,23 · 23,13 s (dura 25,9). Mira algunos cuadros para describir lo que de verdad se ve. No inventes marcas ni datos.
- `tools/build-single-file.mjs` solo incluye ciertos tipos de archivo: añade los guiones de ejemplo (no los de `#demo`).

### 5. "Todo revisado" abre el Resumen (escritorio, Semana)
Hoy, al revisar el último reel, el Resumen se abre solo; pero si se cierra, en escritorio no hay forma de volver a él ni a "Ya terminé, avisar al equipo".
- En escritorio, Semana, cuando la etiqueta dice **"Todo revisado"** y la semana no se ha enviado, pasa a ser un botón que abre el Resumen, con el mismo aspecto de botón que "N por aprobar" y un nombre accesible que lo diga. "N por aprobar" sigue saltando al siguiente reel. "Revisión enviada", "En producción" y Mes no cambian. Actualiza `DECISIONS.md` §1.

## Reglas que no cambian
- Señalar nunca es decidir (DECISIONS §1). Los pines guardan `t` y `frame`; las escenas no cambian nada de lo guardado.
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`. Nada debe remontar pines (`PC.mounts()`).
- Los puntitos siguen en su fila, con su etiqueta por encima de la vista previa.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Tooltips con `data-tip`, sin `title` nuevos. Comentarios según `AGENTS.md`.
- Documenta el formato del guion y las reglas en `DECISIONS.md` §8, y una línea en `AGENTS.md` ("un video con guion: su `.txt` en `assets/guiones/` y su campo en `RR.VIDEOS`").
- Sube `RR.VERSION` a **v4.22** y 0,1 más por cada corrección posterior.
- El repositorio es **público**: no añadas más material del cliente.

## Verificación
- Mínima y automática: `PC.backup()` / `PC.restore()`; el lector con los 4 guiones (9 y 6 escenas en los reales) y con casos rotos (sin tiempos, solapado, duración distinta, saltos de Windows); la posición de cada hueco frente a la posición de la bolita en ese tiempo (≤ 1 px);
  `PC.mounts()` sin altas ni bajas al mover el ratón; sin `#demo`, 0 peticiones a los guiones del demo; consola sin errores. Máximo 2 capturas pequeñas.
- Pruebas en `drafts/pines-pruebas-paso-4d-6.md`, en lenguaje muy sencillo y **en tabla** numerada: **#, Prioridad, Qué hacer, Qué debe pasar** (sin columna ✅/❌). Incluye: tramos y relleno al reproducir, resaltado, texto de la escena, clic y arrastre, puntitos encima de un hueco, reel sin guion, pantalla completa, los 2 videos de `#demo` y "Todo revisado".
- Si el usuario pide cambios después del reporte, **actualiza el reporte** y la versión.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4d-6-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4d-6.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.22: …`. En los mensajes al usuario, da los archivos que deba abrir como enlaces clicables.

No hagas commits.
