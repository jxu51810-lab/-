import { readFileSync, globSync } from "node:fs";

const files = globSync("knowledge/units/**/*.md").filter((file) => !file.endsWith("README.md"));
const types = {};
const confidence = {};
const conflicts = [];

for (const file of files) {
  const text = readFileSync(file, "utf8");
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const type = frontmatter.match(/^type:\s*"?([^"\r\n]+)/m)?.[1];
  const level = frontmatter.match(/^confidence:\s*"?([^"\r\n]+)/m)?.[1];
  types[type] = (types[type] ?? 0) + 1;
  confidence[level] = (confidence[level] ?? 0) + 1;
  if (/^conflicts:/m.test(frontmatter)) conflicts.push(file.replaceAll("\\", "/"));
}

console.log(JSON.stringify({ cards: files.length, types, confidence, conflicts }, null, 2));
