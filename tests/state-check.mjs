/**
 * Проверка интерактивных состояний: hover на карточках, фокус с
 * клавиатуры, prefers-reduced-motion. Скриншоты:
 * test-artifacts/state-*.png
 *
 * Запуск (Playwright берётся из node_modules основного сайта):
 *   node tests/state-check.mjs [--base http://127.0.0.1:4173]
 */
import pkg from "../../Bunker_WebSite/node_modules/@playwright/test/index.js";
const { chromium } = pkg;
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.argv.includes("--base")
  ? process.argv[process.argv.indexOf("--base") + 1]
  : "http://127.0.0.1:4173";

await mkdir(path.join(root, "test-artifacts"), { recursive: true });
const browser = await chromium.launch();
const out = {};

// 1. Hover на вторичной карточке (Telegram) и на главной (коралловой).
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
});
const page = await context.newPage();
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(1600);
await page.locator("nav a.link").nth(1).hover();
await page.waitForTimeout(300);
await page.screenshot({
  path: path.join(root, "test-artifacts", "state-hover.png"),
  clip: { x: 360, y: 120, width: 560, height: 700 },
});
await page.locator("nav a.link").first().hover();
await page.waitForTimeout(300);
await page.screenshot({
  path: path.join(root, "test-artifacts", "state-hover-primary.png"),
  clip: { x: 360, y: 120, width: 560, height: 700 },
});

// 2. Клавиатурный фокус: Tab от skip-link — карточка Telegram, скриншот.
await page.mouse.move(0, 0);
for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
const focused = await page.evaluate(() => {
  const el = document.activeElement;
  return {
    tag: el?.tagName,
    text: el?.textContent?.slice(0, 40),
    hasOutline: getComputedStyle(el).outlineStyle !== "none",
  };
});
out.focus = focused;
await page.screenshot({
  path: path.join(root, "test-artifacts", "state-focus.png"),
  clip: { x: 360, y: 120, width: 560, height: 700 },
});
await context.close();

// 3. prefers-reduced-motion: контент виден сразу, анимация отключена.
const rmContext = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  reducedMotion: "reduce",
});
const rmPage = await rmContext.newPage();
await rmPage.goto(base + "/", { waitUntil: "domcontentloaded" });
const rm = await rmPage.evaluate(() => {
  const el = document.querySelector(".landing__title");
  const style = getComputedStyle(el);
  return {
    visible: Number(style.opacity) === 1,
    animation: style.animationName,
  };
});
out.reducedMotion = rm;
await rmContext.close();
await browser.close();

console.log(JSON.stringify(out, null, 2));
