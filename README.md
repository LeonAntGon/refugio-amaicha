# refugio-amaicha

Web de Refugio Amaicha: cinco casas en Embalse, Córdoba, y el camping y los dormis Pichirichi en Santa Rosa de Calamuchita.

Next.js (App Router, TypeScript, CSS propio), exportada como sitio estático y servida por Cloudflare Workers.

```bash
npm install
npm run dev                        # http://localhost:3000
npm run build && npm run preview   # como en Cloudflare: http://localhost:8787
```

## Tamaños y responsive

Los tamaños salen de los tokens de `:root` en `src/app/globals.css`. Las reglas y las resoluciones a probar están en `CLAUDE.md`.
Después de cualquier cambio visual:

```bash
npm run build && npm run check:responsive   # usa el Chrome instalado; muestra una tabla y dónde dejó las capturas
```

## Deploy en Cloudflare

Una sola vez, en el panel: **Workers & Pages → Create → Import a repository →** `LeonAntGon/refugio-amaicha`.

| Campo | Valor |
|---|---|
| Project name | `refugio-amaicha` (tiene que coincidir con `wrangler.jsonc`) |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Después, cada `git push` a `main` publica solo. Sin panel: `npx wrangler login` y `npm run deploy`.

La dirección pública está en `src/data/site.ts` (hoy, la provisoria `refugio-amaicha.leotuc.workers.dev`). Se graba al compilar y
la usa la imagen para compartir: si el sitio sale con otra dirección o dominio, hay que cambiarla ahí y volver a desplegar.

## Dónde está cada cosa

- **Datos y textos:** `src/data/site.ts` (contacto, horarios) y `src/data/units.ts` (casas, camping y dormis).
- **Calendario y consulta:** `src/components/calendar.tsx` y `booking-form.tsx`. Hay uno en cada alojamiento y uno general en la portada.
- **Fotos:** `python scripts/prep-media.py "../refugio-amaicha"` las regenera desde la carpeta del cliente, con el recorte de la casa de la
  portada. Los tamaños para cada pantalla (`public/img/w`, no se suben a git) los crea `scripts/build-images.mjs` antes de cada build.
- **Logo:** `scripts/trace-logo.py` lo vectorizó desde el JPG a `src/data/logo.json`.
- **Imagen para compartir e íconos:** `node scripts/build-brand.mjs` (diseño en `scripts/og.html`, usa Chrome).
- **Historias de WhatsApp:** en `historias/`. `node scripts/build-stories.mjs` las regenera; el dominio se agrega en `DOMAIN`.
- **Para confirmar con el cliente:** `PENDIENTES.md`.

## Conectar con Zentt

Mismo contrato que La Norita y Estancia Chimpa (`src/lib/zentt.ts`). Hoy está apagado: el calendario arma la consulta por WhatsApp.

1. Dar de alta el negocio en Zentt con estos slugs: `casa-1` a `casa-5`, `dormis` y `camping`.
2. Agregar la URL de la web (sin barra final) a `CORS_ALLOWED_ORIGINS` en Render.
3. En Cloudflare, crear la variable de build `NEXT_PUBLIC_ZENTT_PUBLIC_SLUG` con el slug del negocio y volver a desplegar.

Desde ahí el calendario marca las noches ocupadas y la solicitud entra al sistema. Capacidad y WhatsApp salen del panel; textos y fotos, del código.
