// v12 responsive evidence: 360px and 390px layout, overflow, console
// errors, tap targets, dark mode and language persistence, screenshots.
import { server } from "./server.mjs";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import fs from "node:fs";
const s = server().listen(3297, "127.0.0.1");
const root = "http://127.0.0.1:3297";
fs.mkdirSync("qa/v12", { recursive: true });
const pages = [
  ["home", "/"],
  ["blog", "/blog"],
  ["blog-page-2", "/blog/page/2"],
  ["article", "/blog/lifeline-threshold"],
  ["tool", "/appliance-calculator"],
  ["services", "/services/bill"],
  ["bn", "/bn"],
  ["bn-blog", "/bn/blog"],
  ["contact", "/contact"],
  ["not-found", "/absent-verification"],
];
const report = { viewports: {}, axe: {}, persistence: {} };
const browser = await chromium.launch();
try {
  for (const width of [360, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 780 },
    });
    const page = await context.newPage();
    const errors = [];
    page.on("console", (e) => {
      if (
        e.type() === "error" &&
        !/googlesyndication|doubleclick|fundingchoices/.test(e.text())
      )
        errors.push(e.text().slice(0, 200));
    });
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
    report.viewports[width] = {};
    for (const [name, path] of pages) {
      const response = await page.goto(root + path, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForTimeout(350);
      const metrics = await page.evaluate(() => ({
        overflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        h1: document.querySelectorAll("h1").length,
        smallTargets: [...document.querySelectorAll("a,button,input,select")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.height < 24;
          }).length,
      }));
      report.viewports[width][name] = {
        status: response.status(),
        ...metrics,
      };
      if (width === 390)
        await page.screenshot({ path: `qa/v12/${name}-390.png` });
      if (width === 360 && ["home", "blog", "contact"].includes(name))
        await page.screenshot({ path: `qa/v12/${name}-360.png` });
    }
    report.viewports[width].consoleErrors = errors;
    // Mobile menu open/close at this width.
    await page.goto(root + "/", { waitUntil: "domcontentloaded" });
    const menu = page.getByRole("button", { name: "Menu" });
    if (await menu.isVisible()) {
      await menu.click();
      report.viewports[width].menuOpens = await page
        .locator("header nav.open")
        .isVisible();
      await page.keyboard.press("Escape");
    }
    await context.close();
  }
  // Desktop screenshot set.
  const desk = await browser.newContext({
    viewport: { width: 1366, height: 900 },
  });
  const dp = await desk.newPage();
  for (const [name, path] of pages) {
    await dp.goto(root + path, { waitUntil: "domcontentloaded" });
    await dp.waitForTimeout(250);
    await dp.screenshot({ path: `qa/v12/${name}-desktop.png` });
  }
  // Dark mode and language persistence across reload.
  await dp.goto(root + "/", { waitUntil: "domcontentloaded" });
  await dp.getByRole("button", { name: "Toggle dark mode" }).click();
  await dp.reload({ waitUntil: "domcontentloaded" });
  report.persistence.darkMode = await dp.evaluate(() =>
    document.documentElement.classList.contains("night"),
  );
  await dp.goto(root + "/bn/blog", { waitUntil: "domcontentloaded" });
  report.persistence.bnLang = await dp.evaluate(
    () => document.documentElement.lang,
  );
  // Axe on representative pages.
  for (const [name, path] of pages.slice(0, 9)) {
    await dp.goto(root + path, { waitUntil: "domcontentloaded" });
    const results = await new AxeBuilder({ page: dp }).analyze();
    report.axe[name] = results.violations.map((v) => v.id);
  }
  await desk.close();
} finally {
  await browser.close();
  s.close();
}
fs.writeFileSync("qa/v12/report.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
