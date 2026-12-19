# Pruebas del Paso 3d-2b (v3.152) — Reels en escritorio

Antes de empezar: recarga la página y pulsa "Reiniciar prototipo" (así aparecen los pines de ejemplo).
Usa un reel de la semana actual con 4–6 pines cercanos en el tiempo (créalos con "Señalar en el video", 0,3–1 s entre ellos) y un comentario con segundo pero sin pin.
Contesta en el chat con los **números que fallen**.

1. **(Vital) Sin parpadeo.** Reproduce el reel con varios pines cerca. Debe pasar: cada pin aparece suave, se queda y se va suave; ninguno desaparece un instante y vuelve.
2. **(Vital) Sin parpadeo al mover la barra.** Arrastra la barra de tiempo adelante y atrás cerca de los pines. Debe pasar: los pines aparecen y se van con fundido, sin saltos.
3. **(Alta) Pin seleccionado con fundido.** Selecciona un pin (clic) y reproduce hasta que salga de su ventana. Debe pasar: se desvanece suave, no desaparece de golpe; al volver también entra suave.
4. **(Media) Pin con hover con fundido.** Deja el ratón sobre la etiqueta "Punto N" de una tarjeta mientras el video avanza. Debe pasar: su pin entra y sale con el mismo fundido.
5. **(Alta) Mismo tamaño al reproducir.** Mira un pin en pausa y luego reproduciendo. Debe pasar: el tamaño es igual; solo se ve un poco más transparente al reproducir.
6. **(Vital) Quitar selección con otro clic.** Selecciona un pin y haz clic otra vez en el mismo pin. Debe pasar: se deselecciona y el video no se mueve.
7. **(Vital) Quitar selección con la etiqueta.** Pulsa la etiqueta "Punto N · 0:04" de una tarjeta (se selecciona) y pulsa otra vez. Debe pasar: se deselecciona y el video no se mueve.
8. **(Alta) Quitar selección con la marca.** Con un pin seleccionado, pulsa su marca (círculo sobre la barra) si está sola. Debe pasar: se deselecciona sin mover el video.
9. **(Alta) Esc.** Selecciona un pin y pulsa Esc. Debe pasar: se quita la selección.
10. **(Alta) Esc con caja abierta.** Con un pin seleccionado, pulsa "Señalar en el video", pon un punto y pulsa Esc. Debe pasar: se cierra la caja y el pin sigue seleccionado; un segundo Esc quita la selección.
11. **(Media) Nada más quita la selección.** Con un pin seleccionado, reproduce y haz clic en el video. Debe pasar: reproduce / pausa y el pin sigue seleccionado.
12. **(Media) Grupo de marcas.** Con dos pines casi en el mismo segundo (una sola marca), pulsa la marca varias veces. Debe pasar: recorre los puntos uno a uno; para quitar la selección usa Esc o la etiqueta.
13. **(Alta) Marca de comentario.** Con un comentario enviado que tenga segundo y no pin, mira la barra. Debe pasar: hay un aro hueco gris en su segundo (se parece a las marcas de pin pero hueco).
14. **(Alta) Clic en la marca de comentario.** Púlsala. Debe pasar: el video salta a ese segundo en pausa, la etiqueta "0:12" de su tarjeta queda con anillo firme y la tarjeta se ve en la lista; no se abre caja ni sale nada sobre el video. Púlsala otra vez: se quita el anillo.
15. **(Media) Etiqueta de segundo de la tarjeta.** Pasa el ratón por "0:12": anillo tenue y su marca se resalta. Pasa el ratón por la marca: la etiqueta se marca. Clic en la etiqueta: igual que la marca (y otro clic la deselecciona).
16. **(Media) Una sola selección.** Selecciona un pin y luego un comentario (y al revés). Debe pasar: solo uno queda seleccionado.
17. **(Media) "Mostrar puntos" no toca los comentarios.** Apaga "Mostrar puntos". Debe pasar: las marcas de pin se tachan y las de comentario siguen igual.
18. **(Alta) La tarjeta enciende "Mostrar puntos".** Con el interruptor apagado, pulsa la etiqueta de un pin en su tarjeta. Debe pasar: el interruptor se enciende y el pin aparece.
19. **(Media) Teclado.** Tab hasta una marca y Enter; Espacio sigue reproduciendo. Un lector de pantalla dice "Comentario, segundo 0:12" y si está pulsado.
20. **(Vital) Teléfono igual.** En el teléfono (o ventana < 900 px) mira "Pedir cambios" con pines: la etiqueta "Punto N · 0:04" y "0:12" se ven y funcionan como antes (sin marcas, sin Esc).
21. **(Vital) Diseño igual.** En Diseño con pines: número en tarjeta, clic resalta el pin, todo como antes.
22. **(Alta) Puntos rojos.** Seleccionar, deseleccionar y pulsar marcas no cambia ningún punto rojo ni contador.
23. **(Opcional) iPad.** En iPad, toca pines, etiquetas y marcas: mismas reglas (sin Esc: solo tocando de nuevo).

## Ajustes v3.153 (tras tus pruebas)
24. **(Vital) Sin parpadeo en la primera pasada.** Agrega varios pines (juntos y lejos) y, justo después, desliza la barra despacio de inicio a fin, en 2–3 reels distintos. Debe pasar: ningún pin parpadea.
25. **(Vital) Pines vecinos.** Con el pin 5 y el 6 a ~1 s, selecciona el 5 y desliza la barra / dale play. Debe pasar: el 5 sale con fundido, igual que el 6.
26. **(Alta) Marcas más arriba.** Debe pasar: los círculos de la barra están 8 px más arriba, más cerca del video; la barra y el espacio de abajo no cambiaron.
27. **(Alta) Esc sin rastro.** Selecciona un pin, pulsa Esc. Debe pasar: no queda ni el anillo de selección ni el contorno de foco.
28. **(Vital) Clic en el video.** Haz clic en una zona del video sin pines. Debe pasar: el video NO se reproduce ni se pausa; si había un pin seleccionado, se deselecciona. Clic sobre un pin: lo selecciona como antes.
29. **(Vital) Espacio tras mover la barra.** Mueve la barra de tiempo y pulsa Espacio. Debe pasar: el video se reproduce / pausa y la barra no se "selecciona".
30. **(Vital) Espacio tras elegir desde una tarjeta.** Pulsa la etiqueta de un pin o de un segundo en una tarjeta y pulsa Espacio. Debe pasar: el video se reproduce / pausa y la selección no cambia.
31. **(Media) Teléfono igual.** En el teléfono, tocar el video sigue reproduciendo / pausando.

## Ajustes v3.154
32. **(Vital) Sin atenuar vecinos.** Selecciona un pin con otros cerca. Debe pasar: los demás se ven igual que antes de seleccionar (solo cambia el seleccionado).
33. **(Alta) Hover en el video.** Pasa el ratón sobre un pin no seleccionado. Debe pasar: el pin muestra el anillo tenue y la etiqueta de su tarjeta también; al salir, ambos vuelven a normal. Si el pin está seleccionado, conserva el anillo firme.
34. **(Alta) Hover desde la tarjeta.** Sigue igual: ratón sobre la etiqueta de la tarjeta marca el pin.
35. **(Vital) Espacio sin foco.** Haz un solo clic en la barra de tiempo y pulsa Espacio. Debe pasar: reproduce y la barra no queda con contorno de foco. Igual tras arrastrar, y tras pulsar una etiqueta de tarjeta.
36. **(Media) Con un punto nuevo.** Con "Señalar en el video" y una caja abierta, los pines enviados siguen atenuados como antes.

## Ajustes v3.155
37. **(Vital) Clic en un pin tenue.** Pon el video en un momento cercano (a ~1 s) de un pin, donde se ve muy transparente, y haz clic en él. Debe pasar: el video salta pausado al segundo exacto del pin y el pin queda seleccionado y normal.
38. **(Alta) Clic en el pin ya seleccionado.** Debe pasar: se deselecciona y el video no se mueve.
39. **(Vital) Caja abierta sin atenuar.** Con "Señalar en el video", coloca un punto y deja la caja abierta. Debe pasar: los pines enviados visibles se ven igual que antes, sin atenuarse.
