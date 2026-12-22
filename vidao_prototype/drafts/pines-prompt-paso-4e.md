Eres el implementador del **Paso 4e** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN. Es el **último paso** del milestone.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.**

## Contexto
- La app va en v4.23 (commit `c6acd87`). En Reels de escritorio, un clic sobre el video ya comenta, y un pin enviado tiene etiqueta al pasar el ratón, globo con Editar / Eliminar y pulso.
- **Este paso hace que Diseño › Por aprobar en escritorio (≥ 900 px, también iPad horizontal) se comporte igual que Reels**, menos todo lo del tiempo (puntitos, barra, reproducir, escenas).
- El teléfono y el iPad vertical **no cambian**.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`: **Reglas de economía** y "Alcance del Paso 4e".
   - `js/screens/*.js`, `js/pins.js`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-300`. Nunca los leas completos.
2. `AGENTS.md` completo, y de `DECISIONS.md` §8: "Designs on desktop", "Pin look, cursor and motion", "A sent pin…", "Marks row… lit card and Con cambios" y "Player keys…".
3. `js/screens/design.js`: `SwipeImage`, `ReviewBar`, `DesignReview` (modo, caja, `pick`, `pinApi`, botón de puntos) y `DesignChanges` (solo `panel`).
4. El modelo a seguir, en `js/screens/main.js`: `sentBoxFor`, `globeN`, `openGlobe`, el `tip` y el pulso de `Player`, y `usePlayerKeys`. En `js/pins.js`: `RR.PointBox`, `RR.usePinFocus`, `RR.AimButton`.

## Cambios a hacer (solo escritorio)

### 1. Clic = comentar, sin modo "Señalar en el diseño"
- Desaparecen el botón, el marco blanco, el aviso de arriba y su Esc. Mientras el diseño acepte cambios (`editable`), **un clic sin arrastrar sobre la imagen pone el punto** y abre su caja, también con zoom. El cursor de gota se ve sobre la imagen siempre que se pueda comentar (también con zoom); mientras se arrastra la imagen, `grabbing`.
- **Arrastrar sigue igual:** pasa al diseño siguiente o anterior, o mueve la imagen con zoom. El zoom sigue en su botón +/− y con dos dedos en iPad; ninguno de esos gestos pone un punto.
- Con la caja abierta, **otro clic mueve el punto** (180 ms, con o sin texto), como en Reels. Ojo: hoy la caja vacía se cierra con cualquier `pointerdown` fuera; la imagen debe quedar exenta (en Reels lo está), o la caja se cerraría y volvería a abrirse.
- Un clic en las bandas vacías alrededor de la imagen no pone punto: suelta la selección y cierra el globo y la caja vacía. Hoy `pick` ahí no hace nada; cuida que siga soltando la selección.
- Un diseño que no acepta cambios (se rehará, o aprobado sin cambios) sigue como hoy: el clic hace zoom.
- iPad: el toque llama a `RR.primeKeyboard()` dentro del gesto, como hoy.
- El foco ya no puede volver al botón al cerrar o enviar la caja: haz lo mismo que Reels.
- Borra lo que quede sin uso: `RR.AimButton`, sus estilos, `RR.DESIGN_WORDS.aim*`, el estado `aiming` y la prop `aim`. Comprueba con `grep` que nadie más los usa.

### 2. Pin enviado: etiqueta, globo y pulso
Con `RR.PointBox` (modos `'tip'` y `'sent'`), **sin componentes nuevos** y con las mismas reglas de Reels:
- **Etiqueta** al pasar el ratón: icono + número y el texto en 2 líneas como máximo. Solo ratón. Sigue al pin mientras se arrastra.
- **Globo** al hacer clic: selecciona el pin y muestra su texto, con **Editar** (en el mismo globo) y **Eliminar** (el diálogo que ya tiene el panel) si `editable`. No se abre encima de una caja con texto. Esc: edición → globo → selección, un paso cada vez.
- Editar guarda con `D_UPDATE_COMMENT` y no debe perder el pin ni las respuestas. Eliminar pasa por la acción del propio panel (`RR.panelApi`, que hoy solo registra Reels): registra también el panel de Diseño, con una clave que no pueda chocar con la de un reel.
- Con zoom, el globo sigue al pin; si el punto sale de la vista, se queda en la orilla sin flecha, como la caja (`boxPoint` con `{ out: true }`).
- **Pulso** del pin al hacer clic en la insignia de su tarjeta (`jumpTo(n, true)`).
- La etiqueta y el pulso viven hoy dentro de `Player`. Si los necesitas igual, sácalos a un hook compartido en `js/pins.js` en vez de copiarlos, sin cambiar nada de lo que hace Reels.

### 3. Tarjeta y estado
- Al pasar el ratón por un pin se resalta **la tarjeta entera** (`.rr-cm.is-hl`), no solo su insignia.
- **"Con cambios · N"** en el encabezado, donde estaba "Aprobar diseño", cuando el diseño tiene cambios y no está aprobado ni descartado. Mismo estilo y texto que Reels (`RR.REEL_PIN_WORDS.changesRequested`, `.rr-desk-requested`). Es **solo informativo**: no toca puntos rojos ni conteos (§1), y la papelera sigue oculta ahí.

### 4. Botón de puntos y tecla P
- El botón usa el **icono tachado** cuando los puntos están ocultos (`pinsOnIcon` / `pinsOffIcon`), con el mismo aspecto apagado que en Reels de escritorio. Al ocultarlos se cierran la etiqueta y el globo.
- Tecla **P** = ese botón, con sus mismas condiciones, y `data-tip-keys` en su tooltip. No actúa al escribir, con un diálogo abierto ni con Cmd / Ctrl / Alt / Shift.
- **Cuidado al reutilizar `usePlayerKeys`:** su `keyup` también anula Espacio en los botones pulsados con el ratón. En Diseño no hay nada que reproducir, así que Espacio, K, M y F deben quedar exactamente como hoy.

### 5. Demo de portafolio
`RR.DemoLayer` recibe `aiming`: sin el modo, debe dibujar el recuadro al pasar el ratón mientras se pueda comentar. Mira cómo lo recibe Reels. Cambia solo lo necesario y mantén las marcas `PORTFOLIO-DEMO`.

## Reglas que no cambian
- Señalar, mover o seleccionar nunca es decidir (DECISIONS §1); solo enviar.
- El aviso "¿Salir sin enviar tu cambio?" y los giros del iPad (`RR.designTurn`, `RR.designReviewId`, borradores escritos en vivo) siguen igual.
- "Mostrar puntos" de Diseño sigue aparte del de Reels (`RR.designPrefs`).
- Nada debe remontar pines (`PC.mounts()`). El observador de `PointBox` sigue ignorando todo `.rr-ctx` y los pines: ahora puede haber etiqueta y caja a la vez **con zoom**, el caso donde dos capas podrían despertarse sin parar.
- No toques el canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Tooltips con `data-tip`, sin `title` nuevos. Comentarios según `AGENTS.md`.
- Reescribe en `DECISIONS.md` §8 "Designs on desktop" (y las menciones a "Señalar en el diseño" en otras partes) y en `AGENTS.md` lo que deje de ser cierto. Describe el estado actual, sin historia.
- Sube `RR.VERSION` a **v4.24** y 0,1 más por cada corrección posterior.
- El repositorio es **público**: no añadas material del cliente.

## Verificación
- Mínima y automática: `node --check`; `PC.backup()` / `PC.restore()`; `PC.check()` (el punto cae en la punta del cursor, con y sin zoom); `PC.mounts()` sin altas ni bajas al pasar el ratón, abrir el globo o editar; con zoom y etiqueta + caja a la vez, ninguna capa sigue trabajando en reposo; puntos rojos y conteos iguales antes y después de poner, mover y seleccionar; Reels sigue igual si sacaste hooks compartidos; consola sin errores. Máximo 2 capturas pequeñas.
- Pruebas en `drafts/pines-pruebas-paso-4e.md`, en lenguaje muy sencillo y **en tabla** numerada: **#, Prioridad, Qué hacer, Qué debe pasar** (sin columna ✅/❌). Incluye: clic, mover la caja con otro clic, arrastrar para cambiar de diseño, zoom, bandas vacías, etiqueta, globo (editar, eliminar, Esc), pulso, tarjeta resaltada, "Con cambios · N", botón y tecla P, salir con texto sin enviar, iPad y su giro, `#demo`, y un repaso corto de Reels.
- Si el usuario pide cambios después del reporte, **actualiza el reporte** y la versión.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4e-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4e.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.24: …`. En los mensajes al usuario, da los archivos que deba abrir como enlaces clicables.

No hagas commits.
