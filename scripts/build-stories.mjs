// Genera las historias de WhatsApp / Instagram (1080x1920) en historias/, con capturas de la web dentro de un teléfono.
// Uso: node scripts/build-stories.mjs   (las capturas, de 390x800, están en historias/pantallas)
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

/** Cuando haya dominio propio, escribirlo acá (por ejemplo "refugioamaicha.com") y aparece al pie de las dos. */
const DOMAIN = "";

const { rombo, refugio, amaicha } = JSON.parse(await readFile("src/data/logo.json", "utf8"));
const p = (d, y = 0) => `<path fill-rule="evenodd" transform="translate(0 ${y})" d="${d}"/>`;
const Rombo = (cls) => `<svg class="${cls}" viewBox="0 0 ${rombo.box.join(" ")}">${p(rombo.d)}</svg>`;
const Nombre = `<svg class="nombre" viewBox="0 0 327 122">${p(refugio.d)}${p(amaicha.d, 49)}</svg>`;
const url = (f) => pathToFileURL(f).href;
const phone = (screen, bar, ink) => `
  <div class="phone"><div class="screen">
    <div class="bar" style="background:${bar};color:${ink}"><b>9:41</b><i></i>
      <svg width="62" height="16" viewBox="0 0 62 16"><path d="M0 11h4v5H0zM6 8h4v8H6zM12 4h4v12h-4zM18 0h4v16h-4zM33 2h23a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H33a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm1 2.5v7h19v-7zM60 6h2v4h-2z"/></svg></div>
    <img src="${url(`historias/pantallas/${screen}.webp`)}">
  </div></div>`;
const manta = `<div class="manta">${["#f0ae2c", "#1b54a3", "#4b4f93", "#8a1f34", "#2f6b3c"].map((c) => `<i style="background:${c}"></i>`).join("")}</div>`;
const domain = DOMAIN ? `<p class="domain">${DOMAIN}</p>` : "";

const css = `
  * { box-sizing: border-box; margin: 0; }
  body { width: 1080px; height: 1920px; overflow: hidden; }
  main { position: relative; width: 1080px; height: 1920px; overflow: hidden; color: #fff; isolation: isolate; }
  svg { fill: currentColor; display: block; }
  .nombre { position: absolute; left: 80px; top: 170px; height: 118px; }
  h1 { position: absolute; left: 80px; font: 700 132px/.98 Sansita, serif; letter-spacing: -.015em; }
  .sub { position: absolute; left: 84px; font: 500 43px/1.32 Rosario, sans-serif; }
  .domain { position: absolute; inset: auto 0 150px; text-align: center; font: 700 58px/1 Sansita, serif; }
  .phone { position: absolute; width: 422px; padding: 16px; border-radius: 74px; background: #0c0d10; zoom: 1.36;
    box-shadow: inset 0 0 0 3px #8d9299, inset 0 0 0 6px #23262b, 0 50px 80px rgb(0 0 0 / .42), 0 14px 26px rgb(0 0 0 / .3); }
  .screen { overflow: hidden; border-radius: 58px; }
  .screen img { display: block; width: 390px; }
  .bar { position: relative; display: flex; justify-content: space-between; align-items: center; height: 52px; padding: 6px 30px 0 40px; font: 700 17px/1 Rosario, sans-serif; font-variant-numeric: lining-nums; }
  .bar i { position: absolute; left: 50%; top: 13px; width: 112px; height: 32px; margin-left: -56px; border-radius: 20px; background: #000; }
  .bar svg { position: static; }
  .manta { position: absolute; inset: auto 0 0; z-index: -1; }`;

const stories = {
  "refugio-amaicha-historia-1-ya-tenemos-web": `<style>
      main { background: #a4502a; }
      h1 { top: 330px; }
      .sub { top: 634px; }
      .sol { position: absolute; z-index: -1; width: 1330px; left: -125px; top: 790px; color: #e07b45; }
      .phone { left: 186px; top: 582px; rotate: -5deg; }
      .manta { display: grid; }
      .manta i { height: 46px; }
    </style>
    ${Rombo("sol")}${Nombre}
    <h1>Ya tenemos<br>página web</h1>
    <p class="sub">Mirá las cinco casas y consultá tus fechas.</p>
    ${manta}${phone("portada", "#1b54a3", "#fff")}${domain}`,
  "refugio-amaicha-historia-2-enero-cerca-del-lago": `<style>
      main { background: #1b54a3; }
      h1 { top: 330px; }
      .sub { top: 634px; width: 800px; }
      .sol { position: absolute; z-index: -2; width: 900px; right: -210px; top: 760px; color: #e07b45; }
      .casa { position: absolute; z-index: -1; left: -120px; bottom: -40px; width: 1700px; }
      .phone { left: 316px; top: 594px; rotate: 5deg; }
      .velo { position: absolute; z-index: -1; inset: auto 0 0; height: 420px; background: linear-gradient(transparent, #10305f); }
    </style>
    ${Rombo("sol")}<img class="casa" src="${url("public/img/casa-cielo.webp")}"><div class="velo"></div>
    <h1>¿Enero cerca<br>del lago?</h1>
    <p class="sub">Elegí tu casa, marcá los días y mandanos la consulta desde la web.</p>
    ${phone("calendario", "#1b54a3", "#fff")}${Nombre}${domain}`,
};

const chrome = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const tmp = await mkdtemp(path.join(tmpdir(), "historias-"));
for (const [name, body] of Object.entries(stories)) {
  const html = path.join(tmp, `${name}.html`);
  const png = path.join(tmp, `${name}.png`);
  await writeFile(html, `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sansita:wght@700&family=Rosario:wght@500;700&display=block"><style>${css}</style><main>${body}</main>`);
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=2",
    `--user-data-dir=${path.join(tmp, "perfil")}`, "--window-size=1200,2100", "--virtual-time-budget=8000", `--screenshot=${png}`, pathToFileURL(html).href,
  ], { stdio: "ignore", timeout: 60_000 });
  const crop = await sharp(png).extract({ left: 0, top: 0, width: 2160, height: 3840 }).toBuffer();
  await sharp(crop).resize(1080, 1920).png({ compressionLevel: 9 }).toFile(`historias/${name}.png`);
}
await rm(tmp, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
