// 第 9 章第 11 批（工序层补遗）：源文对「木刻雕版制作组装线」与「电镀（镀银）」两套工艺有独立叙述，
// 前 10 批均未立卡。二者与第 8 章 wood-engraving / 镀金（ormolu）不是同一对象：
//   - ch8 wood-engraving 记的是雕版本身的做法；本章记的是绘画与雕刻被拆成多道工序、由多工种协作的组织方式；
//   - ch8 镀金是火法鎏金（金与水银混合物），本章是电解镀银，且源文明确其「相比银质材料降低了产品价格」。
// 仍不立 place 卡：伦敦、海德公园、南肯辛顿在本章均为叙事背景或已由 Institution 卡（南肯辛顿博物馆）承载，
// 源文没有把任何地点当作研究对象展开，不为凑类型建卡。
import { write, crossCheck } from "./_author_ch9_lib.mjs";

const cards = [
  {
    slug: "wood-engraving-assembly-line",
    cid: "wood-engraving-assembly-line-procedure",
    type: "procedure",
    title: "木刻雕版制作组装线",
    en: "Assembly line of wood-engraving production",
    cit: "《世界设计史》第9章，L191、L193、L195",
    loc: "第9章，`## ·印刷业的发展`第二至三段",
    sum: "画报的图片需求把木刻雕版拆成多道工序，木刻工不再独控绘画与雕刻的全过程，改为多工种协作完成。",
    zh: "木刻雕版制作组装线是源文用来描述 19 世纪中期英国画报出版中工序分工的说法：以《伦敦新闻画报》为代表的每周画报刺激了图片需求，「大量的图画需要快速处理并赶在大众市场发行前完成所有工作，这推动了木刻雕版制作组装线的诞生」。分工的直接后果是木刻工地位的变化——他们「再不能像托马斯·比威克当时那样控制整个绘画与雕刻工序」，必须深化专业技能并与其他工匠合作。源文同时给出反例：图书出版业时间宽裕，仍可依靠一位艺术家完成一系列插图。[S1，L193]",
    enDesc: "The wood-engraving assembly line is the source's term for the division of labour in mid-nineteenth-century illustrated weekly publishing: demand for pictures pushed engravers to specialize and collaborate instead of controlling the whole drawing-and-cutting process, as Thomas Bewick once had. Book publishing, with more time, still relied on a single artist for a series of illustrations.",
    ctx: "该工序是源文解释「艺术总监」一职为何出现的中间环节：分工产生协调需求，协调需求产生新职位。",
    gaps: "源文未给工序的具体道数、每道工序的名称、工时与计件方式，也未给「组装线」一词的英文原词；「托马斯·比威克当时」的具体年代未在本章给出。",
    confidence: "high",
    rel: "源文把该工序的诞生系于画报出版需求，未点明具体创设者，故不建边；「需求→工序」这一因果在 KDS 16 条谓词中无对应项，登记为谓词缺口。",
    f: [
      ["action_name", "把绘画与雕刻拆为多道工序，由木刻工与其他工匠分工协作完成", "L193", "源文给出该工序的组织方式及其成因。", "source_claim", "这推动了木刻雕版制作组装线的诞生"],
      ["developed_by", "《伦敦新闻画报》等每周画报的图片需求所推动的木刻工群体", "L193", "源文把诞生原因归于画报的图片需求，操作者是木刻工。", "source_claim", "木刻工再不能像托马斯·比威克当时那样控制整个绘画与雕刻工序"],
      ["period_developed", "19 世纪 40 年代以后（《伦敦新闻画报》1842 年起改为每周发行之后）", "L191", "源文给出每周画报的起始年份，组装线在其后出现。", "source_claim", "自1842年开始实现每周发行"],
      ["process_steps", "① 画报大量需图；② 图画须在大众市场发行前快速处理完；③ 绘画与雕刻分工；④ 木刻工深化专业技能并与他人合作完成最终产品", "L193", "源文按因果顺序给出四个环节。", "source_claim", "大量的图画需要快速处理并赶在大众市场发行前完成所有工作"],
      ["roles", "艺术师、木刻工、排版工、排字工、出版人", "L195", "源文列出每周画报出版所需的工种。", "source_claim", "需要艺术师、木刻工、排版工、排字工和出版人等更多工种"],
      ["constraints", "图书出版业不适用同一分工：时间更多，可依靠一位艺术家完成一系列插图", "L193", "源文以图书出版业作反例界定适用范围。", "source_claim", "图书出版业的情况则不太一样，后者有更多时间来准备草稿，还可以依靠一位艺术家完成一系列插图"],
      ["significance", "分工催生「艺术总监」这一需负责整个出版流程的新职位", "L195", "源文点明该工序与艺术总监职位的因果关系。", "source_claim", "这就引出了艺术总监这一需要 负责整个出版流程的新职位"],
    ],
  },
  {
    slug: "electroplating",
    cid: "electroplating-procedure",
    type: "procedure",
    title: "电镀（镀银）",
    en: "Electroplating (silver plating)",
    cit: "《世界设计史》第9章，L139",
    loc: "第9章，`## ·克里斯托弗·德雷瑟`第三段",
    sum: "德雷瑟合作的谢菲尔德与伯明翰厂家设实验室试制镀银与合金，电镀使器物的金属部分得以用低价材料替代纯银。",
    zh: "电镀（镀银）是源文在德雷瑟一节中提到的金属表面工艺：德雷瑟为谢菲尔德的詹姆斯·迪克森公司工作过，「这些公司都设有实验室，用来进行镀银工艺和合金材料生产的试验，这种工艺相比银质材料降低了产品价格」。1880 年该公司以此法生产出一套电镀茶具，与玻璃件结合。源文没有描述电解液、电流或镀层厚度等技术参数，只交代了工艺的功能与效果——以低价材料取得银的外观。需要区分：第 8 章的镀金是火法鎏金（金与水银混合物），与本工艺不是同一套做法。[S1，L139；另见 L127「电镀茶具」]",
    enDesc: "Electroplating is the metal-finishing process the source mentions in the Dresser section: the Sheffield and Birmingham firms Dresser worked for kept laboratories for silver-plating and alloy experiments, and the process lowered cost relative to solid silver. The source gives no technical parameters, only the function and the price effect.",
    ctx: "该工艺是德雷瑟「以低价材料做出高设计水准日用品」这一路线得以成立的技术前提，与他所服务的伯明翰、谢菲尔德厂家直接相关。",
    gaps: "源文未给电解液成分、电流密度、镀层厚度、专利人与专利年份；「镀银」与「电镀」二词在源文中并见，是否严格同指未说明。",
    confidence: "medium",
    rel: "源文把工艺试验系于詹姆斯·迪克森公司等厂家，但「机构→工艺」在 KDS 16 条谓词中无对应项（`technique_of` 方向相反且已用于他处），登记为谓词缺口，不建边。",
    f: [
      ["action_name", "在金属件表面进行镀银工艺与合金材料试验，以低价材料取得银质效果", "L139", "源文给出工艺内容与试验场所。", "source_claim", "用来进行镀银工艺和合金材料生产的试验"],
      ["developed_by", "德雷瑟所合作的谢菲尔德詹姆斯·迪克森公司等设实验室的厂家", "L139", "源文点明试验由这些公司承担。", "source_claim", "这些公司都设有实验室"],
      ["materials_used", "银与合金材料", "L139", "源文点明试验所用的两类材料。", "source_claim", "用来进行镀银工艺和合金材料生产的试验"],
      ["outputs", "1880 年的电镀茶具（造型圆润的茶壶、奶壶、糖碗，大小不一，壶嘴、壶盖、把手有多种样式）", "L139", "源文给出该工艺的一件成品及其构成。", "source_claim", "1880年，他们生产出一套电镀茶具（图9.04）"],
      ["period_developed", "1880 年（该工艺用于批量成品的时间）", "L139", "源文给出成品年份；工艺试验本身无年份。", "source_claim", "1880年"],
      ["significance", "相比银质材料降低了产品价格", "L139", "源文直接给出该工艺的经济效果。", "source_claim", "这种工艺相比银质材料降低了产品价格"],
    ],
  },
];

if (crossCheck(cards.map((c) => c.slug))) write("ch9-K", "ch9-batch-k.json", cards);
