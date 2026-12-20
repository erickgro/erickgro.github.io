Eres el implementador del **Paso 4c** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.**

## Contexto
- Los pines están terminados en escritorio, iPad y teléfono. El Paso 4b (v4.2) añadió un **demo de portafolio** aislado (`#demo`, `js/demo-detections.js`, enganches `PORTFOLIO-DEMO`), que no es parte del producto.
- El usuario quiere simplificar cómo se comenta un **reel en escritorio** (layout ≥ 900 px: computadora e iPad en horizontal). Son 8 cambios repartidos en dos pasos:
  **este paso (4c) hace los cambios 1–4**; el 4d hará después: etiqueta al pasar el ratón sobre un pin, globo de editar/eliminar para pines enviados, pulso al ir desde la tarjeta,
  etiquetas sobre los puntitos de la línea de tiempo, estado "Cambios solicitados · N" en lugar de "Aprobar reel" y separar los puntitos de la barra. **No hagas nada del 4d.**
- **Diseño no cambia en este paso** (su botón "Señalar en el diseño" se queda; se tratará en otro paso). El teléfono tampoco cambia.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** (sobre todo la de **pruebas manuales**) y lee "Decisiones tras el Paso 4b".
   - `js/screens/*.js`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md` §8: "Reels on desktop" completo (incluye el modo "Señalar en el video", el clic sobre el video, la caja junto al punto y pantalla completa).
3. El código de hoy: en `js/screens/main.js`, `Player` (`pick`, `fullscreen`, `isFs`, `layerPins`, `showPins` / `togglePins`, el aviso `rr-aim-banner`), `PlayerControls` y,
   en `RR.MainScreen`, `startAim` / `stopAim` y lo que se pasa como `pinMode`; en `js/pins.js`, `RR.AimButton`, `RR.PointBox`, `RR.placeReelDraft`, `RR.PinLayer`;
   en `js/screens/changes.js`, la casilla de tiempo "En 0:00" del cuadro general (`tsOn`, `shownTime`); `RR.REEL_PIN_WORDS` en `js/data.js`.

## Cambios a hacer (solo reels, layout de escritorio)

### 1. Un clic sobre el video siempre significa "comentar aquí"
- Quita el botón "Señalar en el video" del panel derecho y el modo que activa: el borde resaltado del video, el aviso "Haz clic sobre lo que quieres cambiar · Esc para salir" y el botón equivalente de pantalla completa.
  Quita también lo que solo servía a ese modo (palabras de `RR.REEL_PIN_WORDS`, estilos, foco que volvía al botón) si nadie más lo usa. `RR.AimButton` sigue existiendo para Diseño.
- Sobre la imagen del video el cursor es siempre el ícono de pin (propón cómo: cursor SVG con el mismo dibujo del pin y su punta como punto activo). En las franjas vacías alrededor de la imagen, cursor normal y el clic no hace nada.
- **Clic con el video en reproducción:** pausa y coloca el pin en ese punto, en una sola acción. **Clic en pausa:** coloca el pin. **Clic sobre un pin existente:** lo selecciona como hoy, nunca crea uno nuevo.
- Un clic sobre el video **nunca** reproduce. Reproducir/pausar: solo el botón Play y la barra espaciadora (como hoy).
- **Ya hay un pin nuevo con su caja abierta (sin enviar) y se hace clic en otro lugar** (decisión del usuario): si la caja **no tiene texto ni etiquetas**, el pin se mueve al nuevo punto
  (mismo número; hoy `RR.placeReelDraft` ya mueve). Si **tiene** texto o etiquetas, no se crea ni se mueve nada: la caja parpadea (el `flash` que ya existe) para recordar enviarla o cerrarla con la X.
- Con un pin seleccionado, el clic en otra parte del video crea el pin nuevo (y suelta la selección). Esc sigue soltando la selección / cerrando la caja vacía como hoy.
- Los controles (barra de tiempo, volumen, pantalla completa, botón de pines) y una franja alrededor de ellos **no** crean pines. Comprueba que un arrastre en la barra que termina sobre el video tampoco crea un pin.
- iPad en horizontal usa este mismo layout: un toque en el video = pin, y el toque debe seguir llamando a `RR.primeKeyboard()` dentro del gesto (no lo quites).
- Arrastrar un pin, las flechas del teclado y los puntitos de la línea de tiempo funcionan igual que hoy.
- **Pantalla completa:** también ahí el clic = pin, con su caja junto al punto, y con **nuestros controles** visibles (Play, barra, volumen, salir de pantalla completa).
  Hoy el marco (`boxRef`) es el elemento en pantalla completa cuando el reel acepta cambios: asegúrate de que la caja del punto y los controles queden **dentro** de ese elemento. Si el navegador no lo permite en algún caso
  (por ejemplo `<video>` nativo en iPhone), no lo fuerces y anótalo.
- Donde el reel no acepta cambios (`RR.reelTakesPins` falso: semana enviada, "se rehará", aprobado sin cambios), el clic sobre el video no hace nada y el cursor es el normal.

### 2. Botón "Eliminar" del globo
- En la caja de un **pin nuevo** (sin enviar), quita "Eliminar": quedan solo la X y "Enviar cambio". La X sigue descartando el pin.
- No toques nada de los pines ya enviados (sus opciones de editar/eliminar son del 4d). Si `RR.PointBox` también lo usa Diseño, el cambio vale para los dos (es el mismo componente, y un pin nuevo de Diseño tampoco lo necesita); dilo en el plan.

### 3. Pausar al escribir un comentario general
- Al enfocar "Escribe tu comentario" (cuadro general del panel), el video se pausa y el tiempo de la casilla "En 0:00" queda fijo en ese instante. **No actives la casilla** si está desactivada.
  Hoy el tiempo sigue avanzando mientras se escribe. No cambies nada más de la casilla.

### 4. Visibilidad de los pines
- **En reproducción:** los pines sobre el video se ocultan solos; los puntitos de la línea de tiempo siguen visibles. **En pausa:** se muestran los del cuadro actual, como hoy (±0,5 s, `RR.pinNear`).
  El pin nuevo con su caja abierta no se oculta (el clic ya pausó el video). Decide y propón qué pasa con un pin seleccionado al dar Play (recomendado: se oculta como los demás y sigue seleccionado).
- Sustituye el botón de pines junto al volumen por un **ojo / ojo tachado** (Font Awesome ya está cargado: `eye` / `eye-slash`; comprueba que el ícono exista en el set que usa `Icon`),
  con tooltip y `aria-label` "Ocultar puntos" / "Mostrar puntos" según el estado y `aria-pressed`. Solo aparece cuando hay al menos un pin (como hoy). Su estado debe verse claro (propón el estilo activo/inactivo).
- Las reglas que hoy vuelven a encender "Mostrar puntos" (al enviar un pin, al saltar desde una tarjeta) se mantienen.

### Demo de portafolio (`#demo`)
- El demo dibujaba recuadros solo durante el modo "Señalar". Sin ese modo, con `#demo` los recuadros deben aparecer al pasar el ratón sobre el video **en pausa** (no en reproducción).
  Cambia solo `js/demo-detections.js` y, si hace falta, el enganche marcado `PORTFOLIO-DEMO` en `Player` (pasa una prop genérica en lugar de `aiming`). No añadas enganches nuevos sin decirlo.

## Reglas que no cambian
- Señalar nunca es decidir: puntos rojos y contadores no cambian hasta enviar (DECISIONS §1). Un pin = coordenadas 0–1 del archivo original y su punta (`RR.mediaMap` / `RR.toMedia`), con `t` y `frame`.
- No toques el workaround del canvas de Samsung (`#canvas`: el clic se mide sobre el canvas con el tamaño del video), `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`.
- El giro del iPad (DECISIONS §8 "iPad: turning the screen") debe seguir conservando punto y texto.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Comentarios según `AGENTS.md` (qué hace y por qué, sin historia).
- Actualiza `DECISIONS.md` §8 "Reels on desktop" (el modo "Señalar en el video" desaparece; el clic sobre el video ahora crea el pin; pausa al escribir; ojo; pines ocultos al reproducir) y la sección de pins de `AGENTS.md` donde hable del modo.
- Sube `RR.VERSION` en `js/data.js` a **v4.3** (y 0,1 más por cada corrección posterior).

## Verificación
- Mínima y automática (lo que el usuario no puede hacer a mano): `PC.backup()` antes y `PC.restore()` al final; un clic simulado sobre el video en reproducción pausa y guarda el pin con `t` = tiempo pausado
  y `PC.check()` en maxPx 0 (normal y `#canvas`); clic sobre la barra de tiempo y sobre los controles no crea pin; con texto en la caja, otro clic no mueve el pin; enfocar el cuadro general pausa y deja la casilla como estaba;
  contadores iguales tras señalar (`PC.counts()`); consola sin errores. Máximo 2 capturas pequeñas.
- Deja las pruebas en `drafts/pines-pruebas-paso-4c.md`, en lenguaje muy sencillo y **en tabla** numerada: **#, Prioridad, Qué hacer, Qué debe pasar** (Vital, Alta, Media u Opcional; sin columna ✅/❌).
  Incluye: clic en reproducción y en pausa, clic sobre un pin, clic con caja vacía y con texto, controles sin pines, pantalla completa (clic, caja y controles), iPad en horizontal (toque y teclado),
  la caja sin "Eliminar", pausa al escribir sin activar la casilla, pines ocultos al reproducir, el ojo, Diseño sin cambios y `#demo`.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4c-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4c.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.3: …` (usa la versión final si hubo correcciones).

No hagas commits.
