import fs from "node:fs";
import { z } from "zod";
import assert from "node:assert/strict";
import { ask, getSources } from "../src/lib/guide.ts";
import { bill } from "../src/lib/engine.ts";
import { clientFields, project } from "./client-data.mjs";
import { buildGenerated } from "./bn-generated.mjs";
const read = (k) =>
  fs
    .readFileSync("data/" + k, "utf8")
    .replace(/^\uFEFF/, "")
    .trim();
const json = (k) => JSON.parse(read(k + ".json"));
const string = z.string().min(1),
  strings = z.array(string).min(1),
  integer = z.number().int().nonnegative();
const common = z.object({ id: string }).passthrough();
const schemas = {
  sources: {
    original_url: z.url(),
    status: string,
    checked_at: z.iso.date(),
    title_en: string,
  },
  contacts: {
    public_phone: z.string().regex(/^\d{5}$/),
    last_verified: z.iso.date(),
    source_ids: strings,
  },
  claims: {
    text_en: string,
    text_bn: string,
    source_ids: strings,
    next_review_date: z.iso.date(),
  },
  geography: {
    division: string,
    district: string,
    confidence: string,
    bn: string,
  },
  pbs: { name: string, url: z.url(), source_ids: strings },
  distributors: { name: string, application: string },
  procedures: {
    customer_type: string,
    checklist: strings,
    source_ids: strings,
  },
  meters: { codes: z.array(string), warning: string },
  examples: { units: integer },
  test_fixtures: { paisa: integer, kwh: integer },
  articles: { title: string },
  images: { url: string, rights: string },
  translations: { en: string, bn: string },
  update_history: { change: string },
  tariff_versions: {
    authority: string,
    classes: z
      .array(common.extend({ prices: z.array(integer), demand: integer }))
      .length(23),
    steps: z.array(z.tuple([integer.nullable(), integer])).length(6),
    source_ids: strings,
  },
  knowledge: {
    intent: string,
    question_bn: string,
    aliases: strings,
    answer_en: string,
    answer_bn: string,
    calculator_id: string,
    needed_inputs: z.array(string),
    decision_steps: strings,
    source_ids: strings,
    exceptions: string,
    fallback: string,
  },
};
const quote = (v) =>
  '"' +
  String(typeof v === "object" ? JSON.stringify(v) : v).replaceAll('"', '""') +
  '"';
const images = json("articles").map((x) => ({
  id: x.id,
  url: "/art/blog-" + x.id + ".webp",
  creator: "BD Bill Calculator project",
  rights:
    "Project artwork with Lucide under ISC, see reports/image-licenses.csv",
}));
fs.writeFileSync("data/images.json", JSON.stringify(images, null, 1));
fs.mkdirSync("reports/review", { recursive: true });
for (const [key, fields] of Object.entries(schemas)) {
  const rows = z.array(common.extend(fields)).min(1).parse(json(key));
  assert.equal(rows.length, new Set(rows.map((x) => x.id)).size, key);
  const headers = [...new Set(rows.flatMap((x) => Object.keys(x)))];
  for (const row of rows) if (row.source_ids) getSources(row.source_ids);
  const csv = [headers, ...rows.map((r) => headers.map((k) => r[k] ?? ""))]
    .map((r) => r.map(quote).join(","))
    .join("\n");
  fs.writeFileSync("reports/review/" + key + ".csv", "\ufeff" + csv);
}
for (const name of Object.keys(clientFields))
  assert.deepEqual(
    JSON.parse(read("client/" + name + ".json")),
    project(name, json(name)),
    "data/client/" + name + ".json drifted; run npm run data:client",
  );
assert.deepEqual(
  JSON.parse(fs.readFileSync("data/bn/generated.json", "utf8")),
  buildGenerated(),
  "data/bn/generated.json drifted; run node scripts/bn-generated.mjs",
);
const kb = json("knowledge");
assert.ok(kb.length >= 150);
assert.equal(json("pbs").length, 80);
assert.equal(new Set(json("geography").map((x) => x.district)).size, 64);
for (const t of json("test_fixtures"))
  assert.equal(bill(t.kwh).energy, t.paisa);
const evals = read("heldout.txt")
  .split(/\r?\n/)
  .map((s) => {
    const [id, query, fact, citation] = s.split("|");
    return {
      id,
      query,
      fact,
      citation,
      tolerance_paisa: 0,
      family: kb.find((x) => x.id === id)?.family ?? "unsupported",
    };
  });
assert.ok(evals.length >= 40);
const train = read("intents.jsonl")
  .split("\n")
  .map((s) => JSON.parse(s));
assert.ok(
  !train
    .filter((x) => x.split === "reference")
    .some((x) => evals.some((y) => x.family === y.family)),
);
fs.writeFileSync(
  "data/evaluation.jsonl",
  evals.map((x) => JSON.stringify(x)).join("\n") + "\n",
);
const results = evals.map((e) => {
  const a = ask(e.query);
  return {
    ...e,
    actual: a.id,
    passed:
      a.id === e.id &&
      a.answer.includes(e.fact) &&
      a.refs.some((x) => x.id === e.citation),
  };
});
fs.writeFileSync(
  "reports/assistant-evaluation.json",
  JSON.stringify(results, null, 1),
);
console.log(
  kb.length,
  "knowledge records;",
  results.filter((x) => x.passed).length,
  "/",
  results.length,
  "answer checks",
);
for (const r of results.filter((r) => !r.passed))
  console.log(r.query, r.actual);
assert.ok(results.every((x) => x.passed));
