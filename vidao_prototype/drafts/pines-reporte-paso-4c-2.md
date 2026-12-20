# Reporte · Paso 4c-2 (v4.4)

## Qué se hizo
- Cursor nuevo (gota blanca lisa, SVG en `data:`, 1x/2x, punta = punto activo) en Reels y en "Señalar en el diseño".
- Pines nuevos en todas partes: inactivo blanco; activo verde con número oscuro, anillo blanco y línea oscura, escala 1,15 desde la punta; sin halo; sombra doble.
- `grab` / `grabbing` (todo el arrastre). Foco a la caja al soltar el pin nuevo (iPad: `RR.primeKeyboard` antes).
- Clic con la caja abierta mueve pin y caja con texto; deslizamiento de 180 ms (solo clic). Quitado `boxBusy` / flash.
- Entrada de la caja 160 ms (scale .4 → 1, desde la flecha); la ✕ igual a `IconButton`.

## Archivos
`css/theme.css`, `js/pins.js` (`RR.glide`, `PinLayer`, `PointBox`), `js/screens/main.js`, `js/screens/design.js`, `js/data.js` (v4.4), `DECISIONS.md` §8, `AGENTS.md`, `drafts/pines-pruebas-paso-4c-2.md`.

## Decisiones/desviaciones
- Sombra en el ancla `.rr-pin` (no en la gota girada) para que no gire con ella. La escala usa `scale` + `translate` compensatorio (2,97 px) en vez de cambiar el origen.
- `is-hover` de pin enviado: solo un anillo blanco tenue (sin verde).
- Diseño: con una caja con texto, "Señalar" ahora se enciende y el siguiente clic mueve la caja (antes parpadeaba). Caja vacía: igual que antes (se cierra).
- El deslizamiento solo en disposición de escritorio (≥ 900 px); el teléfono no cambia.
- La ✕ y el encabezado: padding superior 12 px para conservar la altura de la caja.

## Verificación
- Navegador (normal y `#canvas`): clic → `PC.check()` maxPx 0; punta del pin = ancla en gota normal e invertida (hueco 0).
- Clic con "hola": mismo pin 1, texto conservado, ~170 ms de deslizamiento medido, `PC.mounts()` 0 altas/bajas.
- Arrastre: sin deslizamiento, cursor `grabbing` todo el arrastre, `activeElement` = TEXTAREA al soltar.
- Contraste número oscuro sobre #00C149: 7,36:1. `PC.counts()` sin cambios; consola sin errores; `PC.restore()` idéntico.

## No comprobado
- Diseño en navegador (cursor, mover con texto); iPad/teléfono reales; `prefers-reduced-motion`; Safari/Firefox y retina; capturas de la animación de entrada de la caja (se comprobó que el CSS se aplica, no el cuadro a cuadro).

## Preguntas
- ¿Te gusta el anillo tenue en hover de pin enviado, o prefieres nada?

Commit propuesto: `v. 4.4: cursor de gota, pines blanco/verde con borde doble, mover pin con texto con un clic (deslizamiento 180 ms), foco tras arrastrar, entrada de la caja y ✕ nueva`
