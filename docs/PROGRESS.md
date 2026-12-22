# RenderDock 进度记录

> 最后更新：2026-12-22。新会话读本文 + `docs/HANDOFF.md` 即可接上下文。

## 状态总览

| 任务 | 状态 |
| --- | --- |
| 自助 API key 签发（/v1/keys + 首页/定价页表单改版） | 完成（12-15 上线：邮箱即发 key、去重、限流；博客/文档/工具页文案同步） |
| 网站统计（自托管 PV 埋点 + 报表） | 完成（12-15 上线：/v1/pv 无 cookie 埋点 + /v1/pv/stats 带 STATS_TOKEN 报表，token 在 .secrets/stats-token.txt） |
| 服务器迁移（阿里云 → 雨云香港五区） | 完成（2026-12-13 迁移；**2026-12-18 观察期收尾完成**：新机复查 healthz 200 / 站点 200 / waitlist 3；旧机停 x-ui + 删 migrate_key + 新机 authorized_keys 清迁移公钥（剩本机 `haitao0209@outlook.com` 1 行）；旧机未到期不能「释放」→ 用户走退订管理**已退订释放**（47.236.31.106 不可达）；详见 docs/server-migration.md） |
| 模板包 + /templates 画廊 | 完成 |
| 密钥清理 + 历史重写 | 完成 |
| SEO 博客（9 篇） | 完成（12-13 新增 OG image API 篇并上线） |
| X 线程 + 博客推广队列（8 条全发） | 完成 |
| 内容推广第二轮（X 2 条 + 中文平台 2 篇教程） | 完成（12-15：中文平台 5 篇已发；12-17 01:19 CSDN 文章 2 补发成功；**12-18 复核：文章 2 带链接版审核未通过（「广告 - 营销推广」）→ 09:49 按用户决定改无链接版原 ID 重提，提示「发布成功！正在审核中」，后台待审核**；其余 4 篇已发布：CSDN 文章 1 阅读 204/赞 2/藏 2、掘金 2 篇已过审、知乎 2 篇已发；X 队列 10/10；链接台账 `platform/published-links.md`） |
| n8n 节点 verified + 上 n8n Cloud | 完成 |
| HN Show HN 发布 | 完成（但评论被过滤，见遗留问题） |
| 免费工具 ×4（Markdown/发票/证书/OG） | 完成 |
| waitlist 修复（SQLite + CORS） | 完成 |
| n8n 搬服务器（SSH 隧道访问） | 完成 |
| 首页改版（豆包评价采纳） | 完成 |
| Reddit 养号（r/n8n、r/SideProject） | 搁置（12-10 确认账号被全站 shadowban；申诉中，解封前暂停一切 Reddit 活动） |
| r/n8n 官宣帖 | 搁置（AutoMod 已确认 Rule 6 合规；重发前提=账号先解封） |
| V2EX 发帖 | 搁置（需邀请码） |
| HN 账号评论信任度 | 完成（12-10 新节点测试：评论仍被过滤，karma=-1，账号级过滤、与 IP 无关；发帖不受影响） |
| Paddle 结算验证 | 搁置（等第一个付费客户） |

## 关键决策

- **渠道现实**：X 完全可用（主战场）；Reddit 账号 12-10 确认被全站 shadowban（诱因：VPN 出口 IP），申诉流程中；HN 账号可发帖但**评论被大面积过滤**（仅 1/10 可见，12-10 新节点复测仍 dead → 账号级过滤、与 IP 无关）；V2EX 需邀请码；Indie Hackers 出口 IP 403。
- **免费工具路线**（方向 B 探针）：4 个工具共用一个渲染核心、一套限流、一条部署管线。哪个工具流量先起来，方向 B 就往哪切。
- **Pages Direct Upload 不支持 Functions**：后端逻辑一律走自己 API + CORS，前端直连。
- **目录邀约**：Show HN 后陆续来邮件，攒批处理；只做免费收录，付费置顶一律不买。
- **SaaSCity**：免费池满，已放弃（2026-12-09）。

## 改动位置

- `templates/`（发票/证书/报告/OG 四套 hbs + 样例）、`landing/tools/`（4 个工具页 + 预览图）、`landing/blog/`（8 篇）、`api/src/server.js`（tool-render/tool-invoice/tool-certificate/tool-og/waitlist/count/**keys** 端点）、`api/Dockerfile`（Noto CJK + 模板打包）、`infra/n8n/`（服务器 n8n compose）、`examples/n8n/`（r/n8n 合规工作流）
- 部署：服务器 `/opt/renderdock`（git pull + docker compose）；站点 wrangler direct upload；`tools.renderdock.dev` 子域名（API 挂载 + 手动 CNAME）
- 豆包投喂：用 `platform/doubao-tasks/feed-doubao-direct.ps1 -File <任务单.md>`（旧脚本按窗口面积打分会误选豆包隐藏辅助窗口，勿用）；回读 `read-doubao.ps1 -Out`（在 GlyphGuard 的 doubao-tasks 目录）
- X 发帖脚本：`D:\Cloud code\x-post-list.mjs`（队列 `x-tweets.json` + 状态 `x-posted.json`，10/10 已发完）

## 遗留问题 / 下一步

1. **HN 评论过滤（12-10 已定论）**：新节点发无链接评论仍被过滤（dead），账号 karma=-1，同帖高 karma 老账号评论存活 → 账号级过滤，与 IP 无关。处理：评论冷处理几周（不碰评论区），发帖不受影响（Show HN 存活）；几周后发一条普通评论复测。
2. **r/n8n 官宣帖**：12-10 复验确认内容合规（AutoMod 确认 Rule 6），但同日 r/ShadowBan 测试确认账号已被全站 shadowban——此前"评论仅 2 条可见"实为 shadowban 所致，不是逐条过滤。重发前提=解封。申诉：reddit.com/appeal，2-3 次/周（文案 `marketing/reddit-appeal.md`）；解封前暂停一切 Reddit 活动，切勿删号/换号（ban evasion 会株连所有身份标识）。
3. **首批用户跟进**：自助发 key 已上线（12-15），waitlist 表现转为联络名单（发 key 时同时入列）；攒到 5-10 人时发欢迎+付费档介绍邮件（文案 `marketing/beta-invite-email.md`）。**12-18 进展**：首位自助注册用户 `pjrrenderdock4907@fastmesh.dev`（12-17 13:18 UTC 领 key，已用 5 次渲染；waitlist 同时入列）；12-18 已用 haitao0209@outlook.com 发出欢迎邮件（已注册用户版，基于 beta-invite-email.md，含 $19/月付费档预告）；waitlist 共 3 条（另 2 条为 12-08 的 silas.i.2026@proton.me、mailbox.dune+…@lifo.ai）。站点 PV 统计（12-15 上线）4 天 38 次浏览，来源以直接访问为主（Bing 1）。
4. **X 队列**：已发完 10/10（最新 2 条：自助 key 官宣、OG 工具 https://x.com/HudsonHaitao/status/2132819058601124156）；下一条等新产品/里程碑再排。
5. **网站统计**：完成（12-15）——自托管 PV 已上线，看数据：`GET /v1/pv/stats?token=<.secrets/stats-token.txt>&days=7`；Cloudflare Web Analytics 不再需要。
6. **服务器内存**：2GB 现在跑 API + Chromium + n8n，变慢就该升 4GB。
7. **x-post 脚本与 X 密码**：`x-chrome-profile` 保留登录态可复用；X 密码建议已改（用户自定）。
8. **git**：已清（12-17 全部推送至 dedb8ca，含 doubao-mcp 桥提交；本地与 origin/main 同步、无积压）。
9. **CSDN 文章 2（12-18 最新：无链接版原 ID 重提，待审核）**：①12-18 09:41 豆包只读复核确认 12-17 发布的带链接版**审核未通过**，编辑页弹窗原文「广告 - 营销推广」（无申诉/修改建议入口；列表计数 全部 5 / 已发布 4 / 审核中未通过 1 / 草稿箱 1；数据 阅读 178 / 藏 1）②用户决定按 GlyphGuard 先例改无链接版重提：09:49 投喂豆包任务单（`platform/doubao-tasks/doubao-task-renderdock-cn-02-nolink.md`，6 分 46 秒），原 ID 172505346 上只改 5 处 URL 为纯文本（renderdock.dev / renderdock.dev/templates / tools.renderdock.dev / renderdock.dev/pricing / renderdock.dev/docs），curl 代码块内 api.renderdock.dev 保留，标题/原创/pdf 标签/其他设置未动，摘要残留旧链接已清空由系统按新正文重提（"只改正文"外唯一动作）；提交提示「发布成功！正在审核中」，后台列表状态「待审核」；编辑器统计 字数 1067→1009、行数 36 不变；首次粘贴丢换行已撤销重粘。报告见 `platform/doubao-tasks/doubao-report-renderdock-cn-02-review.txt`、`doubao-report-renderdock-cn-02-reject-reason.txt`、`doubao-report-renderdock-cn-02-nolink.txt`。**1-2 天后复核结果**（若再被拒待定；公网 URL 不变）。

10. **SEO 与渠道归因（12-18）**：`landing/robots.txt`、`landing/sitemap.xml`（22 个 URL：首页/定价/文档/模板/工具×4/博客目录+9 篇/条款/隐私/退款）、IndexNow key 文件 `landing/472633f9e0a66a6da8f924951a7d4e56.txt` 已上线并验证（此前 sitemap.xml/robots.txt 都返回首页 HTML）；已向 IndexNow 提交全部 22 个 URL（HTTP 202）；新增 `/from/{zhihu,csdn,juejin,x,n8n,hn,devto}/` 7 个渠道归因落地页（noindex、带 `/stats.js` 页维 + 免费 key 注册表单，生成脚本 `tools/build-from-pages.mjs`），Pages 部署版本 `e52da328`（10 个新文件）。以后渠道内容链接统一用 `https://renderdock.dev/from/<渠道>/`。**12-18 跟进**：GSC 已通过豆包完成——域名资源 renderdock.dev（Google 账号 juhaitao36@gmail.com）DNS TXT 验证成功（Cloudflare TXT record id `7f812f0b43eeec68aebfa1397f0c5a7d`，内容 `google-site-verification=XqNGer1f…utie8`；**不要删这条 TXT**）；sitemap `https://renderdock.dev/sitemap.xml` 已提交，状态「成功」、探索到 22 页（短路径 `sitemap.xml` 被 GSC 判无效，完整 URL 才成功）；报告见 `platform/doubao-tasks/doubao-report-gsc-01-get-txt.txt`、`doubao-report-gsc-02-verify-sitemap.txt`。Bing Webmaster Tools 也已完成（12-18）：站点 https://renderdock.dev/ 验证成功——GSC 导入没找到站点（刚验证的域名资源 Bing 未读到）→ 改用 HTML Meta Tag：`<meta name="msvalidate.01" content="FCCBEF6C23D98680BD041CDA31989F63" />` 已加进 `landing/index.html` 并部署（Pages `c1454ac3`；线上核对存在；**不要删这个 meta 标签**，删了会掉验证）；Bing 后台 globalinfo 确认 `IsVerified: true`、`VerificationMethod: 0 (HTML Meta Tag)`、`FirstSuccessfullyVerified: 2026-12-18T03:49:15Z`（第一次点 Verify 实际已成功，第二次重试报 `Unexpected error occurred` 是假象）；sitemap https://renderdock.dev/sitemap.xml 已提交，状态 `Submitted / Processing`（Known sitemaps 1、errors 0）；报告见 `platform/doubao-tasks/doubao-report-bing-webmaster.txt`。**Google + Bing 两家站点验证与 sitemap 提交均已完成**（IndexNow 也已提交 202）。后续：1-2 天后可看 Bing Sitemaps 的 URLs discovered 是否变为 22。**12-19 13:26 只读复查（豆包任务单 `doubao-task-renderdock-seo-check-01.md`，4 分 16 秒，报告 `doubao-report-renderdock-seo-check-01.txt`）**：Bing sitemap 状态 Submitted/Processing → **Success**，Last submit 12/18、Last crawl 12/18，**URLs discovered 22**（Known sitemaps 1 / errors 0 / warnings 0 / Total URLs discovered 22）；Bing 仪表盘收录/曝光数字仍提示数据处理中（最多 48 小时）。GSC sitemap 仍「成功 / 探索到 22 頁」；**索引（网页）报表提示「資料處理中，請等約一天後再返回查看」**，暂无已收录/未收录数字与原因；效果（过去 7 天，数据只含 12-17）：**总点击 0、曝光 3、CTR 0%、平均排序 8**；HTTPS 良好 9 / 需改善 0；Core Web Vitals 无数据。两家登录态正常，无验证码。待约 24–48 小时（12-21 周一）再复查索引明细与 Bing 流量数据。

11. **中文内容分发续（12-19）**：**CSDN 文章 B 已发布**——任务单 `platform/doubao-tasks/doubao-task-renderdock-cn-05-csdn-b.md`（无链接版，http 核对仅 curl 块内 2 处）→ 豆包 9 分 36 秒完成：《网页截图 API 实战：不跑浏览器，一个请求截整页 PNG》13:19:36 发布，articleId **172742975**（原创，标签 自动化/前端/python，分类专栏跳过；后台 全部 7 / 已发布 7 / 审核中未通过 0 / 草稿箱 1；发布提示「发布成功！正在审核中」；公网匿名 curl 521 安全验证拦截，以豆包登录态为准；报告 `doubao-report-renderdock-cn-05-csdn-b.txt`）；此前 12-18 12:25 已复核 CSDN 文章 2 无链接版过审发布；`platform/published-links.md` 已同步。待办：~~CSDN 文章 C~~（已 12-20 发布，见下条）；掘金受限约 12-21 后只读复查；n8n 模板 01 带 YouTube 教程（https://youtu.be/RUginIbuRw8）已重提 **UNDER REVIEW 2026-12-19**（详见工作区 `docs/PROGRESS.md`）。

12. **中文内容分发收尾（12-20）**：**CSDN 文章 C 已发布**——任务单 `platform/doubao-tasks/doubao-task-renderdock-cn-06-csdn-c.md`（无链接版，http 核对 0 处）→ 豆包 2 分 42 秒完成：《HTML 转 PDF：自己搭 Puppeteer 还是买 API？算一笔真实成本账》11:11:09 发布，articleId **172787781**（原创，标签 pdf/后端/架构，分类专栏跳过；发布提示「发布成功！正在审核中」，后台 全部 8 / 已发布 8 / 审核中未通过 0 / 草稿箱 1；正文 33 行/888 字逐字核对通过；公网 curl 200、标题一致；报告 `doubao-report-renderdock-cn-06-csdn-c.txt`）；`platform/published-links.md` 已同步。**中文线收官**：CSDN 5 篇全上线（12-15 n8n 流水线、12-17 MCP、12-18 模板包、12-19 网页截图 API、12-20 成本账）、知乎 5 篇、掘金 3 篇（另 2 篇受限/未通过）。

13. **周一例常复查 + Zara 推荐语上线（12-21）**：①Zara Shafiq 12-21 03:00 回信确认推荐语位置与引文（「That looks great, please go ahead and ship it. The spot between the demo and the free tools is just right.」）→ 首页「From a tester」区块（landing/index.html + styles.css，引语原话 + 署名 Zara Shafiq, QA engineer），commit `6a7b441` 已推送 origin/main；**Cloudflare Pages 正式站部署完成**（部署 e369966f，renderdock.dev 线上核对通过：首页含 From a tester 区块 / 引语 / 署名，styles.css 含 .testimonial-quote；此前预览分支 testimonial-preview 已核对）。②豆包只读复查（任务单 `doubao-task-renderdock-weekly-check-01.md`，4 分 11 秒，报告 `doubao-report-renderdock-weekly-check-01.txt`）：CSDN 文章 C 确认已发布（带「高质量」标记，阅读 307 / 赞 2 / 评论 0 / 藏 7）；掘金—文章管理 全部 7 / 已发布 6 / 审核中 0 / 未通过 1，B 仍「未通过」（1 展现 / 0 阅读），消息中心仅 2 条 10 天前旧通知、无限制类通知，草稿箱 2 条（C 草稿 + Unity 旧稿），草稿 C 编辑页「发布」按钮可见可用、无任何限制提示（三页全文检索「限制 / 封禁 / 违规 / 异常 / 申诉 / 禁止 / 冻结」无命中）→ 解限需一次实际发布才能定论；Bing sitemap Success / Last submit 12-18 / Last crawl 12-18 / URLs discovered 22，Search Performance 0 点击 0 曝光，Indexed URLs No data available；GSC sitemap 成功、探索 22；**索引：已建立索引 28（12-19 为 22），未建立索引 5（noindex 2 / 404 2 / 重定向 1）**；效果 点击 0 / 曝光 7 / CTR 0% / 平均排序 6（区间 2026/12/17–12/19，热门查询 renderdock 0 点击 / 1 曝光）。`platform/published-links.md` 已同步。③**12-21 13:03 用户「现在试发」→ 掘金草稿 C 试发**（任务单 `doubao-task-renderdock-cn-07-juejin-c-publish.md`，豆包 6 分 20 秒 + 追加只读核对 2 分 20 秒，报告 `doubao-report-renderdock-cn-07-juejin-c-publish.txt`）：发布前核对通过（标题一致 / http 0 / 分类 开发工具 / 标签 工作流引擎 / 字符数 970 行数 34 正文字数 650）→ 13:03:45 点「确定并发布」→ https://juejin.cn/published「发布成功！有了你的分享，稀土掘金会变得更好！」→ **账号发布限制已解除**（受限提示不再出现，控制台无 error）→ 但文章随后被判**「审核未通过」**：https://juejin.cn/spost/7721348941288030248（ID 7721348941288030248；管理页 全部 8 / 已发布 6 / 审核中 0 / 未通过 2；0 展现 0 阅读；草稿箱剩 1 = Unity 旧稿）。驳回原因页面 / 消息中心均未显示（消息中心仅 2 条 10 天前旧通知；未通过徽标无悬停提示；更多菜单只有编辑/删除；文章页仅「审核未通过」+「您正在浏览审核中的文章内容」）；`platform/published-links.md` 已同步。④**12-21 13:25 用户「改稿重提」**（任务单 `doubao-task-renderdock-cn-08-juejin-c-resubmit.md`，豆包 4 分 23 秒，报告 `doubao-report-renderdock-cn-08-juejin-c-resubmit.txt`）：未通过列表 → 编辑（/editor/drafts/7720161415018250255）删除文末 RenderDock 推广段、文末换中性收尾「账都摊开了：把上面两张清单对照自己的团队、量级和风险承受力，选哪边通常不再难。」→ 改后 RenderDock 0 处 / http 0 处 / 标题未变 / 字符数 970→889 / 行数 34→33 / 正文字数 650→631 →「更新」→「确定并更新」→ /published「发布成功！有了你的分享，稀土掘金会变得更好！」→ 即时复核管理页仍 全部 8 / 已发布 6 / 审核中 0 / 未通过 2、该文仍「未通过」（13:03），文章页正文已更新 → 状态待重新审核（13:5x 豆包只读复核：无变化，消息中心无新通知）。用户 12-21 定「等明天再看」→ 应用内一次性任务 `juejin-c-recheck`（2026-12-22 10:00，Auto 模式）只读复查重审状态。⑤**12-22 10:17 只读复查（`juejin-c-recheck` 触发，任务单 `doubao-task-renderdock-cn-09-juejin-recheck.md`，豆包 1 分 21 秒，报告 `doubao-report-renderdock-cn-09-juejin-recheck.txt`）**：**无变化，仍「未通过」**——文章管理 全部 8 / 已发布 6 / 审核中 0 / 未通过 2 / 草稿箱 1（回收站页面无此分组入口）；该文仍「未通过」（2026-12-21 13:03，0 展现 / 0 阅读 / 0 赞 0 评论 0 收藏）；文章页徽标「审核未通过」+ 横幅「您正在浏览审核中的文章内容」，正文已是改后版（RenderDock 0 处、文末「账都摊开了：把上面两张清单对照自己的团队、量级和风险承受力，选哪边通常不再难。」逐字一致）；消息中心无本篇新通知（仅 2 条 11 天前旧通知：Unity 未通过 + 课程券）；草稿箱 1 条 = Unity 旧稿；全程只读未点任何按钮、无验证码。**结论：改稿重提的「发布成功」提示在平台侧未触发重新审核**，文章仍钉在 13:03 那次「未通过」上。⑥**12-22 上午用户拍板「走申诉」→ 沸点申诉两轮未提交成功**（第一轮任务单 `doubao-task-renderdock-cn-10-juejin-c-appeal.md`，豆包 18 分 47 秒，报告 `doubao-report-renderdock-cn-10-juejin-c-appeal.txt`）：站内无申诉入口（行内菜单仅编辑/删除、文章页无「申诉」字样）；沸点「反馈 & 建议」圈子（/topic/6824710202692993037，8.6k 掘友）发帖**静默失败**——申诉文案逐字一致（231 字）、圈子已选，POST api.juejin.cn/content_api/v1/short_msg/publish 返回 HTTP 200 但平台未生成沸点（沸点管理全 0 / 个人主页无 / 圈子流无、无任何报错；当时内置浏览器仅 711×643 窄屏、发帖 UI 被 display:none，靠强改样式填表单）；客服面板在该宽度下打不开；官方规则页确认申诉渠道即该沸点话题（承诺「排查后留言反馈」、无时限；圈子公告注明敏感账号问题可邮件 feedback@xitu.io）。第二轮（任务单 `doubao-task-renderdock-cn-10-followup.md`，最大化窗口 ≥1200 + F12 抓包 publish 接口）：豆包 5 分 52 秒结束但**无汇报落盘**，公网抓圈子页核对申诉帖未发布 → 仍未提交成功。第三轮收尾任务单 `doubao-task-renderdock-cn-10-final.md`（只点一次发布+抓包）已写好。**第三轮（用户放行，豆包 9 分 7 秒，报告 `doubao-report-renderdock-cn-10-final.txt`）**：发布按钮只点一次 → 控制台业务错误原文「抱歉，您的账户目前受到限制，暂时无法发布沸点。」+ 弹窗「温馨提示 当前操作失败，如有疑问，可点击申诉」；文案 231/231 逐字一致、无验证码、登录有效（user_id 2055406746610252）；三处复核均无帖（沸点管理全 0）。**根因查明：12-18 的账号级限制仍覆盖沸点发布（文章发布 12-21 已解限、沸点未解），沸点申诉渠道走不通**；圈子公告指引敏感账号问题走邮件 feedback@xitu.io。**12-22 11:38 申诉邮件已由 Outlook 发出**（feedback@xitu.io，主题「【申诉】文章改稿重提未重新审核 + 账号「发布沸点」受限」，正文两件事：①文章 C 改稿重提未重审请人工复核 ②沸点发布受限询问原因与解限时间；署名 Hudson；正文 593 字与存档 `marketing/juejin-appeal-email.md` 逐字一致、发送核对通过）→ 等掘金回复；备选：等限制自然解除（先例 2–4 周）/ 放弃掘金线。
