# -*- coding: utf-8 -*-
"""Read the current Doubao view (task/chat) over CDP: title, url, message nodes.
Run: venv\\Scripts\\python.exe read-current.py [--wait N]
"""
import json
import sys
import time

from doubao_client_mcp.cdp_client import DoubaoCDP, CDPError

JS = """
(() => {
  const out = {title: document.title, url: location.href};
  const nodes = [];
  for (const el of document.querySelectorAll('[data-testid="message_text_content"]')) {
    const t = (el.innerText || '').trim();
    if (t) nodes.push(t.slice(0, 500));
  }
  out.messages = nodes;
  // task status chips / plan text if any
  const status = [];
  for (const el of document.querySelectorAll('[data-testid*="status"], [data-testid*="plan"]')) {
    const t = (el.innerText || '').trim();
    if (t && t.length < 200) status.push(t.slice(0, 200));
  }
  out.status_like = status.slice(0, 10);
  return JSON.stringify(out);
})()
"""

def main():
    wait = 0
    if "--wait" in sys.argv:
        wait = int(sys.argv[sys.argv.index("--wait") + 1])
    if wait:
        print("waiting %ds..." % wait)
        time.sleep(wait)
    db = DoubaoCDP()
    try:
        db.connect()
    except CDPError as e:
        print("CONNECT_FAILED: %s" % e)
        return 1
    try:
        raw = db.ev(JS)
        print(json.dumps(json.loads(raw), ensure_ascii=False, indent=1))
    except Exception as e:
        print("FAILED: %s" % e)
        return 1
    finally:
        db.close()
    return 0

if __name__ == "__main__":
    sys.exit(main())
