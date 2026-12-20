Eres el implementador del **Paso 4d-2** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.**

## Contexto
- Reels en escritorio (layout ≥ 900 px: computadora e iPad en horizontal). Ya hecho: clic sobre el video = pin con su caja (4c, v4.3); estilo y movimiento de pines (4c-2, v4.4);
  pin enviado con etiqueta al pasar el ratón, globo editar / eliminar y pulso desde la tarjeta (4d-1, v4.5: `RR.PointBox` modos `'tip'` / `'sent'`, `RR.panelApi[key].edit/.remove`, `.is-pulse`).
- **Este paso (4d-2)**: la línea de tiempo (puntitos con etiquetas y en su propia fila), el estado "Cambios solicitados · N", el resalte de la tarjeta entera y un error del primer cuadro.
- Diseño y teléfono no cambian, salvo lo que salga de un componente compartido (dilo en el plan).

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`: **Reglas de economía** (sobre todo la de pruebas manuales), "Decisiones tras el Paso 4b" (cambios 6, 7 y 8) y "Decisiones tras el Paso 4d-1".
   - `js/screens/*.js`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`: §1 (puntos rojos y "Por aprobar") y §8 "Reels on desktop" y "A sent pin".
3. El código de hoy: en `js/screens/main.js`, `ScrubMarks` (grupos de marcas, `kind` / `sel`, `onHover`), `Player` (`tip` / `hoverPin`, `sentBoxFor`), el bloque de "Aprobar reel" + papelera bajo el video
   (`grep -n "Aprobar reel"`) y `RR.MainScreen`; en `js/pins.js`, `RR.PointBox` modo `'tip'` y `RR.usePinFocus`; en `js/screens/changes.js`, la tarjeta (`card`, `PinBadge`, `hoverN`) y `RR.reelTakesPins`.

## Cambios a hacer (reels, layout de escritorio)

### 1. Primer cuadro real al llegar a un reel (error que vio el usuario)
- Al entrar a un reel que no se ha reproducido (en pausa), lo que se ve **no es su primer cuadro real**: al hacer clic para poner un pin, la imagen salta a otro cuadro.
  Pista: el `<video>` del escritorio (`grep -n "poster=" js/screens/main.js`) muestra el `poster`, que es otra imagen; el teléfono ya lo resolvió en `js/screens/changes.js`
  (`onLoadedMetadata` → `currentTime = startAt || 0.001`, "primer cuadro" del v3.162). Confirma la causa antes de cambiar nada.
- Debe pasar: lo que se ve en pausa es exactamente el cuadro donde caerá el pin; el clic no cambia la imagen. También en `#canvas` (Samsung: la copia del canvas pinta ese mismo cuadro; no toques el workaround, solo úsalo).
- Cuida que el reel siga empezando en 0 al reproducir y que el salto desde una tarjeta (`t`) siga exacto.

### 2. Puntitos en una fila propia encima de la barra (cambio 8)
- **Decisión del usuario:** los puntitos salen de la barra de tiempo y van en **una franja propia justo encima de la barra**, de **≥ 24 px de alto** (área de clic accesible). La barra queda libre para arrastrar.
- Se mantiene: cada puntito en su segundo, agrupados cuando se tocan, colores y estados (`kind` / `sel`, nuevo / enviado), `data-space-plays`, clic = salto. En pantalla completa igual.
- El teléfono (`RR.ScrubTicks`, solo indicadores) **no cambia**.

### 3. Etiqueta al pasar el ratón sobre un puntito (cambio 6)
- **Individual** (un solo cambio en ese lugar): la **misma etiqueta** del pin enviado (`RR.PointBox` modo `'tip'`: "Punto N · 0:04" y el texto en 2 líneas con "…"), anclada al puntito y dentro del reproductor.
  Un comentario con segundo pero sin pin (`'c:' + id`) muestra lo mismo sin número de punto.
- **Agrupado**: "0:04 · 4 cambios" + hasta 3 líneas ("7 · Quita las estrellas…", una por cambio, con "…") + "y N más" si hay más.
- Mismo estilo y entrada que la etiqueta del pin (crece ~90 ms; sin animación con `prefers-reduced-motion`). Una sola etiqueta a la vez (la del pin y la del puntito no conviven).
  Resalta la tarjeta (o las tarjetas del grupo) como hoy. Clic = salto (como hoy); no abre globo.
- Solo ratón; en iPad / táctil no hay etiqueta.

### 4. Tarjeta entera resaltada (pregunta del 4d-1)
- **Decisión del usuario:** al pasar el ratón sobre un pin o un puntito, se resalta **la tarjeta entera** del panel (fondo o borde suave con los colores del tema, sin mover nada), además del número.
  Propón el estilo en el plan. Sin remontar la tarjeta ni los pines (`PC.mounts()`).

### 5. "Cambios solicitados · N" en lugar de "Aprobar reel" (cambio 7)
- Cuando el reel tiene cambios enviados (semana aún sin enviar), bajo el video aparece el estado **"Cambios solicitados · N"** (N = cambios de ese reel) en lugar del botón "Aprobar reel".
- **Decisión del usuario: solo informativo** (no es botón ni menú). Para volver atrás se borran los cambios desde las tarjetas o el globo, como hoy; al borrar el último, vuelve "Aprobar reel".
- La papelera / "Rehacer" se queda como está. Con la semana enviada, lo que hay hoy no cambia.
- Puntos rojos y contadores: **no cambian** por este estado (DECISIONS §1; usa `RR.needsDecision` / `RR.isPending`). Si ves que choca con §1, dilo en el plan antes de programar.

## Reglas que no cambian
- Señalar nunca es decidir (DECISIONS §1). Pin = coordenadas 0–1 del archivo original y su **punta**, con `t` y `frame`.
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard` (solo úsalos).
- `RR.PinLayer`: la lista `leaving` se arma al renderizar y el mismo `<button>` sirve al pin que se desvanece; nada de esto debe remontar pines ni marcas: comprueba con `PC.mounts()`.
- `RR.PointBox` sigue a la imagen ignorando todo `.rr-ctx` y los pines: una etiqueta anclada a un puntito no debe despertar ese bucle.
- La regla "clic fuera cierra la caja vacía" exenta `[data-pin-state="new"]`: revisa que la fila nueva de puntitos cuente como "dentro" igual que hoy.
- El giro del iPad (DECISIONS §8) y el demo `#demo` siguen funcionando.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Comentarios según `AGENTS.md`.
- Actualiza `DECISIONS.md` §8 (y §1 si cambia algo del estado) y `AGENTS.md` donde haga falta. Sube `RR.VERSION` en `js/data.js` a **v4.6** (y 0,1 más por cada corrección posterior, también las que pida el usuario en este mismo chat).

## Verificación
- Mínima y automática: `PC.backup()` / `PC.restore()`; primer cuadro: `currentTime` > 0 y el cuadro no cambia al poner el pin (también con `#canvas`); alto de la fila de puntitos ≥ 24 px y que no tapa la barra;
  hover simulado en un puntito individual y en uno agrupado → una sola etiqueta, dentro del reproductor, texto correcto; tarjeta entera resaltada; `PC.mounts()` sin altas/bajas; `PC.counts()` igual antes y después de enviar
  un cambio salvo lo que ya cambiaba; consola sin errores. Máximo 2 capturas pequeñas.
- Deja las pruebas en `drafts/pines-pruebas-paso-4d-2.md`, en lenguaje muy sencillo y **en tabla** numerada: **#, Prioridad, Qué hacer, Qué debe pasar** (Vital, Alta, Media u Opcional; sin columna ✅/❌).
  Incluye: primer cuadro (escritorio y `#canvas`), arrastrar la barra sin tocar puntitos, clic en un puntito, etiqueta individual / agrupada / "y N más", comentario sin pin, tarjeta entera, "Cambios solicitados · N" y su vuelta a "Aprobar reel",
  semana enviada, pantalla completa, iPad (sin etiqueta) y `prefers-reduced-motion`.
- Si en este chat el usuario pide cambios después del reporte, **actualiza el reporte** (y la versión) para que el orquestador vea todo.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4d-2-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4d-2.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.6: …` (usa la versión final si hubo correcciones).

No hagas commits.
