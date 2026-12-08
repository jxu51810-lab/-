// 第 5 章结构层（Topic）生成器。
// 只写 knowledge/structure/topics/ 下第 5 章的 13 个新 Topic；
// Theme / Dimension / Domain 与既有 Theme 的改动另有手工编辑，不由本脚本覆盖。
import { writeFileSync, readFileSync } from "node:fs";

const DATE = "2026-12-04";
// 成员标签直接取自卡片 frontmatter 的 title，避免结构层再维护第三份名称表
const titleOf = (ku) => {
  const text = readFileSync(`knowledge/${ku}.md`, "utf8");
  const title = text.match(/^title:[ ]*"(.+)"$/m)?.[1] ?? ku;
  return title.replaceAll('"', "”");
};
const TOPICS = [
  {
    id: "topic-china-state-workshop",
    title: "国家作坊、模块与量产陶作",
    question:
      "秦代如何在没有装配线的前提下组织出「军队」规模的陶俑生产，官营作坊与模块化组合各自承担什么？",
    members: [
      ["units/works/terracotta-army", "key_work", "西安帝陵几千件等大陶俑，按七大部分分别塑造后粘接。"],
      ["units/persons/qin-shi-huang", "key_person", "公元前221年统一中国，其帝陵是兵马俑的所在。"],
      ["units/terms/imperial-kiln", "term_anchor", "组织严密、被比作工厂的官营陶俑作坊。"],
      ["units/procedures/modular-assembly", "procedure", "少量标准部件＋组合方式，不用装配线而产生姿态差异。"],
      ["units/terms/porcelain", "term_anchor", "白陶—白瓷—薄胎—青花的陶瓷技术累积。"],
      ["units/terms/ding-kiln", "term_anchor", "以白瓷与阶梯式叠置筒形窑具著称的宋窑。"],
    ],
    boundary:
      "本 Topic 收「国家组织＋模块化量产」这一组，含承载它的官窑与两处窑业实例。它**不收**船舶、畜力与农具（归运输与动力 Topic），也不收印刷与书法（归印刷与书籍 Topic）。\n\n一条纪律：兵马俑的委托关系在源文中没有委托动词（只说「西安帝陵的发现就证明了这个事实」），本 Topic 不据此写「秦始皇下令制作」，关系层亦判为证据不足。",
    evidence: "六张卡均为第 5 章单源 `source_backed`；模块化的工序证据与官窑的组织证据分别落在 L19 与 L29。",
  },
  {
    id: "topic-china-transport-power",
    title: "船舶、畜力与水力机械",
    question: "中国在运输与动力上有哪些早于欧洲的装置，源文又如何处理「进口说」与「本土早用」的对立？",
    members: [
      ["units/terms/junk-ship", "term_anchor", "方形船尾、平底船体，帆可转向以适应顶风。"],
      ["units/terms/breast-strap-harness", "term_anchor", "防止马匹窒息的系驾装置，汉代广用，欧洲 8 世纪才见。"],
      ["units/terms/waterwheel-hammer", "term_anchor", "垂直水轮机驱动杵锤，用于稻谷去壳与铁炉鼓风。"],
      ["units/terms/curved-shaft-plow", "term_anchor", "宋代改良的曲辕犁与专用于开荒的铁犁。"],
      ["units/institutions/song-navy", "key_institution", "因海上贸易而设的常设海军，1161 年造明轮快船。"],
    ],
    boundary:
      "本 Topic 收「动力来源＋传动＋运载」的装置，含依托这套能力的海军。它**不收**陶瓷与纺织（前者归国家作坊 Topic，后者本章未建卡）。\n\n水轮杵锤的断代在源文内部对立：一面记「早在公元前1世纪」中国已用垂直水轮机驱动杵锤，一面引亚当·卢卡斯说中国到 3 世纪末至 5 世纪初才把水车用于工业、故系进口自地中海。两说在本卡内并列，本 Topic **不裁决**，也不为任何一方建边。",
    evidence: "五张卡均为第 5 章单源 `source_backed`；水力两说的证据同在 L39，属同一行的对立陈述。",
  },
  {
    id: "topic-china-song-commerce",
    title: "宋代商业、钢铁与火药",
    question: "宋代的商业扩张、钢铁产量与火药武器之间，源文给出的是因果还是并置？",
    members: [
      ["units/polities/song-dynasty", "historical_context", "960—1279 年，分北宋与南宋，经济活跃、技术先进。"],
      ["units/terms/paper-money", "term_anchor", "为补铜缺口而发的世界上最早的纸币。"],
      ["units/terms/song-iron", "term_anchor", "大量钢铁产出，被一些史家视作早期工业革命。"],
      ["units/terms/gunpowder", "term_anchor", "1044 年《武经总要》最早记录配方，宋代有火器制造厂。"],
      ["units/publications/wujing-zongyao", "textual_artifact", "1044 年军事技术合集，兼为雕版印刷代表作。"],
    ],
    boundary:
      "本 Topic 收「市场—重工业—军工」这一组国家能力，含承载火药配方的文本。它**不收**瓷器与窑业（归国家作坊 Topic），也不收纸币之外的金融工具（源文未载）。\n\n「早期工业革命」是源文转述某些历史学家的说法，同一句随即给出反面限定（未像欧洲那样激发经济发展与帝国野心）。本 Topic 把两半都收进来，**不把它读成共识**。",
    evidence: "五张卡均为第 5 章单源 `source_backed`；纸币与钢铁的证据分别为 L60、L70，火药配方为 L72。",
  },
  {
    id: "topic-china-print-book",
    title: "造纸、雕版与活字",
    question: "从纸到雕版再到活字，中国的书籍技术如何在三百年内完成两次跃迁，谁留下了记录？",
    members: [
      ["units/terms/paper", "term_anchor", "汉朝主要发明，归功于蔡伦 105 年的工作。"],
      ["units/persons/cai-lun", "key_person", "汉和帝时期官员，源文把造纸归功于他。"],
      ["units/procedures/woodblock-printing", "procedure", "书画家作书画→雕镌木板→上墨印刷。"],
      ["units/publications/diamond-sutra", "textual_artifact", "868 年中国版《金刚经》，最古老的印刷书籍。"],
      ["units/persons/shen-kuo", "key_person", "在《梦溪笔谈》中记下毕昇的活字法。"],
      ["units/publications/mengxi-bitan", "textual_artifact", "1088 年手稿，活字印刷年代的最早依据。"],
      ["units/persons/bi-sheng", "key_person", "雕版工出身，约 1045 年发明胶泥活字。"],
      ["units/procedures/movable-type", "procedure", "胶泥刻字烧陶、一字一印、字模重复使用。"],
      ["units/persons/wang-zhen", "key_person", "1298 年左右改用木活字，并造旋转台字盘。"],
    ],
    boundary:
      "本 Topic 收「材料—工艺—记录者」的完整链条，含记录活字的文本。它**不收**书法作品（归书法 Topic），也不收印刷的宗教与政治用途（源文未展开）。\n\n两处归属须分清：`textual_artifact` 指被叙述的古代文本（《金刚经》《梦溪笔谈》），`source_publication` 指叙述所依据的现代著作（本批在史料层 Topic）。毕昇与王祯的发明关系**未建边**——KDS 16 条谓词中 `creation` 的 range 只到 work/publication，procedure 不在契约内，这是谓词缺口而非漏做。",
    evidence: "九张卡均为第 5 章单源 `source_backed`；活字的两条关键证据分别在 L93（沈括记载）与 L95（毕昇工序）。",
  },
  {
    id: "topic-china-calligraphy-literati",
    title: "书法、自我表达与政治解读",
    question: "印刷普及之后，书法为何仍是受尊敬的艺术，一件书迹又怎样被读成政治？",
    members: [
      ["units/persons/zhang-xu", "key_person", "唐玄宗时期官员，楷书名家而以草书最著。"],
      ["units/works/gushi-sitie", "representative_work", "据传为张旭所书，可见其笔法韵律。"],
      ["units/persons/huang-tingjian", "key_person", "宋代书法家，主张书法是自我表达的媒介。"],
      ["units/works/lianpo-linxiangru", "representative_work", "1095 年卷轴，近 60 英尺、近 1,200 字。"],
    ],
    boundary:
      "本 Topic 收「书家—书迹—接受」这一组，含两件具体作品。它**不收**印刷工艺（归印刷与书籍 Topic），也不收日本书法（归日本 Topic）。\n\n《古诗四帖》的归属只用「据传」，关系层据此把该 creation 边标为 `inferred_attributive`，不写成确证。《廉颇蔺相如列传》被读作党派相争是**当时读者的解读**，不是源文对作品的定性，卡片把「被解读」与「所写内容」分列。",
    evidence: "四张卡均为第 5 章单源 `source_backed`；两件作品的形制与字数证据同在 L100。",
  },
  {
    id: "topic-japan-court-craft",
    title: "宫廷工艺、刀剑与武家政权",
    question: "日本在吸收中国技术之后，宫廷工艺与武士武装各自形成了什么样的技术路线？",
    members: [
      ["units/persons/shotoku-tenno", "key_person", "764 年命将经文卷轴置于木塔、分发全国寺庙。"],
      ["units/works/printed-dharani", "textual_artifact", "日本最早雕版印刷品：佛教经文微型卷轴。"],
      ["units/terms/nihonto", "term_anchor", "双手削切、刀锋微弯的对抗骑兵武器。"],
      ["units/persons/minamoto-yoritomo", "key_person", "部落战争胜利后在镰仓建立军事政府。"],
      ["units/institutions/kamakura-shogunate", "key_institution", "不废朝廷而对抗其权威的武家政权。"],
    ],
    boundary:
      "本 Topic 收「朝廷工艺—印刷传入—武家武装」这一组。它**不收**假名与物语文学（归日本书写 Topic），也不收中国本土的印刷（归中国印刷 Topic）。\n\n天皇与卷轴的关系只到「命令放置与分发」，未及雕造，故**不建 commission 边**（见 `rel-shotoku-dharani`，判为证据不足）。日本刀的「技术来自贸易」是源文的说法，未给具体工坊或传入年代。",
    evidence: "五张卡均为第 5 章单源 `source_backed`；印刷传入与卷轴安置同在 L113，刀与幕府分别在 L115、L117。",
  },
  {
    id: "topic-japan-kana-literature",
    title: "假名、物语与和样书法",
    question: "当日本切断与中国的官方联系后，书写系统如何本土化，并催生出怎样的文学与书风？",
    members: [
      ["units/terms/kana", "term_anchor", "9 世纪由汉字简化出的两套音节表。"],
      ["units/publications/tale-of-genji", "representative_work", "藤原紫式部的长篇小说，初为绘卷。"],
      ["units/persons/murasaki-shikibu", "key_person", "《源氏物语》的作者。"],
      ["units/publications/pillow-book", "representative_work", "清少纳言的宫廷生活回忆录。"],
      ["units/persons/sei-shonagon", "key_person", "《枕草子》的作者。"],
      ["units/persons/ono-no-michikaze", "key_person", "日本新书风的创始人，与佐理、行成并称三迹。"],
    ],
    boundary:
      "本 Topic 收「文字—文学—书风」这一组，是第 5 章唯一以书写本身为中心的日本 Topic。它**不收**经卷印刷与刀剑（归宫廷工艺 Topic）。\n\n小野道风与王羲之的关系，源文只说「受到……一些影响」，未说师承或模仿，故**未建边**，只在内容层以 `influenced_by` 记录；契约中无「影响」谓词，属谓词缺口。「三迹」在此作为道风条目内的称号记录，未单独立卡。",
    evidence: "六张卡均为第 5 章单源 `source_backed`；假名两条证据在 L129 与 L131，文学与书风分别在 L133、L135。",
  },
  {
    id: "topic-india-caste-polity",
    title: "种姓、王朝与工匠群体",
    question: "种姓制度与寺庙经济如何同时限制又组织印度的工艺生产，工匠在其中处于什么位置？",
    members: [
      ["units/terms/caste-system", "term_anchor", "严格限制职业选择，工匠等级低于战士与管理员。"],
      ["units/terms/cotton-muslin", "term_anchor", "薄纱被罗马人称为「编织的风」，棉布为大宗外销品。"],
      ["units/polities/chola-dynasty", "historical_context", "中世纪早期南亚南方的主导力量，以人像雕刻寺庙著称。"],
      ["units/polities/delhi-sultanate", "historical_context", "约 1206 年成立，开启印穆文化融合期。"],
      ["units/places/khajuraho", "geographical_context", "昌德拉王朝首都，80 余座印度教与耆那教寺庙。"],
      ["units/terms/vishwakarma", "term_anchor", "朱罗工匠的自称，含五个工艺群体，12 世纪见于铭文。"],
      ["units/terms/damascus-steel", "term_anchor", "公元 200 年已能生产的优质钢，剑远销国外。"],
    ],
    boundary:
      "本 Topic 收「社会制度—政治格局—工艺组织」这一组。它**不收**文字系统（归印度文字 Topic），也不收伊斯兰世界的建筑（归非洲伊斯兰 Topic，凯鲁万大清真寺）。\n\n拉马斯瓦米的判断——寺庙是工艺活动的主要中心、经济由神职人员支撑——是本 Topic 的关键论据，但它属于**研究者的论断**，卡片把它标为 `source_claim` 而非事实陈述。",
    evidence: "七张卡均为第 5 章单源 `source_backed`；种姓与棉布同在 L139，维什瓦卡玛的两条证据在 L151 与 L153。",
  },
  {
    id: "topic-india-script",
    title: "婆罗米文与梵文字母",
    question: "印度的文字系统从何而来，为什么源文说它们「代表统治者权力的延伸」？",
    members: [
      ["units/terms/brahmi", "term_anchor", "印度第一个文字系统，由阿拉姆语派生。"],
      ["units/persons/ashoka", "key_person", "以婆罗米文发布法令，刻于北部诸多石柱。"],
      ["units/terms/devanagari", "term_anchor", "7 世纪起用的梵文字母，顶横相连成词。"],
    ],
    boundary:
      "本 Topic 收「文字来源—官方使用—后续演变」这一组。它**不收**印章与钱币铭文（源文只提硬币一例，未建卡），也不收南印度的泰米尔文（源文未载）。\n\n佉卢文在源文中与婆罗米文并列（L155），本批**未建卡**——它是可补的缺口，不是被判定不重要；梵文字母的谱系（笈多文→梵字）只在内容层记录，契约无 term→term 的演变谓词，故未建边。",
    evidence: "三张卡均为第 5 章单源 `source_backed`；婆罗米与阿育王的证据同在 L155，梵文字母为 L157。",
  },
  {
    id: "topic-africa-metal-script",
    title: "非洲的金属、陶作与本土文字",
    question: "在口述传统为主的非洲，金属与陶作如何形成区域中心，本土文字又以什么形式存在？",
    members: [
      ["units/cultures/nok-culture", "key_culture", "非洲西部，最早铁器证明与撒哈拉以南第一批陶俑。"],
      ["units/places/igbo-ukwu", "geographical_context", "9 世纪青铜铸造兴盛，率先在西非用铜合金。"],
      ["units/terms/berber", "term_anchor", "刻或画于石头的本土准文字，年代不定。"],
      ["units/terms/tifinagh", "term_anchor", "公元前 3 世纪已见，今以改良形式在圖瓦雷克沿用。"],
      ["units/cultures/bantu", "key_culture", "继承铁器时代技术南迁，1050 年左右建早期钢铁厂。"],
    ],
    boundary:
      "本 Topic 收「冶铁—青铜—陶作—文字」这一组物质与符号能力。它**不收**伊斯兰教传播与贸易王国（归非洲伊斯兰与贸易 Topic），也不收埃及（第 4 章已处理其伊斯兰段落，本章只给语言线索）。\n\n「准文字」是源文对柏柏尔语的限定，本 Topic 照录而不改写为「文字」；麦罗埃文与吉兹语在源文同段（L180）出现，本批未建卡，属可补缺口。",
    evidence: "五张卡均为第 5 章单源 `source_backed`；诺克与伊博乌科渥分别在 L168、L170，非洲文字群在 L180，班图为 L198。",
  },
  {
    id: "topic-africa-islam-trade",
    title: "伊斯兰传播与西非贸易王国",
    question: "伊斯兰教沿撒哈拉商路传入后，西非王国的财富来自贸易还是制造，城市又如何组织？",
    members: [
      ["units/polities/umayyad-caliphate", "historical_context", "661 年建立，641 年后把伊斯兰教带入北非。"],
      ["units/institutions/great-mosque-kairouan", "key_institution", "约 670 年建，阿拉伯建筑技术的代表。"],
      ["units/cultures/berbers", "key_culture", "游牧兼商人，骆驼运输传统至少始于 3 世纪。"],
      ["units/polities/ghana-empire", "historical_context", "以黄金与贸易致富，首都昆比撒勒城。"],
      ["units/places/kumbi-saleh", "geographical_context", "撒哈拉商路南端终点，都城分穆斯林与王城两区。"],
    ],
    boundary:
      "本 Topic 收「宗教传播—建筑—贸易王国—城市」这一组。它**不收**北非以东的埃及伊斯兰艺术（第 4 章缺口，本章亦未展开），也不收加涅姆与台克鲁尔（源文提及但本批未建卡）。\n\n源文的核心判断是「支撑加纳和非洲其他经济体的是贸易而不是制造业」，本 Topic 原样保留这一判断，并同时保留其反面证据的缺口：源文说没有农具设计突破，但没有给出制造规模的任何数字。",
    evidence: "五张卡均为第 5 章单源 `source_backed`；倭马亚在 L182、L186，加纳与昆比撒勒在 L192、L194。",
  },
  {
    id: "topic-mesoamerica-mould-script",
    title: "中美洲的模具陶作与文字",
    question: "在与欧亚大陆隔离的条件下，中美洲如何独立发展出模具量产与文字，二者的承担者是谁？",
    members: [
      ["units/cultures/zapotec", "key_culture", "瓦哈卡山谷的农耕定居文化，以瓮棺与早期文字著称。"],
      ["units/places/monte-alban", "geographical_context", "萨巴特克的仪式中心，石碑文字未能破译。"],
      ["units/cultures/teotihuacan", "key_culture", "可能 20 万人的都市，150 余个陶作坊。"],
      ["units/cultures/moche", "key_culture", "秘鲁北海岸，用模具批量生产并改良马镫壶嘴。"],
      ["units/cultures/maya", "key_culture", "复杂日历与中美洲最先进文字系统。"],
      ["units/terms/maya-script", "term_anchor", "以符号表音的象形文字系统，见于花瓶与石碑。"],
    ],
    boundary:
      "本 Topic 收「陶作量产—文字—承担者」这一组。它**不收**北美林地与北极（归北美与北极 Topic），也不收奥尔梅克文化（源文只作影响源提及，未建卡）。\n\n萨巴特克文字「未能被破译」是硬约束：本 Topic 不据其字形推断任何语义。玛雅文字「最先进」是源文的比较判断，标为 `interpretive_claim`，不作跨文化排序的依据。",
    evidence: "六张卡均为第 5 章单源 `source_backed`；萨巴特克在 L202，特奥蒂瓦坎在 L204、L214，莫希与玛雅在 L216、L218。",
  },
  {
    id: "topic-north-america-arctic",
    title: "林地时期与北极生存技术",
    question: "在工具变化极慢的北美，北极人群为何反而取得了源文所称的「巨大技术进步」？",
    members: [
      ["units/terms/woodland-period", "term_anchor", "公元前 1000—公元 1000 年，工具生产发展缓慢。"],
      ["units/cultures/thule-culture", "key_culture", "约 1000 年在阿拉斯加发展，13 世纪抵格陵兰。"],
      ["units/terms/igloo", "term_anchor", "雪块砌成的圆屋，被当作图勒的象征。"],
    ],
    boundary:
      "本 Topic 收「时期—人群—生存技术」这一组，是第 5 章卡最薄的一节（源文对北美只给了一段，且被参考文献段落劈开）。它**不收**中美洲与安第斯（归中美洲 Topic）。\n\n多塞特文化在源文中只作为被图勒取代的前身出现（L246），本批**未单独建卡**；「巨大技术进步」是源文对北极人群的判断，本 Topic 记录该判断与三项具体技术，不代为论证。",
    evidence: "三张卡均为第 5 章单源 `source_backed`；林地时期在 L244，图勒与冰屋在 L254（L246 只有被断行的前半句）。",
  },
  {
    id: "topic-asian-african-american-sources",
    title: "亚洲、非洲与美洲的史料层",
    question: "本章的区域叙述各自依据哪些现代著作，这些著作能支撑到什么程度？",
    members: [
      ["units/publications/ten-thousand-things", "source_publication", "雷德侯论中国模块化生产，2000 年普林斯顿版。"],
      ["units/publications/chinese-arts-crafts", "source_publication", "杭间、郭秋惠的中国工艺通述，2006 年五洲版。"],
      ["units/persons/lothar-ledderose", "source_author", "「雷德侯教授」，中国模块化论述的依据作者。"],
      ["units/publications/technology-medieval-india", "source_publication", "哈比布的中世纪印度科技，2008 年 Tulika 版。"],
      ["units/publications/art-of-mesoamerica", "source_publication", "米勒的中美洲艺术，1996 年修订版。"],
    ],
    boundary:
      "本 Topic 是**元层**：它记录「本章依据什么」，不记录「历史上发生了什么」。它**不收**被叙述的古代文本（《武经总要》《金刚经》《梦溪笔谈》归各历史 Topic 的 `textual_artifact`）。\n\n书目信息来自本章末的著作清单，与正文的文献综述是两处来源：正文给作者与书名，清单给出版社与年份，二者的著录格式不同（如「杭间」在清单中作「Jian, Hang」），卡片分别标注，不合并改写。",
    evidence: "五张卡均为第 5 章单源 `source_backed`，证据行分布在 L252、L256、L258 与书目清单 L268—L310。",
  },
];

for (const topic of TOPICS) {
  const memberBlock = topic.members
    .map(([ku, role, note]) => `  - ku: "${ku}"\n    role: "${role}"\n    note: "${note}"`)
    .join("\n");
  const table = topic.members
    .map(([ku, role, note]) => `| ${titleOf(ku)} | ${role} | ${note} |`)
    .join("\n");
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
    memberBlock,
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
    table,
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
  const path = `knowledge/structure/topics/${topic.id.replace(/^topic-/, "")}.md`;
  writeFileSync(path, front + body, "utf8");
  console.log(`wrote ${path} members=${topic.members.length}`);
}
console.log(`topics=${TOPICS.length} members=${TOPICS.reduce((n, t) => n + t.members.length, 0)}`);
