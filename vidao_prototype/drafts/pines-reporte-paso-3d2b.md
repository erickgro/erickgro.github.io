# Reporte Paso 3d-2b (v3.152) — pulido de pines en Reels (escritorio)

## Qué se hizo
- **Parpadeo (cambio 7)**: causa en una frase: un pin que salía de su ventana se quitaba de la lista y se volvía a montar como otro elemento (`<span>` en vez de `<button>`) ya con opacidad 0, y la lista de "saliendo" se calculaba en un efecto que se cancelaba en cada render; así el pin se desmontaba y volvía a nacer (y volvía a arrancar el fundido desde 0). Ahora la lista se calcula al dibujar y el pin conserva su mismo `<button>` mientras se desvanece.
- **Fundido del seleccionado / hover (1)**: sale de lo mismo; ya entra y sale con fundido de 180 ms. Se quitó `animation: none` del estado "saliendo" (reiniciaba el fundido al volver).
- **Tamaño normal al reproducir (2)**: fuera `scale .75 / translate`; se queda la transparencia .65 × `--near`. Comentario CSS y DECISIONS §8 actualizados.
- **Quitar selección (3)**: mismo pin, su etiqueta, su marca (si está sola) o la etiqueta/marca de comentario; Esc (primero cierra caja / "Señalar", un segundo Esc quita). `aria-pressed` en pines, marcas y etiquetas.
- **Grupos (4)**: sin cambios; la marca de grupo sigue recorriendo.
- **Marcas de comentario (5)**: aro hueco, misma zona de clic y agrupación; "Comentario, segundo 0:12"; clic = salta en pausa y selecciona su tarjeta (`RR.TimeBadge` ahora con normal / hover / seleccionada y hover cruzado con la marca). "Mostrar puntos" no las toca.
- **Tarjeta enciende "Mostrar puntos" (6)** y comentario de ±1 s (8).

## Ajustes v3.153 (tras tus pruebas)
- **Parpadeo real**: reproducido en el navegador. Cuando un pin empezaba a salir se movía al final de la lista; React lo sacaba y lo volvía a meter y el fundido arrancaba de cero. Pasaba con el pin que tenía otro delante (tu caso 5 y 6). Ahora la lista va siempre ordenada por número; el registro de montajes sale limpio (`add1 add2 add3 del1 del2 del3 …`, ningún pin se vuelve a montar). Explica también por qué fallaba el seleccionado "a veces".
- **Marcas** 8 px más arriba (`bottom` 3 → 11 px); la franja y la barra no cambian de tamaño.
- **Esc**: el pin (o marca / etiqueta) clicado conservaba el foco y el navegador dibujaba su anillo; ahora se le quita el foco.
- **Clic en el video** (escritorio, Reels): ya no reproduce / pausa, solo deselecciona. Teléfono y vista previa de Mes igual que antes. `DECISIONS.md` y `AGENTS.md` actualizados.
- **Espacio**: la barra de tiempo y las etiquetas de pin / segundo de las tarjetas llevan `data-space-plays`, así que Espacio reproduce y ya no vuelve a "pulsar" la etiqueta (que ahora deselecciona).
- Comprobado en navegador: barrido lento de 0 a 11 s sin remontajes, Espacio en la barra y en la etiqueta, clic en el video, Esc quita el foco. No pude reproducir tu "solo la primera pasada" con video en caché local; la causa encontrada no depende de eso.

## Archivos
`js/pins.js` · `js/ui.js` (`RR.TimeBadge`) · `js/screens/main.js` (`ScrubMarks`, `Player`, `MainScreen`) · `js/screens/changes.js` (tarjetas) · `css/theme.css` · `js/data.js` (v3.152) · `DECISIONS.md` §8 · `AGENTS.md` · `drafts/pines-check.js` (`PC.mounts`) · `drafts/pines-pruebas-paso-3d2b.md`.

## Decisiones/desviaciones
- Selección única: la clave es el número del pin o `'c:' + id` del comentario (`RR.usePinFocus`, `jump.n` lleva esa clave). Las tarjetas llevan `data-sel` para desplazarse a ellas. Diseño y teléfono solo usan números.
- Solo en el panel de escritorio la etiqueta seleccionada deselecciona; teléfono y Diseño mantienen su alternancia anterior.
- Con "Mostrar puntos" apagado, pulsar la etiqueta ya seleccionada de un pin lo vuelve a mostrar en vez de deseleccionar.
- Grupo mixto de marcas (pin + comentario): se tacha solo si todos son pines.
- El hover de una marca de comentario resalta su etiqueta; el de una marca de pin no cambia (como antes).
- `pines-check.js`: la ventana de visibilidad ahora usa `RR.PIN_WINDOW` (estaba fija en 0,5).

## Verificación
Navegador 1024×768, reel con 5 pines (0,3–5,2 s) y un comentario con segundo. Registro de montajes (reproducir 5,5 s + 6 saltos de barra): antes 15 `<span>` y 12 `<button>` montados y 7 montajes del pin 1 con otros tantos desmontajes extra; ahora solo `<button>`, cada alta con su baja y 4 vivos (= los de la ventana). `PC.check()` OK, maxPx 0, normal y `#canvas`; contadores iguales (3/3/8); marca de comentario seleccionable y deseleccionable, grupo recorre 3→4→3, Esc quita, etiqueta con interruptor apagado lo enciende; `PC.restore()` dejó el almacenamiento idéntico. 1 captura (aro hueco).

## No comprobado
Con ratón real (hover cruzado), teclado real / lector de pantalla, iPad, Samsung, y que el parpadeo ya no se vea a ojo (solo comprobé montajes). Teléfono y Diseño: no abrí sus pantallas, solo revisé que el código de escritorio queda detrás de `panel`.

## Preguntas
- ¿Quieres que el hover de una marca de pin también resalte su pin y su etiqueta (hoy solo lo hacen las de comentario)?

Commit propuesto: `v. 3.155: clic en pin lleva a su segundo, sin atenuar con la caja abierta; antes v. 3.154: vecinos sin atenuar, hover en pines del video con su tarjeta, sin foco tras Espacio; antes v. 3.153: pines sin parpadeo (orden estable), marcas 8 px arriba, Esc sin foco, clic en el video deselecciona, Espacio funciona tras la barra y las etiquetas; antes v. 3.152: pines sin parpadeo y con fundido también al seleccionar, tamaño normal al reproducir, quitar selección (clic y Esc), marcas de comentario con segundo, tarjeta enciende "Mostrar puntos"`
