# Pruebas del Paso 4a (v4.0) — contesta en el chat con los números que fallen

Servidor: `http://127.0.0.1:5500/`. Los recuadros se ven añadiendo `#recuadros` a la dirección de la versión nueva (recarga la página después de cambiarla).

| # | Prioridad | Qué hacer | Qué debe pasar |
|---|-----------|-----------|----------------|
| 1 | Vital | Abre `http://127.0.0.1:5500/vidao_prototype/` | Todo se ve igual que antes; el número de versión del menú lateral dice **v4.0**. |
| 2 | Vital | Abre `http://127.0.0.1:5500/vidao_prototype_v3/` | Funciona igual; la versión dice **v3.164**. |
| 3 | Vital | En la v4.0 aprueba un reel o marca un punto. Luego abre la v3 | El progreso de una **no** aparece en la otra (cada una guarda aparte). |
| 4 | Alta | En la v4.0 pon `#recuadros` al final de la dirección y recarga. Ve a Reels | Se dibujan cajas de colores con su nombre sobre el personaje. |
| 5 | Alta | Con las cajas, reproduce el reel y pausa en varios segundos | Las cajas cambian cada segundo y siguen a lo que se ve (a ojo, no exacto). |
| 6 | Alta | Haz lo mismo en los 6 reels (menú de días) | Cada caja encierra de verdad al personaje, texto u objeto que nombra. Anota qué reel y segundo se ven mal. |
| 7 | Alta | Ve a Diseño, abre cada uno de los 3 diseños con `#recuadros` | Las cajas encierran la forma que nombran (patrón, pez, logo…). |
| 8 | Media | En un diseño pulsa la lupa (acercar) y arrastra la imagen | Las cajas se quedan pegadas a la imagen al acercar y mover. |
| 9 | Media | Cambia la dirección a `#canvas,recuadros` y recarga; mira un reel | Igual que en la 4: las cajas casan con el video (es el modo de Samsung). |
| 10 | Media | Abre la v4.0 en iPad/teléfono (o reduce la ventana) con `#recuadros` | Las cajas casan también con el video más pequeño. |
| 11 | Media | Sin `#recuadros`, usa la app normal: marcar un punto, pedir cambios, contadores | Nada nuevo en pantalla; contadores y puntos rojos igual que en la v3. |
| 12 | Opcional | Abre la consola (F12) en la v4.0 normal | Sin errores en rojo. |
