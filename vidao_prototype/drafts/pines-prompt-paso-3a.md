Eres el implementador del **Paso 3a** del milestone "Pines" del prototipo "Revisión de reels" (carpeta actual; sin build: React 18 + htm por CDN). **No hagas commits.** Responde en español.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra: los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas enormes. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` (los tres workarounds; sobre todo `RR.primeKeyboard` / `RR.takeKeyboard`, y lee su nota en `js/ui.js`) y `DECISIONS.md` §1 y §8.
3. En `js/screens/design.js` (ubica cada función con `grep -n 'function NOMBRE'`, porque los números de línea cambian): `DesignChanges` (vista "Pedir cambios" del teléfono), `DesignReview` (cómo coloca el pin el escritorio con `pick`, `newPins` / `RR.designPinDrafts` y `pinTick`) y `SwipeImage`. En `js/pins.js`: `RR.mediaMap`, `RR.makePin`, `RR.PinLayer` y `RR.PinChip`.

## Objetivo
El cliente puede **crear** un pin en un **diseño** desde el teléfono (< 900 px) y desde el iPad (≥ 900 px, con el dedo). Las reglas de datos son las mismas que en escritorio:
- coordenadas de 0 a 1 respecto al archivo original;
- el punto guardado es la punta de la gota;
- el número es estable;
- cada diseño tiene como máximo un pin sin enviar;
- marcar un punto no es decidir.

## Decisiones confirmadas por el usuario (no las reabras)
1. **Gesto: un botón "Marcar punto"** (no un toque largo).
   - Solo se ve en la vista "Pedir cambios / Ver cambios" del diseño en el teléfono (`DesignChanges`). Nunca aparece en la vista principal del diseño (galería, `DesignDetail`, `ReviewBar`).
   - Solo aparece si el diseño acepta cambios (la misma regla `editable` que en escritorio).
   - Con el modo activo, un toque en el diseño coloca el pin (o lo mueve si ya hay uno, con el mismo número) y el modo termina.
   - Un toque en las franjas vacías no hace nada y el modo sigue activo.
   - El modo se puede cancelar (con el mismo botón o con "Cancelar").
   - Fuera del modo, tocar el diseño hace lo de siempre (cierra el teclado).
2. **Vista predecible al marcar.** Hoy el tamaño de la imagen cambia según esté abierto el teclado o la lista de cambios.
   - Al activar "Marcar punto": se cierra el teclado (`blur`) y la imagen pasa a una vista de tamaño predecible, con el ajuste `object-contain` para que se vea completa. Por ejemplo: la imagen ocupa todo el alto disponible, la lista de cambios se oculta o queda detrás, y no hay zoom ni desplazamiento.
   - Al terminar o cancelar, vuelve el layout normal.
   - Como los pines están en coordenadas del archivo, el cambio de layout no debe moverlos. Compruébalo.
3. **Teclado del iPhone**:
   - El toque que coloca el pin llama a `RR.primeKeyboard()` dentro del mismo gesto (de forma síncrona en el handler, antes de cualquier `setState` o temporizador).
   - Cuando vuelve el layout normal, `RR.takeKeyboard(inputRef.current)` lleva el foco al cuadro de texto.
   - En el iPad se hace igual.
4. **Borrador**:
   - El pin sin enviar vive en `RR.designPinDrafts`, el mismo que usa escritorio. Así sobrevive a cerrar y abrir "Pedir cambios" y a girar el iPad entre layouts.
   - En la fila de etiquetas aparece el chip "Punto N" con ✕, como en escritorio.
   - Enviar sigue exigiendo texto.
   - "Deshacer" devuelve el pin como en escritorio.
5. **iPad (≥ 900 px con el dedo)**: el layout de escritorio debe funcionar con toques.
   - El toque coloca el pin, y `SwipeImage` no confunde un toque con un arrastre.
   - El zoom sigue en el botón +/−.
   - La barra espaciadora no aplica.
   - El teclado se abre con el mismo truco al colocar el pin.
6. **Marcar un punto nunca es decidir**: los puntos rojos, los contadores y el progreso guardado no cambian hasta que se envía (DECISIONS §1).

## Fuera de alcance
- Pines en Reels en el teléfono o el iPad. Eso es el Paso 3b: botón de reproducir, `contain` en el video, snapshot y saltar a `t`.
- Elementos detectados y recuadros.
- Cualquier cambio al workaround del canvas de Samsung.
- Cambiar el comportamiento de escritorio con ratón.

## Reglas del proyecto
- `RR.VERSION` en `js/data.js` pasa de `v3.141` a **`v3.142`**. No hay archivo de change log: no lo crees ni agregues historia junto a `RR.VERSION` ni en `README.md` (AGENTS.md, "Other things that break easily").
- Los comentarios siguen la sección **"Comments" de `AGENTS.md`**: describen el estado actual y el porqué, sin etiquetas `NEW` / `CHANGED (vX.Y)` ni notas de historia. Si cambias código comentado, reescribe su comentario en lugar de apilar otro encima.
- Los estilos nuevos van en `css/theme.css`. `css/tailwind.css` está precompilado: una clase que no está ahí no hace nada.
- Reutiliza los componentes de `js/ui.js` y `js/pins.js`.
- Actualiza `DECISIONS.md` §8 con un apartado "Phones and iPad, step 3a" (en inglés, como el resto del archivo). Actualiza `AGENTS.md` solo si cambia algo que otro deba saber.

## Banco de pruebas
`drafts/pines-check.js` ya existe; es corto, léelo completo. Tiene `PC.backup` / `restore` / `check` / `time` / `counts` / `line`.
- Amplíalo con lo que necesites para este paso y anota "paso 3a" junto a cada función nueva. Por ejemplo: una función que diga si el modo "Marcar punto" está activo y qué tamaño tiene la imagen, y otra que compare la punta en la vista de marcar con la punta en el layout normal.
- No cambies el significado de las funciones que ya existen.
- Carga el banco en la página con:
  `await new Promise((ok) => { const s = document.createElement('script'); s.src = 'drafts/pines-check.js?' + Date.now(); s.onload = ok; document.head.appendChild(s); })`

## Verificación en el navegador integrado
Usa el servidor del usuario: http://127.0.0.1:5500/vidao_prototype/
- Muestra el panel del navegador antes de medir.
- Ejecuta `PC.backup()` al empezar y `PC.restore()` al final, y confirma que la restauración sale idéntica.
- Toma como máximo 3–4 capturas, a escala ≤ 0.5.
- Usa `find` en lugar de `read_page`.

Casos:
- **Teléfono 390×844**: abre "Pedir cambios" de un diseño por aprobar, pulsa "Marcar punto" y toca la imagen.
  - `PC.check()` debe dar `maxPx ≤ 1` en la vista de marcar, en el layout normal y con el foco en el campo de texto.
  - Prueba también: mover el pin (conserva el número); quitarlo con ✕; tocar una franja vacía (no pasa nada); cancelar el modo; enviar con texto; cerrar y volver a abrir con un borrador.
- **Dónde aparece el botón**: no debe aparecer en la vista principal del diseño ni en un diseño que no acepta cambios (descartado, o aprobado sin cambios).
- **iPad**: emula 1024×768 y 820×1180 con toques. Si el navegador integrado no emula toques, envía eventos de puntero con `pointerType: 'touch'` y anótalo en "No comprobado".
- **Contadores**: `PC.counts()` debe dar lo mismo antes y después de colocar un pin sin enviar.
- **Sin regresiones**: en escritorio a 1440 px, el pin con clic y el zoom +/− de Diseño siguen igual; en Reels de escritorio, un pin rápido sigue dando bien en `PC.check()`.
- **Consola** sin errores.

## Pruebas para el usuario en teléfonos reales
Al final del reporte, deja una lista corta (≤ 8 puntos) para iPhone Safari, un iPad y Samsung Internet reales. Que sean cosas que el navegador integrado no puede comprobar, por ejemplo:
- el teclado se abre solo al colocar el pin;
- el toque no hace zoom de página, no abre la lupa ni el menú de selección;
- el pin queda bajo el dedo;
- al girar el iPad, el pin conserva su lugar.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3a.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Pruebas para teléfonos reales · Preguntas para el Paso 3b. Al final, propón un mensaje de commit de una línea con el formato `v. 3.142: …` (el mensaje del commit es el único registro de cambios).

No hagas commits.
