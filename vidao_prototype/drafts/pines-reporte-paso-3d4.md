# Reporte Paso 3d-4 (v3.157)

## Qué se hizo
- **Giro del iPad (4), Diseño y Reels**: en vertical hay una sola caja; con punto edita el texto del punto, y el texto general se guarda aparte (vuelve a su caja al girar). Sin punto es la general. Enviar en vertical manda solo el texto del punto.
- **Causa del texto perdido / duplicado**: el texto general pasaba de una pantalla a otra al desmontarse la vieja, pero la nueva se dibuja *antes* de que la vieja se desmonte, así que nacía vacía y el texto aparecía en el giro siguiente. Además la caja de vertical nunca mostraba el texto del punto, y la gente lo volvía a escribir: quedaba dos veces.
- **Aviso por la caja general (3)**: Diseño pregunta también por la caja general (otro diseño, pestaña, búsqueda, sección, aprobar). Si hay texto en las dos, la hoja muestra las dos tarjetas. Mismo texto de hoja para teléfono y escritorio.
- **Caja pegada al borde (2)**: con zoom, si el punto sale de la vista la caja se queda en el borde más cercano, sin flecha; al volver el punto, regresa a su sitio.
- **"Mostrar puntos" en Diseño (1)**: botón junto a compartir/descargar, solo con pines. Apagado oculta los pines enviados; el punto sin enviar y su caja siempre se ven; en modo "Señalar" los enviados se ven. Preferencia aparte de Reels.
- **Sin `snapshot` (5)**: el pin de reel guarda solo `x, y, t, frame, n, media`. Se quitaron `videoSnapshot`, `seekAndSnap`, `snapReelDraft`, el `tok` y el reintento por cuota de `save()`. Los pines viejos con imagen se limpian al leer. Recomendación para producción escrita en `DECISIONS.md` §8 y apuntada desde `AGENTS.md`.

## Archivos
`js/pins.js` · `js/screens/design.js` · `js/screens/changes.js` · `js/screens/main.js` · `js/store.js` · `js/data.js` (v3.157, pines de ejemplo sin `snapshot`) · `css/theme.css` · `DECISIONS.md` §8 · `AGENTS.md` · `drafts/pines-check.js` (solo una nota) · `drafts/pines-pruebas-paso-3d4.md`.

## Decisiones/desviaciones
- **Bug extra arreglado (Diseño)**: el "primer giro que no abre Pedir cambios" venía de leer `RR.designReviewId` mientras se dibujaba, antes de que `DesignReview` lo escribiera. Ahora se lee al desmontar.
- **Bug extra arreglado (Reels)**: al girar de vertical a horizontal el punto sin enviar se borraba (la limpieza de `RR.MainScreen` veía la ventana ancha). Ahora solo borra una pantalla que se construyó como escritorio.
- **Quitar el chip en vertical** con texto en el punto: pasa a la caja general; si ya había texto general, se agrega debajo en otra línea (nada se pierde ni se repite).
- **Teléfono, caja general hoy**: Reels ya preguntaba con la hoja "¿Salir sin enviar tu cambio?"; Diseño preguntaba "¿Descartar tu comentario?". Diseño ahora usa la hoja de Reels. "Salir sin enviar" en el teléfono ahora también descarta el punto y su texto (antes el punto sobrevivía).
- En el teléfono de Reels con punto, las etiquetas de la biblioteca (`staged`) siguen siendo las de la caja de vertical y salen con el envío del punto, como antes.
- "Enviar y salir" en Reels vertical con texto general oculto: el general se envía primero y luego el del punto (en Diseño es al revés: punto primero).
- El borrador general de Reels (`RR.panelDrafts`) ahora se escribe tras cada render (no al desmontar); el de Diseño (`RR.designDrafts`) vive en `js/pins.js` y se escribe al teclear.

## Verificación
Navegador 1024×768 ↔ 768×1024, varios giros: Diseño (punto+general, solo general, solo punto, "Enviar y salir", "Salir sin enviar", aprobar con texto, chip ✕, enviar en vertical) y Reels (punto+general, tres giros, hoja de salir con dos tarjetas, cambio de sección). Cada texto quedó una sola vez en su caja. `PC.check()` en Diseño (con y sin zoom) y Reels: maxPx 0. Contadores iguales al marcar / mover. Pin nuevo de reel (escritorio y teléfono) sin `snapshot`; recarga conserva los pines; `PC.backup()` / `PC.restore()` idénticos. Zoom 2,5×: la caja queda pegada al borde y regresa al alejar. Consola: solo un error de mis eventos simulados de arrastre.

## No comprobado
iPad real (toque, teclado, cursor tras el giro), Samsung, arrastre real con ratón con zoom (simulé el desplazamiento; la caja se recolocó al forzar el redibujo), Esc dentro de la hoja con teclado real, "Mostrar puntos" con la selección activa y el pin oculto, pruebas de la lista 1–30.

## Preguntas
- ¿Te sirve que al quitar el chip con los dos textos se junten (general + punto), o prefieres que salga un aviso?

Commit propuesto: `v. 3.157: giro del iPad sin perder ni duplicar texto (una caja en vertical), aviso al salir por la caja general de Diseño, caja pegada al borde con zoom, "Mostrar puntos" en Diseño y pines de reel sin imagen`
