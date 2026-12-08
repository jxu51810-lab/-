// 结构层索引生成器。
// 存在的理由：_index.json 的 members / member_topics 是手工维护的快照，
// 2026-12-04 两次因为「加了成员忘了改计数」被 check_structure 拦下。
// 这里从 structure/*.md 直接派生，索引不再是第二份事实源。
import { readFileSync, writeFileSync, globSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const idOf = (t) => t.match(/^id:\s*"([^"]+)"/m)?.[1];
const titleOf = (t) => t.match(/^title:\s*"(.+)"$/m)?.[1] ?? "";

const topics = globSync("knowledge/structure/topics/*.md").sort().map((file) => {
  const text = read(file);
  return {
    id: idOf(text),
    title: titleOf(text),
    members: [...text.matchAll(/^\s*- ku:\s*"([^"]+)"/gm)].length,
    path: `topics/${file.replace(/\\/g, "/").split("/").pop()}`,
  };
});

const themes = globSync("knowledge/structure/themes/*.md").sort().map((file) => {
  const text = read(file);
  const ids = [...text.matchAll(/^\s*- id:\s*"(topic-[^"]+)"/gm)].map((m) => m[1]);
  return {
    id: idOf(text),
    title: titleOf(text),
    member_topics: ids.length,
    topics: ids,
    path: `themes/${file.replace(/\\/g, "/").split("/").pop()}`,
  };
});

const dimensions = globSync("knowledge/structure/dimensions/*.md").sort().map((file) => {
  const text = read(file);
  const ids = [...text.matchAll(/^\s*- id:\s*"(theme-[^"]+)"/gm)].map((m) => m[1]);
  return {
    id: idOf(text),
    title: titleOf(text),
    member_themes: ids.length,
    themes: ids,
    path: `dimensions/${file.replace(/\\/g, "/").split("/").pop()}`,
  };
});

const domains = globSync("knowledge/structure/domains/*.md").sort().map((file) => {
  const text = read(file);
  const ids = [...text.matchAll(/^\s*- id:\s*"(dimension-[^"]+)"/gm)].map((m) => m[1]);
  return {
    id: idOf(text),
    title: titleOf(text),
    member_dimensions: ids.length,
    dimensions: ids,
    path: `domains/${file.replace(/\\/g, "/").split("/").pop()}`,
  };
});

const index = {
  generated: new Date().toISOString().slice(0, 10),
  status: "active",
  note: "由 .tools/build_structure_index.mjs 从 structure/*.md 派生，本文件不再是手工维护的第二份事实源。",
  topics,
  themes,
  dimensions,
  domains,
};
writeFileSync("knowledge/structure/_index.json", `${JSON.stringify(index, null, 2)}\n`, "utf8");

const memberSum = topics.reduce((n, t) => n + t.members, 0);
console.log(
  `index rebuilt: topics=${topics.length} themes=${themes.length} ` +
    `dimensions=${dimensions.length} domains=${domains.length} topic_members=${memberSum}`,
);
