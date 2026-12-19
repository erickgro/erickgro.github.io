Eres el implementador del **Paso 3d-2b** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Tu mensaje final debe ser sencillo: qué cambió y qué probar.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra, sobre todo la regla de **pruebas manuales**.
   - Los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`.
   - Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`, §1 y §8 (el apartado de Reels en escritorio).
3. `drafts/pines-reporte-paso-3d2.md`: lo que hizo el paso anterior (v3.151, ya en el commit `52b1a70`). Este paso lo corrige y completa.
4. El código de hoy:
   - `js/pins.js`: `RR.PinLayer` (la lista `leaving` y `shown`, `dropOf`, la prop `api`), `RR.usePinFocus` (`selN`, `hoverN`, `jumpTo`), `RR.PinBadge`, `RR.pinNear`, `RR.PIN_WINDOW`.
   - `js/screens/main.js`: `ScrubMarks`, `Player` (`updateNear`, el bucle `tick` / `setNearSig`, `layerPins`, `showPins`), `RR.MainScreen` (`reelPinMode`).
   - `js/ui.js`: `RR.TimeBadge`. `js/screens/changes.js`: las tarjetas que usan `RR.PinBadge` y `RR.TimeBadge`.
   - `css/theme.css`: reglas `.rr-pin-layer.is-fade`, `.is-leaving`, `.is-playing`, `--near`, `--k`, y las de las marcas.

## Objetivo
Pulir los pines de **Reels en escritorio** (≥ 900 px: ordenador e iPad) con lo que el usuario vio al probar la v3.151.
Fuera de alcance: el teléfono (< 900 px) y Diseño **no cambian** su comportamiento (Diseño será el 3d-3). Si cambias un componente
compartido (`RR.TimeBadge`, `RR.PinBadge`), comprueba que el teléfono y Diseño se siguen viendo bien.

## Cambios confirmados por el usuario (no los reabras)

### 1. Fundido también para el pin seleccionado (y en hover)
- Hoy el pin seleccionado (`.is-on`) o con hover (`.is-hover`) **aparece y desaparece de golpe** al entrar o salir de su ventana de ±1 s.
  Todos los pines deben entrar y salir con el mismo fundido suave.
- Pista del orquestador (compruébala, no la des por cierta): en `dropOf`, un pin que se va (`p.leaving`) se dibuja como `<span>` en lugar de
  `<button>`, así que es **otro elemento** que nace ya con `opacity: 0` y la transición no se ve. Los pines normales casi no lo notan porque
  `--near` ya es ~0 en el borde de la ventana, pero el seleccionado ignora `--near` y salta de 1 a 0.
- El seleccionado sigue sin perder opacidad por `--near` mientras está dentro de su ventana (así es hoy); solo cambia que entre y salga con fundido.

### 2. Tamaño normal al reproducir
- Quita la reducción de tamaño al reproducir (`scale: .75; translate: 0 5px`). Los pines enviados mantienen su tamaño normal siempre.
- Se queda la transparencia que tienen hoy al reproducir (`--k: .65` multiplicado por `--near`). Actualiza el comentario del CSS y `DECISIONS.md` §8.

### 3. Quitar la selección
Hoy, una vez seleccionado un pin (en el video, en la etiqueta de la tarjeta o en la marca), la única forma de quitar la selección es seleccionar otro.
- **Volver a pulsar lo seleccionado lo deselecciona**: el mismo pin, su etiqueta "Punto N · 0:04" o su marca. Al deseleccionar no se mueve el video.
- **Esc** quita la selección. Si hay una caja abierta, Esc hace lo que hace hoy (cierra / descarta la caja) y no toca la selección; un segundo Esc ya la quita.
- Nada más la quita (ni reproducir ni hacer clic en el video, que reproduce / pausa).
- Accesibilidad: los botones seleccionables llevan `aria-pressed` según su estado.

### 4. Varios pines en el mismo momento: una sola marca (se queda)
Es intencional y se queda como está: marcas a menos de 10 px se agrupan en un solo botón, y cada clic pasa al siguiente punto del grupo.
Con el cambio 3: en un grupo, el clic sobre la marca sigue recorriendo los puntos; la selección se quita con Esc o pulsando la etiqueta o el pin seleccionado.

### 5. Marcas para los comentarios con segundo (sin pin)
- Los comentarios enviados que tienen `time` y **no** tienen pin también tienen marca en la línea de tiempo.
- Aspecto: se distinguen de las de pin a simple vista pero con la misma familia visual (por ejemplo, un aro hueco del mismo gris en lugar de un círculo lleno). Mismo tamaño de zona de clic, misma regla de "el más cercano gana" y agrupación con cualquier otra marca cercana (pin o comentario); al recorrer un grupo, el orden es por segundo y después por número.
- Etiqueta accesible: "Comentario, segundo 0:12".
- Clic (o Enter): salta a ese segundo en pausa y **selecciona su tarjeta** (con el mismo anillo de selección que la etiqueta de un pin) y la desplaza a la vista si hace falta. No abre caja ni muestra nada sobre el video. Volver a pulsar la deselecciona (cambio 3).
- "Mostrar puntos" solo afecta a los pines: las marcas de comentario nunca se ven tachadas ni tenues por ese interruptor.
- La etiqueta de segundo de la tarjeta (`RR.TimeBadge`, "0:12") tiene **el mismo estilo de interacción** que la etiqueta de pin: estados normal, hover (anillo tenue) y seleccionada (anillo firme), y hover cruzado con su marca (pasar el ratón por la marca marca la etiqueta y al revés). Su clic hace lo mismo que el de su marca.
- La selección es **una sola** para pines y comentarios: seleccionar un comentario quita la del pin y al revés. Hoy `RR.usePinFocus` trabaja con el número de pin; amplíala sin romper Diseño ni el teléfono (por ejemplo, una clave que sea el número de pin o el id del comentario). Explica en el reporte cómo lo hiciste.

### 6. Con "Mostrar puntos" apagado, la tarjeta también lo enciende
Al pulsar el número / la etiqueta de un pin en una tarjeta con el interruptor apagado, el interruptor se enciende solo y aparece el pin (la misma regla que ya tiene la marca).

### 7. Un pin que parpadea
- El usuario grabó un video: con varios pines cerca en el tiempo, el **pin n.º 5 desaparece una fracción de segundo** y vuelve, mientras el video se reproduce o se mueve la barra. No pasa siempre. Sospecha que tiene que ver con pines cercanos.
- Encuentra la causa antes de cambiar nada. Hipótesis del orquestador (comprueba cada una):
  - un pin que sale y vuelve a entrar en su ventana (o en `leaving`) cambia de `<button>` a `<span>` y otra vez a `<button>`: un elemento nuevo vuelve a arrancar la animación `rr-pin-fade` desde opacidad 0;
  - el ancla nace con `visibility: hidden` hasta medirse: si un pin se vuelve a montar, queda oculto un fotograma;
  - `layerPins` usa `currentTime` del render, mientras `setNearSig` usa el del fotograma: pueden no coincidir justo en el borde de ±1 s y hacer que un pin entre y salga;
  - `useEffect` de `leaving` depende de `[pins]`, que es un arreglo nuevo en cada render.
- Para encontrarla: en el navegador, crea 4–6 pines a 0,3–1 s unos de otros y registra con un `MutationObserver` cada vez que un `.rr-pin-drop` se monta o desmonta mientras el video corre y al mover la barra. Lo correcto es que cada pin se monte una vez al entrar y se desmonte una vez al terminar su fundido.
- El arreglo debe valer también para el cambio 1 (probablemente es la misma raíz). Que el pin conserve su elemento durante el fundido de salida.

### 8. Detalle
El comentario de `js/screens/main.js` encima de `pinsRef` todavía dice "±0.5 s": hoy es ±1 s (`RR.PIN_WINDOW`).

## Reglas que no cambian
- Señalar, mover, seleccionar o pulsar marcas **nunca** cambia puntos rojos ni contadores (DECISIONS §1).
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`.
- Pines y marcas conservan `data-space-plays` (Espacio sigue reproduciendo).
- No despaches en cada `pointermove` (cada guardado escribe en localStorage).
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`.
- Sube `RR.VERSION` en `js/data.js` a **v3.152** (y 0,1 más por cada corrección posterior). Comentarios según `AGENTS.md` (qué hace y por qué, sin historia).
- Actualiza `DECISIONS.md` §8 con las reglas nuevas (deseleccionar, marcas de comentario, tamaño al reproducir) y `AGENTS.md` si cambia algo que se rompe con facilidad.

## Verificación
- Mínima y automática (lo que el usuario no puede hacer a mano): el registro de montajes del cambio 7 antes y después del arreglo,
  `PC.check()` (maxPx 0, normal y `#canvas`), contadores iguales antes y después, consola sin errores, `PC.backup()` / `PC.restore()` y recargar.
  Si amplías `drafts/pines-check.js` (por ejemplo con el registro de montajes), déjalo documentado en el archivo. Máximo 2 capturas pequeñas.
- Deja una lista en **lenguaje muy sencillo** en `drafts/pines-pruebas-paso-3d2b.md`, **numerada y sin columna de ✅/❌**. El usuario contestará en el chat con los números que fallen.
  - Cada prueba dice qué hacer, qué debe pasar y su prioridad: Vital, Alta, Media u Opcional.
  - Cubre los cambios 1 a 7, y que el teléfono y Diseño siguen igual.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-3d2b-notas.md` lo leído, lo hecho y lo que falta.

Orden de trabajo:
1. El parpadeo y el fundido del seleccionado (cambios 7 y 1).
2. Tamaño normal al reproducir (2) y el detalle (8).
3. Quitar la selección (3) y la tarjeta que enciende "Mostrar puntos" (6).
4. Marcas de comentario y estilo de la etiqueta de segundo (5).

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3d2b.md`, con **≤ 60 líneas** y estas secciones:
- Qué se hizo
- Archivos
- Decisiones/desviaciones
- Verificación
- No comprobado
- Preguntas

Incluye la causa del parpadeo en una o dos frases. Al final, propón un mensaje de commit de una línea con el formato `v. 3.152: …`. Usa la versión final si hubo correcciones.

No hagas commits.
