#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Download the detailed step-by-step condition articles (dienchanviet.vn) used by
tools/build_data.py (DETAIL_MAP) into sources/extra3/.

    python tools/fetch_sources.py     # main lecture pages
    python tools/fetch_details.py     # step-by-step protocols + 42 giản thuật
    python tools/build_data.py

Requires: beautifulsoup4. sources/ is gitignored.
"""
import os
import re
import sys
import time
import urllib.request
import unicodedata
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from build_data import DETAIL_MAP, DETAIL_JUNK  # noqa: E402

SRC = os.path.join(ROOT, "sources")
E2 = os.path.join(SRC, "extra2")
OUT = os.path.join(SRC, "extra3")
HDR = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}
EXTRA = ["benh-vung-co-vai-gay__42-dai-gian-thuat-dien-chan"]


def get(url, dest, min_size=2000):
    if os.path.exists(dest) and os.path.getsize(dest) > min_size:
        return
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    raw = urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=90).read()
    with open(dest, "wb") as f:
        f.write(raw)
    time.sleep(0.2)


def extract(html, title_fallback):
    s = BeautifulSoup(html, "html.parser")
    for t in s(["script", "style", "nav", "header", "footer", "form"]):
        t.decompose()
    h1 = s.find("h1")
    title = h1.get_text(" ", strip=True) if h1 else title_fallback
    art = s.find("article") or s.find("main") or s
    cont = art.find("div", class_=re.compile("entry-content|post-content|content")) or art
    out = []
    for el in cont.find_all(["h2", "h3", "h4", "p", "li", "img", "table"]):
        if el.name in ("p", "li") and el.find_parent("tr"):
            continue
        if el.name == "table":
            for tr in el.find_all("tr"):
                out.append(" | ".join(c.get_text(" ", strip=True) for c in tr.find_all(["td", "th"])))
            continue
        if el.name == "img":
            src = str(el.get("src") or "")
            if not src.startswith("data:"):
                out.append("[img] " + src)
            continue
        t = el.get_text(" ", strip=True)
        if not t:
            continue
        if el.name in ("h2", "h3", "h4"):
            out.append("\n### " + t)
        elif el.name == "li":
            out.append("- " + t)
        else:
            out.append(t)
    txt = "\n".join(out)
    k = txt.find("Bài viết liên quan")
    if k > 0 and k > len(txt) * 0.5:
        txt = txt[:k]
    return title, unicodedata.normalize("NFC", txt)


def main():
    os.makedirs(OUT, exist_ok=True)
    stems = []
    for _key, _name, files in DETAIL_MAP:
        stems.extend(files)
    stems.extend(EXTRA)
    n = 0
    for stem in stems:
        txt_path = os.path.join(OUT, stem + ".txt")
        if os.path.exists(txt_path) and os.path.getsize(txt_path) > 200:
            continue
        if "__" in stem:
            cat, slug = stem.split("__", 1)
        else:
            cat, slug = "", stem
        url = "https://dienchanviet.vn/" + slug + "/"
        if cat:
            cat_html = os.path.join(E2, cat + ".html")
            try:
                get("https://dienchanviet.vn/" + cat + "/", cat_html)
                h = open(cat_html, encoding="utf-8", errors="replace").read()
                m = re.search(r'href="(https://dienchanviet\.vn/' + re.escape(slug) + r'/)"', h)
                if m:
                    url = m.group(1)
            except Exception as e:
                print("  (category fetch failed)", cat, e)
        try:
            raw = urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=90).read()
            title, txt = extract(raw.decode("utf-8", "replace"), slug)
            with open(txt_path, "w", encoding="utf-8") as f:
                f.write("TITLE: " + title + "\nURL: " + url + "\nCAT: " + cat + "\n\n" + txt)
            n += 1
        except Exception as e:
            print("ERR", url, e)
        time.sleep(0.15)
    print("detailed articles fetched:", n, "->", OUT)


if __name__ == "__main__":
    main()
