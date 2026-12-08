// 第 14 章结构层（Topic + Theme）生成器。
// 只写第 14 章新增的 11 个 Topic 与 4 个 Theme；Dimension / Domain / 元层 Theme 的成员另行更新。
// 设计纪律（前 11 章沿用）：
//   1) Topic 按「地区 + 分析问题」切，不照抄小节标题——本章是「加拿大、澳大利亚和新西兰」通史章，
//      小节标题（期刊／海报／著作等）是版式／书目层标题，不是研究问题。
//   2) 每张第 14 章卡片必须恰好进一个 Topic（本章 425 张全部单归属），漏一张或重一张即抛错。
//   3) 史料层 Topic 不进历史 Theme，而挂到既有的元层 theme-source-apparatus。
//   4) 角色默认由类型派生（ROLE_BY_TYPE），本章无一处需要覆盖。
//   5) 成员清单不写死：从 specs-ch14 的 location 小节字段按 SECTION_MAP 派生，行序确定，
//      避免「写死的清单」复发性 bug 家族（ch11/ch12 教训）。
import { writeFileSync, readFileSync, readdirSync } from "node:fs";

const DATE = "2026-12-07";
const CH13_SLUGS = (() => {
  const out = [];
  for (const file of readdirSync("knowledge/batch/specs-ch14").filter((f) => f.endsWith(".json")).sort()) {
    for (const card of JSON.parse(readFileSync(`knowledge/batch/specs-ch14/${file}`, "utf8")).cards) {
      const section = card.location.match(/`([^`]+)`/)?.[1] ?? "（未标注小节）";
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
    // 与 specs-ch14 location 反引号实测值逐字对齐；书目卡 location 无反引号，落「（未标注小节）」哨兵。
    "## ·简介", "## ·加拿大", "## 印刷，报纸，杂志，书籍，海报", "## 加拿大太平洋铁路公司的早期宣传",
    "## 引言", "## 产品设计", "## 家具和家居用品", "## 马车和铁路", "## 实用美术教育",
    "## 报纸和期刊", "## 商业艺术", "## · 新西兰", "## 早期的印刷业、出版业和广告业",
    "## 加拿大", "## 澳大利亚", "## 新西兰", "## 著作章节", "## 论文", "## 学位论文",
    "（未标注小节）",
  ].map((s, i) => [s, i]),
);
const TOPICS = [
  {
    slug: "ch14-colonial-context",
    id: "topic-ch14-colonial-context",
    title: "开拓型殖民地：殖民类型学与澳大利亚联邦语境",
    question: "加拿大、澳大利亚和新西兰为什么同属「开拓型殖民地」？移民替代性定居与占领型剥削的区别，如何塑造了三地设计的语境（联邦、制造业议院与人口）？",
    sections: ["## ·简介", "## 引言"],
    boundary:
      "本 Topic 收章引言（L5）与澳大利亚引言（L142—L150）：开拓型／占领型殖民地区分、澳大利亚联邦成立（1901）、制造业议院群与霍斯金斯的 1895 年演说。它**不收**三地具体设计门类（经济、印刷、教育归后续 Topic）。\n\n两条判断：① 「开拓型殖民地」是源文转述的学术区分，未给出提出者，卡片按 source_claim 记不代补；② 原住民（加拿大／澳大利亚）按 culture 卡立，不为个体立卡。",
    evidence: "成员数由 SECTION_MAP 从 specs-ch14 派生；引言在 L5，澳大利亚引言在 L142—L150。",
  },
  {
    slug: "ch14-canada-economy",
    id: "topic-ch14-canada-economy",
    title: "加拿大：从泰龙的制造业到梅西-哈里斯的经济机器",
    question: "加拿大的设计史为何是一部「衍生自美国专利」的历史？造船、铁路、农具与自行车四条产业线里，哪些是原创（扶轮雪犁、万纳灯），哪些是合法模仿？",
    sections: ["## ·加拿大"],
    boundary:
      "本 Topic 收「## ·加拿大」全部 33 卡（L9—L79）：让·泰龙与福尔日·圣-莫里斯、原住民技艺、联邦、造船黄金时代、CPR 与国家铁路、大西部铁路、克罗森、拉坦、雪犁、麦克唐纳与劳雷尔、梅西-哈里斯收购链、CCM 与罗素汽车、万纳、国家博览会。它**不收**印刷与海报（归印刷 Topic）。\n\n三条判断：① 加拿大「衍生自美国专利」是源文的总结判断，各公司卡按事实记，不代写因果；② 哥伦布号、仁弗鲁男爵号、金斯顿博览会等一句提及不立卡；③ 麦克唐纳与 J.E.H.麦克唐纳异人，slug 已区分。",
    evidence: "成员数由 SECTION_MAP 派生；全节 L9—L79 单源。",
  },
  {
    slug: "ch14-canada-printing",
    id: "topic-ch14-canada-printing",
    title: "加拿大印刷与 CPR 宣传：从《哈利法克斯公报》到网版发明",
    question: "加拿大印刷史上的「第一」_chain（首报、首双语报、首画报）与网版技术（德巴拉茨-莱戈）如何改变了图像传播？CPR 的宣传机器又如何无意间开创了加拿大风景画派？",
    sections: ["## 印刷，报纸，杂志，书籍，海报", "## 加拿大太平洋铁路公司的早期宣传"],
    boundary:
      "本 Topic 收印刷报刊小节（L86—L122）与 CPR 宣传小节（L126—L136）：公报群、铸字厂、布里格登与多伦多刻版、《风景如画的加拿大》、多伦多平版印刷公司、网版与《加拿大新闻画报》、《格里普》与艺术学生联盟年历、海报与查利纳；以及范·霍恩的旅游业工程（两座饭店、诺特曼摄影、《新公路向东》、汉姆宣传部）。它**不收**「# The New Zealand Graphir」等新西兰书影。\n\n两条判断：① 沃尔特·克兰、比尤伊克等复用前章卡，本章不重建；② 《哈利法克斯公报》等早期报刊合段并提者按段登记，单刊单卡只给有独立事迹者。",
    evidence: "成员数由 SECTION_MAP 派生；印刷在 L86—L122，CPR 宣传在 L126—L136。",
  },
  {
    slug: "ch14-australia-product",
    id: "topic-ch14-australia-product",
    title: "澳大利亚产品设计：从回飞镖到弗菲水车",
    question: "澳大利亚开拓者的发明（小麦剥离机、保冷食柜、冷冻、剪毛机、垦荒犁、阳光收割机、水车）为何大多「国内发明、国外变现」？家具与玻璃陶瓷的唯美主义和工艺美术又是谁在消费？",
    sections: ["## 产品设计", "## 家具和家居用品", "## 马车和铁路"],
    boundary:
      "本 Topic 收产品设计（L154—L202）、家具家居（L214—L226）与马车铁路（L230—L236）三节：原住民技艺与回飞镖、七件发明器械、瓦拉赫兄弟与考斯梅克、马歇尔公司、拉斯金之争（伯格／加尔巴利／科克伦）、陶瓷玻璃厂群、怀特与邓肯弗雷泽、柯布公司、凤凰铸铁厂。它**不收**教育（归图形与教育 Topic）。\n\n三条判断：① 「沃尔斯利迁英」被源文两次强调为本章的关键张力（发明外流），卡片按事实记不代写结论；② 阿什比复用旧卡；③ 史密斯兄弟（垦荒犁）未立卡（源文只给「理查德」），发明者语义归谓词缺口。",
    evidence: "成员数由 SECTION_MAP 派生；三节在 L154—L236。",
  },
  {
    slug: "ch14-australia-graphics",
    id: "topic-ch14-australia-graphics",
    title: "澳大利亚教育与图形：《公报》、潘趣与海报工作室",
    question: "当悉尼办海报展、墨尔本成海报中心时，《公报》的「白人的澳大利亚」刊头语与原住民形象商标并存——殖民地的图像工业如何同时生产民族认同与种族排斥？",
    sections: ["## 实用美术教育", "## 报纸和期刊", "## 商业艺术"],
    boundary:
      "本 Topic 收教育（L248—L256）、报刊（L260—L288）与商业艺术（L299—L321）三节：技工学校、悉尼技术学院、吕西安·亨利、林顿与克拉克；《悉尼公报》到《墨尔本潘趣》、幽默杂志群、《澳大利亚杂志》与兰伯特／琳达、《公报》及其漫画家；绰德尔、海报字体、悉尼艺术家协会展览、布拉迈尔·杨与海报工作室、吉尔、商标意象群。它**不收**新西兰商标（归新西兰 Topic）。\n\n两条判断：① 谢雷、穆夏、莱恩德克复用前章卡；② 「种族主义倾向」按源文照录进《公报》卡与商标卡，不代写道德结论。",
    evidence: "成员数由 SECTION_MAP 派生；三节在 L248—L321。",
  },
  {
    slug: "ch14-new-zealand",
    id: "topic-ch14-new-zealand",
    title: "新西兰：怀唐伊条约、冻肉出口与《排字工》",
    question: "为什么新西兰的设计史是「进口技术＋本地批评」？毛利技艺、怀唐伊条约、达尼丁号冻肉、陶瓷与展览、南肯辛顿模式、哈丁的排版批评，是一条什么链？",
    sections: ["## · 新西兰", "## 早期的印刷业、出版业和广告业"],
    boundary:
      "本 Topic 收新西兰全部内容层 32 卡（L325—L400）：毛利技艺、怀唐伊条约、冷冻肉出口（戴维森-布赖登）、德·拉瓦尔、剪毛机械化、田园牧歌取向、工业化社团、陶瓷厂、达尼丁博览会与南大洋博览会、家具公司、艺术教育与赖利、毛利语印刷、报业群、《新西兰图景》、哈丁与《排字工》、商标意象、惠特科姆和图穆兹。它**不收**书影假标题（L389/L405/L407）。\n\n三条判断：① 剪毛机复用澳大利亚沃尔斯利卡；② 图注「排字错误」与正文「排字工」译名并存照录；③ 毛利语报纸拼写「Te Karereo Niu Tireni」照录。",
    evidence: "成员数由 SECTION_MAP 派生；两节在 L325—L400。",
  },
  {
    slug: "ch14-source-apparatus",
    id: "topic-ch14-source-apparatus",
    title: "第 14 章参考文献（史料层）",
    question: "本章书目（著作／著作章节／论文／学位论文）如何支撑加拿大、澳大利亚、新西兰三线的证据层？",
    sections: ["## 加拿大", "## 澳大利亚", "## 新西兰", "## 著作章节", "## 论文", "## 学位论文", "（未标注小节）"],
    boundary:
      "本 Topic 收本章参考文献区（L425—L742）的 54 条书目卡：书目条目 author 不立字段（CC-01 受监视字段；作者信息在逐字引文里）；跨行条目只取首行引文、第二行照录进 bibliographic_boundary；题名程序解析处有 TITLE_FIX 修正表（值为条目文本逐字子串）。它**不收**任何内容层实体。\n\n两条判断：① 书目卡一律 medium 置信；② 程序解析的 publisher/year 字段以逐字引文为准。",
    evidence: "成员数由 SECTION_MAP 派生；书目区 L425—L742，54 条。",
  },
];

const THEMES = [
  {
    slug: "ch14-settler-industry",
    id: "theme-ch14-settler-industry",
    title: "开拓型殖民地的工业化：从进口替代到本土发明",
    statement:
      "三国共享同一结构：英国带来的技术与资本、本地发明的旺盛（小麦剥离机、冷冻、剪毛机、雪犁、万纳灯）与「发明外流／专利依赖」的约束（沃尔斯利迁英、加拿大仿美专利）。三地的博览会与制造业议院是同一工业意愿的不同制度出口。",
    topics: [
      ["topic-ch14-colonial-context", "语境：殖民类型学与联邦。"],
      ["topic-ch14-canada-economy", "加拿大：铁路、农具与合法模仿。"],
      ["topic-ch14-australia-product", "澳大利亚：发明器械与消费端。"],
    ],
    boundary:
      "本 Theme 收「生产与发明的经济结构」，**不收**印刷图形（归印刷 Theme）、**不收**新西兰（单列 Theme）。\n\n两条判断：① 「衍生自美国专利」是加拿大的结构性判断，按源文照录；② 发明外流是澳新共有的张力，本 Theme 并列呈现不代写因果。",
    evidence: "三个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L5—L236。",
  },
  {
    slug: "ch14-colonial-print",
    id: "theme-ch14-colonial-print",
    title: "殖民地的印刷、报刊与商业艺术",
    statement:
      "加拿大与澳大利亚的图像工业几乎同步：首报—画报—讽刺周刊—商业艺术—海报工作室—商标。《公报》的「白人的澳大利亚」与澳大利亚商标的原住民形象、新西兰商标的毛利形象，是同一枚硬币的两面：民族认同的图像生产同时是种族排斥的图像生产。",
    topics: [
      ["topic-ch14-canada-printing", "加拿大：公报群、网版发明与 CPR 宣传。"],
      ["topic-ch14-australia-graphics", "澳大利亚：潘趣、公报、海报与商标。"],
    ],
    boundary:
      "本 Theme 收「图像工业」，**不收**新西兰印刷（归新西兰 Theme）、**不收**教育（教育卡在 australia-graphics Topic 内但主题归属以印刷链为主）。\n\n两条判断：① 种族刻画按源文批判性评述照录；② 各地「最早的画报／首份双语报」等「第一」均单源照录。",
    evidence: "两个 Topic 的成员数由 SECTION_MAP 派生；叙述集中在 L86—L136 与 L248—L321。",
  },
  {
    slug: "ch14-nz-pastoral",
    id: "theme-ch14-nz-pastoral",
    title: "新西兰：田园牧歌、冻肉经济与印刷批评",
    statement:
      "新西兰是三地中唯一没有形成强制造文化的一支：实业家宁愿维系田园牧歌式社会，技术革新（冻肉、奶油分离、剪毛机）全部进口；本地强项是批评性的——哈丁的排版批评、毛利语报纸、以及把毛利形象写实地放进商标的视觉习惯。",
    topics: [
      ["topic-ch14-new-zealand", "条约、冻肉、展览、教育与《排字工》。"],
    ],
    boundary:
      "本 Theme 只收新西兰一个 Topic（单 Topic Theme 为本库先例形态），**不收**澳大利亚剪毛机的发明端（归工业 Theme）。\n\n两条判断：① 沃尔斯利剪毛机在澳新两章语境各有叙述，卡单归发明端；② 怀唐伊条约的两版解读分歧按源文照录，不代作裁决。",
    evidence: "成员数由 SECTION_MAP 派生；全节 L325—L400 单源。",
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
const EXTERNAL_MEMBERSHIP = { "topic-ch14-source-apparatus": "theme-source-apparatus" };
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
