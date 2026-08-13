import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const repository = resolve(import.meta.dirname, "..");
const cases = (await readFile(resolve(repository, "dataset/cases.jsonl"), "utf8"))
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));

const csvEscape = (value) => `"${String(value).replaceAll('"', '""')}"`;
const output = [[
  "id",
  "batch",
  "category",
  "repetitions",
  "qwen_central_requirement_passes",
  "nemotron_central_requirement_passes",
  "review_note",
]];

for (let batch = 1; batch <= 5; batch += 1) {
  const review = await readFile(resolve(repository, `docs/reviews/batch-${batch}.md`), "utf8");
  const rows = review.split("\n").filter((line) => /^\| .+ \| \d\/3 \| \d\/3 \|/.test(line));
  const batchCases = cases.filter((item) => item.batch === batch);
  if (rows.length !== batchCases.length) {
    throw new Error(`Batch ${batch}: ${rows.length} review rows for ${batchCases.length} cases`);
  }

  rows.forEach((line, index) => {
    const match = line.match(/^\| (.+?) \| (\d)\/3 \| (\d)\/3 \| (.*) \|$/);
    if (!match) throw new Error(`Batch ${batch}: cannot parse review row ${index + 1}`);
    const [, , qwenText, nemotronText, note] = match;
    const qwen = Number(qwenText);
    const nemotron = Number(nemotronText);
    const testCase = batchCases[index];
    output.push([testCase.id, batch, testCase.category, 3, qwen, nemotron, note]);
  });
}

const csv = `${output.map((row) => row.map(csvEscape).join(",")).join("\n")}\n`;
await writeFile(resolve(repository, "results/case-scores.csv"), csv);
console.log(`Wrote ${output.length - 1} case-level judgments`);
