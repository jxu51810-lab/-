// 第 16 章结构层（Topic + Theme）生成器。
// 只写第 16 章新增的 11 个 Topic 与 4 个 Theme；Dimension / Domain / 元层 Theme 的成员另行更新。
// 设计纪律（前 11 章沿用）：
//   1) Topic 按「地区 + 分析问题」切，不照抄小节标题——本章是「加拿大、澳大利亚和新西兰」通史章，
//      小节标题（期刊／海报／著作等）是版式／书目层标题，不是研究问题。
//   2) 每张第 16 章卡片必须恰好进一个 Topic（本章 425 张全部单归属），漏一张或重一张即抛错。
//   3) 史料层 Topic 不进历史 Theme，而挂到既有的元层 theme-source-apparatus。
//   4) 角色默认由类型派生（ROLE_BY_TYPE），本章无一处需要覆盖。
//   5) 成员清单不写死：从 specs-ch16 的 location 小节字段按 SECTION_MAP 派生，行序确定，
//      避免「写死的清单」复发性 bug 家族（ch11/ch12 教训）。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-07";
const CH13_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch16").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch16/${file}`, "utf8")).cards) {
      const section = (card.location ?? "").match(/`([^`]+)`/)?.[1] ?? "（未标注小节）";
      out.push({ slug: card.slug, type: card.type, summary: card.sentence_summary, section });
    }
  }
  return out;
})();
const TYPE_DIR = {
  person: "persons", institution: "institutions", place: "places", work: "works",
  publication: "publications", term: "terms", procedure: "procedures", event: "events",
  culture: "cultures", polity: "polities",
};
const TYPE_OF = new Map(CH13_SLUGS.map((c) => [c.slug, c.type]));
const KU_OF = new Map(CH13_SLUGS.map((c) => [c.slug, `${TYPE_DIR[c.type]}/${c.slug}`]));
const SUMMARY_OF = new Map(CH13_SLUGS.map((c) => [c.slug, c.summary]));
const TITLE_OF = new Map(
  CH13_SLUGS.map((c) => {
    const text = readFileSync(`knowledge/units/${KU_OF.get(c.slug)}.md`, "utf8");
    return [c.slug, (text.match(/^title:[ ]*"(.+)"$/m)?.[1] ?? c.slug).replaceAll('"', "”")];
  }),
);

const SECTION_ORDER = new Map(
  [
    "## · 简介", "## ·印度", "## 印度的设计教育", "## 会展", "## 对工业化的兴趣", "## 出版和广告",
    "## ·非洲", "## 南非", "## 殖民地图形", "## 越南", "## 荷属东印度群岛", "## ·暹罗",
    "（未标注小节）",
  ].map((s, i) => [s, i]),
);
const TOPICS = [
  {
    slug: "ch16-colonial-display",
    id: "topic-ch16-colonial-display",
    title: "殖民展示的视觉体制",
    question: "19 世纪各大展会如何制造「文明的西方人 vs 蒙昧的原住民」的拟制差异，并把殖民地生产排除在工业设计之外？",
    sections: ["## · 简介"],
    boundary:
      "本 Topic 收章引言（L8—L16）：列强经济霸权、原住民展示、工业制造系统之外的生产行为。它不收各地区具体内容。判断：「拟制差异」「不被工业设计认可」均按 source_claim 记，不代写批判结论。",
    evidence: "成员数由 SECTION_MAP 从 specs-ch16 派生；引言 L8—L16。",
  },
  {
    slug: "ch16-india",
    id: "topic-ch16-india",
    title: "印度：殖民展示、铁路与去工业化",
    question: "1851 年博览会的印度会场、铁路双层车厢与「去工业化」如何呈现同一枚硬币：殖民经济榨取与本土设计适应？",
    sections: ["## ·印度"],
    boundary:
      "本 Topic 收印度导论节（L20—L61）：水晶宫印度会场、罗耶尔、大象献礼、孟加拉侵占与 1857 兵变、达尔豪西与铁路扩张、双层车厢色彩系统、去工业化。它不收设计教育（归教育 Topic）。判断：① 「1859 年完全统治」按 basic_fact 记；② 车厢三色系统为源文给出的对应关系。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L20—L61。",
  },
  {
    slug: "ch16-india-education",
    id: "topic-ch16-india-education",
    title: "印度的设计教育：从力学研究所到梅奥艺术学院",
    question: "殖民设计教育（加尔各答/马德拉斯/吉吉学校/梅奥）与本土政权主导的斋浦尔学校，分别培养「工匠」还是「设计师」？伯德伍德的工艺浪漫主义如何与帝国主义政策合流？",
    sections: ["## 印度的设计教育"],
    boundary:
      "本 Topic 收设计教育节（L65—L90）：柯本、亨特、吉吉学校与吉吉拜、洛克伍德·吉卜林、拜·朗姆·孙与奥斯本庄园、《印度艺术与工业周刊》、伯德伍德与《印度的工业艺术》、斋浦尔学校与柯夫塔加莉。它不收会展（归会展 Topic）。判断：① 创办机构一律不立正式边（第 14 章先例）；② 「1860 年孙成立公共事业部」主语归属存疑，照录不取舍。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L65—L90。",
  },
  {
    slug: "ch16-india-exhibitions",
    id: "topic-ch16-india-exhibitions",
    title: "印度的会展：斋浦尔展览与 1886 伦敦殖民展会",
    question: "本地政权出资的斋浦尔展览与英国主办的殖民文化与印度文明展会，如何分别呈现「保护传统」与「殖民宣传」？",
    sections: ["## 会展"],
    boundary:
      "本 Topic 收会展节（L94—L107）：斋浦尔展览与亨得利、瓜廖尔大门、1886 伦敦展会与印度展区。判断：① 提洛森「当地人民主动发起」按学者评述记；② J.B.基思全名源文未给，不立卡。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L94—L107。",
  },
  {
    slug: "ch16-india-industrialization",
    id: "topic-ch16-india-industrialization",
    title: "印度对工业化的诉求：斯瓦黛西到国民大会党",
    question: "拉内德的斯瓦黛西、博斯的科学工业与那鲁吉的贫困理论，如何在 19 世纪末汇成印度工业化的思想基础？",
    sections: ["## 对工业化的兴趣"],
    boundary:
      "本 Topic 收工业化诉求节（L111—L121）：拉内德与斯瓦黛西、博斯与科学工业、印度工业协会、印度国民大会党与那鲁吉。判断：① 斯瓦黛西/科学工业提出者进 proposed_by 字段；② 1903—1908 抵制运动超出本章时段，按背景提及处理。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L111—L121。",
  },
  {
    slug: "ch16-india-publishing",
    id: "topic-ch16-india-publishing",
    title: "印度的出版与广告：孟加拉活字到瓦尔玛石印",
    question: "从威尔肯与卡玛卡的孟加拉活字、赛兰普铸刻厂，到《德里速写集》的殖民讽刺与 Basantak 的反讽，再到瓦尔玛的神话石印广告，印度出版业走出了一条什么链？",
    sections: ["## 出版和广告"],
    boundary:
      "本 Topic 收出版和广告节（L125—L185）：《孟加拉公报》群、威尔肯、卡玛卡、《孟加拉语语法》、赛兰普米申出版社、巴各吉与加尔各答艺术工作室、《德里速写集》、Basantak、瓦尔玛与 Ravi Varma 出版社、《沙坤塔拉的诞生》广告版。它不收书目。判断：① 瓦尔玛创办出版社记谓词缺口；② 梅林牌婴儿食品广告细节按源文照录。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L125—L185。",
  },
  {
    slug: "ch16-africa",
    id: "topic-ch16-africa",
    title: "非洲：瓜分、机枪、工艺连续性与殖民广告",
    question: "瓜分非洲的武器（加特林、马克沁）与几乎未变的家庭用品工艺、皮尔斯肥皂与祖鲁海报的殖民图形，如何在同一大陆并存？",
    sections: ["## ·非洲", "## 南非", "## 殖民地图形"],
    boundary:
      "本 Topic 收非洲全部内容层（L189—L235）：瓜分非洲、加特林与马克沁机枪、1898 苏丹战役、家庭用品工艺与性别分工、戴恩枪、南非殖民史与 1910 联邦、罗兹与戴比尔斯、皮尔斯肥皂苏丹广告、邦布拉鞋油、谢雷特祖鲁海报。判断：① 加特林/马克沁发明为正式边（发明者→器物合法）；② 罗兹-戴比尔斯为联合创办谓词缺口。",
    evidence: "成员数由 SECTION_MAP 派生；三节在 L189—L235。",
  },
  {
    slug: "ch16-southeast-asia",
    id: "topic-ch16-southeast-asia",
    title: "越南与荷属东印度群岛：掠夺型殖民与宫廷工艺",
    question: "法国的印度支那开发（杜梅、河内博览会）与荷兰的耕作制度如何都不给殖民地留下工业基础？爪哇宫廷工艺为何反而在殖民体制外保持完整？",
    sections: ["## 越南", "## 荷属东印度群岛"],
    boundary:
      "本 Topic 收东南亚两节（L241—L261）：法国入侵越南、杜梅、河内博览会与杜芙海报、耕作制度、爪哇宫廷工艺、1914 三宝垄殖民地博览会与哈恩海报。判断：① Bloembergen 书目条目为残条（被节标题截断），年份缺失照录不补；② 博览会海报作者为受托谓词缺口。",
    evidence: "成员数由 SECTION_MAP 派生；两节在 L241—L261。",
  },
  {
    slug: "ch16-siam",
    id: "topic-ch16-siam",
    title: "暹罗：未殖民国家的印刷现代化",
    question: "暹罗如何在未被殖民的前提下，经由布莱德利、蒙固王完成印刷出版现代化？暹罗主题的外国广告（普兰巧克力）又如何区别于刻板殖民图形？",
    sections: ["## ·暹罗"],
    boundary:
      "本 Topic 收暹罗节（L266—L285）：《泰式语法》、布莱德利与《曼谷记录者》、蒙固王与《皇家公报》、佛像平版画与普兰巧克力交易卡。判断：① 暹罗 1939 年改名泰国为名称沿革；② 普兰卡「更尊重暹罗文化」按源文评述记。",
    evidence: "成员数由 SECTION_MAP 派生；本节 L266—L285。",
  },
  {
    slug: "ch16-source-apparatus",
    id: "topic-ch16-source-apparatus",
    title: "第 16 章参考文献（史料层）",
    question: "本章书目（综合/印度/非洲/荷属东印度群岛/暹罗、著作章节、网络资料）如何支撑亚非前工业化地区的证据层？",
    sections: ["（未标注小节）"],
    boundary:
      "本 Topic 收本章参考文献区（L289—L451）的 27 条书目卡：author 不立字段（CC-01）；Purbrick 条目跨 L339—L345 拼合；L393 无作者行（承接 Mitter）照录不补；L447 单行双条目（Spear/Tillotson）硬拆处照录；Bloembergen 残条年份缺失照录不补。它不收任何内容层实体。",
    evidence: "成员数由 SECTION_MAP 派生；书目区 L289—L451，27 条。",
  },
];

const THEMES = [
  {
    slug: "ch16-colonial-extraction",
    id: "theme-ch16-colonial-extraction",
    title: "殖民榨取下的设计与工艺",
    statement:
      "印度（去工业化）、非洲（机枪征服与工艺连续性）、越南与荷属东印度群岛（不引入技术的资源掠夺）共享同一结构：殖民经济把殖民地限定为原材料产地与成品市场，本土设计只能在工艺传统或殖民展示框架内存续；暹罗作为未殖民对照样本，反而完成了印刷现代化。",
    topics: [
      ["topic-ch16-colonial-display", "语境：殖民展示体制。"],
      ["topic-ch16-india", "印度：铁路与去工业化。"],
      ["topic-ch16-africa", "非洲：机枪、工艺与殖民广告。"],
      ["topic-ch16-southeast-asia", "越南与荷属东印度：掠夺型殖民。"],
      ["topic-ch16-siam", "暹罗：未殖民的对照样本。"],
    ],
    boundary:
      "本 Theme 收「殖民经济结构」，不收印度的教育/会展/出版（归印度的制度性回应 Theme）。判断：① 「去工业化」是源文术语，按 source_claim 记；② 各地「唯一未被殖民」等「第一/唯一」均单源照录。",
    evidence: "五个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L8—L285。",
  },
  {
    slug: "ch16-india-institutional-response",
    id: "theme-ch16-india-institutional-response",
    title: "印度的制度性回应：教育、会展与出版",
    statement:
      "印度是本章制度密度最高的地区：殖民设计学校（吉吉、梅奥）与本土政权学校（斋浦尔）并行，本土出资的斋浦尔展览与殖民宣传展会对照，孟加拉活字到瓦尔玛石印的出版链又提供了大众图像市场——制度回应的多样性是印度线区别于非洲/东南亚的关键。",
    topics: [
      ["topic-ch16-india-education", "设计教育：殖民学校 vs 斋浦尔学校。"],
      ["topic-ch16-india-exhibitions", "会展：斋浦尔展览 vs 伦敦殖民展会。"],
      ["topic-ch16-india-industrialization", "工业化诉求：斯瓦黛西与国大党。"],
      ["topic-ch16-india-publishing", "出版与广告：活字、讽刺画与神话石印。"],
    ],
    boundary:
      "本 Theme 收印度的四条制度线，不收印度导论节的铁路/去工业化（归殖民榨取 Theme）。判断：① 伯德伍德的浪漫主义与帝国主义政策的合流按源文批判性评述照录；② 创办/任职一律记谓词缺口。",
    evidence: "四个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L65—L185。",
  },
];
/** 从卡片摘要截出表内笔记：取第一个分句，超过 46 字符再退到最近的分句边界 */
function noteOf(slug) {
  const summary = SUMMARY_OF.get(slug) ?? "";
  let text = summary.split(/[；。]/)[0];
  if (text.length > 46) {
    const cut = text.slice(0, 46);
    const at = Math.max(cut.lastIndexOf("，"), cut.lastIndexOf("、"));
    text = at > 20 ? cut.slice(0, at) : cut;
  }
  return `${text.replace(/[，、]$/, "").replaceAll('"', "”")}。`;
}

const ROLE_OVERRIDE = {};
const ROLE_BY_TYPE = { person: "key_person", institution: "key_institution", place: "geographical_context", work: "key_work", publication: "representative_work", term: "term_anchor", procedure: "procedure", event: "evidence_event", culture: "key_culture", polity: "historical_context" };
const assigned = new Set();
for (const topic of TOPICS) {
  if (!topic.sections.every((s) => SECTION_ORDER.has(s))) {
    throw new Error(`Topic ${topic.id} 引用了未登记的小节：${topic.sections.join(", ")}`);
  }
}
for (const topic of TOPICS) {
  const members = CH13_SLUGS
    .filter((c) => topic.sections.includes(c.section))
    .sort((a, b) => (SECTION_ORDER.get(a.section) - SECTION_ORDER.get(b.section)) || a.slug.localeCompare(b.slug))
    .map((c) => c.slug);
  if (!members.length) throw new Error(`Topic ${topic.id} 成员为空`);
  topic._members = members;
  for (const slug of members) {
    if (assigned.has(slug)) throw new Error(`卡片被两个 Topic 同时收录：${slug}`);
    if (!TYPE_OF.has(slug)) throw new Error(`Topic ${topic.id} 引用了不存在的第 14 章卡片：${slug}`);
    assigned.add(slug);
  }
}
const unassigned = CH13_SLUGS.map((c) => c.slug).filter((s) => !assigned.has(s));
if (unassigned.length) throw new Error(`${unassigned.length} 张第 14 章卡未进任何 Topic：${unassigned.join(", ")}`);

const topicIds = new Set(TOPICS.map((t) => t.id));
for (const theme of THEMES) {
  for (const [id] of theme.topics) if (!topicIds.has(id)) throw new Error(`Theme ${theme.id} 引用了不存在的 Topic：${id}`);
}
const themed = new Set(THEMES.flatMap((t) => t.topics.map(([id]) => id)));
// 史料层 Topic 不进本章的历史 Theme，而挂到既有的 theme-source-apparatus（元层）。
const EXTERNAL_MEMBERSHIP = { "topic-ch16-source-apparatus": "theme-source-apparatus" };
for (const id of topicIds) {
  if (themed.has(id)) continue;
  if (!EXTERNAL_MEMBERSHIP[id]) throw new Error(`Topic ${id} 未挂到任何 Theme`);
  console.log(`topic ${id} -> ${EXTERNAL_MEMBERSHIP[id]}（元层，手工挂接）`);
}

const roleOf = (slug, topic) => {
  const override = ROLE_OVERRIDE[slug];
  if (override) return override;
  const type = TYPE_OF.get(slug);
  return topic.roleFor?.[type] ?? ROLE_BY_TYPE[type];
};

for (const topic of TOPICS) {
  const members = topic._members.map((slug) => ({
    ku: `units/${KU_OF.get(slug)}`,
    role: roleOf(slug, topic),
    note: noteOf(slug),
    title: TITLE_OF.get(slug),
  }));
  const front = [
    "---",
    `id: "${topic.id}"`,
    `title: "${topic.title}"`,
    'type: "topic"',
    'status: "active"',
    `created: "${DATE}"`,
    `updated: "${DATE}"`,
    `research_question: "${topic.question}"`,
    "members:",
    members.map((m) => `  - ku: "${m.ku}"\n    role: "${m.role}"\n    note: "${m.note}"`).join("\n"),
    "---",
    "",
  ].join("\n");
  const body = [
    "## 研究问题",
    "",
    topic.question,
    "",
    "## 成员与角色",
    "",
    "| KU | 角色 | 贡献 |",
    "|---|---|---|",
    members.map((m) => `| ${m.title} | ${m.role} | ${m.note} |`).join("\n"),
    "",
    "## 边界",
    "",
    topic.boundary,
    "",
    "## 证据基础",
    "",
    topic.evidence,
    "",
  ].join("\n");
  writeFileSync(`knowledge/structure/topics/${topic.slug}.md`, front + body, "utf8");
  console.log(`topic ${topic.slug} members=${members.length}`);
}

for (const theme of THEMES) {
  const front = [
    "---",
    `id: "${theme.id}"`,
    `title: "${theme.title}"`,
    'type: "theme"',
    'status: "active"',
    `created: "${DATE}"`,
    `updated: "${DATE}"`,
    "member_topics:",
    theme.topics.map(([id, note]) => `  - id: "${id}"\n    note: "${note}"`).join("\n"),
    "---",
    "",
  ].join("\n");
  const body = [
    "## 主题陈述",
    "",
    theme.statement,
    "",
    "## 构成",
    "",
    "| Topic | 在 Theme 中的角色 |",
    "|---|---|",
    theme.topics.map(([id, note]) => `| ${TOPICS.find((t) => t.id === id).title} | ${note} |`).join("\n"),
    "",
    "## 边界",
    "",
    theme.boundary,
    "",
    "## 证据基础",
    "",
    theme.evidence,
    "",
  ].join("\n");
  writeFileSync(`knowledge/structure/themes/${theme.slug}.md`, front + body, "utf8");
  console.log(`theme ${theme.slug} topics=${theme.topics.length}`);
}

console.log(`topics=${TOPICS.length} memberships=${assigned.size} themes=${THEMES.length}`);
