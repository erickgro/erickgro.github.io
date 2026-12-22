/* =====================================================================
   PORTFOLIO DEMO — NOT A PRODUCT FEATURE.
   This file exists only so the designer can record a short video for their portfolio. It is loaded ONLY when the address has `#demo`
   (hook in js/pins.js). It is not part of the client's product and must not be ported: when copying features from this prototype to
   another project, SKIP this file, its hooks (`grep -rn PORTFOLIO-DEMO`), its styles (css/theme.css, block "PORTFOLIO DEMO") and
   assets/detections/. Do not take it as a reference for how the product should choose elements.
   To delete the demo: remove this file, that CSS block, the hooks and assets/detections/ (list in AGENTS.md, "Portfolio demo").

   What it does (desktop layout, mouse only): while "Señalar en el diseño / en el video" is on, the element under the mouse gets a box and its
   name; the click places the usual pin (RR.PinLayer, RR.PointBox, the drafts of js/pins.js: nothing is copied) and the pin stores
   `element: { id, label, box }`. A selected / hovered / new pin shows its element's box. The data is the format of DECISIONS.md §9,
   one JSON per media in assets/detections/. New videos: add their JSON in the same format; nothing here changes.
   ===================================================================== */
(function () {
  const { useRef, useEffect } = React;
  const { html } = RR;

  /* The demo's two reels take Monday and Tuesday of the week to review, with no sample progress of their own (the seed there belongs to reels 1 and 2).
     Runs before the store builds its first state; this file is only loaded with `#demo`, so without it none of their files is requested.
     Their detections are in assets/detections/ and their scrubber thumbnails in assets/miniaturas/, like every reel. */
  RR.VIDEOS[7] = { title: '¿Por qué el postre sí cabe?', scriptName: 'El postre y las neuronas', file: 'assets/video/PB-01-v9.mp4', poster: 'assets/posters/PB-01-v9.jpg', fps: 30, guion: 'assets/guiones/PB-01-v9.txt' };
  RR.VIDEOS[8] = { title: '¿Tu agua sabe a alberca?', scriptName: 'El punto exacto del cloro', file: 'assets/video/STN-1207-v2.mp4', poster: 'assets/posters/STN-1207-v2.jpg', fps: 24, guion: 'assets/guiones/STN-1207-v2.txt' };
  const toReview = RR.WEEKS.find((w) => w.id === 'w48');
  if (toReview) { toReview.videos[0] = 7; toReview.videos[1] = 8; }
  delete RR.SEED['w48-0'];
  delete RR.SEED['w48-1'];

  const area = (e) => e.box.w * e.box.h;
  const inside = (e, p) => p.x >= e.box.x && p.x <= e.box.x + e.box.w && p.y >= e.box.y && p.y <= e.box.y + e.box.h;
  /* the smallest box that holds the point; a `background` only when nothing else does */
  const elementAtPoint = (list, p) => {
    const hit = list.filter((e) => inside(e, p));
    const real = hit.filter((e) => e.kind !== 'background');
    const pool = real.length ? real : hit;
    return pool.sort((a, b) => area(a) - area(b))[0] || null;
  };
  const elementsNow = (src, t) => RR.elementsAt(RR.detectionsFor(src), t);

  RR.demo = {
    // element under a click (file coordinates `at`), or null: it goes to the pin as `element`
    pick(src, t, at) {
      RR.loadDetections(src);
      const e = elementAtPoint(elementsNow(src, t), at);
      return e ? { id: e.id, label: e.label, box: { ...e.box } } : null;
    },
    // " · Logo" after "Punto 1" in the box next to the point
    suffix: (pin) => (pin && pin.element ? ' · ' + pin.element.label : ''),
  };

  /* The boxes. Drawn straight on two elements every frame while something can show (the stage zooms, drags and plays, and the pins layer
     measures the same way), so React does not re-render. props:
       src, getMedia, getNatural (optional, the Samsung canvas), clipRef, getT (reel: current second),
       hover (the mouse may outline elements: a reel that is paused), selN, hoverN, sent (the comments with a pin), draft (the point not sent yet: { pin } or null). */
  RR.DemoLayer = function DemoLayer(props) {
    const rootRef = useRef(null), aimBox = useRef(null), pinBox = useRef(null);
    const live = useRef(props);
    live.current = props;
    const mouse = useRef(null);
    useEffect(() => { RR.loadDetections(props.src); }, [props.src]);
    useEffect(() => {
      const mv = (e) => { mouse.current = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null; };
      window.addEventListener('pointermove', mv, true);
      let raf = 0;
      const put = (box, rect, label, clip, origin) => {
        if (!rect) { box.style.display = 'none'; return; }
        const l = Math.max(rect.l, clip.left), t = Math.max(rect.t, clip.top), r = Math.min(rect.r, clip.right), b = Math.min(rect.b, clip.bottom);
        if (r - l < 2 || b - t < 2) { box.style.display = 'none'; return; }
        box.style.display = 'block';
        box.style.transform = `translate(${l - origin.left}px, ${t - origin.top}px)`;
        box.style.width = (r - l) + 'px'; box.style.height = (b - t) + 'px';
        box.firstChild.textContent = label;
        box.classList.toggle('is-low', t - origin.top < 26);
      };
      const frame = () => {
        raf = requestAnimationFrame(frame);
        const p = live.current, root = rootRef.current;
        if (!root) return;
        const el = p.getMedia(), nat = p.getNatural ? p.getNatural() : undefined;
        const map = el && !(p.getNatural && !nat) ? RR.mediaMap(el, nat || undefined) : null;
        const origin = root.getBoundingClientRect();
        const cr = p.clipRef && p.clipRef.current ? p.clipRef.current.getBoundingClientRect() : null;
        const vis = map ? map.visible : null;
        const clip = map ? { left: Math.max(vis.left, cr ? cr.left : -1e9), top: Math.max(vis.top, cr ? cr.top : -1e9), right: Math.min(vis.right, cr ? cr.right : 1e9), bottom: Math.min(vis.bottom, cr ? cr.bottom : 1e9) } : null;
        const toRect = (b) => { const a = map.fromMedia({ x: b.x, y: b.y }), z = map.fromMedia({ x: b.x + b.w, y: b.y + b.h }); return { l: a.x, t: a.y, r: z.x, b: z.y }; };
        const now = p.getT ? p.getT() : 0;
        // 1. the element under the mouse while hovering
        let hov = null;
        if (map && p.hover && mouse.current) {
          const at = map.toMedia(mouse.current.x, mouse.current.y);
          const e = at && elementAtPoint(elementsNow(p.src, now), at);
          if (e) hov = { rect: toRect(e.box), label: e.label };
        }
        put(aimBox.current, hov && hov.rect, hov ? hov.label : '', clip || {}, origin);
        // 2. the element of the point being added, or of the pin that is selected / under the mouse
        let shown = null;
        if (map && !hov) {
          const d = p.draft && p.draft.pin;
          const cand = d ? d : (p.sent || []).map((c) => c.pin).find((q) => q && (q.n === p.selN || q.n === p.hoverN));
          if (cand && cand.element && (cand.t == null || RR.pinNear(cand, now))) shown = { rect: toRect(cand.element.box), label: cand.element.label };
        }
        put(pinBox.current, shown && shown.rect, shown ? shown.label : '', clip || {}, origin);
      };
      raf = requestAnimationFrame(frame);
      return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', mv, true); };
    }, []);
    return html`<div ref=${rootRef} class="rr-demo-layer" aria-hidden="true">
      <div ref=${aimBox} class="rr-demo-box is-aim" style=${{ display: 'none' }}><span class="rr-demo-name"></span></div>
      <div ref=${pinBox} class="rr-demo-box is-pin" style=${{ display: 'none' }}><span class="rr-demo-name"></span></div>
    </div>`;
  };
})();
