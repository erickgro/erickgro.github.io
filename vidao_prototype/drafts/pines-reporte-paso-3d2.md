# Reporte Paso 3d-2 (v3.151, ajustes tras tus pruebas) — mover pines, marcas, "Mostrar puntos" y teclado (Reels, escritorio)

## Qué se hizo
- **±1 s** (`RR.PIN_WINDOW` = 1). Al reproducir, los pines enviados se ven al **75 % de tamaño y 65 % de opacidad** (encogidos alrededor de su punta); en pausa, normales. El resaltado y el pin de la caja siempre normales.
- **Marcas** sobre la barra de tiempo (franja propia encima de la pista): una rayita por pin enviado y una verde para el pin con caja abierta. Clic: salta a ese segundo en pausa y resalta pin y tarjeta (`jumpTo`), sin abrir caja. Etiqueta "Punto N, segundo 0:04", zona de 44 px.
- **"Mostrar puntos"**: botón con `aria-pressed` junto al silencio, solo si el reel tiene pines; activado por defecto; se recuerda mientras la app está abierta (`RR.playerPrefs.showPins`).
- **Arrastrar** (pointer events, funciona con dedo): menos de 4 px = clic. Solo cambia `x`/`y`; la caja abierta sigue al pin; el pin enviado se guarda al soltar (`UPDATE_COMMENT`). Nunca sale de la imagen.
- **Flechas**: 1 % (Shift 5 %), se guarda en cada pulsación, no llegan al video ni a las listas.
- **Tab / Enter / Espacio**: cada pin es un botón ("Punto N, segundo 0:04"); Enter = clic; `data-space-plays` en pines y marcas.

## Ajustes v3.150
- Espacio de las marcas siempre reservado (sin salto). Marcas = círculos; zonas de clic que se detienen a mitad de camino del vecino (el más cercano gana); agrupan solo si están a < 10 px.
- "Mostrar puntos" apagado oculta al reproducir y en pausa normal; no oculta en pausa para añadir un punto, y se enciende solo al enviar un pin o pulsar una marca.
- Fundido de 180 ms al entrar/salir. La caja conserva su lado mientras cabe y, si debe cambiar, se desliza.
- Enter en una marca lleva el foco al pin (las flechas ya lo mueven).
- Prueba 21: no había pines en semanas enviadas; añadí 2 de ejemplo en el martes 17 nov (w47-1: 0:03 y 0:07). Hay que pulsar "Reiniciar prototipo". Verificado: no se mueven.
- Prueba 32: en el teléfono los pines aún no se mueven (fuera de alcance del 3d-2); no es un fallo. ¿Lo hacemos en un paso aparte?

## Ajustes v3.151
- Marcas: gris (55 %); apagadas = más tenues + línea diagonal. Opacidad del pin según cercanía al segundo exacto (pleno a ≤ 0,3 s, 0 en ±1 s), además del fundido.
- Dos estados: selección (se queda) y hover (ring tenue); otros pines se atenúan. Solo Reels escritorio; Diseño y teléfono siguen con un solo resalte.
- Etiqueta única "Punto N · 0:04" con anillo igual al del pin, en tarjetas y en el aviso "Salir sin enviar" (en el teléfono las tarjetas también la usan).
- Teléfono: sin marcas ni mover pines por ahora; irán en la actualización del teléfono (marcas solo en Pedir / Ver cambios).
- Verificado en navegador: --near 1 / 0,71 / 0,14 / 0 según distancia, selección conservada con hover en otra, etiquetas, tachado de marcas. No vi el aviso "Salir sin enviar" ni el hover real con ratón.

## Archivos
`js/pins.js` (`RR.PinLayer`: prop `api`, arrastre, teclado, PIN_WINDOW) · `js/screens/main.js` (`ScrubMarks`, `PlayerControls`, `Player`, `MainScreen`) · `js/data.js` (v3.150, palabras, pines de ejemplo), `js/store.js` (semillas con pin) · `css/theme.css` · `DECISIONS.md` §8 · `AGENTS.md` · `drafts/pines-pruebas-paso-3d2.md`. No se tocó `design.js` ni `changes.js`.

## Decisiones/desviaciones
- Regla de "se puede mover un pin enviado" = `RR.reelTakesPins` (la misma que "Editar"; el comentario se bloquea con la semana enviada). Mover no marca nada como "editado" (hoy tampoco se marca al editar).
- **Snapshot no se regenera** al mover (como pediste). Si quieres que la miniatura muestre el punto nuevo, dímelo.
- Marcas muy juntas (< 3 % de la duración): **un solo botón** que recorre los pines en cada clic ("Puntos 2, 3, segundo 0:04"). Todos siguen alcanzables.
- Con "Mostrar puntos" apagado, un pin resaltado desde una tarjeta o una marca tampoco se ve en el video (solo se ve el de la caja abierta).
- No se arrastra con "Señalar en el video" activo (para no chocar con colocar un punto).
- La caja solo se abre desde "Señalar", así que al cerrarla el foco vuelve a ese botón; no hay caso de "abierta desde el pin".
- Franja de marcas: la zona de 44 px baja 10 px dentro de la pista, así que la mitad de arriba de la bolita bajo una marca puede agarrar la marca en vez de la barra.
- No añadí marcas al panel de vista previa de "Mes" (no tiene pines).
- Sube la altura de los controles en 12 px solo cuando el reel tiene pines (usa el margen de la columna).

## Verificación
Navegador 1024×768, normal y `#canvas`: arrastre (con 2 px no mueve; hasta fuera de la imagen queda en 1,1), flechas con/sin Shift, envío; el pin conserva `t`=4.2, `frame`=126 y `n`; `PC.check()` maxPx 0 en ambos modos; contadores rojos (3/3/3) iguales antes y después de mover; ventana ±1 s, tamaño/opacidad al reproducir (0,75 / 0,65 / +5 px), clic en marca, apagar/encender "Mostrar puntos"; consola sin errores; `PC.restore()` y recarga limpias. 1 captura. Nota: la firma `guardado` de `PC.counts()` cambia al mover (guarda las coordenadas); lo que no debe cambiar son los contadores.

## No comprobado
iPad real (dedo, sin scroll), teclado real con Tab/lector de pantalla, Samsung real, pantalla completa real, agrupar marcas cercanas, semana enviada (pines sin arrastre) y caja abierta con texto mientras se arrastra: están en la lista de pruebas.

## Preguntas
- ¿Regenerar el snapshot al mover un pin?
- ¿Con "Mostrar puntos" apagado, quieres que el pin resaltado sí se vea?

Commit propuesto: `v. 3.151: marcas suaves y tachadas al apagar, pin que se desvanece con el tiempo, selección y hover separados, etiqueta única Punto N · 0:04`
