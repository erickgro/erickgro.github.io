# Pruebas del Paso 4c (v4.3) · Reels en escritorio
Abre `http://127.0.0.1:5500/vidao_prototype/` en la computadora (y las filas marcadas "iPad" en el iPad en horizontal). Usa un reel de una semana sin enviar. Contesta con los números que fallen.

| # | Prioridad | Qué hacer | Qué debe pasar |
|---|-----------|-----------|----------------|
| 1 | Vital | Con el video **reproduciéndose**, haz clic sobre la imagen. | El video se pausa y aparece un pin con su caja junto al punto, en una sola acción. El cursor al pasar sobre la imagen es un pin. |
| 2 | Vital | Con el video **en pausa**, haz clic en otro reel / otro momento sobre la imagen. | Aparece el pin con su caja. El video no se reproduce. |
| 3 | Vital | Haz clic sobre las franjas negras al lado de la imagen (si las hay) o fuera del video. | No pasa nada y el cursor es la flecha normal. |
| 4 | Vital | Con la caja del pin **vacía**, haz clic en otro lugar de la imagen. | El pin se mueve al nuevo lugar y conserva su número. |
| 5 | Vital | Escribe algo en la caja y haz clic en otro lugar de la imagen. | No se crea ni se mueve nada; la caja parpadea. Envíala o ciérrala con la X. |
| 6 | Vital | Envía un pin. Luego haz clic sobre ese pin. | El pin se selecciona (como antes) y no se crea uno nuevo. |
| 7 | Alta | Con un pin seleccionado, haz clic en otra parte de la imagen. | Se crea el pin nuevo y se suelta la selección. Esc sigue soltando la selección o cerrando la caja vacía. |
| 8 | Vital | Haz clic en la barra de tiempo, en Play, volumen, ojo y pantalla completa. | Ninguno crea un pin. |
| 9 | Alta | Pulsa sobre la barra de tiempo y, sin soltar, arrastra hasta la imagen y suelta. | El video avanza; no aparece ningún pin. |
| 10 | Alta | Pulsa la barra espaciadora (sin escribir en una caja). | Reproduce / pausa. Un clic sobre el video nunca reproduce. |
| 11 | Vital | Pantalla completa: pulsa el botón de pantalla completa. | Se ven la imagen y **nuestros** controles (Play, barra, volumen, ojo, salir de pantalla completa). |
| 12 | Vital | En pantalla completa, haz clic sobre la imagen. | Se pone el pin, y su caja aparece junto al punto, dentro de la pantalla completa. Puedes escribir y enviar. |
| 13 | Media | En pantalla completa, pulsa "Salir de pantalla completa" (o Esc). | Vuelves a la vista normal; el pin y la caja siguen ahí. |
| 14 | Alta | **iPad horizontal:** toca la imagen del video. | Se pone el pin y el teclado se abre solo con el cursor en la caja. |
| 15 | Media | iPad: gira a vertical y otra vez a horizontal con un punto y texto. | El punto y el texto se conservan (igual que antes). |
| 16 | Vital | Mira la caja de un pin nuevo. | Solo tiene la X y "Enviar cambio". No hay "Eliminar". La X descarta el pin. |
| 17 | Alta | Entra a Diseño y señala un punto con "Señalar en el diseño". | Sigue funcionando igual; su caja tampoco tiene "Eliminar". |
| 18 | Vital | Con el video reproduciéndose, haz clic en el cuadro "Escribe tu comentario" (panel derecho). | El video se pausa. La casilla "En 0:00" queda con ese tiempo y **no** se activa sola. |
| 19 | Media | Repite la 18 con la casilla "En" ya activada. | Se pausa y la casilla sigue activada con ese tiempo. |
| 20 | Vital | Con un pin enviado, reproduce el video. | Los pines sobre el video se ocultan; los puntitos de la barra de tiempo siguen. |
| 21 | Vital | Pausa cerca del segundo del pin. | El pin aparece. Con otro segundo lejano, no aparece. |
| 22 | Alta | Mira el botón junto al volumen. | Es un ojo (con pines visibles). Su texto al pasar el ratón: "Ocultar puntos". Solo existe si hay algún pin. |
| 23 | Alta | Pulsa el ojo. | Pasa a ojo tachado y más tenue ("Mostrar puntos"); en pausa los pines ya no se ven. Púlsalo otra vez y vuelven. |
| 24 | Media | Con el ojo tachado, envía un pin nuevo o salta a un pin desde su tarjeta. | El ojo se vuelve a encender solo. |
| 25 | Media | Selecciona un pin y dale Play. | El pin se oculta; al pausar en su segundo reaparece aún seleccionado. |
| 26 | Alta | Abre un reel ya enviado ("se rehará" o aprobado sin cambios) y haz clic sobre el video. | No pasa nada y el cursor es normal. |
| 27 | Media | Arrastra un pin, usa las flechas del teclado y haz clic en un puntito de la barra. | Funcionan igual que antes. |
| 28 | Alta | Marca un punto y mira los puntos rojos / contadores. | No cambian hasta enviar. |
| 29 | Opcional | Abre la dirección con `#demo` y pasa el ratón sobre el video en **pausa**. | Se dibujan recuadros con el nombre del elemento. En reproducción no. El clic pone el pin ligado al elemento. |
| 30 | Opcional | Abre con `#canvas` y haz clic sobre el video. | Mismo comportamiento; el pin queda donde hiciste clic. |
