# Reporte · Paso 3c (v3.144): layout del iPad

## Qué se hizo
- **Foco al quitar un pin** (escritorio): la ✕ del chip "Punto N" y Esc sueltan el foco si el cuadro está vacío (`RR.releaseEmptyField`); con texto se queda. Reels y Diseño.
- **Cajón de la lista** en 900–1199 px: `RR.SideCol` pasa a cajón encima del contenido (scrim, Esc/Atrás vía `RR.useBack`, elegir un `.rr-day-row`). Botón de lista (`RR.IconButton`, ícono `list`) con el contador rojo de siempre (`badge`). Sigue montado al cerrarse (conserva el scroll).
- **Teclado**: `--app-h` / `--app-top` solo siguen a `visualViewport` por debajo de `RR.DESKTOP_MIN`; en ≥ 900 px no se fijan (la app conserva la altura de la ventana).

## Archivos
- `js/pins.js`: `RR.releaseEmptyField`. `js/screens/main.js`, `design.js`, `changes.js`: llamadas en ✕ y Esc; `badge` a `RR.SideCol`.
- `js/ui.js`: `RR.LIST_DRAWER_MAX = 1200`, `RR.useListDrawer`. `js/app.js`: `RR.SideCol` (modo cajón), efecto de `--app-h` (comentario reescrito).
- `css/theme.css`: bloque nuevo al final (`@media 900–1199`: cajón, botón, desplazamiento de los encabezados, tope del panel).
- `js/data.js` → v3.144. `DECISIONS.md` §3 (apartado nuevo) y §8 (nota de 3b). `AGENTS.md`: una línea sobre `--app-h`.
- `drafts/pines-check.js`: `PC.layout()`, `PC.kb(px)` (paso 3c). `drafts/pines-milestone.md`: regla de pruebas manuales. `drafts/pines-pruebas-paso-3c.md`: lista para el usuario.

## Decisiones/desviaciones
- **Límite 1200 px** (una constante, `RR.LIST_DRAWER_MAX`; 1199 en CSS): a 1199 la columna (256) + el panel dejarían el reel por debajo del tamaño de 1024 con cajón; un iPad horizontal mide 1024–1194 px, así que todos quedan en el cajón. A 1280 la columna vuelve.
- **Botón**: donde empieza cada encabezado (Reels: dentro del escenario, en el lugar del título; Diseño: antes del nombre); el título se corre 56 px. Sin rediseñar encabezados.
- Los controles de semana (flechas, Semana/Mes, "Hoy") viven en la columna, así que en 900–1199 están dentro del cajón. Abrir el cajón no se cierra al usarlos (solo al elegir un día/diseño).
- **Panel** en 900–1199: tope de 400 px / 42 % solo en CSS; `rr.panelW` no cambia.
- `--app-h` en ≥ 900 px se **quita** (no se congela un valor): la altura cae al `height: 100%` del CSS, que en iOS es el viewport de layout (no cambia con el teclado). `--app-top` también se quita, así que la app no se desplaza con `visualViewport.offsetTop`.
- `RR.releaseEmptyField` se aplica por ancho (≥ 900 px); en el teléfono el chip ✕ no cierra el teclado.
- Decisión del usuario (nota final): **pruebas a mano**. Hice solo una comprobación automática mínima (lo que no se puede hacer a mano) y dejé la lista.

## Verificación (automática, mínima)
| Caso | Antes (prompt) | Después |
|---|---|---|
| Reels › Semana 1024×768 | reel ~208×370 | **308×548**, panel 340, cajón cerrado, botón con "4" |
| Diseño › Por aprobar 1024×768 | diseño ~176 px | **524×524**, botón con "3" |
| Teclado simulado 320 px a 1024 | app se encogía (~40 px de video) | `--app-h` sin fijar, shell 768, reel 308×548 igual |
| Teclado simulado 350 px a 820 | — | shell 1180 → 830 → 1180 (como antes) |
| Cajón 1024 | — | abre con botón; cierra con Esc, scrim y al elegir un día |
| Foco 1440 (Reels) | foco se quedaba | ✕ y Esc → BODY, Espacio reproduce; con "hola" → TEXTAREA |
- 1440: lista 256 px, panel 380, reel 383×680 (sin cambios). `PC.counts()` del store igual al abrir/cerrar (solo `dotsVisibles` sube mientras el cajón está abierto: cuenta sus puntos). Consola sin errores. `PC.restore()` → "restaurado idéntico" + recarga.
- Cómo se simuló el teclado: `PC.kb(px)` redefine `visualViewport.height` (= `innerHeight − px`) y dispara `resize` en `visualViewport`.

## No comprobado
- Medidas a 1100, 1199 y 1280; separadores a 1280 (arrastrar, flechas, doble clic); Diseño con la misma regla de foco; pin con toque simulado a 1024 (`PC.check()`); `PC.tips()` entre 1440/1024/820; "Marcar punto" a 390. Todo está en la lista manual.
- Solo en iPad real: teclado real, desplazamiento de Safari al enfocar y al cerrar el teclado, cajón con el dedo, giro vertical ↔ horizontal.

## Pruebas para el iPad real
- Al tocar el video o el diseño se abre el teclado y el medio no se encoge.
- El cuadro de texto de "Pedir cambios" y el de comentarios de Diseño se ven por encima del teclado.
- Al cerrar el teclado, la app no queda desplazada ni con franja vacía.
- El cajón de la lista abre y cierra con el dedo (botón, scrim, elegir un día).
- Vertical (820, teléfono) ↔ horizontal (1180, escritorio) conserva el pin.
- En vertical, el teclado sigue encogiendo la app como antes.
(Detalle y prioridades: `drafts/pines-pruebas-paso-3c.md`, sección C.)

## Preguntas
- ¿El botón de lista en el lugar del título te parece bien, o prefieres un riel fino fijo (≈ 56 px) como el del menú?
- Si en el iPad algún cuadro de texto queda tapado por el teclado, ¿lo movemos (paso aparte)?

Commit propuesto: `v. 3.144: iPad: cajón de la lista en 900–1199 px, el teclado no encoge la app en escritorio, foco al quitar un pin`
