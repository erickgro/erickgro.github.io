/* =====================================================================
   CONTENT & DUMMY DATA
   Everything the prototype shows (names, files, weeks, sample comments)
   lives here. Edit text between quotes; keep commas and brackets intact.
   ===================================================================== */
window.RR = window.RR || {};

/* Prototype version, shown in Menu → "Reiniciar prototipo". Raise it by 0.1 with every iteration (e.g. v3.141 → v3.142). */
RR.VERSION = 'v4.23';

/* Turns a file path into a playable source.
   On your server it returns the path as-is. In the single-file test page
   the build step fills window.RR_EMBED with embedded copies of the media. */
RR.src = (path) => (window.RR_EMBED && window.RR_EMBED[path]) || path;

RR.USER_NAME = 'Marco';            // client's name (not shown on their own comment cards and replies)

RR.DAY_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
RR.DAY_LONG = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

/* The 6 dummy videos. Add a 7th here (and a poster image) when you have it.
   fps = frames per second of the file (measured with ffprobe; 2.mp4 is 2997/125 = 23.976). A pin on a reel stores
   guion (optional) = its script, for the scenes on the desktop scrubber (js/scenes.js).
   frame = Math.round(t * fps). Measure a new file with: ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate file.mp4 */
RR.VIDEOS = {
  1: { title: 'Receta de temporada', scriptName: 'Receta express en 3 pasos', file: 'assets/video/1.mp4', poster: 'assets/posters/1.jpg', fps: 30, guion: 'assets/guiones/1.txt' },
  2: { title: 'Promo de fin de semana', scriptName: 'Promo 2x1 de fin de semana', file: 'assets/video/2.mp4', poster: 'assets/posters/2.jpg', fps: 23.976 },
  3: { title: 'Detrás de cámaras', scriptName: 'Un día en la cocina', file: 'assets/video/3.mp4', poster: 'assets/posters/3.jpg', fps: 30, guion: 'assets/guiones/3.txt' },
  4: { title: 'Lanzamiento de producto', scriptName: 'Presentación del nuevo menú', file: 'assets/video/4.mp4', poster: 'assets/posters/4.jpg', fps: 30 },
  5: { title: 'Tip del día', scriptName: 'Tip rápido de conservación', file: 'assets/video/5.mp4', poster: 'assets/posters/5.jpg', fps: 30 },
  6: { title: 'Historia de la marca', scriptName: 'Nuestra historia en 30 segundos', file: 'assets/video/6.mp4', poster: 'assets/posters/6.jpg', fps: 24 },
};

/* Weeks. "videos" lists the video number for Mon..Sun; null = no video that day.
   "submitted: true" means the week was already sent to the team (read-only).
   "start" = the Monday of that week (year-month-day); the "Mes" calendar uses it to place each day. */
RR.WEEKS = [
  /* w46 = last week, w47 = this week: both already reviewed and sent. w48 = next week's batch (the one to review now). w49 = still in production. */
  { id: 'w46', start: '2026-11-09', label: '9 a 15 nov', dates: [9, 10, 11, 12, 13, 14, 15], videos: [2, 3, 4, 5, 6, 1, 3], submitted: true },
  { id: 'w47', start: '2026-11-16', label: '16 a 22 nov', dates: [16, 17, 18, 19, 20, 21, 22], videos: [3, 4, 5, 6, 1, 2, 4], submitted: true },
  /* "cutoff" = until when the client can still change comments; shown on the summary sheet. Placeholder date: edit it. */
  { id: 'w48', start: '2026-11-23', label: '23 a 29 nov', dates: [23, 24, 25, 26, 27, 28, 29], videos: [1, 2, 3, 4, 5, 6, null], submitted: false, cutoff: 'el jueves 26 a las 6:00 pm' },
  { id: 'w49', start: '2026-11-30', label: '30 nov a 6 dic', dates: [30, 1, 2, 3, 4, 5, 6], videos: [null, null, null, null, null, null, null], submitted: false, delivery: '7 de diciembre' },   // "delivery" = expected delivery of a week still in production (placeholder date: edit it; leave it out if unknown)
];
/* month names for the "Mes" calendar */
RR.MONTH_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/* the client's plan. Days after the last week above and up to "end" show as "en producción" in the "Mes"
   calendar. days outside the plan show nothing, and the calendar stops in the month the plan ends,
   with a card to renew pinned at the bottom. */
RR.PLAN = { end: '2026-12-16' };   // recalculated below from the first week + RR.PLAN_DAYS; this value is only a fallback
RR.RENEW = {
  title: (date) => `Tu plan termina el ${date}`,           // e.g. "Tu plan termina el 16 de diciembre"
  body: 'Renuévalo para seguir recibiendo reels.',
  button: 'Renovar',                                        // placeholder: does nothing yet
  soonToast: 'Este reel todavía se está creando',           // tapping a future day of the plan
  endedTitle: (date) => `Tu plan terminó el ${date}`,       // the "Renovación" page after the plan end
  pageLabel: 'Renovación',                                  // label between the week arrows on that page
  link: 'Renovar plan',                                     // quiet link in the strip after the last plan day
  panelTitle: 'Aquí no hay reels',                      // desktop side panel on the Renovación page (keeps the layout steady)
  panelBody: 'Para revisar tus reels, vuelve a la semana anterior.',
  boundary: 'Fin del plan',                                 // text of the quiet dashed block after the last plan day (3+ free columns only)
  outside: 'Fuera de tu plan',                              // its tooltip / accessible name
};
/* texts of the desktop side panel when there is nothing to review yet */
RR.IDLE = {
  pick: 'Elige un reel para revisarlo, aprobarlo o pedir cambios.',
  producing: (month) => `Tus reels de ${month} están en producción`,
  deliveryKnown: (date) => `Los esperamos para el ${date}. Te avisaremos cuando estén listos.`,
  deliveryUnknown: 'Te avisaremos cuando estén listos para revisar.',
};
RR.START_WEEK = 2;   // which week opens first (0 = first in the list): the batch to review, i.e. next week

/* the demo follows the real calendar. The week BEFORE RR.START_WEEK (the current week, already reviewed) is moved to the week of
   TODAY (device clock), so the batch to review is next week; the other weeks, the plan end, the labels, the cutoff ("el jueves …") and the expected delivery are all
   re-dated around it, so the previous / next week and month always make sense whenever the prototype is opened.
   Only dates change: ids (w47…), statuses, comments and counts are untouched, so notifications behave exactly as before.
   To pin the demo to its original dates (16 nov – 16 dic 2026), set RR.FOLLOW_TODAY = false. */
RR.FOLLOW_TODAY = true;
(function reDate() {
  if (!RR.FOLLOW_TODAY) return;
  const DAY = 86400000;
  const parse = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const addDays = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);   // calendar days (safe across DST)
  const days = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
  const mon = (dt) => addDays(dt, -((dt.getDay() + 6) % 7));
  const now = new Date();
  const shift = days(parse(RR.WEEKS[RR.START_WEEK - 1].start), mon(now));   // days to move everything (a multiple of 7)
  if (!shift) return;
  const short = (dt) => RR.MONTH_LONG[dt.getMonth()].slice(0, 3);
  RR.WEEKS.forEach((w) => {
    const a = addDays(parse(w.start), shift), z = addDays(a, 6);
    w.start = iso(a);
    w.dates = Array.from({ length: 7 }, (_, i) => addDays(a, i).getDate());
    w.label = a.getMonth() === z.getMonth() ? `${a.getDate()} a ${z.getDate()} ${short(z)}` : `${a.getDate()} ${short(a)} a ${z.getDate()} ${short(z)}`;
    if (w.cutoff) { const th = addDays(a, 3); w.cutoff = `el jueves ${th.getDate()} a las 6:00 pm`; }
    if (w.delivery) { const nx = addDays(a, 7); w.delivery = `${nx.getDate()} de ${RR.MONTH_LONG[nx.getMonth()]}`; }
  });
})();
/* a 30-day plan. It ends 30 days after its first day (the first week's Monday), so it follows the dates above (23 nov -> 23 dic).
   Change RR.PLAN_DAYS to simulate another length. */
RR.PLAN_DAYS = 30;
(function planEnd() {
  const [y, m, d] = RR.WEEKS[0].start.split('-').map(Number);
  const e = new Date(y, m - 1, d + RR.PLAN_DAYS);
  RR.PLAN.end = `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, '0')}-${String(e.getDate()).padStart(2, '0')}`;
  /* the week view must cover the whole plan: add empty "in production" weeks until the plan end falls inside the last one */
  const pad = (n) => String(n).padStart(2, '0');
  for (;;) {
    const last = RR.WEEKS[RR.WEEKS.length - 1];
    const [ly, lm, ld] = last.start.split('-').map(Number);
    const lastEnd = new Date(ly, lm - 1, ld + 6);
    if (lastEnd >= e) break;
    const a = new Date(ly, lm - 1, ld + 7), z = new Date(ly, lm - 1, ld + 13);
    const sh = (dt) => RR.MONTH_LONG[dt.getMonth()].slice(0, 3);
    RR.WEEKS.push({
      id: `w${Number(last.id.slice(1)) + 1}`, start: `${a.getFullYear()}-${pad(a.getMonth() + 1)}-${pad(a.getDate())}`,
      label: a.getMonth() === z.getMonth() ? `${a.getDate()} a ${z.getDate()} ${sh(z)}` : `${a.getDate()} ${sh(a)} a ${z.getDate()} ${sh(z)}`,
      dates: Array.from({ length: 7 }, (_, i) => new Date(ly, lm - 1, ld + 7 + i).getDate()),
      videos: [null, null, null, null, null, null, null], submitted: false });
  }
})();

/* Element categories, in the order the chips appear */
RR.CATEGORIES = [
/* placeholder = hint while that library is open; about = used in "Escribe tu comentario sobre {about}";
   newAbout = used in "Comenta {newAbout} (opcional)" after picking a replacement (watch the gender: el nuevo / la nueva) */
  /* Hints don't say "arriba": on desktop the libraries are below the text box, not above it */
  { id: 'personaje', label: 'Personaje', icon: 'user', placeholder: 'Comenta el personaje actual o elige otro', about: 'el personaje', newAbout: 'el nuevo personaje' },
  { id: 'musica', label: 'Música', icon: 'music', placeholder: 'Comenta la música actual o elige otra', about: 'la música', newAbout: 'la nueva música' },
  { id: 'voz', label: 'Voz', icon: 'microphone', placeholder: 'Comenta la voz actual o elige otra', about: 'la voz', newAbout: 'la nueva voz' },
  { id: 'guion', label: 'Guion', icon: 'file-lines', placeholder: 'Comenta el guion actual o edítalo', about: 'el guion', newAbout: 'el guion editado' },
];

/* Text box hints (placeholders) in the "Pedir cambios" composer.
   Hints never end in "..." so they all read the same way. */
RR.HINTS = {
  default: 'Escribe tu comentario',   // nothing staged, no library open
  noteAbout: (about) => `Escribe tu comentario sobre ${about}`,           // one topic tag, e.g. "...sobre la música"
  noteAboutMany: (abouts) => `Escribe tu comentario sobre ${RR.joinList(abouts)}`,   // e.g. "...sobre la música y la voz"
  // Names every tag, plus the open library (see changes.js),
  // e.g. "Comenta la nueva voz (opcional)", "Comenta el guion editado (opcional)", "Comenta la nueva música y la voz (opcional)"
  ready: (abouts) => `Comenta ${RR.joinList(abouts)} (opcional)`,          // at least one replacement / edited script
  manyReady: 'Comenta los cambios (opcional)',                              // only for 4 tags, so the hint stays short
  reply: 'Escribe tu respuesta',                                            // reply sheet
  edit: 'Escribe tu comentario',                                            // edit sheet, if the text is cleared
};
RR.SAVE_LABEL = 'Enviar cambio';
/* Short line above the element chips in "Pedir cambios" */
RR.CHIPS_LABEL = 'O cambia algo específico';

/* small badges in the Música / Voz / Personaje libraries (shown in capitals).
   current = the item that is in the reel now; chosen = a choice already sent in an earlier change */
RR.BADGES = { current: 'En el reel', chosen: 'Elegido' };

/* Wording for "Rehacer por completo": the team makes the reel again entirely */
RR.REDO = {
  title: '¿Rehacer este reel por completo?',
  body: 'El equipo lo volverá a hacer. Puedes deshacerlo mientras no envíes tu revisión.',
  reasonLabel: '¿Por qué? (opcional)',
  reasonHint: 'Ej.: no es el producto correcto',
  confirm: 'Rehacer reel',              // dialog button (also the label read aloud for the main-screen button)
  status: 'Se rehará por completo',        // bottom bar after confirming
  statusSent: 'Se rehará por completo',    // bottom bar once the week was sent to the team (same as "status")
  summary: 'Se rehacen por completo',      // row in the summary sheet
};   // the composer's send button (comments reach the team right away; they stay editable until the week's cutoff)

/* wording of the "replace an earlier choice" sheet in "Pedir cambios".
   "about" is e.g. "la voz" or "la música y la voz". */
RR.REPLACE = {
  title: (about) => `¿Cambiar ${about} otra vez?`,
  // one verb, "Cambiar", like the rest of the app ("Pedir cambios", "Enviar cambio", "Cambiar el personaje por…").
  // "comentario" in the buttons is the earlier one: the preview box is captioned "Tu comentario anterior".
  previousCaption: 'Tu comentario anterior:',            // caption above the preview box
  previousCaptionMany: 'Tus comentarios anteriores:',     // same, when the change touches more than one earlier comment
  keepOne: 'Cambiar y conservar comentario',      // main button: the earlier comment stays, its old choice crossed out
  editOne: 'Cambiar y editar comentario',         // same, then opens the earlier comment to edit it
  keepMany: 'Cambiar y conservar comentarios',    // the change touches several earlier comments with text (rare)
  confirm: 'Cambiar',                             // the earlier comment had no text (its old choice is just removed)
  editTitle: 'Editando comentario anterior',      // title of the edit sheet opened by "Cambiar y editar comentario"
  replacedLabel: 'Anterior',      // shown after a crossed-out choice on a comment card
  // Used when RR.REPLACE_MODE is 'undo' (see below):
  // Reads as a continuation of the tag above it ("→ Rodrigo")
  ahead: (name) => `En lugar de ${name}`,                      // gray line under a tag in the text box, before sending
  aheadScript: 'En lugar de tu edición anterior del guion',      // same, for the edited script
  done: (oldName, newName) => `Se cambió ${oldName} por ${newName}`,   // toast after sending, e.g. "Se cambió Mateo por Toño"
  doneScript: 'Se reemplazó tu edición del guion',                // toast, edited script
  doneMany: (n) => `Se cambiaron ${n} elecciones anteriores`,     // toast, several at once (rare)
  undo: 'Deshacer',                                               // toast button
};

/* What happens when a new change replaces an earlier choice (e.g. a second character for the same reel).
   'undo'  = (current) no question. A gray line under the tag says what will be replaced; after sending, the earlier
   card is highlighted and a toast offers "Deshacer".
   'sheet' = a "¿Cambiar … otra vez?" bottom sheet asks first. */
RR.REPLACE_MODE = 'undo';

/* Sentence shown (gray, italic) on a comment card that has a replacement but no written comment, e.g.
   "Cambiar la voz por Valeria y la música por Ritmo Urbano". Edit the words between the backticks/quotes. */
RR.SWAP_SENTENCE = {
  swap: (about, name) => `${about} por ${name}`,   // "la voz por Valeria"
  start: 'Cambiar',                                 // first word when there is at least one replacement
  script: 'usar el guion editado',                  // for an edited script
};

/* ["la música", "la voz", "el guion"] -> "la música, la voz y el guion" */
RR.joinList = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a[a.length - 1]}`);

/* Music library. The first item is the track currently in the video (badge "EN EL REEL").
   Only 2 music files were provided, so they're reused across the 5 slots. */
RR.MUSIC = [
  { id: 'm1', name: 'Guitarra Tranquila', meta: 'Acústica, relajada', file: 'assets/music/1.mp3' },
  { id: 'm2', name: 'Ritmo Urbano', meta: 'Hip hop suave', file: 'assets/music/2.mp3' },
  { id: 'm3', name: 'Cumbia Ligera', meta: 'Alegre, bailable', file: 'assets/music/1.mp3' },
  { id: 'm4', name: 'Piano Inspirador', meta: 'Emotiva, lenta', file: 'assets/music/2.mp3' },
  { id: 'm5', name: 'Pop Brillante', meta: 'Energética', file: 'assets/music/1.mp3' },
];

/* Voice library (first = current voice) */
RR.VOICES = [
  { id: 'v1', name: 'Lucía', meta: 'Cálida y cercana', file: 'assets/voice/1.mp3' },
  { id: 'v2', name: 'Andrés', meta: 'Firme y profesional', file: 'assets/voice/2.mp3' },
  { id: 'v3', name: 'Valeria', meta: 'Juvenil y enérgica', file: 'assets/voice/3.mp3' },
  { id: 'v4', name: 'Ramiro', meta: 'Grave y pausada', file: 'assets/voice/4.mp3' },
  { id: 'v5', name: 'Fernanda', meta: 'Neutra y clara', file: 'assets/voice/5.mp3' },
];

/* Character library (first = current character) */
RR.CHARACTERS = [
  { id: 'p01', name: 'Sofía', file: 'assets/characters/personaje-01.webp' },
  { id: 'p02', name: 'Toño', file: 'assets/characters/personaje-02.jpg' },
  { id: 'p03', name: 'Mariana', file: 'assets/characters/personaje-03.jpg' },
  { id: 'p04', name: 'Diego', file: 'assets/characters/personaje-04.jpg' },
  { id: 'p05', name: 'Valentina', file: 'assets/characters/personaje-05.jpg' },
  { id: 'p06', name: 'Mateo', file: 'assets/characters/personaje-06.jpg' },
  { id: 'p07', name: 'Camila', file: 'assets/characters/personaje-07.jpg' },
  { id: 'p08', name: 'Santiago', file: 'assets/characters/personaje-08.jpg' },
  { id: 'p09', name: 'Lupita', file: 'assets/characters/personaje-09.jpg' },
  { id: 'p10', name: 'Emiliano', file: 'assets/characters/personaje-10.jpg' },
  { id: 'p11', name: 'Ximena', file: 'assets/characters/personaje-11.jpg' },
  { id: 'p12', name: 'Rodrigo', file: 'assets/characters/personaje-12.gif' },
];

/* The video script (same text as assets/script/guion.txt) */
RR.SCRIPT = `Video gastronómico estilo ASMR vertical
9:16, iluminación cálida de cafetería, enfoque nítido y detalles realistas.

0-3s: Primer plano de un croissant recién horneado con capas doradas y brillantes sobre una tabla de madera.
3-7s: Unas manos toman el croissant y lo parten lentamente por la mitad haciendo volar pequeñas migajas crujientes.
7-10s: Del centro del pan fluye lentamente crema espesa de chocolate y avellana en cámara lenta.
10-12s: Enfoque final en las capas internas alveoladas y el relleno brillante.`;

/* Starting state of each video. Key = "weekId-dayIndex" (0 = Monday).
   Videos not listed start as new (unseen). */
const MIN = 60 * 1000;
RR.SEED = {
  // Current week
  'w48-0': { approved: true, seen: true },
  'w48-1': {
    seen: true,
    comments: [
      { id: 'c1', text: 'El descuento de la promoción es del 25%, no del 50%.', time: 4, tags: [{ kind: 'cat', cat: 'guion' }], minutesAgo: 16 },
      { id: 'c2', text: 'Hacer el logo más grande.', time: 8, tags: [], minutesAgo: 2 },
    ],
  },
  // Previous week (already sent to the team)
  'w46-0': { approved: true, seen: true }, 'w46-1': { approved: true, seen: true }, 'w46-2': { approved: true, seen: true }, 'w46-3': { approved: true, seen: true },
  'w46-4': { approved: true, seen: true }, 'w46-5': { approved: true, seen: true }, 'w46-6': { approved: true, seen: true },
  'w47-0': { approved: true, seen: true },
  'w47-1': {
    seen: true,
    comments: [
      { id: 'c3', text: 'Mejor una persona más joven para este reel.', time: null, tags: [{ kind: 'swap', cat: 'personaje', assetId: 'p05' }], minutesAgo: 60 * 24 * 6,
        replies: [{ id: 'r1', text: 'Y que sonría al final, por favor.', minutesAgo: 60 * 24 * 6 - 5 }] },
      // two changes with a pin on a reel of a week already sent: pins that cannot be moved (tests of the pins' lock)
      { id: 'c10', text: 'El letrero se ve cortado aquí.', time: 3, tags: [], minutesAgo: 60 * 24 * 6 - 20,
        pin: { schema: 1, n: 1, kind: 'point', x: 0.32, y: 0.3, media: { id: 'w47-1', src: 'assets/video/4.mp4', w: 556, h: 556 }, createdAt: 0, t: 3, frame: 90 } },
      { id: 'c11', text: 'Aquí falta el logo.', time: 7, tags: [], minutesAgo: 60 * 24 * 6 - 30,
        pin: { schema: 1, n: 2, kind: 'point', x: 0.68, y: 0.62, media: { id: 'w47-1', src: 'assets/video/4.mp4', w: 556, h: 556 }, createdAt: 0, t: 7, frame: 210 } },
    ],
  },
  'w47-2': { approved: true, seen: true },
  'w47-3': { discarded: true, seen: true },
  'w47-4': {
    seen: true,
    comments: [
      { id: 'c4', text: 'La música se siente muy lenta para el ritmo del video.', time: 3, tags: [{ kind: 'swap', cat: 'musica', assetId: 'm2' }], minutesAgo: 60 * 24 * 5 },
    ],
  },
  'w47-5': { approved: true, seen: true },
  'w47-6': { approved: true, seen: true },
};

/* =====================================================================
   "DISEÑO" SECTION (library of design assets + designs waiting for approval)
   Images: placeholders in assets/diseño/, reused on purpose. Swap a file name to show a real design.
   ===================================================================== */
const D_IMG = ['assets/diseño/f273893346e46e1d56662adf7afdf960.jpg', 'assets/diseño/003d4481b8f6b05cc6397c800943ca1f.jpg', 'assets/diseño/83d390576f85356755c0e7ef8cadb9af.jpg'];

/* Tabs at the top of "Diseño". "review" is the "Por aprobar" tab (its badge counts the designs still to review). */
RR.DESIGN_TABS = [
  { id: 'imprimibles', label: 'Imprimibles' },
  { id: 'identidad', label: 'Identidad' },
  { id: 'review', label: 'Por aprobar' },
];
/* Filter chips of each library tab ("Todas" is added automatically) */
RR.DESIGN_CHIPS = {
  imprimibles: [{ id: 'venta', label: 'Punto de venta' }, { id: 'eventos', label: 'Eventos' }, { id: 'empaque', label: 'Empaque' }],
  identidad: [{ id: 'logotipo', label: 'Logotipo' }, { id: 'colores', label: 'Colores' }, { id: 'tipografia', label: 'Tipografía' }, { id: 'papeleria', label: 'Papelería' }],
};

/* The library. tab + cat place it in a tab and chip. size / format show on the detail screen.
   approvedAgo = how long ago it was approved, counted back from the moment the prototype
   opens, so every date style always shows: '30m' (minutes), '2h' (hours), '1d' (ayer), '6d' (hace 6 días), '30d' / '400d'
   (a date, with the year only if it isn't this year). See RR.dateStamp in js/ui.js. */
RR.DESIGNS = [
  { id: 'd1', name: 'Vinil de hielera', tab: 'imprimibles', cat: 'venta', size: '90 × 60 cm', format: 'PDF', img: D_IMG[0], approvedAgo: '30m' },
  { id: 'd2', name: 'X-Banner 60 × 160 cm', tab: 'imprimibles', cat: 'venta', size: '60 × 160 cm', format: 'PDF', img: D_IMG[1], approvedAgo: '2h' },
  { id: 'd3', name: 'Lona 1 × 2 m', tab: 'imprimibles', cat: 'eventos', size: '100 × 200 cm', format: 'PDF', img: D_IMG[2], approvedAgo: '1d' },
  { id: 'd4', name: 'Póster de mostrador', tab: 'imprimibles', cat: 'venta', size: '60 × 90 cm', format: 'PDF', img: D_IMG[1], approvedAgo: '6d' },
  { id: 'd5', name: 'Mantel para stand', tab: 'imprimibles', cat: 'eventos', size: '180 × 75 cm', format: 'PDF', img: D_IMG[0], approvedAgo: '12d' },
  { id: 'd6', name: 'Gafete de evento', tab: 'imprimibles', cat: 'eventos', size: '9 × 13 cm', format: 'PDF', img: D_IMG[2], approvedAgo: '20d' },
  { id: 'd7', name: 'Etiqueta de botella', tab: 'imprimibles', cat: 'empaque', size: '20 × 8 cm', format: 'AI', img: D_IMG[0], approvedAgo: '24d' },
  { id: 'd8', name: 'Caja para llevar', tab: 'imprimibles', cat: 'empaque', size: '30 × 30 × 10 cm', format: 'PDF', img: D_IMG[1], approvedAgo: '30d' },
  { id: 'd9', name: 'Bolsa de papel', tab: 'imprimibles', cat: 'empaque', size: '26 × 33 cm', format: 'PDF', img: D_IMG[2], approvedAgo: '41d' },
  { id: 'i1', name: 'Logotipo principal', tab: 'identidad', cat: 'logotipo', size: 'Vectorial', format: 'SVG', img: D_IMG[2], approvedAgo: '400d' },
  { id: 'i2', name: 'Logotipo horizontal', tab: 'identidad', cat: 'logotipo', size: 'Vectorial', format: 'SVG', img: D_IMG[1], approvedAgo: '400d' },
  { id: 'i3', name: 'Isotipo', tab: 'identidad', cat: 'logotipo', size: 'Vectorial', format: 'SVG', img: D_IMG[0], approvedAgo: '400d' },
  { id: 'i4', name: 'Paleta de colores', tab: 'identidad', cat: 'colores', size: '6 colores', format: 'PDF', img: D_IMG[1], approvedAgo: '90d' },
  { id: 'i5', name: 'Tipografía de marca', tab: 'identidad', cat: 'tipografia', size: '2 familias', format: 'ZIP', img: D_IMG[2], approvedAgo: '90d' },
  { id: 'i6', name: 'Tarjeta de presentación', tab: 'identidad', cat: 'papeleria', size: '9 × 5 cm', format: 'PDF', img: D_IMG[0], approvedAgo: '45d' },
  { id: 'i7', name: 'Hoja membretada', tab: 'identidad', cat: 'papeleria', size: 'Carta', format: 'DOCX', img: D_IMG[2], approvedAgo: '45d' },
  { id: 'i8', name: 'Sobre', tab: 'identidad', cat: 'papeleria', size: '22 × 11 cm', format: 'PDF', img: D_IMG[1], approvedAgo: '45d' },
];

/* Designs waiting for the client ("Por aprobar"). Once approved, a design also shows in its library tab (tab + cat).
   seed (optional) = starting state, same idea as RR.SEED for reels: { seen, approved, discarded, comments: [...] } */
RR.DESIGN_REVIEW = [
  { id: 'r1', name: 'Póster promoción diciembre', tab: 'imprimibles', cat: 'venta', size: '60 × 90 cm', format: 'PDF', img: D_IMG[1] },
  { id: 'r2', name: 'Tarjeta de presentación 2027', tab: 'identidad', cat: 'papeleria', size: '9 × 5 cm', format: 'PDF', img: D_IMG[0] },
  { id: 'r3', name: 'Lona evento navideño', tab: 'imprimibles', cat: 'eventos', size: '200 × 100 cm', format: 'PDF', img: D_IMG[2] },
];

/* Wording of the review flow (same pattern as RR.REDO for reels) */
RR.DESIGN_WORDS = {
  approved: 'Diseño aprobado',
  approvedToast: (name) => `${name} aprobado`,
  redoTitle: '¿Rehacer este diseño por completo?',
  redoBody: 'El equipo lo volverá a hacer. Puedes deshacerlo desde aquí.',
  redoConfirm: 'Rehacer diseño',
  hint: 'Escribe qué quieres cambiar',
  allDone: 'Revisaste todos los diseños',
  allDoneBody: 'El equipo ya tiene tus respuestas. Te avisaremos cuando haya diseños nuevos.',
  /* pins (points marked on the design) */
  pinHintTouch: 'Toca el diseño para marcar un punto',
  pinMark: 'Marcar punto',
  pinLabel: (n) => `Punto ${n}`,
  pinRemove: 'Quitar punto',
  pinPlaceholder: '¿Qué quieres cambiar en este punto?',
  /* desktop: the "Señalar en el diseño" mode (button + banner) and the box next to the point. In step 4 ("Seleccionar elemento") change the words and
     the icon here, and what the click does in `pick` (RR.DesignReview, js/screens/design.js), as for RR.REEL_PIN_WORDS. */
  aimButton: 'Señalar en el diseño',
  aimIcon: 'location-dot',
  aimExit: 'Salir de Señalar en el diseño',
  aimBanner: 'Haz clic sobre lo que quieres cambiar · Esc para salir',
  aimBannerTouch: 'Toca sobre lo que quieres cambiar',
  boxPlaceholder: '¿Qué quieres cambiar aquí?',
  boxClose: 'Cerrar y descartar el punto',
};
/* pins on a reel; the chip and the card number reuse RR.DESIGN_WORDS.pinLabel / pinRemove, the phone button RR.DESIGN_WORDS.pinMark.
   Desktop: the box next to the point (a click on the video places it, `pick` in Player, js/screens/main.js). */
RR.REEL_PIN_WORDS = {
  hintTouch: 'Toca el video para marcar un punto',   // phone "Marcar punto" mode
  placeholder: '¿Qué quieres cambiar en este punto?',
  timeLocked: 'El punto ya marca este momento del video',
  boxPlaceholder: '¿Qué quieres cambiar aquí?',
  changesRequested: (n) => `Con cambios · ${n}`,   // desktop, under the picture, instead of "Aprobar reel" once the reel has changes (information only)
  boxClose: 'Cerrar y descartar el punto',
  showPoints: 'Mostrar puntos',   // the phone's switch and the desktop eye while the pins are hidden (only on a reel with pins)
  showIcon: 'location-dot',       // the phone's switch
  hidePoints: 'Ocultar puntos',   // the desktop eye while the pins show
  pinsOnIcon: 'location-dot',        // the desktop button that hides the pins: a pin while they show,
  pinsOffIcon: 'location-dot-slash',   // crossed out while they are hidden (drawn in RR.Icon)
};

/* LONG-NAME TEST MODE. Add #largos to the end of the address (e.g. .../index.html#largos) to replace every
   name the client chooses (tracks, voices, characters, descriptions and the client's own name) with very long ones,
   to see how the screens cope. Remove #largos to go back to normal. Your real names above are not changed. */
RR.LONG_NAMES = /largos/.test(window.location.hash);
if (RR.LONG_NAMES) {
  RR.USER_NAME = 'Marco Antonio Hernández de la Garza';
  const MUSIC_L = [
    ['Guitarra acústica tranquila para mañanas de domingo (versión extendida 2)', 'Acústica, relajada, ideal para recetas y contenido de estilo de vida'],
    ['Ritmo urbano con bajo profundo y aplausos para promociones de fin de semana', 'Hip hop suave con toques de R&B y ritmo constante para mostrar productos'],
    ['Cumbia', 'Alegre'],
    ['PianoInspiradorEmotivoVersionFinalDefinitiva_2026_master', 'Emotiva, lenta, con cuerdas que entran a la mitad y un final abierto'],
    ['Pop brillante y energético con sintetizadores ochenteros y coros', 'Energética'],
  ];
  RR.MUSIC.forEach((m, i) => { m.name = MUSIC_L[i][0]; m.meta = MUSIC_L[i][1]; });
  const VOICE_L = [
    ['María Fernanda de los Ángeles Villaseñor', 'Cálida, cercana y con acento norteño, perfecta para promociones'],
    ['Andrés', 'Firme y profesional'],
    ['Valeria Guadalupe Castañeda Montemayor', 'Juvenil, enérgica y muy expresiva, para lanzamientos y ofertas especiales'],
    ['Ramiro Alejandro', 'Grave y pausada'],
    ['Locutora institucional oficial de la marca', 'Neutra y clara'],
  ];
  RR.VOICES.forEach((v, i) => { v.name = VOICE_L[i][0]; v.meta = VOICE_L[i][1]; });
  const CHAR_L = ['Sofía la repostera de Monterrey', 'Toño', 'Mariana Elizabeth', 'Don Diego el panadero del barrio', 'Valentina Guadalupe', 'Mateo',
    'Camila (versión navideña)', 'Santiago Emiliano', 'Lupita', 'EmilianoElChefDeLaCasaOficial', 'Ximena', 'Rodrigo el repartidor en bicicleta'];
  RR.CHARACTERS.forEach((c, i) => { c.name = CHAR_L[i]; });
  // Extra sample comment (no written text) so the "Cambiar ... por ..." sentence shows long names too
  RR.SEED['w48-1'].comments.push({ id: 'c9', text: '', time: 6, tags: [{ kind: 'swap', cat: 'musica', assetId: 'm2' }, { kind: 'swap', cat: 'voz', assetId: 'v3' }], minutesAgo: 1 });
}
window.addEventListener('hashchange', () => {
  if (/largos/.test(window.location.hash) !== RR.LONG_NAMES) window.location.reload();
});
