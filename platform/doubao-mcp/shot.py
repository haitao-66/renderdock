# -*- coding: utf-8 -*-
"""Capture a screenshot of the Doubao main window via CDP Page.captureScreenshot.
Run: venv\\Scripts\\python.exe shot.py [out.png]
"""
import base64
import json
import sys

import requests

from doubao_client_mcp.cdp_client import DoubaoCDP, CDPError

def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "shot.png"
    tabs = requests.get("http://127.0.0.1:9222/json", timeout=8,
                        proxies={"http": None, "https": None}).json()
    print("targets:")
    for t in tabs:
        print("  %s | %s | %s" % (t.get("type"), t.get("title"), t.get("url")))
    db = DoubaoCDP()
    try:
        db.connect()
    except CDPError as e:
        print("CONNECT_FAILED: %s" % e)
        return 1
    try:
        r = db._call("Page.captureScreenshot", {"format": "png"}, timeout=30)
        data = r.get("result", {}).get("data", "")
        if not data:
            print("NO_SCREENSHOT_DATA")
            return 1
        with open(out, "wb") as f:
            f.write(base64.b64decode(data))
        print("saved: %s (%d bytes)" % (out, len(base64.b64decode(data))))
    except Exception as e:
        print("SHOT_FAILED: %s" % e)
        return 1
    finally:
        db.close()
    return 0

if __name__ == "__main__":
    sys.exit(main())
