# Pruebas del Paso 3d-3 (v3.156): pines en Diseño, en escritorio

Abre http://127.0.0.1:5500/vidao_prototype/ → **Diseño** → **Por aprobar** (en ordenador o iPad horizontal).
Si quieres empezar limpio, usa "Reiniciar prototipo". Contesta en el chat con los **números que fallen**.
Prioridad: **V** = Vital, **A** = Alta, **M** = Media, **O** = Opcional.

## Señalar en el diseño
1. **V** — Debajo de la caja de texto hay un botón "Señalar en el diseño". Púlsalo: el diseño tiene borde blanco, el cursor es una cruz, arriba sale el aviso "Haz clic sobre lo que quieres cambiar · Esc para salir" y el botón muestra una ✕.
2. **V** — Con el modo activo, haz clic sobre el diseño: aparece el punto verde y una caja "Punto 1" junto a él con el cursor listo para escribir. El borde blanco y el aviso desaparecen.
3. **A** — Con el modo activo, haz clic en la franja vacía (fuera de la imagen): no pasa nada y el modo sigue activo.
4. **A** — Con el modo activo, pulsa Esc (o el botón con ✕): sale del modo sin poner punto.
5. **V** — Sin el modo, haz clic suelto en el diseño: **no** pone punto y **no** hace zoom. Solo quita la selección si había una.
6. **M** — Con un diseño "Rehacer" (descartado) o aprobado sin cambios no sale el botón, y un clic en el diseño hace zoom como antes.
7. **M** — Ya no aparece el aviso viejo "Haz clic en el diseño para marcar un punto" sobre la imagen.

## Caja junto al punto
8. **V** — Escribe en la caja y pulsa "Enviar cambio" (o Ctrl/⌘ + Enter): aparece en "Tus cambios" con su etiqueta "Punto 1" y el punto queda en el diseño.
9. **V** — La caja general (arriba, a la derecha) es independiente: lo que escribes en una no aparece en la otra, y ya no sale el chip "Punto 1" ahí.
10. **A** — La caja se abre debajo del punto si este está en la mitad de arriba, y encima si está abajo. Siempre queda dentro del marco.
11. **A** — Caja **vacía**: se cierra con clic fuera, con Esc, con ✕, con "Eliminar" o al pulsar +/− del zoom. Y el punto desaparece con ella.
12. **V** — Caja **con texto**: no se cierra con clic fuera ni con el zoom. Solo al enviar o al descartar (✕, Esc, "Eliminar").
13. **A** — Al cerrar la caja, el cursor vuelve al botón "Señalar en el diseño".
14. **A** — Con texto en la caja, pulsa otro diseño de la lista de la izquierda (o las flechas): sale "¿Salir sin enviar tu cambio?" y muestra "Punto N" con tu texto. "Enviar y salir" lo envía; "Salir sin enviar" lo descarta.
15. **M** — Lo mismo al cambiar de pestaña (Imprimibles) o de sección (Reels), y al pulsar "Aprobar diseño" ("¿Aprobar el diseño sin enviar tu cambio?").
16. **V** — Poner el punto, escribir o moverlo **no** cambia los puntos rojos ni los números de "Por aprobar". (Solo enviar el cambio lo hace, como siempre.)

## Zoom
17. **V** — Con zoom (botón +/−) y el modo activo, un clic sin arrastrar pone el punto en el lugar exacto. Arrastrar mueve la imagen.
18. **A** — Con la caja abierta (con texto), haz zoom o arrastra la imagen: la caja sigue al punto. Si el punto se sale de lo visible, la caja se esconde y vuelve cuando el punto vuelve.
19. **A** — El borde blanco se ve del mismo grosor con y sin zoom.

## Seleccionar, hover y mover
20. **V** — Clic en un pin enviado: se resalta (anillo firme) y su tarjeta se desplaza a la vista. Las demás tarjetas y pines **no** se apagan.
21. **A** — Vuelve a pulsar el pin, o la etiqueta "Punto N" de su tarjeta, o haz clic suelto en el diseño, o Esc: se quita la selección (con la caja abierta, el primer Esc cierra la caja y el segundo quita la selección).
22. **A** — Pasa el ratón sobre un pin: se enciende (anillo tenue) la etiqueta de su tarjeta. Y al revés: ratón sobre la etiqueta, se enciende el pin.
23. **V** — Arrastra un pin enviado a otro lugar: se queda ahí al soltar, la imagen **no** se mueve (ni con zoom), y al recargar la página sigue en ese lugar.
24. **A** — Con un pin enviado enfocado (Tab), las flechas lo mueven 1 % (con Shift, 5 %).
25. **A** — No puedes arrastrar un pin con el modo "Señalar" activo, ni en un diseño que ya no acepta cambios.
26. **M** — Un pin movido con zoom cae en el mismo punto del diseño que sin zoom (míralo en los dos).

## iPad
27. **V** — Toca "Señalar en el diseño", luego toca el diseño: el punto se pone, el teclado se abre solo en la caja.
28. **V** — Con punto y texto en la caja, gira a vertical: el punto y el texto no se pierden; aparece el "Pedir cambios" de teléfono con el chip "Punto N".
29. **A** — Vuelve a horizontal: estás en el mismo diseño, con la caja, el punto y el texto como los dejaste. Si estabas escribiendo, el cursor sigue ahí.
30. **M** — Con texto en la caja general (sin punto), girar a vertical abre "Pedir cambios" con ese texto.

## Teléfono y Reels siguen igual
31. **V** — Teléfono (ventana < 900 px): "Marcar punto" funciona como siempre (chip, teclado, enviar); las tarjetas se atenúan al seleccionar como antes.
32. **V** — Reels en escritorio: "Señalar en el video", la caja junto al punto, enviar, mover, marcas de la barra: todo igual que antes.
33. **A** — Reels: pasa el ratón sobre una marca de la barra. Se enciende la etiqueta de su tarjeta y, si el pin está a la vista, también el pin. Con varias marcas juntas, se enciende solo la que elegiría el siguiente clic.
34. **M** — En ese grupo, haz clic en la marca: el que se enciende después es el siguiente del recorrido.
35. **O** — Una marca de comentario (anillo) también enciende solo su etiqueta.
