Eres el implementador del **Paso 3c** del milestone "Pines" del prototipo "Revisión de reels" (carpeta actual; sin build: React 18 + htm por CDN). **No hagas commits.** Responde en español.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra: los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo (los tres workarounds y las secciones "Pins" y "Comments") y `DECISIONS.md` §3 (teléfono / escritorio) y §8 (Pines, incluidos los apartados "step 3a" y "step 3b").
3. El layout de escritorio:
   - `js/app.js`:
     - `Sidebar`: ya es un riel de íconos de 64 px entre 900 y 1099 px, y se abre encima del contenido con un *scrim*. Es un buen modelo para el cajón.
     - `RR.SideCol`: la columna de la lista de Reels y de "Por aprobar" de Diseño, redimensionable, guardada en `rr.sideW`.
     - `RR.PanelWrap`: el panel derecho, guardado en `rr.panelW`.
     - El efecto "Keep the app the size of the visible screen", que pone `--app-h` / `--app-top` desde `visualViewport`.
   - `css/theme.css`: `.rr-side-col`, `.rr-side-slot`, `.rr-content`, `--rr-panel-w`, y la línea que usa `var(--app-h, 100%)`.
   - `RR.useDesktop` / `RR.DESKTOP_MIN` / `RR.isTouch` en `js/ui.js`. También `js/ui.js` usa `visualViewport` cerca de las líneas 674 y 706 (hojas y teclado): revisa que no dependan de `--app-h` en el escritorio.

## Objetivo
En el iPad (y en cualquier ventana de escritorio de 900 a ~1200 px), el diseño y el reel deben tener un **tamaño útil para el dedo**, también con el teclado abierto. Hoy:
- A 1024×768, en Diseño › Por aprobar, el diseño mide ~176 px de ancho y el reel de Reels › Semana ~208×370 px, porque la lista, el medio y el panel se reparten el ancho.
- Al abrir el teclado del iPad, toda la app se encoge (`--app-h` sigue a `visualViewport` en todos los layouts) y el video queda de ~40 px. Pasa justo al colocar un pin, porque el teclado se abre a propósito (`RR.primeKeyboard` / `RR.takeKeyboard`).

## Decisiones confirmadas por el usuario (no las reabras)
1. **Teclado abierto en el layout de escritorio (≥ 900 px): la app NO se encoge.**
   - En ≥ 900 px, `--app-h` conserva la altura de la ventana (sin teclado) y el teclado tapa la parte de abajo.
   - En el teléfono (< 900 px) todo sigue como hoy: `--app-h` sigue a `visualViewport`. Es el comportamiento correcto ahí y del que dependen el composer y las hojas.
   - Comprueba que el cuadro de texto de "Pedir cambios" (Reels) y el de los comentarios de Diseño quedan **arriba en el panel**, visibles por encima del teclado. Si alguno queda abajo, dilo en el reporte; no muevas componentes sin preguntar.
   - Cuidado con iOS: al enfocar un campo, Safari puede desplazar la página entera (`window.scrollY` / `visualViewport.offsetTop`). Si `--app-top` u otro código desplaza la app en el escritorio, revisa que no deje la app movida al cerrar el teclado. Anota en "No comprobado" lo que solo se pueda ver en un iPad real.
   - El cambio debe ir donde se fija `--app-h` (`js/app.js`), según el ancho (`RR.DESKTOP_MIN`) y no según `RR.isTouch`. Así, un portátil con pantalla táctil se comporta igual que uno sin ella.
2. **Ancho de 900 a ~1200 px: la lista se convierte en un cajón.**
   - En ese rango, la columna de la lista (`RR.SideCol`: días/semanas en Reels, diseños en "Por aprobar") se oculta, y un botón la abre **encima** del contenido, como el `Sidebar` en 900–1099 px.
   - El cajón se cierra con un *scrim*, con Esc y al elegir un elemento.
   - El medio gana ese ancho. Objetivo orientativo a 1024×768: diseño de ≥ 320 px de ancho, y el reel claramente más grande que hoy (mide antes y después).
   - En ≥ 1200 px **nada cambia**: la columna visible, su separador, `rr.sideW` y `rr.panelW` funcionan como hoy.
   - Elige tú el límite exacto (≈ 1200 px) y una sola constante. Explícalo en el reporte con medidas.
   - El botón del cajón debe mostrar que hay algo "Por aprobar" dentro (el punto rojo / contador de siempre, con `RR.needsDecision`; ver DECISIONS §1). No inventes un contador nuevo.
   - Cuida el separador del panel (`rr.panelW`, de 320 a 560 px): en 900–1200 px, el panel no debe volver a comerse el medio. Si hace falta, limita su ancho en ese rango sin cambiar el valor guardado.
3. **Arreglo pedido por el usuario (escritorio): el foco tras quitar un pin.**
   - Hoy, al colocar un punto el foco pasa al cuadro de texto (`pinTick`), y eso está bien. Pero si el usuario lo **quita** (✕ del chip "Punto N" o Esc) sin haber escrito nada, el cuadro de texto sigue con el foco. Entonces la **barra espaciadora ya no reproduce ni pausa** el reel, porque Espacio se ignora dentro de un campo (DECISIONS §8, Reels).
   - Corrígelo así: al quitar el punto sin enviar, si el cuadro de texto está **vacío**, suelta el foco (`blur`) para que Espacio vuelva a funcionar. Si ya hay texto, el foco se queda, porque la persona está escribiendo.
   - Aplica la misma regla en Diseño (escritorio) por coherencia, aunque ahí Espacio no hace nada.
   - Dónde mirar: el chip (`RR.PinChip` → `onPin(null)` en `js/screens/changes.js`, `onClearPin` en `js/screens/design.js`) y el Esc (`setReelPin(key, null)` en `RR.MainScreen`, `setNewPin(d.id, null)` en `DesignReview`). "Salir sin enviar" y "Deshacer" no cambian.

## Fuera de alcance
- Elementos detectados y recuadros (pasos 4 y 5).
- Cambiar la lógica de los pines, el modo "Marcar punto" del teléfono o los workarounds (canvas de Samsung, `RR.lockVideo`, `RR.primeKeyboard`).
- El layout del teléfono (< 900 px).
- Rediseñar el panel o la lista. Solo cambian dónde viven en 900–1200 px y el comportamiento con el teclado.

## Reglas del proyecto
- `RR.VERSION` en `js/data.js` pasa de `v3.143` a **`v3.144`**. No hay change log: no lo crees.
- Los comentarios siguen la sección "Comments" de `AGENTS.md`: estado actual y porqué, sin etiquetas de versión ni historia. Al cambiar el comentario de `Sidebar`, `RR.SideCol` o el efecto de `--app-h`, reescríbelo y no apiles uno nuevo encima.
- Los estilos nuevos van en `css/theme.css`. `css/tailwind.css` está precompilado: una clase que no esté ahí no hace nada.
- Reutiliza `js/ui.js` (botones, íconos, `RR.useBack` si el cajón debe cerrarse con Atrás).
- Actualiza `DECISIONS.md` §3 (o §8 si encaja mejor) con un apartado breve en inglés: iPad / ventanas de 900–1200 px (cajón de la lista, teclado que no encoge la app en ≥ 900 px, foco al quitar un pin). Actualiza `AGENTS.md` solo si cambia algo que otro deba saber.

## Banco de pruebas
- `drafts/pines-check.js` ya existe (`backup` / `restore` / `check` / `time` / `counts` / `mark` / `tips` / `tap` / `reel` / `quota` / `line`). Amplíalo y anota "paso 3c" junto a cada función nueva. Por ejemplo:
  - `PC.layout()`: anchos de la lista (o "cajón"), el medio (img o video visible) y el panel; `--app-h`; `innerHeight`.
  - `PC.kb(px)`: simula el teclado. El navegador integrado no abre uno, así que reduce la altura de la ventana o falsea `visualViewport.height` y dispara su evento `resize`. Explica en el reporte cómo lo simulaste.

## Verificación en el navegador integrado
Usa el servidor del usuario: http://127.0.0.1:5500/vidao_prototype/
- Muestra el panel del navegador antes de medir.
- `PC.backup()` al empezar y `PC.restore()` al final, que debe dar "restaurado idéntico". Recarga la página después de restaurar, para que el estado en memoria no vuelva a guardarse encima.
- Toma como máximo 4 capturas, a escala ≤ 0.5. Toma una captura pequeña antes del primer clic con coordenadas, y prefiere clics por `ref`.

Casos:
- **Ancho**: a 1024×768, 1100×800, 1199×800 y 1280×800, en Reels › Semana y en Diseño › Por aprobar. Mide la lista, el medio y el panel antes y después del cambio.
  - Abre y cierra el cajón con el botón, con el *scrim*, con Esc y eligiendo un día o un diseño.
  - El punto rojo del botón aparece si hay algo por aprobar.
  - En 1280 px, la columna y sus dos separadores funcionan como hoy (arrastrar, flechas, doble clic) y `rr.sideW` / `rr.panelW` no cambian.
- **Teclado simulado** a 1024×768 y a 820×1180 (teléfono):
  - En ≥ 900 px, `--app-h` y el tamaño del medio **no cambian** con el teclado.
  - En < 900 px, la app se encoge como hoy.
  - Coloca un pin con un toque simulado (`PC.tap`, con `RR.isTouch = true`): el pin queda bien (`PC.check()` con `maxPx ≤ 1`), el foco va al campo y el medio mantiene su tamaño.
- **Foco al quitar el pin** (escritorio, 1440 px, con ratón):
  - Reels: clic en el video → pin y foco al campo. Quita el pin con el ✕ del chip → el foco sale del campo → **Espacio reproduce**. Repite con Esc.
  - Con texto escrito, quitar el pin deja el foco en el campo.
  - Diseño: la misma regla.
- **Sin regresiones**:
  - Escritorio a 1440 px: pin en Reels (clic + pausa, Espacio, tarjeta → salto a `t`) y en Diseño (pin, zoom +/−).
  - Teléfono a 390 px: "Marcar punto" en Reels y en Diseño.
  - `PC.tips()` da el mismo píxel al pasar de 1440 a 1024, y luego a 820.
  - `PC.counts()` no cambia por abrir o cerrar el cajón.
- **Consola** sin errores.

## Si te acercas al límite de uso
Antes de quedarte sin margen, guarda en `drafts/pines-paso-3c-notas.md` lo leído, lo hecho y lo que falta, para que otra sesión siga sin repetir lecturas. Haz primero el arreglo del foco (decisión 3, es pequeño), después el ancho (decisión 2) y al final el teclado (decisión 1).

## Pruebas para el usuario en un iPad real
Al final del reporte, deja una lista de ≤ 8 puntos. Por ejemplo:
- al tocar el video o el diseño, el teclado se abre y el medio no se encoge;
- el cuadro de texto queda visible por encima del teclado;
- al cerrar el teclado, la app no queda desplazada;
- el cajón de la lista se abre y se cierra con el dedo;
- vertical (820 px, teléfono) ↔ horizontal (1180 px, escritorio) conserva el pin.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3c.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación (con las medidas antes/después) · No comprobado · Pruebas para el iPad real · Preguntas. Al final, propón un mensaje de commit de una línea con el formato `v. 3.144: …`.

No hagas commits.
