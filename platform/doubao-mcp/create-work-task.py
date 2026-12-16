# -*- coding: utf-8 -*-
"""Create a work task (工作任务) in Doubao via CDP.
Flow: ensure task-creation view (trusted click on create_office_task_button if needed)
  -> focus composer -> insertText -> dispatch input -> Enter -> verify sidebar.
Run: venv\\Scripts\\python.exe create-work-task.py --task "任务内容"
"""
import json
import sys
import time

from doubao_client_mcp.cdp_client import DoubaoCDP, CDPError

def js_click_create():
    pos = db_ev("""
    (() => {
      const el = document.querySelector('[data-testid="create_office_task_button"]');
      if (!el) return JSON.stringify(null);
      const r = el.getBoundingClientRect();
      return JSON.stringify({x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2)});
    })()
    """)
    if pos is None:
        raise CDPError("create_office_task_button not found")
    p = json.loads(pos)
    db._call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": p["x"], "y": p["y"],
                                          "button": "left", "clickCount": 1})
    time.sleep(0.1)
    db._call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": p["x"], "y": p["y"],
                                          "button": "left", "clickCount": 1})
    time.sleep(2.0)

def db_ev(expr):
    return db.ev(expr)

def send_into_composer(task):
    ok = db_ev("""
    (() => {
      const el = document.querySelector('[contenteditable="true"]');
      if (!el) return 'no-el';
      el.focus(); el.click();
      return 'ok';
    })()
    """)
    if str(ok) != "ok":
        raise CDPError("composer not found: %s" % ok)
    time.sleep(0.6)
    db._call("Input.insertText", {"text": task})
    time.sleep(0.8)
    r = db_ev("""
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
        raise CDPError("input event dispatch failed: %s" % r)
    time.sleep(1.0)
    for t in ("keyDown", "char", "keyUp"):
        db._call("Input.dispatchKeyEvent", {
            "type": t, "windowsVirtualKeyCode": 13, "nativeVirtualKeyCode": 13,
            "key": "Enter", "code": "Enter", "text": "\r", "unmodifiedText": "\r"})
        time.sleep(0.12)

def dump_state():
    return json.loads(db_ev("""
    (() => {
      const out = {title: document.title, url: location.href};
      const items = [];
      for (const el of document.querySelectorAll('[data-testid="conversation-list-v2-item"]')) {
        const t = (el.innerText || '').trim();
        if (t) items.push(t.slice(0, 40));
        if (items.length >= 6) break;
      }
      out.sidebar_first = items;
      return JSON.stringify(out);
    })()
    """))

def main():
    global db
    args = [a for a in sys.argv[1:]]
    task = None
    if "--task" in args:
        task = args[args.index("--task") + 1]
    elif "--task-file" in args:
        with open(args[args.index("--task-file") + 1], "r", encoding="utf-8") as f:
            task = f.read().strip()
    if not task:
        print("need --task <text> or --task-file <path>")
        return 2
    db = DoubaoCDP()
    try:
        db.connect()
        # ensure we are on the bare task-creation view
        url = db_ev("location.href")
        if "/chat/" in str(url) and not str(url).endswith("/chat"):
            print("switching to task-creation view (trusted click)")
            js_click_create()
        url = db_ev("location.href")
        print("view url: %s" % url)
        send_into_composer(task)
        print("task text sent, waiting for task creation...")
        time.sleep(5.0)
        state = dump_state()
        print(json.dumps(state, ensure_ascii=False, indent=1))
    except CDPError as e:
        print("FAILED: %s" % e)
        return 1
    finally:
        db.close()
    return 0

if __name__ == "__main__":
    sys.exit(main())
