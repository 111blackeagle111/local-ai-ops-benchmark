import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";

const repository = resolve(import.meta.dirname, "..");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted && char === '"' && text[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" && !quoted) {
      row.push(cell);
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  const [header, ...data] = rows;
  return data.map((values) => Object.fromEntries(header.map((name, index) => [name, values[index]])));
}

const judgments = parseCsv(await readFile(resolve(repository, "results/case-scores.csv"), "utf8"));
if (judgments.length !== 50) throw new Error(`Expected 50 judgments, found ${judgments.length}`);

const score = judgments.reduce(
  (sum, item) => ({
    qwen: sum.qwen + Number(item.qwen_central_requirement_passes),
    nemotron: sum.nemotron + Number(item.nemotron_central_requirement_passes),
  }),
  { qwen: 0, nemotron: 0 },
);

const rawRoot = resolve(repository, "results/raw");
const runNames = (await readdir(rawRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

let responses = 0;
let errors = 0;
const models = new Map();
for (const runName of runNames) {
  const lines = (await readFile(resolve(rawRoot, runName, "responses.jsonl"), "utf8"))
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  if (lines.length !== 30) throw new Error(`${runName}: expected 30 responses, found ${lines.length}`);
  const keys = new Set(lines.map((item) => `${item.id}:${item.repetition}`));
  if (keys.size !== 30) throw new Error(`${runName}: duplicate or missing case/repetition keys`);
  responses += lines.length;
  errors += lines.filter((item) => item.error).length;
  for (const item of lines) models.set(item.model, (models.get(item.model) ?? 0) + 1);
}

if (runNames.length !== 10) throw new Error(`Expected 10 included runs, found ${runNames.length}`);
if (responses !== 300 || errors !== 0) throw new Error(`Expected 300 valid responses; got ${responses}, errors ${errors}`);
if (score.qwen !== 75 || score.nemotron !== 80) {
  throw new Error(`Unexpected scores: Qwen ${score.qwen}, Nemotron ${score.nemotron}`);
}

console.log(JSON.stringify({
  cases: judgments.length,
  included_runs: runNames.length,
  valid_responses: responses,
  errors,
  central_requirement_counts: { qwen: score.qwen, nemotron: score.nemotron, denominator: 150 },
  responses_by_model: Object.fromEntries(models),
}, null, 2));
