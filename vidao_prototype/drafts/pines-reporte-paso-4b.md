# Reporte Paso 4b · v4.2

## Qué se hizo
- **Demo de portafolio** con `#demo` (escritorio): al "Señalar", recuadro y nombre del elemento bajo el ratón; el clic pone el pin de siempre con `element`; título "Punto 1 · Logo" (reel: "Punto 1 · 0:04 · Logo"); recuadro con el pin nuevo / seleccionado / bajo el ratón.
- Todo el código propio en `js/demo-detections.js`; estilos en un bloque marcado al final de `css/theme.css` (colores `--selected` / `--current`, los de los pines).
- Copia `../vidao_prototype_v3/` borrada (no estaba en git; recuperable del commit `66866bd`) y su sección quitada de `AGENTS.md`.
- Avisos: cabecera del archivo, `AGENTS.md` "Portfolio demo (not a product feature)", `DECISIONS.md` §9 (nota al inicio). `RR.VERSION` = v4.2.

## Archivos
`js/demo-detections.js` (nuevo), `js/pins.js`, `js/screens/design.js`, `js/screens/main.js`, `css/theme.css`, `js/data.js`, `AGENTS.md`, `DECISIONS.md`, pruebas en `drafts/pines-pruebas-paso-4b.md`.

## Enganches (`grep -rn PORTFOLIO-DEMO js css`)
1. `js/pins.js:156` · con `#demo` escribe el `<script>` del demo (síncrono, antes de las pantallas). Sin clave no hace nada.
2. `js/pins.js:765` · `RR.PointBox`: añade " · Nombre" al título (`RR.demo.suffix`); sin demo, vacío.
3. `js/screens/design.js:356` · `pick`: pide el elemento bajo el clic (`RR.demo.pick`); sin demo, `null`.
4. `js/screens/design.js:593` · monta `RR.DemoLayer` junto a `RR.PinLayer`.
5. `js/screens/main.js:704` · `pick` del reel: igual que el 3, con el segundo `t`.
6. `js/screens/main.js:850` · monta `RR.DemoLayer` junto a `RR.PinLayer` (solo escritorio).
Además, `RR.placeDesignDraft` / `RR.placeReelDraft` pasan `element: at.element` a `RR.makePin` (genérico, sin marca; sin demo es `undefined`).
El grep también encuentra la cabecera de `js/demo-detections.js` (la menciona).

## Cómo borrar el demo
Borrar `js/demo-detections.js`, el bloque "PORTFOLIO DEMO" de `css/theme.css`, los 6 enganches y `assets/detections/`.

## Decisiones/desviaciones
- Clave `#demo`, leída al cargar (sigue encendida al cambiar de pantalla; para encenderla hay que recargar).
- Funciona en todo el layout de escritorio (≥ 900 px), solo con ratón; en teléfono no hace nada.
- Regla de superposición: gana el más pequeño; `background` solo si no hay otro.
- **Paso 3 (ceñir recuadros) no hecho**: los videos actuales son temporales; al cambiarlos solo hay que poner su JSON (mismo nombre) en `assets/detections/`.

## Verificación
- Sin clave: 0 peticiones a `demo-detections.js` o `assets/detections/`, sin capas, consola sin errores.
- Con clave: recuadro igual al cálculo con `RR.mediaMap` (reel y diseño sin zoom: coincide al píxel; con zoom 2.5× se recorta al área visible); pin en reel guarda `element`, `n`, `t`, `frame` y sobrevive al envío (`RR.exportPins`); diseño guarda `element` y título correcto.

## No comprobado
- `PC.check()` (maxPx 0), `PC.backup()/restore()`, `#canvas` con demo, contadores/puntos rojos tras enviar, en teléfono y en Safari/iPad. Van en las pruebas.

## Preguntas
- ¿Quieres ceñir los recuadros de los videos actuales o esperas a los nuevos?

Commit propuesto: `v. 4.2: demo de detección para el portafolio (#demo, js/demo-detections.js), enganches mínimos PORTFOLIO-DEMO, copia v3 borrada`
