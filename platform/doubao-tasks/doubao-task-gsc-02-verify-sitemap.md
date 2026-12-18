# 豆包任务单：GSC 点击验证 renderdock.dev + 提交 sitemap；再试 Bing Webmaster Tools

> 执行者：豆包（用内置浏览器）
> 背景：renderdock.dev 的 Search Console「域名」资源已经建好（停在「透過 DNS 記錄驗證網域擁有權」页面，尚未验证）。DNS TXT 记录（`google-site-verification=XqNGer1fOvKuPkpGJ8XNzW5xNRsgfDn1molzS-utie8`）已由 Claude 侧添加到 Cloudflare，且已确认生效。现在回来点「驗證」并提交 sitemap；如果内置浏览器有登录的 Microsoft 账号，再做 Bing Webmaster Tools。
> 约束：只在 Google Search Console 和 Bing Webmaster Tools 操作；遇到登录页、验证码或两步验证，停下如实汇报，不要尝试登录或绕过；不编造；不要点删除/移除/修改任何其他设置。

## 任务 A：Google Search Console 验证 + 提交 sitemap

1. 用内置浏览器打开 https://search.google.com/search-console
2. 找到 `renderdock.dev` 的资源（可能显示「需要驗證」/ 未验证）。点进该资源（或点它旁边的「驗證」按钮）。
3. 如果出现「透過 DNS 記錄驗證網域擁有權」页面：直接点页面下方的「驗證 / Verify」按钮。等结果出来（可能几秒到几十秒）：
   - 成功：页面显示「已驗證擁有權」/ 资源可用 —— 记录下来；
   - 失败：把页面上的错误提示原文抄下来汇报（不要反复点）。
4. 验证成功后：进入 renderdock.dev 资源 → 左侧菜单「Sitemaps / 網站地圖」→ 在「新增網站地圖」输入 `https://renderdock.dev/sitemap.xml` 或 `sitemap.xml` → 点「提交 / Submit」→ 等页面显示状态，记录结果原文（成功 / 失败原因）。
5. 汇报任务 A。

## 任务 B：Bing Webmaster Tools（先看是否已登录）

6. 打开 https://www.bing.com/webmasters
7. 如果要求登录（Microsoft 账号 / Google 账号）：停下，汇报「卡在 Bing 登录页」，抄登录页提示原文；任务 A 的结果照常汇报。
8. 如果已登录：
   - 若站点列表已有 `renderdock.dev`：记录状态；到 Sitemaps 提交 `https://renderdock.dev/sitemap.xml`（若还没有），记录提示原文。
   - 若没有：点「添加站点 / Add site」→ 输入 `https://renderdock.dev/`。验证方式优先选「从 Google Search Console 导入」（Google 已登录）——如果它要求重新授权 Google 登录就停下汇报；否则如果提供 DNS 验证（TXT/CNAME 记录值）就把记录类型+主机+值抄下来汇报（先不要点验证），Claude 侧添加后再说；如果直接添加成功，进后台提交 sitemap。
9. 汇报任务 B。

## 完成后汇报格式

- 任务 A：GSC 验证结果（成功 / 失败+原文）；sitemap 提交结果（成功 / 待处理 / 失败+原文）
- 任务 B：是否卡在登录页（是+原文）/ 已登录；站点是否添加/验证成功；sitemap 提交结果原文；若需 DNS 验证则抄记录原文
- 备注/其他关键提示原文
