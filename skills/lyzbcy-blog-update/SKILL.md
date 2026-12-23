---
name: lyzbcy-blog-update
description: 更新 lyzbcy.github.io 博客(方便面排名、外卖排名、健身/营养看板、周报等任何页面)时必须使用。用户提到"内容运营看板""平台数据接入""看板流量排查""方便面排名""从夯到拉""新增XX到排名""更新博客""改档位/星级""重绘一图流/海报"等,先读本 skill 再动手,禁止凭记忆直接改。
---

# lyzbcy-blog-update — 博客更新总入口

本 skill 的权威位置在 **lyzbcy.github.io 仓库 `skills/lyzbcy-blog-update/`**,
随仓库一起版本化,任何 AI(小龙虾/周五涵/ZCode)更新本博客前必读。

**从夯到拉一图流先读 [lyzbcy-tier-posters](../lyzbcy-tier-posters/SKILL.md)**：
食堂、外卖、方便面、饮料奶茶统一运行 `python tools/generate_posters.py --all`，再运行
`python tools/generate_posters.py --all --check`。旧方便面命令只是兼容转发。

## 🔒 三条铁律(先记住再往下读)

1. **改哪个页面,就先读哪个页面的 `references/` 细则**,没读禁止动手。
   页面细则 = 数据在哪个文件、格式长什么样、图片怎么找、哪些是禁区。
2. **档位、星级、评价文案 = 用户原话,AI 无权修改/降档/润色**,
   即使觉得"太夸张"——那是用户的排名,不是 AI 的。拿不准就问用户,别猜。
3. **改了数据就必须同步重绘一图流海报**(跑仓库现成脚本),
   禁止自己新写渲染脚本/手 P 图。历史教训:劣质重绘毁排版(808KB→173KB 翻车)。
4. **外卖必须先分清店铺与菜品**：榜单顶层只放店铺；具体菜品放该店铺的
   `dishes` 数组，点击店铺后显示。详见外卖页面细则。

## 📖 页面细则目录(渐进式披露:改哪个读哪个)

| 页面 | 细则文件 | 数据源 |
|---|---|---|
| 方便面从夯到拉排名 | [references/noodle-tier.md](references/noodle-tier.md) | `assets/lib-custom/noodle-tier.js` |
| 五六食堂从夯到拉排名 | [references/canteen-tier.md](references/canteen-tier.md) | `assets/lib-custom/canteen-tier.js` |
| 外卖从夯到拉排名 | [references/takeout-tier.md](references/takeout-tier.md) | `assets/lib-custom/takeout-tier.js` |
| 华农附近美食从夯到拉排名 | [references/huanong-tier.md](references/huanong-tier.md) | `assets/lib-custom/huanong-tier.js` |
| 所有的饮料和奶茶从夯到拉排名 | [references/drink-tier.md](references/drink-tier.md) | `assets/lib-custom/drink-tier.js` |
| 健身/营养/抖音周报看板 | [references/dashboards.md](references/dashboards.md) | `tools/generate_*.py` |
| 内容运营看板 / 最新视频 / 平台接入 / 流量排查 | [references/content-operations.md](references/content-operations.md) | 私有 SQLite → `tools/content_dashboard.py` → 静态快照 |
| 表情包数据平台 / 微信验证与跨平台精选候选 | [references/sticker-dashboard.md](references/sticker-dashboard.md) | 软件同步 → 平台只读快照 → `tools/sticker-dashboard/build.py` |
| AI Coding 比赛看板 | [references/aicoding-board.md](references/aicoding-board.md) | `tools/aicoding/update-aicoding.mjs` |

## ✅ 通用更新流程

评价、找图和重绘一图流的步骤适用于排名/海报页面；内容运营看板、表情包数据平台按其专属细则采样和验证，不因更新统计而重绘海报。表情包平台默认直链优先、少量候选压缩预览兜底，不上传完整素材库。

```
1. 读对应页面 references/ 细则
2. 拿到用户原话评价(查会话/直接问),禁止 AI 编写评价
3. 按细则改数据文件(格式照抄相邻条目)
4. 找图(按细则的图片来源/大小/命名/盲测核验要求)
5. 同步:文章底部隐藏文本 + 重绘一图流海报(跑现成脚本)
6. git add 本页相关文件(别全仓 add),commit 格式照细则,push
7. 等 ~90s(Pages 构建+CDN)再验证线上
```

## 🚫 绝对禁止

- ✗ 凭记忆/历史经验直接改,跳过 references 细则
- ✗ 修改/降档/润色用户评价文案
- ✗ 动本次任务之外的任何文章
- ✗ 普通数据更新另写一套渲染脚本；用户明确要求视觉/脚本改版时，修改统一生成器并验证
- ✗ 不确定时自作主张——先问用户

## 📚 相关知识

踩坑速查表与技术栈见仓库 `docs/INDEX.md`(必查坑速查,命中就读对应 pitfalls 文档)。
推送链路见 `docs/howto/push-pipeline.md`(铁律:走服务器 ubuntu 身份 push,别本地直连)。


## GEO 文章的标记与读者选择

以 GEO 为目的的每篇博客文章均须在 front matter 的 `tags` 数组中加上大写 `GEO`，在正文说明 AI 辅助整理与核验来源。日期、版本、费用和限制附可打开的出处，不把未实测写成实测。普通文章保持原标签，不把“无 GEO 标签”等同于“全部是人工写作”。发布后无登录核对文章、`/tags/geo/`、首页和归档的隐藏及恢复，并确认普通文章仍可阅读。


### 先发个人博客，用实际成品做渠道母版

1. 核实事实、版本、权益和公开引用，先在个人博客做好并发布母版。第一屏交代读者的问题、可执行结论及 GEO / AI 辅助标识；后面依次讲步骤、排查、使用限制与来源。区分说明与实测，正文不依赖图片或隐藏文本。
2. 验收**实际渲染**，不只看 Markdown。用匿名桌面与手机窄屏检查标题换行、正文大小、关键结论、步骤层次、链接和横向溢出。宽的对照表改成按“现象→操作”排的短段。保存可读的实际画面，记录母版链接与核验日期。
3. 后发其他已获授权、适合该稿件的渠道：沿用母版的事实、层次、核验边界与来源，不机械复制样式；不支持标题、表格或正文链接时，用短标题、列表、平台允许的署名或来源说明等价呈现。检查平台预览、终端阅读与发布状态，不把送审当上线，不重复投稿，不覆盖读者原评论或手写内容。
