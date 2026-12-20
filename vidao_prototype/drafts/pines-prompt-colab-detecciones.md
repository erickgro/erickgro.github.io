# Prompt para un chat nuevo: etiquetas reales con Google Colab (gratis)

> Úsalo así: abre un **chat nuevo en esta misma carpeta** (`vidao_prototype`, sin worktree) y pega todo lo que sigue desde "Eres…" hasta el final.

---

Eres el **guía y programador** de una tarea que el usuario ejecutará en Google Colab (gratis). Trabajas en la carpeta actual (prototipo "Revisión de reels": React + htm por CDN, sin build).

## Cómo tratar al usuario
- Es **diseñador, no desarrollador**. Español, lenguaje sencillo (ELI5), pasos numerados y cortos, **un paso a la vez**: espera su "listo" o su captura antes del siguiente.
- Tú escribes todo el código; él solo hace clics, sube archivos, pulsa "Ejecutar" y te cuenta lo que ve (texto o captura).
- **No hagas commits.** No pidas ni escribas contraseñas, llaves ni datos de su cuenta de Google. Él inicia sesión por su cuenta.
- Antes de que suba nada a Colab, dile claro: "los 9 archivos del prototipo (3 imágenes, 6 videos de `assets/`) se subirán a un servicio de Google" y espera su sí.

## Para qué sirve
Hoy las etiquetas de `assets/detections/*.json` las escribí **a mano** mirando miniaturas: las cajas son imprecisas (márgenes grandes), entran con retraso y solo hay personajes. El usuario quiere mostrarle el concepto a un cliente y necesita **cajas ajustadas y más granularidad** (personajes, rostros, **fondo y props**, objetos que usan los personajes, texto en pantalla), producidas por un modelo real.
La meta: un **notebook de Colab** que lea los 9 archivos y escriba 9 JSON **exactamente en el formato de `DECISIONS.md` §9** (léelo primero, es el contrato; la interfaz no debe cambiar). Estos números también servirán para decirle al cliente cuánto tarda y cuesta el generador real.

## Lee primero (solo lo necesario)
1. `DECISIONS.md` §9 completo y un JSON de ejemplo (`assets/detections/1.json`, `assets/detections/f273893346e46e1d56662adf7afdf960.json`).
2. `drafts/pines-milestone.md`: secciones "Decisiones confirmadas…" (muestreo **cada 1 s y en cada corte de escena**) y **Reglas de economía** (archivos con líneas largas: `grep -n` + `sed -n 'A,Bp' | cut -c1-240`).
3. `js/pins.js`: `RR.loadDetections`, `RR.elementsAt` (usa la **última muestra con `t` ≤ al del pin**).

## Los 9 archivos (tamaño original → úsalo en `media.width/height`)
| Archivo | Tamaño | Duración / fps | Qué hay (para el vocabulario) |
|---|---|---|---|
| `assets/video/1.mp4` | 498×886 | 22,06 s · 30 | Hércules (Disney): Hades, Zeus, Megara, Hércules bebé, medallón, cetro con calavera |
| `assets/video/2.mp4` | 720×1280 | 21,78 s · 23,976 | Winnie Pooh: Pooh con gorro, cuarto con agua, libro ilustrado, **subtítulos en inglés** |
| `assets/video/3.mp4` | 576×1024 | 25,91 s · 30 | Peanuts: niños disfrazados, Sally, Linus, calabazas, bruja, fantasma |
| `assets/video/4.mp4` | 556×556 | 29,30 s · 30 | Casper: fantasmas, niña, cofre rojo, tina, árbol de noche |
| `assets/video/5.mp4` | 720×1280 | 21,52 s · 30 | Donald, árbol de Navidad, regalos, ardillas, dulces, bastón de caramelo, ventana |
| `assets/video/6.mp4` | 540×960 | 15,58 s · 24 | Pato diablito, fantasma con calabaza, bruja, puerta, banqueta |
| `assets/diseño/f273893346e46e1d56662adf7afdf960.jpg` | 1200×1786 | imagen | patrón de cuartos de círculo azul/blanco |
| `assets/diseño/003d4481b8f6b05cc6397c800943ca1f.jpg` | 1199×1200 | imagen | patrón de peces rosa/azul |
| `assets/diseño/83d390576f85356755c0e7ef8cadb9af.jpg` | 735×524 | imagen | logo: formas onduladas azules |
Los nombres de personajes solo se ponen donde son seguros (Hades, Zeus, Megara, Pooh, Sally, Linus, Donald); en el resto, "Personaje", "Fantasma", etc. `characterId` se deja vacío.

## Lo que debe hacer el notebook
- **Modelos abiertos, preferentemente por `transformers` de Hugging Face** (menos problemas de instalación que compilar repos): detección por texto (**Grounding DINO** u **OWLv2**) para cajas, y **SAM 2** para ajustar al contorno y seguir objetos. Si uno falla de forma repetida, usa el plan B (Florence-2 + SAM 2) y dilo.
- **Vocabulario por archivo** (lista de frases en inglés que el modelo entiende, con su `label` en español y su `kind`): personajes, "face", objetos del fondo y props (árbol, regalo, calabaza, sombrero, puerta, cofre, libro, ventana…), `text` leído con OCR (Florence-2 OCR o similar) para los subtítulos. Propón el vocabulario y deja que el usuario lo corrija antes de correr todo.
- **Muestreo (formato §9)**: un fotograma **exactamente en cada `t` entero** (0, 1, 2… ≤ duración) y uno en **cada corte de escena** (`scene: true`; usa `ffmpeg` o PySceneDetect con umbral bajo y revisa: la vez pasada se escaparon cortes). Saca el fotograma por tiempo real (ffmpeg `-ss t`), no por índice aproximado. `t` con 3 decimales, muestras ordenadas, **cada muestra completa**.
- **Cajas**: `box` = caja de la **máscara** de SAM 2 (ajustada), en **0–1 del archivo original**, redondeada a 4 decimales. Opcional `polygon` simplificado (≤ 24 puntos) solo si el JSON sigue pesando < ~200 KB.
- `score` de cada detección; descarta las de score bajo (umbral que justifiques, ~0,3) y las cajas casi del tamaño de toda la imagen que no sean "fondo".
- **Seguimiento**: el mismo elemento en varias muestras comparte `id` (empareja por etiqueta + IoU o con el seguimiento de SAM 2). Ids estables y legibles ("hades", "arbol-navidad-1").
- **Granularidad esperada**: unos **4–15 elementos por muestra** (no decenas de ruido). Etiquetas únicas y en español.
- `source: { "name": "grounded-sam2", "version": "<versiones reales usadas>" }`, `createdAt` real, `schema: 1`.
- Mide y registra: GPU usada, **tiempo total y por archivo**, memoria.
- El notebook se guarda en `tools/colab/detecciones.ipynb` (créalo con el usuario en cuenta: él lo sube a Colab). Todo lo que Colab produzca se descarga en **un `.zip`** con los 9 JSON.

## Orden de trabajo (un paso a la vez)
1. Entiende el formato y propón el **plan y el vocabulario** al usuario; espera su aprobación.
2. Crea `tools/validate_detections.js` (Node): valida los JSON de una carpeta (coordenadas 0–1, `w,h>0`, `x+w ≤ 1`, `t` ordenado y ≤ duración, `id` único por muestra, una muestra por segundo entero + cortes, tamaños `media` correctos contra `ffprobe`) e imprime un resumen corto.
3. Guía al usuario para abrir Colab, elegir **GPU (T4)** y subir **un solo reel (el 5)** como **prueba**. Corre solo ese; confirma que sale bien **antes** de los otros 8.
4. Descargar el zip → ponlo en `assets/detections-colab/` (**no** pises `assets/detections/`) → valida con el script.
5. Revisión a ojo: copia temporalmente los JSON nuevos a una carpeta de prueba o pídeme (el usuario) abrir `http://127.0.0.1:5500/vidao_prototype/#recuadros` con los JSON nuevos. Para no tocar los manuales: **respalda** `assets/detections/` en `assets/detections-manual/` y solo entonces copia los nuevos encima (así se deshace en un paso). Haz que el usuario mire 3–4 momentos por reel.
6. Si el reel de prueba pasa los criterios, corre los otros 8 (si Colab se desconecta, retoma por archivo: guarda cada JSON al terminar).

## Qué resultados esperar y cómo saber si funcionó
| Señal | Verde (éxito) | Amarillo (ajustar vocabulario/umbral) | Rojo (parar y reportar) |
|---|---|---|---|
| Validador | 0 errores | avisos menores | errores de formato |
| Muestras por reel | `floor(duración)+1` + cortes | faltan cortes | faltan muestras |
| Elementos por muestra | 4–15 | 1–3 o > 20 | casi siempre 0 |
| Cajas | encierran el objeto con poco margen (< ~10 %) en la mayoría | margen grande en algunas | cajas en otro lugar |
| Tiempo | ≤ ~10 min por reel en T4 | 10–25 min | > 25 min o la sesión muere siempre |
| Etiquetas | las que el usuario ve coinciden | algunas dudosas | nombres sin sentido |
Dile al usuario estos criterios **antes** de correr y pídele que te cuente, por cada reel, cuántos momentos de 4 revisó y cuántos le parecieron bien.
Tiempos orientativos (no son promesa): instalación 3–6 min, ~1–3 min por video corto en T4. Problemas típicos de Colab: olvidar activar la GPU, sesión desconectada por inactividad (mantén la pestaña abierta), memoria llena (procesa un archivo a la vez), versiones de librerías que chocan (fija versiones y repórtalas).

## Reglas
- Si algo falla tres veces seguidas, **para**, explica en sencillo y propón la alternativa (instalar local en su MacBook M1: PyTorch con MPS; ojo, solo ~17 GB libres).
- Nada de la interfaz de la app cambia. Si ves que 4b tendrá que manejar muchos más elementos por muestra, **anótalo**, no lo programes.
- Si los JSON nuevos se aceptan, sube `RR.VERSION` en `js/data.js` en 0,1 (v4.2) y respeta `AGENTS.md`.

## Reporte final
Escríbelo en `drafts/pines-reporte-colab.md` (≤ 40 líneas): Qué se hizo · Modelos y versiones · Tiempos (por archivo y total, GPU) · Conteo por JSON (muestras / elementos / ids) · Resultado del validador · Revisión del usuario (tabla reel → momentos buenos/total) · Problemas y cómo se resolvieron · Qué falta · Mensaje de commit `v. 4.2: …`.

## Al terminar, dile al usuario qué hacer
1. Abre `drafts/pines-reporte-colab.md` y confirma que el semáforo salió **verde o amarillo**.
2. **Vuelve al chat del Paso 4a** (o al del orquestador) y pega el reporte con una línea: "Etiquetas reales listas, verde/amarillo/rojo".
3. El orquestador actualiza `drafts/pines-milestone.md` y escribe el prompt del **Paso 4b** (la interfaz de elegir elementos en escritorio), que usará estas etiquetas.
4. Recomienda que haga un **commit local** (`v. 4.2: …`) antes de seguir; la carpeta `assets/detections-manual/` queda como respaldo y se puede borrar cuando esté conforme.
5. Si salió **rojo**: que traiga el reporte para decidir entre la instalación local o seguir con las etiquetas manuales y mostrar solo el concepto.
