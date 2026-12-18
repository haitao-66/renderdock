# 豆包任务单：Google Search Console 添加 renderdock.dev 域名资源并取回 DNS TXT 验证值（先不点验证）

> 执行者：豆包（用内置浏览器操作 Google Search Console）
> 背景：RenderDock 网站 renderdock.dev 已上线（Cloudflare Pages），刚补了 robots.txt 和 sitemap.xml（https://renderdock.dev/sitemap.xml）。现在要在 Google Search Console 添加资源并拿到 DNS TXT 验证记录；DNS 记录由 Claude 侧添加，所以本次只建资源、把 TXT 值抄回来。
> 约束：只操作 Google Search Console；遇到登录页、验证码或两步验证，停下如实汇报，不要尝试登录或绕过；不编造；**不要点「验证」按钮**（DNS 记录还没加上）。

## 步骤

1. 用内置浏览器打开 https://search.google.com/search-console
2. 如果跳转到 Google 登录页（要输入邮箱/密码/验证码）：停下，汇报「卡在 Google 登录页」，把页面提示原文抄下来。
3. 如果已登录：
   - 先看资源列表里是否已经有 `renderdock.dev`：有的话把它的状态（已验证？/ 如何验证）抄下来汇报，不要重复添加。
   - 没有的话：点「添加资源 / Add property」→ 选择「域名 / Domain」→ 输入 `renderdock.dev`（不要带 https://）→ 点「继续 / Continue」。
4. 页面会显示一条用来验证域名所有权的 **DNS TXT 记录**，通常提示「复制以下内容并在你的域名 DNS 设置中创建 TXT 记录：google-site-verification=...」。
   - 把这条记录的值**一字不差**抄下来（包含 `google-site-verification=` 前缀，后面的字母数字一个都不能少）。
   - 只抄 TXT 的「记录值」；如果页面同时显示了「主机/名称」字段也一并抄（例如 @ 或 renderdock.dev）。
5. **不要点「验证 / Verify」按钮**（DNS 记录还没添加，现在点会失败）。停在这个验证页面即可。
6. 如果页面显示的不是 TXT 记录方式（比如显示 HTML 文件或 HTML 标记），把界面上的方式名称和内容如实抄下来汇报。

## 完成后汇报格式

- 是否卡在登录页：是 / 否（是的话把登录页提示原文抄下来）
- 是否已有 renderdock.dev 现有资源：有 / 无（有则抄状态原文）
- 是否已创建域名资源并进入验证页：是 / 否
- TXT 记录值（原文，一字不差）：<...>
- 主机/名称字段（如页面显示）：<...>
- 是否点了验证：否
- 备注（页面其他关键提示原文）：
