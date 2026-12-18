# 豆包任务单：确认 Bing Webmaster Tools 中 renderdock.dev 的验证状态（若仍未验证则再试一次 meta 验证）

> 执行者：豆包（用内置浏览器；Bing Webmaster Tools 已登录 haitao0209@outlook.com）
> 背景：上一轮用 HTML Meta Tag 点 Verify 时，第一次跳回后台首页、第二次报 `Error : Unexpected error occurred`；但随后豆包能进入 Sitemaps 页并提交了 sitemap。现在需要确认站点到底验证通过没有。
> 约束：只读确认优先；若确实仍未验证，才允许再点一次 Verify（同一方法只点一次）；遇到验证码/密码/两步验证停下汇报；不要删除或修改其他设置。

## 步骤

1. 用内置浏览器打开 https://www.bing.com/webmasters
2. 看站点列表里 `https://renderdock.dev/` 这一行的状态原文（Verified / Not verified / Verification pending 等），以及页面上是否出现「Verified」「已驗證」等字样。
3. 如果能进入该站点后台（例如首页显示站点数据、左侧菜单有 Sitemaps）：
   - 进入 Sitemaps 页面 → 记录 sitemap 列表的原文状态（Sitemap URL、Last submit、Status、URLs discovered、Known sitemaps 等）。
   - 汇报时说明「能进入站点后台」。
4. 如果站点列表仍显示未验证（Not verified / Verification pending / Verify now）：
   - 点「Verify now」→ 选「HTML Meta Tag」→ 点「Verify」**一次**，等几秒观察结果：
     - 成功（进入后台/显示 Verified）→ 到 Sitemaps 页记录状态；
     - 失败 → 把错误提示原文抄下来（不要再重试）。
5. 汇报。

## 完成后汇报格式

- 站点列表中 renderdock.dev 的状态原文：
- 是否能进入站点后台：是 / 否
- 本次是否点了 Verify：是 / 否
- 若点了 Verify：结果（成功 / 失败+错误原文）
- Sitemaps 列表状态原文（能进入时）：
- 备注（页面关键提示原文）
