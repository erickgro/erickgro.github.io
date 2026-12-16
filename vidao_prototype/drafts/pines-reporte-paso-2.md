# Pines · Paso 2 · Reporte (v3.139)

`RR.VERSION` pasa de v3.138 a **v3.139** (confirmado en la barra lateral). Sin commit.

## Qué se hizo
- **Escritorio, Reels › Semana.** Cuando el panel acepta cambios (semana sin enviar, el reel no se rehace y no está aprobado sin cambios), un clic en la imagen pausa el reel y coloca un pin verde con el número siguiente. Después el reel salta exactamente al `t` redondeado, para que el fotograma en pantalla sea el que queda guardado. Otro clic mueve el pin (mantiene el número y toma el instante nuevo). Escape o la ✕ del chip "Punto N" lo quitan. El cursor es de mira sobre la imagen y una flecha normal sobre las franjas, donde el clic no hace nada. Cuando el panel no acepta cambios, el clic reproduce o pausa como antes.
- Se quitó el ícono grande de reproducir en escritorio; el indicador de carga sigue. **Espacio** reproduce o pausa, salvo si el foco está en un campo de texto, un botón, un rol interactivo o algo editable. También se respeta `RR.playerHold`. Se añadió la pista "Haz clic en el video para marcar un punto" (en pausa, sin pin nuevo). El teléfono no cambia.
- **El pin sin enviar vive en `RR.MainScreen`** (`RR.reelPinDrafts`, uno por reel) y se pasa al `Player` y a `ChangesScreen`. El panel muestra el chip, un placeholder propio y la casilla "En 0:0X" fija al instante del pin. Al enviar, el pin va con el cambio. Con "Deshacer" de un reemplazo, el pin vuelve. Con "Salir/Aprobar sin enviar", se descarta.
- **Store (`ADD_COMMENT`)**: acepta `pin`. El número sale de `RR.nextPinN` y se guarda `pinSeq`. `time = floor(pin.t)` aunque la casilla no esté marcada.
- **Pin de video** (`RR.makePin`; los campos de Diseño no cambian): `t` (3 decimales), `frame = round(t·fps)`, `snapshot` (JPEG de 240 px de ancho, calidad 0,7, con `RR.videoSnapshot` tras `seeked`) y `media {id: weekId-day, src, w, h}`. Se añadió `fps` a `RR.VIDEOS`.
- **Visibilidad**: un pin enviado solo se ve a ±0,5 s de su `t` (`RR.pinNear`). Durante la reproducción hay una comprobación por fotograma que solo vuelve a renderizar cuando un pin entra o sale de su ventana. Las tarjetas llevan su número. Al pasar el ratón por una tarjeta, su pin se resalta y los demás se atenúan; al hacer clic, además, el reel salta a `t` y se pausa. Un clic en un pin enviado resalta y hace parpadear su tarjeta.
- **Teléfono** (solo lectura): en "Pedir cambios" (`object-cover`) se ven los pines enviados cerca de su instante, y las tarjetas llevan su número. Tocar el video funciona como antes.
- **`RR.PinLayer`**: nuevo `getNatural`, que en modo canvas recibe el tamaño del video. Ahora escucha `loadedmetadata` y `resize`.
- **Arreglo E**: `RR.usePinFocus(alive)` suelta un número que ya no existe. Se aplicó en Diseño (escritorio y teléfono) y en Reels.
- **Exportación**: `RR.exportPins()` añade `kind: 'reel'` con `reelKey`, `reelTitle`, `weekId`, `date` (YYYY-MM-DD), `reelStatus`, `text`, `time`, `tags` (en forma plana, con `label`) y el pin completo.
- **Documentación**: DECISIONS.md §8 (subsección Reels y el arreglo E), AGENTS.md (modo canvas: medir el canvas con el tamaño del video) y README.md.

## Archivos tocados
`js/pins.js`, `js/store.js`, `js/data.js`, `js/screens/main.js`, `js/screens/changes.js`, `js/screens/design.js` (solo el arreglo E), `css/theme.css` (`.rr-pin-hint-reel`), `DECISIONS.md`, `AGENTS.md`, `README.md`.
Capturas: `drafts/pines-paso-2-escritorio-pausa.jpg`, `…-escritorio-nuevo.jpg`, `…-escritorio-resaltado.jpg`, `…-canvas.jpg`, `…-telefono.jpg`.

## Decisiones y desviaciones
- **fps medidos con ffprobe** (no se usó un valor por defecto de 30): 1 = 30, **2 = 23,976 (2997/125)**, 3 = 30, 4 = 30, **6 = 24**, 5 = 30. Tamaños: 498×886, 720×1280, 576×1024, **556×556 (cuadrado)**, 720×1280, 540×960.
- **`frame = Math.round(t·fps)`**, como pedía el brief. El fotograma que se *muestra* en `t` es `floor(t·fps)`, así que `frame` puede ser uno más. Es una etiqueta: el admin debe usar `t` para buscar el instante.
- **Seek a `t` redondeado después de pausar**, para que la pantalla, el snapshot y un salto posterior desde la tarjeta muestren el mismo fotograma.
- La pista se oculta en cuanto hay un pin nuevo, igual que en Diseño.
- En el teléfono, tocar una tarjeta con pin también salta a su instante y la resalta. Es el mismo código de tarjeta y no afecta a la creación de pines, que es el Paso 3.
- Los pines enviados también se ven en una semana ya enviada (panel de solo lectura con tarjetas). No se ven si el reel se rehace, porque entonces no hay tarjetas.
- Enviar un cambio con pin quita el punto rojo de ese reel. Es la regla de siempre: enviar es decidir.

## Verificación (navegador integrado, servidor del usuario en `127.0.0.1:5500`, clics reales)
Para cada pin se midió dónde cae la punta en pantalla (el ancla 0×0) y se comparó con un cálculo independiente de `contain`/`cover` hecho a partir del rect del elemento que se ve (el `<video>` o el `<canvas>`) y de `videoWidth`/`videoHeight`. Además, la punta convertida de vuelta cae en el **mismo píxel del archivo**.

| Caso | Elemento / ajuste | Ancho del video | Diferencia máx. | Mismo píxel |
|---|---|---|---|---|
| 1440 px (3 reels: 576×1024, 556×556 con franjas, 720×1280 a 23,976 fps) | video / contain | 383 | 0 px | sí |
| 1100 px, panel mín. (304) / máx. (450) | video / contain | 326 / 250 | 0 px | sí |
| 950 px | video / contain | 167 | 0 px | sí |
| 1440 px, panel 304–544 (la altura limita el video) | video / contain | 383 | 0 px | sí |
| `#canvas` a 1100 y 1440 (pin creado con clic real en canvas) | canvas / contain | 250 / 383 | 0 px | sí |
| Teléfono 390 px, "Pedir cambios" (se midió el video de la capa de encima; en la página hay 2 videos) | video / cover | 249×443 | 0 px | sí |
| Teléfono 390 px + `#canvas` | canvas / cover | 249×443 | 0 px | sí |
| Teléfono, reel cuadrado (pin en x=0,155; `cover` deja ver x de 0,219 a 0,781) | video / cover | — | oculto (correcto) | — |
| Diseño 1440 px (repetición rápida) | img / contain | — | 0 px | sí, y el pin no tiene `t` |

- **Clic → dato**: la franja vacía del reel cuadrado no pausa ni crea un pin. El cursor es `crosshair` sobre la imagen. Un clic con el video en marcha lo pausa (t=8,677, frame 260; con 23,976 fps, t=6,346 → frame 152).
- **Tiempo**: al hacer clic en una tarjeta, |currentTime − t| = **0** (t=2 y t=8,677, menos de 1/30). Al buscar instantes, el pin 1 (t=2) se ve en 1,51 y no en 1,49; se ve en 2,49 y no en 2,51. Durante la reproducción aparece a los **1,521 s** y desaparece a los **2,528 s** (±1 fotograma).
- **Snapshot**: es de 240×427. La diferencia media de píxeles contra una captura nueva en `t` es **2,1 y 2,4 de 255** (ruido JPEG). Pesa **8,7–18,4 KB** (de media unos 14 KB). Con 3 pines, el progreso guardado ocupa 40 KB. El escenario de prueba es casi estático: contra un fotograma 0,5 s después, la diferencia solo sube a 2,6, así que esta prueba confirma que la captura es fiel pero no distingue bien fotogramas cercanos.
- **Recarga**: los pines persisten y el borrador de pin no (es estado de UI, como en Diseño). El progreso guardado sin pines (el original del usuario) carga sin errores. Números: tras borrar el 2, el siguiente fue el **3**.
- **Contadores**: con un pin sin enviar, `reelsPending` y los puntos no cambian y el store guardado es idéntico.
- **Arreglo E**: borré la tarjeta resaltada y quedaron 0 tarjetas y 0 pines atenuados.
- **Espacio**: con el foco en `body` reproduce. Al escribir "Subir el logo aqui" en el campo, el texto queda intacto y el video no arranca. Con el foco en "Silenciar", Espacio activa el botón y no reproduce.
- Un clic en un reel aprobado sin cambios reproduce y no crea pin. El borrador se conserva al ir a otro reel y volver. **Consola: sin errores.** Solo aparecieron avisos `willReadFrequently`, que salen de mis propias lecturas con `getImageData`.
- El `localStorage` de `127.0.0.1:5500` (`rr-prototype-v1`, `rr.panelW`) se guardó antes de empezar y se restauró al final, idéntico.

## Lo que no se pudo comprobar
- Samsung Internet, Safari de iPhone y teléfonos reales (solo se probó con tamaños emulados y `#canvas`). Tampoco otros `devicePixelRatio`.
- La precisión de `seeked` en navegadores que solo buscan keyframes (por ejemplo, Safari con `preload="metadata"`).
- Que un admin consuma el JSON.

## Riesgos y preguntas para el Paso 3 (crear pines en móvil e iPad)
- **El toque ya tiene función**: tocar el video reproduce o pausa, y en "Pedir cambios" del teléfono no debe cerrar el teclado (`holdKeyboard` / `markKeep`). Hay que decidir el gesto: ¿un botón "Marcar punto" o un toque largo? ¿Y qué pasa con el teclado abierto en iPhone?
- **`object-cover` en el teléfono recorta los laterales** del reel cuadrado (y de cualquier reel que no sea 9:16). Un pin en la zona recortada no se ve. ¿Se pasa a `contain` mientras se marca un punto, o se avisa?
- **En el teléfono no hay panel compartido**: el borrador del pin tendría que vivir en `ChangesScreen` (o en `RR.reelPinDrafts`, que ya existe) y sobrevivir a cerrar y abrir.
- En iPad (≥ 900 px se usa el layout de escritorio) el clic es un toque: verificar que el `onClick` de la imagen funciona con el dedo y que Espacio no aplica (sin teclado).
- Al volver a un reel con un pin sin enviar, el video empieza en 0:00 pero el pin nuevo se ve igual (marca otro instante). ¿Conviene saltar a su `t` al volver?
- El snapshot vive en `localStorage` (unos 14 KB por pin). Con muchos pines por semana, conviene subirlo al servidor en lugar de guardarlo localmente.
- `media.src` de los reels no tiene hash: es una limitación anotada en DECISIONS §8.
