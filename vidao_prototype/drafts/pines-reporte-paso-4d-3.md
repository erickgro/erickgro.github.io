# Reporte Paso 4d-3 (v4.13)

## Qué se hizo
- Puntitos tachados mientras el reel se reproduce (mismo estilo del ojo apagado, fundido 150 ms); el puntito del pin nuevo nunca se tacha.
- Espacio según el foco: botón del reproductor pulsado con ratón/dedo → Espacio reproduce; llegado con Tab → Espacio lo pulsa.
- Atajos solo en el reproductor de escritorio: Espacio/K, M, F, P (sin Cmd/Ctrl/Alt/Shift, no al escribir).
- Tooltips propios en todos los `RR.IconButton` (nombre + tecla en `<kbd>`): ratón 400 ms (sin espera si hay uno abierto), teclado al enfocar, Esc / salir / pulsar / scroll cierran, nada en táctil.
- Switch Semana / Mes en todos los tamaños: pista oscura + pastilla que se desliza 180 ms, mitades del mismo ancho y algo más anchas (pedido tuyo: también en celular con el estilo del escritorio).

## Correcciones v4.11
- Pastilla del switch en escritorio: el escritorio crea un switch nuevo al cambiar de vista; ahora recuerda la opción anterior y se desliza.
- Espacio tras clic con ratón en cualquier botón / enlace / pestaña (p. ej. un reel de la lista) reproduce y suelta el foco; con Tab no.
- Tooltips por atributo `data-tip` (más simple): basura "Rehacer reel", Compartir, Descargar, zoom, flechas de diseño, ojo, ✕ de cajas (Esc), "Enviar cambio" (⌘↵ / Ctrl+↵), "Hoy". Ya sin `title` del sistema en esos.
- Sin tooltip en botones deshabilitados ni en las casillas "En/Fin" (opinión pendiente de tu decisión).

## Correcciones v4.12
- Espacio tras las flechas de semana: el reel nuevo creaba un reproductor nuevo y olvidaba el clic; ahora el aviso es global (probado: Espacio pausa el reel y la semana no cambia).
- Tooltip en el bote de basura de Diseño.
- Tooltips con el motivo en botones apagados (`data-tip-off`): enviar / guardar sin texto, flechas en los extremos, "Aprobar reel" con cambio sin enviar. Sin acceso por teclado (un botón apagado no recibe foco).
- Casilla de tiempo de la caja de comentarios con tooltip que dice la acción.

## Cambios v4.13
- Transición horizontal en semanas y meses (título, lista, calendario): 220 ms, sin animación con reducir movimiento.
- Quitado el tooltip de la casilla de tiempo (solo queda el motivo cuando un punto la bloquea).
- Caja del puntito de un comentario con reloj: solo la hora y un reloj de línea (regular).

## Archivos
`js/ui.js` (tooltip, `IconButton`), `js/screens/main.js` (teclado, `ViewToggle`, marcas), `css/theme.css`, `js/data.js` (v4.10), `DECISIONS.md` §8, `AGENTS.md`, `drafts/pines-pruebas-paso-4d-3.md`.

## Decisiones/desviaciones
- Espacio: uso el último `pointerdown`, no `:focus-visible` (en la prueba daba "verdadero" tras un clic).
- El tooltip lo tienen todos los botones de icono (cabecera, ⋮, ✕, Volver, Buscar, Compartir, Descargar), no solo los listados; los atajos, solo en el reproductor.
- Tecla del ojo = P. El tooltip es `aria-hidden` y el botón añade `aria-keyshortcuts`.
- La pastilla usa `--player` / `--surface-2` también en teléfono (allí la pista es negro puro).

## Verificación
Navegador (1024 px): clic en Silenciar + Espacio → reproduce; Tab + Espacio → pulsa; tooltip al enfocar ("Activar sonido" + M); Esc lo cierra; M y K funcionan; escribir "mk f p" en la caja no hace nada;
punto nuevo no tachado, enviado tachado al reproducir y normal al pausar; la marca es el mismo elemento (sin remontar); consola sin errores. Switch: mitades de 110 px, pastilla en "Mes" en 375 px. localStorage restaurado.

## No comprobado
F y P con el teclado, pantalla completa, `PC.mounts()` completo, iPad, giro, `#demo`, VoiceOver, reducir movimiento, Safari/Firefox, deslizamiento visto en movimiento.

## Preguntas
¿Quieres tooltip con el motivo en botones deshabilitados y en la casilla de tiempo? ¿La tecla P para el ojo y tooltips en todos los botones de icono te parecen bien?

Commit propuesto: `v. 4.13: puntitos tachados al reproducir, Espacio según el foco, atajos K/M/F/P, tooltips propios, pastilla deslizante en Semana/Mes`
