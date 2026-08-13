import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(target));
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(target);
  }

  return files;
}

function joinText(lines) {
  return lines.map((line) => line.trim()).reduce((joined, line) => {
    if (!joined) return line;
    return `${joined}${joined.endsWith("-") ? "" : " "}${line}`;
  }, "").replace(/\s+/g, " ");
}

function formatBlock(lines) {
  if (lines.length < 2) return lines;

  if (lines.every((line) => /^\s*>/.test(line))) {
    return [`> ${joinText(lines.map((line) => line.replace(/^\s*>\s?/, "")))}`];
  }

  const listItem = /^(\s*)([-+*]|\d+[.)])\s+(.*)$/;
  if (listItem.test(lines[0])) {
    if (lines.some((line) => /^\s{2,}([-+*]|\d+[.)])\s+/.test(line) || /^\s{4,}\S/.test(line))) return lines;

    const items = [];
    let current = null;
    for (const line of lines) {
      const match = line.match(listItem);
      if (match && match[1].length === 0) {
        if (current) items.push(current);
        current = `${match[2]} ${match[3].trim()}`;
      } else if (current) {
        current += ` ${line.trim()}`;
      } else {
        return lines;
      }
    }
    if (current) items.push(current);
    return items;
  }

  const structural = /^(\s{4,}|#{1,6}\s|\|(?:.*\|)?\s*$|<!--|-->|<[^>]+>|\[[^\]]+\]:|[-*_]{3,}\s*$)/;
  if (lines.some((line) => structural.test(line))) return lines;
  if (lines.some((line) => /(?: {2}|\\)$/.test(line))) return lines;

  return [joinText(lines)];
}

function unwrapMarkdown(source) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const output = [];
  let block = [];
  let fence = null;

  const flush = () => {
    if (block.length) output.push(...formatBlock(block));
    block = [];
  };

  for (const line of lines) {
    const marker = line.match(/^\s*(```+|~~~+)/)?.[1];
    if (fence) {
      output.push(line);
      if (marker?.startsWith(fence[0])) fence = null;
      continue;
    }
    if (marker) {
      flush();
      fence = marker;
      output.push(line);
      continue;
    }
    if (line.trim() === "") {
      flush();
      output.push("");
      continue;
    }
    block.push(line);
  }
  flush();

  return `${output.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`;
}

let changed = 0;
for (const file of await markdownFiles(root)) {
  const before = await readFile(file, "utf8");
  const after = unwrapMarkdown(before);
  if (after === before) continue;
  await writeFile(file, after, "utf8");
  changed += 1;
  console.log(path.relative(root, file));
}

console.log(`Normalized ${changed} Markdown files`);
