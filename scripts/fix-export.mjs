// Al compilar en Windows, Next 16.5 guarda la precarga de las páginas como carpetas (__next.a/b/__PAGE__.txt),
// pero el navegador la pide con puntos (__next.a.b.__PAGE__.txt) y da 404. En Linux ya sale bien y esto no hace nada.
import { readdir, rename, rm } from "node:fs/promises";
import path from "node:path";

let fixed = 0;
for (const dir of await readdir("out", { recursive: true, withFileTypes: true })) {
  if (!dir.isDirectory() || !dir.name.startsWith("__next.")) continue;
  const root = path.join(dir.parentPath, dir.name);
  for (const file of await readdir(root, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const from = path.join(file.parentPath, file.name);
    await rename(from, path.join(dir.parentPath, path.relative(dir.parentPath, from).split(path.sep).join(".")));
    fixed++;
  }
  await rm(root, { recursive: true });
}
if (fixed) console.log(`${fixed} archivos de precarga corregidos`);
