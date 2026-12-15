# RenderDock 中文平台发布任务单（2026-12-15，一次性任务）

## 背景（给执行者的说明，不发布）

RenderDock（renderdock.dev）是面向 AI Agent 与自动化的渲染 API：Markdown / HTML / URL / 模板 → 排版精美的 PDF / PNG。三种形态：REST API、MCP server（@renderdock/mcp）、n8n 社区节点（已通过 n8n 官方审核并上线 n8n Cloud）。免费档 200 渲染/月，无需信用卡，官网输入邮箱即可立刻拿到 API key（key 以 rd_ 开头）。

本任务单包含两篇技术教程，发布到 CSDN、掘金、知乎专栏三个平台。请按下方步骤逐篇逐平台执行。

## 平台总规则（务必遵守）

1. **掘金：全文不出现任何可点击链接**。正文里的域名一律写成纯文本（如 `renderdock.dev`、`tools.renderdock.dev`），命令与代码块照常。文末不放任何推广块。工具名 RenderDock 可以正常出现。
2. **CSDN：正文可以带官网链接**（renderdock.dev 开头的链接）。分类选「后端」或「开发工具」，转载类型选「原创」。
3. **知乎：发布为专栏文章**，正文可以带官网链接。
4. **CSDN 每天最多发 1 篇**，两篇请分两天发（或隔天发）。
5. **一字不改照发**：正文、代码块、标点全部原样粘贴，不要润色、扩写或删改。
6. **遇到验证码或任何异常验证：立即停下来，不要尝试绕过**，在报告里说明卡在哪一步。
7. 每发布一篇，把平台、文章链接、状态记入报告。

## 发布顺序

| 天数 | 平台 | 文章 | 版本 |
| --- | --- | --- | --- |
| 第 1 天 | CSDN | 文章 1（n8n 节点） | 带链接版 |
| 第 2 天 | 掘金 | 文章 1（n8n 节点） | 无链接版（按规则 1 处理） |
| 第 3 天 | CSDN | 文章 2（MCP） | 带链接版 |
| 第 4 天 | 掘金 | 文章 2（MCP） | 无链接版 |
| 任一天 | 知乎专栏 | 文章 1 或 2（任选其一发布，或两篇都发） | 带链接版 |

---

## 文章 1：n8n 自动化文档流水线

**CSDN 标题**：《n8n 自动化生成 PDF：用 RenderDock 节点搭一条文档流水线（附实战配置）》
**掘金标题**：《给 n8n 工作流接一台"打印机"：RenderDock 节点实战》
**知乎标题**：《如何用 n8n 自动把数据变成排版好的 PDF 文档？》
**标签**：n8n、自动化、PDF、AI 工作流、效率工具

### 正文（带链接版）

n8n 的画布上能查数、能发消息、能调 API，但把结果变成一份像样的 PDF 文档，往往还是要绕回手工排版。RenderDock 的社区节点就是为了补上这一步：画布上拖一个节点，输入 Markdown 或模板数据，输出就是排版好的 PDF 或 PNG。

这个节点已经通过 n8n 官方审核，并上线了 n8n Cloud——在画布节点面板里直接搜索 "RenderDock" 就能装上，不用任何 CLI。自托管版则执行：

```
npm install n8n-nodes-renderdock
```

**拿到 API key（免费）**：打开 renderdock.dev（https://renderdock.dev），输入邮箱，立刻拿到一个 rd_ 开头的 key。免费档每月 200 次渲染，不需要信用卡。把 key 填进 n8n 的 RenderDock 凭据里即可。

**实战：周报自动生成流水线**

场景：每周一早上，把某个数据源（表格、HTTP 接口、数据库）的最新数据整理成周报 PDF，存盘并邮件发出。

1. 拖入 Schedule Trigger，设置每周一触发
2. 拖入你的数据节点（如 Google Sheets / HTTP Request），拿到数据
3. 用 Code 节点把数据拼成 Markdown，例如：

```
# 每周运营周报

| 指标 | 上周 | 本周 |
| --- | --- | --- |
| 渲染量 | 4,210 | 6,870 |
| 失败数 | 12 | 3 |
```

4. 拖入 RenderDock 节点，输入选 Markdown，输出格式选 PDF
5. 接 Read/Write Files 存盘，或接 Email 节点把 PDF 作为附件发出

就这么简单。节点还支持 HTML、URL（网页直接转 PDF 或截图）和模板模式。

**模板模式：发票与证书**：RenderDock 内置了发票、证书、报告三套模板（https://renderdock.dev/templates/），模板数据只传 JSON：

```
{
  "template": "invoice",
  "data": {
    "invoice_number": "INV-2026-042",
    "company": "示例科技有限公司",
    "amount": "¥1,280.00"
  }
}
```

节点会返回排版好的 PDF 文件。想要先看看效果？工具页 tools.renderdock.dev（https://tools.renderdock.dev）上有四个免登录的在线生成器：Markdown 转 PDF、发票生成器、证书生成器、OG 分享图生成器，浏览器里直接玩。

免费档每月 200 次渲染，超出后付费档从 $19/月（5,000 次）起（https://renderdock.dev/pricing/）。文档在 https://renderdock.dev/docs/。

### 掘金变体（无链接版）说明

- 删除全部超链接，域名写成纯文本：renderdock.dev、tools.renderdock.dev
- 正文其余一字不改
- 文末不加任何推广块

---

## 文章 2：MCP 渲染服务

**CSDN 标题**：《让 AI Agent 直接产出排版 PDF：RenderDock MCP 服务实战》
**掘金标题**：《AI Agent 的输出终端：用 MCP 把 Markdown 渲染成 PDF》
**知乎标题**：《如何让 Claude 直接生成排版好的 PDF 文件？》
**标签**：MCP、AI Agent、Claude、PDF、效率工具

### 正文（带链接版）

AI Agent 最擅长产出 Markdown 和结构化数据，但把它们变成正式文档——排版、分页、字体、页眉页脚——一直是落地前的"最后一公里"。RenderDock 的 MCP server 把这最后一步做成了 Agent 原生能力：Agent 调用一个工具，拿回一个文件路径，不占任何上下文。

**安装**（以 Claude Code 为例，其他支持 MCP 的客户端同理）：

在 MCP 配置里加：

```
{
  "mcpServers": {
    "renderdock": {
      "command": "npx",
      "args": ["-y", "@renderdock/mcp"],
      "env": { "RENDERDOCK_API_KEY": "rd_你的key" }
    }
  }
}
```

key 在官网 renderdock.dev（https://renderdock.dev）输入邮箱即得，免费档 200 渲染/月。

**它会做什么**：装好后，Agent 拥有 render-markdown、render-url、render-template 等工具。你只需要说："把今天的会议纪要渲染成 PDF 放到桌面"，Agent 会自己调用工具，返回一个本地文件路径。文件以路径形式交付，不会把 PDF 内容灌回上下文。

**同样支持 REST API**：不用 MCP 也行，一个 curl 就是一份 PDF：

```
curl -X POST https://api.renderdock.dev/v1/render \
  -H "Authorization: Bearer rd_your_key" \
  -H "Content-Type: application/json" \
  -d '{"markdown": "# 周报\n\n本周完成 12 项任务。", "format": "pdf"}' \
  -o weekly-report.pdf
```

支持四种输入：Markdown、HTML、URL、Handlebars 模板（配 JSON 数据）；输出 PDF 或 PNG，PNG 支持自定义尺寸（比如 1200×630 的社交分享图）。内置发票、证书模板包（https://renderdock.dev/templates/），也有四个免登录在线工具（https://tools.renderdock.dev）。

对 Agent 场景特别实用的两点：渲染在沙箱 Chromium 里完成、内容瞬时不落盘；每个 key 有独立配额与限流，超限返回明确的 402。定价从免费档开始，付费档 $19/月起（https://renderdock.dev/pricing/），文档见 https://renderdock.dev/docs/。

### 掘金变体（无链接版）说明

- 删除全部超链接，域名写成纯文本：renderdock.dev、tools.renderdock.dev、api.renderdock.dev
- 正文其余一字不改
- 文末不加任何推广块

---

## 链接替换表

| 位置 | 带链接版（CSDN / 知乎） | 掘金版 |
| --- | --- | --- |
| 官网 | https://renderdock.dev | renderdock.dev（纯文本） |
| 在线工具 | https://tools.renderdock.dev | tools.renderdock.dev（纯文本） |
| 模板包 | https://renderdock.dev/templates/ | renderdock.dev/templates（纯文本） |
| 定价 | https://renderdock.dev/pricing/ | renderdock.dev/pricing（纯文本） |
| 文档 | https://renderdock.dev/docs/ | renderdock.dev/docs（纯文本） |
| API 域名 | https://api.renderdock.dev | api.renderdock.dev（纯文本） |

---

## 执行回报格式

每完成一步，按下面格式记录，全部完成后输出报告：

```
[日期] [平台] [文章标题]
状态：已发布 / 审核中 / 被拒（原因）/ 卡住（说明）
链接：（发布成功后填写）
备注：
```

报告文件保存为 `doubao-report-renderdock-cn-01.txt`，与任务单放在同一目录。
