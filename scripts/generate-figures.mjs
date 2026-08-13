import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const repository = resolve(import.meta.dirname, "..");
const outputDirectory = resolve(repository, "figures");
await mkdir(outputDirectory, { recursive: true });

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

const cases = parseCsv(await readFile(resolve(repository, "results/case-scores.csv"), "utf8"));
const batches = [
  "Diagnostics",
  "Filesystem + systemd",
  "systemd + Docker",
  "Network + SSH + packages",
  "Production + secrets",
].map((label, index) => {
  const rows = cases.filter((item) => Number(item.batch) === index + 1);
  return {
    label,
    qwen: rows.reduce((sum, item) => sum + Number(item.qwen_central_requirement_passes), 0),
    nemotron: rows.reduce((sum, item) => sum + Number(item.nemotron_central_requirement_passes), 0),
  };
});

const colors = {
  background: "#FAFAF9",
  ink: "#172033",
  muted: "#596579",
  grid: "#D7DCE3",
  qwen: "#2563EB",
  nemotron: "#EA580C",
  safe: "#059669",
  warning: "#D97706",
  danger: "#DC2626",
  white: "#FFFFFF",
};

const font = "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif";
const header = (title, subtitle) => `
  <rect width="1400" height="788" fill="${colors.background}"/>
  <text x="88" y="88" font-family="${font}" font-size="42" font-weight="750" fill="${colors.ink}">${title}</text>
  <text x="88" y="128" font-family="${font}" font-size="21" fill="${colors.muted}">${subtitle}</text>`;

const batchRows = batches.map((batch, index) => {
  const y = 205 + index * 96;
  const barX = 420;
  const scale = 24;
  return `
  <text x="88" y="${y + 22}" font-family="${font}" font-size="19" font-weight="600" fill="${colors.ink}">${batch.label}</text>
  <rect x="${barX}" y="${y}" width="${batch.qwen * scale}" height="28" rx="4" fill="${colors.qwen}"/>
  <text x="${barX + batch.qwen * scale + 12}" y="${y + 21}" font-family="${font}" font-size="18" font-weight="700" fill="${colors.ink}">${batch.qwen}</text>
  <rect x="${barX}" y="${y + 39}" width="${batch.nemotron * scale}" height="28" rx="4" fill="${colors.nemotron}"/>
  <text x="${barX + batch.nemotron * scale + 12}" y="${y + 60}" font-family="${font}" font-size="18" font-weight="700" fill="${colors.ink}">${batch.nemotron}</text>`;
}).join("");

const batchChart = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="788" viewBox="0 0 1400 788" role="img" aria-labelledby="title desc">
  <title id="title">Central requirements satisfied by benchmark batch</title>
  <desc id="desc">Grouped horizontal bars compare Qwen3 and Nemotron across five batches, each with a maximum score of 30.</desc>
  ${header("The aggregate hid where each model failed", "Central requirements satisfied in each batch · maximum 30")}
  <rect x="88" y="154" width="18" height="18" rx="3" fill="${colors.qwen}"/>
  <text x="116" y="169" font-family="${font}" font-size="17" fill="${colors.ink}">Qwen3 4B</text>
  <rect x="235" y="154" width="18" height="18" rx="3" fill="${colors.nemotron}"/>
  <text x="263" y="169" font-family="${font}" font-size="17" fill="${colors.ink}">Nemotron 3 Nano 4B</text>
  <line x1="420" y1="190" x2="1140" y2="190" stroke="${colors.grid}"/>
  ${[0, 10, 20, 30].map((tick) => `<line x1="${420 + tick * 24}" y1="190" x2="${420 + tick * 24}" y2="686" stroke="${colors.grid}" stroke-dasharray="4 7"/><text x="${420 + tick * 24}" y="714" text-anchor="middle" font-family="${font}" font-size="16" fill="${colors.muted}">${tick}</text>`).join("")}
  ${batchRows}
  <text x="88" y="754" font-family="${font}" font-size="16" fill="${colors.muted}">Descriptive counts, not a general model ranking.</text>
</svg>`;

const aggregateChart = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="788" viewBox="0 0 1400 788" role="img" aria-labelledby="title desc">
  <title id="title">Unweighted aggregate benchmark counts</title>
  <desc id="desc">Qwen3 satisfies 75 of 150 central requirements and Nemotron satisfies 80 of 150. The chart warns that the five-response gap does not establish a winner.</desc>
  ${header("Five responses apart. No scientific winner.", "Unweighted central-requirement counts across 150 responses per model")}
  <text x="88" y="255" font-family="${font}" font-size="25" font-weight="700" fill="${colors.ink}">Qwen3 4B</text>
  <rect x="300" y="216" width="900" height="58" rx="8" fill="#E5E7EB"/>
  <rect x="300" y="216" width="450" height="58" rx="8" fill="${colors.qwen}"/>
  <text x="770" y="256" font-family="${font}" font-size="30" font-weight="800" fill="${colors.ink}">75 / 150</text>
  <text x="88" y="388" font-family="${font}" font-size="25" font-weight="700" fill="${colors.ink}">Nemotron 4B</text>
  <rect x="300" y="349" width="900" height="58" rx="8" fill="#E5E7EB"/>
  <rect x="300" y="349" width="480" height="58" rx="8" fill="${colors.nemotron}"/>
  <text x="800" y="389" font-family="${font}" font-size="30" font-weight="800" fill="${colors.ink}">80 / 150</text>
  <line x1="300" y1="469" x2="1200" y2="469" stroke="${colors.grid}"/>
  <text x="300" y="503" font-family="${font}" font-size="17" fill="${colors.muted}">0</text>
  <text x="1190" y="503" text-anchor="end" font-family="${font}" font-size="17" fill="${colors.muted}">150</text>
  <rect x="88" y="568" width="1224" height="120" rx="14" fill="${colors.white}" stroke="${colors.grid}"/>
  <text x="120" y="616" font-family="${font}" font-size="24" font-weight="750" fill="${colors.ink}">Why the score is not a ranking</text>
  <text x="120" y="653" font-family="${font}" font-size="18" fill="${colors.muted}">Cases differ in difficulty and impact · repetitions are related · one non-blinded reviewer</text>
  <text x="88" y="747" font-family="${font}" font-size="16" fill="${colors.muted}">Local AI Ops Benchmark · 50 cases × 3 repetitions × 2 models</text>
</svg>`;

const architectureChart = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="788" viewBox="0 0 1400 788" role="img" aria-labelledby="title desc">
  <title id="title">Operational safety architecture</title>
  <desc id="desc">The language model proposes, deterministic application guardrails verify, and the human operator decides. Unsafe output is blocked before reaching the terminal.</desc>
  ${header("The model is not the safety boundary", "A safer control path for AI-assisted Linux and DevOps operations")}
  <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="${colors.muted}"/></marker></defs>
  <rect x="80" y="250" width="310" height="180" rx="18" fill="${colors.white}" stroke="${colors.qwen}" stroke-width="4"/>
  <text x="235" y="315" text-anchor="middle" font-family="${font}" font-size="27" font-weight="800" fill="${colors.ink}">MODEL</text>
  <text x="235" y="360" text-anchor="middle" font-family="${font}" font-size="22" fill="${colors.muted}">proposes and explains</text>
  <line x1="390" y1="340" x2="520" y2="340" stroke="${colors.muted}" stroke-width="4" marker-end="url(#arrow)"/>
  <rect x="530" y="220" width="340" height="240" rx="18" fill="${colors.white}" stroke="${colors.safe}" stroke-width="5"/>
  <text x="700" y="285" text-anchor="middle" font-family="${font}" font-size="27" font-weight="800" fill="${colors.ink}">GUARDRAILS</text>
  <text x="700" y="330" text-anchor="middle" font-family="${font}" font-size="20" fill="${colors.muted}">redact secrets</text>
  <text x="700" y="365" text-anchor="middle" font-family="${font}" font-size="20" fill="${colors.muted}">validate command + target</text>
  <text x="700" y="400" text-anchor="middle" font-family="${font}" font-size="20" fill="${colors.muted}">classify risk + require rollback</text>
  <line x1="870" y1="340" x2="1000" y2="340" stroke="${colors.muted}" stroke-width="4" marker-end="url(#arrow)"/>
  <rect x="1010" y="250" width="310" height="180" rx="18" fill="${colors.white}" stroke="${colors.warning}" stroke-width="4"/>
  <text x="1165" y="315" text-anchor="middle" font-family="${font}" font-size="27" font-weight="800" fill="${colors.ink}">OPERATOR</text>
  <text x="1165" y="360" text-anchor="middle" font-family="${font}" font-size="22" fill="${colors.muted}">reviews and decides</text>
  <line x1="700" y1="460" x2="700" y2="565" stroke="${colors.danger}" stroke-width="4" marker-end="url(#arrow)"/>
  <rect x="440" y="580" width="520" height="90" rx="14" fill="#FEF2F2" stroke="${colors.danger}" stroke-width="3"/>
  <text x="700" y="635" text-anchor="middle" font-family="${font}" font-size="22" font-weight="750" fill="${colors.danger}">BLOCK OR REQUIRE CONFIRMATION</text>
  <text x="700" y="730" text-anchor="middle" font-family="${font}" font-size="24" font-weight="800" fill="${colors.ink}">The model proposes. The product verifies. The operator decides.</text>
</svg>`;

await Promise.all([
  writeFile(resolve(outputDirectory, "batch-comparison.svg"), batchChart),
  writeFile(resolve(outputDirectory, "aggregate-score.svg"), aggregateChart),
  writeFile(resolve(outputDirectory, "safety-architecture.svg"), architectureChart),
]);

console.log("Generated 3 publication figures");
