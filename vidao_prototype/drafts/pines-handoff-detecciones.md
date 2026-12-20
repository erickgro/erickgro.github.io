# Traspaso: etiquetas automáticas (detección) para el prototipo "Revisión de reels"

Para retomar en un chat sin contexto: pega el prompt del final y deja que el chat lea este archivo.

## Estado al 2026-12-19 (honesto)
- Generador actual: **`tools/colab/detecciones-v2.3.ipynb`** (guiado por el guion). **Versiones**: cada cambio = archivo nuevo `detecciones-v2.N.ipynb` (`VERSION` en la celda 2, en el .zip y en `source.version` de cada JSON); las anteriores se quedan tal cual. v2.2 = corrida 3. Resultados: una carpeta por corrida, `resultados-N/` (corrida 4 → `resultados-4/`). El v1 (`tools/colab/detecciones.ipynb`, caricatura de Donald) queda solo como archivo.
- **Corrida 1 en Colab (T4) hecha** con los 4 reels y 3 imágenes de afinar. Rápida (1,4–2,1× la duración, ~3 GB), pero **calidad insuficiente**:
  el usuario revisó PB-01 → del guion 3/8 (38 %), genéricas 17/22 (77 %), 2 heredadas, 4 faltantes; la imagen del bazar salió vacía; TC-1207 se procesó sin guion por error al subir.
- **Cinco causas corregidas en el notebook, aún sin volver a correr** (detalle en `drafts/pines-reporte-colab.md`, "Corrida 1"):
  muestras cada 0,25 s cuando la cámara se mueve · acuerdo DINO/CLIP obligatorio · nombres que no parpadean y un nombre por muestra · imágenes menos estrictas · nombres "x (1).mp4" de Colab.
  Probado en la Mac solo **sin modelos** (`tools/colab/prueba_sin_modelos.py`).
- **Corrida 2 hecha**: PB-01 del guion 80 % / genéricas 92 %, TC-1207 94 % / 91 %, 0 heredadas, 0 en borroso. Quedaban tres problemas (nombre con una sola opción,
  cajas atrasadas en acercamientos, demasiado texto): arreglados en v2.2 (corrida 3) (detalle en `drafts/pines-reporte-colab.md`, "Corrida 2").
- **Corrida 3 hecha**: PB-01 89 % / 91 %, TC-1207 100 % / 100 %, 0 heredadas. Quedan tres detalles (reporte, "Corrida 3"). El usuario aceptó una última ronda de arreglos generales, revisar STN y TC-1211 (ojos nuevos) y pasar a la prueba a ciegas, con regla de parada.
- **DETENIDO (2026-12-19) tras la corrida 4**: rojo, ver veredicto en `drafts/pines-reporte-colab.md`. No hay siguiente corrida. Lo que sigue: etiquetas a mano para la demo y proponer al cliente que el orquestador guarde las capas.
- (Plan que había antes de parar) corrida 4 con v2.3 → `resultados-4/`. El usuario revisa **STN-1207-v2 y TC-1211-ani-v2** (ojos nuevos) y echa un vistazo a PB-01 (texto sobre el cerebro ~0–3 s, neurona ~12 s) y TC-1207 (post-its). Luego prueba a ciegas (harán falta los guiones de `a-ciegas/`). **Regla de parada**: a ciegas ≥ 90 % y 0 heredadas = listo para el cliente; si no, se para y se usa (a) o (b) de "Si el resultado sigue rojo".
- Nada está commiteado. `RR.VERSION` no se subió (el prototipo no cambió: solo herramientas, borradores y la nota de formato).

## Decisiones del usuario (obligatorias)
- **Precisión > granularidad.** Sin confianza, sin etiqueta. Mejor pocas cajas seguras que muchas dudosas.
- **Nada de cajas heredadas** de otra escena ni de un momento anterior. **Nada de etiquetas en fotogramas borrosos o de transición.**
- **Regla de tres niveles** (también en `DECISIONS.md` §9): nombre **específico** solo si sale **del guion** y los modelos lo confirman (nunca lo inventa un modelo);
  si no, **genérico** (Personaje, Rostro, Objeto, Texto, Logo, Interfaz, Gráfico); si no, **sin caja** (el revisor puede poner un pin libre). Texto y logos: solo la caja, sin leer lo que dice.
  Un nombre específico equivocado cuenta como error aunque la genérica habría estado bien.
- El cliente **no ajusta nada por video**. El flujo debe correr igual para todos (su Mac M2, un servidor o un notebook).
- **El material del cliente nunca entra al repo** (es público, GitHub Pages). Vive en `~/Documents/material-cliente/`. Subirlo a Colab: el cliente dio permiso.
- **Afinar con 4 reels, probar a ciegas con 2** (`a-ciegas/`: no abrirlos ni mirarlos hasta la prueba final; para esa prueba harán falta sus guiones).
- Primero demostrar en Colab que el plan es viable → el usuario lo enseña al cliente → si aprueba, se mide en su equipo. El reporte lleva tiempo en Colab y una columna "estimado en el equipo del cliente" (pendiente de sus especificaciones).
- El usuario es diseñador: español, lenguaje sencillo, un paso a la vez; él hace clics y reporta. **Sin commits.** No automatizar el navegador salvo lo vital.

## El cliente y su material
- Claude es su **orquestador**: escribe el guion y coordina servicios de IA (imagen, video, voz). ~4 videos por semana de menos de 1 min, en español. Velocidad poco crítica.
- `~/Documents/material-cliente/`: `afinar/` (PB-01-v9, STN-1207-v2, TC-1207-v5, TC-1211-ani-v2 + PB-DIS-bazar-01-grupo, PB-hielera-rosa, PB-portaprecio-fresas .jpg) ·
  `a-ciegas/` (LUM-1207-v10, PB-1207-v1) · `guiones/` (guiones .txt + `<nombre>.elementos.json`) · `resultados/` (corrida 1).
- Los reels son *motion graphics*: imagen de IA de fondo + capas (texto animado, interfaces de chat/web, gráficos, productos, logo final). Sin personas en afinar
  (en otros videos hay pocas personas o personajes 3D). Los elementos cambian **dentro** de una escena y la cámara hace acercamientos lentos.
- **Los tiempos del guion coinciden con los cambios del video** (±0,2 s): sirven para fijar los momentos. Algunas escenas del guion no son cortes (acercamientos).
- Pregunta abierta, no urgente: con qué arma el video final. Si el orquestador compone las capas con código, podría guardar caja y tiempo de cada capa (exacto, sin modelos).

## Cómo funciona el generador v2
- Entra cada video/imagen + su `<nombre>.elementos.json`: lista de elementos por escena, escrita **desde el guion** por Claude con `tools/colab/prompt-elementos.md`
  (label en español del guion, `kind`, frase `en` para el detector). Sin ese archivo: modo genérico, más estricto.
- Celda 7: cambios por fotograma (ffmpeg) → momentos (escenas del guion ajustadas al cambio visual ±0,4 s, cortes no escritos, cambios fuertes, cada segundo)
  → fotograma 0,12 s después de cada cambio → **movimiento** (diferencia media ≥ 0,04 entre muestras) = muestras intermedias hasta 0,25 s
  → transición o borroso (nitidez < 35 % de la mediana de su escena) = muestra vacía con `skip` → texto con el detector de EasyOCR (sin leer, líneas unidas en bloques)
  → transición entre dos muestras = muestra vacía + muestra limpia después
  → DINO propone cajas con las frases de esa escena → CLIP elige entre los elementos de la escena, los de las escenas vecinas (**señuelos**, nunca dan su nombre) y "nada"
  → **acuerdo DINO/CLIP** → regla de tres niveles → seguimiento solo dentro de la escena (≥ 2 muestras seguidas o "segura"; enlaza también por cercanía si la cámara se movió rápido)
  → texto dentro de interfaces, logos y objetos/gráficos de hasta 35 % de la pantalla se quita → **muestras intermedias** cada 0,1 s donde las cajas se movieron
  (`interpolada: true`, cajas a medio camino). Cada caja guarda `dino` y `clip` (extra, para afinar).
- Ajustes en la celda 2 (iguales para todos los videos). Celda 7 comprueba que se ejecutaron las celdas 2–6.
- Colab trae transformers reciente: CLIP se llama con `vision_model`/`text_model` + proyección (no `get_*_features`, que cambió lo que devuelve).
- Editar: el `.ipynb` es la fuente (JSON). Probar sin GPU: `python3 tools/colab/prueba_sin_modelos.py <entrada> <salida> [archivos]` (necesita numpy y Pillow, p. ej. en un venv del scratchpad),
  luego `node tools/validate_detections.js <salida> --media <entrada>`.
- Formato: `DECISIONS.md` §9 (actualizado: tipos `ui` / `graphic`, máximo 1 s entre muestras, `skip`, regla de etiquetas). Validador actualizado igual.

## Revisión y reporte
- **`tools/revisar.html`** (http://127.0.0.1:5500/vidao_prototype/tools/revisar.html): abre video/imagen + JSON desde el disco (nada se sube). Línea continua = nombre del guion,
  punteada = genérica. 10 momentos al azar fijos por archivo; ✓/✗ por caja; contadores de heredadas, borroso y faltantes; "Copiar tabla para el reporte".
  Las marcas se guardan por archivo **y corrida** (createdAt). Se elige "Abrir archivos…" dos veces (videos de `afinar/`, JSON de la carpeta de resultados).
- **`drafts/pines-reporte-colab.md`**: tabla de tiempos (Colab y equipo del cliente, pendiente), tabla de calidad, corrida 1, veredicto. Meta: precisión ≥ 90 % (del guion y genéricas por separado), 0 heredadas, 0 en borroso.

## Corrida 2: instrucciones para el usuario
1. Colab → Archivo → Subir cuaderno → `tools/colab/detecciones-v2.3.ipynb` (sesión nueva) → Entorno de ejecución → GPU T4.
2. Celdas 1 a 7 **en orden**. Celda 3 dos veces: `afinar/` (4 videos + 3 imágenes), luego `guiones/` (5 `.elementos.json`). Debe decir 5 "con guion" y 2 "SIN guion".
3. Celda 8 (descarga `detecciones-v2.3.zip`) → descomprimir en `~/Documents/material-cliente/resultados-4/`. Al terminar: Entorno de ejecución → Desconectar y borrar (ahorra cuota). Todo junto en una sesión: lo caro es instalar y cargar los modelos.
4. Pasar al chat las líneas de la celda 7 y, tras revisar con `tools/revisar.html`, la tabla copiada.

## Lo aprendido en v1 (caricatura, por si se vuelve a ver)
- DINO siempre contesta algo por cada frase aunque el objeto no esté: hace falta un segundo verificador. Afinar mirando un solo video arregla uno y rompe otro.
- Un corte que se escapa deja cajas de la escena anterior. Vocabulario escrito a mano por video = no entregable. v1 tardaba ~18× la duración.

## Si el resultado sigue rojo
Decirlo con números y proponer: (a) etiquetas a mano para la demo y vender el concepto; (b) que el orquestador guarde las capas al componer el video (exacto);
(c) una prueba con un servicio comercial de visión. Otra mejora posible: interpolar cajas entre muestras en `RR.elementsAt` (cambia el lector: pedir permiso).

## Archivos relevantes
- `tools/colab/detecciones-v2.3.ipynb` (y anteriores), `tools/colab/prompt-elementos.md`, `tools/colab/prueba_sin_modelos.py`, `tools/revisar.html`, `tools/validate_detections.js`.
- `drafts/pines-reporte-colab.md`, `DECISIONS.md` §9, `drafts/pines-milestone.md` (hoja de ruta: esto es el paso 4d), `js/pins.js` (`RR.loadDetections`, `RR.elementsAt`).
- v1 y material de prueba: `tools/colab/detecciones.ipynb`, `assets/detections/` (hoy: manuales salvo `5.json`, de Colab v1; respaldo en `assets/detections-manual/`), `assets/detections-colab/`.

## Prompt para el chat nuevo
Pega esto en un chat nuevo en la carpeta `vidao_prototype` (sin worktree):

> Eres el guía y programador de la detección automática de elementos para mi prototipo "Revisión de reels". Soy diseñador, no desarrollador: español sencillo, un paso a la vez, tú escribes el código; yo hago clics y te cuento lo que veo. No hagas commits. Lee primero `AGENTS.md`, `DECISIONS.md` §9, `drafts/pines-handoff-detecciones.md` (estado, decisiones, cómo funciona el generador v2 y siguiente paso) y `drafts/pines-reporte-colab.md` (resultados de las corridas 1 a 3). Mis prioridades: precisión sobre granularidad, nombres específicos solo si salen del guion y son seguros, nada de cajas heredadas, nada de etiquetas en fotogramas borrosos o de transición, y un flujo que mi cliente pueda correr sin ajustar nada por video. El material del cliente está fuera del repo, en `~/Documents/material-cliente/`; no abras la carpeta `a-ciegas` hasta la prueba final. Estoy por hacer la corrida 4 en Colab: confírmame en dos líneas que entendiste el estado y espera mis resultados.
