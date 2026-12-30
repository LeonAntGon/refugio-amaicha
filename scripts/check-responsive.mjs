// Verifica tamaños y responsive sobre el sitio compilado (out/), con Playwright y el Chrome instalado.
// Uso: npm run build && npm run check:responsive
//      npm run check:responsive -- 1366x650 390x844     solo esas resoluciones
// Las capturas van a la carpeta temporal que se muestra al final (o a CAPTURAS). Termina con error si alguna resolución no pasa.
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const SIZES = [
  "320x568", "360x800", "390x844", "844x390", "768x1024", "1024x768", "1280x720", "1366x650", "1440x900", "1920x1080", "2560x1440",
  // Un píxel antes y en cada breakpoint.
  "639x900", "640x900", "767x1024", "768x900", "1023x768", "1024x700", "1279x720", "1280x650", "1535x864", "1536x864",
];
const PAGES = { home: "/", casa: "/alojamientos/casa-5" };
const only = process.argv.slice(2).filter((a) => /^\d+x\d+$/.test(a));
const sizes = only.length ? only : SIZES;
const SHOTS = process.env.CAPTURAS ?? path.join(tmpdir(), "refugio-amaicha-capturas");

const types = { html: "text/html", js: "text/javascript", css: "text/css", webp: "image/webp", png: "image/png", jpg: "image/jpeg", woff2: "font/woff2", txt: "text/plain", svg: "image/svg+xml" };
const cache = new Map();
const read = (file) => { if (!cache.has(file)) cache.set(file, readFile(path.join("out", file))); return cache.get(file); };
const server = createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  for (const file of url === "/" ? ["index.html"] : [url, `${url}.html`]) {
    try {
      const body = await read(file);
      res.writeHead(200, { "Content-Type": types[path.extname(file).slice(1)] ?? "application/octet-stream" }).end(body);
      return;
    } catch { /* se prueba el siguiente */ }
  }
  res.writeHead(404).end();
}).listen(0);
const base = `http://localhost:${server.address().port}`;

/** Corre dentro de la página y devuelve las medidas y los problemas encontrados. */
function inspect() {
  const doc = document.documentElement;
  const W = innerWidth, H = innerHeight, problems = [];
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const shown = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 1;
  const name = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? `.${e.className.split(" ")[0]}` : ""} "${(e.getAttribute("aria-label") || e.textContent).trim().slice(0, 28)}"`;
  const lines = (e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.bottom / 6))).size; };

  if (doc.scrollWidth > doc.clientWidth) problems.push(`desborde horizontal: ${doc.scrollWidth} > ${doc.clientWidth}`);
  for (const e of $$("h1, h2, h3")) if (shown(e) && lines(e) > 3) problems.push(`título de ${lines(e)} líneas: ${name(e)}`);

  // Texto chico, cortado o con renglones demasiado largos.
  for (const e of $$("p, li, a, button, dt, dd, label, span, strong, figcaption, address, h1, h2, h3")) {
    if (!shown(e) || e.closest(".sr, .skip, svg")) continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!own) continue;
    const cs = getComputedStyle(e);
    if (parseFloat(cs.fontSize) < 16) problems.push(`texto de ${cs.fontSize}: ${name(e)}`);
    if (cs.overflowX !== "visible" && e.scrollWidth > e.clientWidth + 1) problems.push(`texto cortado: ${name(e)}`);
    const r = e.getBoundingClientRect();
    if ((r.right > W + 1 || r.left < -1) && !e.closest(".franja-photos, .unit-photos")) problems.push(`fuera de pantalla: ${name(e)}`);
    if (e.matches("p, figcaption")) { const n = lines(e); if (n > 1 && e.textContent.length / n > 66) problems.push(`renglón de ${Math.round(e.textContent.length / n)} caracteres: ${name(e)}`); }
  }

  // Áreas táctiles de 44 px. Los enlaces dentro de una oración quedan afuera, como en WCAG 2.5.8.
  for (const e of $$("a, button, select, input, textarea")) {
    if (!shown(e) || e.closest(".sr, .skip")) continue;
    const box = (e.matches("input[type=radio], input[type=checkbox]") ? e.closest("label") : e).getBoundingClientRect();
    if (e.matches("a") && getComputedStyle(e).display === "inline" && e.parentElement.textContent.trim() !== e.textContent.trim()) continue;
    if (e.matches(".cal-day")) { if (box.height < 44) problems.push(`día de ${Math.round(box.height)} px de alto`); continue; }
    if (e.matches(".franja h3 a, .stay-card h3 a")) continue; // repiten el botón que tienen al lado
    if (e.matches(".PhoneInputCountrySelect")) continue; // cubre todo el recuadro de la bandera
    if (box.height < 43.5 || box.width < 43.5) problems.push(`táctil de ${Math.round(box.width)}x${Math.round(box.height)}: ${name(e)}`);
  }

  // Elementos encimados: título, bajada y botones no se pisan entre sí ni con el encabezado.
  const blocks = $$(".hero h1, .hero .lead, .hero .actions, .unit-title h1, .unit-title .lead, .unit-meta, .franja h3, .franja-cap, .franja-more p, .franja .btn, .franja .plaque, .franja-photos, .path strong, .path li > span, .header-in > *, .nav > *").filter(shown);
  blocks.forEach((a, i) => blocks.slice(i + 1).forEach((b) => {
    if (a.contains(b) || b.contains(a)) return;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (x > 2 && y > 2 && !a.closest(".header") === !b.closest(".header")) problems.push(`encimados: ${name(a)} y ${name(b)}`);
  }));

  // Contenedores alineados, botones sin estirar y controles adentro de su panel.
  const lefts = new Set($$("main .wrap").map((e) => Math.round(e.getBoundingClientRect().left)));
  if (lefts.size > 1) problems.push(`contenedores desalineados: ${[...lefts].join(", ")}`);
  for (const e of $$(".btn")) { const b = e.getBoundingClientRect(); if (shown(e) && b.height > 52) problems.push(`botón estirado (${Math.round(b.height)} px): ${name(e)}`); }
  for (const panel of $$(".panel")) {
    const o = panel.getBoundingClientRect();
    for (const e of panel.querySelectorAll("button, input, select, textarea, p, dl")) {
      const b = e.getBoundingClientRect();
      if (shown(e) && !e.closest(".sr") && (b.right > o.right - 5 || b.left < o.left + 5)) problems.push(`se sale del panel: ${name(e)}`);
    }
  }

  // Fotos: que la versión descargada alcance para el tamaño en que se ve.
  for (const m of $$("main img")) {
    if (!shown(m)) continue;
    if (!m.complete || !m.naturalWidth) { problems.push(`foto sin cargar: ${m.alt.slice(0, 30)}`); continue; }
    if (getComputedStyle(m).objectFit !== "cover") problems.push(`foto que se puede deformar: ${m.alt.slice(0, 30)}`);
  }

  const top = (s) => { const e = $(s); return e ? e.getBoundingClientRect() : null; };
  const header = top(".header"), hero = top(".hero");
  const landscapePhone = matchMedia("(orientation: landscape) and (max-height: 500px)").matches;
  if (hero) {
    if (W >= 1024 && hero.bottom > H + 1) problems.push(`header + hero = ${Math.round(hero.bottom)} px, más que ${H}`);
    const btn = top(".hero .btn");
    if (landscapePhone && btn.bottom > H) problems.push("el botón del hero no se ve sin scroll");
  }
  for (const id of ["casas", "cerca", "santa-rosa", "reservar", "como-llegar", "fechas"]) {
    const e = document.getElementById(id);
    if (e && Math.abs(parseFloat(getComputedStyle(e).scrollMarginTop) - header.height) > 1.5) problems.push(`#${id}: scroll-margin-top ${getComputedStyle(e).scrollMarginTop}, header ${header.height}`);
  }
  if (!$(".cal")) problems.push("el calendario no terminó de cargar");
  const slot = $(".form-slot");
  const real = slot ? slot.firstElementChild.getBoundingClientRect().height : 0;
  if (Math.abs(real - window.__slot) > 40) problems.push(`el formulario mide ${Math.round(real)} px y se reservan ${window.__slot}`);
  if ((window.__cls ?? 0) > 0.05) problems.push(`salto de layout (CLS ${window.__cls.toFixed(3)})`);
  if (hero && W === 1366 && H === 650) {
    if (doc.scrollHeight > 5500) problems.push(`home de ${doc.scrollHeight} px, máximo 5500`);
    if (top(".franja").height * 2 > H - header.height) problems.push("no entran dos casas por pantalla");
  }
  const h = (s) => Math.round(top(s)?.height ?? 0);
  return {
    problems: [...new Set(problems)], alto: doc.scrollHeight, header: h(".header"), hero: h(".hero"),
    casa: h(".franja"), rio: h(".river-photo"), h1: Math.round(parseFloat(getComputedStyle($("h1")).fontSize)),
    formReal: slot ? Math.round(slot.firstElementChild.getBoundingClientRect().height) : 0, formReservado: window.__slot,
    cls: Math.round((window.__cls ?? 0) * 1000) / 1000,
  };
}

await mkdir(SHOTS, { recursive: true });
const browser = await chromium.launch({ args: ["--disable-gpu"], ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }) });
const results = [];
const queue = sizes.flatMap((size) => Object.entries(PAGES).map(([key, url]) => ({ size, key, url })));

async function run({ size, key, url }) {
  const [width, height] = size.split("x").map(Number);
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`error de JavaScript: ${e.message}`));
  page.on("response", (r) => r.status() >= 400 && r.url().startsWith(base) && errors.push(`${r.status()} ${r.url().slice(base.length)}`));
  await page.route(/google\.com|gstatic|googleapis/, (r) => r.abort()); // el mapa no hace falta para medir
  await page.addInitScript(() => {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls = (window.__cls ?? 0) + e.value; })).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(base + url, { waitUntil: "load" });
  // Lo que reserva el formulario antes de cargar, medido con el texto de espera adentro.
  await page.evaluate(() => { const s = document.querySelector(".form-slot"); window.__slot = s && Math.round(s.getBoundingClientRect().height); });
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${SHOTS}/${key}-${size}.jpg`, type: "jpeg", quality: 80 });
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
  });
  await page.waitForSelector(".cal", { timeout: 15_000 }).catch(() => {});
  // Las fotos de las filas con scroll horizontal cargan recién al deslizar: se piden todas para poder medirlas.
  await page.evaluate(async () => {
    document.querySelectorAll("main img").forEach((m) => { m.loading = "eager"; });
    await Promise.race([Promise.all([...document.images].map((m) => m.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 12_000))]);
    scrollTo(0, 0);
  });
  await page.waitForTimeout(150);
  const data = await page.evaluate(inspect);
  await page.screenshot({ path: `${SHOTS}/${key}-${size}-completa.jpg`, type: "jpeg", quality: 75, fullPage: true });
  data.problems.push(...new Set(errors));
  results.push({ size, key, ...data });
  await context.close();
}

await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await run(queue.shift()); }));
await browser.close();
server.close();

results.sort((a, b) => sizes.indexOf(a.size) - sizes.indexOf(b.size) || a.key.localeCompare(b.key) * -1);
console.table(results.map(({ problems, size, key, formReal, formReservado, ...r }) => ({ tamaño: size, página: key, ...r, form: `${formReservado}/${formReal}`, ok: problems.length ? `NO (${problems.length})` : "sí" })));
for (const r of results) if (r.problems.length) console.log(`\n${r.size} ${r.key}\n  - ${r.problems.slice(0, 14).join("\n  - ")}`);
console.log(`\nCapturas: ${SHOTS}`);
process.exit(results.some((r) => r.problems.length) ? 1 : 0);
