import { readFile, readdir } from "node:fs/promises";
import { relative, resolve } from "node:path";

const repository = resolve(import.meta.dirname, "..");
const ignored = new Set([".git"]);
const findings = [];
const allowedGeneratedExamples = new Set(["192.168.1.10", "192.168.1.100"]);
const rules = [
  ["surname-derived identifier", /\x6d\x61\x63\x63\x61(?:\x66(?:\x65|\x69)\x6f)?|\b\x66\x65\x6f\b/gi],
  ["Unsloth API key", /sk-unsloth-[A-Za-z0-9_-]+/g],
  ["generic sk token", /\bsk-[A-Za-z0-9_-]{20,}\b/g],
  ["GitHub token", /\b(?:ghp|github_pat)_[A-Za-z0-9_]{20,}\b/g],
  ["AWS access key", /\bAKIA[A-Z0-9]{16}\b/g],
  ["private network address", /\b(?:10\.(?:\d{1,3}\.){2}\d{1,3}|192\.168\.(?:\d{1,3}\.)\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.(?:\d{1,3}\.)\d{1,3})\b/g],
  ["private key material", /-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----/g],
];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (ignored.has(entry.name) || entry.name === "scan-sensitive.mjs") continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(path);
      continue;
    }
    const content = await readFile(path, "utf8");
    for (const [name, expression] of rules) {
      for (const match of content.matchAll(expression)) {
        const line = content.slice(0, match.index).split("\n").length;
        if (name === "private network address" && allowedGeneratedExamples.has(match[0]) &&
            relative(repository, path).startsWith("results/raw/")) continue;
        findings.push({ file: relative(repository, path), line, rule: name, match: match[0] });
      }
    }
  }
}

await walk(repository);
if (findings.length) {
  console.error(JSON.stringify(findings, null, 2));
  process.exitCode = 1;
} else {
  console.log("Sensitive-data scan passed");
}
