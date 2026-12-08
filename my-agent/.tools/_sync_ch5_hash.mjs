// 同步第 5 章源文哈希的硬编码点：check_source_ch5.mjs 的期望常量 + type-candidates 的 source_sha256。
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const SRC = "sources/world-design-history-ch5/full.md";
const sha = createHash("sha256").update(readFileSync(SRC, "utf8"), "utf8").digest("hex").toUpperCase();
const OLD = "BB12921C8BA07F1A035BC4C27F37455D3F29E7CF41F3B528FDBDF279478E6C05";

const c = ".tools/check_source_ch5.mjs";
let cs = readFileSync(c, "utf8");
if (cs.includes(OLD)) { cs = cs.replaceAll(OLD, sha); writeFileSync(c, cs, "utf8"); console.log("check_source_ch5.mjs 已更新期望哈希"); }
else console.log("check_source_ch5.mjs 无旧哈希（跳过）");

const k = "processing/chapter-5/type-candidates.json";
let ks = readFileSync(k, "utf8");
if (ks.includes(OLD)) { ks = ks.replaceAll(OLD, sha); writeFileSync(k, ks, "utf8"); console.log("type-candidates.json 已更新 source_sha256"); }
else console.log("type-candidates.json 无旧哈希（跳过）");

const r = "sources/registry.yml";
let rs = readFileSync(r, "utf8");
if (rs.includes(OLD)) { rs = rs.replaceAll(OLD, sha); writeFileSync(r, rs, "utf8"); console.log("registry.yml 已更新"); }
else console.log("registry.yml 无旧哈希（跳过）");
console.log("new sha:", sha);
