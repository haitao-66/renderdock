# RenderDock 发布链接台账

> 最后更新：2026-12-18（12-18 09:41 豆包只读复核：CSDN 文章 2 **审核未通过**，拒绝原因原文「广告 - 营销推广」；**09:49 已按用户决定改无链接版原 ID 重提**，提示「发布成功！正在审核中」，报告见 `platform/doubao-tasks/doubao-report-renderdock-cn-02-review.txt`、`doubao-report-renderdock-cn-02-reject-reason.txt`、`doubao-report-renderdock-cn-02-nolink.txt`；12-17 补发报告见 `doubao-report-renderdock-cn-02-followup.txt`；12-15 首发报告见 `doubao-report-renderdock-cn-01.txt`）

## 已发布 / 审核中

| 日期 | 平台 | 文章 | 链接 | 状态 |
| --- | --- | --- | --- | --- |
| 2026-12-15 | CSDN | n8n 自动化生成 PDF：用 RenderDock 节点搭一条文档流水线（附实战配置） | https://blog.csdn.net/weixin_52811155/article/details/172505153 | 已发布（12-17 复核：后台已发布分组，发布时间 2026-12-15 20:21:40，阅读 204、赞 2、藏 2） |
| 2026-12-17 | CSDN | 让 AI Agent 直接产出排版 PDF：RenderDock MCP 服务实战 | https://blog.csdn.net/weixin_52811155/article/details/172505346 | 审核中——12-17 01:19:31 补发 → 12-18 复核**审核未通过**（原文「广告 - 营销推广」）→ 12-18 09:49 改**无链接版**原 ID 重提（正文 5 处 URL 转纯文本，仅 curl 代码块保留 api.renderdock.dev；摘要清空由系统重提；提示「发布成功！正在审核中」，列表状态「待审核」；字数 1067→1009、行数 36 不变；此前数据 阅读 178 / 藏 1） |
| 2026-12-15 | 掘金 | 给 n8n 工作流接一台"打印机"：RenderDock 节点实战（无链接版） | https://juejin.cn/post/7719329245605232680 | 已发布（公网 200，0 外链已核验） |
| 2026-12-15 | 掘金 | AI Agent 的输出终端：用 MCP 把 Markdown 渲染成 PDF（无链接版） | https://juejin.cn/post/7719352198983974927 | 已发布（公网 200，0 外链已核验） |
| 2026-12-15 | 知乎专栏 | 如何用 n8n 自动把数据变成排版好的 PDF 文档？ | https://zhuanlan.zhihu.com/p/2116268472095318437 | 已发布（公网匿名访问被知乎 zse-ck 反爬拦截，未能独立复核，以豆包登录态报告为准） |
| 2026-12-15 | 知乎专栏 | 如何让 Claude 直接生成排版好的 PDF 文件？ | https://zhuanlan.zhihu.com/p/2116269497623631252 | 同上 |

## 待发布

（无。CSDN 文章 2 已于 2026-12-17 补发；X 队列 12-15 已发完 10/10。）

## 平台限制备忘（豆包实测）

- CSDN：博客等级不足三级不能自建标签，实际用站内标签「自动化/pdf/运维」；分类专栏无法选。
- CSDN 审核存在方差：文章 1（n8n 篇，带链接版）过审发布；文章 2（MCP 篇，带链接版）被拒，原因「广告 - 营销推广」（2026-12-18 复核；无申诉入口）→ 12-18 改无链接版原 ID 重提审核中。被拒兜底策略：原 ID 改无链接版重提（正文内所有 URL 转纯文本，代码块保留）；摘要若残留旧版外链，提交前清空由系统按新正文重新提取。
- 掘金：仅允许 1 个标签，实际用「工作流引擎」，分类「开发工具」。
- 掘金无链接版核验标准：正文 0 个 http(s) 链接，域名纯文本；curl 代码块内的 api.renderdock.dev 按规则保留。
