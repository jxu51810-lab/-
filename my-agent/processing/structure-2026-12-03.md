# 关系与结构层报告（2026-12-03）

## 关系层

- 14 条候选关系；KDS 原始 `predicates.yml` 16 条权威，28 条 `unavailable`，G-01 契约缺口仍在，禁止推测补名。
- 关系层：5 条 `formal_kds`、6 条候选谓词 pending、3 条证据不足；0 逆边。
- 5 条 `formal_kds` 边写入 `relations.json`；6 条候选谓词登记在 `predicates.candidates.yml`，不转正式边；5 个考古文化经 `kds-type-map.yml` 映射为 culture。
- `check_relations.mjs`：KDS 16 + 6 candidate predicates、5 formal edges、6 pending、3 evidence_insufficient；详见 [g01-resolution-2026-12-03.md](g01-resolution-2026-12-03.md)。

## 结构层

- 扩展 `knowledge/structure/`：
  - 6 个 Topic：工具制造与设计起源；文字、印章与记录；城市、王朝与权力；材料、器物与跨区域交流；希腊罗马的技艺与图像；古典工程、城市与帝国。
  - 2 个 Theme：从工具到文字（4 Topic）；材料、工艺与跨区域传播（4 Topic）。
  - 1 个 Dimension：技术—符号—制度。
  - 1 个 Domain：早期设计与文明的形成。
- 多对多归属：一个 KU 可属于多个 Topic；层级重叠，不是树状排他。
- `check_structure.mjs` 通过：6 Topic / 2 Theme / 1 Dimension / 1 Domain，成员 KU 路径与索引计数一致；成员关系 105 次，覆盖 103 张卡。

## 候选与卡片链接

- 103 个 `approved_for_drafting` 候选写入 `drafted_card` 字段，指向 `knowledge/units/...`。
- 候选校验仍通过：第 1 章 10/10、第 2 章 52/52、第 3 章 48/48；Node 测试 11/11。

## 边界

1. 关系已逐条判读：5 条 `formal_kds`、6 条候选谓词 pending、3 条证据不足；候选谓词不计入 KDS 44 条。
2. 结构覆盖第 1、2、3 章 103 张卡；第 4 章及以后未覆盖；第 3 章源文仍未逐页校对。
3. 夏、商、周与腓尼基人已用 `polity`/`culture` 试点类型承载；新增“希腊罗马的技艺与图像”21 个成员、“古典工程、城市与帝国”27 个成员；史学争议与单源证据仍是边界。
4. 所有成员卡为单源 `source_backed`；结构不提升证据等级。
5. 结构是语义归纳，不是新的来源证据；KU 改动后需重审相关节点。

## 检查命令

```powershell
node .tools\check_relations.mjs
node .tools\check_structure.mjs
node .tools\check_pilot.mjs
node .tools\check_status.mjs
node .tools\check_coverage.mjs
```
