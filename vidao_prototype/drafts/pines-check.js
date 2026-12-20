/* Banco de pruebas del milestone "Pines" (no es parte de la app; no se carga desde index.html).
   Uso en el navegador integrado (consola o javascript_tool):
     await new Promise((ok) => { const s = document.createElement('script'); s.src = 'drafts/pines-check.js?' + Date.now(); s.onload = ok; document.head.appendChild(s); });
     PC.backup()      guarda el localStorage del origen en sessionStorage (sobrevive a recargas en la misma pestaña); no pisa una copia ya hecha
     PC.restore()     lo deja exactamente como estaba (borra claves nuevas) y quita la copia
     PC.check()       todos los pines de la página: punta en pantalla vs cálculo independiente de contain/cover → { ok, maxPx, casos }
     PC.time(n)       |currentTime − t| del pin n del reel en pantalla, contra 1/fps → { ok, dt, fps, t }
     PC.counts()      contadores rojos + firma del progreso guardado (para comprobar que marcar un punto no cambia nada)
     PC.mounts(on)    paso 3d-2b: PC.mounts(true) empieza a registrar cuándo se monta / desmonta cada pin (.rr-pin y su .rr-pin-drop) en la capa de pines;
                      PC.mounts() devuelve { adds, dels, vivos, porPin: { n: [montajes, desmontajes] }, tipos } y PC.mounts(false) lo apaga.
                      Lo correcto: cada pin se monta una vez al entrar en su ventana y se desmonta una vez al acabar su fundido; tipos solo BUTTON.
     PC.drag(n,dx,dy,opt)  paso 3e: arrastre con dedo simulado de un pin (lupa, movimiento, el foco no se pierde, brochazo con hold: 0); opt { hold, state }
     PC.line(r)       resumen de una línea de cualquiera de los resultados
     PC.mark()        paso 3a: estado de "Marcar punto" en el teléfono (modo, tamaño de la imagen, lista/composer, botón, chip, foco)
     PC.tips()        paso 3a: píxel del archivo bajo la punta de cada pin visible (comparar entre layouts)
     PC.tap(sel,x,y)  paso 3a: toque simulado (pointerType 'touch' + click) en el punto (x, y) del archivo del <img> `sel`
                      (paso 3b: también <video> y <canvas>, con el tamaño del video; x o y fuera de 0–1 = franja vacía)
     PC.reel()        paso 3b: estado de "Pedir cambios" de un reel en el teléfono (modo marcar, object-fit, tamaño, qué partes se ven)
     PC.quota(extra)  paso 3b (desde la v3.157 ya no hay imagen de fotograma; sirve para probar el aviso de almacenamiento lleno): hace fallar localStorage.setItem cuando el valor crece más de `extra` caracteres; PC.quota(null) lo devuelve
     PC.layout()      paso 3c: lista (px o "cajón abierto/cerrado"), botón y punto del cajón, medio, panel, --app-h, innerHeight, foco
     PC.dstage()      paso 3d-3: estado de Diseño en escritorio: modo "Señalar" (marco blanco / aviso / botón), caja junto al punto (visible, texto, lado),
                      zoom (--zs), pines { n, estado, clases, anillo } y puntos del panel; todo en un objeto corto
     PC.boxes(on)     paso 4a: dibuja los recuadros de las etiquetas (assets/detections/*.json) sobre el diseño o el reel que se ve, con RR.mediaMap (así prueba de paso que
                      contain / cover / zoom / modo #canvas casan con el archivo original). Se redibuja solo (zoom, arrastre, reproducción: en un reel usa la muestra más
                      anterior o igual al segundo actual). PC.boxes() o PC.boxes(true) lo enciende y devuelve { src, n, t, muestra, cajas:[{id,label,fuera}] } (fuera = salió de 0–1);
                      PC.boxes(false) lo apaga. Con "#recuadros" en la dirección se enciende solo al cargar (lo hace js/pins.js; sin ese texto la app no lo toca).
     PC.kb(px)        paso 3c: teclado simulado de `px` de alto (falsea visualViewport.height y dispara resize); PC.kb(0) lo quita
   Cálculo "independiente": no usa RR.mediaMap; toma el rect del elemento que se VE (img / video / canvas), su object-fit y el tamaño
   del archivo (naturalWidth o videoWidth; en modo canvas, el del <video> hermano). Supone sin borde ni padding en el medio.
   Creado por el orquestador en el paso 2 (v3.139). Cada paso lo amplía y anota el paso junto a cada función nueva. */
(function () {
  const RR = window.RR;
  const BK = 'pines-check-backup';
  const visible = (el) => !!el && el.offsetWidth > 0 && el.offsetHeight > 0 && getComputedStyle(el).visibility !== 'hidden'
    && getComputedStyle(el).display !== 'none' && getComputedStyle(el).opacity !== '0';
  // paso 3b: un video descargado por RR.videoCache se sirve como blob: → se traduce a su archivo
  const unblob = (u) => { if (!/^blob:/.test(u || '')) return u; const f = Object.values(RR.VIDEOS).find((x) => RR.videoCache.src(x.file) === u); return f ? f.file : u; };
  const path = (u) => { u = unblob(u); try { return new URL(u, location.href).pathname.replace(/^.*?\/(assets\/)/, '$1'); } catch (e) { return u || ''; } };

  // El medio que la capa de pines cubre: sube por los ancestros hasta encontrar img / video / canvas; prefiere el que se ve
  function mediaOf(layer) {
    for (let box = layer.parentElement; box; box = box.parentElement) {
      const all = [...box.querySelectorAll('img[data-rr-media], img, video, canvas')].filter((el) => !layer.contains(el));
      if (!all.length) continue;
      const shown = all.find((el) => el.tagName === 'CANVAS' && visible(el)) || all.find((el) => el.tagName === 'VIDEO' && visible(el))
        || all.find((el) => el.tagName === 'IMG' && visible(el));
      if (!shown) return null;
      const video = shown.tagName === 'CANVAS' ? box.querySelector('video') : shown.tagName === 'VIDEO' ? shown : null;
      const nat = video ? { w: video.videoWidth, h: video.videoHeight } : { w: shown.naturalWidth, h: shown.naturalHeight };
      const src = path(video ? (video.currentSrc || video.getAttribute('src')) : (shown.currentSrc || shown.getAttribute('src')));
      return { el: shown, video, nat, src, kind: shown.tagName.toLowerCase() };
    }
    return null;
  }

  // Contenido del archivo en pantalla (px de cliente), y la parte visible (cover recorta)
  function place(m) {
    const r = m.el.getBoundingClientRect();
    const fit = getComputedStyle(m.el).objectFit || 'fill';
    const k = fit === 'cover' ? Math.max(r.width / m.nat.w, r.height / m.nat.h)
      : fit === 'contain' ? Math.min(r.width / m.nat.w, r.height / m.nat.h) : null;
    const w = k ? m.nat.w * k : r.width, h = k ? m.nat.h * k : r.height;   // object-position: centro (lo único que usa la app)
    return { fit, box: r, left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, w, h };
  }

  // Datos de todos los pines (enviados y sin enviar) por archivo
  function pinData() {
    const st = RR.lastState || {};
    const out = [];
    const push = (pin, state, owner) => pin && out.push({ ...pin, state, owner });
    Object.entries(st.videos || {}).forEach(([k, v]) => (v.comments || []).forEach((c) => push(c.pin, 'sent', k)));
    Object.entries(st.designs || {}).forEach(([k, d]) => (d.comments || []).forEach((c) => push(c.pin, 'sent', k)));
    Object.entries(RR.reelPinDrafts || {}).forEach(([k, d]) => push(d && d.pin, 'new', k));
    Object.entries(RR.designPinDrafts || {}).forEach(([k, d]) => push(d && d.pin, 'new', k));   // paso 3d-3: el borrador es { tok, pin, text }
    return out;
  }

  // paso 4a: capa de recuadros de las etiquetas fijas
  const KIND_COLOR = { person: '#ff3b6b', face: '#ffb400', text: '#00b36b', logo: '#8a3ffc', object: '#0a84ff', ui: '#00a3bf', graphic: '#e8590c', background: '#888' };
  let boxTimer = null, boxLayer = null, boxLast = null;
  const boxOff = () => { clearInterval(boxTimer); boxTimer = null; if (boxLayer) boxLayer.remove(); boxLayer = null; };
  function boxMedia() {
    let best = null, area = 0;
    document.querySelectorAll('img[data-rr-media], video, canvas').forEach((el) => {
      if (!visible(el)) return;
      const r = el.getBoundingClientRect(), a = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
      if (a > area) { area = a; best = el; }
    });
    return best ? mediaOf({ parentElement: best.parentElement, contains: () => false }) : null;
  }
  async function boxDraw() {
    const m = boxMedia();
    if (!boxLayer) { boxLayer = document.createElement('div'); boxLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999'; document.body.appendChild(boxLayer); }
    boxLayer.textContent = '';
    if (!m || !m.nat.w) return (boxLast = { src: null, n: 0 });
    const src = decodeURIComponent(m.src);
    const det = await RR.loadDetections(src);
    const t = m.video ? m.video.currentTime : 0;
    const els = RR.elementsAt(det, t);
    const map = RR.mediaMap(m.el, m.nat);
    const cajas = [];
    if (map) els.forEach((e) => {
      const a = RR.fromMedia(m.el, { x: e.box.x, y: e.box.y }), b = RR.fromMedia(m.el, { x: e.box.x + e.box.w, y: e.box.y + e.box.h });
      const d = document.createElement('div');
      const c = KIND_COLOR[e.kind] || '#0a84ff';
      d.style.cssText = `position:fixed;left:${a.x}px;top:${a.y}px;width:${b.x - a.x}px;height:${b.y - a.y}px;border:2px solid ${c};box-sizing:border-box;border-radius:3px`;
      const l = document.createElement('span');
      l.textContent = e.label + (e.text ? ': ' + e.text : '');
      l.style.cssText = `position:absolute;left:-2px;top:-17px;font:600 10px/14px system-ui;background:${c};color:#fff;padding:0 4px;border-radius:3px;white-space:nowrap`;
      d.appendChild(l); boxLayer.appendChild(d);
      cajas.push({ id: e.id, label: e.label, fuera: e.box.x < 0 || e.box.y < 0 || e.box.x + e.box.w > 1 || e.box.y + e.box.h > 1 });
    });
    const muestra = det && det.samples ? RR.elementsAt({ samples: det.samples.map((x) => ({ ...x, elements: [x.t] })) }, t)[0] : null;
    return (boxLast = { src, n: cajas.length, t: Math.round(t * 1000) / 1000, muestra, modo: m.kind, cajas });
  }

  const PC = {
    async boxes(on) {
      if (on === false) { boxOff(); return 'apagado'; }
      boxOff();
      const r = await boxDraw();
      boxTimer = setInterval(boxDraw, 150);
      return r;
    },
    backup() {
      if (sessionStorage.getItem(BK)) return 'ya había copia (' + sessionStorage.getItem(BK).length + ' car.)';
      const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); }
      sessionStorage.setItem(BK, JSON.stringify(o));
      return 'copia: ' + Object.keys(o).join(', ');
    },
    restore() {
      const raw = sessionStorage.getItem(BK);
      if (!raw) return 'sin copia';
      const o = JSON.parse(raw);
      Object.keys({ ...localStorage }).forEach((k) => { if (!(k in o)) localStorage.removeItem(k); });
      Object.entries(o).forEach(([k, v]) => localStorage.setItem(k, v));
      const same = Object.keys(o).every((k) => localStorage.getItem(k) === o[k]) && localStorage.length === Object.keys(o).length;
      sessionStorage.removeItem(BK);
      return same ? 'restaurado idéntico' : 'restaurado CON DIFERENCIAS';
    },
    check() {
      const data = pinData();
      const casos = [];
      document.querySelectorAll('.rr-pin-layer').forEach((layer) => {
        if (!layer.offsetParent) return;
        const m = mediaOf(layer);
        if (!m || !m.nat.w) return;
        const g = place(m);
        layer.querySelectorAll('.rr-pin').forEach((a) => {
          const n = +a.dataset.pinN, state = a.dataset.pinState === 'new' ? 'new' : 'sent';
          const p = data.find((d) => d.n === n && d.state === state && d.media && path(d.media.src) === m.src);
          const shown = getComputedStyle(a).visibility !== 'hidden';
          const c = { n, state, el: m.kind, fit: g.fit, wPx: Math.round(g.box.width), shown };
          if (!p) { c.err = 'sin datos'; casos.push(c); return; }
          const ex = g.left + p.x * g.w, ey = g.top + p.y * g.h;
          const inside = ex >= g.box.left - 0.5 && ex <= g.box.right + 0.5 && ey >= g.box.top - 0.5 && ey <= g.box.bottom + 0.5;
          const now = m.video ? m.video.currentTime : null;
          const near = p.t == null || state === 'new' || Math.abs(now - p.t) <= (window.RR ? RR.PIN_WINDOW : 1) + 1e-6;
          c.should = inside && near;
          if (p.t != null) c.t = p.t;
          if (shown) {
            const r = a.getBoundingClientRect();
            c.dPx = Math.round(Math.hypot(r.left - ex, r.top - ey) * 100) / 100;
            // mismo píxel del original: la punta en pantalla, de vuelta a píxeles del archivo
            const fx = Math.floor(((r.left - g.left) / g.w) * m.nat.w), fy = Math.floor(((r.top - g.top) / g.h) * m.nat.h);
            c.samePx = Math.abs(fx - Math.floor(p.x * m.nat.w)) <= 1 && Math.abs(fy - Math.floor(p.y * m.nat.h)) <= 1;
          }
          casos.push(c);
        });
      });
      const bad = casos.filter((c) => c.err || c.shown !== c.should || (c.shown && (c.dPx > 1 || !c.samePx)));
      return { ok: casos.length > 0 && !bad.length, maxPx: Math.max(0, ...casos.map((c) => c.dPx || 0)), n: casos.length, casos, bad };
    },
    time(n) {
      // paso 3b: el video de la capa de pines visible de más arriba (en el teléfono hay dos: pantalla de atrás y de encima)
      const layers = [...document.querySelectorAll('.rr-pin-layer')].filter((l) => l.offsetParent).map(mediaOf).filter((m) => m && m.video);
      const v = (layers.length && layers[layers.length - 1].video) || [...document.querySelectorAll('video')].find((x) => x.closest('.rr-reel-box') && (visible(x) || x.closest('.rr-reel-box').querySelector('canvas')))
        || document.querySelector('video');
      const src = path(v.currentSrc || v.getAttribute('src'));
      const p = pinData().find((d) => d.n === n && d.t != null && path(d.media.src) === src);
      if (!p) return { ok: false, err: 'pin ' + n + ' no encontrado en ' + src };
      const fps = (Object.values(RR.VIDEOS).find((x) => x.file === src) || {}).fps || 30;
      const dt = Math.abs(v.currentTime - p.t);
      return { ok: dt < 1 / fps && v.paused, dt: Math.round(dt * 1e4) / 1e4, fps, t: p.t, paused: v.paused };
    },
    counts() {
      const st = RR.lastState;
      const raw = localStorage.getItem(Object.keys({ ...localStorage }).find((k) => k.startsWith('rr-prototype-v1')) || '') || '';
      let h = 0; for (let i = 0; i < raw.length; i++) h = (h * 31 + raw.charCodeAt(i)) | 0;
      const dots = [...document.querySelectorAll('[class*="dot"], [class*="badge"]')].filter(visible).length;
      return { reels: RR.reelsPending(st), designs: RR.designsPending(st), dotsVisibles: dots, guardado: raw.length + ':' + h };
    },
    // paso 3a: ¿está activo "Marcar punto" en el teléfono? tamaño de la imagen y qué partes se ven
    mark() {
      const st = document.querySelector('.rr-dmodal .rr-dc-stage');
      const m = st && st.closest('.rr-dmodal');
      if (!m) return { abierto: false };
      const img = m.querySelector('.rr-dc-stage img');
      const r = img && img.getBoundingClientRect();
      return { abierto: true, marcando: m.classList.contains('is-marking'), img: r ? Math.round(r.width) + '×' + Math.round(r.height) : null,
        lista: visible(m.querySelector('.rr-dc-list')), composer: visible(m.querySelector('.rr-dc-composer')),
        boton: [...m.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Marcar punto'),
        chip: (m.querySelector('.rr-pin-chip') || {}).textContent || null, foco: document.activeElement && document.activeElement.tagName };
    },
    // paso 3a: píxel del archivo bajo la punta de cada pin visible ({ 'n*': 'fx,fy' }); dos llamadas en layouts distintos deben coincidir
    tips() {
      const out = {};
      document.querySelectorAll('.rr-pin-layer').forEach((layer) => {
        const m = layer.offsetParent && mediaOf(layer);
        if (!m || !m.nat.w) return;
        const g = place(m);
        layer.querySelectorAll('.rr-pin').forEach((a) => {
          if (getComputedStyle(a).visibility === 'hidden') return;
          const r = a.getBoundingClientRect();
          out[a.dataset.pinN + (a.dataset.pinState === 'new' ? '*' : '')] = Math.floor(((r.left - g.left) / g.w) * m.nat.w) + ',' + Math.floor(((r.top - g.top) / g.h) * m.nat.h);
        });
      });
      return out;
    },
    // paso 3a: toque simulado en (fx, fy) del archivo (0–1) del medio visible en `sel`: pointerdown/up con pointerType 'touch' + click.
    // pointerId 1 (el del ratón en Chrome, siempre activo): con un id inventado, setPointerCapture de SwipeImage lanza un error
    tap(sel, fx, fy) {
      const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
      const vid = el.tagName === 'VIDEO' ? el : el.tagName === 'CANVAS' ? el.parentElement.querySelector('video') : null;   // paso 3b
      const g = place({ el, nat: vid ? { w: vid.videoWidth, h: vid.videoHeight } : { w: el.naturalWidth, h: el.naturalHeight } });
      const x = g.left + fx * g.w, y = g.top + fy * g.h;
      const target = document.elementFromPoint(x, y) || el;
      const o = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 };
      target.dispatchEvent(new PointerEvent('pointerdown', { ...o, buttons: 1 }));
      target.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 }));
      target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y }));
      return { x: Math.round(x), y: Math.round(y), target: target.tagName + '.' + String(target.className).slice(0, 40) };
    },
    // paso 3b: "Pedir cambios" de un reel en el teléfono
    reel() {
      const root = [...document.querySelectorAll('.rr-cs-part')].map((p) => p.parentElement).find(Boolean);
      if (!root) return { abierto: false };
      const v = [...root.querySelectorAll('video')][0];
      const c = root.querySelector('canvas');
      const shown = c && visible(c) ? c : v;
      const box = shown.parentElement.getBoundingClientRect();
      const btn = (txt) => [...root.querySelectorAll('button')].some((b) => visible(b) && (b.textContent.trim() === txt || b.getAttribute('aria-label') === txt));
      return { abierto: true, marcando: root.classList.contains('is-marking'), el: shown.tagName.toLowerCase(), fit: getComputedStyle(shown).objectFit,
        caja: Math.round(box.width) + '×' + Math.round(box.height), video: v.videoWidth + '×' + v.videoHeight, pausado: v.paused, t: Math.round(v.currentTime * 1000) / 1000,
        resto: visible(root.querySelector('[data-rr-composer]')), barra: visible(root.querySelector('.scrubber')),
        play: btn('Reproducir') || btn('Pausar'), marcar: btn('Marcar punto'), cancelar: btn('Cancelar'),
        chip: (root.querySelector('.rr-pin-chip') || {}).textContent || null, foco: document.activeElement && document.activeElement.tagName };
    },
    // paso 3b: simula la cuota llena. PC.quota(2000): falla todo setItem que crezca más de 2000 car. sobre el último guardado bueno
    quota(extra) {
      if (!PC._set) PC._set = Storage.prototype.setItem;
      if (extra == null) { Storage.prototype.setItem = PC._set; delete PC._set; return 'setItem normal'; }
      const orig = PC._set;
      let base = 0;
      Object.keys({ ...localStorage }).forEach((k) => { if (k.startsWith('rr-prototype')) base = localStorage.getItem(k).length; });
      Storage.prototype.setItem = function (k, val) {
        if (String(k).startsWith('rr-prototype') && String(val).length > base + extra) throw new DOMException('quota (simulada)', 'QuotaExceededError');
        orig.call(this, k, val);
        if (String(k).startsWith('rr-prototype')) base = String(val).length;
      };
      return 'setItem falla por encima de ' + (base + extra) + ' car.';
    },
    // paso 3c: anchos de la lista (columna, o "cajón abierto/cerrado"), del medio que se ve (img / video / canvas) y del panel;
    // --app-h, innerHeight y el foco. Sirve para medir antes y después y con el teclado simulado (PC.kb).
    layout() {
      const W = (el) => (el ? Math.round(el.getBoundingClientRect().width) : 0);
      const col = document.querySelector('.rr-side-col');
      const media = [...document.querySelectorAll('.rr-stage img, .rr-stage video, .rr-stage canvas, .rr-dstage img')].filter(visible)[0];
      const r = media ? media.getBoundingClientRect() : null;
      return { ancho: innerWidth, lista: !col ? 'no hay' : col.classList.contains('is-drawer') ? (col.classList.contains('is-open') ? 'cajón abierto' : 'cajón cerrado') : W(col) + 'px',
        boton: !!document.querySelector('.rr-side-open'), punto: (document.querySelector('.rr-side-open .rr-dot') || {}).textContent ?? null,
        medio: r ? Math.round(r.width) + '×' + Math.round(r.height) : null, panel: W(document.querySelector('.rr-panel-wrap')),
        appH: getComputedStyle(document.documentElement).getPropertyValue('--app-h') || '(sin fijar)', innerHeight, shell: Math.round(document.querySelector('.app-shell').getBoundingClientRect().height),
        foco: document.activeElement && document.activeElement.tagName };
    },
    // paso 3c: teclado simulado. El navegador integrado no abre uno: se falsea visualViewport.height (px = alto del teclado)
    // y se dispara su evento resize, como hace Safari. PC.kb(0) lo quita.
    kb(px) {
      const vv = window.visualViewport;
      if (!PC._vvH) PC._vvH = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(vv), 'height');
      if (!px) delete vv.height;
      else Object.defineProperty(vv, 'height', { configurable: true, get: () => window.innerHeight - px });
      vv.dispatchEvent(new Event('resize'));
      return PC.layout();
    },
    dstage() {
      const img = document.querySelector('.rr-dstage img[data-rr-media]');
      const box = document.querySelector('.rr-dstage .rr-ctx');
      const btn = document.querySelector('.rr-aim-btn');
      const pins = [...document.querySelectorAll('.rr-dstage .rr-pin')].map((a) => ({ n: +a.dataset.pinN, st: a.dataset.pinState, cls: a.className.replace(/rr-pin\s?/, ''), vis: a.style.visibility !== 'hidden',
        ring: getComputedStyle(a.querySelector('.rr-pin-drop')).boxShadow !== 'none' }));
      const badges = [...document.querySelectorAll('.rr-panel .rr-pin-badge')].map((b) => b.className.replace(/.*(is-on|is-hover).*/, '$1').replace(/^rr-.*$/, ''));
      return { aiming: !!(img && img.classList.contains('is-aiming')), banner: !!document.querySelector('.rr-dstage .rr-aim-banner'), btn: btn ? btn.getAttribute('aria-pressed') : null,
        zs: img ? img.style.getPropertyValue('--zs') : null, box: box ? { vis: getComputedStyle(box).visibility !== 'hidden', side: box.dataset.side, text: box.querySelector('textarea').value, w: box.offsetWidth } : null,
        pins, badges, hint: !!document.querySelector('.rr-pin-hint') };
    },
    mounts(on) {
      if (on === true) {
        PC._mlog = [];
        if (PC._mob) PC._mob.disconnect();
        const layer = document.querySelector('.rr-pin-layer');
        if (!layer) return 'no hay capa de pines';
        const pn = (n) => (n.dataset && n.dataset.pinN) || (n.closest && n.closest('.rr-pin') && n.closest('.rr-pin').dataset.pinN) || '?';
        PC._mob = new MutationObserver((ms) => ms.forEach((m) => [['add', m.addedNodes], ['del', m.removedNodes]].forEach(([k, ns]) => ns.forEach((n) => {
          if (n.nodeType !== 1) return;
          if (n.classList.contains('rr-pin')) PC._mlog.push([k, 'PIN', n.dataset.pinN]);
          [n, ...n.querySelectorAll('.rr-pin-drop')].filter((e) => e.classList.contains('rr-pin-drop')).forEach((e) => PC._mlog.push([k, e.tagName, pn(m.target.closest ? m.target : n)]));
        }))));
        PC._mob.observe(layer, { childList: true, subtree: true });
        return 'registrando';
      }
      if (on === false) { if (PC._mob) PC._mob.disconnect(); PC._mob = null; return 'apagado'; }
      const log = PC._mlog || [], porPin = {}, tipos = {};
      log.filter((e) => e[1] === 'PIN').forEach((e) => { const r = porPin[e[2]] || (porPin[e[2]] = [0, 0]); r[e[0] === 'add' ? 0 : 1]++; });
      log.filter((e) => e[1] !== 'PIN').forEach((e) => { tipos[e[1]] = (tipos[e[1]] || 0) + 1; });
      return { adds: log.filter((e) => e[0] === 'add' && e[1] === 'PIN').length, dels: log.filter((e) => e[0] === 'del' && e[1] === 'PIN').length, vivos: document.querySelectorAll('.rr-pin').length, porPin, tipos };
    },
    async drag(n, dx, dy, opt) {
      // paso 3e: arrastra con un dedo simulado (pointerType 'touch') el pin n visible, dx / dy px en pantalla.
      // opt.hold = ms quieto antes de mover (por defecto 300; 0 = brochazo rápido, el pin no debe moverse); opt.state = 'new' | 'sent' (por defecto el primero que haya).
      // → { movido, lupaVista (la lupa estuvo encendida a mitad del arrastre), lupaApagada (se apagó al soltar), dPx (cuánto se movió la punta), kb (el texto conserva el foco) }
      const o = opt || {};
      const a = [...document.querySelectorAll('.rr-pin-layer .rr-pin')].find((x) => x.offsetParent !== null && +x.dataset.pinN === n && (!o.state || x.dataset.pinState === o.state));
      if (!a) return { err: 'pin ' + n + ' no encontrado' };
      const b = a.querySelector('.rr-pin-drop'), r = b.getBoundingClientRect(), t0 = a.getBoundingClientRect();
      const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
      const ev = (type, x, y) => b.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: type === 'pointerup' ? 0 : 1 }));
      const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
      const lp = a.closest('.rr-pin-layer').querySelector('.rr-loupe');
      const had = document.activeElement;
      ev('pointerdown', x0, y0);
      const hold = o.hold === undefined ? 300 : o.hold;   // desde la v3.159 el dedo solo arrastra tras 250 ms quieto: hold: 0 = brochazo (no debe mover nada)
      if (hold) await wait(hold);
      let lupa = !!(lp && lp.classList.contains('is-on'));
      for (let i = 1; i <= 6; i++) { ev('pointermove', x0 + (dx * i) / 6, y0 + (dy * i) / 6); await wait(16); if (i === 3 && lp) lupa = lupa || lp.classList.contains('is-on'); }
      ev('pointerup', x0 + dx, y0 + dy);
      await wait(60);
      const t1 = a.getBoundingClientRect();
      return { movido: Math.abs(t1.left - t0.left) > 1 || Math.abs(t1.top - t0.top) > 1, lupaVista: lupa, lupaApagada: !(lp && lp.classList.contains('is-on')),
        dPx: Math.round(Math.hypot(t1.left - t0.left, t1.top - t0.top)), foco: had === document.activeElement };
    },
    line(r) {
      if (!r) return 'sin resultado';
      if (r.casos && !r.n) return 'sin pines en pantalla (correcto si ninguno está a ±0,5 s ni sin enviar)';
      if (r.casos) return (r.ok ? 'OK' : 'FALLA') + ` · ${r.n} pines · maxPx ${r.maxPx} · ` + r.casos.map((c) => `#${c.n}${c.state === 'new' ? '*' : ''} ${c.el}/${c.fit} ${c.wPx}px ${c.shown ? 'vis ' + c.dPx + (c.samePx ? '' : ' !px') : 'oculto'}${c.shown !== c.should ? ' !vis' : ''}${c.err ? ' ' + c.err : ''}`).join('; ');
      return JSON.stringify(r);
    },
  };
  window.PC = PC;
})();
