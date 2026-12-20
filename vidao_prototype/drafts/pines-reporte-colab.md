# Reporte: etiquetas guiadas por el guion (v2) en Colab

Generador: `tools/colab/detecciones-v<versión>.ipynb` (corrida 3 = v2.2, corrida 4 = v2.3) · listas de elementos: `tools/colab/prompt-elementos.md` · plan y decisiones: `drafts/pines-handoff-detecciones.md`.
Material del cliente: fuera del repo, en `~/Documents/material-cliente/` (afinar: 4 reels + 3 imágenes · a ciegas: 2 reels).

## 1. Tiempo y recursos

"× duración" = segundos de cálculo ÷ segundos del video (1× = tarda lo mismo que dura el video).
Las dos columnas del equipo del cliente quedan **pendientes** hasta tener sus especificaciones; entonces se estiman a partir de las etapas medidas en Colab
(`_tiempos.json`) y, si el cliente aprueba, se miden de verdad en su equipo.

| # | Archivo | Grupo | Duración | Colab: tiempo | Colab: × duración | Colab: memoria pico | Equipo del cliente: estimado | Equipo del cliente: medido |
|---|---|---|---|---|---|---|---|---|
| 1 | PB-01-v9.mp4 | afinar | 42,0 s | 107 s (corrida 3) | 2,6× | 3,0 GB | pendiente | pendiente |
| 2 | STN-1207-v2.mp4 | afinar | 30,9 s | 72 s (corrida 3) | 2,3× | 3,0 GB | pendiente | pendiente |
| 3 | TC-1207-v5.mp4 | afinar | 41,5 s | 184 s (corrida 3) | 4,4× | 3,0 GB | pendiente | pendiente |
| 4 | TC-1211-ani-v2.mp4 | afinar | 42,0 s | 71 s (corrida 3) | 1,7× | 3,0 GB | pendiente | pendiente |
| 5 | PB-DIS-bazar-01-grupo.jpg | afinar | imagen | 1 s | | 2,4–2,9 GB | pendiente | pendiente |
| 6 | PB-hielera-rosa.jpg | afinar (sin guion) | imagen | 1 s | | 2,4–2,9 GB | pendiente | pendiente |
| 7 | PB-portaprecio-fresas.jpg | afinar (sin guion) | imagen | 1 s | | 2,4–2,9 GB | pendiente | pendiente |
| 8 | LUM-1207-v10.mp4 | a ciegas | | | | | pendiente | pendiente |
| 9 | PB-1207-v1.mp4 | a ciegas | | | | | pendiente | pendiente |

Equipo de Colab: GPU T4 (gratis).
Etapas de STN-1207-v2 (s): cortes 3,3 · fotogramas 16,8 · texto 6,3 · DINO 21,6 · CLIP 1,5 (33 fotogramas, 120 cajas, 37 con nombre del guion). El intento v1 tardaba ~18× la duración; v2, 1,6×.
Equipo del cliente: (pendiente).
Volumen del cliente: ~4 videos por semana de menos de 1 min.

## 2. Calidad (revisión a ojo)

Por cada reel, 10 momentos al azar (las imágenes: una sola revisión). En cada momento se cuenta cada caja mostrada:
- **Específicas bien / mostradas**: cajas con nombre del guion cuyo nombre y lugar son correctos. Un nombre específico equivocado cuenta como error, aunque la genérica habría estado bien.
- **Genéricas bien / mostradas**: lo mismo para Personaje, Rostro, Objeto, Texto, Logo, Interfaz y Gráfico.
- **Heredadas**: cajas de algo que ya no está en pantalla (de la escena anterior). Meta: 0.
- **En borroso o transición**: cajas en un fotograma borroso o de transición. Meta: 0.
- **Faltantes**: cosas claras y grandes sin caja (no es error grave: la regla es precisión antes que detalle; sirve para saber cuánto se pierde).

Meta de precisión: ≥ 90 % (específicas y genéricas por separado).

| # | Archivo | Específicas bien / mostradas | Genéricas bien / mostradas | Heredadas | En borroso o transición | Faltantes | Veredicto |
|---|---|---|---|---|---|---|---|
| 1 | PB-01-v9.mp4 | 8/9 (89 %) | 21/23 (91 %) | 0 | 0 | 0 | corrida 3 (corrida 2: 80 % / 92 %) |
| 2 | STN-1207-v2.mp4 | 6/9 (67 %) | 12/13 (92 %) | 0 | 0 | 10 | corrida 4 (ojos nuevos, faltantes contados estricto) |
| 3 | TC-1207-v5.mp4 | 16/16 (100 %) | 18/18 (100 %) | 0 | 0 | 3 | corrida 3 (corrida 2: 94 % / 91 %) |
| 4 | TC-1211-ani-v2.mp4 | 8/8 (100 %) | 16/17 (94 %) | 0 | 0 | 9 | corrida 4 (ojos nuevos, faltantes contados estricto) |
| 5 | PB-DIS-bazar-01-grupo.jpg | | | | | | |
| 6 | PB-hielera-rosa.jpg | | | | | | |
| 7 | PB-portaprecio-fresas.jpg | | | | | | |
| 8 | LUM-1207-v10.mp4 | | | | | | |
| 9 | PB-1207-v1.mp4 | | | | | | |

## Corrida 1 (2026-12-19) · resultados y lo que se corrigió

Tiempos en T4 (memoria pico ~3 GB en todos): STN 50 s (1,6×) · PB-01 74 s (1,8×) · TC-1211 59 s (1,4×) · TC-1207 85 s (2,1×, **sin guion** por error al subir) · imágenes ≈ 1 s cada una.

Revisión del usuario (solo PB-01, 10 momentos): del guion 3/8 (38 %) · genéricas 17/22 (77 %) · heredadas 2 · borroso 0 · faltantes 4. La imagen del bazar salió sin cajas.

Causas encontradas en los JSON:
1. **Retraso con la cámara en movimiento**: una muestra por segundo no alcanza en acercamientos (la imagen cambia ~0,05–0,12 por segundo contra ~0,01–0,03 en tomas quietas).
   Las cajas se quedaban en el lugar de la muestra anterior. Arreglo: donde hay movimiento se añaden muestras hasta una cada 0,25 s.
2. **Nombre de lo que hay dentro de una caja grande** ("Estómago" sobre el cuerpo entero, "Sello «REALIDAD»" sobre el papel): CLIP mira el recorte y elige lo de adentro.
   Arreglo: DINO y CLIP deben coincidir (misma frase para el nombre, mismo tipo para la genérica).
3. **Nombres que parpadean** (Ratón → Gráfico → Ratón) y dos cajas con el mismo nombre (el analizador): arreglo, una pista con nombre lo conserva y un nombre solo va en una caja por muestra.
4. **Imágenes demasiado estrictas** (pedían la confianza de "segura"): ahora basta el acuerdo DINO/CLIP.
5. Colab renombró un archivo repetido como "PB-01-v9 (1).mp4" y lo procesó sin guion: la celda 3 ahora guarda el nombre real.

Los JSON ahora incluyen `dino` y `clip` por caja (campos extra que la página ignora) para afinar con datos.

## Corrida 2 (2026-12-19) · resultados y lo que se corrigió

Tiempos en T4 (memoria pico ~3 GB): PB-01 114 s (2,7×) · STN 81 s (2,6×) · TC-1207 206 s (5,0×, ahora con guion) · TC-1211 80 s (1,9×) · imágenes ≈ 1 s.
Más lenta que la 1 por las muestras extra donde la cámara se mueve. Todo en una sola sesión gratis de Colab.

Revisión del usuario (10 momentos por reel): PB-01 del guion 8/10 (80 %, antes 38 %) · genéricas 22/24 (92 %, antes 77 %) · TC-1207 17/18 (94 %) · 29/32 (91 %).
Heredadas, borroso y faltantes: 0 en los dos.

Lo que vio el usuario fuera de los 10 momentos, y la causa en los JSON:
1. **"Cerebro" sobre el torso** (PB-01, 8,8–9,2 s): la escena del guion 8,5–12,6 s tiene un solo elemento ("Cerebro") y empieza antes de que la cámara llegue
   a la cabeza. Con una sola opción, CLIP no tenía con qué comparar (el margen sobre la 2.ª opción valía 1). Arreglo: **señuelos**, CLIP también compara con los
   elementos de la escena anterior y la siguiente; si uno gana, no hay nombre de esta escena (como mucho, genérica).
2. **Cajas que se quedan atrás en acercamientos y alejamientos**: el lector muestra la última muestra, así que entre dos muestras la caja no se mueve (hasta 0,25 s de retraso).
   En TC-1207, entre 36 s y 37 s no hubo ninguna muestra extra: el punto medio caía en un fotograma agitado y se descartaba, y las cajas de 36 s se quedaron un segundo entero.
   Arreglos: (a) **muestras intermedias cada 0,1 s** con cada caja a medio camino entre dos muestras (solo lo que tiene el mismo id en las dos; el formato no cambia);
   (b) si el punto medio cae en un fotograma agitado, se usa uno limpio cerca; (c) una transición **entre** dos muestras pone una muestra vacía y luego una limpia;
   (d) el seguimiento enlaza la misma cosa aunque ya no se solape por un movimiento rápido (cercanía y tamaño parecido; el texto no).
3. **Demasiadas cajas de texto** (ticket del fondo con texto ilegible, palabras sueltas): texto más bajo que 1,8 % de la altura se ignora (antes 1,2 %), las líneas se juntan
   en bloques con más margen, y el texto dentro de un objeto o gráfico no muy grande (post-it, ticket) queda cubierto por esa caja. Estimado sobre los JSON de la corrida 2:
   TC-1207 de 380 a ~208 cajas de texto, STN de 134 a ~63.

## Corrida 3 (2026-12-19) · resultados

Tiempos en T4: PB-01 107 s (2,6×) · STN 72 s (2,3×) · TC-1207 184 s (4,4×) · TC-1211 71 s (1,7×) · imágenes ≈ 1 s. Muestras intermedias: 48–127 por reel.
Revisión: PB-01 89 % / 91 % · TC-1207 100 % / 100 % · 0 heredadas, 0 en borroso; TC-1207 con 3 faltantes. Mejoró el texto sobrante y los acercamientos.

Lo que queda, con su causa en los JSON:
1. **"Texto" sobre la textura del cerebro de plastilina** (PB-01, primeros segundos): falso positivo del detector de texto; la caja es más alta que ancha en píxeles,
   cosa que un bloque de texto real casi nunca es. Sigue a la imagen porque el seguimiento y las muestras intermedias funcionan.
2. **La neurona sale como "Cerebro"** (PB-01, ~12,0 s, antes del cambio de escena del guion en 12,6 s): la caja era solo genérica, pero tomó el nombre
   de la pista del cerebro ("una pista con nombre conserva el nombre"), aunque CLIP prefería el señuelo "Neurona".
3. **Post-its que aparecen y desaparecen** (TC-1207): en algunas muestras uno no pasa los umbrales; la pista se corta en vez de saltar el hueco.
   "el del PIN" siempre sale genérico (CLIP no distingue bien el post-it rosa del amarillo): correcto por la regla de precisión.

Arreglado en el cuaderno **v2.3** (corrida 4, en `resultados-4/`): (1) un bloque de texto más alto que ancho en píxeles se descarta;
(2) si CLIP prefiere un señuelo, la caja no hereda el nombre de la pista, y cada nombre lleva su propio id (no se interpola de un nombre a otro);
(3) una cosa que falta en una o dos muestras y vuelve antes de 1 s se enlaza y el hueco se rellena con la caja a medio camino (`relleno: true`, no para el texto).

## Corrida 4 (2026-12-19, cuaderno v2.3) · resultados

Tiempos en T4: PB-01 111 s (2,6×) · STN 77 s (2,5×) · TC-1207 177 s (4,3×) · TC-1211 76 s (1,8×) · imágenes ≈ 1 s.
Revisión con ojos nuevos (videos no usados para afinar a mano) y faltantes contados de forma estricta:
STN 67 % del guion / 92 % genéricas, 10 faltantes · TC-1211 100 % / 94 %, 9 faltantes · 0 heredadas y 0 en borroso en los dos.
PB-01: el texto sobre el cerebro y la neurona "Cerebro" ya no aparecen; quedan instantes sin texto en transiciones.
Problemas vistos: en STN el nombre "Analizador" salta a otra caja (el tubo) y el analizador real baja a genérica cuando aparecen textos;
en TC-1211 el inicio y las entradas de bajo contraste (el "48") quedan sin cajas (se toman por borrosas); en TC-1207 cajas que fallan
al empezar movimientos o transiciones y líneas de texto sueltas dentro de bloques.
Lectura: en los videos usados para afinar se llegó a la meta; en uno de los dos nuevos (STN) el nombre del guion queda muy por debajo (67 %)
y faltan muchas cosas claras. Es la señal de sobreajuste prevista antes de la prueba a ciegas.

## 3. Veredicto

**Rojo para el generador automático: se detiene (usuario, 2026-12-19), sin prueba a ciegas.**

- Lo que funciona: 0 cajas heredadas y 0 en fotogramas borrosos en las cuatro corridas revisadas; genéricas ≥ 91 % en los cuatro reels; rápido
  (1,7–4,3× la duración en una T4 gratis, ~3 GB) y sin ajustes por video.
- Lo que no: en un video nuevo (STN) el nombre del guion acierta 67 %, y con criterio estricto faltan ~10 cosas claras por video (STN, TC-1211).
  Cada ronda arreglaba lo visto en unos videos y aparecían problemas distintos en otros (sobreajuste). Techo realista con modelos genéricos y
  material tan variado: ~85–95 % de precisión con bastantes faltantes. No es entregable como función sólida.
- Regla de parada acordada: si los videos nuevos no llegan a la meta, se para. STN no llegó.
- Qué sigue: (a) la demo usa etiquetas escritas a mano (formato de `DECISIONS.md` §9, ya en `assets/detections/`); (b) para un producto real, que el
  orquestador del cliente guarde caja y tiempo de cada capa al componer el video (exacto, sin modelos). Preguntar al cliente cómo arma sus videos.
- Lo hecho queda guardado por si se retoma: `tools/colab/detecciones-v2.3.ipynb` (y anteriores), `tools/revisar.html`, `tools/validate_detections.js`, este reporte.
