Eres el implementador del **Paso 4a** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación**, sobre todo el formato de las etiquetas (abajo, punto 3): es el contrato con el futuro generador automático.

## Contexto
Los pines (puntos que el cliente marca en un diseño o en un cuadro de un reel) están terminados en la **v3.164** (commit `66866bd`), en escritorio, iPad y teléfono.
El Paso 4 agrega **elementos detectados con etiqueta** ("Persona", "Rostro", "Texto: 81 1234 5678"…): al señalar, el cliente podrá elegir un elemento y su recuadro en lugar de solo un punto.
Este paso empieza la **versión 4** del prototipo. Orden del Paso 4 (decidido por el usuario):
- **4a (este paso)**: la base. Copia fija de la v3, la v4.0, el formato de las etiquetas y unas **etiquetas fijas** para el material del prototipo. Sin interfaz nueva.
- 4b: la interfaz en escritorio. 4c: la interfaz en el teléfono. 4d (al final): el generador automático, cuando el cliente diga si lo instala en su servidor.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra (sobre todo la regla de **pruebas manuales**) y lee las secciones "Decisiones tras el Paso 3e-3" y "Decisiones confirmadas para el Paso 3c y el Paso 4" (muestreo cada 1 s y en cada corte de escena; en el teléfono, recuadro solo al tocar).
   - Los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`: §8 (Pines), sobre todo cómo se guarda un pin (coordenadas 0–1 del archivo original, `t`, `frame`, `media`) y "For a real platform".
3. El código de hoy, solo para ubicarte: `js/pins.js` (`RR.makePin`, `RR.exportPins`, `RR.mediaMap`), `js/data.js` (`RR.VIDEOS` con `fps`, los diseños y `RR.VERSION`), `js/store.js` (`STORAGE_KEY`), `index.html` (orden de los `<script>`).

## Cambios a hacer

### 1. Copia fija de la v3.164 (red de seguridad)
- Crea una copia de la app tal como está en el commit `66866bd` en la carpeta hermana **`../vidao_prototype_v3/`** (en la raíz del repositorio, al lado de `vidao_prototype/`), para que se abra en `https://erickgro.github.io/vidao_prototype_v3/`.
  Genérala desde git (`git archive 66866bd vidao_prototype | tar -x …` a una carpeta temporal y muévela), no copiando a mano. No copies `drafts/`.
- Las dos copias viven en el mismo sitio y **comparten el `localStorage`**. En la copia v3 cambia solo la clave de guardado (`STORAGE_KEY` en su `js/store.js`) a otra propia (p. ej. `rr-prototype-v3`), para que no se pisen.
  Es el único cambio permitido en la copia. Añade un `README.md` muy corto en ella: qué es, de qué commit sale y que se puede borrar entera si el usuario descarta la versión con pines.
- La app principal (`vidao_prototype/`, versión con detección) sigue siendo la que se abre por defecto. No enlaces una con la otra salvo que el usuario lo pida.
- Comprueba (`ls`, `du -sh`) el tamaño de la copia y dilo en el reporte.

### 2. Versión 4
- `RR.VERSION` en `js/data.js` pasa a **v4.0**. Ajusta la regla de `AGENTS.md` ("On every iteration, raise `RR.VERSION`…"): la v4 empieza con el Paso 4 del milestone de pines y se sigue subiendo 0.1 por iteración.
  Añade en `AGENTS.md` una línea que diga que `../vidao_prototype_v3/` es una copia congelada de la v3.164 (no se edita, salvo su clave de guardado) y por qué existe.

### 3. Formato de las etiquetas (proponlo en el plan)
Un archivo JSON estático por diseño y por reel, junto a los assets (propón la carpeta, p. ej. `assets/detections/`), que la página solo **lee**. Requisitos:
- Coordenadas en **0–1 del archivo original** (igual que los pines), nunca en px de pantalla. Recuadro `{ x, y, w, h }` (esquina superior izquierda y tamaño). Si quieres prever una silueta (polígono), que sea opcional.
- Cada elemento: `id` estable dentro del archivo, `label` en español ("Persona", "Rostro", "Texto", "Logo", "Fondo"…), `kind` o categoría si ayuda, `score` (0–1) opcional, y para texto el texto leído (`text`).
  Prevé un campo opcional para **qué personaje** es (enlace a `assets/characters/`, `characterId`), aunque en este paso no se llene de forma automática.
- Reels: muestras en el tiempo (decisión ya tomada: **cada 1 s y en cada corte de escena**), cada una con su `t` y sus elementos; un pin usará la muestra más cercana a su `t`.
  Si un mismo elemento aparece en varias muestras, conviene que comparta `id` (seguimiento), opcional.
- Cabecera: `schema` (versión del formato), el archivo al que pertenece (nombre y tamaño original `width` / `height`, y en reels `duration` y `fps`), `source` (`"manual"` hoy; el generador real pondrá su nombre y versión) y `createdAt`.
- Documenta el formato en `DECISIONS.md` (sección nueva "§9 Detected elements" o dentro de §8; propón cuál) en inglés, como el resto del archivo, con un ejemplo corto. Dilo claro: **el generador futuro (4d) debe producir exactamente este formato**, así la interfaz no cambia.
- Prevé cómo guardará un pin el elemento elegido (p. ej. `element: { id, label }` dentro del pin, sin copiar el recuadro entero o copiándolo; justifica). No lo programes aún en la interfaz; deja `RR.makePin` aceptándolo si es trivial, o anótalo para el 4b.

### 4. Etiquetas fijas del material del prototipo
- Escribe los JSON de los **3 diseños** (`assets/diseño/`) y los **6 reels** (`assets/video/`), con `source: "manual"`.
- Para mirarlos: los diseños, ábrelos con tu herramienta de lectura de imágenes. Los reels: extrae cuadros con `ffmpeg` (está instalado en `/opt/homebrew/bin/ffmpeg`) **a una carpeta temporal fuera del proyecto**, cada 1 s y en los cortes de escena
  (`select='gt(scene,0.3)'` o similar), y míralos en tamaño pequeño para gastar poco. Los tamaños originales, con `ffprobe` o `naturalWidth` / `videoWidth`.
- Recuadros aproximados están bien (es un prototipo y el usuario los revisará), pero que encierren de verdad el elemento. Pocos elementos por muestra (los importantes: personas, rostros, texto visible, logos, objetos protagonistas), no decenas.
- Si un reel es largo, no hace falta mirar cada segundo con detalle: agrupa los segundos sin cambios (el mismo elemento en el mismo lugar) y explica en el reporte cómo lo hiciste.
- Añade a `drafts/pines-check.js` una función que **dibuje los recuadros** de un JSON sobre el diseño o el cuadro del reel visible (para que el usuario los revise a ojo en el navegador), documentada en el archivo.
  Debe usar `RR.mediaMap` / `RR.fromMedia`, para probar de paso que las coordenadas casan con lo que se ve (contain, cover, zoom, modo `#canvas`).
- Un cargador mínimo en `js/pins.js` (p. ej. `RR.loadDetections(mediaKey)` que hace `fetch` del JSON, lo guarda en memoria y devuelve la muestra más cercana a un `t`). Sin interfaz: lo usará el 4b.
  Si el JSON falta o falla, la app sigue igual que la v3 (sin errores en consola más allá de un aviso).

## Reglas que no cambian
- Nada de lo que se ve en la app cambia en este paso: pines, contadores, puntos rojos y textos siguen igual (DECISIONS §1).
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`.
- Nada de ML ni de modelos en este paso (ni en el navegador ni instalados): las etiquetas son manuales. El generador es el 4d.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Comentarios según `AGENTS.md` (qué hace y por qué, sin historia).

## Verificación
- Mínima y automática: la app principal abre en v4.0 sin errores; los 9 JSON se cargan con `RR.loadDetections` y pasan una validación de formato (todas las coordenadas entre 0 y 1, `t` dentro de la duración);
  la función de dibujo del banco muestra los recuadros alineados en un diseño (con y sin zoom) y en un reel (normal y `#canvas`); la copia v3 abre en `http://127.0.0.1:5500/vidao_prototype_v3/`, dice v3.164 y guarda con su propia clave
  (el progreso de una no aparece en la otra); `PC.backup()` / `PC.restore()`. Máximo 2 capturas pequeñas.
- Deja las pruebas para el usuario en `drafts/pines-pruebas-paso-4a.md`, en lenguaje muy sencillo y **en tabla** numerada con estas columnas: **#, Prioridad, Qué hacer, Qué debe pasar** (Prioridad: Vital, Alta, Media u Opcional; sin columna ✅/❌: el usuario contesta en el chat con los números que fallen).
  Incluye: abrir las dos versiones, que no se mezclan, y revisar a ojo los recuadros de cada diseño y reel con la función del banco (explica paso a paso cómo pegarla en la consola, o mejor, deja un modo con `#recuadros` en la dirección que la active, si es sencillo y no afecta a la app normal).

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4a-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4a.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Incluye: el tamaño de la copia v3, cuántos elementos y muestras tiene cada JSON, y una estimación de cuánto tardaste en etiquetar a mano (sirve para comparar con el generador automático).
Al final, propón un mensaje de commit de una línea con el formato `v. 4.0: …` (usa la versión final si hubo correcciones).

No hagas commits.
