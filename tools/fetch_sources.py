#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Download the public lecture pages used to build data/*.js and convert them to
plain text under sources/txt/.  Run once before tools/build_data.py:

    python tools/fetch_sources.py
    python tools/build_data.py

Requires: beautifulsoup4 (pip install beautifulsoup4).
The cached sources/ folder is not committed (see .gitignore).
"""
import os
import re
import sys
import time
import urllib.request
import unicodedata
from bs4 import BeautifulSoup

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "sources")
TXT = os.path.join(SRC, "txt")
HDR = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}

A = "https://dienchanviet.com/index.php/"
PAGES = {
    # point register, classification, how to locate points
    "he-thong-huyet-dao-tren-vung-mat-cua-dien-chan": A + "dien-chan-bui-quoc-chau/he-thong-huyet-dao-tren-vung-mat-cua-dien-chan",
    "bang-phan-loai-huyet-dien-chan": A + "dien-chan-bui-quoc-chau/bang-phan-loai-huyet-dien-chan",
    "cach-xac-dinh-huyet-dien-chan-bui-quoc-chau-nhanh-va-chinh-xac": A + "dien-chan-bui-quoc-chau/cach-xac-dinh-huyet-dien-chan-bui-quoc-chau-nhanh-va-chinh-xac",
    # protocols
    "gioi-thieu-mot-so-phac-do-dien-chan-dac-hieu": A + "dien-chan-bui-quoc-chau/gioi-thieu-mot-so-phac-do-dien-chan-dac-hieu",
    "dien-chan-chua-benh-theo-van-a-d": A + "dien-chan-bui-quoc-chau/dien-chan-chua-benh-theo-van-a-d",
    "52-phac-do": A + "dien-chan/vu-van-hoi/52-phac-do-dien-chan-thuong-dung",
    # technique pages
    "cac-thu-phap-trong-dien-chan": A + "dien-chan-bui-quoc-chau/cac-thu-phap-trong-dien-chan",
    "cac-ky-thuat-dieu-tri-trong-dien-chan": A + "dien-chan-bui-quoc-chau/cac-ky-thuat-dieu-tri-trong-dien-chan",
    "dien-chan-bon-buoc-kham-benh-va-cac-ky-thuat-chua-benh": A + "dien-chan-bui-quoc-chau/dien-chan-bon-buoc-kham-benh-va-cac-ky-thuat-chua-benh",
    "tong-quat-ve-32-gian-thuat-dien-chan": A + "dien-chan-bui-quoc-chau/tong-quat-ve-32-gian-thuat-dien-chan",
    "8-quy-tac-khong-dung-huyet": A + "dien-chan/8-quy-tac-dien-chan-chua-benh-khong-dung-huyet",
    # foundations and diagrams
    "dien-chan-la-gi": A + "dien-chan-bui-quoc-chau/dien-chan-la-gi",
    "5-phuong-phap-5-nguyen-tac": A + "gstskh-bui-quoc-chau/5-phuong-phap-5-nguyen-tac-can-ban-cua-nguoi-lam-dien-chan",
    "8-thuyet-can-ban": A + "gstskh-bui-quoc-chau/8-thuyet-can-ban-cua-dien-chan-bui-quoc-chau",
    "dong-ung-trong-dien-chan": A + "dien-chan-bui-quoc-chau/dong-ung-trong-dien-chan",
    "do-hinh-phan-chieu-noi-tang": A + "gstskh-bui-quoc-chau/do-hinh-phan-chieu-noi-tang",
    "do-hinh-phan-chieu-ngoai-vi": A + "gstskh-bui-quoc-chau/do-hinh-phan-chieu-ngoai-vi",
    "sau-vung-phan-chieu-he-bach-huyet": A + "dien-chan-bui-quoc-chau/sau-vung-phan-chieu-he-bach-huyet",
    # lecture articles
    "mat-ngu": A + "dien-chan-bui-quoc-chau/mat-ngu",
    "nhuc-dau": A + "dien-chan-bui-quoc-chau/nhuc-dau",
    "cam-mao": A + "dien-chan-bui-quoc-chau/cam-mao",
    "dau-da-day-dau-bao-tu": A + "dien-chan-bui-quoc-chau/dau-da-day-dau-bao-tu",
    "tang-huyet-ap": A + "dien-chan-bui-quoc-chau/tang-huyet-ap",
    "dien-chan-chua-kiet-ly": A + "dien-chan-bui-quoc-chau/dien-chan-chua-kiet-ly",
    "dien-chan-chua-yeu-sinh-ly-hay-suy-nhuoc-sinh-duc": A + "dien-chan-bui-quoc-chau/dien-chan-chua-yeu-sinh-ly-hay-suy-nhuoc-sinh-duc",
}
EXTRA = {
    "extra/dienchanvietvn_grid": "https://dienchanviet.vn/dien-chan-tung-hoanh-ngang-doc/",
    "extra2/tra-huyet": "https://dienchanviet.vn/tra-huyet/",
}


def get(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 3000:
        return False
    req = urllib.request.Request(url, headers=HDR)
    raw = urllib.request.urlopen(req, timeout=90).read()
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "wb") as f:
        f.write(raw)
    return True


def article_text(html):
    s = BeautifulSoup(html, "html.parser")
    h1 = s.find("h1", class_="title")
    if not h1:
        return ""
    header = h1.find_parent("header")
    cont = header.find_next_sibling() if header else h1.parent
    out = []
    for el in cont.find_all(["h2", "h3", "h4", "p", "li", "tr", "img"]):
        if el.name in ("p", "li") and el.find_parent("tr"):
            continue
        if el.name == "tr":
            cells = [c.get_text(" ", strip=True) for c in el.find_all(["td", "th"])]
            out.append(" | ".join(cells))
            continue
        if el.name == "img":
            src = str(el.get("src") or "")
            if src.startswith("data:"):
                continue
            out.append("[img] " + src)
            continue
        t = el.get_text(" ", strip=True)
        if not t:
            continue
        if el.name in ("h2", "h3", "h4"):
            out.append("\n### " + t)
        elif el.name == "li":
            out.append(" - " + t)
        else:
            out.append(t)
    txt = "\n".join(out)
    k = txt.find("Có thể bạn chưa biết")
    if k > 0:
        txt = txt[:k]
    return unicodedata.normalize("NFC", txt)


def main():
    os.makedirs(TXT, exist_ok=True)
    for name, url in PAGES.items():
        dest = os.path.join(SRC, name + ".html")
        try:
            if get(url, dest):
                print("downloaded", name)
        except Exception as e:
            print("ERR", name, e)
            continue
        html = open(dest, encoding="utf-8", errors="replace").read()
        txt = article_text(html)
        if txt:
            with open(os.path.join(TXT, name + ".txt"), "w", encoding="utf-8") as f:
                f.write(txt)
        time.sleep(0.2)
    for name, url in EXTRA.items():
        dest = os.path.join(SRC, name + ".html")
        try:
            if get(url, dest):
                print("downloaded", name)
        except Exception as e:
            print("ERR", name, e)
            continue
        html = open(dest, encoding="utf-8", errors="replace").read()
        s = BeautifulSoup(html, "html.parser")
        for t in s(["script", "style", "nav", "header", "footer"]):
            t.decompose()
        art = s.find("article") or s.find("main") or s
        with open(os.path.join(SRC, name + ".txt"), "w", encoding="utf-8") as f:
            f.write(unicodedata.normalize("NFC", art.get_text("\n", strip=True)))
        time.sleep(0.2)
    print("sources ready under", SRC)


if __name__ == "__main__":
    main()
