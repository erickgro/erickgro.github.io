# Milestone "Pines" · estado y reglas (para el orquestador y los implementadores)

Este archivo es la memoria del milestone. Quien coordina lo lee al empezar y lo **actualiza al cerrar cada paso**
(estado, decisiones nuevas, preguntas abiertas). No es parte de la app.

## Objetivo
En el prototipo del cliente ("Revisión de reels"), al pedir cambios el cliente puede señalar puntos (después: elementos detectados
con etiqueta y recuadros) en **diseños** y en **fotogramas de reels**. Un **administrador** (otra app que todavía no existe ni se maqueta)
recibirá esos señalamientos y debe verlos **en el mismo punto y el mismo instante**, con otra pantalla, otra resolución u otra copia
del archivo. El cliente puede usar móvil o escritorio, o redimensionar la ventana. Todo debe ser **gratuito** y sin backend
(GitHub Pages, sin build: React + htm por CDN).

## Reglas técnicas ya fijadas (detalle en DECISIONS.md §8 y AGENTS.md)
- Coordenadas normalizadas 0–1 respecto al **archivo original** (naturalWidth/Height; videoWidth/Height). Nunca px de pantalla.
- El punto guardado es la **punta** de la gota. Número de pin **estable** (no se reutiliza al borrar).
- Base compartida en `js/pins.js`: `RR.mediaMap` / `toMedia` / `fromMedia` (resuelven contain, cover y zoom), `RR.PinLayer`,
  `RR.makePin` (schema 1), `RR.PinChip`, `RR.PinBadge`, `RR.usePinFocus`, `RR.exportPins()` (JSON para el administrador).
- Modo canvas de Samsung: convertir con el `<canvas>` visible pero con el tamaño del **video**.
- Reels: el pin guarda `t` (exacto), `frame` y `media` (clave del reel, archivo, tamaño). Sin `snapshot` desde la v3.157.
  `fps` por video en `RR.VIDEOS`. Los archivos de video no tienen hash (limitación anotada).
- Señalar **nunca** es decidir: puntos rojos y contadores no cambian hasta enviar (DECISIONS §1).

## Decisiones de producto ya tomadas
- Primero escritorio, después móvil. El diseño de teléfono muestra los pines en solo lectura desde el Paso 1.
- Escritorio: clic en el diseño o en el video = pin (el video se pausa). Zoom de diseño solo con el botón +/−.
  Se quitó el ícono grande de reproducir sobre el video en escritorio; reproducir = botón de los controles + barra espaciadora.
- Pines de reel visibles solo a ±0.5 s de su instante; clic en la tarjeta salta a `t` y pausa.
- Etiquetas tipo Google Flow ("Personaje", "Rostro", "Nube"…): viables y gratis **precalculando offline** (script en `tools/`,
  modelos abiertos: Florence-2 / Grounding DINO / OWLv2 + SAM 2; JSON estático junto a los assets; nada de ML en el navegador).
  Extras recomendados: reconocer **qué personaje** es comparando con `assets/characters/` y enlazarlo con la etiqueta de cambio
  "Personaje" que ya existe; **OCR** del texto de los diseños ("Texto: 81 1234 5678"). Revisión manual del JSON (son 9 archivos).

## Plan y estado
**Milestone cerrado con el 4e (v4.25, 2026-12-24).** No hay pasos pendientes: el 5 se descartó, el 6 es solo una idea opcional y al teléfono no se pasa nada por ahora (decisión del usuario).

| Paso | Contenido | Estado |
|---|---|---|
| 1 | Base + pines en Diseño (escritorio), lectura en teléfono, exportar | **Hecho y verificado** (v3.138) |
| 2 | Pines en Reels (escritorio): t, frame, snapshot, #canvas, Espacio | **Hecho y verificado** (v3.139) |
| 3a | Crear pines en **Diseño** en móvil e iPad | **Hecho y verificado** (v3.142) |
| 3b | Crear pines en **Reels** en móvil e iPad | **Hecho y verificado** (v3.143) |
| 3c | **Layout del iPad**: cajón de la lista en 900–1200 px, la app no se encoge con el teclado en ≥ 900 px, foco al quitar un pin | **Hecho**, probado a mano por el usuario (v3.144); falta su commit |
| 3d | **Rediseño de pines en escritorio** (botón "Señalar", caja junto al pin, arrastrar, marcas en la línea de tiempo) | 3d-1 (v3.148), 3d-2 (v3.151, `52b1a70`), 3d-2b (v3.155, `f046673`), 3d-3 Diseño (v3.156, `8432752`) y 3d-4 cierre (v3.157, `db0c1b3`) **hechos y verificados**. Escritorio cerrado |
| 3e | **Pines en el teléfono** (sin hoja inferior, por decisión del usuario): mover con el dedo y lupa, "Mostrar puntos", selección, marcas en la barra, etiqueta "Punto N · 0:04"; 3e-3 pulido (barra propia, gota invertida, franja arriba con ✕) | **Hecho y verificado**: partes 1–2 (v3.158–v3.162, `e6c436c`) y 3e-3 (v3.163–v3.164, `66866bd`). **Etapa 3 cerrada** |
| 4 | Elementos detectados (v4). La detección automática **se descartó** (2026-12-20); queda solo un **demo de portafolio** en escritorio, oculto con una clave | 4a base (v4.1, `f18e271`) y 4b demo `#demo` aislado + copia v3 borrada (v4.2, falta commit) **hechos** |
| 4c | **Reels en escritorio, interacción**: clic = comentar (sin modo "Señalar en el video"), pantalla completa con controles, globo nuevo sin "Eliminar", pausa al escribir, pines ocultos al reproducir y botón de ojo | **Hecho y verificado** (v4.3) |
| 4c-2 | **Estilo y movimiento de pines** (todas las pantallas): cursor nuevo, pin inactivo/activo sin halo, mover con un clic aun con texto (animado), foco tras arrastrar, X de la caja, entrada de la caja tipo Figma | **Hecho y verificado** (v4.4) |
| 4d-1 | **Pin enviado (reels, escritorio)**: etiqueta que crece desde el pin al pasar el ratón (tipo Figma) y resalta la tarjeta, globo editar/eliminar, pulso desde la tarjeta | **Hecho** (v4.5, en `1ca4d1d`) |
| 4d-2 | **Línea de tiempo y estado**: primer cuadro real, puntitos en fila propia (28 px) con etiquetas, tarjeta entera resaltada, "Con cambios · N", flechas en orillas, reloj, sin "Punto" | **Hecho y verificado** (v4.9, commits `1ca4d1d` v4.8 con 4.2–4.8 y `ded2efa` v4.9; ya publicados) |
| 4d-3 | **Reproductor y teclado**: puntitos tachados al reproducir, Espacio según el foco, atajos K/M/F/P, tooltips propios (con motivo en botones apagados), pastilla Semana / Mes, transición de semanas y meses | **Hecho y verificado** (v4.13) |
| 4d-4 | **Botones e insignias**: tamaños y niveles de botón (variables), botones de las cajas iguales a "Enviar cambio", "Eliminar" discreto en el globo, insignias de pin / tiempo de las cajas y etiquetas con el mismo componente que las tarjetas (sin interacción) | **Hecho y verificado** (v4.20, commits `e235e86` y `73954e7`) |
| 4d-5 | **Vista previa en la barra de tiempo** (miniatura + tiempo, tipo YouTube; reemplaza la vista previa de tarjetas, **descartada**), 2 videos nuevos solo con `#demo`, etiquetas de estado iguales, switch del teléfono, botón de puntos que pausa | **Hecho y verificado** (v4.21, commit `2928878`) |
| 4d-6 | **Escenas en la barra de tiempo** a partir del guion (.txt), escritorio; "Todo revisado" abre el Resumen; pantalla completa y teclas también en Mes | **Hecho y verificado** (v4.23, commit `c6acd87`) |
| 4e | **Diseño en escritorio igual que Reels** (sin lo del tiempo): clic = comentar, etiqueta y globo del pin enviado, "Con cambios · N", tecla P | **Hecho y verificado** (v4.25, commit `d13d5ee`) |
| 5 | Recuadros (respaldo para lo no detectado) | **Descartado** (usuario, 2026-12-22) |
| 6 | IA en el dispositivo (opcional; medir antes en teléfonos reales) | Opcional |

Reportes de cada paso: `drafts/pines-reporte-paso-N.md`.

Entre pasos (fuera del milestone): `ad2f5f4` (v3.140) limpió los comentarios de todo el prototipo sin tocar código, y `6fb350a`
(v3.141) quitó `CHANGELOG.md`. Reglas nuevas en `AGENTS.md`: comentarios sin etiquetas `NEW` / `CHANGED (vX.Y)` ni historia
(sección "Comments"); por iteración solo se sube `RR.VERSION` y el mensaje del commit (`v. 3.14N: …`) es el registro.
Los números de línea de los archivos cambiaron: ubicar siempre con `grep -n`.

## Verificación del Paso 2 (orquestador, 2026-12-15) · aprobado
Banco `drafts/pines-check.js` (creado aquí), clics reales y servidor del usuario. Todo con maxPx 0 y el mismo píxel:
1440 y 950 px (video/contain), `#canvas` a 1440 px (pin creado con un clic en el canvas, medido sobre el canvas), teléfono a 390 px
("Ver cambios", video/cover). Clic con el video en marcha → pausa y pin (t=1,939, frame 58, snapshot de 16 KB, foco al campo).
Tarjeta → |currentTime − t| = 0 en escritorio, canvas y teléfono. Espacio reproduce con el foco en body y no al escribir.
Un pin sin enviar no cambia los contadores ni el progreso guardado (al enviar, reels pendientes pasa de 4 a 3: correcto). Diseño a 1440 px
sigue bien (pin sin `t`). Consola sin errores. localStorage restaurado idéntico.
Notas para el 3b (no bloquean): `save()` en `js/store.js` ignora en silencio un error de cuota, así que la propuesta 7 debe detectarlo ahí;
`ADD_COMMENT` con pin no respeta `createdAt` (hoy da igual, porque "Deshacer" devuelve el pin como borrador).

## Verificación del Paso 3a (orquestador, 2026-12-15) · aprobado
Con clics reales a 390×844 (emulación táctil): "Marcar punto" solo en "Pedir cambios" (no en la vista principal). Al marcar, la imagen
pasa de 278 a 366 px y se ocultan la lista y el cuadro de texto. Una franja vacía no hace nada; el toque coloca el pin
(x 0,3005 / y 0,601, igual al cálculo independiente), vuelve el layout normal y el foco pasa al campo. `maxPx 0` en las dos vistas y con
la altura reducida. Se probaron: mover (mismo número), Cancelar, cerrar y reabrir (el chip sigue), enviar (pin n.º 1; "Por aprobar" de
Diseño baja de 3 a 2), el siguiente pin es n.º 2 y "Quitar punto". Los contadores no cambian con un pin sin enviar. Al pasar de 390 a 1024 px
se ve el mismo píxel del archivo. iPad con un toque simulado: coloca el pin y lleva el foco al campo. Escritorio a 1440 px: clic, Esc y
`maxPx 0`. Consola sin errores. localStorage restaurado idéntico.
Observaciones:
- A 1024×768, Diseño usa 3 columnas y el diseño mide solo 176 px; en Reels a 950 px, el video mide 167 px. Se resuelve en el Paso 3c.
- Al cambiar de layout (teléfono ↔ escritorio) se cierra "Pedir cambios" y se vuelve a la pestaña inicial. Ya pasaba antes; el borrador sobrevive.
- Detalle de texto: al título de DECISIONS §8 le falta cerrar un paréntesis. Se corrige en el 3b.

## Paso 4a (2026-12-20) · aprobado
- v4.1, commit `f18e271` (solo lo de la app: §9, `assets/detections/`, cargador en `js/pins.js`, `#recuadros`, `tools/validate_detections.js`, prompt/pruebas/reporte del 4a).
  Revisión del orquestador: el cargador y `RR.makePin({ element })` no se llaman en la app normal; `#recuadros` solo se activa con esa clave. No interfiere con los pines.
- El usuario hizo las pruebas: bien. Corrección: `RR.elementsAt` usa la última muestra con `t` ≤ al del pin.
- Etiquetas manuales holgadas: sirven para probar el formato, no la calidad. Prueba con Colab (Grounded-SAM-2) hecha por el usuario en otro chat: **no llegó a la calidad aceptable** → detección descartada.
- **Sin commit, a decisión del usuario**: `tools/colab/`, `tools/revisar.html`, `assets/detections-colab/`, `assets/detections-manual/` y los borradores de Colab/portafolio.
  El material del cliente vive fuera del repo (público); revisar que nada de eso lo contenga antes de un commit.
- La carpeta `../vidao_prototype_v3/` (30 MB, sin git) se borra en el 4b; `AGENTS.md` aún tiene su sección "Frozen copy of v3" (se quita en el 4b).

## Paso 4d-5 (2026-12-21) · aprobado
- v4.21, commit `2928878` (hecho por el orquestador con el mensaje del usuario; sin push). Pruebas del usuario: bien.
- Revisión del orquestador (código, sin navegador): `ScrubPreview` escribe en el elemento una vez por cuadro y limpia sus oyentes; usa la cuenta de `X(t)`; las miniaturas se piden al primer paso del ratón; `statusBadge` es el único cálculo de etiquetas;
  `#demo` cambia los días 0 y 1 de `w48` y guarda en `rr-prototype-v1-demo`. `node --check` sin errores; `validate_detections.js`: 11 archivos, 0 errores, 0 avisos.
- No comprobado: Safari / Firefox, iPad, `#canvas`, archivo único.

## Paso 4e (2026-12-24) · aprobado
- v4.25. Commit `d13d5ee` (local, sin push).
- Revisión del orquestador (diff y `node --check`, sin navegador): no quedan restos del modo "Señalar en el diseño"; la imagen está exenta del cierre de la caja vacía; editar conserva el pin y las respuestas (`D_UPDATE_COMMENT`);
  eliminar usa el diálogo del panel (`RR.panelApi['design:' + id]`); la P tiene su propia escucha y no toca Espacio, K, M ni F; Reels usa ahora los hooks compartidos `RR.usePinTip` y `RR.usePinPulse` con la misma lógica.
- Pedido del usuario durante el paso: borde de la miniatura de la barra y nuevo aspecto de `#demo` (tooltip, borde blanco y caja junto al elemento). El cambio en `RR.PointBox` no actúa sin `#demo`.
- No comprobado: Safari / Firefox, `#canvas`; en el reporte, además, táctil en iPad, zoom y pantalla completa con `#demo`.

## Paso 4d-6 (2026-12-22) · aprobado
- v4.23. Commit `c6acd87` (local, sin push).
- Revisión del orquestador (diff, `node --check` y el lector con los 4 guiones: 6, 7, 9 y 6 escenas; sin navegador): tramos dibujados debajo del range nativo con la misma cuenta que los puntitos; resaltado sin `setState`; todo o nada con `console.warn`;
  el archivo único excluye el material de `#demo`; `usePlayerKeys` es un hook compartido por Semana y Mes, y P no hace nada en Mes.
- Cambios del usuario durante el paso (mandan sobre "Alcance del Paso 4d-6"): la vista previa dice "0:14 Una neurona con dos caminos", **sin "Escena N"**; en escritorio la pantalla completa siempre lleva nuestros controles.
- No comprobado: Safari / Firefox, archivo único abierto.

## Decisiones tras el Paso 4d-6 (usuario, 2026-12-22)
- **Paso 5 (recuadros): descartado.** El punto con su comentario basta.
- **Al teléfono no se pasa nada por ahora** (ni vista previa ni escenas). El milestone **se cierra con el 4e**; el paso 6 queda solo como idea opcional.

## Decisiones tras el Paso 4d-5 (usuario, 2026-12-21)
- Guiones de ejemplo para **2 videos normales**; los demás, sin escenas. Eligió lunes y martes, pero el video 2 casi no tiene cortes: el prompt propone los videos 1 y 3 y el usuario lo confirma con el implementador.
- El nombre de la escena sale **solo al pasar el ratón**, no junto al tiempo.
- Escritorio, Semana: **"Todo revisado" abre el Resumen**; "N por aprobar" sigue saltando al siguiente reel.

## Paso 4d-4 (2026-12-21) · aprobado
- v4.20. Commits `e235e86` (v4.18) y `73954e7` (v4.20, hecho por el orquestador a pedido del usuario; sin push).
- Revisión del orquestador (diff de v4.19–v4.20, `node --check` de todos los JS, sin navegador): `.is-noturn` se quita tras leer el estilo; la separación de la caja se reinicia si el pin estaba oculto; la lupa usa `visualViewport.offsetTop`;
  al reproducir se suelta la selección en escritorio y teléfono; el teléfono recupera sus controles (sin `rr-ctrl-btn`, `-ml-3` / `-mr-3`).
- El usuario hizo las 27 pruebas: todas bien. Fuera de esa lista, sin comprobar: táctil 44 px, iPad y giro, `#demo`, `#canvas`, pantalla completa, Safari/Firefox.
- Las pruebas del 4b, 4c y 4c-2 también se dan por buenas (regla de abajo, "Pruebas del usuario").

## Decisiones tras el Paso 4d-4 (usuario, 2026-12-21)
- **Se descarta** la vista previa sobre la etiqueta de una tarjeta. En su lugar, vista previa en la barra de tiempo (4d-5).
- **Material nuevo:** el usuario autoriza **publicar** `PB-01-v9` y `STN-1207-v2` (video, guion y detecciones), visibles en la app solo con `#demo`. El resto del material del cliente sigue fuera del repo. Aviso dado: el repo es público, así que los archivos se pueden abrir por su dirección directa aun sin `#demo`.
  Incluidos en el commit del 4d-5.
- **Botón de puntos al reproducir:** pausa el reel y muestra los puntos (igual la tecla P).
- **Etiqueta del teléfono en Semana:** mismo texto que escritorio, pero al tocarla sigue abriendo el Resumen (único acceso a "Ya terminé, avisar al equipo").
- Los cambios nuevos son solo de escritorio; al teléfono se migran cuando estén probados (salvo etiquetas y switch, que son del teléfono).
- Las teclas de los tooltips ya se adaptan al sistema (`RR.SEND_KEYS`); nada que hacer.
- Resumen en escritorio: se abre solo al revisar el último reel, pero si se cierra no hay forma de volver. Resuelto en las decisiones del 4d-5.

## Alcance del Paso 4d-6 (escenas desde el guion)
Viable y automático. Medido por el orquestador (ffmpeg y lectura de cuadros) con los 2 guiones de `assets/guiones/`:
- Formato: bloques de 4 líneas (tiempo `00:03.5–00:08.5`, descripción, voz, texto en pantalla), sin huecos ni solapes: 9 y 6 escenas. El último tiempo coincide con la duración (42,0 = 42,0; 30,8 frente a 30,9).
- **STN**: los 5 cortes reales caen a ≤ 0,04 s de lo escrito. **PB**: 2 cortes secos a 0,00 s; en los otros 6 no hay corte (animación o fundido) y el cambio visible llega hasta ~0,3 s después.
- **Manda el guion**, no la detección de cortes: en PB la detección sola encontraría 2 de 8 límites. La detección sirve para avisar o ajustar (≤ 0,3 s).
- **Riesgos:** guion de otra versión del video (avisar si el nombre o la duración no coinciden), y cambios de formato. Si algo no se puede leer, la barra queda como hoy, sin escenas; nunca a medias.
- **Texto (usuario):** "Escena 4 · Una neurona con dos caminos", en una línea. La descripción se corta en el primer signo (`, ; : . … (` y guion **entre espacios**) seguido de espacio o fin, y después se trunca con "…". Así no se rompen "0.2–1.5", "3/8″" ni "NOM-127", y desaparece "(la toma 3)".
  Probado en las 15 escenas: 13 títulos limpios; "Gancho IA" y "Callback del flotador" son jerga interna que ningún corte arregla (se corrige en el guion).
- La barra se divide en tramos con un hueco pequeño, el tramo bajo el ratón resalta y la vista previa del 4d-5 suma la línea de la escena. Cuidar los puntitos, el arrastre y los tramos cortos.
- Guiones de ejemplo para 2 videos normales (decisión del usuario). La función es del **producto** (no va en el archivo del demo); solo esos 2 guiones son del demo.

## Alcance del Paso 4e (Diseño en escritorio; diferencias con Reels vistas en el código)
- Sigue el modo "Señalar en el diseño" (botón, marco, aviso, Esc): pasa a **clic = comentar**, con el cursor de gota siempre que se puedan pedir cambios. `SwipeImage` ya distingue clic de arrastre (8 px), también con zoom. Con la caja abierta, otro clic mueve el punto con su texto.
- Faltan en Diseño: etiqueta al pasar el ratón sobre un pin enviado, globo con Editar / Eliminar, tarjeta entera resaltada (`is-hl`), pulso del pin al elegir su tarjeta, "Con cambios · N" y la tecla P.
- El botón de puntos de Diseño no usa el icono tachado (`pinsOffIcon`).
- Al quitar el modo: a dónde vuelve el foco al cerrar la caja (hoy al botón), `RR.AimButton` y sus textos (`RR.DESIGN_WORDS.aim*`) sin uso, y el enganche del demo (`aiming` en `RR.DemoLayer`). No aplica: tiempo, puntitos, reproducir. Teléfono e iPad vertical sin cambios.

## Paso 4d-3 (2026-12-21) · aprobado
- v4.13 (4.10 + correcciones 4.11–4.13 pedidas por el usuario en el mismo chat). El usuario hizo las pruebas a mano: todas bien.
- Revisión del orquestador: tooltip = un elemento fuera de React en `<body>` (o en el elemento de pantalla completa), `pointer-events: none`, `aria-hidden`, `aria-keyshortcuts` en el botón; se activa con `data-tip` / `data-tip-keys` / `data-tip-off` (motivo en botones apagados). Solo ratón y foco de teclado.
  Espacio: `pointerMode` global (último `pointerdown` frente a Tab / Enter / flechas); un botón, enlace o pestaña pulsado con ratón deja pasar Espacio al reproductor; los campos de texto no.
- Confirmado por el usuario con sus pruebas (preguntas del reporte): tecla **P** para el ojo, tooltip en **todos** los botones de icono, tooltip con el motivo en botones apagados, sin tooltip en la casilla "En 0:00" salvo cuando un punto la bloquea.
- Extra: transición horizontal de 220 ms al cambiar de semana o mes (título, lista, calendario).
- No comprobado: F y P con teclado real, pantalla completa, iPad, giro, `#demo`, VoiceOver, reducir movimiento, Safari/Firefox.
- Commit propuesto: `v. 4.13: puntitos tachados al reproducir, Espacio según el foco, atajos K/M/F/P, tooltips propios (con motivo en botones apagados), pastilla deslizante en Semana/Mes y transición de semanas y meses`

## Paso 4d-2 (2026-12-20) · aprobado
- v4.9. El usuario hizo las pruebas a mano y pidió ajustes (4.7–4.9) ya aplicados. Commits hechos por el usuario: `1ca4d1d` (v4.8, incluye todo 4.2–4.8 **y** `tools/colab/`, `tools/revisar.html`, `assets/detections-colab/`, `assets/detections-manual/` y borradores) y `ded2efa` (v4.9); `main` = `origin/main` (publicado).
  Revisado por el orquestador: en lo publicado no hay rutas de `material-cliente`; los JSON de detección apuntan a assets que ya estaban en el repo.
- Revisión de código: `Player.firstFrame` busca 0.001 (o `holdAt`) al cargar, como el teléfono; `.rr-cm.is-hl` para la tarjeta entera; "Con cambios · N" en `RR.REEL_PIN_WORDS` (`js/data.js`), solo informativo.
- No comprobado: `#canvas`, pantalla completa, iPad y teléfono reales, `prefers-reduced-motion`, semana enviada, comentario con reloj dentro de un grupo.

## Decisiones tras el Paso 4d-2 (usuario, 2026-12-21)
- La papelera ("Rehacer") **sigue oculta** junto a "Con cambios · N": una decisión por reel.
- Pines ocultos al reproducir: los **puntitos toman el estilo tachado** del ojo apagado mientras se reproduce y vuelven a la normalidad al pausar (idea del usuario; el orquestador la recomienda porque reutiliza un significado que ya existe). Los pines sobre el video no cambian. → 4d-3.
- **Espacio según cómo llegó el foco**: botón pulsado con ratón → Espacio reproduce; con Tab → Espacio pulsa el botón. → 4d-3.
- **Tooltips propios** (accesibles: también con foco de teclado, Esc, sin `title`) con atajos de una tecla sin modificadores, solo en el reproductor. → 4d-3. Transición del switch Semana / Mes en todos los tamaños. → 4d-3.
- Globo: **"Editar" secundario y "Eliminar" discreto** (texto rojo sin fondo), mismo alto que "Enviar cambio". Variables de tamaño y nivel de botones (primario, secundario, terciario) a partir de lo que existe. → 4d-4.
- Insignias de pin / tiempo en la cabecera de las cajas y en las etiquetas = mismo componente que las tarjetas, **sin interacción**. → 4d-4.
- Vista previa (popover con el área del pin o el cuadro del comentario) al pasar sobre una etiqueta de tarjeta: idea aceptada a criterio del orquestador → 4d-5, después de medir el costo (Diseño: recorte por CSS; reels: un `<video>` oculto que busca el segundo, con caché).
- Versión: después de v4.9 sigue **v4.10** (no v5.0).

## Paso 4d-1 (2026-12-20) · aprobado (incluido en el commit `1ca4d1d`)
- v4.5. Revisión del orquestador (diff + lectura dirigida, sin navegador por la regla del usuario): `RR.PointBox` con modos `'tip'` / `'sent'` (sin componente nuevo); `sentBoxFor` / `globeN` en `RR.MainScreen`;
  `editable: !video.locked`; editar / eliminar pasan por `RR.panelApi[key].edit/.remove` (mismas funciones que el menú de la tarjeta); pulso = clase `.is-pulse` en el `.rr-pin` existente; al reproducir se cierran etiqueta y globo.
- Hubo cambios **después** del reporte (pruebas 27–31): etiqueta que sigue al pin durante el arrastre, botones del globo con Cancelar / Guardar, diálogo de borrar con ✕, botón "Eliminar" rojo con texto oscuro y **Enter** = eliminar
  (`RR.Dialog` en `js/ui.js`: afecta a **todos** los diálogos de borrar, también Diseño), giro de la gota sobre su punta junto al borde de arriba. `RR.VERSION` siguió en v4.5 (no se subió por esas correcciones).
- Incoherencia en las pruebas: la n.º 16 dice que la etiqueta no sale al arrastrar; la n.º 28 (más nueva) dice que sigue abierta y se mueve con el pin. Vale la 28.
- No comprobado por nadie: semana enviada, bordes, varios pines juntos, guion, iPad real, reducir movimiento, pantalla completa, `#demo`, Safari/Firefox.
- **Commits pendientes:** sigue sin commit desde `f18e271` (v4.1). Recomendado un solo commit ahora con 4.2–4.5 (sin `assets/detections-colab/`, `assets/detections-manual/`, `tools/colab/`, `tools/revisar.html` ni borradores de Colab/portafolio; sí `js/demo-detections.js`).
- Commit propuesto: `v. 4.5: demo #demo (4.2); clic sobre el video = pin, pantalla completa, ojo (4.3); cursor de gota, pines blanco/verde, mover con texto (4.4); pin enviado: etiqueta al pasar el ratón, globo editar/eliminar, pulso, diálogo de borrar con Enter y ✕ (4.5)`

## Decisiones tras el Paso 4d-1 (usuario, 2026-12-20)
- Al pasar el ratón sobre un pin (o puntito) se resalta **la tarjeta entera**, no solo su número (en el 4d-2).
- Puntitos en **una fila propia encima de la barra**, ≥ 24 px de alto.
- "Cambios solicitados · N" es **solo informativo** (sin menú ni botón).
- Error reportado: al llegar a un reel en pausa sin reproducir, lo que se ve no es su primer cuadro (probable `poster`); al hacer clic para el pin, salta a otro cuadro. Se corrige en el 4d-2 (cambio 1).

## Paso 4c-2 (2026-12-20) · aprobado
- v4.4. Revisión del orquestador (diff + lectura dirigida): `boxBusy` / flash quitados del todo; `RR.glide` (pins.js) marca un movimiento por clic y `RR.glideNow` lo aplica una vez a pin y caja (solo ≥ 900 px; el arrastre no lo llama);
  cursor con línea 1x de respaldo y luego `-webkit-image-set` / `image-set`, punto activo (12, 21), también en Diseño (`.rr-dstage img.is-aiming`); `--arrow-x` registrado con `@property` para que la flecha se deslice;
  entrada `.rr-ctx` 160 ms y deslizamiento con `prefers-reduced-motion` desactivados; foco tras arrastrar en `pointerup` con `RR.primeKeyboard`. Contraste del número: 7,36:1.
- Diseño: con texto en la caja, "Señalar" se enciende y el clic mueve la caja (antes parpadeaba). Coherente con la regla nueva.
- No comprobado: Diseño en navegador, iPad/teléfono reales, reducir movimiento, Safari/Firefox, retina.
- **Commits pendientes:** no hay commit desde `f18e271` (v4.1): 4.2, 4.3 y 4.4 están juntos en el árbol. Recomendado un solo commit ahora (sin `assets/detections-colab/`, `assets/detections-manual/`, `tools/colab/`, `tools/revisar.html` ni los borradores de Colab/portafolio).
- Commit propuesto: `v. 4.4: demo #demo (4.2); clic sobre el video = pin, sin modo Señalar, pantalla completa con caja y controles, ojo (4.3); cursor de gota, pines blanco/verde, mover con texto (180 ms), foco tras arrastrar, entrada de la caja y ✕ nueva (4.4)`

## Decisiones tras el Paso 4c-2 (usuario, 2026-12-20)
- Se quita el anillo tenue del hover de un pin enviado: lo reemplaza la etiqueta del 4d-1.
- El 4d se parte: **4d-1** (pin enviado: etiqueta, globo editar/eliminar, pulso) y **4d-2** (puntitos con etiquetas y separados de la barra, "Cambios solicitados · N").
- La etiqueta al pasar el ratón **crece desde el pin** como Figma (~90 ms) y se encoge al salir.

## Paso 4c (2026-12-20) · aprobado
- v4.3. Revisión del orquestador (diff + lectura dirigida, sin navegador): `pick` solo actúa si el `pointerdown` empezó sobre la imagen (un arrastre desde la barra no crea pin), llama a `RR.primeKeyboard` dentro del gesto, pausa y llama a `onPlace` con `element` del demo (inerte sin `#demo`).
  Sin restos del modo (`aiming`, `startAim`, `rr-fs-aim`); `.rr-aim-banner` queda solo para Diseño. Pantalla completa = `.rr-reel-col` (`colRef`), con su CSS `:fullscreen` / `:-webkit-full-screen`. `layerPins` oculta los enviados al reproducir.
- No comprobado por nadie: pantalla completa real (pruebas 11–13), iPad real, Samsung, `#demo` visual. El usuario aún no marcó `drafts/pines-pruebas-paso-4c.md` (ni las vitales del 4b).
- Pregunta del reporte (franja de seguridad junto a los controles): **no hace falta**; los controles van debajo de la imagen, también en pantalla completa.
- Commit propuesto: `v. 4.3: clic sobre el video = pin (pausa y coloca), sin modo Señalar, pantalla completa con caja y controles, globo sin Eliminar, pausa al escribir y pines ocultos al reproducir con ojo`

## Decisiones tras el Paso 4c (usuario, 2026-12-20): paso 4c-2 antes del 4d
- Peticiones nuevas del usuario (cursor, dibujo de pines, animaciones, foco tras arrastrar, X de la caja, entrada de la caja tipo Figma) → paso propio **4c-2**, antes del 4d.
- Pin activo: **verde de la marca con número oscuro** (blanco sobre #00C149 da 2,4:1; oscuro 7,4:1). Estilo nuevo del pin **en todas partes** (Reels y Diseño, escritorio, iPad, teléfono).
- **Cambia la regla del 4c:** con la caja abierta, un clic en otra parte **mueve el pin y la caja aun con texto** (animado 180 ms, se conserva el texto); ya no parpadea.
- Videos de Figma medidos cuadro a cuadro: al crear, el pin aparece de golpe y la caja entra en ~160 ms (escala ~0.4 → 1 con opacidad, ease-out, desde el lado del pin).
  Al pasar el ratón sobre un comentario, el pin **crece hasta convertirse en la tarjeta** (~80–100 ms) y se encoge al salir: **referencia para la etiqueta del 4d** (cambio 5).

## Paso 4b (2026-12-20) · aprobado
- v4.2. Revisión del orquestador: 6 enganches `PORTFOLIO-DEMO`, todos inertes sin la clave (`RR.demo` indefinido); `placeDesignDraft` / `placeReelDraft` pasan `element` (sin demo, `undefined`).
  Navegador: sin `#demo`, 0 peticiones a `demo-detections.js` ni a `assets/detections/`, sin `RR.DemoLayer`; con `#demo`, se carga el archivo y no hay errores. Copia `../vidao_prototype_v3/` ya no existe.
- `drafts/pines-pruebas-paso-4b.md` sin marcas ✅/❌ todavía: el usuario debe hacer al menos las vitales (1–4) antes o junto con el 4c.
- Recuadros ceñidos (paso 3 del 4b): se esperan los videos nuevos; solo hay que poner su JSON en `assets/detections/`.
- Commit propuesto: `v. 4.2: demo de detección para el portafolio (#demo, js/demo-detections.js), enganches mínimos PORTFOLIO-DEMO, copia v3 borrada`.

## Decisiones tras el Paso 4b (usuario, 2026-12-20): 8 cambios para reels en escritorio
- Se reparten en **4c** (1–4) y **4d** (5–8). Diseño mantiene su botón "Señalar en el diseño" por ahora (**4e** después). Teléfono sin cambios.
- 1. Clic sobre el video = comentar (en reproducción: pausa + pin; en pausa: pin; sobre un pin: lo abre; nunca reproduce). Sin botón/modo "Señalar", cursor de pin, controles sin pines, también en pantalla completa con nuestros controles.
  Otro clic con un pin nuevo abierto: **se mueve si la caja está vacía**; con texto o etiquetas, la caja parpadea y no se pierde nada.
- 2. Globo del pin nuevo: solo X y "Enviar cambio" ("Eliminar" queda para pines enviados, 4d).
- 3. Enfocar "Escribe tu comentario" pausa y fija el tiempo de "En 0:00" sin activar la casilla.
- 4. Pines ocultos al reproducir (puntitos visibles); botón de ojo / ojo tachado "Ocultar puntos" / "Mostrar puntos", solo si hay pines.
- 4d: 5. Hover sobre un pin = etiqueta breve (2 líneas con "…", mismo estilo que la caja, una sola, sin salirse del video ni quedar bajo otros pines) y resalta su tarjeta; clic = selecciona y abre el globo con
  editar / eliminar mientras se pueda editar (hasta enviar la semana); clic en la tarjeta = salto + pulso del pin. 6. Hover en puntitos: individual = la misma etiqueta del pin (número, tiempo, inicio del texto);
  agrupado = "0:04 · 4 cambios" + hasta 3 líneas ("7 · Quita las estrellas…") + "y N más"; clic = salto. 7. En lugar de "Aprobar reel" tras enviar cambios: estado **"Cambios solicitados · N"**.
  8. Separar los puntitos de la barra de tiempo (o reducir su área) para que no estorben al arrastrar, cuidando un área táctil accesible (≥ 24 px o separación equivalente).
- El demo `#demo` se adapta en el 4c: recuadros al pasar el ratón sobre el video en pausa.

## Decisiones tras el Paso 4a (usuario, 2026-12-20)
- Una sola versión: `/vidao_prototype/` con los pines es la principal. Se borra la copia v3. La numeración sigue en v4.x.
- **Demo de detección para el portafolio**, solo escritorio, en los mismos archivos, encendido con una **clave en la dirección** (funciona en cualquier dispositivo; no importa que alguien la encuentre).
- Es una **fusión con los pines**: en "Señalar", al pasar el ratón se ve el recuadro y el nombre del elemento; el clic pone el pin de siempre, ligado al elemento, con su caja de comentario.
  Reutiliza los componentes y estilos de los pines, para que los retoques de estilo futuros aparezcan también en el demo.
- **Prioridad: que el asistente de IA del cliente no copie el demo.** Código del demo en un archivo aparte cargado solo con la clave, enganches mínimos marcados `PORTFOLIO-DEMO`,
  avisos en la cabecera del archivo, en `AGENTS.md` ("skip it when porting") y en `DECISIONS.md` §9.
- Después del 4b el usuario seguirá iterando el estilo de los pines.

## Paso 3e-3 (2026-12-19) · aprobado
- v3.163 + corrección v3.164 (globo del segundo más chico y en vivo, margen del tiempo total, controles pegados al video en "Marcar punto" en el iPad). Commit `66866bd` (un solo mensaje para las dos).
- El usuario hizo las pruebas 1–20: sin problemas. Revisión del orquestador: `git diff --stat`, `node --check` sin errores, textos de ayuda y nota de `.rr-scrub-hit` en `AGENTS.md`.
- Nota abierta (opcional, fuera del milestone): la barra del escritorio (`js/screens/main.js`) podría usar la misma espera a `seeked` para ir más fluida.
- Sin comprobar en un Samsung real (modo canvas): queda para cuando el usuario tenga uno a mano.
- `main` va 13 commits por delante de `origin`: el sitio publicado aún no tiene los pines. Publicar (push) lo decide el usuario.

## Decisiones tras el Paso 3e-3 (usuario, 2026-12-19)
- **Pruebas siempre en tabla** numerada: columnas #, Prioridad, Qué hacer, Qué debe pasar (sin columna ✅/❌; el usuario contesta con los números que fallen). Vale para todos los pasos.
- El Paso 4 empieza la **v4.0** (después, +0.1 por iteración). El implementador del 4 ajusta la regla de versiones de `AGENTS.md`.
- **Red de seguridad: copia fija de la v3.164** en otra dirección del sitio (p. ej. `/vidao_prototype_v3/`), con su propio acceso. La versión con detección es la principal
  (`/vidao_prototype/`, la que se abre por defecto). Si el usuario descarta la de pines, se borra esa carpeta (~15 MB) y nada más.
  Ojo al hacerla: las dos copias comparten el mismo origen (`erickgro.github.io`) y por tanto el `localStorage`; la copia v3 debe usar otra clave (no `rr-prototype-v1`) para que no se pisen.
  Lo ideal es generarla desde el commit `66866bd` (`git archive` o `git worktree`), no copiando a mano.
- Cómo se generan las etiquetas: opciones explicadas al usuario (precalcular con modelos abiertos, en el navegador, servicio de pago, a mano). El cliente tiene **servidor propio**:
  la recomendación es que su servidor las genere solo al subir cada video (modelos abiertos, sin pago por uso; cuesta disco, memoria, tiempo de cálculo y la instalación inicial).
  El usuario se lo planteará al cliente; **mientras, se construye la interfaz con etiquetas fijas** para los 3 diseños y 6 reels, y el generador queda para el final (4d).
  El formato del JSON es el contrato: el generador real debe producir exactamente ese formato, así la interfaz no cambia.

## Paso 3e, partes 1 y 2 (2026-12-19) · aprobado
- v3.158–v3.162, commit `e6c436c` (un solo commit para las dos partes y sus correcciones). Reporte en `drafts/pines-reporte-paso-3e.md`; pruebas en `pines-pruebas-paso-3e.md` (Diseño) y `-reels.md`.
- El usuario probó en Android e iPad reales: casi todo bien. Revisión del orquestador: `git diff --stat` y `node --check` de los JS sin errores.
- Desviación aceptada por el usuario: **sin hoja inferior**; el texto del punto se escribe en la caja de siempre con la etiqueta "Punto N".
- Pendientes que van al 3e-3: (a) un pin con la punta cerca del borde de arriba queda con la cabeza fuera de la vista y no se puede arrastrar; (b) el texto de ayuda de la caja con punto ocupa dos
  líneas y la caja salta al escribir; (c) la ✕ de "Marcar punto" está encima del video; (d) barra del reel: en iPad a veces no arrastra o sale la lupa del sistema (causa probable: el control
  nativo de Safari solo arrastra desde la bolita), en Android la imagen va a saltos (se piden cuadros antes de que llegue el anterior) y el pico del globo no tiene borde.

## Decisiones tras el Paso 3e (usuario, 2026-12-19)
- Los cuatro pendientes van en una parte corta, **3e-3**, que cierra el teléfono antes del Paso 4 (el Paso 4 es otro tema).
- Pin cerca del borde de arriba: **la gota se invierte** (cabeza bajo la punta); el punto guardado sigue siendo la punta.
- Texto de ayuda con punto: **"¿Qué quieres cambiar en este punto?"** (Reels y Diseño), en una línea y sin cambiar el alto de la caja.
- "Marcar punto": la franja "Toca el video / el diseño para marcar un punto" pasa **arriba** del video o del diseño, y su "Cancelar" se vuelve una **✕**; se quita la ✕ que estaba sobre el video.
- Barra del teléfono: arrastre propio (desde cualquier punto, sin lupa del sistema) y un cuadro nuevo solo cuando llegó el anterior; pico del globo con borde.

## Paso 3d-4 (2026-12-18) · aprobado
- v3.157, commit `db0c1b3`. El usuario hizo las pruebas manuales: todas bien. Revisión del orquestador (sin navegador): `git diff --stat`, `node --check` de los JS
  cambiados sin errores, `snapshot` / `videoSnapshot` / `seekAndSnap` / `snapReelDraft` / `tok` ya no existen (solo `stripSnapshots` en `js/store.js`, que limpia pines viejos al leer),
  `save()` simplificado con el aviso general de almacenamiento lleno, `RR.makePin` sin imagen, caja pegada al borde (`pt.out` en `RR.PointBox`), `RR.designPrefs.showPins`,
  `RR.designDrafts` / `RR.DesignLeaveSheet` en `js/pins.js`, `AGENTS.md` y `DECISIONS.md` §8 al día (recomendación "For a real platform").
- Causa del texto duplicado / perdido al girar: el borrador pasaba al desmontar la pantalla vieja, pero la nueva se dibuja antes; ahora los borradores se escriben en vivo (regla en `AGENTS.md`).
- `PC.quota` sigue en el banco, solo para probar el aviso general de almacenamiento lleno.

## Decisiones tras el Paso 3d-4 (usuario, 2026-12-18)
- Quitar el chip en vertical con los dos textos: se **juntan** (general + punto en otra línea), sin aviso. Queda como está.
- Siguiente paso: **3e, pines en el teléfono** (antes que el Paso 4). La caja del punto será una hoja inferior. El implementador propone el plan (hoja, mover, marcas, "Mostrar puntos", selección) y el usuario lo aprueba.

## Paso 3d-3 (2026-12-18) · aprobado
- v3.156. Revisión de código del orquestador: correcta (`RR.PointBox` y `RR.AimButton` compartidos en `js/pins.js`; borrador `{ tok, pin, text }` en `RR.designPinDrafts`;
  `D_UPDATE_COMMENT` acepta `pin: { x, y }` y solo cambia x / y; giro por `RR.designTurn`). El usuario hizo las pruebas: pasaron salvo los dos fallos de abajo. Commit `8432752`.
- Fallos que van al 3d-4: (a) Diseño no avisa al salir con texto en la caja general; (b) giro del iPad: el texto del punto escrito en vertical aparece en la caja general,
  y el de la caja del punto se duplica tras vertical → horizontal.

## Decisiones tras el Paso 3d-3 (usuario, 2026-12-18)
- "Mostrar puntos" también en Diseño (preferencia aparte de la de Reels).
- Con zoom, la caja junto al punto no se esconde: se queda pegada al borde del marco.
- Aviso al salir también por la caja general de Diseño.
- Giro del iPad, regla de una caja en vertical: con punto, la caja del teléfono es la del punto; el texto general se guarda aparte y vuelve en horizontal; nunca se duplica. Diseño y Reels.
- Los arreglos van dentro del siguiente paso (3d-4, cierre del escritorio), no en un paso solo de correcciones.
- **Se quita el `snapshot`** de los pines de reel (va en el 3d-4): en el prototipo no tiene utilidad y llena localStorage. El pin guarda posición, `t`, `frame` y `media`.
  Recomendación para la plataforma real del cliente, escrita en `DECISIONS.md` §8 (con puntero en `AGENTS.md`) para que un asistente la plantee: versión o hash de cada video
  (preferido) o miniatura generada por el servidor; nunca generarla en el navegador.

## Paso 3d-2b (2026-12-18) · aprobado
- v3.155 (v3.152 + tres rondas de ajustes con las pruebas del usuario). El usuario hizo las 39 pruebas de `drafts/pines-pruebas-paso-3d2b.md` y pasaron (la 11 quedó obsoleta: ver abajo).
- Revisión de código del orquestador: correcta. Parpadeo: la lista `leaving` de `RR.PinLayer` se calcula al dibujar, el pin que sale conserva su `<button>` y `shown` va ordenado por número
  (un pin que cambiaba de sitio se remontaba). Selección única con clave número o `'c:' + id` (`RR.usePinFocus.deselect`); marcas de comentario (`kind: 'cm'`, aro hueco); `RR.TimeBadge` con estados.
- No se usó el navegador (regla del usuario): el implementador midió montajes con `PC.mounts()` y `PC.check()` maxPx 0.
- Cambio de producto durante el paso (pedido por el usuario): en Reels de escritorio el **clic en el video ya no reproduce / pausa**, solo quita la selección; clic en un pin
  (aunque esté tenue) salta pausado a su segundo; seleccionar, hover o colocar un punto **no atenúa** a los vecinos. Teléfono y vista previa de Mes: el clic sigue reproduciendo.
- Commit `f046673` (lo hizo el orquestador a pedido del usuario).

## Decisiones tras el Paso 3d-2b (usuario, 2026-12-18)
- 3d-3 = Diseño en escritorio con **botón "Señalar en el diseño"** (como Reels; el clic suelto en el diseño solo quita la selección; sin el modo no se pone punto) y **todo en un paso**:
  caja junto al punto, mover pines, selección / quitar selección, sin atenuar, hover cruzado. Teléfono sin cambios.
- Hover sobre una marca de pin: el usuario dudó por las marcas agrupadas. Regla elegida por el orquestador (va en el 3d-3; el usuario puede cambiarla): marca sola = resalta su etiqueta
  (y el pin si está a la vista); marca agrupada = resalta solo lo que seleccionaría el próximo clic. Igual para las de comentario.
- Pregunta abierta para el reporte del 3d-3: ¿Diseño necesita "Mostrar puntos"?

## Paso 3c (2026-12-18) · aprobado
Revisión dirigida del código (`RR.releaseEmptyField`, `RR.useListDrawer` / `RR.LIST_DRAWER_MAX = 1200`, `--app-h` solo < 900 px).
El usuario hizo **todas** las pruebas de `drafts/pines-pruebas-paso-3c.md` y pasaron. No puede editar esos archivos: las listas
futuras van **sin columna ✅/❌**, numeradas, y el usuario responde en el chat con lo que falló.

## Paso 3d-2 (2026-12-18) · aprobado
- v3.151 (el implementador iteró v3.149 → v3.151 con las pruebas del usuario). El usuario hizo las 53 pruebas de `drafts/pines-pruebas-paso-3d2.md` y pasaron.
- Revisión de código del orquestador: correcta. Arrastre con umbral de 4 px y `setPointerCapture`; se guarda una vez al soltar (o por flecha) con `UPDATE_COMMENT`, que solo cambia `x`/`y` (no toca `t`, `frame`, `snapshot`, `n` ni contadores). Bloqueo = `RR.reelTakesPins` y no se arrastra con "Señalar" activo. Semilla nueva: 2 pines en w47-1 (semana enviada), con `pinSeq` calculado en `js/store.js`.
- Sin anotar en el reporte: también cambió `js/screens/changes.js` (etiqueta única "Punto N · 0:04" en las tarjetas del teléfono).
- Commit `52b1a70` (lo hizo el orquestador a pedido del usuario).

## Decisiones tras el Paso 3d-2 (usuario, 2026-12-18)
- Mover un pin **no** regenera el snapshot (el fotograma es el mismo).
- Con "Mostrar puntos" apagado, pulsar el número de una tarjeta **enciende el interruptor solo** y muestra el pin (la misma regla que la marca).
- Paso 3d-2b antes del 3d-3 (lo que el usuario vio en un video de la v3.151): el pin seleccionado entra y sale sin fundido; al reproducir los pines
  conservan su tamaño (solo transparencia); deseleccionar = volver a pulsar lo seleccionado (pin, etiqueta o marca) o Esc (recomendación del
  orquestador); varios pines juntos = una sola marca (intencional, se queda); marcas también para comentarios con segundo (aro hueco), con la
  etiqueta de segundo de la tarjeta con el mismo estilo de selección / hover que la de pin y una sola selección para pines y comentarios;
  un pin (n.º 5) parpadea a veces con pines cercanos: buscar la causa (hipótesis en el prompt: el pin que se va se dibuja con otro elemento).

## Paso 3d-1 (2026-12-18) · aprobado
- v3.148 (el implementador subió varias veces la versión al corregir tras las pruebas del usuario). Revisión de código del orquestador: correcta; Esc descarta una caja con contenido, como pidió el usuario.
- El commit del 3c nunca se hizo: 3c y 3d-1 van en un solo commit v. 3.148.
- Añadidos que no estaban en el prompt y se quedan: el aviso al salir también existe en escritorio (un `dispatch` envuelto en `js/app.js`) y salta también con solo la caja global; giro del iPad documentado en DECISIONS §8; `RR.PinBadge` como etiqueta con ícono.
- Pendiente de comprobar en aparatos reales: teclado y giro del iPad, Samsung, pantalla completa.

## Decisiones para el Paso 3d-2 (usuario, 2026-12-18)
- Mover un pin enviado se guarda al soltar (sin Guardar/Cancelar) y no mueve puntos rojos ni contadores.
- Clic en una marca de la línea de tiempo: salta al segundo en pausa y resalta el pin y su tarjeta (como el número de la tarjeta); no abre caja.

## Decisiones para el Paso 3d (usuario, 2026-12-18)
Rediseño de pines en escritorio pedido por el usuario. Detalle completo en `drafts/pines-prompt-paso-3d1.md`.
- El clic en el video vuelve a reproducir o pausar. Un botón "Señalar en el video" (debajo de la caja global) activa el modo:
  borde blanco, cruz, aviso fijo y ✕. Colocar el pin apaga el modo. También está en pantalla completa (sale de ella con el
  modo activo). En el Paso 4 el botón será "Seleccionar elemento".
- Caja contextual junto al pin (flecha; hacia abajo o hacia arriba según la mitad), independiente de la caja global (sin chip).
  La librería se agrega a la caja abierta ("Se agregará al Punto N"). Solo una caja a la vez.
- Al cerrar, una caja vacía se va con cualquier clic fuera, Esc, ✕, al reproducir o al mover la línea de tiempo, y el pin
  desaparece. Una caja con contenido solo se va al enviar o al descartarla.
- "¿Salir sin enviar?" solo al salir del reel, y dice de qué punto se trata. Al recargar, el aviso genérico del navegador (aceptado).
- Bloqueo: los reels o diseños que ya no aceptan comentarios ni ediciones tampoco aceptan pines nuevos ni moverlos (la misma
  regla que los comentarios).
- Ctrl/⌘ + Enter envía en todas las cajas de Reels y Diseño.
- 3d-2: arrastrar (umbral de 4 px; sigue la caja), flechas a 1 % (con Shift a 5 %), ±1 s y pines discretos al reproducir, marcas en
  la línea de tiempo, interruptor "Mostrar puntos", Tab/Enter y foco de vuelta.
- 3d-3: lo mismo en Diseño (confirmado).
- **El teléfono no cambia en el 3d**: sigue con "Marcar punto" y el chip. Tendrá su propio paso después (caja como hoja inferior).

## Verificación del Paso 3b (orquestador, 2026-12-16) · aprobado
Con clics reales y el banco, en el servidor del usuario.
- **Teléfono 375×812**:
  - "Marcar punto" no aparece en la vista principal. Con el reel en marcha, lo pausa y pasa a `contain` 351×680; se ocultan
    comentarios, librería y composer, y siguen la barra y play.
  - Franja vacía: no hace nada. El toque coloca el pin (t 5,4, frame 162, 12 KB, foco TEXTAREA, maxPx 0 en `contain` y en `cover`).
  - Mover: mismo n.º 1. Cancelar, ✕ y Atrás solo salen del modo.
  - Cerrar, cambiar de día y volver, y reabrir: 8 s, en pausa, con el chip y el mismo píxel.
  - Contadores iguales hasta enviar. Al enviar, los reels por aprobar pasan de 4 a 3.
- **Cuota** (`PC.quota(2000)`): el cambio se guardó con texto, `time` 8 y n.º 1, sin snapshot, con `console.warn`.
- **Reel cuadrado + `#canvas`**: el canvas pasa a `contain`; pin en x 0,0798, t 3, frame 90, dt 0, oculto en `cover` (correcto).
  Al pasar a 1440 px, mismo píxel (44,278) y video en 3 s en pausa.
- **Escritorio 1440**: clic con el video en marcha → pausa y pin (t 5,47, frame 164, 13 KB), foco al campo, maxPx 0. Espacio
  reproduce. Ir a otro día y volver: 5,47 en pausa.
- **iPad** (toque simulado, `RR.isTouch = true`): a 1024×768, `primeKeyboard` se llama una vez y el foco va al campo. El píxel
  501,766 es el mismo en 1024, en 820×1180 normal y en 820 marcando.
- Consola sin errores. localStorage restaurado idéntico.

No bloquean:
- Un snapshot que no cupo vive solo en memoria hasta el siguiente guardado; si se recarga antes, se pierde (el cambio no).
- "Deshacer" con pin (choque de etiquetas en modo `undo`) sigue sin probarse.
- El menú "Opciones del comentario" del teléfono no se cierra con Esc (ya pasaba; fuera del milestone).

## Decisiones confirmadas para el Paso 3c y el Paso 4 (usuario, 2026-12-16)
- **3c, teclado**: en ≥ 900 px la app **no se encoge** (`--app-h` conserva la altura de la ventana; el teclado tapa la parte de abajo).
  En el teléfono, sigue a `visualViewport` como hoy.
- **3c, ancho**: en 900–~1200 px la lista (`RR.SideCol`) pasa a un **cajón** que se abre con un botón encima del contenido.
  En ≥ 1200 px nada cambia.
- **3c, arreglo pedido por el usuario**: en escritorio, al quitar el pin sin enviar (✕ del chip o Esc) con el cuadro de texto vacío,
  se suelta el foco para que Espacio vuelva a reproducir o pausar. Si hay texto, el foco se queda. Lo mismo en Diseño.
- **4, muestreo**: los elementos detectados de los reels se guardan **cada 1 s y en cada corte de escena**; el pin usa el muestreo más cercano.
- **4, recuadros en el teléfono**: **solo al tocar**. El gesto no cambia: el toque coloca el pin y resalta el recuadro del elemento
  bajo el dedo, con su etiqueta en el chip ("Punto 1 · Personaje"). No se muestran todos los recuadros a la vez.

## Decisiones confirmadas para el Paso 3b (usuario, 2026-12-15)
- (a) El mismo botón "Marcar punto": pausa el video y lo muestra completo (`contain`) en la vista fija.
- (b) En el modo marcar siguen visibles la barra de tiempo y reproducir/pausar, para elegir el fotograma. Se ocultan los comentarios,
  la librería y el cuadro de texto.
- (c) El snapshot se toma al colocar el pin, igual que en escritorio.
- El layout del iPad **sale del 3b y pasa a un Paso 3c propio** (usuario, 2026-12-15), antes del Paso 4: el 3b queda más pequeño
  y los pasos 4 y 5 necesitan un medio de tamaño útil en el iPad.

## Alcance del Paso 3c (layout del iPad; prompt escrito el 2026-12-16 en `drafts/pines-prompt-paso-3c.md`, decisiones arriba)
Problema, visto por el usuario en un iPad real (captura, 2026-12-15): en el layout de escritorio con el dedo, el medio es demasiado pequeño.
- **Ancho**: entre 900 y ~1200 px, las tres columnas (lista, medio, panel) dejan el diseño en ~176 px a 1024×768, y el video de Reels
  en ~167 px a 950 px. Idea: ocultar o estrechar la lista lateral en ese rango (por ancho, no por táctil), sin romper los separadores
  (`rr.panelW` y el de la lista) ni el escritorio ≥ 1200 px. Objetivo orientativo a 1024×768: diseño ≥ 320 px de ancho.
- **Altura con teclado**: `js/app.js` hace que `--app-h` siga a `visualViewport` en todos los layouts. En el teléfono es lo correcto; en el
  iPad, el teclado ocupa media pantalla, toda la app se encoge y el video queda de ~40 px (pasa justo al colocar un pin, porque el teclado
  se abre a propósito). Hay que decidir cómo se comporta el layout de escritorio con el teclado abierto: por ejemplo, que no se encoja y el
  teclado tape la parte de abajo, o que el medio conserve un mínimo. Que el cuadro de texto y el pin sigan visibles. Confirmarlo con el
  usuario antes de escribir el prompt.
- Verificar con emulación (1024×768, 820×1180, altura reducida para simular el teclado) y con una lista de pruebas en un iPad real.

## Decisiones confirmadas para el Paso 3 (usuario, 2026-12-15)
Se aceptaron las 8 propuestas del orquestador anterior:
1. Gesto = botón "Marcar punto" (no toque largo). Con el modo activo, un toque coloca el pin y el modo termina.
2. Teclado del iPhone: `RR.primeKeyboard()` en el mismo toque y después `RR.takeKeyboard()`. Igual en iPad.
3. En "Pedir cambios" de Reels en el teléfono se quita el ícono superpuesto y se agrega un botón de reproducir/pausar a los controles. La pantalla principal conserva su ícono.
4. Mientras "Marcar punto" está activo, el video pasa de `cover` a `contain`.
5. Al volver a un reel con un pin sin enviar, salta a su `t` y pausa.
6. iPad: el layout de escritorio funciona con toques y el teclado se abre con el mismo truco.
7. Si la cuota de localStorage se llena, el pin se guarda sin snapshot y se avisa en la consola.
8. Pruebas en teléfonos reales: las hace el usuario con una lista corta.

Además, el usuario añadió dos decisiones:
- **El botón "Marcar punto" solo está en "Pedir cambios / Ver cambios"**, nunca en la vista principal (Semana del reel ni la vista principal del diseño).
- **Vista predecible al marcar**: el tamaño del reproductor o de la imagen cambia según el teclado, los comentarios o la librería abierta (personajes, voz, música…). Al activar "Marcar punto", se cierra el teclado y el medio pasa a una vista de tamaño fijo y predecible, con `contain`, sin zoom. Al terminar o cancelar vuelve el layout normal. El orquestador está de acuerdo: no hace falta para la exactitud (los pines están en coordenadas del archivo), pero da un blanco grande y estable al dedo.
Reparto: 3a (Diseño) usa 1, 2, 6, 8 y las dos decisiones añadidas. 3b (Reels) usa todas.

## Flujo de trabajo
1. El orquestador escribe el prompt del paso → el usuario lo abre en un **chat nuevo, en esta misma carpeta, sin worktree**.
2. El implementador no hace commits; termina con un reporte en `drafts/`.
3. El usuario vuelve con el orquestador, que **verifica por su cuenta** (no confía solo en el reporte) y actualiza este archivo.
4. Recomendado: el usuario hace un **commit local** al cerrar cada paso verificado (no hace falta push; el push publica el sitio
   en GitHub Pages). Así cada verificación revisa solo el diff de ese paso y se puede deshacer un paso sin perder los demás.
5. Cuando el chat del orquestador se alarga (más o menos cada 2 pasos), se abre uno nuevo con el prompt de
   `drafts/pines-prompt-orquestador.md` (empieza leyendo este archivo).

## Reglas de economía (orquestador e implementadores)
- **Archivos con líneas muy largas**: `js/screens/*.js`, `css/theme.css` y `js/data.js` tienen comentarios en línea enormes.
  No leerlos completos: `grep -n` para ubicar y `sed -n 'A,Bp' | cut -c1-240` para leer rangos.
- **Navegador**: mostrar el panel antes de medir (oculto, el navegador frena animaciones y temporizadores y obliga a repetir).
  Medir con JavaScript que devuelva resúmenes cortos; usar `find` en lugar de `read_page`. Capturas: máximo 3–4 por paso,
  escala ≤ 0.5 o `zoom` de una región.
- **Banco de pruebas reutilizable** `drafts/pines-check.js` (lo crea el orquestador al verificar el Paso 2 y cada paso lo amplía):
  se carga en la página con un `<script>` inyectado y expone funciones que devuelven `{ ok, maxPx, casos }` para Diseño y Reels
  (punta contra cálculo independiente de contain/cover, mismo píxel del original, |currentTime − t|). Ojo: en teléfono puede
  haber dos `<img>`/`<video>` con el mismo nombre (pantalla de atrás y de encima); medir el que usa la capa de pines.
- Navegador integrado: antes del primer clic o tecla en una pantalla, toma una captura pequeña, porque el control de permisos la exige. Las coordenadas de clic usan el marco que indica la captura (a 1440 px de ancho es 800×500), no los px de la página. Prefiere clics por `ref` (de `find`).
- Guardar y restaurar el `localStorage` del origen usado (`rr-prototype-v1`). Servidor del usuario: http://127.0.0.1:5500/vidao_prototype/
- Reportes de ≤ 60 líneas con secciones fijas: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
- **Pruebas manuales (desde el paso 3c)**: para gastar menos, el implementador hace solo una comprobación automática mínima
  (lo que el usuario no puede hacer a mano: medidas, teclado simulado, `PC.check()`, consola) y deja una lista de pruebas en
  lenguaje sencillo en `drafts/pines-pruebas-paso-N.md`, **en tabla** numerada (#, Prioridad, Qué hacer, Qué debe pasar; sin columna ✅/❌). El usuario las hace
  antes de volver con el orquestador, que solo repite en el navegador lo que el usuario diga que falló.
- **Pruebas del usuario (regla suya, 2026-12-21)**: el usuario no abre un chat de orquestador hasta haber aprobado todas las pruebas del paso. **Da por hecho que salieron bien** y no preguntes por ellas ni las pongas como pendientes;
  si algo falló, lo dice al abrir el chat. No esperes marcas en los archivos de pruebas.
- **Entrega de archivos al usuario**: cuando el usuario tenga que abrir un archivo (pruebas, reportes), se le da siempre como **enlace clicable** en markdown (ruta relativa, p. ej. `[pruebas](drafts/pines-pruebas-paso-4c.md)`), nunca solo el nombre o la ruta en texto.
- **El orquestador tampoco prueba en el navegador** (regla del usuario, 2026-12-18): verifica con `git diff --stat`, lectura
  dirigida de los cambios clave y lo que el usuario diga que falló. Solo usa el navegador si algo es crítico y el usuario no puede
  comprobarlo a mano; si puede, se lo deja en la lista. Los planes se explican en lenguaje sencillo (qué se agrega, qué cambia,
  qué se queda igual) y se espera su aprobación antes de programar.
