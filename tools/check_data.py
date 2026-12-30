#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Sanity checks on data/*.js (run after build_data.py)."""
import json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(name, var):
    s = open(os.path.join(R, "data", name), encoding="utf-8").read()
    mark = "DC.%s = " % var
    return json.loads(s[s.index(mark) + len(mark):].strip().rstrip(";"))


pts = load("points.js", "points")
ids = {p["id"] for p in pts}
cl = load("classify.js", "classify")
cd = load("conditions.js", "conditions")
art = load("articles.js", "articles")
tec = load("content.js", "techniques")
dia = load("diagrams.js", "diagrams")
gui = load("guides.js", "guides")
meta = load("meta.js", "meta")
uses = load("uses.js", "uses")
det = load("detail.js", "detailed")

err = []
detmap = {d["id"]: d for d in det}
for d in det:
    if not d["blocks"]:
        err.append("empty detail " + d["id"])
    chk_ids = [i for i in d["pts"] if i not in ids]
    if chk_ids:
        err.append("detail %s uses unknown points %s" % (d["id"], chk_ids))
print("details:", len(det), "detail conditions:", len(set(d["cond"] for d in det)))
front = [p for p in pts if p["side"] == "front"]
side = [p for p in pts if p["side"] == "side"]
# coordinates present & inside viewBox
for p in front:
    if not p["xs"]:
        err.append("front point without coords %s" % p["id"])
    for x, y in p["xs"]:
        if not (0 <= x <= 640 and 0 <= y <= 840):
            err.append("front coord out of view %s %s,%s" % (p["id"], x, y))
for p in side:
    if not p["ps"]:
        err.append("side point without coords %s" % p["id"])
    for x, y in p["ps"]:
        if not (0 <= x <= 480 and 0 <= y <= 840):
            err.append("side coord out of view %s %s,%s" % (p["id"], x, y))
# ids in classifications / conditions / articles
def chk(idset, where):
    for i in idset:
        if i not in ids:
            err.append("unknown point %s in %s" % (i, where))
for g in cl["parts"]:
    for it in g["items"]:
        chk(it["pts"], "classify.parts/" + it["n"])
        if not it["pts"]:
            err.append("empty part item " + it["n"])
for it in cl["effects"] + cl["sensations"]:
    chk(it["pts"], "classify/" + it["n"])
for c in cd:
    if not c["groups"] and not c.get("article") and not c.get("details") and not c.get("notes"):
        err.append("condition without data: " + c["key"])
    for did in c.get("details", []):
        if did not in detmap:
            err.append("condition %s references missing detail %s" % (c["key"], did))
    for g in c["groups"]:
        for v in g["variants"]:
            if not v["pts"]:
                err.append("variant without pts in %s/%s" % (c["key"], g["src"]))
            chk(v["pts"], "cond/" + c["key"])
for a in art:
    if len(a["blocks"]) < 10:
        err.append("short article " + a["key"])
    for g in a["groups"]:
        chk(g["pts"], "article/" + a["key"])
for t in tec:
    if not (t.get("blocks") or t.get("items") or t.get("groups")):
        err.append("empty technique " + t["key"])
# uses index consistency
for i, cs in uses.items():
    if int(i) not in ids:
        err.append("uses unknown id " + i)
print("points", len(pts), "front", len(front), "side", len(side), "ref", sum(1 for p in pts if p.get("ref")))
print("with locate:", sum(1 for p in pts if p.get("loc")), "landmarks:", sum(1 for p in pts if p.get("lm")), "with desc:", sum(1 for p in pts if p.get("desc")))
print("conditions", len(cd), "articles", len(art), "techniques", len(tec), "diagrams", len(dia), "guides", len(gui))
print("conditions with article:", sum(1 for c in cd if c.get("article")))
print("max/min conditions by variants:", max(len(c["groups"]) for c in cd))
print("ERRORS:", len(err))
for e in err[:30]:
    print("  -", e)
