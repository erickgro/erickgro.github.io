"""Prueba del cuaderno más nuevo (tools/colab/detecciones-v<versión>.ipynb) SIN modelos (en la Mac, sin GPU): ejecuta sus celdas 2, 4, 6 y 7 con DINO, CLIP y el detector
de texto reemplazados por versiones falsas. Sirve para comprobar todo lo demás (momentos, escenas, movimiento, regla de etiquetas, JSON)
antes de gastar una corrida en Colab. No mide calidad.

Uso (necesita numpy y Pillow, p. ej. en un venv):
  python3 tools/colab/prueba_sin_modelos.py <carpeta con videos/imágenes y sus .elementos.json> <carpeta de salida> [archivo ...]
Después: node tools/validate_detections.js <carpeta de salida> --media <carpeta de entrada>
"""
import json, os, sys, time, types
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
import glob, re
ver = lambda p: [int(x) for x in re.findall(r"\d+", os.path.basename(p))]
nb_path = max(glob.glob(os.path.join(here, "detecciones-v*.ipynb")), key=ver)   # la versión más alta
print("cuaderno:", os.path.basename(nb_path))
nb = json.load(open(nb_path))
code = ["".join(c["source"]) for c in nb["cells"] if c["cell_type"] == "code"]   # code[0] = celda 1 … code[7] = celda 8
entrada, salida = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
solo = sys.argv[3:]

G = {}
exec(code[1], G)                                    # celda 2: ajustes
G["ENTRADA"], G["SALIDA"] = entrada, salida
exec(code[3], G)                                    # celda 4: utilidades

class Cuda:
    get_device_name = staticmethod(lambda i: "sin GPU (prueba)")
    reset_peak_memory_stats = staticmethod(lambda: None)
    max_memory_allocated = staticmethod(lambda: 0)
G["torch"] = types.SimpleNamespace(cuda=Cuda, __version__="prueba", no_grad=lambda: (lambda f: f))
G["torchvision"] = None
G["dino"] = None                                    # la celda 7 comprueba que la celda 5 se ejecutó
exec(code[5], G)                                    # celda 6: analyze_frame real; abajo se reemplazan los modelos

G["detect_text"] = lambda img: [dict(box=[0.1, 0.8, 0.9, 0.86], kind="text")]
def fake_dino(img, phrases):
    out = [([0.2, 0.2, 0.7, 0.6], 0.5, 0)]                                  # elemento 0 del guion, bien encontrado
    if len(phrases) > 1: out.append(([0.05, 0.05, 0.95, 0.9], 0.4, 1))      # caja grande que DINO llama elemento 1
    return out
def fake_clip(img, boxes, prompts):
    P = np.full((len(boxes), len(prompts)), 0.02)
    P[0, 0] = 0.8                                                            # acuerdo DINO/CLIP → nombre del guion
    if len(boxes) > 1: P[1, 0] = 0.7                                         # desacuerdo → como mucho genérica
    return P / P.sum(1, keepdims=True)
G["dino_boxes"], G["clip_probs"] = fake_dino, fake_clip

G["MEDIA"] = sorted(n for n in os.listdir(entrada) if n.lower().endswith((".mp4", ".mov", ".jpg", ".jpeg", ".png"))
                    and (not solo or n in solo))
exec(code[6], G)                                    # celda 7: procesar
