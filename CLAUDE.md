@AGENTS.md

# Refugio Amaicha

Datos, deploy y estructura: `README.md`. Lo que falta confirmar con el cliente: `PENDIENTES.md`.

## Tamaños y responsive

**Ninguna página se da por terminada sin pasar la verificación de abajo. No se agregan tamaños sueltos fuera de los tokens.**

### Tokens (única fuente: `:root` en `src/app/globals.css`)

| Token | Valor | Uso |
|---|---|---|
| `--h1` | `clamp(2.5rem, 2.05rem + 2vw, 4.5rem)` | Título de página |
| `--h2` | `clamp(1.75rem, 1.53rem + 1vw, 2.75rem)` | Título de sección, cita |
| `--h3` | `clamp(1.375rem, 1.29rem + .4vw, 1.75rem)` | Nombre de casa, subtítulos |
| `--bajada` | `clamp(1.0625rem, 1rem + .25vw, 1.25rem)` | Bajadas, títulos chicos |
| `--texto` | `clamp(1rem, .98rem + .1vw, 1.0625rem)` | Todo lo demás. Nunca menos de 16 px |
| `--seccion-y` | `clamp(3rem, 2.46rem + 2.4vw, 5.5rem)` | Aire arriba y abajo de cada sección |
| `--margen-x` | `clamp(1.25rem, 4vw, 4rem)` | Margen lateral |
| `--renglon` | `28em` | Ancho máximo de párrafo (65 caracteres) |

Cambian por breakpoint: `--contenedor`, `--boton`, `--fila-foto` (fotos de las casas) y `--rio`. `--header` solo cambia con el celular acostado.
No usar `zoom` ni `transform: scale()` para achicar, ni cambiar el `font-size` de `html`.

### Breakpoints (mobile first, solo `min-width`)

| Desde | Qué cambia |
|---|---|
| base (320) | Una columna, hamburguesa. Fotos de casas de 260 px con scroll horizontal. Río 240 px |
| 640 | Dormis y camping en 2 columnas. Fotos de casas 280 px |
| 768 | Casa: texto arriba y 4 fotos en fila de 200 px. Listas en 2 columnas. Calendario de 2 meses. Río 300 px |
| 1024 | Menú completo. Hero en 2 columnas. Casa en una fila de 264 px. Río 340 px |
| 1280 | Contenedor 1200 px, botones 44 px. Consulta de la portada en 2 columnas |
| 1536 | Contenedor 1320 px, fila de casa 320 px, río 420 px |

De 1920 en adelante el contenido queda centrado y no crece: solo los fondos y las fotos de borde a borde ocupan el ancho, con altura máxima.

### Reglas de alto

- Desde 1024 px, encabezado + hero no superan `100svh`: la foto cede alto (`flex-shrink`), nunca un `100svh - número` fijo.
- `(min-width: 1024px) and (max-height: 700px)`: H1 de hasta 3.25rem, menos aire y rombo más chico.
- `(orientation: landscape) and (max-height: 500px)`: encabezado de 52 px; título y botón visibles sin scroll.
- `.form-slot` reserva el alto real del formulario en cada tramo. Si cambia el formulario, actualizarlo: la verificación avisa cuánto mide.

### En todos los tamaños

- Áreas táctiles de 44 px o más. Los `:hover` van dentro de `@media (hover: hover)`.
- Fotos con `object-fit: cover` y `sizes` acordes al tamaño real. Los anchos disponibles están en `image-widths.json`.
- `scroll-margin-top` igual a `--header` (ya lo tiene todo elemento con `id`).

### Verificación

```bash
npm run build && npm run check:responsive
npm run check:responsive -- 1366x650 390x844   # solo algunas, mientras se ajusta
```

Prueba la portada y una ficha de `/alojamientos` en:

- 320x568, 360x800, 390x844, 844x390, 768x1024, 1024x768, 1280x720, 1366x650, 1440x900, 1920x1080, 2560x1440
- Un píxel antes y en cada breakpoint: 639/640, 767/768, 1023/1024, 1279/1280, 1535/1536

Controla desborde horizontal, títulos de más de 3 líneas, textos chicos, cortados o encimados, áreas táctiles, carga del calendario, saltos de
layout y las reglas de alto. A 1366x650, la portada mide 5.500 px o menos y entran dos casas por pantalla.

Que la tabla diga "sí" no alcanza: **hay que mirar las capturas** y corregir recortes o alineaciones que el código no detecta.
