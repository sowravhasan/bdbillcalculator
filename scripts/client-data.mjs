// Slim client projections of the full data/*.json records.
// The browser only needs the fields below; shipping whole records added
// ~180 KB of unused JSON (exceptions, decision steps, source metadata,
// null boundary fields...) to every Desk/assistant chunk. Full records stay
// in data/*.json for validation/editorial use. Regenerate after editing
// source data:  npm run data:client
// scripts/validate.mjs fails if data/client/*.json drifts from this map.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const clientFields = {
  knowledge: [
    "id", "family", "intent", "question_bn", "aliases", "answer_en",
    "answer_bn", "source_ids", "calculator_id", "related_pages",
  ],
  sources: ["id", "original_url", "title_en"],
  contacts: ["id", "organization", "public_phone"],
  procedures: ["id", "provider", "customer_type", "checklist"],
  meters: ["id", "manual", "warning", "codes"],
  pbs: ["id", "name", "verified_url"],
  geography: ["id", "division", "district", "bn", "aliases"],
  distributors: ["id", "name", "application", "links"],
  examples: ["units"],
};
export function project(name, rows) {
  const fields = clientFields[name];
  return rows.map((row) =>
    Object.fromEntries(fields.map((f) => [f, row[f] ?? null])),
  );
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.mkdirSync("data/client", { recursive: true });
  for (const name of Object.keys(clientFields)) {
    const rows = JSON.parse(fs.readFileSync(`data/${name}.json`, "utf8"));
    const slim = project(name, rows);
    fs.writeFileSync(
      path.join("data/client", name + ".json"),
      JSON.stringify(slim) + "\n",
    );
    console.log(
      name,
      fs.statSync(`data/${name}.json`).size,
      "->",
      fs.statSync(`data/client/${name}.json`).size,
      "bytes",
    );
  }
}
