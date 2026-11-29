/**
 * Одноразовая генерация public/og-image.png (1200×630) в фирменном
 * стиле: тёмная подложка (#1b1b1b), коралловая трапеция-метка «Бункер»
 * (та же геометрия, что в favicon.svg и .brand-mark основного сайта).
 *
 * Запуск (sharp берётся из node_modules основного сайта):
 *   node scripts/gen-og-image.mjs
 */
import sharp from "../../Bunker_WebSite/node_modules/sharp/dist/index.cjs";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#1b1b1b"/>
  <rect x="72" y="72" width="1056" height="486" fill="none" stroke="#3d3d3a" stroke-width="2"/>
  <text x="600" y="524" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="72" letter-spacing="6" fill="#f5f5f3">БУНКЕР</text>
  <text x="600" y="584" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#a4a4a1">официальные ресурсы сети · бункер-табак.рф</text>
</svg>`;

// Фирменная метка — отрендеренный favicon.svg (коралловая трапеция с
// вырезом «Б»), 512×512 → 280×280 в центре композиции (600, 268).
const markSource = await readFile(path.join(root, "public/brand/favicon.svg"));
const mark = await sharp(Buffer.from(markSource))
  .resize(280, 280)
  .png()
  .toBuffer();

const png = await sharp(Buffer.from(svg))
  .composite([{ input: mark, top: 128, left: 460 }])
  .png()
  .toBuffer();

await writeFile(path.join(root, "public/og-image.png"), png);
console.log("og-image.png готов:", (png.length / 1024).toFixed(1), "KiB");
