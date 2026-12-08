// 导入收尾：① 引文竖线修正（全 specs-ch*，幂等）② 导入层 Topic 挂元层 ③ 测试条目补齐（按 manifest 实算）
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";

// ① 引文含半角 "|" 会被证据表 cell() 转义成全角 "｜" → 逐字回查失配；截到竖线前的逐字片段
let fixedFields = 0;
for (const dir of readdirSync("knowledge/batch").filter((d) => /^specs-ch\d+$/.test(d))) {
  for (const f of readdirSync(`knowledge/batch/${dir}`).filter((x) => x.endsWith(".json"))) {
    const p = `knowledge/batch/${dir}/${f}`;
    const j = JSON.parse(readFileSync(p, "utf8"));
    let touched = false;
    for (const c of j.cards) for (const fl of c.fields) {
      if (typeof fl.quote === "string" && fl.quote.includes("|")) {
        const cut = fl.quote.slice(0, fl.quote.indexOf("|")).trimEnd();
        if (!cut) throw new Error(`${c.slug}.${fl.name}: quote becomes empty`);
        fl.quote = cut; touched = true; fixedFields++;
      }
    }
    if (touched) writeFileSync(p, `${JSON.stringify(j, null, 2)}\n`, "utf8");
  }
}

// ② 导入层 Topic 挂到元层 theme-source-apparatus
const themePath = "knowledge/structure/themes/source-apparatus.md";
let theme = readFileSync(themePath, "utf8");
let attached = 0;
for (const f of readdirSync("knowledge/structure/topics").filter((x) => /^ch\d+-import\.md$/.test(x))) {
  const n = Number(f.match(/^ch(\d+)-/)[1]);
  const id = `topic-ch${n}-import`;
  if (theme.includes(`id: "${id}"`)) continue;
  const manifest = `knowledge/batch/ch${n}-manifest.json`;
  const count = existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")).cards.length : 0;
  const anchor = `  - id: "topic-ch16-source-apparatus"`;
  const at = theme.indexOf(anchor);
  const lineEnd = theme.indexOf("\n", at);
  theme = theme.slice(0, lineEnd + 1)
    + `  - id: "${id}"\n    note: "第 ${n} 章小节级机械导入条目 ${count} 张（元层；一步插入，未做实体级语义拆分，引文逐字取自源文行）。"\n`
    + theme.slice(lineEnd + 1);
  attached++;
}
writeFileSync(themePath, theme, "utf8");

// ③ 测试条目：按磁盘 manifest 实算条数补齐
const testPath = "tests/type_candidates.test.mjs";
let test = readFileSync(testPath, "utf8");
let added = 0;
for (const f of readdirSync("knowledge/batch").filter((x) => /^ch\d+-manifest\.json$/.test(x))) {
  const n = Number(f.match(/^ch(\d+)-/)[1]);
  if (test.includes(`name: "chapter-${n}"`)) continue;
  const count = JSON.parse(readFileSync(`knowledge/batch/${f}`, "utf8")).cards.length;
  const anchor = "      expectedCandidates: 111,\n    },";
  const at = test.indexOf(anchor);
  const lineEnd = test.indexOf("\n", at + anchor.length - 2);
  const block = `      expectedCandidates: 111,\n    },\n    {\n      name: "chapter-${n}",\n      path: resolve(TEST_DIR, "../processing/chapter-${n}/type-candidates.json"),\n      // ${count} 条候选，与 knowledge/batch/ch${n}-manifest.json 逐条对应（小节级机械导入）\n      expectedCandidates: ${count},\n    },`;
  test = test.slice(0, at) + block + test.slice(at + anchor.length);
  added++;
}
writeFileSync(testPath, test, "utf8");
console.log(`pipe_fixed=${fixedFields} topics_attached=${attached} test_entries_added=${added}`);
