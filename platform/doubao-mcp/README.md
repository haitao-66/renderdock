# doubao-client-mcp 桥（豆包 CDP 派单通道）

2026-12-16 搭建并实测通过。让 Claude Code 通过 MCP 工具直接驱动本机豆包桌面客户端。

## 组件

- `doubao-client-mcp` 1.0.1（PyPI，MIT，作者 wgs2779294031，非官方）装在 `venv\`
  - 只走客户端本地调试端口（CDP 9222），不构造 HTTP 请求、不碰账号体系
- `mcp-handshake-test.py`：stdio 握手自检（initialize / tools/list / ping）
- 本文件：使用说明

## 启动豆包（必须带调试端口）

```powershell
# 必须先完全退出已运行的豆包（Chromium 单实例限制）
Stop-Process -Name Doubao -Force
Start-Process "$env:LOCALAPPDATA\Doubao\Application\app\Doubao.exe" -ArgumentList '--remote-debugging-port=9222'
# 验证端口：Invoke-RestMethod http://127.0.0.1:9222/json/list
```

## 命令行直调（测试用）

```powershell
# 健康检查
& "D:\Cloud code\renderdock\platform\doubao-mcp\venv\Scripts\doubao-client-mcp.exe" --call doubao_status --args "{}"

# 提问（PS 5.1 下 JSON 引号必须 \" 转义 + --% 透传，否则 argv 会把引号吃掉）
& "D:\Cloud code\renderdock\platform\doubao-mcp\venv\Scripts\doubao-client-mcp.exe" --call doubao_ask --args --% {\"question\":\"你好\",\"timeout\":120}
```

## MCP 注册（已配好）

- `D:\Cloud code\.mcp.json`：mcpServers.doubao-client → venv 里的 exe
- 用户级 settings.json：`enabledMcpjsonServers: ["doubao-client"]`；env 放宽 `MCP_TIMEOUT=60000`、`MCP_TOOL_TIMEOUT=600000`（README 要求，豆包回复 10 秒到几分钟）
- **MCP 工具在新会话生效**，本会话内配置改动后需重启会话
- 工具名：`doubao_ask` / `doubao_ask_file` / `doubao_status` / `doubao_launch`

## 能力边界（v1.0.1 原文实测结论）

- ✅ 向**当前打开的会话**发一条纯文本消息并取回本轮回复正文；`doubao_ask_file` 让豆包自己读本地路径
- ❌ 不能建会话/切会话/列历史/传附件/流式/并发；**不能创建"工作任务"模式任务**（computer operator）
- ❌ 选择器基于豆包 2.37.18 中文界面，大改版可能失效
- 同步阻塞：调用期间服务器不处理其他请求

## 安全约定

- 调试端口只绑 127.0.0.1 但**无鉴权**：开着时本机任何进程都能读豆包会话。用完退出豆包即关端口，不常驻
- 不加 `--remote-allow-origins=*`（服务器连接时 suppress_origin=True，实测无需该参数）
- 豆包执行中的权限弹窗/验证码**继续由用户确认**，不自动化绕过

## 验证记录（2026-12-16）

- doubao_status 全绿（CDP 活、已登录、输入框就绪）
- doubao_ask 实测：发"你好，请只回复两个字：收到" → 返回"收到" ✅
- stdio 握手 OK（initialize / 4 个工具 / ping）✅
- 与 UIA 桥的关系：本通道适合聊天式派单/回读；"工作任务"模式继续走 `platform\doubao-tasks\feed-doubao-direct.ps1` 的 UIA 桥

## 工作任务模式扩展（doubao-work，自研）

doubao-client-mcp 只能发当前会话；工作任务（computer operator）创建由本目录自研脚本覆盖：

- `work-task-server.py`：MCP 服务器，工具 `doubao_create_task(task)`，已注册到 `.mcp.json` 的 `doubao-work`（新会话生效）
- `create-work-task.py --task <文本>` / `--task-file <文件>`：等价 CLI
- `read-current.py [--wait N]`：读当前视图的消息正文
- `probe-work-view.py` / `click-create-task2.py` / `dump-menu.py` / `shot.py`：DOM 探测工具（已用毕）

### 关键发现（DOM 结构，豆包 2.37.18）

| testid | 含义 |
|---|---|
| `create_office_task_button` | 侧栏「新工作任务」（Ctrl+N） |
| `create_conversation_button` | 侧栏「新对话」（Ctrl+Shift+K） |
| `sidebar_workbench_nav_button` | 「工作台」导航 |
| `cron-jobs-sidebar-entry` | 「定时任务」 |
| `conversation-list-v2-item` | 会话/任务列表项（侧栏首位=最新任务） |

- **el.click() 不生效，必须用 CDP `Input.dispatchMouseEvent`（可信事件）点击**按钮中心坐标
- 点击「新工作任务」后 URL 变为裸 `chrome://doubao-chat/chat`（任务创建视图），底部 composer（tiptap ProseMirror）输入任务文本回车即成
- 创建成功后 URL 变 `.../chat/<id>`、标题变「<豆包自动生成短名> - 豆包」、侧栏首位出现新任务
- 任务约 20 秒读完技能才开工；消耗每日任务额度

### 实测（2026-12-16）

创建测试任务「连通性测试」→ 豆包回复"成功" ✅；MCP 握手 OK ✅
