# Pruebas del Paso 4b (v4.2) · demo de detección y copia v3

Servidor: http://127.0.0.1:5500/vidao_prototype/ · El demo se enciende con `#demo` al final de la dirección (después de añadirlo, recarga la página con ⌘R / Ctrl+R).

| # | Prioridad | Qué hacer | Qué debe pasar |
|---|-----------|-----------|----------------|
| 1 | Vital | Abre la app **sin** `#demo`. Entra a Reels, pulsa "Señalar en el video", pasa el ratón y haz clic. Haz lo mismo en Diseño › Por aprobar. | Todo igual que antes: sin recuadros ni nombres; el pin dice solo "Punto 1". |
| 2 | Vital | Abre la app con `#demo`, escritorio ancho. En un reel pulsa "Señalar en el video" y pasa el ratón sobre un personaje. | Aparece un recuadro con el nombre ("Bruja", etc.) que sigue al objeto bajo el ratón. |
| 3 | Vital | Con el demo, haz clic dentro de un elemento del reel. | Sale el pin de siempre, con su caja; el título dice "Punto 1 · 0:04 · Nombre"; el recuadro del elemento queda visible. |
| 4 | Vital | Escribe algo y pulsa "Enviar cambio". | Se envía igual que siempre. El punto rojo y el contador cambian solo por enviar, no por señalar. |
| 5 | Alta | En Diseño › Por aprobar, con el demo, pulsa "Señalar en el diseño" y pasa el ratón. | Recuadro y nombre del elemento más pequeño bajo el ratón. |
| 6 | Alta | Haz clic dentro de un elemento del diseño. | Pin normal, caja con "Punto 1 · Nombre" y recuadro visible. |
| 7 | Alta | Acerca el diseño (botón +) y repite el 5 y el 6. | El recuadro sigue pegado al elemento y no se sale de la imagen. |
| 8 | Alta | Haz clic fuera de cualquier elemento (zona sin recuadro). | Pin normal, título solo "Punto N", sin recuadro. |
| 9 | Alta | Con el demo, envía un pin con elemento. Después pasa el ratón sobre ese pin o selecciónalo. | Se ve el recuadro de su elemento (en reel, cuando el video está en su segundo). |
| 10 | Alta | Mueve el pin (arrástralo), quítalo con ✕ y prueba "Mostrar puntos". | Funciona igual que con un pin normal. |
| 11 | Media | Si dos recuadros se superponen (p. ej. un pez dentro del patrón de peces), pasa el ratón por la parte común. | Gana el más pequeño; el fondo grande solo si no hay otro. |
| 12 | Media | Retoque de estilo: en `css/theme.css` cambia el color de `--selected` (o el de `.rr-pin-drop`) y recarga con `#demo`. | El pin y el recuadro del demo cambian de color juntos. |
| 13 | Media | Con el demo encendido, cambia de pantalla (Reels ↔ Diseño). | El demo sigue encendido sin recargar. |
| 14 | Media | Abre `#demo` en el teléfono o con la ventana estrecha (< 900 px). | No hay recuadros ni cambios; la app se ve igual que siempre. |
| 15 | Opcional | Abre `#demo,canvas` (modo Samsung simulado). | Los recuadros coinciden con el reel igual que en el modo normal. |
| 16 | Vital | Mira la carpeta del repositorio (`ls ..`). | Ya no existe `vidao_prototype_v3`. |
| 17 | Media | Cuando tengas videos nuevos: pon su JSON en `assets/detections/` con el mismo nombre del video (`7.json` para `7.mp4`) y abre con `#demo`. | El demo usa los recuadros nuevos sin tocar código. |
