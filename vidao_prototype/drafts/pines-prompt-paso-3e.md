Eres el implementador del **Paso 3e** del milestone "Pines" del prototipo "Revisión de reels". Trabajas en la carpeta actual, sin build: React 18 + htm por CDN.

- **No hagas commits.**
- Responde en español.
- El usuario es diseñador, no desarrollador. Explica en lenguaje sencillo (qué se agrega, qué cambia, qué se queda igual).
- **Antes de programar, propón tu plan y espera su aprobación** (regla del milestone). Este paso cambia cómo se ve y se usa el teléfono, así que el plan importa.

## Lee primero (en este orden, solo lo necesario)
1. `drafts/pines-milestone.md`. Sigue sus **Reglas de economía** al pie de la letra, sobre todo la regla de **pruebas manuales**.
   - Los archivos de `js/screens/`, `css/theme.css` y `js/data.js` tienen líneas largas. Ubica con `grep -n` y lee rangos con `sed -n 'A,Bp' archivo | cut -c1-240`.
   - Nunca los leas completos.
2. `AGENTS.md` completo. De `DECISIONS.md`: §1, §3 y §8 completo (sobre todo "Phones and iPad, step 3a / 3b", "Reels on desktop", "Designs on desktop" e "iPad: turning the screen").
3. `drafts/pines-reporte-paso-3d4.md`: el último paso (v3.157, commit `db0c1b3`). Cerró los pines de escritorio.
4. El código de hoy:
   - `js/pins.js`: `RR.PinLayer` (prop `api`: arrastrar, flechas), `RR.PointBox`, `RR.AimButton`, `RR.usePinFocus`, `RR.reelPinDrafts` / `RR.designPinDrafts` y sus funciones, `RR.designDrafts`, `RR.DesignLeaveSheet`, `RR.designPrefs`.
   - `js/screens/changes.js` (`RR.ChangesScreen`: "Pedir cambios" de Reels en el teléfono, "Marcar punto", el chip, `RR.panelDrafts`).
   - `js/screens/design.js` (`DesignChanges` sin `panel`: el teléfono de Diseño).
   - `js/screens/main.js`: `Player`, `ScrubMarks` (marcas en la línea de tiempo), "Mostrar puntos" (`RR.playerPrefs.showPins`).
   - `js/app.js`: el aviso al salir y el efecto de giro del iPad.

## Objetivo
Llevar al **teléfono** (< 900 px, y el iPad en vertical) lo que ya tiene el escritorio, para que los dos se comporten igual antes del Paso 4 (etiquetas).
Decisión del usuario (2026-12-18): en el teléfono la caja del punto será una **hoja inferior**, no una caja flotante junto al punto (no cabe).

Hoy el teléfono marca así (no lo cambies sin decirlo en el plan): en "Pedir cambios", "Marcar punto" agranda la imagen o el video, un toque coloca el punto
y el punto aparece como **chip** en el cuadro de texto. Los pines enviados se ven en solo lectura. No se pueden mover, no hay marcas en la línea de tiempo y no hay "Mostrar puntos".

## Qué debe cubrir el plan (propón cómo; el usuario elige)
1. **Hoja inferior para el punto**: al colocar un punto, el texto del punto se escribe en una hoja que sube desde abajo (sobre el teclado), con el número "Punto N" (y en Reels el segundo),
   enviar, ✕ y descartar. Explica qué pasa con el cuadro general y el chip de hoy, cómo se cierra la hoja vacía o con texto (mismas reglas que la caja del escritorio) y cómo se ve el punto mientras la hoja está abierta.
2. **Mover pines** con el dedo (el punto sin enviar y los propios enviados que aún se pueden editar), con la misma regla de bloqueo que el escritorio. Cuida que arrastrar no se confunda con desplazar la página ni con tocar para reproducir.
3. **Marcas en la línea de tiempo** del reel en el teléfono (como `ScrubMarks` en escritorio): tocar una marca salta a su segundo y selecciona su comentario. Que sigan siendo fáciles de tocar (área táctil ≥ 44 px aunque se vean finas).
4. **"Mostrar puntos"** en el teléfono (Reels y Diseño), usando las mismas preferencias que el escritorio (`RR.playerPrefs.showPins`, `RR.designPrefs.showPins`).
5. **Seleccionar** un pin o su tarjeta y quitar la selección (tocar fuera), con la misma clave de selección que el escritorio (`RR.usePinFocus`).
Si algo de esto te parece mal para un teléfono, dilo en el plan con una alternativa. Si el plan es grande, propón dividirlo en dos partes (por ejemplo, Reels y Diseño) y empieza por la que elija el usuario.

## Reglas que no cambian
- Señalar, mover, seleccionar, el interruptor y los giros **nunca** cambian puntos rojos ni contadores (DECISIONS §1).
- Los giros del iPad siguen como en la v3.157: en vertical una sola caja; con punto, edita el texto del punto y el general queda aparte; nunca se pierde ni se duplica un texto.
  Si el punto en vertical pasa a una hoja inferior, mantén esa regla. Al quitar el chip/punto con los dos textos, se **juntan** (general + punto en otra línea): decisión del usuario.
- El aviso "¿Salir sin enviar tu cambio?" cuenta todas las cajas con texto.
- No toques el workaround del canvas de Samsung, `RR.lockVideo` ni `RR.primeKeyboard` / `RR.takeKeyboard`. Si la hoja inferior tiene que abrir el teclado al colocar el punto en iPhone, usa `RR.primeKeyboard` / `RR.takeKeyboard` (léelo en `js/ui.js`).
- En el teléfono `--app-h` sigue al teclado (`DECISIONS.md` §3): la hoja debe quedar sobre el teclado.
- Los borradores se cambian solo con sus funciones (`RR.setDesignPinDraft`, `RR.setReelPinDraft`, `RR.patchReelDraft`…) y se escriben en vivo, nunca al desmontar (`AGENTS.md`).
- Reutiliza los componentes de `js/ui.js` y `js/pins.js` (por ejemplo `RR.ActionSheet`, `RR.PinBadge`); no crees otro sistema de pines para el teléfono.
- `css/tailwind.css` está precompilado: estilos nuevos en `css/theme.css`.
- El escritorio (≥ 1200 px) y el cajón del iPad horizontal (900–1199 px) no cambian.
- Sube `RR.VERSION` en `js/data.js` a **v3.158** (y 0,1 más por cada corrección posterior). Comentarios según `AGENTS.md` (qué hace y por qué, sin historia).
- Actualiza `DECISIONS.md` §8 (una sección "Phones, step 3e") y `AGENTS.md` si cambia algo que se rompe con facilidad.

## Verificación
- Mínima y automática (lo que el usuario no puede hacer a mano): a 390×844 con toque simulado, `PC.check()` en Diseño y Reels (maxPx 0) tras colocar y tras mover un punto;
  el punto movido conserva su número, `t` y `frame` en Reels; contadores iguales; giros 1024 ↔ 768 con texto en las dos cajas (cada texto una sola vez); consola sin errores;
  `PC.backup()` / `PC.restore()`. Si amplías `drafts/pines-check.js`, documéntalo en el archivo. Máximo 2 capturas pequeñas.
- Deja una lista en **lenguaje muy sencillo** en `drafts/pines-pruebas-paso-3e.md`, **numerada y sin columna de ✅/❌** (el usuario contesta en el chat con los números que fallen).
  Cada prueba dice qué hacer, qué debe pasar y su prioridad (Vital, Alta, Media u Opcional). Incluye iPhone real (teclado al colocar el punto), iPad girando y que el escritorio sigue igual.

## Si te acercas al límite de uso
Guarda en `drafts/pines-paso-3e-notas.md` lo leído, lo hecho y lo que falta.

## Reporte
Escríbelo en `drafts/pines-reporte-paso-3e.md`, con **≤ 60 líneas** y estas secciones: Qué se hizo · Archivos · Decisiones/desviaciones · Verificación · No comprobado · Preguntas.
Al final, propón un mensaje de commit de una línea con el formato `v. 3.158: …` (usa la versión final si hubo correcciones).

No hagas commits.
