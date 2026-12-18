# 豆包任务单：Bing Webmaster Tools 添加 renderdock.dev + 提交 sitemap（已登录）

> 执行者：豆包（用内置浏览器；Bing Webmaster Tools 现已登录 Microsoft 账号 haitao0209@outlook.com）
> 约束：只操作 Bing Webmaster Tools；遇到验证码、需要输入密码/两步验证、或无法继续的页面，停下如实汇报并抄页面提示原文，不要尝试绕过；不编造；不要删除/修改其他设置。

## 步骤

1. 用内置浏览器打开 https://www.bing.com/webmasters
2. 看是否已进入后台（能看到站点列表/添加站点入口）：
   - 如果要求重新登录：停下汇报页面原文。
   - 如果站点列表里已有 `renderdock.dev`：记录状态原文，跳到步骤 5。
3. 没有的话：点「添加站点 / Add site」→ 输入 `https://renderdock.dev/` → 按提示继续。
4. 如果要求验证所有权：
   - 优先选「从 Google Search Console 导入 / Import from Google Search Console」：如果弹出 Google 授权页面（选择账号 juhaitao36@gmail.com → 同意/允許 Bing 访问 Search Console），照常完成授权。若要求重新输入 Google 密码、验证码或两步验证：停下汇报，不要继续。
   - 如果选择的是其他方式且页面给出 DNS 验证记录（CNAME 或 TXT 的主机+值）：把记录类型、主机名、记录值一字不差抄下来汇报，**先不要点验证**（DNS 记录由 Claude 侧添加）。
   - 如果已自动验证/无需验证：继续。
   - 如果给出的是 XML 文件或 meta 标签要求：把要求原文抄下来汇报。
5. 进入 renderdock.dev 的站点后台 → 左侧/菜单找「Sitemaps」→ 添加 `https://renderdock.dev/sitemap.xml` → 提交 → 等页面给结果，记录页面提示与状态原文（成功 / 待处理 / 失败原文）。
6. 汇报。

## 完成后汇报格式

- 是否已进入 Bing 后台：是 / 否（否：页面原文）
- 站点是否已添加且验证成功：是 / 否（说明验证方式与结果原文）
- 如需要 DNS 验证记录：类型 / 主机 / 值（一字不差）
- sitemap 提交结果（页面提示原文 + 列表状态）
- 是否遇到需要人工的页面（验证码/密码/两步验证/授权页），有则抄原文
- 备注
