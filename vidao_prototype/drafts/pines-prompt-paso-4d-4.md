Eres el implementador del **Paso 4d-4** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación.** En este paso el plan incluye una **tabla de auditoría** (ver cambio 1): el usuario decide sobre ella.

## Contexto
- Reels en escritorio ya tienen pines con caja, globo de pin enviado (Editar / Eliminar), etiquetas al pasar el ratón sobre pines y puntitos, tarjeta resaltada, "Con cambios · N" (4c–4d-2),
  y puntitos tachados al reproducir, Espacio según el foco, atajos K/M/F/P, **tooltips propios** (`data-tip` / `data-tip-off`, `RR.tipShow` en `js/ui.js`) y pastilla deslizante Semana / Mes (4d-3, v4.13).
- **Este paso (4d-4) es de consistencia visual**: tamaños y niveles de botón, los botones de las cajas, y las insignias de pin / tiempo de cajas y etiquetas con el mismo componente que las tarjetas.
- **No hagas** la vista previa al pasar sobre una etiqueta de tarjeta (es el 4d-5).

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`: **Reglas de economía** (sobre todo la de pruebas manuales), "Decisiones tras el Paso 4d-2" y "Paso 4d-3".
   - `js/screens/*.js`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`. Nunca los leas completos.
2. `AGENTS.md` completo y `DECISIONS.md` (lo que hable de botones, componentes compartidos y §8 "A sent pin" y "Tooltips"). Recuerda: shadcn no se puede usar (sin build); se reutilizan los componentes de `js/ui.js`.
3. El código de hoy: en `js/ui.js`, `RR.Button` (variantes y `size`), `RR.IconButton`, `RR.TimeBadge`, `RR.TagBadge`; en `js/pins.js`, `RR.PinBadge`, `RR.PinChip` y la cabecera / pie de `RR.PointBox` (modos `new`, `tip`, `sent`);
   en `css/theme.css`, `.rr-btn-*`, `.rr-ctx-head` y lo que dibuja los botones de la caja; en `js/screens/changes.js`, la tarjeta (`card`) y el botón "Enviar cambio" de la caja general.

## Cambios a hacer

### 1. Tamaños y niveles de botón (todas las pantallas)
- **Audita** los botones de texto que existen (escritorio y teléfono): dónde están, alto, relleno, tamaño de letra, radio, variante. Entrégala en el plan como tabla corta y agrupa en **niveles**:
  **primario** (acción principal: "Enviar cambio", "Aprobar reel"), **secundario** (neutro: "Editar", "Cancelar"), **terciario** (texto sin fondo: "Deshacer", "Eliminar" discreto) y **peligro** (solo el rojo del diálogo de confirmar).
  Y en **tamaños** (p. ej. `sm` para cajas y globos, `md` para paneles, `lg` para el teléfono / acciones táctiles), partiendo de los valores que más se repiten hoy. Señala los que se salen.
- Define esos niveles y tamaños como **variables en `css/theme.css`** (alto, relleno, letra, radio por tamaño) y haz que `RR.Button` las use (`variant` + `size`). Nada de clases Tailwind nuevas que no existan en el `tailwind.css` precompilado.
- Aplica la escala a los botones que se salen, sin rediseñar pantallas: el objetivo es que botones del mismo papel se vean iguales. En táctil, el área de toque sigue siendo ≥ 44 px (si el botón se ve más chico, amplía el área sin agrandar el dibujo).

### 2. Botones de las cajas y del globo (decisión del usuario)
- Los botones de la caja del punto y del globo de pin enviado (Editar, Eliminar, Guardar, Cancelar, Enviar cambio) usan el **mismo tamaño** que "Enviar cambio" de la caja general.
- En el globo: **"Editar" = secundario** y **"Eliminar" = terciario en rojo** (texto rojo, sin fondo). El rojo fuerte queda solo para el botón del diálogo "¿Eliminar este cambio?". En edición: "Cancelar" secundario o terciario (propón) y "Guardar" primario.
- Lo mismo en Diseño (caja del punto y botón de borrar), donde aplique.

### 3. Insignias de pin / tiempo iguales a las de las tarjetas, sin interacción
- En la cabecera de la caja del punto, del globo, de la etiqueta al pasar el ratón (pin y puntito, individual y agrupada) aparecen un marcador y un tiempo. Deben verse **exactamente como las etiquetas de las tarjetas** del panel (`RR.PinBadge` / `RR.TimeBadge`: icono, número, tiempo en mono, reloj para comentarios sin pin),
  pero **sin interacción** (sin hover, sin cursor de mano, sin foco, no es botón: un `<span>`).
- Usa **un solo componente** para todos esos lugares (p. ej. `RR.PinBadge` / `RR.TimeBadge` con una opción `static`, o uno que una los dos); no copies su CSS. Las tarjetas siguen siendo interactivas como hoy.
- Revisa el teléfono (chip del punto, etiqueta "Punto N · 0:04" del 3e) y propón si también usa el mismo componente.

## Reglas que no cambian
- Señalar nunca es decidir (DECISIONS §1). Pin = coordenadas 0–1 del archivo original y su **punta**, con `t` y `frame`.
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard` (solo úsalos).
- `RR.PinLayer` / `RR.PointBox`: nada de esto debe remontar pines ni cajas (`PC.mounts()`); `PointBox` ignora todo `.rr-ctx`.
- Tooltips: los botones con `data-tip` / `data-tip-off` lo conservan; no añadas `title`.
- El giro del iPad (DECISIONS §8) y el demo `#demo` siguen funcionando.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`. Comentarios según `AGENTS.md`.
- Documenta la escala de botones en `DECISIONS.md` (sección de componentes compartidos) y en `AGENTS.md` una línea: "botones nuevos usan `RR.Button` con `variant` / `size`, no clases sueltas".
  Sube `RR.VERSION` en `js/data.js` a **v4.14** y 0,1 más por cada corrección posterior (también las que pida el usuario en este chat).

## Verificación
- Mínima y automática: `PC.backup()` / `PC.restore()`; medir alto, letra y radio de "Enviar cambio" (caja general), botones de la caja del punto y del globo (deben coincidir); que las insignias de caja / globo / etiqueta sean `span` sin `tabindex` ni cursor de mano
  y tengan el mismo tamaño de letra, icono y color que las de las tarjetas; `PC.mounts()` sin altas/bajas; consola sin errores. Máximo 2 capturas pequeñas.
- Deja las pruebas en `drafts/pines-pruebas-paso-4d-4.md`, en lenguaje muy sencillo y **en tabla** numerada: **#, Prioridad, Qué hacer, Qué debe pasar** (Vital, Alta, Media u Opcional; sin columna ✅/❌).
  Incluye: botones de la caja y del globo comparados con "Enviar cambio", Eliminar discreto y diálogo rojo, edición (Cancelar / Guardar), insignias en caja, globo y etiquetas (individual / agrupada / reloj) comparadas con las de las tarjetas,
  que no reaccionan al ratón ni al Tab, Diseño, teléfono (áreas de toque) y pantallas que cambiaron por la escala.
- Si en este chat el usuario pide cambios después del reporte, **actualiza el reporte** (y la versión) para que el orquestador vea todo.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-4d-4-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-4d-4.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 4.14: …` (usa la versión final si hubo correcciones).

No hagas commits.
