# RenderDock 项目交接笔记（HANDOFF）

> 用途：换新会话时用 `@docs/HANDOFF.md` 引入，让新会话快速接上下文。
> 最后更新：2026-12-18

## 项目是什么

RenderDock：面向 AI Agent 的渲染 API（Markdown/HTML/URL/模板 → 精美 PDF/PNG），
三形态交付：REST API + MCP server + n8n 社区节点。站点 renderdock.dev，API api.renderdock.dev。
Beta 已开放（免费档 200 渲染/月）。

## 代码与仓库

- 主仓库（monorepo）：`D:\Cloud code\renderdock` → github.com/haitao-66/renderdock（本地积压若干提交，待推）
  - `api/`：Fastify + Playwright 渲染 API（SQLite 密钥/计量、SSRF 防护）
  - `mcp/`：MCP server（@renderdock/mcp，npm 已发布 0.1.1）
  - `landing/`：静态站（Cloudflare Pages），含 pricing/terms/privacy/refund/docs/blog + `tools/markdown/` 免费转换工具（2026-12-07 上线）+ templates 画廊
  - `docs/`：architecture.md、deploy.md、accounts.md、本文件
  - `marketing/`：beta-launch-drafts.md、beta-invite-email.md、n8n-demo-script.md、directory-submissions.md
  - `templates/`：发票/证书/报告模板包（Handlebars + 示例数据 + build.mjs/render.mjs）；画廊页与预览产物在 `landing/templates/`
  - `.secrets/`：全部密钥（git 已忽略）：cloudflare-token、github-token、npm-token+npmrc、production-key、openrouter-key、server-credentials（root 密码见该文件）、n8n-demo-credentials
- 独立仓库：`D:\Cloud code\n8n-nodes-renderdock` → github.com/haitao-66/n8n-nodes-renderdock（n8n 包，根目录布局，npm 0.1.5）

## 生产环境

- 服务器：**雨云（香港五区）64.90.0.92**（2026-12-13 从阿里云迁入，2C2G 流量型 500M/1TB，root 密码见 .secrets/server-credentials.txt，SSH 密钥已配 ~/.ssh/id_ed25519）；旧阿里云 47.236.31.106 已于 2026-12-18 退订释放（观察期收尾完成：迁移密钥已清）
- API：Docker Compose（api/ 目录），宿主 80→容器 8787；Cloudflare 代理 api.renderdock.dev（SSL 模式 Flexible）
- 网站：Cloudflare Pages（wrangler 部署，token 在 .secrets）
- 本地 Node 工具链：`renderdock\tools\node\`（24.22.3 + npm/pnpm/npx），系统 node 是 Unity 的不可用

## 各战线状态

| 战线 | 状态 |
| --- | --- |
| Paddle 收款 | ✅ 激活 + 提现配置完成（2026-11-20）——资金链闭合 |
| n8n 验证 | ✅ 官方审核通过（12-02）并**已上线 n8n Cloud（12-08）**——画布直接搜索拖入即用；此后 npm 新版本自动同步（自动复审） |
| npm | ✅ @renderdock/mcp@0.1.1、n8n-nodes-renderdock@0.1.5（provenance） |
| 目录 | ✅ 官方 MCP Registry（io.github.haitao-66/renderdock）、Glama、mcprush 自动上架；PulseMCP 暂停收件 |
| 邮箱 | hello@renderdock.dev → 用户 Outlook（Cloudflare Email Routing） |

## 待办清单

1. 发 Beta 招募帖（marketing/beta-launch-drafts.md）——X 已发 ✅（2026-11-21 线程 + 每日博客推广队列 `D:\Cloud code\x-post-list.mjs`）；**HN Show HN 已发 ✅（2026-12-08，第三次尝试成功）**：https://news.ycombinator.com/item?id=50809912（账号 Hudson0209，评论区需盯）；Reddit 账号 @Mediocre-Art-5805 于 12-10 被确认全站 shadowban（r/ShadowBan 测试），申诉中（reddit.com/appeal，文案 marketing/reddit-appeal.md），解封前暂停 Reddit 活动；V2EX 需邀请码；Indie Hackers 出口 403
2. 推送积压提交（本地 git push，或从服务器推）
3. ~~发票/证书模板包（方向 B 弹药）~~ ✅ 已建（2026-11-21）：templates/ 三件套 + /templates/ 画廊页，待推送上线
4. SEO 文章（已 7 篇，选题可继续：n8n verified 官宣文、证书生成）
5. n8n verified 落地官宣（预计 12 月中旬）→ r/n8n 发帖（稿已备，加 verified 标签）+ 博客官宣文
6. 等 Paddle 结算流程实际跑通（第一个付费客户后验证）

## 运维速查（踩过的坑都在这）

- **PowerShell 空格路径**：所有带空格的路径用引号 + `&` 调用符
- **UTF-8 BOM**：写 config/json 用 `[IO.File]::WriteAllText + UTF8Encoding($false)`，别用 `Set-Content -Encoding utf8`（坑过 ssh config 和 package.json）
- **GitHub 推送**：HTTPS 从代理出口被 403（换节点/格式/GCM 全无效）→ 用 SSH over 443（~/.ssh/config：Host github.com → HostName ssh.github.com, Port 443）+ 密钥认证；仓库不配 http.proxy（走 TUN）
- **gh CLI（2026-12-13 装）**：`D:\VPN\gh\bin\gh.exe`（已加入用户 PATH），登录账号 haitao-66。GitHub API 操作（主题标签等）可用 gh 代劳；本机直连 GitHub 不稳时用 SSH SOCKS 隧道：`ssh -f -N -D 127.0.0.1:1080 root@64.90.0.92` + `HTTPS_PROXY=socks5://127.0.0.1:1080`；.secrets/github-token 权限有限（无 topics），gh 的 token 含 repo 全权限
- **npm 发布**：走代理 env（HTTPS_PROXY=127.0.0.1:7897 + NPM_CONFIG_USERCONFIG=.secrets/npmrc）；新包先 `npm stage publish` 再网站 Approve（CLI approve 有 bug）
- **pnpm 12**：构建白名单在 pnpm-workspace.yaml；CI 用 `--ignore-scripts` 安装
- **模板重建**：改 templates/ 后运行 `& "D:\Cloud code\renderdock\tools\node\node.exe" templates\build.mjs` 重新生成预览（PNG/PDF + 画廊页）
- **Pages Direct Upload 坑（2026-12-07）**：Direct Upload 模式**不支持 Pages Functions**（wrangler 上传不含 functions/ 目录，POST 到该路径返回 405）。后端逻辑一律放自己 API + CORS。waitlist 已改：前端直连 `https://api.renderdock.dev/v1/waitlist`（存 VPS SQLite，带 CORS 和 IP 限流），mailto 兜底保留。查看报名数：`POST /v1/waitlist` 返回 waitlist 计数
- **免费工具架构**：`tools.renderdock.dev`（子域名用 Pages API 挂：`POST /accounts/{acct}/pages/projects/renderdock/domains`；**注意：DNS 记录不会自动创建**，需再手动 `POST /zones/{zone}/dns_records` 建 CNAME → renderdock.pages.dev（proxied），zone id 见 `832ac6780ea438f95e06748c1b332730`，随后域名状态 pending→active 需几分钟）。工具页直连免密钥端点：`POST /v1/tool-render`（markdown）、`POST /v1/tool-invoice`、`POST /v1/tool-certificate`、`POST /v1/tool-og`（1200×630 PNG，light/dark 两风格；发票/证书/OG 模板服务端持有，客户端只传数据；**Docker 构建上下文已改为仓库根目录**以打包 templates/，本地与容器路径双候选查找）。限流共用：每 IP 3 次/分钟、全局 1000 次/天、CORS 白名单。示例预览图用 `tools/render-*-preview.mjs` 系列重新生成
- **公开仓库密钥（2026-11-21 踩坑）**：GitHub push protection 会拦截历史提交里的密钥（codex-handoff.md 曾含 OpenRouter key）。修复流程 = 当前文件脱敏指向 `.secrets/` → `git filter-branch --tree-filter` 重写全部未推送提交 → `git push --force-with-lease`；tree-filter 脚本路径**不能含空格**（"Cloud code" 会被拆，复制到无空格路径如 `D:\scrub-secrets.sh` 再跑）。密钥一律只放 `.secrets/`
- **n8n 节点发布**：独立仓库推 tag（如 0.1.6）触发 Publish 工作流（provenance）；npm OIDC 信任发布者已指向 n8n-nodes-renderdock 仓库
- **n8n（服务器版，2026-12-07 上线）**：VPS 上 `infra/n8n/docker-compose.yml`，只绑 127.0.0.1:5678，**访问方式：本地 `ssh -L 5678:127.0.0.1:5678 root@64.90.0.92` 后开 http://localhost:5678**（加密密钥在服务器 `/opt/renderdock/infra/n8n/.env`，未入库）。社区节点已启用，首次使用需在 UI 建 owner 账号再装 `n8n-nodes-renderdock`。本地 n8n（tools/node 里的）已停用可留作备用
- **中文字体（2026-12-07 修复）**：API 容器已装 `fonts-noto-cjk`，全部模板字体栈加了 "Noto Serif/Sans CJK SC"——中文渲染不再缺字。新字体改动需重建容器才生效
- **网站评价结论（豆包评测 2026-12-07）**：定位/文案/MCP+n8n 集成获好评；已采纳：首页透出 4 个免费工具、hero 场景条、"Try the free tools" 入口、可靠性区块（真实基准 251ms/0.8s）、中文字体。未采纳（暂缓）：微信 OG 缓存优化、SLA 承诺、用户证言（需要真实用户后再说）；注意其部分批评与事实不符（templates 页有预览图）
- **Reddit 公开性验证（2026-12-10）**：Reddit API 对数据中心 IP 返回 403（本机代理出口被拦）。验证帖子/评论是否公开，用归档服务 arctic-shift.photon-reddit.com（`/api/posts/ids?ids=`、`/api/comments/ids?ids=`、`/api/comments/search?link_id=`、`/api/comments/search?author=`）——归档只收录公开内容；被过滤器移除的帖子若曾被短暂公开，归档里仍有快照。另：Reddit 对匿名访问已全面登录墙（reason=lor2，主页和帖子页未登录均无内容），"无痕窗口验证"路线已失效，只能靠归档 + 登录态自检（old.reddit 登录后看自己主页，被过滤条目有粉红高亮）
- **服务器部署**：scp 文件到 /opt/renderdock 或让用户 git push 后服务器 pull；docker compose up -d --build
- **权限边界（重要）**：对外发布类动作（git push、npm publish、目录提交）由**用户点击运行**；代理/隧道搭建不参与（日常代理走树洞：客户端 GW 已停用，改 FLClash；自建节点在新机 64.90.0.92，大陆直连被 TLS 干扰不可用、出国/服务器间可用，详情见 docs/server-migration.md「代理线路结论」）
- **用户偏好**：几乎不亲自操作，能代劳的代劳；发布类给 Run 按钮命令；截图用 OCR 读（Windows 自带 OCR，PowerShell WinRT 脚本）

## 新会话开场建议

"读 D:\Cloud code\renderdock\docs\HANDOFF.md，继续推进待办清单第 N 项"
