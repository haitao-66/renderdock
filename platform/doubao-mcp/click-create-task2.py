# -*- coding: utf-8 -*-
"""Click create_office_task_button with trusted CDP mouse events, then dump state.
Run: venv\\Scripts\\python.exe click-create-task2.py
"""
import json
import sys
import time

from doubao_client_mcp.cdp_client import DoubaoCDP, CDPError

FIND_JS = """
(() => {
  const el = document.querySelector('[data-testid="create_office_task_button"]');
  if (!el) return JSON.stringify(null);
  const r = el.getBoundingClientRect();
  return JSON.stringify({x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2)});
})()
"""

DUMP_JS = """
(() => {
  const out = {title: document.title, url: location.href};
  out.editors = Array.from(document.querySelectorAll('[contenteditable="true"]')).map(e => {
    const r = e.getBoundingClientRect();
    return {ph: (e.getAttribute('placeholder') || e.getAttribute('data-placeholder') || '').slice(0, 80),
            rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]};
  });
  // sidebar top: testids
  out.testids = [];
  for (const el of document.querySelectorAll('[data-testid]')) {
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3 || r.x > 320) continue;
    const t = (el.innerText || '').trim();
    if (t.length > 30) continue;
    out.testids.push({tid: el.getAttribute('data-testid'), text: t.slice(0, 20),
                      rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]});
  }
  return JSON.stringify(out);
})()
"""

def main():
    db = DoubaoCDP()
    try:
        db.connect()
    except CDPError as e:
        print("CONNECT_FAILED: %s" % e)
        return 1
    try:
        pos = json.loads(db.ev(FIND_JS))
        if not pos:
            print("BUTTON_NOT_FOUND")
            return 1
        print("clicking at (%s, %s)" % (pos["x"], pos["y"]))
        db._call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": pos["x"], "y": pos["y"],
                                              "button": "left", "clickCount": 1})
        time.sleep(0.1)
        db._call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": pos["x"], "y": pos["y"],
                                              "button": "left", "clickCount": 1})
        time.sleep(2.5)
        raw = db.ev(DUMP_JS)
        print(json.dumps(json.loads(raw), ensure_ascii=False, indent=1))
    except Exception as e:
        print("FAILED: %s" % e)
        return 1
    finally:
        db.close()
    return 0

if __name__ == "__main__":
    sys.exit(main())
