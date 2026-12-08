# sources/ 目录说明

本目录存放知识蒸馏系统的**溯源层**：每章原文的转写文本，以及登记这些文本的元数据。

## 目录结构

```
sources/
├── registry.yml                              # 全库源登记（章号、路径、sha256、行数、字符数）
└── world-design-history-chN/                 # 每章一个目录
    ├── full.md                               # ⚠️ 本书正文的 OCR 转写（未入库，见下）
    └── page-map.json                         # 页级映射（无 PDF 时 pages: null）
```

## 为什么 `full.md` 不在 Git 仓库里

`full.md` 是《世界设计史》正文的 OCR 转写，属于**受版权保护的第三方作品**，
不是本系统的产出。因此它被 `.gitignore` 排除，不随仓库分发。

留在仓库里的是**全部元数据**，足以验证任何一次改动：

| 文件 | 保留内容 | 用途 |
|---|---|---|
| `registry.yml` | 每章路径、sha256、行数、字符数 | 反查源文件是否被改动 |
| `chapter-N/source-record.json` | sha256、行数、字符数、h1/h2 标题层逐字、图注编号 | 源层闸口校验依据 |
| `page-map.json` | 页级映射（无 PDF 时 `pages: null`） | 页码定位预留 |

`.gitattributes` 设有 `* -text`，保证所有入库文件按字节原样存储，
使 sha256 在不同平台上可复现。

## 恢复正文（本地工作）

校验脚本需要正文才能逐字回查引文。恢复方式：

1. 把 `full.md` 放回 `sources/world-design-history-chN/full.md`
2. 核对 sha256 与 `registry.yml` 一致：
   ```bash
   node -e "const fs=require('fs'),c=require('crypto');\
   console.log(c.createHash('sha256').update(fs.readFileSync(process.argv[1],'utf8'),'utf8').digest('hex').toUpperCase())" \
   sources/world-design-history-chN/full.md
   ```
3. 运行源层检查器：`node .tools/check_source_chN.mjs`

正文不入库不影响卡片、证据、结构、关系层与三张图谱——它们都已在仓库中。
