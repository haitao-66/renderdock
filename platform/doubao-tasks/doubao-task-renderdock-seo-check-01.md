# 豆包任务单：RenderDock SEO 收录数据只读核查（2026-12-19）

> 执行者：豆包（用内置浏览器的已登录账号只读查看）
> 背景：2026-12-18 已完成 Google Search Console 域名资源验证与 sitemap 提交（当时：状态成功、探索到 22 页）；Bing Webmaster Tools 站点验证成功并提交 sitemap（当时：Submitted / Processing、URLs discovered 待处理）。今天（提交约 1 天后）只读复查两家收录进展。
> 约束：**全程只读，不要点击任何提交 / 验证 / 删除 / 设置类按钮，不要修改任何配置**。遇到登录失效（被跳到登录页）、验证码或任何验证：停下并如实汇报，不要尝试登录或绕过。

## 任务 A：Bing Webmaster Tools（https://www.bing.com/webmasters，账号 haitao0209@outlook.com）

1. 打开 https://www.bing.com/webmasters，进入站点 `https://renderdock.dev/` 的后台。
2. 进入左侧「Sitemaps」页，抄录表格每列原文：Sitemap URL、Last submit、Last crawl、Status（Submitted / Processing / Success 等）、URLs discovered（数字），以及页面上的 Known sitemaps / Sitemaps with errors 等计数。如果仍显示 Processing 或数字为空，如实记录，可等 30 秒刷新再看一次。
3. 如果仪表盘首页能看到收录数据（Crawled URLs / Indexed URLs / Impressions 等），也抄录原文数字；看不到就写「未显示」。
4. 不要点 Submit sitemap、不要改任何设置。

## 任务 B：Google Search Console（https://search.google.com/search-console，账号 juhaitao36@gmail.com）

1. 打开 https://search.google.com/search-console ，进入资源 `renderdock.dev`（网域资源）。
2. 左侧「Sitemaps」：抄录 sitemap 行原文：Sitemap 地址、已送出日期、上次读取时间、状态、探索到网页数。
3. 左侧「索引 → 网页 / 页面」（索引涵盖范围）：抄录汇总数字与主要状态（例如：已建立索引 X 页；未建立索引 Y 页及主要原因原文）。
4. 如页面显示「效果」（Performance）：抄录过去 7 天（或默认区间）的点击次数、曝光次数原文数字；若提示数据不足（如「正在收集数据」/ 无数据）如实记录。
5. 只读，不要点任何「请求索引」「提交」「验证」等按钮。

## 完成后汇报格式

- 日期时间：
- Bing 站点后台是否可达：是 / 否（否→说明卡在哪）
- Bing Sitemaps 表格原文（URL / Last submit / Last crawl / Status / URLs discovered）：
- Bing 其他可见收录数字（如有）：
- GSC 资源是否可达：是 / 否
- GSC Sitemaps 行原文：
- GSC 索引（网页）汇总原文：
- GSC 效果数据原文（如可见）：
- 是否遇到登录失效 / 验证码 / 异常：
