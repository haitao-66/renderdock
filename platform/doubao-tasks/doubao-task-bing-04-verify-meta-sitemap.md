# 豆包任务单：Bing 用 HTML Meta Tag 完成验证 + 提交 sitemap

> 执行者：豆包（用内置浏览器；Bing Webmaster Tools 已登录 haitao0209@outlook.com）
> 背景：https://renderdock.dev/ 已在 Bing Webmaster Tools 添加，状态 Not verified / Verification pending。首页已加上 Bing 的验证 meta 标签（`<meta name="msvalidate.01" content="FCCBEF6C23D98680BD041CDA31989F63" />`，已上线）。现在用「HTML Meta Tag」方式点验证，通过后提交 sitemap。
> 约束：只操作 Bing Webmaster Tools；遇到验证码、密码、两步验证停下汇报；不编造；不要删除/修改其他设置；如果第一次点 Verify 提示找不到标签，等 15 秒再试一次，仍失败就如实汇报。

## 步骤

1. 用内置浏览器打开 https://www.bing.com/webmasters
2. 页面上找到 https://renderdock.dev/ 这一行（状态 Not verified / Verification pending），点「Verify now」或弹窗里的「Proceed to verification」。
3. 在验证方式面板里选择 **HTML Meta Tag**（Add a meta tag to your site's home page）。
   - 核对页面显示的 meta 标签内容是否为 `msvalidate.01` / `FCCBEF6C23D98680BD041CDA31989F63`（把看到的原文记下来）。
4. 点「Verify / 验证」按钮，等结果（可能需要几秒到几十秒）：
   - 成功：状态变为 Verified / 已验证 → 继续步骤 5。
   - 失败：把页面提示原文抄下来；等 15 秒后再点一次 Verify 重试一次；如果还失败就停止并汇报。
5. 验证成功后：进入 renderdock.dev 站点后台 → 左侧菜单找「Sitemaps」→ 在添加 sitemap 的输入框填 `https://renderdock.dev/sitemap.xml`（短路径被拒就用完整 URL）→ 提交 → 记录页面提示原文与状态（成功 / 待处理 / 失败原文）。
6. 汇报。

## 完成后汇报格式

- 是否看到 HTML Meta Tag 验证方式：是 / 否
- 页面显示的 meta 标签原文：
- 验证结果：成功 / 失败（失败抄原文；是否重试过）
- 站点当前状态原文（Verified / Not verified 等）
- sitemap 提交结果：页面提示原文 + 列表状态（成功 / 待处理 / 失败原文）
- 是否遇到需要人工的页面（验证码/密码/两步验证），有则抄原文
- 备注
