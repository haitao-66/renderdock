# 豆包任务单：CSDN 文章 2 重提无链接版（RenderDock MCP 篇，2026-12-18 执行）

> 执行者：豆包（用本机已登录的 CSDN 账号操作）
> 背景：CSDN 文章 2《让 AI Agent 直接产出排版 PDF：RenderDock MCP 服务实战》（articleId=172505346）2026-12-17 发布后审核未通过，拒绝原因原文「广告 - 营销推广」（用户已决定：不申诉，改为无链接版，在原文章上编辑后重新提交）。
> 约束：只在原文章上编辑（保持原 ID 172505346，不新建文章）；只做任务的修改，标题、文章类型（原创）、标签、分类及其他设置一律不动；正文技术内容除去链接外一字不改（代码块、标点原样）；不编造数据；遇到验证码、登录态过期或今日发文额度限制，停下如实汇报，不要绕过。

## 任务：原 ID 编辑为无链接版并重新提交

1. 打开 CSDN 创作者中心「内容管理 / 文章管理」，切到「审核中 / 未通过 (1)」筛选，找到文章 2：URL 含 `172505346`、标题《让 AI Agent 直接产出排版 PDF：RenderDock MCP 服务实战》、状态「审核未通过」。
2. 点该文章的「编辑」进入编辑页（Markdown 编辑器）。
3. **只改正文**：把编辑器里的正文全部替换为下面「无链接版正文」整段（从第一行到最后一行，一字不差，包含 3 个代码块、空行和标点）。
   - 标题保持《让 AI Agent 直接产出排版 PDF：RenderDock MCP 服务实战》不动。
   - 文章类型保持「原创」、标签保持原样（如 `pdf` 等）、分类专栏与其他设置一律不动。
4. 提交前核对（在编辑器内用搜索确认）：
   - 搜索 `http`：全文应只命中 **1 处**，即在 `curl -X POST https://api.renderdock.dev/v1/render \` 这个代码块里；
   - 正文里不再有 `https://renderdock.dev`、`https://tools.renderdock.dev`、`https://renderdock.dev/templates/`、`https://renderdock.dev/pricing/`、`https://renderdock.dev/docs/` 这类带链接的写法；
   - 3 个代码块（MCP JSON 配置、curl 示例）均在。
5. 点「发布文章」提交审核，记录提交后的页面提示原文。
6. 回到「文章管理」列表，记录：文章状态（审核中 / 已发布 / 审核未通过）、列表计数（全部 / 已发布 / 审核中未通过 / 回收站 / 草稿箱）、文章链接（应仍为 https://blog.csdn.net/weixin_52811155/article/details/172505346 ）。
7. 若提示今日发文额度已用尽、或弹出验证码：停下，如实汇报卡在哪一步，不要绕过。

## 无链接版正文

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

key 在官网 renderdock.dev 输入邮箱即得，免费档 200 渲染/月。

**它会做什么**：装好后，Agent 拥有 render-markdown、render-url、render-template 等工具。你只需要说："把今天的会议纪要渲染成 PDF 放到桌面"，Agent 会自己调用工具，返回一个本地文件路径。文件以路径形式交付，不会把 PDF 内容灌回上下文。

**同样支持 REST API**：不用 MCP 也行，一个 curl 就是一份 PDF：

```
curl -X POST https://api.renderdock.dev/v1/render \
  -H "Authorization: Bearer rd_your_key" \
  -H "Content-Type: application/json" \
  -d '{"markdown": "# 周报\n\n本周完成 12 项任务。", "format": "pdf"}' \
  -o weekly-report.pdf
```

支持四种输入：Markdown、HTML、URL、Handlebars 模板（配 JSON 数据）；输出 PDF 或 PNG，PNG 支持自定义尺寸（比如 1200×630 的社交分享图）。内置发票、证书模板包（renderdock.dev/templates），也有四个免登录在线工具（tools.renderdock.dev）。

对 Agent 场景特别实用的两点：渲染在沙箱 Chromium 里完成、内容瞬时不落盘；每个 key 有独立配额与限流，超限返回明确的 402。定价从免费档开始，付费档 $19/月起（renderdock.dev/pricing），文档见 renderdock.dev/docs/。

## 完成后汇报格式

- 是否已在原 ID 172505346 上编辑并重新提交：是 / 否
- 提交后页面提示原文：
- 后台列表状态与列表计数：
- 文章链接：
- 提交前全文 `http` 搜索：命中 N 处（位置：…）
- 标题 / 类型 / 标签核对：通过 / 不通过（说明）
- 是否遇到卡点（验证码、额度、登录失效等）：
