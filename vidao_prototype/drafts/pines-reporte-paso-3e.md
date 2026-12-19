# Reporte Paso 3e, Parte 1: Diseño en el teléfono (v3.158 + correcciones v3.159 y v3.160)

## Qué se hizo
- **Sin hoja inferior** (decisión del usuario): el texto del punto se sigue escribiendo en la caja de siempre, sobre el teclado, con la etiqueta "Punto N".
- **Mover pines con el dedo** en el teléfono (punto sin enviar y enviados editables), con las reglas del escritorio. 8 px de recorrido para arrastrar, o 250 ms quieto para arrancar el arrastre al instante.
- **Lupa** redonda (96 px, ×3) arriba del dedo mientras se arrastra, con cruz en la punta; al borde de arriba pasa al lado. También sale con el dedo en el iPad horizontal.
- **Tocar un pin** lo selecciona (misma clave que el escritorio) y lleva a su tarjeta; tocar el pin nuevo devuelve el cursor a la caja; tocar la imagen quita la selección.
- **"Mostrar puntos"** en el teléfono de Diseño: botón de 44 px abajo a la derecha, mismo interruptor (`RR.designPrefs.showPins`).
- El teclado no se cierra al tocar o arrastrar un pin, así que la imagen no cambia de tamaño bajo el dedo.

## Corrección v3.159 (pruebas del usuario en Android e iPad)
- **Brochazo mueve el pin**: ahora el dedo mueve un pin solo tras 250 ms quieto sobre él (sale la lupa); moverse 8 px o más antes **cancela** (ni mueve ni selecciona). Un toque sin movimiento solo selecciona.
- **Teclado se cierra al arrastrar (Android)**: el `pointerdown` táctil ya no deja que el navegador mueva el foco, y la caja de texto lo recupera al soltar si lo perdió. No pude reproducirlo en Android real: **por confirmar**.
- **Botón "Mostrar puntos" cerraba el teclado**: ya no (`RR.keepKeyboard`; también el botón del escritorio/iPad horizontal).
- **Punto vacío fantasma**: al cerrar "Pedir cambios" con un punto sin texto, el punto se descarta (como la caja vacía del escritorio). Con texto se queda y pregunta al salir.
- **Tarjetas de Diseño** en dos líneas con pin (etiqueta arriba, texto abajo), como Reels; también en el escritorio.
- Un error mío a mitad de camino (`keepKeyboard` sin definir en el escritorio) se vio y se corrigió en la misma ronda.
- **v3.160**: con un pin seleccionado, el primer toque en la imagen solo quita la selección y el teclado se queda; sin selección cierra el teclado como antes.
- Con esto **Reels pasa a v3.161** (y debe usar la misma regla de dos pasos).

## Archivos
`js/pins.js` (`RR.PinLayer`: lupa, umbrales táctiles, sin robar foco) · `js/screens/design.js` (`DesignChanges`: `phonePinApi`, "Mostrar puntos", selección) · `css/theme.css` · `js/data.js` (v3.158) · `DECISIONS.md` §8 "Phones, step 3e" · `AGENTS.md` · `drafts/pines-check.js` (`PC.drag`) · `drafts/pines-pruebas-paso-3e.md`

## Decisiones/desviaciones
- La Parte 2 (Reels) sigue pendiente: marcas indicadoras sin toque, etiqueta "Punto N · 0:04", lupa con canvas, globo del segundo y el toque en el video con selección. Será la v3.159.
- En el teléfono los pines ya no atenúan a los demás al seleccionar (como el escritorio). Las tarjetas sí siguen atenuándose como antes.
- "Marcar punto": mientras está activo los pines no reciben toques (el toque coloca el punto debajo de ellos).

## Verificación
390×844 con toque simulado (`PC.drag`): `PC.check()` en Diseño con maxPx 0 tras colocar, tras mover el punto nuevo (rápido y con pulsación) y tras mover uno enviado; la lupa se enciende en el arrastre y se apaga al soltar;
el foco de la caja se conserva; seleccionar con toque, quitar con toque en la imagen, ocultar y mostrar pines. El almacenamiento no cambia al colocar o mover (solo al enviar). Giro 1024 ↔ 768 con texto en las dos cajas: cada texto una sola vez.
Consola sin errores. `PC.backup()` / `PC.restore()`: restaurado idéntico. Una captura de la lupa.

## No comprobado
iPhone real (teclado al colocar y que no se cierre al arrastrar), iPad real, Samsung, sensación del arrastre con dedo de verdad, Reels (todavía sin tocar).

## Preguntas
- Cuando pruebes la lupa: ¿te parece bien el tamaño (96 px) y el zoom (×3), o prefieres otro?

Commit propuesto: `v. 3.160: pines en Diseño (teléfono): mover con el dedo tras 250 ms y lupa, "Mostrar puntos", selección con toque, teclado abierto al arrastrar y al ocultar puntos, punto vacío se descarta al salir, tarjetas de dos líneas, primer toque en la imagen solo quita la selección`

---
# Parte 2: Reels en el teléfono (v3.161)

## Qué se hizo
- **Mover pines** en "Pedir cambios" con el dedo (espera 250 ms), **lupa con el cuadro del video** (canvas, también con Samsung), pin conserva número, `t` y `frame`.
- **Etiqueta "Punto N · 0:04"**. **Marcas** en la barra: puntito por pin y anillo por comentario con segundo, solo indicadores, sin altura extra ni toque.
- **Globo con el segundo** al arrastrar la barra. **"Mostrar puntos"** (botón de 44 px, mismo interruptor que el escritorio, no cierra el teclado).
- **Seleccionar**: toque en el pin; con selección, el primer toque en el video solo la quita. **Punto vacío** se descarta al salir.

## Archivos
`js/pins.js` (`RR.ScrubTicks`, loupe de video, `RR.PinChip` con tiempo) · `js/screens/changes.js` (`phonePinApi`, marcas, globo, botón, `tapVideo`, `tryClose`) · `css/theme.css` · `js/data.js` (v3.161) · `DECISIONS.md` · `AGENTS.md` · `drafts/pines-pruebas-paso-3e-reels.md`

## Verificación (390×844, dedo simulado)
`PC.check()` maxPx 0 tras colocar y mover (nuevo y enviado); `PC.time` dt 0 (mismo `t` y `frame`); brochazo no mueve y la pulsación sí; foco de la caja conservado; selección y tap en video (solo deselecciona, segundo toque reproduce);
ocultar/mostrar; globo del segundo; punto vacío descartado al salir; giro 1024 ↔ 768 con texto en las dos cajas (una vez cada uno); consola sin errores nuevos; `PC.restore()` idéntico. Capturas: lupa con video (1) y zoom de la barra (1).

## No comprobado
Dispositivos reales (iPhone, Android, iPad, Samsung canvas), la sensación del arrastre con dedo, Reels en escritorio con ratón (solo comprobé que no hay errores).

Commit propuesto: `v. 3.161: pines en Reels (teléfono): mover con el dedo y lupa con el video, etiqueta "Punto N · 0:04", marcas indicadoras en la barra, globo del segundo, "Mostrar puntos", selección y punto vacío se descarta al salir`

---
# Correcciones v3.162 (pruebas del usuario en Reels)
- Marcador del punto nuevo en la barra: **verde**. **Etiqueta del punto = enlace** a su segundo (pausa y salta; no cierra el teclado).
- **Pin sin enviar solo se ve cerca de su segundo** (±1 s). Con el punto **vacío**, dar play o mover la barra lo descarta (como el escritorio); con texto se queda y la etiqueta te devuelve. Opinión: era un error; arrastrarlo lejos de su cuadro marcaba algo que no se iba a guardar.
- **Cuadro negro inicial**: al cargar, el video salta a 0.001 s (o al segundo del punto). Causa probable (navegadores móviles que no pintan el primer cuadro sin reproducir); no reproducible en el emulador, **por confirmar en el teléfono**.
- **Reel cuadrado**: el marco toma la forma del video (`contain`), se ve completo siempre y el pin de la esquina no se pierde. Medí 358×358 y `PC.check()` maxPx 0.
- **Lupa fija**: su lugar se elige al empezar el gesto y no cambia: arriba a la izquierda del dedo (la palma y los nudillos de la mano derecha quedan abajo a la derecha); al lado si no cabe arriba. Límite: en el lado, arrastrar hasta ese borde de pantalla puede acercar el dedo a la lupa.
- **Globo del segundo**: con piquito hacia la bolita; en Android el navegador cancela el puntero al arrastrar la barra, así que ahora solo lo cierran el fin del toque o 1,5 s sin cambios. **Por confirmar en Android.**
- **Tarjeta muestra un pin oculto** aunque sea el único (causa: si ya era el seleccionado, el toque lo deseleccionaba); ocultar pines también quita la selección. Reels y Diseño.
- Verificación (390×844, dedo simulado): marcador verde = pin verde (rgb 0,193,73); chip salta (t 0.001, pausado, pin vuelve); pin oculto a 10 s; vacío descartado al mover la barra; con texto sobrevive a play; reel cuadrado completo; tarjeta de pin único oculto lo muestra; globo con flecha; `PC.restore()` idéntico. No probé dispositivos reales.
Commit propuesto: `v. 3.162: Reels (teléfono): marcador verde del punto nuevo, etiqueta que salta a su segundo, punto solo visible cerca de su segundo, reel cuadrado completo, primer cuadro, lupa fija, globo con pico y pin único oculto se muestra`
