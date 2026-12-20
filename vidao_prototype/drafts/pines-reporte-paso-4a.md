# Reporte Paso 4a (v4.0)

## Qué se hizo
- **Copia v3 congelada** en `../vidao_prototype_v3/` (de `66866bd`, vía `git archive`, sin `drafts/`). Solo cambia su clave de guardado (`rr-prototype-v3`) + `README.md`. **Tamaño: 30 MB, 55 archivos.**
- **v4.0** en `js/data.js`; `AGENTS.md` ajustado (regla de versiones v4 y nota de la copia congelada).
- **Formato de etiquetas** documentado en `DECISIONS.md` §9 (inglés, con ejemplo). El generador 4d debe producirlo igual.
- **9 JSON** en `assets/detections/` (`source: manual`), todos con coordenadas 0–1 y `t` dentro de la duración (validado con script).
- **Cargador** en `js/pins.js`: `RR.loadDetections(src)`, `RR.detectionsFor(src)`, `RR.elementsAt(det, t)` (muestra más cercana). Falla en silencio con un aviso. `RR.makePin` acepta `element` (opcional).
- **Banco**: `PC.boxes()` en `drafts/pines-check.js`; con `#recuadros` en la dirección se enciende solo (4 líneas inertes en `js/pins.js`).

## Archivos
`js/data.js`, `js/pins.js`, `AGENTS.md`, `DECISIONS.md`, `drafts/pines-check.js`, `assets/detections/*.json` (nuevos), `../vidao_prototype_v3/` (nuevo), `drafts/pines-pruebas-paso-4a.md`.

## Decisiones/desviaciones
- JSON nombrado como su asset (`1.json`…; diseños por su hash). Clave de búsqueda = `media.src`.
- Reels: cada JSON trae **una muestra completa por segundo + una por corte** (no omití repetidas, como había propuesto): así el lector solo usa "la más cercana". Los segundos iguales los generé desde tramos escritos a mano.
- Pin guarda `element: { id, label, box }` con la caja copiada. La interfaz queda para el 4b.
- Nombré personajes solo donde es seguro (Hades, Zeus, Megara, Pooh, Sally, Linus, Donald); el resto "Fantasma", "Niña", "Ardilla". `characterId` sin llenar.

## Etiquetas (muestras / elementos totales / ids distintos)
Reel 1: 28/52/7 · Reel 2: 26/40/4 · Reel 3: 32/62/7 · Reel 4: 33/55/6 · Reel 5: 24/32/8 · Reel 6: 18/38/6 · Diseños: 3, 4 y 3 elementos.
Tiempo de etiquetado a mano: ~35–40 min de trabajo mío (mirar mosaicos de 1 s, estimar cajas, escribir tramos). Las cajas son aproximadas.

## Verificación
App v4.0 abre sin errores de consola. En el navegador: reel normal y `#canvas` (cajas = muestra del segundo exacto), diseño sin zoom y con zoom 2,5× (diferencia 0 px con la imagen). Copia v3 en `:5500/vidao_prototype_v3/` dice v3.164 y crea solo `rr-prototype-v3`; `rr-prototype-v1` intacta. `PC.backup()`/`PC.restore()` → idéntico. 2 capturas pequeñas.

## No comprobado
Teléfono/iPad reales; revisión a ojo de cada reel y segundo (tabla de pruebas 4–10); cajas dentro de la caja de un pin (UI del 4b); la copia v3 en GitHub Pages.

## Preguntas / para el orquestador
- Pedir al orquestador un **documento de instrucciones "agregar videos/diseños nuevos con detección"** (pasos: dónde poner el archivo, `RR.VIDEOS` con `fps`, crear su JSON, validar, revisar con `#recuadros`; y la parte automática cuando exista el 4d). Es lo que el usuario pidió para cuando cambie los videos.
- Commit propuesto: `v. 4.0: copia fija v3.164, formato de elementos detectados (§9), etiquetas manuales de 3 diseños y 6 reels, cargador y recuadros de revisión`
