"""Vectoriza el logo (JPG de 640 px) a trazos SVG en src/data/logo.json: rombo, "Refugio" y "Amaicha".
Uso: python scripts/trace-logo.py "../refugio-amaicha/logo/logo-refugio-amaicha.jpg"   (Pillow, numpy, contourpy)
"""
import json, sys
import numpy as np
from contourpy import contour_generator
from PIL import Image, ImageFilter

im = Image.open(sys.argv[1]).convert("L")
S = 3
im = im.resize((im.width * S, im.height * S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
g = np.asarray(im).astype(float)


def simplify(p, eps):  # Douglas-Peucker
    if len(p) < 3:
        return p
    a, b = p[0], p[-1]
    d = b - a
    n = np.hypot(*d)
    dist = np.abs(d[0] * (p[:, 1] - a[1]) - d[1] * (p[:, 0] - a[0])) / n if n > 1e-9 else np.hypot(*(p - a).T)
    i = int(dist.argmax())
    if dist[i] <= eps:
        return np.array([a, b])
    return np.vstack([simplify(p[: i + 1], eps)[:-1], simplify(p[i:], eps)])


def trace(top, bottom):
    part = g[top * S : bottom * S]
    dark, light = np.percentile(part, 0.5), np.median(g)
    out, pts = [], []
    for line in contour_generator(z=part).lines((dark + light) / 2):
        if len(line) < 30:
            continue
        half = len(line) // 2
        p = np.vstack([simplify(line[: half + 1], 0.9)[:-1], simplify(line[half:], 0.9)])[:-1] / S
        p[:, 1] += top
        pts.append(p)
    allp = np.vstack(pts)
    x0, y0 = allp.min(0)
    w, h = allp.max(0) - (x0, y0)
    for p in pts:  # curvas por los puntos medios: bordes suaves, como hechos a mano
        p = p - (x0, y0)
        mid = (p + np.roll(p, -1, 0)) / 2
        d = f"M{mid[-1][0]:.1f} {mid[-1][1]:.1f}" + "".join(f"Q{a[0]:.1f} {a[1]:.1f} {m[0]:.1f} {m[1]:.1f}" for a, m in zip(p, mid))
        out.append(d + "Z")
    return {"box": [round(float(w), 1), round(float(h), 1)], "at": [round(float(x0), 1), round(float(y0), 1)], "d": "".join(out)}


logo = {"refugio": trace(110, 178), "rombo": trace(180, 425), "amaicha": trace(430, 520)}
json.dump(logo, open("src/data/logo.json", "w"), indent=1)
print({k: (v["box"], v["at"], len(v["d"])) for k, v in logo.items()})
