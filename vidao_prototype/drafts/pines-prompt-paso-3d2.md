Eres el implementador del **Paso 3d-2** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Tu mensaje final debe ser sencillo: qué cambió y qué probar.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra, sobre todo la regla de **pruebas manuales**.
   - Los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`.
   - Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`, las secciones §1 y §8, sobre todo el apartado de Reels en escritorio que escribió el 3d-1.
3. `drafts/pines-reporte-paso-3d1.md`. Resume lo que hizo el paso anterior; esta es su continuación.
4. El código de hoy:
   - `js/pins.js`: `RR.PinLayer`, `RR.pinNear`, `RR.PIN_WINDOW` (hoy 0,5 s), `RR.usePinFocus`, `RR.reelPinDrafts`, `RR.setReelPinDraft`, `RR.placeReelDraft`, `RR.reelTakesPins`, `RR.PinBadge` y `RR.mediaMap` / `toMedia` / `fromMedia`.
   - `js/screens/main.js`:
     - `Player`: `pick`, `aims` / `aiming`, el cálculo de los pines visibles con la ventana de tiempo, y la fila de controles (`scrubber`, alrededor de la línea 531).
     - `PointBox`: su `place()` sigue al pin.
     - `RR.MainScreen`: `reelPinMode`, `closeBox`, `startAim`, `stopAim`, el Esc y `closeEmptyBox`.
   - `js/screens/changes.js`: cómo se edita un comentario enviado ("Editar" en el menú de la tarjeta, `UPDATE_COMMENT`) y cuándo deja de poder editarse; las tarjetas con `RR.PinBadge`.

## Objetivo
Terminar los pines de **Reels en el layout de escritorio** (≥ 900 px: ordenador e iPad). En este paso se pueden:
- mover los pines;
- ver los pines mientras el video avanza;
- ver marcas en la línea de tiempo;
- usar el interruptor "Mostrar puntos";
- alcanzar los pines con el teclado.

Fuera de alcance:
- El teléfono (< 900 px) **no cambia**.
- Diseño **no cambia**: lo mismo en Diseño será el 3d-3.

## Decisiones confirmadas por el usuario (no las reabras)

### 1. Mover un pin (arrastrar)
- Se puede arrastrar:
  - el pin **sin enviar mientras su caja está abierta**;
  - un pin **ya enviado** mientras su comentario **todavía se pueda editar**. Usa exactamente la misma regla que "Editar" en la tarjeta y la regla de bloqueo de `RR.reelTakesPins`. No inventes otra.
- Si el puntero se mueve **menos de 4 px**, cuenta como **clic** y no como arrastre. El clic hace lo que hace hoy: resalta el pin y su tarjeta.
- La caja abierta **sigue al pin** mientras se arrastra.
- Arrastrar cambia **solo la posición** (`x`, `y`). No cambia `t`, `frame` ni el número.
  - El `snapshot` del pin se queda como está.
  - Si te parece necesario regenerarlo con el punto nuevo, explícalo en el reporte y no lo hagas sin preguntar.
- El pin no puede salir de la imagen del video: las franjas vacías no cuentan.
- La posición se guarda en coordenadas del archivo, como siempre (`RR.toMedia`). Así queda en su sitio con cualquier tamaño de pantalla, en `#canvas` y en pantalla completa.
- **Pin enviado: se guarda al soltar** (decisión del usuario). No hay "Guardar" ni "Cancelar": queda en su nuevo lugar al instante, con `UPDATE_COMMENT`.
  - Mover **no es una decisión**: no cambia puntos rojos ni contadores (DECISIONS §1).
  - Mover un pin no marca el comentario como "editado" de otra forma que la que ya exista hoy al editar. Si hoy no se marca nada, no marques nada.
- En iPad, el arrastre funciona con el dedo (pointer events). No debe hacer scroll de la página mientras arrastras.

### 2. Mover un pin con el teclado
- Con un pin **seleccionado** (con el foco en él, ver la decisión 6), las **flechas** lo mueven **1 % del ancho o del alto de la imagen** por pulsación, y con **Shift**, **5 %**.
- Se aplican las mismas reglas que al arrastrar:
  - solo los pines que se pueden mover;
  - solo cambia la posición;
  - nunca sale de la imagen;
  - el pin enviado se guarda en cada pulsación.
- Mientras el foco está en un pin, las flechas **no** mueven el video ni la lista de días.

### 3. Pines durante la reproducción
- Cada pin enviado aparece **alrededor de su segundo: ±1 s** (`RR.PIN_WINDOW` pasa de 0,5 a 1). Actualiza su comentario y DECISIONS.
- **Mientras el video se reproduce**, los pines enviados se ven **pequeños y un poco transparentes**: más chicos que en pausa, con algo de transparencia. Elige valores discretos y anótalos en el reporte.
- **En pausa** se ven como hoy.
- El pin de la caja abierta se ve siempre normal y siempre visible, como hoy.
- Un pin resaltado (desde su tarjeta o su marca) se ve normal aunque el video avance.

### 4. Marcas en la línea de tiempo
- Cada pin enviado del reel tiene una **marca siempre visible** sobre la línea de tiempo (`scrubber`), en su segundo.
- El pin sin enviar también lleva su marca mientras su caja está abierta.
- **Al hacer clic en una marca**:
  - el video **salta a ese segundo, en pausa**;
  - el pin **y su tarjeta** de "Tus cambios" **se resaltan** (decisión del usuario).
  - Es lo mismo que hoy hace el número en la tarjeta (`RR.usePinFocus` / `jumpTo`). Reutilízalo y **no abras otra caja**.
- Las marcas no deben estorbar al arrastrar el `scrubber`. Si dos marcas caen casi en el mismo sitio, que las dos sigan siendo clicables o que se agrupen de forma clara; elige una opción y dilo en el reporte.
- Cada marca es un botón con `aria-label` "Punto N, segundo 0:04" y una zona de clic cómoda. Mira la decisión 6.
- También van en la fila de controles del panel de vista previa de "Mes" si usa el mismo componente. Si eso complica el paso, déjalo fuera y dilo.

### 5. Interruptor "Mostrar puntos"
- Va en los **controles del video**, junto a los demás (reproducir, tiempo, silencio, pantalla completa).
- Muestra u oculta los pines **sobre el video**.
  - Las marcas de la línea de tiempo **siguen visibles** siempre.
  - El pin de una caja abierta **sigue visible** aunque el interruptor esté apagado.
- **Activado por defecto.**
- Se recuerda mientras la app está abierta y vale para todos los reels. No se guarda al recargar.
- **Solo aparece si el reel tiene al menos un pin** (enviado o sin enviar).
- Es un botón con `aria-pressed` y `aria-label` "Mostrar puntos". El texto y el ícono van en `RR.REEL_PIN_WORDS`.

### 6. Accesibilidad
- Cada pin sobre el video se puede **alcanzar con Tab** y **abrir con Enter**. Abrir es lo mismo que el clic: resaltar el pin y su tarjeta, o llevar el foco a su caja si es el pin sin enviar.
- Sus etiquetas para lectores de pantalla:
  - pin: **"Punto N, segundo 0:04"**;
  - marca de la línea de tiempo: la misma etiqueta.
- Al cerrar la caja contextual, el **foco vuelve a lo que la abrió**:
  - al pin, si se abrió desde el pin;
  - al botón "Señalar en el video", si se abrió desde el modo (hoy ya es así).
- Todos los botones de solo ícono llevan `aria-label`. Las zonas de clic miden **≥ 44 px**: el área invisible puede ser más grande que el dibujo.
- La barra espaciadora sigue reproduciendo y pausando cuando el foco está en un pin o una marca. No debe "pulsar" el pin. Usa `data-space-plays` como el botón "Señalar".

### 7. Numeración (sin cambios)
Los números nunca cambian ni se reutilizan (`RR.nextPinN`, `pinSeq`). Mover un pin no cambia su número.

## Fuera de alcance
- El teléfono (< 900 px): sigue exactamente como hoy.
- Diseño: será el 3d-3. No toques `js/screens/design.js` salvo que sea imprescindible para algo compartido de `js/pins.js`, y si lo haces, dilo.
- Elementos detectados y recuadros (pasos 4 y 5).
- Los workarounds (canvas de Samsung, `RR.lockVideo`, `RR.primeKeyboard`): no los cambies. En `#canvas`, arrastrar se mide sobre el canvas con el tamaño del video (AGENTS.md).

## Reglas del proyecto
- `RR.VERSION` en `js/data.js` pasa de `v3.148` a **`v3.149`**. Si haces correcciones después de las pruebas del usuario, sube 0,1 cada vez. No hay change log.
- Los comentarios siguen la sección "Comments" de `AGENTS.md`: describen el estado actual y el porqué, sin historia.
- Los estilos nuevos van en `css/theme.css`, porque `css/tailwind.css` está precompilado.
- Reutiliza `js/ui.js` y `js/pins.js`. Los textos nuevos van en `RR.REEL_PIN_WORDS`.
- Actualiza `DECISIONS.md` §8 (Reels en escritorio): mover pines, ±1 s, pines discretos al reproducir, marcas, "Mostrar puntos" y teclado. Describe el estado actual, no la historia. Si cambia algo que un agente podría romper, añade una línea en `AGENTS.md`.

## Pruebas (regla del milestone)
- Haz **solo** la comprobación automática mínima, lo que el usuario no puede hacer a mano:
  - tras arrastrar y tras mover con flechas, `PC.check()` con `maxPx ≤ 1`, en modo normal y en `#canvas`;
  - el pin movido conserva `t`, `frame` y el número;
  - `PC.counts()` es igual antes y después de mover un pin enviado;
  - la consola no tiene errores;
  - `PC.backup()` / `PC.restore()` y después recargar.
  - Máximo 2 capturas pequeñas.
- Deja una lista en **lenguaje muy sencillo** en `drafts/pines-pruebas-paso-3d2.md`, **numerada y sin columna de ✅/❌**. El usuario contestará en el chat con los números que fallen.
  - Cada prueba dice qué hacer, qué debe pasar y su prioridad: Vital, Alta, Media u Opcional.
  - Cubre las decisiones 1 a 6, el iPad (arrastrar con el dedo) y que el teléfono y Diseño siguen igual.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-3d2-notas.md` lo leído, lo hecho y lo que falta.

Orden de trabajo:
1. ±1 s y los pines discretos (decisión 3).
2. Las marcas en la línea de tiempo (4).
3. "Mostrar puntos" (5).
4. Arrastrar (1).
5. Las flechas (2).
6. Tab, Enter y el foco (6).

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3d2.md`, con **≤ 60 líneas** y estas secciones:
- Qué se hizo
- Archivos
- Decisiones/desviaciones
- Verificación
- No comprobado
- Preguntas

Al final, propón un mensaje de commit de una línea con el formato `v. 3.149: …`. Usa la versión final si hubo correcciones.

No hagas commits.
