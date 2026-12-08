import { readFileSync, existsSync } from "node:fs";
import { globSync } from "node:fs";
import { buildInventory } from "./_inventory.mjs";

const errors = [];

// 从磁盘派生，不写死章号：新增 processing/chapter-N/type-candidates.json 即自动纳入
const manifestPaths = globSync("processing/chapter-*/type-candidates.json").sort();
const manifests = manifestPaths.map((path) => JSON.parse(readFileSync(path, "utf8")));
const approved = manifests
  .flatMap((m) => m.candidates)
  .filter((c) => c.status === "approved_for_drafting")
  .map((c) => c.id);

if (manifestPaths.length === 0) errors.push("processing/chapter-*/type-candidates.json 一个都没读到");
if (approved.length === 0) errors.push("approved_for_drafting 为 0 条，此时覆盖结论无意义");

// 关键改动：登记表必须反查得到磁盘上的真实卡片，而不是只和另一份登记表对得上
const inventory = buildInventory();
errors.push(...inventory.errors);

// knowledge/_index.json 是生成物，没人核对就会悄悄停更（曾长期停在 170 卡）。
// 这里只比对计数与类型分布，不比对内容——内容由 build_index.mjs 从磁盘派生。
if (existsSync("knowledge/_index.json")) {
  const index = JSON.parse(readFileSync("knowledge/_index.json", "utf8"));
  if (index.count !== inventory.disk.length) {
    errors.push(`knowledge/_index.json: count=${index.count}，磁盘实有 ${inventory.disk.length} 张（需重跑 .tools/build_index.mjs）`);
  }
  const diskByType = {};
  for (const card of inventory.entries) diskByType[card.type] = (diskByType[card.type] ?? 0) + 1;
  for (const [type, n] of Object.entries(diskByType)) {
    if ((index.by_type?.[type] ?? 0) !== n) {
      errors.push(`knowledge/_index.json: ${type} 记 ${index.by_type?.[type] ?? 0} 张，磁盘实有 ${n} 张`);
    }
  }
} else {
  errors.push("knowledge/_index.json 缺失：知识元总索引未生成");
}

const covered = inventory.entries.map((e) => e.candidate_id);
const missing = approved.filter((id) => !covered.includes(id));
const extra = covered.filter((id) => !approved.includes(id));
const duplicates = covered.filter((id, index) => covered.indexOf(id) !== index);

if (covered.length !== inventory.disk.length) {
  errors.push(`登记卡片 ${covered.length} 张，磁盘实有 ${inventory.disk.length} 张`);
}

const byType = {};
for (const card of inventory.entries) {
  byType[card.type] = (byType[card.type] ?? 0) + 1;
}

// 来源分项：按清单文件名统计，不写死章号
const originCounts = {};
for (const entry of inventory.entries) {
  const key = entry.origin.endsWith(".md") ? "pilot" : entry.origin.split("/").pop();
  originCounts[key] = (originCounts[key] ?? 0) + 1;
}
const originText = Object.entries(originCounts)
  .map(([key, value]) => `${key}=${value}`)
  .join(" ");
console.log(`approved=${approved.length} ${originText} covered=${covered.length} disk_cards=${inventory.disk.length}`);
console.log("cards_by_type=" + JSON.stringify(byType));
if (missing.length) console.error("missing: " + missing.join(", "));
if (extra.length) console.error("extra: " + extra.join(", "));
if (duplicates.length) console.error("duplicates: " + [...new Set(duplicates)].join(", "));

if (errors.length) {
  console.error(`ERRORS (${errors.length}):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exitCode = 1;
} else {
  console.log("coverage-check: OK (approved 全部有卡，且每张登记的卡都在磁盘上)");
}
