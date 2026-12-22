# Reporte · Paso 4d-4 (v4.20)

## Qué se hizo
- Escala única de botones de texto: variables `--btn-sm-*` (40 px, 16 px, 14 semibold, radio 12) y `--btn-md-*` (48 px, 16 px, 15, radio 12) en `css/theme.css`; `RR.Button` las usa. Táctil: `sm` amplía el área a 44 px sin cambiar el dibujo.
- Los `<button>` sueltos de "Enviar cambio" / "Guardar" / Renovar (10 sitios) y `.rr-ctx-send` pasan a `RR.Button`; quitados los parches `h-10`, `px-3 text-[14px]`, `h-11`.
- Caja y globo: todo `sm`. Globo: Editar secundario, Eliminar terciario rojo (`dangerGhost`), Cancelar terciario, Guardar primario. El rojo fuerte solo en el diálogo.
- `RR.PinBadge` / `RR.TimeBadge` con `static` (un `<span>`). Cabecera de caja nueva, globo, etiqueta de pin/puntito y líneas de grupo las usan (`box.badge`, `box.label`). Diseño también.
- Disabled de `RR.Button` ya no quita eventos del puntero (el tooltip con motivo sigue funcionando).
- v4.15 (correcciones del usuario): en la etiqueta agrupada, la cabecera muestra solo el tiempo (sin reloj) y las líneas de comentario sin pin solo el reloj (sin tiempo); las líneas son una cuadrícula de dos columnas, así el texto empieza en el mismo lugar (medido: 275 px en ambas).
  Botón play / pausa: disco blanco con icono oscuro (`.rr-play`), icono centrado como elemento flex (play con 1 px a la derecha por su peso óptico); quité `-ml-3`. Puntitos apagados: la raya cae de arriba-izquierda a abajo-derecha como el ojo (`rotate(45deg)`).
- v4.16 (correcciones): play / pausa cuadrado blanco (44 px, radio 12) con 12 px de aire arriba y entre play y tiempo. Hueco caja-pin al arrastrar arriba: la separación seguía una rampa por distancia (90→46 px) y dejaba hasta 46 px bajo una gota aún sin girar; ahora depende del estado real (`data-inv`: 12 px derecha, 46 px girada) y la caja se desliza con el giro. Cursor del pin: borde blanco exterior + línea oscura + relleno blanco (28×28, hot spot 14,23). Pines dejados: aro blanco exterior (mismo tamaño) y la línea oscura por dentro.
- v4.17 (correcciones): la caja ya no se detiene al voltearse la gota: la separación (12 → 46 px) se calcula cada cuadro con la misma curva de 220 ms de la gota, sin transición CSS (esa se reiniciaba en cada cuadro del arrastre). Medido: 127 → 161 px continuo, sin pausas ni huecos. Play: 12 px de margen inferior (`.rr-controls`). Puntito con pin + comentario de reloj en el mismo segundo: ahora se apaga con el ojo o al reproducir (`is-off` si el grupo tiene algún pin).
- v4.18: el play seguía pegado abajo en ventanas anchas porque la columna del reel (limitada por la altura) reserva 96 px para los controles y mis 24 px de aire (v4.16 + v4.17) la hacían desbordar 7 px; ahora reserva 120 px (`.rr-reel-col`, css). Medido a 1600×900: play a 17 px del borde de la tarjeta (antes 5). Sin botón nuevo.
- v4.19: (1) un pin que no estaba en pantalla aparece ya volteado, sin animar (`.is-noturn`); (2) al reproducir se suelta la selección del pin / puntito (también en el teléfono); (3) la lupa del teléfono se limita a la pantalla visible (`visualViewport.offsetTop`, teclado del iPhone); (4) el botón de ocultar pines muestra el estado oculto mientras se reproduce; (5) el ojo pasa a ser un pin, tachado al ocultar (dibujado en `RR.Icon`, FA Free no lo trae).
  Verificado a 1024×768: pin invertido revelado sin transición de giro; la selección se quita al reproducir; icono comparado con `eye-slash`. Sin probar: lupa con teclado real de iPhone, pantalla completa. Pendiente de opinión: durante la reproducción, el botón sigue cambiando la preferencia aunque el icono no lo refleje.
- v4.20 (cierre): escritorio: botones del reproductor cuadrados del tamaño `sm` (40 px, radio 12, variables `--btn-sm-*`), play blanco y los demás sin fondo, alineados con los bordes del video (estándar en `DECISIONS.md` §5). Teléfono: vuelven los controles de antes (redondos, sin fondo, sin el margen extra que achicaba el video). Medido a 1024×768: 40×40, play y pantalla completa a ras del video; teléfono 375×812 revisado en captura, sin errores de consola.

## Archivos
`js/ui.js`, `js/pins.js`, `js/data.js` (v4.14; quitado `boxTitle`), `js/screens/main.js`, `changes.js`, `design.js`, `css/theme.css`, `DECISIONS.md` §5, `AGENTS.md`, pruebas `drafts/pines-pruebas-paso-4d-4.md`.

## Decisiones/desviaciones
- No hay `lg` (acordado). "Deshacer" `sm` pasa de 36/px12 (con parche a 40) a 40/px16/600.
- "Enviar cambio" del editor de guion del teléfono pasa a `md` (letra 15). Renovar grande pasa de 44 a 48 px.
- `PinChip` del teléfono sin cambios (acordado). Quité estilos sin uso (`.rr-ctx-send`, `.rr-btn-del`, `.rr-tip-lines b/em`, `titleNodes`).

## Verificación (escritorio 1024 px, automática)
- "Enviar cambio" caja general = caja del punto = Guardar del globo = Editar/Eliminar/Cancelar: 40 px, 14 px, peso 600, radio 12.
- Diálogo: Eliminar rojo 48 px / 15 px. Insignias de caja, globo y etiqueta: `SPAN`, sin `tabindex`, sin `title`, cursor `auto`, 12 px / 24 px, mismo color y fondo que las de tarjetas.
- `PC.mounts()` sin altas/bajas; sin errores de consola. Cambio de prueba eliminado (estado original).

## No comprobado
Teléfono / táctil (área 44 px), iPad y giro, `#demo`, Diseño en pantalla, etiqueta de grupo y de reloj, Safari/Firefox, `#canvas`.

## Preguntas
Ninguna.

Commit propuesto: `v. 4.20: escala única de botones (RR.Button sm/md, niveles primario/secundario/terciario), botones de caja y globo iguales, Eliminar discreto, insignias estáticas iguales a las de las tarjetas, etiqueta agrupada alineada, play blanco centrado raya de puntitos apagados invertida, play cuadrado, hueco caja-pin corregido, cursor y pines con borde blanco, caja sin pausa al voltear, margen del play (también en ventanas anchas) puntito mixto apagable, pin invertido sin giro al aparecer, selección que se suelta al reproducir, lupa dentro de la pantalla botón de pin tachado y botones cuadrados de 40 px en el reproductor de escritorio`
