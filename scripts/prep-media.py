"""Genera public/img y src/data/photo-sizes.json desde la carpeta del cliente.
Uso: python scripts/prep-media.py "../refugio-amaicha"   (necesita Pillow y numpy)
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "../refugio-amaicha")
OUT = Path("public/img")
OUT.mkdir(parents=True, exist_ok=True)
sizes = {}


def save(im, name, quality=84):
    im.save(OUT / f"{name}.webp", quality=quality, method=6)
    sizes[name] = {"w": im.width, "h": im.height}


# Algunas capturas del catálogo traen un filo negro arriba o abajo: (arriba, abajo).
TRIM = {"casa-2-01": (0, 14), "casa-3-02": (6, 0), "casa-5-02": (8, 0), "exterior-02": (0, 8), "portada-05": (0, 4)}
SKIP = {"logo-refugio-amaicha", "portada-01"}
for file in sorted(SRC.rglob("*.jpg")):
    if file.stem in SKIP:
        continue
    im = Image.open(file).convert("RGB")
    top, bottom = TRIM.get(file.stem, (0, 0))
    save(im.crop((0, top, im.width, im.height - bottom)), file.stem)

# portada-01 muestra dos autos con la patente a la vista. No se publica entera: la ficha usa un recorte sin
# la cochera, y la portada usa la parte de arriba (termina antes de los autos) con el cielo transparente.
front = Image.open(SRC / "portada/portada-01.jpg").convert("RGB")
save(front.crop((0, 0, 930, 1204)), "frente")

scene = front.crop((0, 0, 1600, 792))
a = np.asarray(scene).astype(float)
r, b = a[..., 0], a[..., 2]
sky = np.clip((b - 222) / 22, 0, 1) * np.clip((b - r - 22) / 18, 0, 1)
# A la izquierda, detrás del balcón, el cielo está casi quemado: el umbral es más bajo.
left = np.clip((b - 232) / 14, 0, 1) * np.clip((b - r - 8) / 10, 0, 1)
sky[:560, :182] = np.maximum(sky, left)[:560, :182]
sky[655:] = 0
# La chapa del techo refleja el cielo: su borde se marca a mano para que no se perfore.
roof = Image.new("L", scene.size, 0)
ImageDraw.Draw(roof).polygon([(97, 166), (262, 78), (300, 62), (562, 32), (659, 25), (916, 266), (941, 264), (1069, 408), (1060, 640), (185, 560), (185, 210)], fill=255)
house = np.asarray(roof.filter(ImageFilter.GaussianBlur(0.8))) / 255
alpha = np.asarray(Image.fromarray(((1 - sky) * 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))) / 255.0
alpha = np.clip((alpha - 0.16) / 0.68, 0, 1)
# Detrás de la malla del balcón también hay cielo: ahí manda el color y no el contorno.
house[270:560, :190] = 0
alpha = np.maximum(alpha, house)
# Las hojas de arriba a la izquierda se cortan con la foto: se desvanecen antes del borde.
alpha[:70, :285] *= np.linspace(0, 1, 70)[:, None]
alpha[:34, 285:480] *= np.linspace(0, 1, 34)[:, None]
# En los píxeles de borde se quita el celeste que quedó mezclado.
sky_color = np.where(np.arange(1600)[None, :, None] < 182, [218.0, 249.0, 255.0], [174.0, 210.0, 255.0])
k = np.clip(alpha, 0.25, 1)[..., None]
clean = np.clip((a - (1 - k) * sky_color) / k, 0, 255)
scene = Image.fromarray(np.dstack([clean, alpha * 255]).round().astype("uint8"), "RGBA")
save(scene, "casa-cielo", 88)

Path("src/data/photo-sizes.json").write_text(json.dumps(sizes, indent=1) + "\n", encoding="utf8")
print(len(sizes), "fotos")
