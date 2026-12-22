import { chromium } from "playwright";
import lighthouse from "lighthouse";
import desktop from "lighthouse/core/config/desktop-config.js";
import fs from "node:fs";
for (const name of ["mobile", "desktop"]) {
  const b = await chromium.launch({ args: ["--remote-debugging-port=9227"] });
  try {
    const { lhr } = await lighthouse(
      "http://127.0.0.1:3100/",
      {
        port: 9227,
        onlyCategories: [
          "performance",
          "accessibility",
          "best-practices",
          "seo",
        ],
      },
      name === "desktop" ? desktop : undefined,
    );
    const data = {
      scores: Object.fromEntries(
        Object.entries(lhr.categories).map(([k, v]) => [k, v.score]),
      ),
      metrics: lhr.audits.metrics.details.items[0],
      errors: lhr.runtimeError,
    };
    console.log(name, data.scores);
    fs.writeFileSync("qa/" + name + ".json", JSON.stringify(data, null, 2));
  } finally {
    await b.close();
  }
}
