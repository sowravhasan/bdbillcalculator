import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { server } from "./server.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const host = server().listen(3250, "127.0.0.1");
const browser = await chromium.launch();
try {
  const p = await (await browser.newContext({ viewport: { width: 390, height: 840 } })).newPage();
  p.setDefaultTimeout(6000);
  const errors = [],
    audit = {};
  p.on("pageerror", (e) => errors.push(e.message));
  const open = async (k) => {
    await p.goto("http://127.0.0.1:3250/services/" + k);
    await p.waitForFunction(() =>
      Object.keys(document.querySelector("header")).some((k) =>
        k.startsWith("__react"),
      ),
    );
  };
  for (const path of [
    "hotlines",
    "rates",
    "connections",
    "dispute",
    "finder",
    "assistant",
    "bill",
    "prepaid",
    "saving",
  ]) {
    await open(path);
    const axe = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    audit[path] = axe.violations.map((v) => [
      v.id,
      v.nodes.map((n) => n.target),
    ]);
  }
  fs.writeFileSync("reports/axe-services.json", JSON.stringify(audit, null, 1));
  console.log("Service accessibility", audit);
  await open("hotlines");
  await p.getByLabel("Distributor or central help").selectOption("DESCO");
  await p.locator('.answer a[href="tel:16120"]').waitFor();
  await p.getByLabel("Problem").selectOption("Danger");
  assert.equal(await p.locator(".phoneRow").count(), 0);
  await open("connections");
  await p.getByLabel("Class on application").selectOption("LT-B");
  await p.getByRole("checkbox",{name:/Irrigation committee/}).waitFor();
  await p.emulateMedia({ media: "print" });
  assert.ok((await p.pdf()).length > 5000);
  await p.emulateMedia({ media: "screen" });
  await open("rates");
  await p.getByLabel("Confirmed flat class").selectOption("LT-E");
  await p.getByText("৳3342.00", { exact: false }).first().waitFor();
  await p.getByLabel("Billing month YYYY-MM").fill("2025-09");
  await p.locator("main").getByRole("alert").waitFor();
  await open("finder");
  await p.getByLabel("Upazila or city").fill("হোমনা");
  await p.getByText("Possible match only", { exact: false }).waitFor();
  await open("assistant");
  await p.context().setOffline(true);
  await p.getByLabel("Your question").fill("হোমনা ১৫০ ইউনিট");
  await p.getByRole("button", { name: "Get answer" }).click();
  await p.getByText("1032.00", { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
  assert.ok(Object.values(audit).every((rows) => !rows.length));
  console.log("Service flows passed, including offline lookup and print");
} finally {
  await browser.close();
  host.close();
}



