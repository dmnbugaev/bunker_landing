/**
 * Замер Core Web Vitals (LCP, CLS, FCP, TTFB) на собранной статике —
 * локальная замена Lighthouse (нет в зависимостях проекта).
 *
 * Запуск: node tests/perf-check.mjs [--base http://127.0.0.1:4173]
 */
import pkg from "../../Bunker_WebSite/node_modules/@playwright/test/index.js";
const { chromium } = pkg;

const base = process.argv.includes("--base")
  ? process.argv[process.argv.indexOf("--base") + 1]
  : "http://127.0.0.1:4173";

const browser = await chromium.launch();
const out = {};
for (const vp of [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1280, height: 900 },
]) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__vitals = { lcp: 0, cls: 0, fcp: 0 };
    new PerformanceObserver((l) => {
      const e = l.getEntries().pop();
      if (e) window.__vitals.lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        if (!e.hadRecentInput) window.__vitals.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => {
      const e = l.getEntries().pop();
      if (e) window.__vitals.fcp = e.startTime;
    }).observe({ type: "paint", buffered: true });
  });
  const ttfb = await page.evaluate(
    () => 0, // placeholder, real value below via navigation timing
  );
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  const vitals = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    return {
      ttfb: nav ? nav.responseStart : 0,
      ...window.__vitals,
    };
  });
  out[vp.name] = Object.fromEntries(
    Object.entries(vitals).map(([k, v]) => [k, Math.round(v)]),
  );
  await context.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 2));
