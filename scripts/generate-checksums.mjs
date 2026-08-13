import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { relative, resolve } from "node:path";

const repository = resolve(import.meta.dirname, "..");
const excludedDirectories = new Set([".git", "node_modules", "new"]);
const excludedFiles = new Set(["CHECKSUMS.sha256"]);
const files = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && excludedDirectories.has(entry.name)) continue;
    if (entry.isFile() && excludedFiles.has(entry.name)) continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.isFile()) files.push(path);
  }
}

await walk(repository);
files.sort((left, right) => relative(repository, left).localeCompare(relative(repository, right)));
const lines = [];
for (const file of files) {
  const digest = createHash("sha256").update(await readFile(file)).digest("hex");
  lines.push(`${digest}  ${relative(repository, file)}`);
}
await writeFile(resolve(repository, "CHECKSUMS.sha256"), `${lines.join("\n")}\n`);
console.log(`Wrote hashes for ${lines.length} files`);

