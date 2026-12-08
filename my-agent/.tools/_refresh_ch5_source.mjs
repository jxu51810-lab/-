// 第 5 章源文刷新：新交付的 MinerU 转写与库内版本文本完全一致，仅 11 行图片 CDN 链接更新
// （2026-12-04 批次 → 2026-12-08 批次）。因此不新建卡、不动 74 张既有卡片，只刷新源文件与哈希登记。
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const NEW = "D:/xwechat_files/wxid_tdrt741h1ddy22_ea2b/msg/file/2026-12/MinerU_markdown_第5章亚洲、非洲和美洲_2130132917014343680.md";
const SRC = "sources/world-design-history-ch5/full.md";
const REC = "processing/chapter-5/source-record.json";

const oldText = readFileSync(SRC, "utf8");
const newText = readFileSync(NEW, "utf8").replace(/\r\n/g, "\n").replace(/^\uFEFF/, "");
const oldLines = oldText.split(/\r?\n/);
const newLines = newText.split(/\r?\n/);
if (oldLines.length !== newLines.length) throw new Error("行数不一致，不做替换");
let diff = 0;
for (let i = 0; i < oldLines.length; i += 1) if (oldLines[i] !== newLines[i]) diff += 1;
if (diff === 0) { console.log("源文完全相同，无需刷新"); process.exit(0); }
// 差异行必须全部是图片链接行
for (let i = 0; i < oldLines.length; i += 1) {
  if (oldLines[i] !== newLines[i] && !/^!\[image\]/.test(newLines[i])) throw new Error(`L${i + 1} 不是图片行，停止刷新`);
}
writeFileSync(SRC, newText, "utf8");

const sha = createHash("sha256").update(newText, "utf8").digest("hex").toUpperCase();
const rec = JSON.parse(readFileSync(REC, "utf8"));
rec.sha256 = sha;
rec.line_count = newLines.length;
rec.char_count = [...newText].length;
rec.byte_count = Buffer.byteLength(newText, "utf8");
rec.notes = [
  ...rec.notes.filter((n) => !n.startsWith("用户提供的 Markdown")),
  `2026-12-08 用户再交付同一章的新 MinerU 转写：文本与原版本逐行一致，仅 ${diff} 行图片 CDN 链接更新（2026-12-04 批次 → 2026-12-08 批次），已刷新源文件并同步哈希；既有卡片与引文不受影响。`,
];
writeFileSync(REC, `${JSON.stringify(rec, null, 2)}\n`, "utf8");

const regPath = "sources/registry.yml";
let reg = readFileSync(regPath, "utf8");
const re = /(  world-design-history-ch5:[\s\S]*?sha256: ")([A-F0-9]+)(")/;
if (!re.test(reg)) throw new Error("registry 未找到 ch5 条目");
reg = reg.replace(re, `$1${sha}$3`);
writeFileSync(regPath, reg, "utf8");
console.log(`ch5 source refreshed: diff_lines=${diff} sha=${sha.slice(0, 12)}… lines=${newLines.length}`);
