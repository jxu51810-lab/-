// 把 posada-arroyo-press 从 predicate_gap（object 缺）转为 blocked_endpoint（第 14 章先例）。
import { readFileSync, writeFileSync } from "node:fs";
const candP = "knowledge/relations/_candidates.json";
const revP = "knowledge/relations/_reviews.jsonl";
const cand = JSON.parse(readFileSync(candP, "utf8"));
const c = cand.candidates.find((x) => x.id === "rel-jose-guadalupe-posada-arroyo-press");
if (!c) throw new Error("candidate not found");
c.status = "unsupported";
c.contract_status = "blocked_endpoint";
delete c.object;
c.subject_text = "安东尼奥·贝内加斯·阿罗约的印刷企业（企业无机构卡；阿罗约本人为 person 卡）";
c.blocked_by = ["units/institutions/antonio-vanegas-arroyo-press（机构卡未建，阿罗约现立为 person 卡）"];
c.unblock_action = "为阿罗约印刷企业建 institution 卡后，可将本候选改建「波萨达受雇于该企业」的正式边（仍需先登记受雇谓词）。";
c.note = "受雇于印刷企业＝任职谓词缺口；企业无机构卡（阿罗约立的是 person 卡）；端点缺失按 blocked_endpoint 登记。";
c.gapReason = "blocked_endpoint";
writeFileSync(candP, JSON.stringify(cand, null, 2) + "\n", "utf8");

const reviews = readFileSync(revP, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
const r = reviews.find((x) => x.relation_id === "rel-jose-guadalupe-posada-arroyo-press");
if (!r) throw new Error("review not found");
r.verdict = "blocked";
r.kds_status = "endpoint_missing";
writeFileSync(revP, reviews.map((x) => JSON.stringify(x)).join("\n") + "\n", "utf8");
console.log("converted to blocked_endpoint");
