Eres el implementador del **Paso 4d-1** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.**

## Contexto
- Reels en escritorio (layout ≥ 900 px: computadora e iPad en horizontal). Ya hecho: clic sobre el video = pin con su caja (4c, v4.3); estilo nuevo de pines, cursor de gota,
  deslizamiento de 180 ms al mover, entrada de la caja tipo Figma y foco tras arrastrar (4c-2, v4.4; `RR.glide`, `RR.PointBox`, `.rr-ctx` en `css/theme.css`).
- El "4d" se partió en dos. **Este paso (4d-1) es lo del pin enviado:** etiqueta al pasar el ratón, globo para editar / eliminar y pulso desde la tarjeta.
  El **4d-2** hará después la línea de tiempo (etiquetas de los puntitos, separarlos de la barra) y "Cambios solicitados · N". **No hagas nada del 4d-2.**
- Diseño y teléfono no cambian en este paso, salvo lo que salga del componente compartido (dilo en el plan).

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`: **Reglas de economía** (sobre todo la de pruebas manuales), "Decisiones tras el Paso 4b" (cambio 5) y "Decisiones tras el Paso 4c" y "tras el Paso 4c-2".
   - `js/screens/*.js`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md` §8: "Reels on desktop" completo.
3. El código de hoy: en `js/pins.js`, `RR.PinLayer` (`api`: `onHover`, `onOpen`, `movable`; estados `is-hover` / `is-on`; arrastre y flechas), `RR.PointBox`, `RR.usePinFocus` (selección = una clave), `RR.glide`;
   en `js/screens/main.js`, `Player` y `RR.MainScreen` (`pinFocus`, `hoverN`, `onDeselect`, cómo la tarjeta salta a `t`); en `js/screens/changes.js`, cómo se edita y se borra hoy un comentario enviado del panel
   (`DELETE_COMMENT`, edición de la tarjeta y sus reglas de "mientras se pueda editar") y `RR.reelTakesPins`.

## Cambios a hacer (reels, layout de escritorio)

### 1. Etiqueta al pasar el ratón sobre un pin (solo ratón)
- Sobre un pin enviado: **el pin crece hasta convertirse en una etiqueta breve** y se encoge al salir, como Figma (el orquestador midió el video de referencia: ~80–100 ms, ease-out;
  la tarjeta queda anclada en el lugar del pin y crece desde él). Mismo estilo que la caja del punto (`.rr-ctx`). Con `prefers-reduced-motion`, sin animación.
- Contenido: número, tiempo ("Punto 3 · 0:04") y el texto del cambio en **máximo 2 líneas con "…"**.
- **Una sola** etiqueta a la vez; no se sale del video ni queda debajo de otros pines (va por encima de todo lo de la capa).
- Al mismo tiempo **resalta su tarjeta** del panel (como hoy al revés: la tarjeta resalta el pin, `hoverN`).
- **Quita el anillo blanco tenue** que hoy marca el hover de un pin enviado (decisión del usuario: la etiqueta lo reemplaza).
- No aparece durante un arrastre, ni sobre el pin nuevo (ese ya tiene su caja), ni mientras se reproduce (los pines están ocultos).
- iPad/táctil: no hay hover; nada de esto se ve.

### 2. Clic sobre un pin enviado = globo con editar / eliminar
- El clic **selecciona** el pin (como hoy) y **abre su globo** junto al punto: el texto del cambio con **Editar** y **Eliminar**, mientras el comentario se pueda editar (las mismas reglas que ya usa el panel: hasta enviar la semana).
  Si ya no se puede editar, el globo solo muestra el texto (sin botones). Reutiliza `RR.PointBox` / `.rr-ctx` (misma X, misma entrada), sin duplicar componentes.
- **Editar**: el texto se vuelve editable dentro del mismo globo, con "Guardar" (y Esc / X para cancelar). Usa la misma acción del store que usa el panel para editar; no inventes otra.
- **Eliminar**: usa la misma acción y la misma confirmación / "Deshacer" que hoy tiene el panel (si el panel no confirma, tampoco aquí). El número del pin no se reutiliza.
- Solo un globo abierto a la vez: abrir el de un pin enviado cierra la caja vacía de un pin nuevo; si la caja del pin nuevo tiene texto, propón qué pasa (recomendado: no se pierde; el pin nuevo y su caja se quedan y el globo del enviado no se abre, o la caja parpadea).
- Esc cierra el globo y luego suelta la selección (dos pasos, como hoy). Un clic en otra parte del video crea un pin nuevo y cierra el globo.
- El arrastre de un pin enviado (con su espera) y las flechas del teclado siguen igual; soltar un arrastre no abre el globo de editar (propón si sí).
- Editar o eliminar no cambia los puntos rojos ni los contadores de otra forma que el panel (DECISIONS §1).

### 3. Clic en la tarjeta = salto + pulso
- Hoy la tarjeta salta a `t`, pausa y selecciona. Además el pin hace un **pulso** breve (p. ej. una onda que sale de la gota, ~600 ms, 1 vez) para que el ojo lo encuentre. Sin animación con `prefers-reduced-motion`.
- El pulso no abre el globo (solo selección); propón si debe abrirlo.

## Reglas que no cambian
- Señalar nunca es decidir: puntos rojos y contadores no cambian hasta enviar (DECISIONS §1). Pin = coordenadas 0–1 del archivo original y su **punta**, con `t` y `frame`.
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard` (solo úsalos).
- `RR.PinLayer`: un pin que se mueve se dibuja desde una copia local hasta que el guardado coincide; la lista `leaving` se arma al renderizar y el mismo `<button>` sirve al pin que se desvanece.
  La etiqueta y el pulso **no deben remontar** los pines: comprueba con `PC.mounts()`.
- `RR.PointBox` sigue a la imagen vigilando cambios de estilo e ignorando los suyos y los de los pines: lo nuevo no debe despertar ese bucle.
- Pins y marcas llevan `data-space-plays` (Espacio sigue reproduciendo); la regla de "clic fuera cierra la caja vacía" exenta `[data-pin-state="new"]` y la imagen: revisa que el globo nuevo también cuente como "dentro".
- El giro del iPad (DECISIONS §8) sigue conservando punto y texto. El demo `#demo` debe seguir funcionando.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Comentarios según `AGENTS.md`.
- Actualiza `DECISIONS.md` §8 "Reels on desktop" y `AGENTS.md` donde haga falta. Sube `RR.VERSION` en `js/data.js` a **v4.5** (y 0,1 más por cada corrección).

## Verificación
- Mínima y automática: `PC.backup()` / `PC.restore()`; hover simulado → una sola etiqueta, dentro del video, por encima de los pines, y la tarjeta resaltada; `PC.mounts()` sin altas/bajas al pasar el ratón y con el pulso;
  editar desde el globo cambia el mismo comentario que el panel; eliminar usa la misma acción y "Deshacer"; `PC.counts()` como con el panel; consola sin errores. Máximo 2 capturas pequeñas.
- Deja las pruebas en `drafts/pines-pruebas-paso-4d-1.md`, en lenguaje muy sencillo y **en tabla** numerada: **#, Prioridad, Qué hacer, Qué debe pasar** (Vital, Alta, Media u Opcional; sin columna ✅/❌).
  Incluye: etiqueta (crece desde el pin, texto largo con "…", pin junto a un borde, varios pines juntos), resaltado de la tarjeta, globo editar/eliminar, semana enviada (sin botones), un solo globo a la vez,
  Esc, pulso desde la tarjeta, arrastre y flechas sin cambios, iPad (sin etiqueta) y `prefers-reduced-motion`.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4d-1-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4d-1.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.5: …` (usa la versión final si hubo correcciones).

No hagas commits.
