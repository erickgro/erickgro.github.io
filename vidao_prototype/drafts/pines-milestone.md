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
- Reels: el pin guarda `t` (exacto), `frame`, `snapshot` (JPEG ~240 px, 9–18 KB) y `media` (clave del reel, archivo, tamaño).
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
| Paso | Contenido | Estado |
|---|---|---|
| 1 | Base + pines en Diseño (escritorio), lectura en teléfono, exportar | **Hecho y verificado** (v3.138) |
| 2 | Pines en Reels (escritorio): t, frame, snapshot, #canvas, Espacio | **Hecho y verificado** (v3.139) |
| 3a | Crear pines en **Diseño** en móvil e iPad | **Hecho y verificado** (v3.142) |
| 3b | Crear pines en **Reels** en móvil e iPad + medio más grande en pantallas medianas | **Siguiente**: prompt en `drafts/pines-prompt-paso-3b.md` (v3.143) |
| 4 | Elementos detectados + etiquetas (4a script offline, 4b interfaz) | Pendiente |
| 5 | Recuadros (respaldo para lo no detectado) | Pendiente |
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
- A 1024×768, Diseño usa 3 columnas y el diseño mide solo 176 px; en Reels a 950 px, el video mide 167 px. Se resuelve en el 3b (decisión 9).
- Al cambiar de layout (teléfono ↔ escritorio) se cierra "Pedir cambios" y se vuelve a la pestaña inicial. Ya pasaba antes; el borrador sobrevive.
- Detalle de texto: al título de DECISIONS §8 le falta cerrar un paréntesis. Se corrige en el 3b.

## Decisiones confirmadas para el Paso 3b (usuario, 2026-12-15)
- (a) El mismo botón "Marcar punto": pausa el video y lo muestra completo (`contain`) en la vista fija.
- (b) En el modo marcar siguen visibles la barra de tiempo y reproducir/pausar, para elegir el fotograma. Se ocultan los comentarios,
  la librería y el cuadro de texto.
- (c) El snapshot se toma al colocar el pin, igual que en escritorio.
- Además, el 3b agranda el medio entre 900 y ~1200 px de ancho (iPad): oculta o estrecha la lista lateral en Diseño y en Reels.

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
5. Cuando el chat del orquestador se alarga (más o menos cada 2 pasos), se abre uno nuevo que empieza leyendo este archivo.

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
- El orquestador verifica con `git diff --stat`, lectura dirigida de los cambios clave, el banco de pruebas y 1–2 capturas.
