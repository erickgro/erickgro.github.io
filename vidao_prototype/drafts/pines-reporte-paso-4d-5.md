# Reporte Paso 4d-5 (v4.21)

## Qué se hizo
- `#demo`: 2 reels nuevos en lunes y martes de la semana por revisar, limpios, con su avance guardado aparte, pósters y detecciones.
- Barra de tiempo (escritorio): miniatura y tiempo al pasar el ratón, también al arrastrar; lista para una línea de "Escena" (`caption`).
- Miniaturas de los 8 reels hechas con `tools/miniaturas.mjs` (1,8 MB en total; cada una se baja al pasar el ratón).
- Una sola regla para las etiquetas de Semana y Mes; en el teléfono la de Semana abre el Resumen.
- Teléfono: switch Semana / Mes más claro. Escritorio: botón de puntos / P pausan y muestran los puntos.

## Archivos
- Nuevos: `tools/miniaturas.mjs`, `assets/miniaturas/` (8 `.webp` + 8 `.json`), 2 pósters, 2 JSON en `assets/detections/`.
- Cambiados: `js/screens/main.js`, `css/theme.css`, `js/demo-detections.js`, `js/store.js`, `js/data.js` (versión), `tools/build-single-file.mjs`, `DECISIONS.md`, `AGENTS.md`.
- Para el commit, además: `assets/video/PB-01-v9.mp4`, `STN-1207-v2.mp4`, `assets/guiones/`, `assets/detections-colab/` (solo los 2 nuevos).

## Decisiones/desviaciones
- "En producción" también en Semana; "Revisión enviada" en Mes solo si todos sus reels están enviados; palomita en "Todo revisado".
- En teléfono, "Todo revisado" y "Revisión enviada" llevan borde fino (en escritorio son texto plano) para que se note que se tocan.
- Los cuadros de las miniaturas se eligen por número, no con el filtro `fps`. Error medido máximo: 0,23 s.
- El archivo único (`build-single-file.mjs`) ahora incluye las miniaturas y deja fuera los 2 videos del demo.

## Verificación (navegador, automática)
- Sin `#demo`: 0 peticiones a videos, pósters, JSON o código del demo; sin errores en consola.
- Con `#demo`: los 2 reels cargan (42 s y 30,9 s), recuadros visibles en ambos; el punto de prueba no aparece sin la clave.
- Vista previa: tiempo = `currentTime` tras el clic (inicio, medio, final); no se sale de la columna; queda 4 px sobre los puntitos;
  sobre un puntito sale solo su etiqueta; `PC.mounts()` sin altas ni bajas; reel cuadrado 128×128.
- Botón / P al reproducir: pausa y muestra; nombre y `aria-pressed` correctos.
- Teléfono (375 px): textos de la etiqueta, Resumen al tocar, colores del switch.
- El guardado del navegador se restauró como estaba.

## No comprobado
- Pantalla completa, arrastre de la barra con ratón real, Safari y Firefox, iPad, `#canvas`, el archivo único.
- `#recuadros` no se usó; los recuadros se miraron en 2 momentos, no en todo el video.

## Preguntas
- Ninguna. Sigue pendiente de antes: en escritorio no hay acceso al Resumen.
