/* Banco de pruebas del milestone "Pines" (no es parte de la app; no se carga desde index.html).
   Uso en el navegador integrado (consola o javascript_tool):
     await new Promise((ok) => { const s = document.createElement('script'); s.src = 'drafts/pines-check.js?' + Date.now(); s.onload = ok; document.head.appendChild(s); });
     PC.backup()      guarda el localStorage del origen en sessionStorage (sobrevive a recargas en la misma pestaña); no pisa una copia ya hecha
     PC.restore()     lo deja exactamente como estaba (borra claves nuevas) y quita la copia
     PC.check()       todos los pines de la página: punta en pantalla vs cálculo independiente de contain/cover → { ok, maxPx, casos }
     PC.time(n)       |currentTime − t| del pin n del reel en pantalla, contra 1/fps → { ok, dt, fps, t }
     PC.counts()      contadores rojos + firma del progreso guardado (para comprobar que marcar un punto no cambia nada)
     PC.line(r)       resumen de una línea de cualquiera de los resultados
   Cálculo "independiente": no usa RR.mediaMap; toma el rect del elemento que se VE (img / video / canvas), su object-fit y el tamaño
   del archivo (naturalWidth o videoWidth; en modo canvas, el del <video> hermano). Supone sin borde ni padding en el medio.
   CHANGED (paso 2, v3.139): creado por el orquestador. Cada paso lo amplía (anotar el paso junto a cada función nueva). */
(function () {
  const RR = window.RR;
  const BK = 'pines-check-backup';
  const visible = (el) => !!el && el.offsetWidth > 0 && el.offsetHeight > 0 && getComputedStyle(el).visibility !== 'hidden'
    && getComputedStyle(el).display !== 'none' && getComputedStyle(el).opacity !== '0';
  const path = (u) => { try { return new URL(u, location.href).pathname.replace(/^.*?\/(assets\/)/, '$1'); } catch (e) { return u || ''; } };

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
    Object.entries(RR.designPinDrafts || {}).forEach(([k, p]) => push(p, 'new', k));
    return out;
  }

  const PC = {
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
          const near = p.t == null || state === 'new' || Math.abs(now - p.t) <= 0.5 + 1e-6;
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
      const v = [...document.querySelectorAll('video')].find((x) => x.closest('.rr-reel-box') && (visible(x) || x.closest('.rr-reel-box').querySelector('canvas')))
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
    line(r) {
      if (!r) return 'sin resultado';
      if (r.casos && !r.n) return 'sin pines en pantalla (correcto si ninguno está a ±0,5 s ni sin enviar)';
      if (r.casos) return (r.ok ? 'OK' : 'FALLA') + ` · ${r.n} pines · maxPx ${r.maxPx} · ` + r.casos.map((c) => `#${c.n}${c.state === 'new' ? '*' : ''} ${c.el}/${c.fit} ${c.wPx}px ${c.shown ? 'vis ' + c.dPx + (c.samePx ? '' : ' !px') : 'oculto'}${c.shown !== c.should ? ' !vis' : ''}${c.err ? ' ' + c.err : ''}`).join('; ');
      return JSON.stringify(r);
    },
  };
  window.PC = PC;
})();
