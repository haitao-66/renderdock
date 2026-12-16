# -*- coding: utf-8 -*-
"""MCP stdio handshake test for doubao-client-mcp.
Spawns the console-script exe, speaks JSON-RPC over stdio, prints results.
Run: py -3 mcp-handshake-test.py
"""
import json
import subprocess
import sys

EXE = sys.argv[1] if len(sys.argv) > 1 else \
    r"D:\Cloud code\renderdock\platform\doubao-mcp\venv\Scripts\doubao-client-mcp.exe"
EXTRA = sys.argv[2:] if len(sys.argv) > 2 else []

msgs = [
    {"jsonrpc": "2.0", "id": 1, "method": "initialize",
     "params": {"protocolVersion": "2024-11-05", "capabilities": {},
                "clientInfo": {"name": "handshake-test", "version": "0"}}},
    {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}},
    {"jsonrpc": "2.0", "id": 3, "method": "ping", "params": {}},
]
payload = ("\n".join(json.dumps(m, ensure_ascii=False) for m in msgs) + "\n").encode("utf-8")

try:
    p = subprocess.Popen([EXE] + EXTRA, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                         stderr=subprocess.PIPE)
    out, err = p.communicate(input=payload, timeout=30)
except Exception as e:
    print("HANDSHAKE_FAILED: %s" % e)
    sys.exit(1)

replies = []
for line in out.decode("utf-8", errors="replace").splitlines():
    line = line.strip()
    if not line:
        continue
    try:
        r = json.loads(line)
    except ValueError:
        print("NON_JSON_LINE: %s" % line[:120])
        continue
    replies.append(r)

ok = True
for r in replies:
    rid = r.get("id")
    if rid == 1:
        info = r.get("result", {}).get("serverInfo", {})
        print("initialize -> serverInfo: %s" % json.dumps(info, ensure_ascii=False))
        if not info:
            ok = False
    elif rid == 2:
        tools = r.get("result", {}).get("tools", [])
        names = [t.get("name") for t in tools]
        print("tools/list -> %s" % names)
        if not names:
            ok = False
    elif rid == 3:
        print("ping -> %s" % r.get("result", "<empty result = pong>"))
    elif "error" in r:
        print("ERROR_REPLY id=%s: %s" % (rid, r["error"]))
        ok = False

if err.strip():
    print("server stderr (first 300 chars): %s" % err.decode("utf-8", errors="replace")[:300])

print("HANDSHAKE_%s" % ("OK" if ok else "FAILED"))
sys.exit(0 if ok else 1)
