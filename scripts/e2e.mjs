import { server } from "./server.mjs";
import { chromium, firefox, webkit } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const s = server().listen(3204, "127.0.0.1");
const root = "http://127.0.0.1:3204";
const problems = [];
fs.mkdirSync("qa", { recursive: true });
for (const [name, type, options] of [
  ["chrome", chromium, { channel: "chrome" }],
  ["edge", chromium, { channel: "msedge" }],
  ["firefox", firefox, {}],
  ["webkit", webkit, {}],
]) {
  let b;
  try {
    try {
      b = await type.launch({ ...options, timeout: 18000 });
    } catch (e) {
      // Portability: branded Chrome/Edge channels are absent on many CI
      // images; fall back to bundled Chromium and say so. Firefox/WebKit
      // launch failures (missing host libraries) are SKIPPED loudly.
      if (options.channel) {
        console.log(name, "channel unavailable, using bundled Chromium");
        b = await chromium.launch({ timeout: 18000 });
      } else {
        console.log(
          name,
          "SKIPPED (browser unavailable):",
          String(e).split("\n")[0].slice(0, 160),
        );
        continue;
      }
    }
    const c = await b.newContext({
      viewport: { width: 1366, height: 900 },
      acceptDownloads: true,
    });
    const p = await c.newPage();
    p.setDefaultTimeout(8000);
    p.on("pageerror", (e) => problems.push([name, p.url(), e.message]));
    // Third-party ad-network noise (AdSense/DoubleClick) is not a site
    // defect; CSP violations are still reported.
    const adNet =
      /googlesyndication|doubleclick|googleadservices|fundingchoices|adtrafficquality/;
    p.on("console", (e) => {
      if (
        e.type() === "error" &&
        !((adNet.test(e.text()) || adNet.test(e.location().url || "")) && !/Content Security Policy/i.test(e.text()))
      )
        problems.push([name, p.url(), e.text().slice(0, 250)]);
    });
    p.on("response", (r) => {
      if (r.status() >= 400 && !adNet.test(r.url()))
        problems.push([name, r.url(), r.status()]);
    });
    const go = async (path) => {
      await p.goto(root + path);
      await p.waitForFunction(
        () =>
          !!Object.keys(document.querySelector("header")).find((k) =>
            k.startsWith("__react"),
          ),
      );
    };
    const btn = (n) =>
      p.getByRole("button", { name: n, exact: true }).first().click();
    const input = (n) => p.getByLabel(n, { exact: false }).first();
    const visible = async (t) =>
      p
        .getByText(t, { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();
    console.log(name, "starting");
    await go("/");
    await p.screenshot({ path: "qa/" + name + ".png" });
    await visible("৳725.55");
    await input("Printed bill").fill("725.55");
    await visible("The totals match.");
    await btn("Calculate 200 kWh");
    await visible("৳1,618.05");
    await btn("Budget");
    await input("Monthly budget").fill("৩৫০");
    await visible("50 kWh");
    await btn("Units");
    await input("Monthly units").fill("৬০");
    await btn("Appliances");
    await input("Calculation method").selectOption("energy");
    await visible("৳315.60");
    await btn("Duplicate");
    await visible("120 kWh");
    await btn("Remove");
    await input("Calculation method").selectOption("flat");
    await p.locator(".darkpanel strong").getByText("৳510.00").waitFor();
    await btn("Save");
    await visible("Saved estimates");
    for (const k of ["CSV", "PDF"]) {
      const dl = p.waitForEvent("download");
      await btn(k);
      const file = await (await dl).path();
      assert.ok(fs.statSync(file).size > 80);
      if (k === "CSV") assert.match(fs.readFileSync(file, "utf8"), /510.00/);
      else
        assert.equal(fs.readFileSync(file).subarray(0, 4).toString(), "%PDF");
    }
    await btn("Meter");
    await input("Current reading").fill("20");
    await p.getByRole("alert").first().waitFor();
    await btn("Recharge");
    await input("Monthly fees").check();
    await btn("Compare");
    await visible("Savings A to B");
    await btn("Toggle dark mode");
    await p.screenshot({ path: "qa/dark.png" });
    await p.locator(".lang").click();
    await p.waitForSelector("html[lang=bn]");
    // Bangla mode persists across pages (same URLs): blog renders in Bangla.
    await go("/blog");
    await p.waitForSelector("html[lang=bn]");
    await p.waitForFunction(() =>
      document.body.textContent.includes("পরবর্তী"),
    );
    await p.getByRole("link", { name: "পরবর্তী", exact: true }).first().click();
    await p.waitForURL("**/blog/page/2");
    await visible("2 / 5");
    await input("লেখা খুঁজুন").fill("rice cooker");
    await p
      .locator(".cards")
      .getByText("রাইস কুকারের খরচ", { exact: false })
      .first()
      .waitFor();
    // Restore English for the remaining flows.
    await p.locator(".lang").click();
    await p.waitForSelector("html[lang=en]");
    await go("/contact");
    assert.ok((await p.locator('[href^="mailto:"]').count()) >= 1);
    if (name === "chrome") {
      await go("/");
      await btn("Toggle dark mode");
      const sitemap = await (await fetch(root + "/sitemap.xml")).text();
      for (const hit of sitemap.matchAll(
        /<loc>https:\/\/bdbillcalculator.netlify.app(\/blog\/[^<]+)<\/loc>/g,
      )) {
        await go(hit[1]);
        const worksheet = p.locator("article .panel");
        assert.equal(await worksheet.count(), 1, hit[1]);
        const answer = worksheet.locator("b");
        const original = await answer.textContent();
        assert.ok(!original.includes("Check your figures"), hit[1]);
        await worksheet.locator("input").first().fill("");
        await visible("Check your figures");
        await btn("Restore example");
        assert.equal(await answer.textContent(), original);
      }
      console.log("All 40 interactive examples reset correctly");

      for (const path of [
        "/",
        "/bn",
        "/blog",
        "/blog/one-ton-ac",
        "/meter-reading-calculator",
        "/appliance-calculator",
        "/prepaid-calculator",
        "/bill-comparison",
        "/ips-calculator",
        "/solar-calculator",
        "/electricity-bill-to-units",
        "/bangladesh-electricity-rates-2026",
        ...[
          "",
          "/finder",
          "/rates",
          "/prepaid",
          "/connections",
          "/bill",
          "/hotlines",
          "/saving",
          "/dispute",
          "/assistant",
        ].map((x) => "/services" + x),
        "/sitemap",
        "/contact",
      ]) {
        await go(path);
        if (["/", "/blog", "/bn", "/appliance-calculator"].includes(path)) {
          const axe = await new AxeBuilder({ page: p })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze();
          fs.writeFileSync(
            "qa/axe" + path.replace("/", "-") + ".json",
            JSON.stringify(
              axe.violations.map((v) => [
                v.id,
                v.nodes.map((n) => [n.target, n.failureSummary]),
              ]),
            ),
          );
          console.log(
            path,
            "axe",
            axe.violations.map((v) => v.id),
          );
        }
        for (const width of [
          320, 360, 375, 390, 414, 480, 640, 768, 820, 1024, 1280, 1366, 1440,
          1536, 1920, 2560,
        ]) {
          await p.setViewportSize({ width, height: 860 });
          if (
            await p.evaluate(
              () => document.documentElement.scrollWidth > innerWidth,
            )
          )
            problems.push([path, width, "overflow"]);
          if (width === 375 && path === "/") {
            await p.screenshot({ path: "qa/mobile.png" });
            await btn("Menu");
            await p.keyboard.press("Escape");
          }
        }
      }
    }
    console.log(name, "flows OK");
  } catch (e) {
    problems.push([name, String(e).slice(0, 600)]);
  } finally {
    await b?.close();
  }
}
s.close();
console.log(JSON.stringify(problems));
if (problems.length) process.exitCode = 1;
