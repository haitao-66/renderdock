# 豆包任务单：Bing Webmaster Tools 添加 renderdock.dev 并提交 sitemap

> 执行者：豆包（用内置浏览器操作 Bing Webmaster Tools）
> 背景：RenderDock 网站 https://renderdock.dev/ 已上线，robots.txt、sitemap.xml（https://renderdock.dev/sitemap.xml）已就绪。需要把站点加到 Bing Webmaster Tools 并提交 sitemap。
> 约束：只操作 Bing Webmaster Tools；遇到登录页、验证码或两步验证，停下如实汇报，不要尝试登录或绕过；不编造；不要删除/修改任何已有配置，只做「添加站点」和「提交 sitemap」。

## 步骤

1. 用内置浏览器打开 https://www.bing.com/webmasters
2. 如果被要求登录（Microsoft 账号 / Google 账号 / 其他）：停下，汇报「卡在登录页」及登录方式原文，把页面提示抄下来。
3. 如果已登录：
   - 先看站点列表里是否已有 renderdock.dev：有则记录其状态。
   - 没有：点「添加站点 / Add site」→ 输入 `https://renderdock.dev/` → 按提示继续。
   - 如果要求验证所有权：优先看是否有「从 Google Search Console 导入 / Import from GSC」；若需要 Google 登录就不走这条，改用其他验证方式——如果出现 DNS 验证（TXT 或 CNAME 记录值），把记录类型、主机名、记录值**一字不差**抄下来汇报（DNS 记录由 Claude 侧添加，先不要点验证）；如果是 XML 文件或 meta 标签方式，也把要求抄下来汇报。
   - 如果站点已直接添加/已验证成功：在站点后台找「Sitemaps」→ 提交 `https://renderdock.dev/sitemap.xml`，记录提交后页面提示原文与状态（成功 / 待处理 / 报错）。
4. 完成后汇报。

## 完成后汇报格式

- 是否卡在登录页：是 / 否（是的话抄登录页原文与要求登录的账号类型）
- 是否已有 renderdock.dev 站点：有 / 无（有则抄状态原文）
- 是否添加成功/进入后台：是 / 否
- 验证方式（如需要）：<名称 + 记录类型/主机/值 或 文件要求，一字不差>
- sitemap 提交结果（如已到那一步）：<页面提示原文>
- 备注：
