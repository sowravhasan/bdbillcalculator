// Bangla dictionary entries derived from already-bilingual source data
// (knowledge Q&A, tariff class names, district names). Regenerate with
// node scripts/bn-generated.mjs ; validate.mjs fails on drift.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
export function buildGenerated() {
  const read = (n) => JSON.parse(fs.readFileSync(`data/${n}.json`, "utf8"));
  const out = {};
  for (const x of read("knowledge")) {
    out[x.intent] = x.question_bn;
    out[x.answer_en] = x.answer_bn;
  }
  for (const c of read("tariff_versions")[0].classes) {
    out[c.name] = c.bn;
    out[`${c.id} · ${c.name}`] = `${c.id} · ${c.bn}`;
  }
  for (const g of read("geography")) {
    if (g.district !== g.bn) out[g.district] = g.bn;
    out[`${g.district} ${g.bn}`] = g.bn;
  }
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = buildGenerated();
  fs.mkdirSync("data/bn", { recursive: true });
  fs.writeFileSync("data/bn/generated.json", JSON.stringify(out, null, 1) + "\n");
  console.log(Object.keys(out).length, "generated Bangla entries");
}
