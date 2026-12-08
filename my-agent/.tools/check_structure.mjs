import { readFileSync, globSync, existsSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const idOf = (text) => text.match(/^id:\s*"([^"]+)"/m)?.[1];

const topicFiles = globSync("knowledge/structure/topics/*.md");
const themeFiles = globSync("knowledge/structure/themes/*.md");
const dimensionFiles = globSync("knowledge/structure/dimensions/*.md");
const domainFiles = globSync("knowledge/structure/domains/*.md");

const topics = new Map();
const themes = new Map();
const dimensions = new Map();
const domains = new Map();
const errors = [];

for (const file of topicFiles) {
  const text = read(file);
  const id = idOf(text);
  const members = [...text.matchAll(/^\s*- ku:\s*"([^"]+)"/gm)].map((m) => m[1]);
  topics.set(id, { file, members });
  for (const ku of members) {
    if (!existsSync(`knowledge/${ku}.md`)) errors.push(`${id}: missing KU ${ku}`);
  }
}

for (const file of themeFiles) {
  const text = read(file);
  const id = idOf(text);
  const topicIds = [...text.matchAll(/^\s*- id:\s*"(topic-[^"]+)"/gm)].map((m) => m[1]);
  themes.set(id, { file, topicIds });
  for (const topicId of topicIds) if (!topics.has(topicId)) errors.push(`${id}: missing topic ${topicId}`);
}

for (const file of dimensionFiles) {
  const text = read(file);
  const id = idOf(text);
  const themeIds = [...text.matchAll(/^\s*- id:\s*"(theme-[^"]+)"/gm)].map((m) => m[1]);
  dimensions.set(id, { file, themeIds });
  for (const themeId of themeIds) if (!themes.has(themeId)) errors.push(`${id}: missing theme ${themeId}`);
}

for (const file of domainFiles) {
  const text = read(file);
  const id = idOf(text);
  const dimensionIds = [...text.matchAll(/^\s*- id:\s*"(dimension-[^"]+)"/gm)].map((m) => m[1]);
  domains.set(id, { file, dimensionIds });
  for (const dimensionId of dimensionIds) if (!dimensions.has(dimensionId)) errors.push(`${id}: missing dimension ${dimensionId}`);
}

const index = JSON.parse(read("knowledge/structure/_index.json"));
const expected = {
  topics: [...topics.values()].map((item) => item.members.length).sort((a, b) => a - b),
  themes: [...themes.values()].map((item) => item.topicIds.length).sort((a, b) => a - b),
  dimensions: [...dimensions.values()].map((item) => item.themeIds.length).sort((a, b) => a - b),
  domains: [...domains.values()].map((item) => item.dimensionIds.length).sort((a, b) => a - b),
};
const actual = {
  topics: index.topics.map((item) => item.members).sort((a, b) => a - b),
  themes: index.themes.map((item) => item.member_topics).sort((a, b) => a - b),
  dimensions: index.dimensions.map((item) => item.member_themes).sort((a, b) => a - b),
  domains: index.domains.map((item) => item.member_dimensions).sort((a, b) => a - b),
};
for (const key of Object.keys(expected)) {
  if (JSON.stringify(expected[key]) !== JSON.stringify(actual[key])) {
    errors.push(`index ${key} mismatch: expected ${JSON.stringify(expected[key])}, index ${JSON.stringify(actual[key])}`);
  }
}

// —— 覆盖度反查：卡片 → Topic → Theme → Dimension → Domain 必须逐层接上 ——
// 背景：2026-12-04 发现 3 张端点卡建成后从未进主题聚合，而结构检查当时只校验
// 「Topic 里的成员卡存在」与「索引计数对得上」，不校验「卡片是否被收录」，
// 所以 103/106 和 106/106 打印出来都是 OK。这里补上正向反查。
const cardIds = new Set(
  globSync("knowledge/units/*/*.md").map((file) =>
    file.replace(/\\/g, "/").replace(/^knowledge\//, "").replace(/\.md$/, ""),
  ),
);
const covered = new Set([...topics.values()].flatMap((item) => item.members));
const uncovered = [...cardIds].filter((id) => !covered.has(id)).sort();
if (uncovered.length) {
  errors.push(`${uncovered.length} 张卡不在任何 Topic 下: ${uncovered.join(", ")}`);
}

const inTheme = new Set([...themes.values()].flatMap((item) => item.topicIds));
for (const id of topics.keys()) if (!inTheme.has(id)) errors.push(`${id}: Topic 未挂到任何 Theme`);
const inDimension = new Set([...dimensions.values()].flatMap((item) => item.themeIds));
for (const id of themes.keys()) if (!inDimension.has(id)) errors.push(`${id}: Theme 未挂到任何 Dimension`);
const inDomain = new Set([...domains.values()].flatMap((item) => item.dimensionIds));
for (const id of dimensions.keys()) if (!inDomain.has(id)) errors.push(`${id}: Dimension 未挂到任何 Domain`);
if (domains.size === 0) errors.push("没有任何 Domain");

// 索引不只比计数：id 集合也必须一致，否则「条目数对、名字错」也能通过
const indexIds = {
  topics: index.topics.map((item) => item.id).sort(),
  themes: index.themes.map((item) => item.id).sort(),
  dimensions: index.dimensions.map((item) => item.id).sort(),
  domains: index.domains.map((item) => item.id).sort(),
};
const actualIds = {
  topics: [...topics.keys()].sort(),
  themes: [...themes.keys()].sort(),
  dimensions: [...dimensions.keys()].sort(),
  domains: [...domains.keys()].sort(),
};
for (const key of Object.keys(actualIds)) {
  if (JSON.stringify(indexIds[key]) !== JSON.stringify(actualIds[key])) {
    errors.push(`index ${key} id 集合不符: 实际 ${JSON.stringify(actualIds[key])}, 索引 ${JSON.stringify(indexIds[key])}`);
  }
}

console.log(
  `topics=${topics.size} themes=${themes.size} dimensions=${dimensions.size} domains=${domains.size} ` +
    `cards=${cardIds.size} covered=${cardIds.size - uncovered.length} topic_members=${covered.size}`,
);
if (errors.length) {
  console.error(`STRUCTURE ERRORS (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("structure-check: OK (members, links, index counts)");
}
