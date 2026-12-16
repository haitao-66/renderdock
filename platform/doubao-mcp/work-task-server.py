# -*- coding: utf-8 -*-
"""MCP server: create Doubao work tasks (工作任务) over CDP.
Companion to doubao-client-mcp (which only sends into the current chat session).
Exposes one tool: doubao_create_task(task) -> creates a work task in the
task-creation view (trusted click on create_office_task_button), sends the task
text into the composer, presses Enter, returns the new session URL + title.

Run: venv\\Scripts\\python.exe work-task-server.py            (stdio serve)
     venv\\Scripts\\python.exe work-task-server.py --call doubao_create_task --args '<json>'
"""
import json
import sys
import time

sys.path.insert(0, r"D:\Cloud code\renderdock\platform\doubao-mcp")
from doubao_client_mcp.cdp_client import DoubaoCDP, CDPError  # noqa: E402

for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

TOOLS = [
    {
        "name": "doubao_create_task",
        "description": (
            "在豆包桌面客户端创建一个「工作任务」（computer operator 任务），"
            "豆包会自己操作浏览器和本机软件执行。返回新任务的会话 URL 和标题。"
            "任务创建后豆包约 20 秒读完技能才真正开工；执行中的权限弹窗需用户确认。"
            "注意：工作任务消耗豆包每日任务额度。"
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "task": {
                    "type": "string",
                    "description": "任务描述，自包含：目标、步骤、约束（如'一字不改照发'、'遇到验证码停下来'）"
                }
            },
            "required": ["task"]
        }
    }
]

FIND_BUTTON_JS = """
(() => {
  const el = document.querySelector('[data-testid="create_office_task_button"]');
  if (!el) return JSON.stringify(null);
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2)});
})()
"""

def trusted_click(db, pos):
    db._call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": pos["x"], "y": pos["y"],
                                          "button": "left", "clickCount": 1})
    time.sleep(0.1)
    db._call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": pos["x"], "y": pos["y"],
                                          "button": "left", "clickCount": 1})
    time.sleep(2.0)

def create_task(task):
    with DoubaoCDP() as db:
        url = db.ev("location.href")
        # ensure the bare task-creation view (no conversation id in path)
        if "/chat/" in str(url) and not str(url).rstrip("/").endswith("/chat"):
            pos = json.loads(db.ev(FIND_BUTTON_JS))
            if not pos:
                raise CDPError("create_office_task_button 不在当前视图，先切到豆包主界面")
            trusted_click(db, pos)
        # focus composer
        ok = db.ev("""
        (() => {
          const el = document.querySelector('[contenteditable="true"]');
          if (!el) return 'no-el';
          el.focus(); el.click();
          return 'ok';
        })()
        """)
        if str(ok) != "ok":
            raise CDPError("找不到任务输入框: %s" % ok)
        time.sleep(0.6)
        db._call("Input.insertText", {"text": task})
        time.sleep(0.8)
        r = db.ev("""
        (() => {
          const el = document.querySelector('[contenteditable="true"]');
          if (!el) return 'no-el';
          const txt = el.innerText || el.textContent || '';
          el.dispatchEvent(new InputEvent('input', {bubbles: true, cancelable: true,
                                                    inputType: 'insertText', data: txt}));
          el.dispatchEvent(new Event('change', {bubbles: true}));
          return 'ok:' + txt.length;
        })()
        """)
        if not str(r).startswith("ok:"):
            raise CDPError("输入事件派发失败: %s" % r)
        time.sleep(1.0)
        for t in ("keyDown", "char", "keyUp"):
            db._call("Input.dispatchKeyEvent", {
                "type": t, "windowsVirtualKeyCode": 13, "nativeVirtualKeyCode": 13,
                "key": "Enter", "code": "Enter", "text": "\r", "unmodifiedText": "\r"})
            time.sleep(0.12)
        time.sleep(5.0)
        state = json.loads(db.ev("""
        (() => {
          const items = [];
          for (const el of document.querySelectorAll('[data-testid="conversation-list-v2-item"]')) {
            const t = (el.innerText || '').trim();
            if (t) items.push(t.slice(0, 40));
            if (items.length >= 3) break;
          }
          return JSON.stringify({title: document.title, url: location.href, sidebar_first: items});
        })()
        """))
        return {"ok": True, "url": state.get("url"),
                "title": state.get("title"),
                "sidebar_first": state.get("sidebar_first", [])}

def tool_doubao_create_task(args):
    task = args.get("task", "").strip()
    if not task:
        return {"ok": False, "error": "task 不能为空"}
    try:
        return create_task(task)
    except CDPError as e:
        return {"ok": False, "error": str(e)}
    except Exception as e:
        return {"ok": False, "error": "%s: %s" % (type(e).__name__, e)}

DISPATCH = {"doubao_create_task": tool_doubao_create_task}

def _send(obj):
    sys.stdout.write(json.dumps(obj, ensure_ascii=False) + "\n")
    sys.stdout.flush()

def _reply(mid, result=None, error=None):
    msg = {"jsonrpc": "2.0", "id": mid}
    if error is not None:
        msg["error"] = error
    else:
        msg["result"] = result
    _send(msg)

def serve():
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
        except ValueError:
            continue
        method = req.get("method")
        mid = req.get("id")
        params = req.get("params") or {}
        if mid is None:
            continue
        if method == "initialize":
            proto = (params.get("protocolVersion") or "").strip() or "2024-11-05"
            _reply(mid, {"protocolVersion": proto, "capabilities": {"tools": {}},
                         "serverInfo": {"name": "doubao-work", "version": "0.1.0"}})
        elif method == "tools/list":
            _reply(mid, {"tools": TOOLS})
        elif method == "tools/call":
            name = params.get("name")
            args = params.get("arguments") or {}
            fn = DISPATCH.get(name)
            if not fn:
                _reply(mid, {"content": [{"type": "text", "text": "未知工具: %s" % name}],
                             "isError": True})
                continue
            try:
                out = fn(args)
            except Exception as e:
                out = {"ok": False, "error": "%s: %s" % (type(e).__name__, e)}
            _reply(mid, {"content": [{"type": "text",
                                      "text": json.dumps(out, ensure_ascii=False, indent=1)}],
                         "isError": not out.get("ok", True)})
        elif method == "ping":
            _reply(mid, {})
        else:
            _reply(mid, error={"code": -32601, "message": "未知方法: %s" % method})

def cli():
    if "--list-tools" in sys.argv:
        print(json.dumps(TOOLS, ensure_ascii=False, indent=2))
        return
    if "--call" in sys.argv:
        i = sys.argv.index("--call")
        name = sys.argv[i + 1]
        args = {}
        if "--args" in sys.argv:
            args = json.loads(sys.argv[sys.argv.index("--args") + 1])
        fn = DISPATCH.get(name)
        if not fn:
            print("未知工具: %s" % name)
            sys.exit(1)
        print(json.dumps(fn(args), ensure_ascii=False, indent=1))
        return
    serve()

if __name__ == "__main__":
    cli()
