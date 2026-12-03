"""Recorta una hoja de ilustraciones (generada con IA en el estilo de references/ilustracion.md) en un PNG por dibujo.

La hoja es una rejilla de celdas con el dibujo y su nombre escrito abajo a la derecha (se borra solo).
Uso: python3 scripts/cortar_hoja.py hoja.webp assets/ilustraciones --ancho 240 --filas 0,200,370,541,714,896 \
        --nombres pensativo,contento,...      (orden de lectura: izquierda→derecha, arriba→abajo)
Requiere numpy, scipy y Pillow. El fondo se pasa a blanco para fundirse con el papel (multiply) y se escala x3.
"""
import argparse, numpy as np
from PIL import Image
from scipy import ndimage as nd
ap = argparse.ArgumentParser()
ap.add_argument("hoja"); ap.add_argument("salida")
ap.add_argument("--ancho", type=int, default=240, help="ancho de columna en px")
ap.add_argument("--filas", default="0,200,370,541,714,896", help="bordes horizontales de las filas en px")
ap.add_argument("--nombres", required=True)
arg = ap.parse_args()
im = Image.open(arg.hoja).convert("RGB"); a = np.asarray(im).astype(int)
out = arg.salida
bg = np.median(np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3)]), 0)  # color del fondo
fg = np.abs(a - bg).max(2) > 22
NOMBRES = arg.nombres.split(",")
filas = [int(v) for v in arg.filas.split(",")]
CW = arg.ancho
COLS = a.shape[1] // CW
# etiquetas: palabras pequeñas abajo a la derecha de cada celda
dil = nd.binary_dilation(fg, np.ones((3, 9)))
lab, n = nd.label(dil)
limpio = fg.copy()
for k, sl in enumerate(nd.find_objects(lab), 1):
    h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
    relx = sl[1].start % CW
    fila_bottom = min(f for f in filas[1:] if f >= sl[0].stop - 1)
    if h <= 20 and 12 <= w <= 120 and relx > 105 and fila_bottom - sl[0].stop < 22:
        limpio[sl] &= ~(lab[sl] == k)
l2, n2 = nd.label(nd.binary_dilation(limpio, np.ones((3, 3))))
objs = nd.find_objects(l2)
coms = nd.center_of_mass(limpio, l2, range(1, n2 + 1))
areas = nd.sum(limpio, l2, range(1, n2 + 1))
def celda(cy, cx):
    r = max(i for i in range(len(filas) - 1) if filas[i] <= cy)
    return r * COLS + int(cx // CW)
asig = {}
for j, ((cy, cx), ar) in enumerate(zip(coms, areas), 1):
    if ar >= 12:
        asig.setdefault(celda(cy, cx), []).append(j)
for i, nombre in enumerate(NOMBRES):
    keep = np.isin(l2, asig[i]) & limpio
    ys, xs = np.where(keep)
    t, b, l, rr = ys.min(), ys.max(), xs.min(), xs.max()
    y0 = x0 = 0
    y1, x1 = a.shape[:2]
    p = 6
    t, b, l, rr = max(0, t - p), min(y1 - y0, b + p + 1), max(0, l - p), min(x1 - x0, rr + p + 1)
    crop = a[y0 + t:y0 + b, x0 + l:x0 + rr].copy()
    # quita restos de etiqueta dentro del recorte: lo que no es dibujo pasa a fondo
    kk = keep[t:b, l:rr]
    halo = nd.binary_dilation(kk, np.ones((5, 5)))
    crop[~halo] = bg
    crop = np.clip(crop * 255.0 / bg, 0, 255).astype(np.uint8)  # fondo → blanco (se funde con multiply)
    img = Image.fromarray(crop)
    k = 3
    img = img.resize((img.width * k, img.height * k), Image.LANCZOS)
    img.save(f"{out}/{nombre}.png", optimize=True)
    print(nombre, img.size)
