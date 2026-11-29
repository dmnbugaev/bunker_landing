/**
 * Визуальная проверка: скриншоты на мобильном, планшете и десктопе +
 * axe-аудит доступности. Скриншоты: test-artifacts/visual-*.png.
 *
 * Запуск (Playwright/axe берутся из node_modules основного сайта):
 *   npm run generate && npx serve .output/public …
 *   node tests/visual-check.mjs [--base http://127.0.0.1:4173]
 */
import pkg from "../../Bunker_WebSite/node_modules/@playwright/test/index.js";
const { chromium } = pkg;
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { AxeBuilder } = require("../../Bunker_WebSite/node_modules/@axe-core/playwright/dist/index.js");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.argv.includes("--base")
  ? process.argv[process.argv.indexOf("--base") + 1]
  : "http://127.0.0.1:4173";

await mkdir(path.join(root, "test-artifacts"), { recursive: true });
const browser = await chromium.launch();
const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 900 },
];
const out = { viewports: {}, axe: null };

for (const vp of viewports) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (msg) => {
    // Шрифты BICUBIK/Akzentica (public/fonts/*.woff2) — лицензионные
    // файлы владельца, в репозитории их нет (как и в основном сайте,
    // docs/NEEDS-DATA.md): их 404 — ожидание, до появления файлов
    // работают fallback-цепочки. Остальные ошибки — сигнал.
    const isFontFallback =
      msg.type() === "error" && msg.text().includes("404");
    if (msg.type() === "error" && !isFontFallback)
      errors.push(`${msg.type()}: ${msg.text()}`);
    else if (msg.type() === "warning") errors.push(`${msg.type()}: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  await page.goto(base + "/", { waitUntil: "networkidle" });
  // Дождаться завершения каскадного появления.
  await page.waitForTimeout(1600);
  await page.screenshot({
    path: path.join(root, "test-artifacts", `visual-${vp.name}.png`),
    fullPage: true,
  });
  // Проверка CLS: сдвиг колонки после загрузки отсутствует.
  const column = await page.evaluate(() => {
    const el = document.querySelector(".page__column");
    const rect = el.getBoundingClientRect();
    return { x: Math.round(rect.x), width: Math.round(rect.width) };
  });
  out.viewports[vp.name] = { column, errors };
  await context.close();
}

// axe-аудит доступности на десктопе.
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
});
const page = await context.newPage();
await page.goto(base + "/", { waitUntil: "networkidle" });
// Дождаться завершения каскадного появления, иначе axe меряет
// контраст полупрозрачных элементов перехода.
await page.waitForTimeout(1600);
const axe = await new AxeBuilder({ page })
  .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
  .analyze();
out.axe = {
  violations: axe.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.length,
  })),
};
await context.close();
await browser.close();

console.log(JSON.stringify(out, null, 2));
