# RenderDock 中文平台发布任务单 03（2026-12-18，一次性任务）

## 背景（给执行者的说明，不发布）

RenderDock（renderdock.dev）是面向 AI Agent 与自动化的渲染 API：Markdown / HTML / URL / 模板 → 排版精美的 PDF / PNG。三种形态：REST API、MCP server（@renderdock/mcp）、n8n 社区节点（已通过 n8n 官方审核并上线 n8n Cloud）。免费档 200 渲染/月，无需信用卡，官网输入邮箱即可立刻拿到 API key（key 以 rd_ 开头）。

本任务单包含三篇技术文章：文章 A《发票/证书/报告模板包》、文章 B《网页截图 API》、文章 C《HTML 转 PDF 自建 vs 买 API》。今天发布 7 篇：知乎专栏 3 篇（带链接版）、掘金 3 篇（无链接版）、CSDN 1 篇（文章 A，无链接版）。请按下方「发布顺序」逐篇执行。

## 平台总规则（务必遵守）

1. **知乎**：发布为专栏文章，用「带链接版」正文（正文里的 URL 原样保留）。
2. **掘金**：全文不出现任何可点击链接。用「无链接版」：按每篇的转换表把带链接版的 URL 改成纯文本域名；代码块内容照常保留。文末不放任何推广块。标签只允许 1 个，用「工作流引擎」，分类「开发工具」。
3. **CSDN**：今天只发文章 A 一篇，用「无链接版」。文章类型选「原创」；标签用站内已有标签（自动化 / pdf）；分类专栏能选就选，不能选就跳过。**如果提示今日发文额度已用尽（每天最多 1 篇）或弹出验证码：停下并如实记录，不要绕过、不要存草稿。**
4. **文章 B、C 的 CSDN 版本本次不发、也不存草稿**（留给下一次任务单）。
5. **一字不改照发**：正文、代码块、标点全部原样粘贴，不要润色、扩写或删改。
6. **遇到验证码或任何异常验证：立即停下来，不要尝试绕过**，在报告里说明卡在哪一步。
7. 每发布一篇，把平台、文章标题、链接、状态记入报告。
8. 无链接版发布前核对：在编辑器内搜索 `http`——文章 A 应只在 curl 代码块里命中 1 处；文章 B 应只在 curl 代码块里命中（api.renderdock.dev 与 example.com）；文章 C 应为 0 处。

## 发布顺序（共 7 篇）

| 顺序 | 平台 | 文章 | 版本 |
| --- | --- | --- | --- |
| 1 | 知乎专栏 | 文章 A（发票/证书/报告模板） | 带链接版 |
| 2 | 知乎专栏 | 文章 B（网页截图 API） | 带链接版 |
| 3 | 知乎专栏 | 文章 C（HTML 转 PDF：自建 vs 买 API） | 带链接版 |
| 4 | 掘金 | 文章 A | 无链接版 |
| 5 | 掘金 | 文章 B | 无链接版 |
| 6 | 掘金 | 文章 C | 无链接版 |
| 7 | CSDN | 文章 A | 无链接版（今日仅此 1 篇） |

---

## 文章 A：发票、证书、报告模板包

**知乎标题**：《如何用 JSON 数据直接生成排版好的发票、证书 PDF？》
**掘金标题**：《JSON 填进模板，出来一张排版好的发票 PDF：RenderDock 模板包上手》
**CSDN 标题**：《用 Handlebars + JSON 生成发票、证书和报告 PDF：RenderDock 模板包实战》
**标签**：PDF、Handlebars、自动化、后端、模板

### 正文（知乎带链接版）

写发票、证书这类"一次性"文档时，很多人的第一反应是手写一段 HTML 再打印成 PDF。Demo 能跑，但一旦税率变了、表格跨页了、字段多了一列，页面就开始崩：表格断在奇怪的位置，合计和最后一行走散，第二页没有表头。最后往往又回到"有人把它粘进 Word 手动改"。

RenderDock 的模板包就是把这套细节一次做好的。目前有三套：发票（invoice）、证书（certificate）、报告（report）。每套是一个自包含的 Handlebars 模板（template.hbs）加一份示例数据（sample.json），在模板画廊（https://renderdock.dev/templates/）能看到用真实 API 渲染出来的预览图和 PDF 样例。

**为什么用模板而不是手写 HTML**

- 排版：衬线标题、细线表格边框、真正的页码，和 Markdown 主题共用同一套打印样式语言
- 页面几何：A4 加合理页边距，数字右对齐，合计不会和最后一行行项目分家
- 数据驱动：JSON 里少了哪个字段，对应区块自动消失，不用改模板；模板只用了内置的 #if 和 #each，任何能产出 JSON 的程序都能填

**怎么用**

最省事的是仓库里自带的 CLI（Node 20+）：

```
export RENDERDOCK_API_KEY=rd_your_api_key
node templates/render.mjs invoice --data my-data.json
# -> invoice.pdf
```

也可以直接调 API：把模板字符串和 JSON 数据发给 /v1/render（下面用 jq 拼接请求体）：

```
curl -X POST https://api.renderdock.dev/v1/render \
  -H "Authorization: Bearer rd_your_api_key" \
  -H "Content-Type: application/json" \
  -d "$(jq -n --rawfile t invoice/template.hbs '{template: $t, data: {}}' \
        | jq '.data = $data' --argfile data invoice/sample.json)" \
  -o invoice.pdf
```

底层是同一个接口：template 加 data 发到 /v1/render，所以同样的请求在 MCP server 和 n8n 节点里也能用。

**三套模板里有什么**

- 发票：卖方和买方信息、行项目明细、小计/税率/合计、备注和付款条款，正好一页
- 证书：带边框的 A4 证书，含签名线，适合课程结业、奖项、认证
- 报告：顶部 KPI 指标条、分节表格、页脚页码，多页输出也正常

**写自己的数据时注意两点**

- 模板只用内置 #if 和 #each，没有自定义 helper：金额、日期、合计这些格式化好的值要提前算好再放进 JSON
- 缺字段就跳过：JSON 里不写某一节，渲染时那一节就不出现

模板源码在公开仓库的 templates/ 目录下，模板画廊里有每一套的源码和样例数据。拿一套填上自己的数据，流程里"有人把它粘进 Word"这一步就可以删掉了。

免费 API key：打开 https://renderdock.dev/from/zhihu/ 输入邮箱即可拿到（每月 200 次渲染，无需信用卡），文档见 https://renderdock.dev/docs/。

### 文章 A 无链接版转换表（掘金 / CSDN 用）

| 带链接版（知乎） | 无链接版（掘金 / CSDN） |
| --- | --- |
| 模板画廊（https://renderdock.dev/templates/） | 模板画廊（renderdock.dev/templates） |
| 免费 API key：打开 https://renderdock.dev/from/zhihu/ 输入邮箱即可拿到 | 免费 API key：打开 renderdock.dev 输入邮箱即可拿到 |
| 文档见 https://renderdock.dev/docs/。 | 文档见 renderdock.dev/docs/。 |

（除这三处外一字不改；代码块里的 https://api.renderdock.dev/v1/render 保留。）

---

## 文章 B：网页截图 API

**知乎标题**：《如何用一个 API 给任意网页截整页图？》
**掘金标题**：《不自己跑 Chromium，一个请求给任意网页截整页图》
**CSDN 标题**：《网页截图 API 实战：不跑浏览器，一个请求截整页 PNG》
**标签**：截图、API、自动化、Python、前端

### 正文（知乎带链接版）

产品做到一定阶段，总会需要"一张网页的图"：用户贴链接时显示预览图、后台看板要页面缩略图、页面改版前留一份视觉记录、竞品的定价页截图贴进周报。

截图本身不难，headless 浏览器是免费的。难的是它周边的事：

- 整页 vs 视口：headless 默认只截顶部 1280×900，而你想要的通常是导航栏到页脚的整页图，这需要滚动拼接——正是你不想自己写的那部分代码
- 等页面渲染完：现代网页常常渲染两遍——先出骨架屏，等脚本和异步请求结束才出真正的内容。截早了就是一张半空的图
- 真浏览器保真度：渲染引擎必须是真浏览器，而不是解析器假装。字体、布局、CSS 的各种小怪癖会在截图里原形毕露

**PNG 还是 PDF**

PNG 给屏幕和嵌入用：缩略图、预览、App 界面，凡是显示为主而不是打印为主的场景。PDF 给文档用：A4 分页、页码、打印和归档。同一个 URL 输入两种都支持，format 只是个参数。

```
curl -X POST https://api.renderdock.dev/v1/render \
  -H "Authorization: Bearer rd_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com", "format": "png", "width": 1200}' \
  -o page.png
```

width 设置视口宽度（桌面、平板或任意自定义尺寸），截图会按整页高度输出。

**适合用在哪些地方**

- 链接预览：URL 一进入系统就生成缩略图并缓存
- 变更监控：每天给页面截一张图，就是低成本的视觉 diff 工具
- 报告和看板：一张图胜过一段话

**安全细节**

URL 渲染自带该有的安全处理：拒绝内网和回环地址、检查 DNS rebinding、拒绝 URL 里带凭据的请求——渲染用户提供的 URL 时不用自己成为 SSRF 专家。

RenderDock 免费档每月 200 次渲染，API key 在 https://renderdock.dev/from/zhihu/ 输入邮箱即得；文档见 https://renderdock.dev/docs/。

### 文章 B 无链接版转换表（掘金用）

| 带链接版（知乎） | 无链接版（掘金） |
| --- | --- |
| API key 在 https://renderdock.dev/from/zhihu/ 输入邮箱即得；文档见 https://renderdock.dev/docs/。 | API key 在 renderdock.dev 输入邮箱即得；文档见 renderdock.dev/docs/。 |

（除这一处外一字不改；curl 代码块里的 https://api.renderdock.dev 与 https://example.com 保留。）

---

## 文章 C：HTML 转 PDF 自建 vs 买 API

**知乎标题**：《HTML 转 PDF API：自己搭 Puppeteer 还是付费买渲染服务？》
**掘金标题**：《自己用 Puppeteer 转 PDF 真的免费吗？算一笔自建 vs 托管的账》
**CSDN 标题**：《HTML 转 PDF：自己搭 Puppeteer 还是买 API？算一笔真实成本账》
**标签**：PDF、Puppeteer、后端、架构、成本

### 正文（知乎带链接版）

每个需要生成 PDF 的团队，迟早都会算同一笔账：Puppeteer 是免费开源的，所以自建应该更便宜——对吧？

诚实的答案是：取决于你的时间值多少钱，以及你有多享受凌晨三点给自己打电话。

**自建看得见的成本**

一台能舒服地跑 headless Chromium 的 VPS，每个月几美元。这就是第一天的全部账单：写一个小服务，让 Puppeteer 指向它，能跑——第一周没问题。

然后真正的成本陆续到场：

- 并发：Chromium 非常吃内存。小机器上同时跑十个渲染，内核就开始杀进程。于是你得自己处理队列、进程池、重试策略
- 安全：只要渲染用户提供的 URL，你的服务器就相当于对外托管了一个 SSRF 工具。会有人尝试用它访问你的内网。你需要 DNS 检查、内网 IP 过滤、沙箱，并且要一直维护它们
- 排版：Chromium 默认的打印效果很难看——表格没有边框、标题和分页撞车、没有页码。在第一个客户说出"看起来还行"之前，你得先花几天写 print stylesheet
- 维护：Chromium 升级、Node 升级、字体、内存泄漏，还有那个文档有 400 页、把整个队列堵死的客户。每一件都不难，但每一件都永远是你的问题

**托管方案的成本**

渲染 API 按次计费——通常每月几美元覆盖几千份文档，还有能撑住原型阶段的免费档。你用一张会波动的账单，换掉上面整张清单。自建的固定成本一眼可见，持续成本却很容易被低估。

**什么时候适合自建**

- 渲染量特别大，算下来明显是专用服务器更划算
- 输入完全可信且静态——没有用户提供的 URL，没有外部资源
- 你享受基础设施工作，想要这段学习经历

**什么时候适合买**

- 渲染只是你产品的一个功能，而不是产品本身
- 每月量级在几百到几万之间
- 你在渲染用户提供的内容，又不想变成 SSRF 专家
- 你希望输出有设计感——页码、细线表格、像样的字体排印——但不想自己维护一份打印样式表

RenderDock 目前处于 beta，免费档每月 200 次渲染，足够替代一个自建原型，看看这笔账在你这里算不算得过来。API key 在 https://renderdock.dev/from/zhihu/ 输入邮箱即得，文档见 https://renderdock.dev/docs/。

### 文章 C 无链接版转换表（掘金用）

| 带链接版（知乎） | 无链接版（掘金） |
| --- | --- |
| API key 在 https://renderdock.dev/from/zhihu/ 输入邮箱即得，文档见 https://renderdock.dev/docs/。 | API key 在 renderdock.dev 输入邮箱即得，文档见 renderdock.dev/docs/。 |

（除这一处外一字不改；本文没有代码块，无链接版全文 `http` 应为 0 处。）

---

## 执行回报格式

每完成一步，按下面格式记录，全部完成后输出报告：

```
[日期] [平台] [文章标题]
状态：已发布 / 审核中 / 被拒（原因）/ 卡住（说明）
链接：（发布成功后填写）
备注：
```

报告里请另附：每篇发布前的 `http` 搜索核对结果（命中几处、位置）；是否遇到额度/验证码/登录失效等卡点。报告文件保存为 `doubao-report-renderdock-cn-03.txt`，与任务单放在同一目录。
