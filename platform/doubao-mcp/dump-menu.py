# -*- coding: utf-8 -*-
"""Dump the exact structure around the create-task button (dropdown menu area).
Run: venv\\Scripts\\python.exe dump-menu.py
"""
import json
import sys

from doubao_client_mcp.cdp_client import DoubaoCDP, CDPError

JS = """
(() => {
  const out = [];
  const walk = document.querySelectorAll('*');
  for (const el of walk) {
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3) continue;
    // area: left sidebar, top 0..200
    if (r.x > 320 || r.y > 220) continue;
    const t = (el.innerText || '').trim();
    if (t.length > 80) continue;
    const hasMenu = el.getAttribute('role') === 'menu' || el.getAttribute('role') === 'menuitem'
      || (el.getAttribute('class') || '').toString().match(/menu|popover|dropdown|overlay|panel/i);
    const hasTid = !!el.getAttribute('data-testid');
    if (!hasMenu && !hasTid && !t) continue;
    const rec = {tag: el.tagName, text: t.slice(0, 60),
                 testid: el.getAttribute('data-testid') || '',
                 role: el.getAttribute('role') || '',
                 cls: (typeof el.className === 'string' ? el.className : '').slice(0, 70),
                 rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]};
    // skip pure ancestors of something already recorded with same text+tid
    const dup = out.find(o => o.testid === rec.testid && o.text === rec.text && o.role === rec.role
                             && o.rect[2] === rec.rect[2] && o.rect[3] === rec.rect[3]);
    if (!dup) out.push(rec);
  }
  // also: any menu/menuitem role anywhere in the page
  out.anywhere = [];
  for (const el of document.querySelectorAll('[role="menu"],[role="menuitem"],[role="listbox"],[role="option"]')) {
    const r = el.getBoundingClientRect();
    out.anywhere.push({tag: el.tagName, text: (el.innerText || '').trim().slice(0, 60),
                       testid: el.getAttribute('data-testid') || '',
                       role: el.getAttribute('role') || '',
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
