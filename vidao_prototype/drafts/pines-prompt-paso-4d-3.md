Eres el implementador del **Paso 4d-3** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.**

## Contexto
- Reels en escritorio ya tienen: clic sobre el video = pin con su caja (4c), estilo y movimiento de pines (4c-2), pin enviado con etiqueta / globo / pulso (4d-1),
  puntitos en una fila propia de 28 px encima de la barra con etiquetas, tarjeta entera resaltada, "Con cambios · N" y primer cuadro real (4d-2, v4.9, commit `ded2efa`).
- **Este paso (4d-3) pule el reproductor y el teclado**: señal de "pines ocultos" en los puntitos, regla de la barra espaciadora, tooltips propios con atajos y una transición en el switch Semana / Mes.
- **No hagas** nada de lo que va después: tamaños y niveles de botones, insignias de las cajas, "Eliminar" discreto (4d-4) ni la vista previa al pasar sobre una etiqueta (4d-5).

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`: **Reglas de economía** (sobre todo la de pruebas manuales) y "Decisiones tras el Paso 4d-2".
   - `js/screens/*.js`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`: §8 "Reels on desktop" y lo que haya sobre teclado / Espacio (`grep -n "Space\|Espacio" DECISIONS.md`).
3. El código de hoy: en `js/screens/main.js`, `ViewToggle` (switch Semana / Mes), `ScrubMarks` (`.rr-mark`, `is-off`), `PlayerControls` (botones de icono: reproducir, volumen, ojo, pantalla completa),
   el manejador de Espacio (`grep -n "data-space-plays" js/screens/main.js`, ~l. 678–690) y `togglePins` / `showPins`; en `js/ui.js`, `RR.IconButton` y `RR.Button`; en `css/theme.css`, `.rr-toggle`, `.rr-mark.is-off`.

## Cambios a hacer

### 1. Puntitos "tachados" mientras se reproduce (escritorio)
- **Idea del usuario, recomendada por el orquestador:** mientras el reel se reproduce, los pines no se dibujan sobre el video; para decirlo, los puntitos de la fila toman el **mismo estilo tachado que ya tienen con el ojo apagado** (`.rr-mark.is-off`).
  Al pausar (o al hacer clic en un puntito, que pausa y salta), vuelven a su estilo normal si el ojo está encendido. Así "tachado" significa siempre lo mismo: *los pines no se ven ahora*.
- Cuidados: cambio suave (~150 ms de opacidad, sin animación con `prefers-reduced-motion`) para que reproducir / pausar no parpadee; los puntitos siguen siendo clicables y con su etiqueta al pasar el ratón.
  El pin nuevo (sin enviar) se dibuja siempre: su puntito no se tacha. No remontes marcas ni pines (`PC.mounts()`).
- El teléfono (`RR.ScrubTicks`) no cambia.

### 2. Barra espaciadora según cómo llegó el foco (decisión del usuario)
- Problema: tras hacer clic con el ratón en un botón del reproductor (p. ej. volumen), ese botón queda con el foco y la siguiente Espacio lo vuelve a pulsar en lugar de reproducir.
- Regla: si un botón del reproductor recibió el foco **con el ratón o el dedo**, Espacio reproduce / pausa (como YouTube). Si llegó con **Tab** (teclado), Espacio pulsa el botón, como espera quien navega con teclado; Enter siempre pulsa el botón.
  Pista: `:focus-visible` o recordar si el último `pointerdown` fue sobre ese botón. Mantén `data-space-plays` donde ya está (pines, marcas, barra, etiquetas de tarjetas).
- Escribir en una caja sigue igual (Espacio escribe). Revisa que el foco con ratón no muestre anillo y con teclado sí.

### 3. Tooltips propios con atajos (escritorio, botones sin texto)
- El orquestador recomienda **tooltip propio** (los del sistema son pequeños y tardan ~1 s), como Figma o Photoshop, cumpliendo las pautas de accesibilidad: sale al pasar el ratón (~400 ms; si ya hay uno abierto, el siguiente sale sin espera)
  y **también al enfocar con teclado**; se cierra con Esc, al salir o al pulsar; no tapa el puntero ni el botón; no es interactivo; lo anuncia el lector de pantalla (`aria-describedby` o el `aria-label` que ya tiene el botón; no dupliques la lectura).
  No uses `title` en esos botones (saldría el del sistema encima). Un solo componente compartido en `js/ui.js` (p. ej. `RR.Tooltip` o una opción de `RR.IconButton`), estilos en `css/theme.css` con los colores del tema; sin tooltip en táctil.
- Contenido: nombre de la acción y, si tiene atajo, la tecla en una pastilla (`<kbd>`): "Reproducir  Espacio", "Silenciar  M", "Pantalla completa  F", "Ocultar puntos  …".
- **Atajos**: solo teclas sueltas **sin Cmd / Ctrl / Alt** (así no chocan con el navegador ni el sistema), activas solo cuando el foco no está en un campo de texto y la página de reels está a la vista, como los reproductores de video comunes.
  Propón en el plan la lista completa y comprueba que no choque con lo que ya existe (flechas mueven el pin seleccionado, Esc cierra, Espacio reproduce, Ctrl/Cmd+Enter envía). Recomendado: Espacio y K reproducir, M silenciar, F pantalla completa, una tecla para el ojo.
  Revisa en el plan qué otros botones solo de icono hay (cabecera, panel, Diseño) y propón cuáles llevan tooltip en este paso; los atajos, solo en el reproductor de reels.
- Documenta los atajos en `DECISIONS.md` §8.

### 4. Transición en el switch Semana / Mes (todos los tamaños)
- Hoy el fondo del botón activo (`.rr-toggle-on`) cambia de golpe. Que una **pastilla** se deslice de una opción a la otra (~180 ms, ease-out), en teléfono, iPad y escritorio. Sin animación con `prefers-reduced-motion`.
  Solo CSS si se puede (p. ej. un pseudo-elemento en `.rr-toggle` con `translateX` según la opción activa). Mismo aspecto final que hoy.

## Reglas que no cambian
- Señalar nunca es decidir (DECISIONS §1). Pin = coordenadas 0–1 del archivo original y su **punta**, con `t` y `frame`.
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard` (solo úsalos).
- `RR.PinLayer`: la lista `leaving` se arma al renderizar; nada de esto debe remontar pines ni marcas (`PC.mounts()`). `RR.PointBox` ignora todo `.rr-ctx`: un tooltip nuevo no debe despertar ese bucle (dale una clase que también ignore, o déjalo fuera del escenario).
- La regla "clic fuera cierra la caja vacía" exenta `[data-pin-state="new"]`: el tooltip no debe contar como clic fuera.
- El giro del iPad (DECISIONS §8) y el demo `#demo` siguen funcionando.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Comentarios según `AGENTS.md`.
- Actualiza `DECISIONS.md` §8 y `AGENTS.md` donde haga falta. Sube `RR.VERSION` en `js/data.js` a **v4.10** (no v5.0: la v5 queda para otra etapa) y luego v4.11, v4.12… por cada corrección posterior, también las que pida el usuario en este chat.

## Verificación
- Mínima y automática: `PC.backup()` / `PC.restore()`; puntitos con `is-off` al reproducir y sin él al pausar (con el ojo encendido); Espacio tras un clic simulado en "Silenciar" reproduce, y tras Tab + Espacio silencia;
  tooltip visible al enfocar con teclado y con su texto; cada atajo hace lo suyo y **no** actúa con el foco en una caja de texto; `PC.mounts()` sin altas/bajas; consola sin errores. Máximo 2 capturas pequeñas.
- Deja las pruebas en `drafts/pines-pruebas-paso-4d-3.md`, en lenguaje muy sencillo y **en tabla** numerada: **#, Prioridad, Qué hacer, Qué debe pasar** (Vital, Alta, Media u Opcional; sin columna ✅/❌).
  Incluye: tachado al reproducir y vuelta al pausar, ojo apagado, Espacio tras clic en volumen / tras Tab, cada atajo, atajos con el cursor en una caja (no hacen nada), tooltip con ratón y con teclado, Esc cierra el tooltip,
  switch Semana / Mes en teléfono, iPad y escritorio, `prefers-reduced-motion` y lector de pantalla (VoiceOver: el botón se lee una vez, con su atajo si lo anuncias).
- Si en este chat el usuario pide cambios después del reporte, **actualiza el reporte** (y la versión) para que el orquestador vea todo.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4d-3-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4d-3.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.10: …` (usa la versión final si hubo correcciones).

No hagas commits.
