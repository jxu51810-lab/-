# 外部核实试点（2026-12-03）

## 方法与限制

- 使用 WebSearch 检索公开书目与百科摘要。
- WebFetch 对 `collectionapi.metmuseum.org` 与 `en.wikipedia.org` 返回“无法验证域名安全性”，未能读取官方藏品页。
- 因此本轮只做**检索级**核实，不打开原书页面、不调用博物馆 API、不核馆藏实物。
- `last_verified` 不升级；`evidence_status` 不升级为 `externally_verified`。

## 结果

| 对象 | 检索发现 | 对卡片的影响 | 状态 |
|---|---|---|---|
| The Visual Arts: A History（第四版） | 多个书目/旧书检索结果一致：Hugh Honour & John Fleming，4th ed.，Englewood Cliffs, NJ: Prentice-Hall, 1995；常见 ISBN `0131046624 / 9780131046627` 与 `0810939282 / 9780810939288` | 在卡内加“外部核实”段，补 ISBN 线索 | 书目细节有外部旁证；未读原书，`last_verified` 仍“未核” |
| 阿希雷姆石棺 | 多数研究将铭文定在公元前10世纪，但长期有争议（另有前13—12、11、9—8世纪等说）；石棺通常记作贝鲁特国家博物馆藏 | 加“外部核实”段；不解决图注前10世纪与正文前11世纪的冲突 | 冲突仍在；未核官方馆藏 |
| 苏美尔圆柱印章 1999.325.4 | 未检索到该具体藏品的官方记录；只确认 Met 的 1999.325.x 为一批圆柱印章 | 加“外部核实”段 | 未确认；保持 `未核` |

## 已更新的卡片

- [visual-arts-history.md](../knowledge/units/publications/visual-arts-history.md)
- [ahiram-sarcophagus.md](../knowledge/units/works/ahiram-sarcophagus.md)
- [sumerian-cylinder-seal.md](../knowledge/units/works/sumerian-cylinder-seal.md)

## 未做的核实

- 未打开 Met / 贝鲁特国家博物馆 / 大英博物馆的官方藏品页；
- 未核对原书 PDF 页面；
- 未逐条核实其余 100 张卡的馆藏号、书目版本与页码；
- 未更新任何卡的 `last_verified` 或 `evidence_status`。

## 下一步

1. 允许 WebFetch 访问博物馆/图书馆域名，或由人工用浏览器打开官方记录；
2. 优先核 1999.325.4、阿希雷姆石棺、图2.01/2.08/2.09 的馆藏与图注；
3. 逐卡记录 `verification_method`、日期、范围与结论；
4. 只有完成完整独立核读，才考虑 `externally_verified`；检索摘要不等于 external verification。

## 检索来源

- [AbeBooks: The Visual Arts: A History Fourth Edition](https://www.abebooks.com/Visual-Arts-History-Fourth-Edition-Honour/5064279475/bd)
- [Biblio: 9780131046627](https://biblio.ie/9780131046627)
- [Google Books: The Visual Arts](https://www.google.cl/books/edition/The_Visual_Arts/BXVOAAAAYAAJ)
- [Wikipedia: Ahiram sarcophagus](https://en.wikipedia.org/wiki/Ahiram_sarcophagus)
- [Rollston, Phoenician Inscriptions (PDF)](http://www.rollstonepigraphy.com/wp-content/uploads/2010/01/Phoenician-Inscriptions.pdf)
- [DLME: Met 1999.325.164 记录](https://dlme-prod-lb.stanford.edu/library/catalog/met_327760)
- [Unlocked Museums: cylinder seal 记录](https://www.unlockedmuseums.com/items/663838bb2e18470cc29e4711)
