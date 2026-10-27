// renders-raw/<slug>/<cw>-<angle>.png  →  public/products/<slug>/<cw>-<angle>.webp (960×1200)
//                                        and <cw>-<angle>-sm.webp (480×600) for product cards.
// Also converts assets-src/photos/*.{png,jpg} → public/photos/<name>.webp (2000px and 1000px wide).
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

let count = 0;
if (await exists("renders-raw")) {
  for (const slug of await readdir("renders-raw")) {
    const dir = path.join("renders-raw", slug);
    if (!(await stat(dir)).isDirectory()) continue;
    const out = path.join("public/products", slug);
    await mkdir(out, { recursive: true });
    for (const file of await readdir(dir)) {
      if (!file.endsWith(".png")) continue;
      const name = file.replace(/\.png$/, "");
      const src = sharp(path.join(dir, file));
      await src.clone().resize(960, 1200).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toFile(path.join(out, `${name}.webp`));
      await src.clone().resize(480, 600).webp({ quality: 80, alphaQuality: 85, effort: 5 }).toFile(path.join(out, `${name}-sm.webp`));
      count++;
    }
  }
}

const rawPhotos = "assets-src/photos";
if (await exists(rawPhotos)) {
  for (const file of await readdir(rawPhotos)) {
    if (!/\.(png|jpe?g|webp)$/i.test(file)) continue;
    const name = file.replace(/\.(png|jpe?g|webp)$/i, "");
    const src = sharp(path.join(rawPhotos, file));
    await src.clone().resize({ width: 2000, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`public/photos/${name}.webp`);
    await src.clone().resize({ width: 1000, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`public/photos/${name}-sm.webp`);
    count++;
  }
}

console.log(`Optimised ${count} images.`);
