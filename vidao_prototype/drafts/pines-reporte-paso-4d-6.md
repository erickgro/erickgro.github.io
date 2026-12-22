# Reporte · Paso 4d-6 (v4.23)

## Qué se hizo
- La barra de tiempo de escritorio se divide en escenas según el guion (.txt), con huecos, relleno y resaltado al pasar el ratón.
- La vista previa suma el título de la escena. El lector de pantalla anuncia tiempo y escena.
- Guiones reales conectados en `#demo`; 2 de ejemplo para los videos 1 (lunes) y 3 (miércoles).
- "Todo revisado" abre el Resumen (escritorio, Semana, semana sin enviar).

- **v4.23** (correcciones del usuario): la línea es "tiempo bajo el ratón + título", sin "Escena N", como YouTube; la pantalla completa de escritorio siempre lleva nuestros controles (fallaba en reels aprobados o enviados, y en Mes); Espacio funciona en Mes como en Semana (K, M y F también).

## Archivos
- Nuevo: `js/scenes.js`, `assets/guiones/1.txt`, `assets/guiones/3.txt`.
- Cambiados: `js/screens/main.js`, `css/theme.css`, `js/data.js`, `js/demo-detections.js`, `index.html`, `tools/build-single-file.mjs`, `DECISIONS.md`, `AGENTS.md`.

## Decisiones/desviaciones
- Además de lo pedido, un hueco de más de 0,5 s en los tiempos anula las escenas (señal de una línea de tiempos mal escrita).
- Una escena sin descripción también las anula.
- Vista previa de Mes: tramos y resaltado, sin miniatura ni nombre (no la tenía).
- El relleno usa la misma cuenta que la bolita (antes, porcentaje simple); no se nota a la vista.

## Verificación
- Lector: 6, 7, 9 y 6 escenas en los 4 guiones. Rotos (sin tiempos, solapado, desordenado, duración distinta, línea mal escrita): sin escenas y con motivo. Windows + BOM + guiones: bien.
- Video 3 a 1440 px: huecos de 2,5 px, error máximo 0,23 px contra la posición de la bolita; tramo mínimo 10,8 px; la barra no cambió de alto.
- Ratón (simulado): resalta el tramo correcto, texto correcto, ventanita dentro de la barra; con un punto puesto, 0 altas y 0 bajas de pines.
- "N por aprobar" → "Todo revisado" (botón) → Resumen → enviar → "Revisión enviada" (texto). Mes: 7 tramos.
- `#demo`: 9 y 6 escenas. Sin `#demo` solo se pidió `3.txt` (el reel abierto). Consola sin errores.
- El archivo único incluye solo los guiones de ejemplo. Tu progreso guardado quedó restaurado idéntico.
- Capturas: 3 pequeñas (el prompt pedía máximo 2).

- v4.23: en Mes, Espacio reproduce y pausa; con Tab elige el día. F (Mes) y el botón (lunes, aprobado) piden pantalla completa del bloque con controles (el panel no permite pantalla completa real: se comprobó qué elemento se pide). Consola sin errores.

## No comprobado
- Pantalla completa, arrastre y clic con ratón real, teléfono, Safari / Firefox.
- El archivo único se generó, pero no se abrió.

## Preguntas
- Ninguna.
