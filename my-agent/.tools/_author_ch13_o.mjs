// 第 13 章 O 批：面向大众的广告——包装和商标（L963—L995）。
// 复用说明：n-w-ayer-and-son（M 批）复用；维克多留声机公司、福特汽车公司、菲斯克轮胎、
// N.K.费尔班克公司等一句提及不立卡，登记于相应卡。
import { write, crossCheck } from "./_author_ch13_lib.mjs";

const CARDS = [
  {
    slug: "coca-cola-script-logo", type: "work", title: "可口可乐书写式标志", en: null,
    cit: "《世界设计史》第13章，L967", loc: "第13章，`## · 包装和商标`第二段",
    sum: "罗宾逊设计的书写式标志（得名于其书法专长）；几年后福特汽车公司也用书写式标志。",
    zh: "「可口可乐」这个名称由弗兰克·罗宾逊琢磨出来（他是发明这种碳酸饮料的药剂师约翰潘·S.伯顿的记账人——源文人名 OCR 疑误照录）；罗宾逊还设计了书写式的标志，得益于其书法专长。几年以后，福特汽车公司也使用了一种书写式标志作为汽车上的商标——即公司创建者的名字（一句提及登记于本卡）。",
    ctx: "包装成为产品新广告空间的例证。",
    gaps: "英文 Coca-Cola 源文未给（以「可口可乐」行文）；福特公司未立卡。",
    conf: "high",
    rel: "frank-robinson 另卡（person→work creation 语义，CC-01 不进内容层）；不建边。",
    f: [
      ["title_original", "可口可乐书写式标志", "L967", "源文名称。", "entity_identity_only", "罗宾逊还设计了书写式的标志，这得益于他的书法专长"],
      ["academic_significance", "包装物激发诱人名称与商标开发的例证；书写式标志先例（福特沿用）", "L967", "源文给出意义。", "source_claim", "其包装物激发了那些诱人的名称和商标的开发"],
    ],
  },
  {
    slug: "frank-robinson", type: "person", title: "弗兰克·罗宾逊", en: "Frank Robinson",
    cit: "《世界设计史》第13章，L967", loc: "第13章，`## · 包装和商标`第二段",
    sum: "伯顿的记账人；琢磨出「可口可乐」名称并设计其书写式标志（书法专长）。",
    zh: "弗兰克·罗宾逊（Frank Robinson）：发明碳酸饮料的药剂师约翰潘·S.伯顿（John S. Pemberton，源文中文译名 OCR 疑误照录）的记账人；「可口可乐」名称由他琢磨出来，他还设计了书写式标志（得益于书法专长）。",
    ctx: "coca-cola-script-logo 另卡。",
    gaps: "生卒年未给。",
    conf: "high",
    rel: "coca-cola-script-logo 另卡；不建边。",
    f: [
      ["major_contributions", "琢磨出「可口可乐」名称；设计其书写式标志", "L967", "源文给出事迹。", "source_claim", "罗宾逊还设计了书写式的标志，这得益于他的书法专长"],
    ],
  },
  {
    slug: "john-s-pemberton", type: "person", title: "约翰潘·S.伯顿（源文译名）", en: "John S. Pemberton",
    cit: "《世界设计史》第13章，L967", loc: "第13章，`## · 包装和商标`第二段",
    sum: "发明碳酸饮料（可口可乐）的药剂师。",
    zh: "约翰潘·S.伯顿（John S. Pemberton）：发明这种碳酸饮料的药剂师。源文中文译名「约翰潘·S.伯顿」照录（通译约翰·彭伯顿，不改动）。",
    ctx: "frank-robinson、coca-cola-script-logo 另卡。",
    gaps: "生卒年未给；中译名 OCR 疑误照录。",
    conf: "high",
    rel: "coca-cola-script-logo 另卡（person→work creation 语义，CC-01 不进内容层）；不建边。",
    f: [
      ["occupation", "药剂师（碳酸饮料发明者）", "L967", "源文给出身份。", "entity_identity_only", "他是发明这种碳酸饮料的药剂师约翰潘·S.伯顿（John S. Pemberton）的记账人"],
    ],
  },
  {
    slug: "levi-strauss-trademark", type: "work", title: "李维·斯特劳斯商标", en: null,
    cit: "《世界设计史》第13章，L969", loc: "第13章，`## · 包装和商标`第三段（图 13.28）",
    sum: "两匹马用力拉开牛仔裤的图像商标（1897 年）；以夸张手法强调结实程度。",
    zh: "李维·斯特劳斯蓝色牛仔裤的商标描绘了两匹马在用力将一条李维斯仔裤拉开（图 13.28：1897 年），呈现典型的 19 世纪倾向——用夸张手法强调产品质量（本例强调牛仔裤的结实程度）。与用一个单词表示产品的早期文字商标相对，此为图像商标：描绘小叙事场景、呈现产品特征。",
    ctx: "李维·斯特劳斯公司一句提及（图 13.28 图注「李维·斯特劳斯公司，商标，1897 年」），公司不立卡；书影标题行 L971/L976 为图内文字。",
    gaps: "「李维斯仔裤」写法照录。",
    conf: "high",
    rel: "不建边。",
    f: [
      ["title_original", "李维·斯特劳斯蓝色牛仔裤商标（两匹马拉仔裤）", "L969", "源文以内容指称。", "entity_identity_only", "李维·斯特劳斯蓝色牛仔裤的商标描绘了两匹马在用力将一条李"],
      ["date", "1897 年（图注）", "L978", "图注给出年份。", "basic_fact", "图 13.28: 李维·斯特劳斯公司，商标，1897 年。"],
      ["academic_significance", "图像商标范例：以夸张手法强调产品结实程度", "L982", "源文给出意义。", "source_claim", "呈现出典型的19世纪的倾向，即用一种夸张的手法强调一种产品的质量"],
    ],
  },
  {
    slug: "his-masters-voice", type: "work", title: "「主人的声音」商标", en: "His Master's Voice",
    cit: "《世界设计史》第13章，L982", loc: "第13章，`## · 包装和商标`第三段（图 13.29）",
    sum: "维克多留声机公司 1901 年从巴罗购入的油画商标：小狗尼帕对唱机关注，增强逼真性。",
    zh: "「主人的声音」(His Master's Voice) 商标源自维克多留声机公司在 1901 年从英国画家法兰西斯·巴罗那里买的一张油画：小狗尼帕对唱机十分关注，仿佛那录音是它的主人的声音——乱真方式增强了唱机声音复制的逼真性（图 13.29：1889 年）。",
    ctx: "维克多留声机公司一句提及不立卡，登记于本卡。",
    gaps: "无。",
    conf: "high",
    rel: "francis-barraud 另卡（person→work creation 语义，CC-01 不进内容层）；不建边。",
    f: [
      ["title_original", "《主人的声音》（His Master's Voice）", "L982", "源文商标名与英文。", "entity_identity_only", "在“主人的声音”（His Master's Voice）商标里"],
      ["date", "1901 年（维克多购入）；原画 1889 年（图注）", "L982", "源文给出购入年份（原画年份见 L988 图注）。", "basic_fact", "它源自维克多留声机公司在1901年从英国画家法兰西斯·巴罗（Francis Barraud, 1856—1924年）那里买的一张油画"],
      ["academic_significance", "乱真方式增强唱机声音复制的逼真性；类似李维斯商标的夸张手法", "L982", "源文给出意义。", "source_claim", "这种乱真的方式增强了唱机声音复制的逼真性"],
    ],
  },
  {
    slug: "francis-barraud", type: "person", title: "法兰西斯·巴罗", en: "Francis Barraud",
    cit: "《世界设计史》第13章，L982", loc: "第13章，`## · 包装和商标`第三段（图 13.29）",
    sum: "（1856—1924）英国画家；《主人的声音》原画作者（1889 年）。",
    zh: "法兰西斯·巴罗（Francis Barraud, 1856—1924年）：英国画家，画了小狗尼帕倾听唱机的油画（图 13.29：1889 年）；该画 1901 年被维克多留声机公司购入为「主人的声音」商标。",
    ctx: "his-masters-voice 另卡。",
    gaps: "无。",
    conf: "high",
    rel: "his-masters-voice 另卡；不建边。",
    f: [
      ["birth_death", "1856—1924年", "L982", "源文给出生卒年。", "basic_fact", "它源自维克多留声机公司在1901年从英国画家法兰西斯·巴罗（Francis Barraud, 1856—1924年）那里买的一张油画"],
      ["occupation", "英国画家（《主人的声音》原画作者）", "L982", "源文给出身份。", "entity_identity_only", "从英国画家法兰西斯·巴罗（Francis Barraud, 1856—1924年）那里买的一张油画"],
    ],
  },
  {
    slug: "national-biscuit-company", type: "institution", title: "国家饼干公司", en: null,
    cit: "《世界设计史》第13章，L992", loc: "第13章，`## · 包装和商标`第五段",
    sum: "N.W.艾尔公司为其新产品「尤尼塔饼干」想出名称并创制商标；第二年售出 1 亿盒。",
    zh: "国家饼干公司：N.W.艾尔公司（N.W.Ayer，M 批 n-w-ayer-and-son 复用，此处译名「艾尔」异写照录）为其想出新产品名称「尤尼塔饼干」并创制商标（披雨衣小男孩抱饼干）；使用该商标的第二年售出 1 亿盒。",
    ctx: "uneeda-biscuit 另卡。",
    gaps: "源文未给英文正式名（National Biscuit Company 为通称不录）。",
    conf: "high",
    rel: "n-w-ayer-and-son 复用 M 批卡（client 语义，谓词缺口）；不建边。",
    f: [
      ["functions", "饼干制造公司；委托艾尔公司创制「尤尼塔饼干」名称与商标", "L992", "源文给出职能。", "source_claim", "如N.W.艾尔公司（N.W.Ayer）就想出了国家饼干公司新产品的名称"],
    ],
  },
  {
    slug: "uneeda-biscuit", type: "work", title: "尤尼塔饼干", en: null,
    cit: "《世界设计史》第13章，L992", loc: "第13章，`## · 包装和商标`第五段",
    sum: "艾尔公司想出的国家饼干公司新产品名称；商标为披雨衣小男孩抱饼干；次年售出 1 亿盒。",
    zh: "尤尼塔饼干：N.W.艾尔公司为国家饼干公司想出的新产品名称，并创制其商标——一个披着雨衣的小男孩把一包饼干抱在胸脯上。使用该商标的第二年，国家饼干公司售出了 1 亿盒——证明产品营销中图像的力量。",
    ctx: "平民人物商标（营建人情味）的范例。",
    gaps: "「尤尼塔」译名照录（通译 Uneeda）。",
    conf: "high",
    rel: "national-biscuit-company、n-w-ayer-and-son 复用 M 批卡（designer 语义，CC-01 不进内容层）；不建边。",
    f: [
      ["title_original", "尤尼塔饼干", "L992", "源文产品名。", "entity_identity_only", "就想出了国家饼干公司新产品的名称，尤尼塔饼干"],
      ["technical_specification", "商标：一个披着雨衣的小男孩把一包饼干抱在胸脯上", "L992", "源文给出商标。", "source_claim", "并创制了它的商标：一个披着雨衣的小男孩把一包饼干抱在胸脯上"],
      ["academic_significance", "使用该商标的第二年售出 1 亿盒，证明产品营销中图像的力量", "L992", "源文给出业绩与意义。", "source_claim", "这足以证明产品营销中图像的力量"],
    ],
  },
  {
    slug: "quaker-oats-man", type: "work", title: "桂格麦片男子", en: null,
    cit: "《世界设计史》第13章，L992", loc: "第13章，`## · 包装和商标`第五段",
    sum: "1877 年首次出现的平民人物商标。",
    zh: "桂格麦片男子：创造于 19 世纪末的类似产品人物形象之一，1877 年首次出现——各公司选择平民人物作为商标、营建产品人情味儿的例证。",
    ctx: "与尤尼塔小男孩、菲斯克睡衣男孩同类。",
    gaps: "源文未给英文。",
    conf: "high",
    rel: "不建边。",
    f: [
      ["title_original", "桂格麦片男子", "L992", "源文名称。", "entity_identity_only", "包括1877年首次出现的桂格麦片男子"],
      ["date", "1877 年首次出现", "L992", "源文给出年份。", "basic_fact", "包括1877年首次出现的桂格麦片男子"],
    ],
  },
  {
    slug: "fisk-tire-trademark", type: "work", title: "菲斯克轮胎商标（睡衣男孩）", en: null,
    cit: "《世界设计史》第13章，L992", loc: "第13章，`## · 包装和商标`第五段",
    sum: "穿着睡衣的昏昏欲睡的男孩；「疲惫/轮胎」双关文字游戏「该换轮胎了（该睡觉了）」。",
    zh: "菲斯克轮胎的商标：一个穿着睡衣的昏昏欲睡的男孩——「疲惫」（tire，也有轮胎的意思）与广告语「该换轮胎了」（It's time to re-tire.，也可理解为「该睡觉了」）之间的文字游戏。",
    ctx: "菲斯克轮胎公司一句提及不立卡，登记于本卡；源文「time tore-tire」空格缺失照录。",
    gaps: "公司名英文未给。",
    conf: "high",
    rel: "不建边。",
    f: [
      ["title_original", "菲斯克轮胎商标（穿着睡衣的昏昏欲睡的男孩）", "L992", "源文以内容指称。", "entity_identity_only", "充当菲斯克轮胎商标的一个穿着睡衣的昏昏欲睡的男孩"],
      ["academic_significance", "tire（疲惫/轮胎）双关文字游戏的商标", "L992", "源文给出意义。", "source_claim", "这恰是疲惫（tire，也有轮胎的意思）一词和公司广告语的“该换轮胎了”"],
    ],
  },
  {
    slug: "racial-stereotyping-trademarks", type: "term", title: "种族刻画商标", en: null,
    cit: "《世界设计史》第13章，L994", loc: "第13章，`## · 包装和商标`第六段",
    sum: "19 世纪末美国制造业商标中的种族隔离因素：神话或嘲弄非白种族群体。",
    zh: "19 世纪末，美国制造业的种族隔离因素在许多产品商标中显而易见，它们或神话或嘲弄了那些非白人的种族群体：印第安人常被表现为高贵的武士（往往表示产品真实可靠）；灭鼠药广告以留辫子的中国人形象标示（以吃掉老鼠的方式灭鼠，图 13.30）；黑人造型则表征了白人与其之间的复杂关系——黑颜色隐喻不好的东西（金砂洗涤粉）或罗曼蒂克版本（杰迈玛大婶）。",
    ctx: "本节为源文的批判性分析段；金砂洗涤粉、杰迈玛大婶另卡；图 13.30 灭鼠药商标不立卡登记于本卡。",
    gaps: "「留辫子的中国人形象」等原文照录，系源文对历史商标的批判性描述。",
    conf: "high",
    rel: "gold-dust-washing-powder、aunt-jemima 另卡；不建边。",
    f: [
      ["definition", "19 世纪末美国制造业商标中的种族隔离因素：或神话或嘲弄非白种族群体的形象刻画", "L994", "源文给出定义。", "source_claim", "19世纪末，美国制造业的种族隔离因素在许多产品商标中都显而易见"],
      ["examples", "印第安人＝高贵武士（表示真实可靠）；灭鼠药＝留辫子中国人形象；黑人造型（金砂兄弟／杰迈玛大婶）", "L994", "源文给出实例。", "source_claim", "印第安人常常被表现为高贵的武士"],
    ],
  },
  {
    slug: "gold-dust-washing-powder", type: "work", title: "金砂洗涤粉", en: null,
    cit: "《世界设计史》第13章，L994", loc: "第13章，`## · 包装和商标`第六段",
    sum: "N.K.费尔班克公司产品；商标为两个黑孩子（金砂兄弟）清洗金属浴盆、其一可见肤色变浅的倒影。",
    zh: "金砂洗涤粉：N.K.费尔班克公司（N.K.Fairbank）的洗涤粉——黑颜色隐喻不好的东西的例证；商标上有两个黑孩子（即金砂兄弟）在清洗一个金属浴盆，以至其中一个可以看到肤色变浅的倒影。",
    ctx: "N.K.费尔班克公司一句提及不立卡，登记于本卡；「N.K.Fairbank」连写照录。",
    gaps: "「金砂」译名照录（通译 Gold Dust）。",
    conf: "high",
    rel: "racial-stereotyping-trademarks 另卡；不建边。",
    f: [
      ["title_original", "金砂洗涤粉", "L994", "源文产品名。", "entity_identity_only", "这现于N.K.费尔班克公司（N.K.Fairbank）的金砂洗涤粉的商标"],
      ["technical_specification", "商标：两个黑孩子（金砂兄弟）清洗金属浴盆，其一可见肤色变浅的倒影", "L994", "源文给出商标。", "source_claim", "上面有两个黑孩子，即金砂兄弟，在清洗着一个金属浴盆"],
    ],
  },
  {
    slug: "aunt-jemima", type: "term", title: "杰迈玛大婶", en: null,
    cit: "《世界设计史》第13章，L994", loc: "第13章，`## · 包装和商标`第六段",
    sum: "黑人形象商标的罗曼蒂克版本：像家里人一样为白人工作的黑人大妈，令人想起自发式煎饼混合原料。",
    zh: "杰迈玛大婶：黑人形象商标的罗曼蒂克版本——一位黑人大妈像家里人一样为白人工作；作为大家熟悉的形象，她会让人想起一种自发式的煎饼混合原料。",
    ctx: "与金砂洗涤粉的黑人造型形成对照。",
    gaps: "源文未给英文与出品公司。",
    conf: "high",
    rel: "racial-stereotyping-trademarks、gold-dust-washing-powder 另卡；不建边。",
    f: [
      ["definition", "黑人形象商标的罗曼蒂克版本：像家里人一样为白人工作的黑人大妈；令人想起自发式煎饼混合原料", "L994", "源文给出定义。", "source_claim", "作为大家熟悉的杰迈玛大婶，她会让人想起一种自发式的煎饼混合原料"],
    ],
  },
];

const SELF = "ch13-batch-o.json";
const missing = crossCheck(CARDS.map(c => c.slug), SELF);
if (missing.length) { console.error("crossCheck 撞名:", missing); process.exit(1); }
write("ch13-o", "ch13-batch-o.json", CARDS);
