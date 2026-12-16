# -*- coding: utf-8 -*-
"""Probe the Doubao main page DOM over CDP: find work/task navigation entries.
Run: venv\\Scripts\\python.exe probe-work-view.py [--click-work]
"""
import json
import sys

from doubao_client_mcp.cdp_client import DoubaoCDP, CDPError

PROBE_JS = """
(() => {
  const out = {title: document.title, url: location.href, size: [window.innerWidth, window.innerHeight]};
  const walk = document.querySelectorAll('a,button,[role="button"],[role="tab"],[role="menuitem"],div,span');
  const seen = new Set();
  const hits = [];
  for (const el of walk) {
    const t = (el.innerText || '').trim();
    if (!t || t.length > 40 || !/工作|任务|聊天|豆包/.test(t)) continue;
    if (el.children.length > 6) continue;
    const key = el.tagName + '|' + t;
    if (seen.has(key)) continue;
    seen.add(key);
    const r = el.getBoundingClientRect();
    if (r.width < 5 || r.height < 5) continue;
    hits.push({tag: el.tagName, text: t,
               testid: el.getAttribute('data-testid') || '',
               aria: el.getAttribute('aria-label') || '',
               cls: (typeof el.className === 'string' ? el.className : '').slice(0, 60),
               rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]});
    if (hits.length >= 120) break;
  }
  out.hits = hits;
  const eds = document.querySelectorAll('[contenteditable="true"]');
  out.editors = Array.from(eds).map(e => {
    const r = e.getBoundingClientRect();
    return {ph: (e.getAttribute('placeholder') || e.getAttribute('data-placeholder') || '').slice(0, 60),
            rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]};
  });
  return JSON.stringify(out);
})()
"""

CLICK_WORK_JS = """
(() => {
  const cands = [];
  const walk = document.querySelectorAll('a,button,[role="button"],[role="tab"],[role="menuitem"],div,span');
  for (const el of walk) {
    const t = (el.innerText || '').trim();
    if ((t === '工作' || t === '任务' || t === '工作任务' || t === '豆包工作') && el.children.length <= 4) {
      const r = el.getBoundingClientRect();
      if (r.width > 5 && r.height > 5) cands.push({tag: el.tagName, text: t, x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2)});
    }
  }
  if (!cands.length) return JSON.stringify({ok: false, msg: 'no work entry found'});
  const pick = cands[0];
  let el = null;
  for (const e of document.querySelectorAll('a,button,[role="button"],[role="tab"],[role="menuitem"],div,span')) {
    if ((e.innerText || '').trim() === pick.text && e.children.length <= 4) {
      const r = e.getBoundingClientRect();
      if (Math.round(r.x + r.width/2) === pick.x && Math.round(r.y + r.height/2) === pick.y) { el = e; break; }
    }
  }
  if (!el) return JSON.stringify({ok: false, msg: 'candidate lost'});
  el.click();
  return JSON.stringify({ok: true, clicked: pick});
})()
"""

def main():
    click_work = "--click-work" in sys.argv
    db = DoubaoCDP()
    try:
        db.connect()
    except CDPError as e:
        print("CONNECT_FAILED: %s" % e)
        return 1
    try:
        raw = db.ev(PROBE_JS)
        data = json.loads(raw)
        print(json.dumps(data, ensure_ascii=False, indent=1))
        if click_work:
            r = db.ev(CLICK_WORK_JS)
            print("CLICK_WORK: %s" % r)
    except Exception as e:
        print("PROBE_FAILED: %s" % e)
        return 1
    finally:
        db.close()
    return 0

if __name__ == "__main__":
    sys.exit(main())
