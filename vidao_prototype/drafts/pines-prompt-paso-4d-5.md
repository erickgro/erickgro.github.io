Eres el implementador del **Paso 4d-5** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.** El plan incluye la tabla de etiquetas del cambio 3.

## Contexto
- La app va en v4.20 (commit `73954e7`). Reels en escritorio ya tiene pines, globo, puntitos en una fila propia sobre la barra de tiempo, atajos y tooltips propios.
- El 4d-5 anterior (vista previa al pasar sobre la etiqueta de una **tarjeta**) **se descartó**. Lo reemplaza este paso: **vista previa en la barra de tiempo**, como YouTube.
- El paso siguiente (**4d-6**) dividirá la barra en **escenas** a partir de los guiones. **No lo hagas aquí**, pero deja la vista previa lista para recibir una línea más de texto ("Escena 4 · …").
- Diseño en escritorio con la misma regla que Reels es el **4e**. Tampoco va aquí.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`: **Reglas de economía**, "Paso 4d-4" y "Decisiones tras el Paso 4d-4".
   - `js/screens/*.js`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo, y de `DECISIONS.md`: §1, §3, §5, §9 y, en §8, "Marks row…", "Player keys…" y "Mostrar puntos = the eye".
3. En `js/screens/main.js`: `ScrubMarks`, `PlayerControls`, `Player` (`togglePins`, `hoverMark`, `seek`), `WeekRow`, `monthBadge`, `monthPill`. En `js/demo-detections.js`, la cabecera y cómo se carga (`js/pins.js`, `grep -n PORTFOLIO-DEMO`).

## Cambios a hacer

### 1. Los 2 videos nuevos, solo con `#demo`
Archivos ya puestos por el usuario: `assets/video/PB-01-v9.mp4` (42 s, 30 fps) y `assets/video/STN-1207-v2.mp4` (30,9 s, 24 fps), ambos 720×1280; sus detecciones en `assets/detections-colab/`; sus guiones en `assets/guiones/`.
- **Con `#demo`** aparecen en la semana por revisar (`w48`), en los dos primeros días, en lugar de los videos 1 y 2. **Sin `#demo`** todo se ve como hoy y no se descarga nada de ellos (ni video, ni póster, ni JSON). Funciona al recargar con la clave, igual que el demo actual.
- Es parte del demo de portafolio, no del producto: datos y lógica en `js/demo-detections.js`, con enganches mínimos marcados `PORTFOLIO-DEMO`. Ojo al orden de carga: ese archivo se carga desde `js/pins.js`, **después** de `js/data.js` y `js/store.js`.
- **Guardado aparte:** los cambios se guardan por semana y día (`w48-0`), no por video. Si `#demo` compartiera el `localStorage`, un pin puesto en el video 1 saldría sobre PB-01. Con `#demo` usa otra clave (como ya hace `#largos` en `js/store.js`, `STORAGE_KEY`).
- **Detecciones:** copia los dos JSON a `assets/detections/` (el cargador busca ahí, con el nombre del video). `media.src` dice `PB-01-v9.mp4` y debe decir `assets/video/PB-01-v9.mp4` (§9); lo mismo en STN. Pásales `node tools/validate_detections.js assets/detections`.
- Genera sus pósters (primer cuadro) en `assets/posters/` y ponles título y `fps` correctos.

### 2. Vista previa en la barra de tiempo (Reels, solo escritorio)
Al pasar el ratón sobre la barra aparece encima una miniatura del cuadro de ese momento y, debajo, el tiempo ("0:14").
- **Miniaturas preparadas de antemano**, no un segundo `<video>`: los videos solo tienen un cuadro clave cada 5–8 s, así que buscar en vivo iría a tirones. Una sola imagen por video con todos sus cuadros en cuadrícula (*sprite*), y se mueve el fondo por CSS.
  Medido por el orquestador con `ffmpeg` (instalado): 2 cuadros por segundo, 180 px de ancho, 10 columnas, WebP calidad 60 → 93–301 KB por video, unos 1,7 MB los ocho.
- Crea `tools/miniaturas.mjs` (Node + ffmpeg, sin dependencias) que genere `assets/miniaturas/<nombre>.webp` y los datos que necesita la app (intervalo, columnas, cantidad, tamaño). Comprueba que cada cuadro corresponde a su tiempo (el filtro `fps` de ffmpeg redondea): error máximo ±0,25 s.
- Se descarga **solo cuando hace falta** (la primera vez que el ratón entra en la barra de ese reel). Mientras carga, o si falta el archivo, se ve solo el tiempo.
- **Tamaño y forma:** la del video (9:16, cuadrado…), ~96 px de ancho en verticales, esquinas y borde de la app. Centrada en el ratón, sin salirse de la columna del reel; el tiempo sigue el mismo límite.
- **Sin choques con lo que ya hay:** queda por encima de la fila de puntitos. Con el ratón sobre un **puntito** manda su etiqueta y la vista previa no sale. No estorba el clic ni el arrastre (`pointer-events: none`). Al arrastrar la barra también se ve.
- El tiempo bajo el ratón usa la misma cuenta que los puntitos (`X(t)` en `ScrubMarks`: la bolita recorre 6,5 px menos por lado), para que el clic caiga en lo que muestra la miniatura.
- **Fluidez:** mueve la vista previa escribiendo en el elemento (una vez por cuadro), no con un `setState` por cada movimiento. No debe remontar pines (`PC.mounts()`) ni despertar al observador de `RR.PointBox`, que vigila los cambios de estilo del escenario.
- Solo ratón (`pointerType === 'mouse'`). Funciona también en pantalla completa. El teléfono no cambia. Con teclado no sale (la barra ya anuncia su valor).
- Anota en `DECISIONS.md` §8, en una línea, la recomendación para la plataforma real: el servidor genera esta imagen al subir cada video.

### 3. Etiquetas de estado iguales en todo el sistema
Hoy el teléfono en Semana dice "N de N reels aprobados" y el resto dice "N por aprobar".
- **Teléfono, Semana:** mismo texto y estilo que escritorio: "N por aprobar" / "Todo revisado" / "Revisión enviada" / "Sin reels esta semana". **Al tocarla sigue abriendo el Resumen** (decisión del usuario: es el único acceso a "Ya terminé, avisar al equipo"). También con "Todo revisado", que es justo cuando se avisa. Su nombre accesible debe decir que abre el resumen.
- **Un solo lugar** decide el texto para semana y mes (hoy hay dos cálculos: `WeekRow` y `monthBadge`), siempre con `RR.needsDecision`.
- En el plan, entrega una **tabla** (situación × Semana / Mes × escritorio / teléfono, hoy y propuesto). Diferencias ya vistas por el orquestador que debes resolver ahí:
  - semana aún en producción: Semana dice "Sin reels esta semana" y Mes dice "En producción";
  - todo ya enviado: Semana dice "Revisión enviada" con candado y Mes dice "Todo revisado";
  - "Todo revisado" lleva palomita en Diseño (teléfono) y no en Reels.
- Actualiza el comentario del código y `DECISIONS.md` §1 si cambia la regla.

### 4. Switch Semana / Mes en el teléfono
La pista usa `--player` (0 0 0) sobre un fondo casi igual (`--background` 9 11 9), así que no se distingue. **No existe un tono más oscuro**: ya es negro. Solo en < 900 px, aclara la pista (propuesta: `--surface`) y también la pastilla (propuesta: `--surface-3`) para que las dos se distingan. Escritorio igual que hoy.

### 5. Botón de puntos mientras se reproduce (escritorio)
Hoy, al reproducir, sale tachado y pulsarlo solo cambia la preferencia, sin efecto visible. Nueva regla: **si el reel se está reproduciendo, el botón y la tecla P lo pausan y muestran los puntos** (preferencia encendida). En pausa funciona como hoy. El nombre, el tooltip y `aria-pressed` deben coincidir con lo que se ve (al reproducir: "Mostrar puntos", no pulsado).

### Ya funciona (no lo toques)
Los tooltips con teclas ya se adaptan al sistema: `RR.SEND_KEYS` (`js/ui.js`) da ⌘↵ en Mac, iPhone y iPad, y Ctrl+↵ en los demás. Las otras teclas (Espacio, Esc, K, M, F, P) son iguales en todos.

## Reglas que no cambian
- Señalar nunca es decidir (DECISIONS §1). Pin = coordenadas 0–1 del archivo original y su **punta**, con `t` y `frame`.
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Tooltips con `data-tip`, sin `title` nuevos. Comentarios según `AGENTS.md`.
- Sube `RR.VERSION` a **v4.21** y 0,1 más por cada corrección posterior.
- El repositorio es **público**. El usuario autorizó publicar estos 2 videos con sus guiones y detecciones. No añadas ningún otro material del cliente.

## Verificación
- Mínima y automática: `PC.backup()` / `PC.restore()`; sin `#demo`, 0 peticiones a los archivos nuevos del demo; con `#demo`, los dos reels cargan y sus pines no aparecen al quitar la clave; el tiempo de la vista previa coincide con `currentTime` tras el clic (inicio, medio y final de la barra);
  la vista previa no se sale de la columna; `PC.mounts()` sin altas ni bajas al mover el ratón por la barra; consola sin errores. Máximo 2 capturas pequeñas.
- Pruebas en `drafts/pines-pruebas-paso-4d-5.md`, en lenguaje muy sencillo y **en tabla** numerada: **#, Prioridad, Qué hacer, Qué debe pasar** (sin columna ✅/❌). Incluye: vista previa (bordes, puntitos, arrastre, pantalla completa, reel cuadrado), `#demo` encendido y apagado, recuadros en los 2 videos nuevos,
  etiquetas en Semana y Mes en los dos tamaños, el Resumen en el teléfono, el switch y el botón de puntos / tecla P.
- Si el usuario pide cambios después del reporte, **actualiza el reporte** y la versión.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4d-5-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4d-5.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.21: …`. En los mensajes al usuario, da los archivos que deba abrir como enlaces clicables.

No hagas commits.
