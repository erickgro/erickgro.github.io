# Reporte Paso 3e-3 (v3.163)

## Qué se hizo
1. **Barra del reel (teléfono)**: capa de toque propia de 44 px sobre la barra. Tocar en cualquier punto mueve la bolita; arrastrar la sigue. Al arrastrar, se pide un cuadro nuevo solo cuando llegó el anterior (`seeked`); al soltar queda en el segundo exacto. El pico del globo ya tiene el borde claro.
2. **Gota invertida**: si la cabeza no cabe arriba de la punta, se dibuja volteada (cabeza abajo, número derecho). Vuelve a la normal con 8 px de margen. Vale para teléfono, iPad y escritorio; la caja del escritorio (`RR.PointBox`) esquiva la cabeza.
3. **Franja "Marcar punto" arriba** del video / diseño, con ✕ en lugar de "Cancelar". Se quitó la ✕ sobre la imagen (y el relleno de 60 px que le hacía lugar).
4. **Texto de ayuda**: "¿Qué quieres cambiar en este punto?" en Reels y Diseño.

## Archivos
`js/screens/changes.js`, `js/screens/design.js`, `js/pins.js`, `css/theme.css`, `js/data.js` (v3.163), `DECISIONS.md` (§8), `AGENTS.md`, `drafts/pines-pruebas-paso-3e3.md`.

## Decisiones/desviaciones
- **Accesibilidad de la barra**: se conserva el `<input type="range">` (sin eventos de puntero) como deslizador para lectores y teclado, y la capa de toque va encima. Más simple que `role="slider"` y mantiene el teclado.
- **`fastSeek` no se usa**: cae en fotogramas clave (saltos). El arrastre sale fluido con la espera a `seeked`.
- La barra pide `preventDefault` al tocar, así que no roba el foco (el teclado abierto sigue abierto).
- **Escritorio**: la barra de `js/screens/main.js` (~línea 582) no se tocó. Si usa el control nativo con ratón no tiene el problema de Safari; la espera a `seeked` podría mejorar su fluidez, a evaluar aparte.
- No se amplió `drafts/pines-check.js`.

## Verificación (navegador, 390×844, toque simulado)
- Diseño: pin a ~2 % del borde de arriba → `data-inv=1`, `PC.check()` OK maxPx 0; tras arrastrarlo 90 px abajo vuelve a normal, maxPx 0.
- Reels (modo `#canvas`): igual (inv, maxPx 0 en canvas/cover; normal al bajarlo).
- Texto de ayuda: 271 px de texto contra 332 px disponibles a 390 (≈302 a 360): una línea; alto de la caja igual vacía y con texto (130 px Diseño, 134 px Reels).
- Franja a 52 px arriba, ✕ de 44×44, sin ✕ sobre la imagen en ambos.
- Barra: un toque al 75 % deja `currentTime` = 19.788 (esperado 19.788); arrastre de 21 movimientos → 14 búsquedas, final 4.209 = esperado. El canvas sigue siendo lo que se ve.
- Un punto con texto sobrevive al mover la barra (oculto lejos de su segundo). Consola sin errores. `PC.backup()` / `PC.restore()` hechos.

## No comprobado
- Dispositivos reales (iPad, Android, iPhone): ver `drafts/pines-pruebas-paso-3e3.md`.
- Que la lupa del sistema desaparezca en Safari (se basa en `touch-action: none` + `user-select` / `touch-callout`).
- El descarte del punto vacío al mover la barra (v3.162) lo vi conservar el texto; el caso vacío usa el mismo código de antes.
- Pin invertido en escritorio y la caja `PointBox` (solo leído, no medido).
- Pruebas a 360 px solo por cálculo, no con la ventana a ese ancho.

## Preguntas
Ninguna.

Commit propuesto: `v. 3.163: barra del reel propia en el teléfono (toque en cualquier punto, sin lupa, cuadros al llegar), gota invertida junto al borde de arriba, franja de "Marcar punto" arriba con ✕ y texto de ayuda en una línea`
