Eres el implementador del **Paso 4c-2** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.**

## Contexto
- El Paso 4c (v4.3) hizo que en un reel de escritorio un clic sobre el video = pin (pausa y coloca), quitó el modo "Señalar en el video", puso la caja del punto dentro de la pantalla completa, quitó "Eliminar" del globo de un pin nuevo, pausa al escribir y oculta los pines al reproducir (botón de ojo).
- **Este paso es de estilo y movimiento** de los pines y de su caja. No agrega funciones del 4d (etiqueta al pasar el ratón, globo editar/eliminar de pines enviados, pulso desde la tarjeta, etiquetas de los puntitos, "Cambios solicitados · N", separar los puntitos de la barra). **No hagas nada del 4d.**
- Alcance (decisión del usuario): el **dibujo nuevo del pin vale en todas partes** (Reels y Diseño; escritorio, iPad y teléfono), porque es un solo componente (`RR.PinLayer`). El cursor nuevo aplica donde hay ratón.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`: **Reglas de economía** (sobre todo la de pruebas manuales) y "Decisiones tras el Paso 4c".
   - `js/screens/*.js`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md` §8: "Reels on desktop", "Designs on desktop" y "Phones, step 3e" (lo que hable del dibujo de los pines).
3. El código de hoy: en `css/theme.css`, el bloque de pines (`grep -n "rr-pin" css/theme.css`: `.rr-pin-drop`, estados `is-new` / `is-on` / `is-hover` / `is-dim`, gota invertida `data-inv`, `is-move`), el cursor `.rr-reel-box.is-pinning` y el de Diseño en modo "Señalar", `.rr-ctx` y `.rr-ctx-x`;
   en `js/pins.js`, `RR.PinLayer` (arrastre, `api`), `RR.PointBox` y `RR.placeReelDraft` / `RR.placeDesignDraft`; en `js/screens/main.js`, `pick` y `boxBusy` de `Player` / `RR.MainScreen`.

## Cambios a hacer

### 1. Cursor para colocar pines (reemplaza el de hoy)
- Pin en gota liso, **sin hueco interior y sin número**. Visible ~15 px de ancho × ~20 px de alto en un lienzo de 24×24 (que se sienta del tamaño de la flecha del sistema, apenas más alto).
- Relleno `#FFFFFF`; contorno 1 px a 1x (2 px en la versión 2x), `rgba(0,0,0,0.85)`, uniones redondeadas.
- Sombra dentro de la imagen, estilo cursor de macOS: desplazamiento vertical 1 px, desenfoque 2 px, `rgba(0,0,0,0.35)` (en SVG: `feDropShadow` o `feGaussianBlur`; deja espacio en el lienzo para que no se corte).
- Punto activo (hotspot): **exactamente en la punta inferior**. Comprueba que el pin cae donde está la punta del cursor (`PC.check()` maxPx 0 tras un clic en una coordenada conocida).
- Cursor **nativo de CSS** (`cursor: url(...) x y, crosshair`), nunca un elemento que sigue al ratón. Versión 1x (24×24) y 2x (48×48) con `image-set(...)` con y sin prefijo `-webkit-`, y `crosshair` de respaldo
  (nota: `image-set` en `cursor` no funciona en todos los navegadores; deja primero una línea `cursor: url(1x) x y, crosshair` y luego las de `image-set`, para que quien no lo entienda se quede con la 1x).
- Puedes usar SVG en `data:` o archivos en `assets/` (propón cuál). El mismo cursor con o sin caja abierta, en Reels (`.is-pinning`) y en Diseño (modo "Señalar en el diseño").

### 2. Pines ya colocados (todas las pantallas)
- **Quitar** el halo verde translúcido del pin nuevo y el contorno negro grueso actual.
- **Inactivo:** relleno blanco, número oscuro `#111`, mismo tamaño de hoy; línea exterior de 1 px `rgba(0,0,0,0.55)`;
  sombra `filter: drop-shadow(0 1px 2px rgba(0,0,0,0.35)) drop-shadow(0 2px 6px rgba(0,0,0,0.25))`.
- **Activo** (el pin con la caja abierta, es decir el pin nuevo; y también el pin enviado seleccionado, para que el 4d lo reutilice; propón si `is-hover` cambia algo):
  relleno **verde de la marca** (`--selected`, hoy #00C149) con **número oscuro** (decisión del usuario: el blanco sobre ese verde da 2,4:1 y no cumple; el oscuro `--primary-fg` da 7,4:1, igual que "Enviar cambio").
  Borde doble: anillo blanco de 2 px por dentro y línea oscura de 1 px `rgba(0,0,0,0.6)` por fuera. Misma sombra que el inactivo. Escala **1.15**, con transición de 150 ms ease-out.
- La escala debe crecer **desde la punta** (la punta sigue en el punto marcado). Cuida la gota invertida (`data-inv`), el modo atenuado (`is-dim`) y la aparición/desaparición (`is-fade`, `is-leaving`).
- Ojo: la gota es un cuadrado girado -45° con `border-radius`; un `border` o `box-shadow` sigue esa forma, pero `filter: drop-shadow` aplica a todo: comprueba que el borde doble se ve igual en la gota normal y en la invertida.
- Área de clic de al menos 24×24 px aunque el dibujo sea menor (hoy hay un `::before` de 44 px: consérvalo).
- Cursor `grab` sobre un pin que se puede mover y `grabbing` mientras se arrastra (comprueba que `grabbing` se ve durante todo el arrastre, no solo con `:active`). El arrastre que existe no cambia.
- Las marcas de la línea de tiempo del pin nuevo (`.rr-tick.is-pin.is-new` en el teléfono y los puntitos de escritorio) pierden el halo también si lo tienen, para que todo se vea igual.

### 3. Mover el pin con un clic (cambio de regla, decisión del usuario)
- Con la caja de un pin nuevo abierta, un clic en otra parte del video **mueve el pin y su caja, con o sin texto**: el texto y las etiquetas se conservan. Ya no parpadea ni se bloquea (`boxBusy` y su `flash` dejan de usarse para esto; quita lo que quede sin uso).
  Si el video estaba en reproducción, el clic pausa y el pin toma el nuevo `t` / `frame` (mismo número). La X sigue descartando y Esc sigue cerrando como hoy (Esc con texto: no cambies su regla actual).
- **Animación:** el pin y su caja van de la posición anterior a la nueva en **180 ms ease-out**, en lugar de reaparecer de golpe. Solo para el movimiento por clic: al **arrastrar** el pin sigue al puntero sin animación.
- Aplica la misma regla en Diseño (modo "Señalar en el diseño", `RR.placeDesignDraft`) si sale del mismo código; si no, dilo en el plan.
- En el teléfono no cambia nada de este punto (allí no hay caja junto al pin).

### 4. Otros
- **Foco tras arrastrar:** al soltar el pin nuevo después de arrastrarlo, el cursor queda en su caja listo para escribir (hoy hay que volver a hacer clic). En iPad, si el foco tras soltar no abre el teclado, usa `RR.primeKeyboard` / `RR.takeKeyboard` dentro del gesto (lee su nota en `js/ui.js`). Un clic sin arrastre sobre el pin sigue como hoy.
- **La X de la caja** (`.rr-ctx-x`) se ve muy pequeña y desalineada. Hazla consistente con los demás botones de ícono de la app (mismo tamaño de ícono y color que `IconButton`), centrada con la primera línea del título de la caja; área de clic de 44 px como hoy.
- **Transición al abrir la caja**, como Figma (el orquestador midió el video de referencia cuadro a cuadro): el pin aparece **de golpe**; la caja entra en ~**160 ms ease-out**,
  de `opacity: 0; scale: ~0.4` a `1`, con el origen de la escala en el lado del pin (si la caja está a la derecha del pin, crece desde su borde izquierdo; respeta el lado y la altura que `RR.PointBox` ya calcula). Vale al crear el pin y al reabrir la caja.
  No la repitas al mover la caja (eso es la animación del punto 3) ni al escribir. Con `prefers-reduced-motion: reduce`, sin animación.

## Reglas que no cambian
- Señalar nunca es decidir: puntos rojos y contadores no cambian hasta enviar (DECISIONS §1). Un pin = coordenadas 0–1 del archivo original y su **punta** (`RR.mediaMap` / `RR.toMedia`), con `t` y `frame` en reels.
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard` (solo úsalos).
- `RR.PinLayer`: un pin que se mueve se dibuja desde una copia local hasta que el guardado coincide (no guardar en cada movimiento); la lista `leaving` se arma al renderizar y el mismo `<button>` sirve al pin que se desvanece (ver `AGENTS.md`). Comprueba los montajes con `PC.mounts()`.
- `RR.PointBox` sigue a la imagen con zoom vigilando los cambios de estilo del escenario, ignorando los suyos y los de los pines: si agregas transiciones o estilos en línea, que no despierten ese bucle.
- El giro del iPad (DECISIONS §8) debe seguir conservando punto y texto. El demo `#demo` usa los mismos pines: debe seguir funcionando (no lo cambies salvo lo necesario).
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Comentarios según `AGENTS.md` (qué hace y por qué, sin historia).
- Actualiza `DECISIONS.md` §8 (dibujo de los pines, cursor, mover con texto, animaciones, foco tras arrastrar) y `AGENTS.md` donde hable de eso.
- Sube `RR.VERSION` en `js/data.js` a **v4.4** (y 0,1 más por cada corrección posterior).

## Verificación
- Mínima y automática: `PC.backup()` antes y `PC.restore()` al final; clic en una coordenada conocida → `PC.check()` maxPx 0 (normal y `#canvas`) con el cursor nuevo; clic con texto en la caja → el pin se mueve, conserva número y texto, y `t` es el del clic;
  `PC.mounts()` sin remontajes al mover; medir que la animación dura ~180 ms y que el arrastre no anima; tras soltar un arrastre, `document.activeElement` es el campo de la caja; contadores iguales (`PC.counts()`); consola sin errores.
  Calcula y anota el contraste del número sobre el pin activo. Máximo 2 capturas pequeñas.
- Deja las pruebas en `drafts/pines-pruebas-paso-4c-2.md`, en lenguaje muy sencillo y **en tabla** numerada: **#, Prioridad, Qué hacer, Qué debe pasar** (Vital, Alta, Media u Opcional; sin columna ✅/❌).
  Incluye: cursor (forma, nitidez en pantalla retina, que la punta marca el lugar), pin inactivo / activo / seleccionado / invertido junto al borde de arriba, Diseño, teléfono, `grab` / `grabbing`,
  mover con un clic con y sin texto (animado), arrastrar y escribir sin otro clic (computadora e iPad), la X, la entrada de la caja, y `prefers-reduced-motion`.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4c-2-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4c-2.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.4: …` (usa la versión final si hubo correcciones).

No hagas commits.
