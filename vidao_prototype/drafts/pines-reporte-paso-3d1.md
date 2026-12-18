# Reporte Paso 3d-1 (v3.148) — "Señalar en el video" + caja junto al punto (escritorio)

Estado: **listo para cerrar**. Pruebas manuales del usuario hechas (36 + 10 nuevas de las correcciones); sin commit.

## Qué se hizo
- El clic en el video vuelve a reproducir / pausar. Botón **"Señalar en el video"** bajo la caja global (solo si `RR.reelTakesPins`): pausa, borde blanco, cruz, aviso fijo, botón activo con ✕, Esc sale. Un clic en la imagen coloca el pin y apaga el modo. Pantalla completa tiene el mismo botón. Textos/ícono en `RR.REEL_PIN_WORDS`; el clic está en `pick` (listo para "Seleccionar elemento", Paso 4).
- **Caja junto al pin** (`PointBox`, `role="dialog"`): "Punto N · 0:04" + ✕, etiquetas de librería ARRIBA del texto, texto a 15 px como la caja global, placeholder de una línea (sin salto al escribir), "Eliminar" / "Enviar cambio". Abre abajo/arriba según la mitad del video, con flecha, dentro del marco. Independiente de la caja global; la librería agrega a la caja abierta o a la global.
- Cierre: vacía → clic fuera, Esc, ✕, reproducir o mover la barra; con contenido → solo enviar o descartar. Re-pulsar el botón con contenido refocaliza y resalta la caja.
- **Aviso "¿Salir sin enviar tu cambio?"** al cambiar de día / semana / mes / sección con algo en cualquiera de las dos cajas. Cada caja se dibuja como la tarjeta guardada (número de pin, etiquetas, hora como etiqueta, texto) en recuadro oscuro; sin la palabra "comentario". `beforeunload` también cubre la caja del punto.
- **Ctrl/⌘ + Enter** envía: caja del punto, caja global (escritorio y teléfono) y cajas de Diseño.
- **Tarjetas con pin (hilo de cambios)**: solo el número y la hora son botones (resaltan el pin y saltan a su fotograma, en pausa). La tarjeta no tiene hover, cursor ni atenúa a las demás. El número es una etiqueta con ícono de pin, mismas dimensiones y relleno que las etiquetas (`RR.PinBadge`, también la usa Diseño).
- **iPad, giro de pantalla** (documentado en `DECISIONS.md` §8 "iPad: turning the screen" y apuntado desde `AGENTS.md`): no se pierde punto, texto ni etiquetas; con intención mostrada (punto, texto, etiqueta, caja/librería tocada) horizontal → vertical abre la vista de cambios de ese reel en vez del inicio; al volver a horizontal se limpia esa vista; el cursor pasa a la caja del nuevo diseño. La caja sube sobre el teclado (`visualViewport`).

## Archivos
`js/data.js` (v3.148, palabras) · `js/pins.js` (borrador `{tok,pin,text,tags}`, `PinBadge`) · `js/screens/main.js` (Player, `PointBox`, modo, cierre, Esc, limpieza al salir) · `js/screens/changes.js` (envío por caja, aviso, biblioteca, tarjetas, `intent`) · `js/app.js` (`dispatch` con aviso, efecto de giro) · `js/screens/design.js` (solo Ctrl/⌘+Enter) · `css/theme.css` · `DECISIONS.md` · `AGENTS.md` · `drafts/pines-pruebas-paso-3d1.md`.

## Decisiones / desviaciones
- No existía aviso al navegar en escritorio; se creó con un `dispatch` envuelto en `app.js`. Avisa también si solo la caja global tiene contenido (antes se guardaba en silencio). Decidido con el usuario: se queda así.
- Espacio sobre el botón "Señalar" reproduce/pausa (`data-space-plays`); Enter lo activa.
- Escribir en la caja del punto con librería abierta **no** agrega la etiqueta de tema; el guion siempre va a la global. Decidido: se queda así.
- Menú contextual igual en Diseño: pospuesto al Paso 3d-3.
- Numeración: un pin sin enviar descartado no gasta número (verificado); uno enviado y luego borrado sí (regla existente).

## Verificación
Navegador 1024×768 y `#canvas`: `PC.check()` maxPx 0, `|currentTime − t| = 0`, `PC.counts()` sin cambios, consola sin errores, `PC.restore()` + recarga limpia. Medido: letra de ambas cajas 15 px y altura de la caja del punto igual vacía/con texto; aviso con tarjeta de fondo oscuro y etiqueta de pin.

## No comprobado
Teclado real del iPad (subida de la caja, cursor tras girar; iOS puede negar `focus()` sin toque), giro real, Samsung real, pantalla completa real, hover/clic en tarjetas con pin tras el rediseño de la etiqueta.

Commit propuesto: `v. 3.148: "Señalar en el video" y caja junto al punto en Reels (escritorio), aviso con tarjetas, giro del iPad y etiqueta de pin`
