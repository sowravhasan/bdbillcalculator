// Bangla coverage audit: extracts visible strings from built out/*.html
// (75 canonical pages + 404), checks them against data/bn/*.json +
// patterns, and reports exact remaining untranslated strings.
// Proper nouns/codes/numbers that stay Latin by design are exempt and
// counted separately. Run after npm run build:  npm run check:bn
import fs from "node:fs";
import { parseHTML } from "linkedom";
const dict = {};
for (const n of ["generated", "ui", "pages", "articles"])
  Object.assign(dict, JSON.parse(fs.readFileSync(`data/bn/${n}.json`, "utf8")));
const patterns = JSON.parse(fs.readFileSync("data/bn/patterns.json", "utf8")).map(
  ([re, t]) => new RegExp(re),
);
const read = (n) => JSON.parse(fs.readFileSync(`data/${n}.json`, "utf8"));
const proper = new Set([
  "BD Bill Calculator", "Sowrav Hasan", "Pixira", "BPDB", "DESCO", "DPDC",
  "WZPDCL", "NESCO", "BREB", "BREB / Palli Bidyut", "Power Division",
  "100 unit er bill koto?", "EN", "RSS", "LT-A", "LT-B", "LT-E", "CSV", "PDF",
  "IPS", "PBS", "ads.txt", "132/230 kV", "Sowrav Hasan ·", "s Bazar PBS",
  ...read("sources").map((x) => x.title_en),
  ...read("pbs").map((x) => x.name),
  ...read("geography").flatMap((x) => [x.district, `${x.district} ${x.bn}`]),
  ...read("tariff_versions")[0].classes.map((x) => x.id),
  ...read("contacts").map((x) => x.organization),
]);
const exempt = (s) =>
  !/[A-Za-z]{2,}/.test(s) ||
  proper.has(s) ||
  /^[\d\s.,:%×÷+\-−–\/()·৳=<>≤]+$/.test(s) ||
  /^[\d.,]+\s*(kWh|kW|kV|MW|Wh|Ah|W|V|%|min|×.*)?$/.test(s) ||
  /^(LT|MT|HT|EHT)-[A-Z0-9]+$/.test(s) ||
  /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(s) ||
  /^https?:\/\//.test(s) ||
  /PBS-\d+$/.test(s) ||
  /^\d{4}-\d{2}$/.test(s) ||
  // Already Bangla (tariff-class questions, /bn home copy) with only a
  // Latin code or provider name embedded.
  (/[\u0980-\u09FF]/.test(s) &&
    !/[A-Za-z]{4,}/.test(s.replace(/\b(LT|MT|HT|EHT|BREB|PBS|Palli Bidyut)\b/g, ""))) ||
  // Pure arithmetic lines (slab breakdowns): digits, units and operators.
  /^[\d\s.,:%×÷+\-−–\/()·৳=kWh]+$/.test(s);
const covered = (s) => dict[s] !== undefined || patterns.some((re) => re.test(s));
const files = fs
  .readdirSync("out", { recursive: true })
  .filter((p) => p.endsWith(".html") && !p.startsWith("google"));
let totalUnique = new Set(), remaining = new Map(), exemptSet = new Set();
const perPage = {};
for (const file of files) {
  const { document } = parseHTML(fs.readFileSync("out/" + file, "utf8"));
  const strings = new Set();
  const walk = (node) => {
    for (const child of node.childNodes ?? []) {
      if (child.nodeType === 3) {
        const t = child.textContent.replace(/\s+/g, " ").trim();
        if (t) strings.add(t);
      } else if (!["SCRIPT", "STYLE", "NOSCRIPT"].includes(child.tagName)) {
        for (const attr of ["alt", "aria-label", "title", "placeholder"]) {
          const v = child.getAttribute?.(attr)?.trim();
          if (v) strings.add(v);
        }
        walk(child);
      }
    }
  };
  walk(document.body);
  if (document.title) strings.add(document.title.trim());
  let miss = 0;
  for (const s of strings) {
    totalUnique.add(s);
    if (exempt(s)) exemptSet.add(s);
    else if (!covered(s)) {
      miss++;
      if (!remaining.has(s)) remaining.set(s, []);
      remaining.get(s).push(file);
    }
  }
  perPage[file] = { strings: strings.size, untranslated: miss };
}
const sorted = [...remaining.keys()].sort();
console.log(
  `bn-audit: ${files.length} html files, ${totalUnique.size} unique visible strings, ` +
    `${exemptSet.size} exempt (proper noun/code/number), ` +
    `${sorted.length} untranslated unique strings`,
);
for (const [file, v] of Object.entries(perPage).sort())
  if (v.untranslated) console.log(`  ${file}: ${v.untranslated}/${v.strings} untranslated`);
fs.mkdirSync("qa", { recursive: true });
fs.writeFileSync(
  "qa/bn-audit.json",
  JSON.stringify({ perPage, remaining: sorted }, null, 1),
);
console.log("remaining list: qa/bn-audit.json");
