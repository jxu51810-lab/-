// 把各批次的证据行判读与陈述判读合并成全库两件套。
// 分片文件名从 knowledge/evidence/ 派生（形如 _<批次>_review.yml / _<批次>_claim_reviews.jsonl），
// 不再写死 ch3/ch4/ch5/ch6 —— 新增一章不必回来改这里。
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";

const DIR = "knowledge/evidence";
const names = existsSync(DIR) ? readdirSync(DIR) : [];

const parts = (suffix, mergedName) =>
  names
    .filter((n) => n.endsWith(suffix) && n !== mergedName)
    .sort()
    .map((n) => `${DIR}/${n}`);

const reviewParts = parts("_review.yml", "_review.yml");
const claimParts = parts("_claim_reviews.jsonl", "_claim_reviews.jsonl");

// 底数为 0 时原脚本照样写空文件并报 merged 0，_review.yml 变成空壳而 check_pilot 只会说
// "evidence has no review entry"，查不到真正原因。这里直接抛错。
if (reviewParts.length === 0) throw new Error(`${DIR} 下没有 *_review.yml 分片，合并会产出空文件`);
if (claimParts.length === 0) throw new Error(`${DIR} 下没有 *_claim_reviews.jsonl 分片，合并会产出空文件`);
if (reviewParts.length !== claimParts.length) {
  throw new Error(`证据判读分片 ${reviewParts.length} 个、陈述判读分片 ${claimParts.length} 个，数量不一致`);
}

writeFileSync(
  `${DIR}/_review.yml`,
  `${reviewParts.map((path) => readFileSync(path, "utf8").trimEnd()).join("\n\n")}\n`,
  "utf8",
);
writeFileSync(
  `${DIR}/_claim_reviews.jsonl`,
  `${claimParts.map((path) => readFileSync(path, "utf8").trimEnd()).join("\n")}\n`,
  "utf8",
);

console.log(`merged ${reviewParts.length} review parts: ${reviewParts.map((p) => p.split("/").pop()).join(", ")}`);
console.log(`merged ${claimParts.length} claim parts: ${claimParts.map((p) => p.split("/").pop()).join(", ")}`);
