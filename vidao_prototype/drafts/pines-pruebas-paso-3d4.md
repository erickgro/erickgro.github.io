# Pruebas Paso 3d-4 (v3.157)

Contesta en el chat solo con los números que fallen. Prioridad: Vital, Alta, Media u Opcional.
"Caja del punto" = la caja que sale junto al punto. "Caja general" = la de "Pedir cambios".

## A. Giro del iPad (texto que no se pierde ni se duplica)
1. **(Vital)** Diseño, iPad horizontal. Abre un diseño por aprobar, pon un punto, escribe "A" en la caja del punto y "B" en la general. Gira a vertical. Debe abrir "Pedir cambios" con el punto (chip) y la caja con "A". "B" no se ve.
2. **(Vital)** Sigue en vertical: cambia "A" por "A2". Gira a horizontal. La caja del punto dice "A2" y la general dice "B". Cada texto una sola vez.
3. **(Vital)** Gira cuatro o cinco veces seguidas. Los textos no cambian de lugar ni se repiten.
4. **(Alta)** Diseño, vertical: abre "Pedir cambios", pulsa "Marcar punto", toca el diseño y escribe "C". Gira a horizontal. "C" está en la caja del punto y la general está vacía.
5. **(Alta)** Diseño, vertical, con un punto y texto "C" en la caja: quita el chip (✕). La caja pasa a mostrar "C" como texto general. Si ya había texto general, queda el general y debajo "C" (nada se pierde).
6. **(Alta)** Diseño, vertical, con punto y texto general guardado: escribe algo y pulsa "Enviar cambio". Se envía solo el texto del punto. Al quitar el punto o girar, el texto general sigue ahí.
7. **(Vital)** Lo mismo que 1 a 3 pero en Reels (un reel que acepte cambios, con "Señalar en el video").
8. **(Alta)** Reels, vertical con punto: cierra "Pedir cambios". La hoja "¿Salir sin enviar tu cambio?" muestra dos tarjetas (el punto y el texto general). "Enviar y salir" los envía; "Salir sin enviar" los descarta.
9. **(Alta)** Reels y Diseño, desde horizontal sin haber tocado nada más: el primer giro a vertical abre "Pedir cambios" cuando hay punto o texto. (Antes a veces no abría.)
10. **(Media)** Cuando escribías antes del giro, el cursor sigue en la caja nueva (puede que iOS no abra el teclado).

## B. Aviso al salir por la caja general (Diseño)
11. **(Vital)** Escritorio, Diseño: escribe solo en la caja general y pulsa otro diseño (lista o flechas). Sale "¿Salir sin enviar tu cambio?" con tu texto.
12. **(Alta)** Lo mismo al cambiar de pestaña, buscar, ir a Reels, y al pulsar "Aprobar diseño" (aquí pregunta "¿Aprobar el diseño sin enviar tu cambio?").
13. **(Alta)** Con texto en la caja del punto Y en la general: la hoja muestra las dos tarjetas (la del punto con su número). "Enviar y salir" envía las dos (primero la del punto).
14. **(Media)** "Salir sin enviar" borra las dos cajas y el punto.
15. **(Media)** Teléfono, Diseño: escribe en "Pedir cambios" y cierra. Sale la misma hoja que en Reels (antes decía "¿Descartar tu comentario?").

## C. La caja del punto no se esconde con zoom (Diseño, escritorio)
16. **(Vital)** Pon un punto, escribe algo, haz zoom y arrastra el diseño hasta que el punto salga de la vista. La caja se queda pegada al borde más cercano, sin flecha. Sigues pudiendo escribir.
17. **(Alta)** Regresa el punto a la vista (arrastra o aleja): la caja vuelve junto al punto, con su flecha.
18. **(Media)** Con la caja pegada al borde, "Enviar cambio", ✕ y "Eliminar" funcionan igual.

## D. "Mostrar puntos" en Diseño
19. **(Vital)** Diseño con pines enviados: aparece un botón de ubicación junto a compartir y descargar. Al apagarlo los pines enviados desaparecen; al encenderlo vuelven.
20. **(Alta)** En un diseño sin pines no aparece el botón.
21. **(Alta)** Apagado: un punto nuevo (sin enviar) y su caja se ven siempre. Con "Señalar en el diseño" activo se ven también los pines enviados.
22. **(Alta)** Apagado: pulsa "Punto N" en una tarjeta. Se enciende el botón y se ve el pin.
23. **(Media)** Apagarlo en Reels no apaga Diseño (y al revés). Al recargar la página vuelve a estar encendido.
24. **(Vital)** Marcar, mover o apagar nunca cambia los puntos rojos ni los números.

## E. Pines de reel sin imagen
25. **(Alta)** Reel en escritorio: pon un punto, envíalo. Se ve igual que antes. Recarga la página: el pin sigue ahí.
26. **(Alta)** Reel en teléfono: "Marcar punto", toca, envía. Igual que antes.
27. **(Media)** Mover un pin enviado y un pin sin enviar funciona.
28. **(Opcional)** En la consola, `RR.exportPins()` no trae la palabra "snapshot".

## F. El teléfono sigue igual
29. **(Alta)** Teléfono, Reels y Diseño: se ve y se marca igual que antes ("Marcar punto", chip, composer).
30. **(Media)** Teléfono, Diseño: sin punto, la caja es la general; con punto, la caja es la del punto.
