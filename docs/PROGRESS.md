# RenderDock 进度记录

> 最后更新：2026-12-09。新会话读本文 + `docs/HANDOFF.md` 即可接上下文。

## 状态总览

| 任务 | 状态 |
| --- | --- |
| 模板包 + /templates 画廊 | 完成 |
| 密钥清理 + 历史重写 | 完成 |
| SEO 博客（8 篇） | 完成 |
| X 线程 + 博客推广队列（8 条全发） | 完成 |
| n8n 节点 verified + 上 n8n Cloud | 完成 |
| HN Show HN 发布 | 完成（但评论被过滤，见遗留问题） |
| 免费工具 ×4（Markdown/发票/证书/OG） | 完成 |
| waitlist 修复（SQLite + CORS） | 完成 |
| n8n 搬服务器（SSH 隧道访问） | 完成 |
| 首页改版（豆包评价采纳） | 完成 |
| Reddit 养号（r/n8n、r/SideProject） | 进行中 |
| r/n8n 官宣帖 | 搁置（12-08 曾短暂公开后被过滤器移除；AutoMod 已确认 Rule 6 合规，问题在账号信任度；1-2 周后重发） |
| V2EX 发帖 | 搁置（需邀请码） |
| HN 账号评论信任度 | 完成（12-10 新节点测试：评论仍被过滤，karma=-1，账号级过滤、与 IP 无关；发帖不受影响） |
| Paddle 结算验证 | 搁置（等第一个付费客户） |

## 关键决策

- **渠道现实**：X 完全可用（主战场）；Reddit 账号可用但发帖受新号限制；HN 账号可发帖但**评论被大面积过滤**（仅 1/10 可见，12-10 新节点复测仍 dead → 账号级过滤、与 IP 无关）；V2EX 需邀请码；Indie Hackers 出口 IP 403。
- **免费工具路线**（方向 B 探针）：4 个工具共用一个渲染核心、一套限流、一条部署管线。哪个工具流量先起来，方向 B 就往哪切。
- **Pages Direct Upload 不支持 Functions**：后端逻辑一律走自己 API + CORS，前端直连。
- **目录邀约**：Show HN 后陆续来邮件，攒批处理；只做免费收录，付费置顶一律不买。
- **SaaSCity**：免费池满，已放弃（2026-12-09）。

## 改动位置

- `templates/`（发票/证书/报告/OG 四套 hbs + 样例）、`landing/tools/`（4 个工具页 + 预览图）、`landing/blog/`（8 篇）、`api/src/server.js`（tool-render/tool-invoice/tool-certificate/tool-og/waitlist/count 端点）、`api/Dockerfile`（Noto CJK + 模板打包）、`infra/n8n/`（服务器 n8n compose）、`examples/n8n/`（r/n8n 合规工作流）
- 部署：服务器 `/opt/renderdock`（git pull + docker compose）；站点 wrangler direct upload；`tools.renderdock.dev` 子域名（API 挂载 + 手动 CNAME）
- X 发帖脚本：`D:\Cloud code\x-post-list.mjs`（队列 `x-tweets.json` + 状态 `x-posted.json`，8/8 已发完）

## 遗留问题 / 下一步

1. **HN 评论过滤（12-10 已定论）**：新节点发无链接评论仍被过滤（dead），账号 karma=-1，同帖高 karma 老账号评论存活 → 账号级过滤，与 IP 无关。处理：评论冷处理几周（不碰评论区），发帖不受影响（Show HN 存活）；几周后发一条普通评论复测。
2. **r/n8n 官宣帖**：12-10 用归档服务复验——帖子 12-08 曾短暂公开（第三方归档有记录），后被 Reddit 过滤器移除；AutoMod 评论确认 Rule 6 合规（"Yours does -- thanks for sharing it properly"）→ 内容没问题，纯账号信任度，等账号再养 1-2 周重发；modmail 暂不可用（新号限制）。另：养号太慢（11-28 至今公开记录仅 2 条评论），建议每天 1-2 条自然评论加快信任积累。
3. **waitlist 跟进**：当前 2 条真实报名；攒到 5-10 人时发 Beta 邀请邮件（文案 `marketing/beta-invite-email.md`）。
4. **X 队列已收官**（8/8）；下一条内容建议：等有新产品/里程碑时再排。
5. **网站统计**：仍无（Cloudflare Web Analytics 需要后台开关或带权限 token），搁置。
6. **服务器内存**：2GB 现在跑 API + Chromium + n8n，变慢就该升 4GB。
7. **x-post 脚本与 X 密码**：`x-chrome-profile` 保留登录态可复用；X 密码建议已改（用户自定）。
