// Genera la imagen para compartir (con Chrome) y los íconos, a partir de scripts/og.html y src/data/logo.json.
// Uso: node scripts/build-brand.mjs
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const { rombo, refugio, amaicha } = JSON.parse(await readFile("src/data/logo.json", "utf8"));
const trace = (d, y = 0) => `<path fill-rule="evenodd" transform="translate(0 ${y})" d="${d}"/>`;

const icon = (size, width) => sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 400 400"><rect width="400" height="400" fill="#1b54a3"/>
   <svg x="${(400 - width) / 2}" y="${(400 - width * rombo.box[1] / rombo.box[0]) / 2}" width="${width}" height="${width * rombo.box[1] / rombo.box[0]}" viewBox="0 0 ${rombo.box.join(" ")}" fill="#fff">${trace(rombo.d)}</svg></svg>`,
)).png();
await icon(256, 372).toFile("src/app/icon.png");
await icon(180, 320).toFile("src/app/apple-icon.png");

const chrome = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const tmp = await mkdtemp(path.join(tmpdir(), "og-"));
const png = path.join(tmp, "og.png");
const html = (await readFile("scripts/og.html", "utf8"))
  .replace("{{ROMBO}}", trace(rombo.d))
  .replace("{{NOMBRE}}", trace(refugio.d) + trace(amaicha.d, 49))
  .replaceAll("../public/", pathToFileURL("public/").href);
await writeFile(path.join(tmp, "og.html"), html);
execFileSync(chrome, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=2",
  `--user-data-dir=${path.join(tmp, "perfil")}`, "--window-size=1300,800", "--virtual-time-budget=8000",
  `--screenshot=${png}`, pathToFileURL(path.join(tmp, "og.html")).href,
], { stdio: "ignore", timeout: 60_000 });
const crop = await sharp(png).extract({ left: 0, top: 0, width: 2400, height: 1260 }).toBuffer();
await sharp(crop).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile("src/app/opengraph-image.jpg");
await rm(tmp, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
