// 第 15 章结构层（Topic + Theme）生成器。
// 只写第 15 章新增的 11 个 Topic 与 4 个 Theme；Dimension / Domain / 元层 Theme 的成员另行更新。
// 设计纪律（前 11 章沿用）：
//   1) Topic 按「地区 + 分析问题」切，不照抄小节标题——本章是「加拿大、澳大利亚和新西兰」通史章，
//      小节标题（期刊／海报／著作等）是版式／书目层标题，不是研究问题。
//   2) 每张第 15 章卡片必须恰好进一个 Topic（本章 425 张全部单归属），漏一张或重一张即抛错。
//   3) 史料层 Topic 不进历史 Theme，而挂到既有的元层 theme-source-apparatus。
//   4) 角色默认由类型派生（ROLE_BY_TYPE），本章无一处需要覆盖。
//   5) 成员清单不写死：从 specs-ch15 的 location 小节字段按 SECTION_MAP 派生，行序确定，
//      避免「写死的清单」复发性 bug 家族（ch11/ch12 教训）。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-07";
const CH13_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch15").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch15/${file}`, "utf8")).cards) {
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
    "## ·简介", "## 平面艺术", "## 墨西哥", "## 巴西", "## 阿根廷", "## 古巴",
    "## · 德川时代晚期和明治时代早期的日本", "## 版画和书籍", "## 羽饰、招牌、招贴",
    "## 中国工业化之初", "## 印刷、出版、广告", "## 广告", "## ·香港地区",
    "## ·奥斯曼土耳其帝国和阿拉伯世界", "## 印刷、期刊和书法", "## ·波斯",
    "（未标注小节）",
  ].map((s, i) => [s, i]),
);
const TOPICS = [
  {
    slug: "ch15-periphery-context",
    id: "topic-ch15-periphery-context",
    title: "外围地区工业化的共同语境",
    question: "19 世纪中后期，拉丁美洲、日本、中国、奥斯曼与波斯如何在「中心—外围」分野下各自回应西方工业压力？",
    sections: ["## ·简介"],
    boundary:
      "本 Topic 收章引言（L8 起）：中心与外围的分野、消费群落、各地区工业化处境。它不收任何具体地区的设计门类（归后续 Topic）。判断：「世界中心与外围之分」「消费群落」均为源文转述概念，未给英文原词处照录边界。",
    evidence: "成员数由 SECTION_MAP 从 specs-ch15 派生；引言 L8—L17。",
  },
  {
    slug: "ch15-latin-america-graphics",
    id: "topic-ch15-latin-america-graphics",
    title: "拉丁美洲平面艺术：从独立建国到波萨达的骷髅",
    question: "拉美各国的印刷、出版与大众图像（波萨达、阿戈斯蒂尼、雪茄商标）如何同时服务大众市场与民族叙事？",
    sections: ["## 平面艺术", "## 墨西哥", "## 巴西", "## 阿根廷", "## 古巴"],
    boundary:
      "本 Topic 收拉美全部内容层（L19—L281）：奥夫拉赫与原住民工艺、墨西哥出版群（_cumplido、加西亚·托雷斯、波萨达、鲁拉斯）、巴西皇家印刷与《图画评论》、阿根廷艺术新艺术影响、古巴雪茄石印商标。它不收书目（归史料层 Topic）。判断：① 波萨达-阿罗约为受雇关系（企业无机构卡，记谓词缺口）；② 雪茄条带等一句术语按 term 立卡。",
    evidence: "成员数由 SECTION_MAP 派生；五节在 L19—L281。",
  },
  {
    slug: "ch15-japan",
    id: "topic-ch15-japan",
    title: "日本：明治维新、技术自建与浮世绘广告",
    question: "日本为何是外围地区中唯一「反向工程」路径成功的案例？铁路自建、万国博览会报告、工艺与美术之分、看板/引札/番付广告链如何展开？",
    sections: ["## · 德川时代晚期和明治时代早期的日本", "## 版画和书籍", "## 羽饰、招牌、招贴"],
    boundary:
      "本 Topic 收日本全部内容层（L283—L363）：佩里来航、明治维新、福泽谕吉与《西洋事情》、工部大学、内海次郎与人力车、浮世绘与横滨浮世绘、家纹/看板/引札/番付、千代岛银行券与《太阳》杂志。它不收书目。判断：① 福泽-《西洋事情》为创作正式边；② 「美术 vs 工艺」概念之争按 bijutsu-vs-kogei 词条记。",
    evidence: "成员数由 SECTION_MAP 派生；三节在 L283—L363。",
  },
  {
    slug: "ch15-china-hongkong",
    id: "topic-ch15-china-hongkong",
    title: "中国与香港：洋务运动、画报与月份牌",
    question: "从马戛尔尼使团到甲午战败，中国的工业化为何始终是「政令先行、产能不足」？《申报》《点石斋画报》、吴友如与月份牌如何塑造商业图像？",
    sections: ["## 中国工业化之初", "## 印刷、出版、广告", "## 广告", "## ·香港地区"],
    boundary:
      "本 Topic 收中国与香港全部内容层（L365—L421）：马戛尔尼、鸦片战争与南京条约、通商口岸、江南制造总局、福州船政学堂、轮船招商局、康有为、《申报》《点石斋画报》《飞影阁画报》、吴友如、周慕桥与月份牌、香港殖民地与 1906 工业艺术展览。它不收书目。判断：① 《马关条约》割让条款按事件照录；② 月份牌的「美人画」谱系按源文记不代写商业史。",
    evidence: "成员数由 SECTION_MAP 派生；四节在 L365—L421。",
  },
  {
    slug: "ch15-ottoman-persia",
    id: "topic-ch15-ottoman-persia",
    title: "奥斯曼与波斯：军工改革、布拉格印刷与书法传统",
    question: "奥斯曼帝国与波斯（卡扎尔王朝）如何在军事改革与印刷出版之间寻找现代化路径？书法主导的视觉传统如何与石印共存？",
    sections: ["## ·奥斯曼土耳其帝国和阿拉伯世界", "## 印刷、期刊和书法", "## ·波斯"],
    boundary:
      "本 Topic 收奥斯曼/阿拉伯与波斯全部内容层（L423—L537）：奥斯曼工业衰退与恢复、穆罕默德·阿里、水烟袋、东方地毯公司、1863 展览、拿破仑埃及远征与《埃及志》、布拉格出版社、《埃及事件报》、《阿布·纳达拉》、亚库布·萨努与女性报刊、19 世纪书法、阿米尔·卡比尔与达鲁尔弗农、majma'-e dar-al-sanayeh 与萨尼-奥尔-莫尔克。它不收书目。判断：① Inalcik 条目源文印「1884.」疑 OCR 错年，照录不修正；② 波斯弯撇号（Majma\u2019）逐字照录。",
    evidence: "成员数由 SECTION_MAP 派生；三节在 L423—L537。",
  },
  {
    slug: "ch15-source-apparatus",
    id: "topic-ch15-source-apparatus",
    title: "第 15 章参考文献（史料层）",
    question: "本章书目（著作·拉美/日本/中国/奥斯曼、著作章节、论文、学位论文、网络资料）如何支撑五条地区线的证据层？",
    sections: ["（未标注小节）"],
    boundary:
      "本 Topic 收本章参考文献区（L557—L699）的 36 条书目卡：书目条目 author 不立字段（CC-01 受监视字段；作者信息在逐字引文里）；跨行条目只取首行引文、全文照录进 chicago_citation；Godley/Pang 题名弯撇号逐字照录。它不收任何内容层实体。",
    evidence: "成员数由 SECTION_MAP 派生；书目区 L557—L699，36 条机械解析。",
  },
];

const THEMES = [
  {
    slug: "ch15-state-led-industrialization",
    id: "theme-ch15-state-led-industrialization",
    title: "外围地区的国家主导工业化",
    statement:
      "日本（铁路自建与反向工程）、中国（洋务运动的政令先行）、奥斯曼与波斯（军工改革）共享同一结构：由国家政权自上而下引入西方技术，而民间消费文明与广大的市场基础构架普遍缺位；拉美则以基础设施外资合同（施耐德-智利）呈现另一种依附形态。",
    topics: [
      ["topic-ch15-periphery-context", "语境：中心—外围分野与消费群落。"],
      ["topic-ch15-japan", "日本：自建路径的成功样本。"],
      ["topic-ch15-china-hongkong", "中国：政令先行、产能不足。"],
      ["topic-ch15-ottoman-persia", "奥斯曼与波斯：军工与印刷改革。"],
    ],
    boundary:
      "本 Theme 收「国家主导的工业化回应」，不收拉美平面艺术（归印刷 Theme）。判断：① 各地区「工业化处境」表述按源文照录，不代写比较结论；② 日本的成功与中国的挫折并列呈现，不代作因果裁决。",
    evidence: "四个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L8—L537。",
  },
  {
    slug: "ch15-transnational-print",
    id: "theme-ch15-transnational-print",
    title: "跨洋的印刷与大众图像",
    statement:
      "拉美的石印出版（波萨达的骷髅宽幅报纸、阿戈斯蒂尼的《图画评论》、古巴雪茄商标）与画报传统表明：外围地区最先成熟的视觉工业是面向大众的印刷品，而非工业制造品；这些图像同时承担娱乐、新闻与民族叙事。",
    topics: [
      ["topic-ch15-latin-america-graphics", "拉美：波萨达、阿戈斯蒂尼与雪茄商标。"],
    ],
    boundary:
      "本 Theme 只收拉美平面艺术一个 Topic（单 Topic Theme 为本库先例形态），不收日本浮世绘广告（归工业化 Theme）、不收中国画报（同上）。判断：① 通俗图像的「大众性」按源文记；② 雪茄商标的欧洲仿制脉络照录。",
    evidence: "成员数由 SECTION_MAP 派生；全节 L19—L281 单源。",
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
const EXTERNAL_MEMBERSHIP = { "topic-ch15-source-apparatus": "theme-source-apparatus" };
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
