# PARCHE 6 · precisión primero (personajes más estrictos): umbrales altos, verificación por tipo, sinónimos, cortes secos de ffmpeg siempre incluidos, cortes pegados = uno solo, más cortes (SIM_TH 0.90).
SIM_TH = 0.90
SCENE_TH = 0.10
if not any(i[0] == "squirrel" for i in VOCAB["5.mp4"]["items"]): VOCAB["5.mp4"]["items"].insert(2, ("squirrel", "Ardilla", "person"))
import glob
for f in glob.glob("/content/salida/*"): os.remove(f)

import torchvision
_warned = set()
def warn_once(k, m):
    if k not in _warned: _warned.add(k); print("AVISO:", m)

MIN_BY_KIND = {"person": 0.30, "face": 0.30, "object": 0.30, "logo": 0.30, "text": 0.30, "background": 0.10}   # precisión primero: sin confianza, sin etiqueta
VERIFY_BY_KIND = {"person": 0.50, "face": 0.50, "object": 0.50, "logo": 0.50, "text": 0.50}
MAX_PER_PHRASE = {"face": 3, "background": 1}   # por defecto 4
NMS_BY_KIND = {"face": 0.3}                      # por defecto 0.5
RANK = {"person": 0, "face": 1, "object": 2, "logo": 2, "text": 2, "background": 3}

# ---------- CLIP: parecido entre fotogramas (cortes) y verificación de cada caja ----------
def clip_emb(img):
    inp = clip_proc(text=["a"], images=img, return_tensors="pt", padding=True).to(dev)
    with torch.no_grad(): e = clip(**inp).image_embeds
    return torch.nn.functional.normalize(e.float(), dim=-1)[0]

def hard_cuts(path, th=0.30):
    # cortes secos: ffmpeg los marca con mucha seguridad (puntaje alto), entran siempre
    r = subprocess.run(["ffmpeg", "-i", path, "-vf", f"select='gt(scene,{th})',showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True)
    return [round(float(x), 3) for x in re.findall(r"pts_time:([\d.]+)", r.stderr) if float(x) > 0.1]

def find_times(path, duration, fps, tmp):
    """Muestras: cada segundo entero + cada corte real. Un corte es un cambio de contenido (CLIP), no movimiento;
    se busca el instante exacto por bisección, así que también encuentra fundidos que ffmpeg no marca."""
    cand = [c for c in scene_cuts(path) if c <= duration]
    ts = sorted(set([float(i) for i in range(int(math.floor(duration + 1e-9)) + 1)] + cand))
    E = {}
    def emb(t):
        k = round(t, 3)
        if k not in E: E[k] = clip_emb(grab(path, k, tmp))
        return E[k]
    sim = lambda a, b: float(emb(a) @ emb(b))
    cuts, prev = [], ts[0]
    for tb in ts[1:]:
        cur = prev
        for _ in range(5):
            if sim(cur, tb) >= SIM_TH: break
            lo, hi = cur, tb
            while hi - lo > 0.5 / fps:
                mid = round((lo + hi) / 2, 3)
                if sim(cur, mid) >= SIM_TH: lo = mid
                else: hi = mid
            cuts.append(round(hi, 3))
            if hi >= tb - 1e-3: break
            cur = hi
        prev = tb
    hard = hard_cuts(path); cuts = cuts + hard
    groups = []
    for c in sorted(cuts):
        if groups and c - groups[-1][-1] < 0.6: groups[-1].append(c)
        else: groups.append([c])
    # corte seco en el grupo: ese instante; fundido (varios cortes pegados): cuando ya se asentó
    cuts = [round(min(h) if (h := [c for c in g if c in hard]) else min(g[-1] + (0.12 if len(g) > 1 else 0), duration), 3) for g in groups]
    out = {float(i): False for i in range(int(math.floor(duration + 1e-9)) + 1)}
    for c in cuts:
        n = float(round(c))
        if abs(c - n) < 0.5 / fps and n in out: out[n] = True
        else: out[c] = True
    return sorted(out.items()), cuts

_TXT = {}
NEG = {"person": ["a picture of food", "a picture of a table or floor", "a picture of a small object", "a close-up picture of candy, nuts or cookies", "a picture of a toy or a decoration"],
       "face": ["a picture of food or candy", "a picture of an object", "a picture of a body without a face"],
       "object": ["a picture of a cartoon character", "a picture of a cartoon face", "a picture of a plain background"],
       "logo": ["a picture of a plain background"], "text": ["a picture of a plain background"]}
def verify(img, cands, items):
    """Se queda solo con las cajas donde CLIP confirma que está lo que dice la etiqueta (frente a las otras frases del mismo tipo y a 'otra cosa')."""
    W, H = img.size; keep = []
    for kind in set(items[c["k"]][2] for c in cands):
        group = [c for c in cands if items[c["k"]][2] == kind]
        if kind == "background" or kind not in NEG: keep += group; continue
        ks = [k for k, it in enumerate(items) if it[2] == kind]
        texts = ["a cartoon picture of " + items[k][0] for k in ks] + NEG[kind]
        crops = []
        for c in group:
            x0, y0, x1, y1 = c["px"]; px, py = 0.08 * (x1 - x0), 0.08 * (y1 - y0)
            crops.append(img.crop((max(0, x0 - px), max(0, y0 - py), min(W, x1 + px), min(H, y1 + py))))
        inp = clip_proc(text=texts, images=crops, return_tensors="pt", padding=True).to(dev)
        with torch.no_grad(): pr = clip(**inp).logits_per_image.softmax(-1).cpu()
        names = [items[k][1] for k in ks] + [None] * len(NEG[kind])
        for c, p in zip(group, pr):
            lab = items[c["k"]][1]
            mine = float(sum(p[i] for i, n in enumerate(names) if n == lab)); top = names[int(p.argmax())]
            if (top == lab and float(p.max()) >= VERIFY_BY_KIND.get(kind, 0.5)) or mine >= 0.6: c["clip"] = mine; keep.append(c)
    return keep

def dino_phrase(img, phrase, floor):
    W, H = img.size
    inp = dino_proc(images=img, text=phrase.lower() + " .", return_tensors="pt").to(dev)
    with torch.no_grad(): out = dino(**inp)
    kw = dict(text_threshold=0.1, target_sizes=[(H, W)])
    try: res = dino_proc.post_process_grounded_object_detection(out, inp.input_ids, threshold=floor, **kw)[0]
    except TypeError: res = dino_proc.post_process_grounded_object_detection(out, inp.input_ids, box_threshold=floor, **kw)[0]
    return res["boxes"].cpu().tolist(), res["scores"].cpu().tolist()

def detect(img, items, ocr, verify_boxes=True):
    W, H = img.size
    cands = []
    for k, (phrase, _, kind) in enumerate(items):
        floor = MIN_BY_KIND.get(kind, MIN_SCORE)
        boxes, scores = dino_phrase(img, phrase, floor)
        g = []
        for b, s in zip(boxes, scores):
            x0, y0, x1, y1 = max(0, b[0]), max(0, b[1]), min(W, b[2]), min(H, b[3])
            if s < floor or x1 - x0 < 4 or y1 - y0 < 4: continue
            if (x1 - x0) * (y1 - y0) > 0.9 * W * H and kind != "background": continue
            g.append(dict(k=k, score=s, px=[x0, y0, x1, y1]))
        if g:
            idx = torchvision.ops.nms(torch.tensor([c["px"] for c in g]), torch.tensor([c["score"] for c in g]), NMS_BY_KIND.get(kind, 0.5)).tolist()
            cands += [g[i] for i in idx][:MAX_PER_PHRASE.get(kind, 4)]
    # misma cosa con dos frases distintas (cajas casi iguales): se queda la de más confianza
    cands.sort(key=lambda c: -c["score"]); kept = []
    for c in cands:
        if all(not (items[c["k"]][2] == items[o["k"]][2] and c["k"] != o["k"] and
                    torchvision.ops.box_iou(torch.tensor([c["px"]]), torch.tensor([o["px"]]))[0, 0] > 0.8) for o in kept): kept.append(c)
    cands = kept
    if verify_boxes and cands:
        cands = verify(img, cands, items)
        # un rostro solo cuenta si está dentro de un personaje
        people = [c["px"] for c in cands if items[c["k"]][2] == "person"]
        if any(it[2] == "person" for it in items):
            inside = lambda p: any(q[0] <= (p[0] + p[2]) / 2 <= q[2] and q[1] <= (p[1] + p[3]) / 2 <= q[3] for q in people)
            cands = [c for c in cands if items[c["k"]][2] != "face" or inside(c["px"])]
    # ajustar al contorno con SAM 2
    if sam is not None and cands:
        try:
            sel = [c for c in cands if items[c["k"]][2] != "background"]
            if sel:
                si = sam_proc(images=img, input_boxes=[[c["px"] for c in sel]], return_tensors="pt").to(dev)
                with torch.no_grad(): so = sam(**si, multimask_output=False)
                masks = sam_proc.post_process_masks(so.pred_masks.cpu(), si["original_sizes"])[0]
                for c, m in zip(sel, masks):
                    m = m.reshape(-1, H, W)[0].numpy().astype(bool)
                    ys, xs = np.where(m)
                    if len(xs):
                        nb = [xs.min(), ys.min(), xs.max() + 1, ys.max() + 1]
                        old = (c["px"][2] - c["px"][0]) * (c["px"][3] - c["px"][1])
                        if (nb[2] - nb[0]) * (nb[3] - nb[1]) >= 0.4 * old: c["px"] = [float(v) for v in nb]
        except Exception as e:
            warn_once("sam", "SAM 2 falló en un fotograma, uso la caja de DINO: " + repr(e)[:200])
    els = []
    for c in cands:
        _, label, kind = items[c["k"]]
        x0, y0, x1, y1 = c["px"]
        box = dict(x=round(x0 / W, 4), y=round(y0 / H, 4), w=round((x1 - x0) / W, 4), h=round((y1 - y0) / H, 4))
        box["w"] = min(box["w"], round(1 - box["x"], 4)); box["h"] = min(box["h"], round(1 - box["y"], 4))
        els.append(dict(label=label, kind=kind, box=box, score=round(c["score"], 3)))
    els.sort(key=lambda e: (RANK.get(e["kind"], 2), -e["score"])); els = els[:MAX_EL]
    if ocr and flo is not None:
        try:
            fi = flo_proc(text="<OCR_WITH_REGION>", images=img, return_tensors="pt").to(dev, torch.float16)
            g = flo.generate(input_ids=fi["input_ids"], pixel_values=fi["pixel_values"], max_new_tokens=256, num_beams=3)
            raw = flo_proc.batch_decode(g, skip_special_tokens=False)[0]
            p = flo_proc.post_process_generation(raw, task="<OCR_WITH_REGION>", image_size=(W, H))["<OCR_WITH_REGION>"]
            lines = [(q, t.replace("</s>", "").replace("<s>", "").strip()) for q, t in zip(p["quad_boxes"], p["labels"])]
            lines = [(q, t) for q, t in lines if sum(ch.isalnum() for ch in t) >= 2]
            if lines:
                xs = [q[i] for q, _ in lines for i in range(0, 8, 2)]; ys = [q[i] for q, _ in lines for i in range(1, 8, 2)]
                x0, y0, x1, y1 = max(0, min(xs)), max(0, min(ys)), min(W, max(xs)), min(H, max(ys))
                if x1 > x0 and y1 > y0:
                    els.append(dict(label="Texto", kind="text", text=" ".join(t for _, t in lines), score=1.0,
                        box=dict(x=round(x0 / W, 4), y=round(y0 / H, 4), w=round(min(x1 - x0, W - x0) / W, 4), h=round(min(y1 - y0, H - y0) / H, 4))))
        except Exception as e:
            warn_once("ocr", "OCR falló en un fotograma: " + repr(e)[:200])
    return els
print("ok")

import platform
os.makedirs("/content/salida", exist_ok=True); os.makedirs("/content/frames", exist_ok=True)
SRC = lambda n: ("assets/video/" if n in VIDEOS else "assets/diseño/") + n
SOURCE = dict(name="grounded-sam2", version=f"{DINO_ID} + {SAM_ID} + {CLIP_ID}" + (f" + {FLO_ID}" if flo else "") + f"; transformers {transformers.__version__}; torch {torch.__version__}")

def process(names):
    LOG = json.load(open("/content/salida/_tiempos.json")) if os.path.exists("/content/salida/_tiempos.json") else {}
    for name in names:
        outp = "/content/salida/" + name.rsplit(".", 1)[0] + ".json"
        if os.path.exists(outp): print("ya hecho:", name); continue
        path = "/content/entrada/" + name; cfg = VOCAB[name]; t0 = time.time(); torch.cuda.reset_peak_memory_stats()
        pr = probe(path); isvid = name in VIDEOS; tmp = f"/content/frames/{name}.png"
        media = dict(src=SRC(name), kind="video" if isvid else "image", width=pr["width"], height=pr["height"])
        if isvid:
            media.update(duration=pr["duration"], fps=pr["fps"])
            times, cuts = find_times(path, pr["duration"], pr["fps"], tmp); tr = Tracker(); samples = []
            print(f"{name}: {len(times)} muestras, {len(cuts)} cortes {cuts}  ({round(time.time() - t0)} s buscando cortes)")
            for t, is_cut in times:
                if is_cut: tr.reset()
                els = tr.assign(t, detect(grab(path, t, tmp), cfg["items"], cfg["ocr"]))
                smp = dict(t=t, elements=[dict(id=e.pop("id"), **e) for e in els])
                if is_cut: smp["scene"] = True
                samples.append(smp)
            body = dict(samples=samples); n_el = sum(len(s["elements"]) for s in samples) / len(samples)
        else:
            els = detect(Image.open(path).convert("RGB"), cfg["items"], False, verify_boxes=False); seen = {}
            for e in els:
                b = slug(e["label"]); seen[b] = seen.get(b, 0) + 1; e["id"] = b if seen[b] == 1 else f"{b}-{seen[b]}"
            body = dict(elements=[dict(id=e.pop("id"), **e) for e in els]); n_el = len(els)
        doc = dict(schema=1, media=media, source=SOURCE, createdAt=datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), **body)
        json.dump(doc, open(outp, "w"), ensure_ascii=False, separators=(",", ":"))
        LOG[name] = dict(segundos=round(time.time() - t0, 1), elem_por_muestra=round(n_el, 1), mem_pico_GB=round(torch.cuda.max_memory_allocated() / 1e9, 2),
                         kb=round(os.path.getsize(outp) / 1024, 1), gpu=torch.cuda.get_device_name(0))
        json.dump(LOG, open("/content/salida/_tiempos.json", "w"), indent=1)
        print("listo", name, LOG[name])

process(SOLO or list(VOCAB))
