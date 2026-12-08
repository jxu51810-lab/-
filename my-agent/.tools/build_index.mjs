import { readFileSync, writeFileSync, globSync } from "node:fs";

const cards = [];
const byType = {};

for (const file of globSync("knowledge/units/**/*.md").filter((path) => !path.endsWith("README.md"))) {
  const text = readFileSync(file, "utf8");
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const type = frontmatter.match(/^type:\s*"([^"]+)"/m)?.[1];
  const title = frontmatter.match(/^title:\s*"([^"]+)"/m)?.[1];
  const nameEn = frontmatter.match(/^name_en:\s*"([^"]+)"/m)?.[1];
  const confidence = frontmatter.match(/^confidence:\s*"([^"]+)"/m)?.[1];
  const evidenceStatus = frontmatter.match(/^evidence_status:\s*"([^"]+)"/m)?.[1];
  const kuId = file.replaceAll("\\", "/").replace(/^knowledge\//, "").replace(/\.md$/, "");
  const evidence = file.replaceAll("\\", "/").replace("/units/", "/evidence/");
  byType[type] = (byType[type] ?? 0) + 1;
  cards.push({ ku_id: kuId, type, title, name_en: nameEn, confidence, evidence_status: evidenceStatus, card: file.replaceAll("\\", "/"), evidence });
}

cards.sort((a, b) => a.ku_id.localeCompare(b.ku_id));
// generated 原为写死的 "2026-12-03"，第 4、5 章入库后一直没改，索引悄悄停在 170 卡。
// 现按运行日期写，并可显式传参覆盖。
const generated = process.argv[2] ?? new Date().toISOString().slice(0, 10);
writeFileSync(
  "knowledge/_index.json",
  `${JSON.stringify({ generated, count: cards.length, by_type: byType, cards }, null, 2)}\n`,
  "utf8",
);
console.log(`indexed cards=${cards.length} generated=${generated} types=${JSON.stringify(byType)}`);
