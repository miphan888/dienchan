#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Build data/*.js for the Dien Chan web app from the cached public sources
(sources/*.html + sources/txt/*.txt).

Run from the project root:  python tools/build_data.py
"""
import json
import os
import re
import sys
import unicodedata
from bs4 import BeautifulSoup

sys.stdout.reconfigure(encoding="utf-8")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "sources")
TXT = os.path.join(SRC, "txt")
OUT = os.path.join(ROOT, "data")
os.makedirs(OUT, exist_ok=True)

SRC_URL = "https://dienchanviet.com/index.php/dien-chan-bui-quoc-chau/"
SOURCE_NOTE = "Nguồn công khai: dienchanviet.com (Bài giảng Diện Chẩn Điều khiển Liệu pháp – GS.TSKH Bùi Quốc Châu, do Vũ Văn Hội tổng hợp)"


# --------------------------------------------------------------------------- #
# helpers
# --------------------------------------------------------------------------- #
def read_txt(name):
    with open(os.path.join(TXT, name + ".txt"), encoding="utf-8") as f:
        return unicodedata.normalize("NFC", f.read())


def numlist(text):
    """Parse a run of numbered items. Supports 'N. text' / 'N- text' and the
    reversed 'text N- text N- ...' style used by the Am diagram."""
    text = re.sub(r"\s+", " ", text.replace("\xa0", " ")).strip()
    marks = list(re.finditer(r"(?:^|\s)(\d{1,2})\s*[-.]\s*(?!\d)", text))
    if not marks:
        return []
    out = []
    if marks[0].start() == 0:
        for i, m in enumerate(marks):
            end = marks[i + 1].start() if i + 1 < len(marks) else len(text)
            out.append(re.sub(r"\s+", " ", text[m.end():end]).strip(" .;,"))
    else:
        out.append(re.sub(r"\s+", " ", text[:marks[0].start()]).strip(" .;,"))
        for i, m in enumerate(marks):
            end = marks[i + 1].start() if i + 1 < len(marks) else len(text)
            out.append(re.sub(r"\s+", " ", text[m.end():end]).strip(" .;,"))
    return [x for x in out if x]


def read_html(name):
    with open(os.path.join(SRC, name + ".html"), encoding="utf-8", errors="replace") as f:
        return f.read()


def strip_acc(s):
    s = s.replace("đ", "d").replace("Đ", "D")
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s


def norm_key(s):
    s = strip_acc(s).lower()
    s = re.sub(r"\(.*?\)", " ", s)
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return " ".join(s.split())


def slugify(s):
    return norm_key(s).replace(" ", "-")


def clean_name(s):
    s = s.replace("™", "").replace("\u2122", "")
    s = re.sub(r"\s+", " ", s).strip(" :.-–")
    return s.strip()


def uniq(seq):
    seen = set()
    out = []
    for x in seq:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out


def write_js(fname, var, obj):
    path = os.path.join(OUT, fname)
    with open(path, "w", encoding="utf-8") as f:
        f.write("window.DC = window.DC || {};\n")
        f.write("DC.%s = %s;\n" % (var, json.dumps(obj, ensure_ascii=False, separators=(",", ":"))))
    print("  wrote", fname, "(%d kb)" % (os.path.getsize(path) // 1024))


# --------------------------------------------------------------------------- #
# geometry (schematic, from the official grid: 12 equal horizontal rows 0..XII,
# vertical columns defined by anatomical landmarks O, A, B, C, D, E, G, H, K,
# L, M, N, P, Q)
# --------------------------------------------------------------------------- #
ROW_Y0, ROW_DY, CX = 84, 52, 320
FRONT_DX = {"O": 0, "A": 7, "B": 17, "C": 30, "D": 42, "E": 56, "G": 72, "H": 88,
            "K": 106, "L": 122, "M": 140, "N": 158, "P": 176, "Q": 194}
SIDE_X = {"L": 104, "M": 146, "N": 176, "P": 208, "Q": 242, "Tai": 252}
# face half width (front) per row, used to clamp out-of-face columns
HALF_W = [118, 132, 146, 154, 162, 166, 168, 168, 162, 150, 136, 118, 92]

ROMAN = {"0": 0, "O": 0, "I": 1, "II": 2, "III": 3, "IV": 4, "V": 5, "VI": 6,
         "VII": 7, "VIII": 8, "IX": 9, "X": 10, "XI": 11, "XII": 12}


def parse_row(r):
    r = r.replace("–", "-").replace("—", "-").strip()
    parts = [p.strip().upper() for p in r.split("-") if p.strip()]
    vals = [ROMAN.get(p) for p in parts]
    vals = [v for v in vals if v is not None]
    if not vals:
        return None
    return vals[0], vals[-1]


def parse_col(c):
    c = c.replace("–", "-").strip()
    if c.lower() == "tai":
        return ("Tai", "Tai", "Tai")
    parts = [p.strip().upper() for p in c.split("-") if p.strip()]
    parts = [p for p in parts if p]
    if not parts:
        return None
    return parts[0], parts[-1], None


def half_width(rm):
    i = int(rm)
    f = rm - i
    a = HALF_W[max(0, min(12, i))]
    b = HALF_W[max(0, min(12, i + 1))]
    return a + (b - a) * f


def derive_side(desc):
    d = (desc or "").lower()
    if "phải – trái là" in d or "phải - trái là" in d or "phải –trái là" in d:
        return "R"
    if "trái –phải là" in d or "trái - phải là" in d or "trái – phải là" in d or "trái –phải" in d:
        return "L"
    has_r = bool(re.search(r"\bphải\b", d))
    has_l = bool(re.search(r"\btrái\b", d))
    if has_r and not has_l:
        return "R"
    if has_l and not has_r:
        return "L"
    return "B"


# --------------------------------------------------------------------------- #
# 1. point register (Bảng tìm huyệt Diện Chẩn trên mặt)
# --------------------------------------------------------------------------- #
def parse_register():
    soup = BeautifulSoup(read_html("he-thong-huyet-dao-tren-vung-mat-cua-dien-chan"), "html.parser")
    h1 = soup.find("h1", class_="title")
    cont = h1.find_parent("header").find_next_sibling()
    tables = []
    for t in cont.find_all("table"):
        rows = t.find_all("tr")
        if not rows:
            continue
        head = " ".join(c.get_text(" ", strip=True) for c in rows[0].find_all(["td", "th"])).upper()
        if "MÔ TẢ" in head and "TUYẾN" in head:
            tables.append(t)
    print("  point tables found:", len(tables))
    out = []
    dup = []
    seen = set()
    for ti, t in enumerate(tables[:2]):
        side = "front" if ti == 0 else "side"
        for tr in t.find_all("tr"):
            cells = [c.get_text(" ", strip=True) for c in tr.find_all(["td", "th"])]
            if len(cells) < 3:
                continue
            num = cells[0].strip()
            if not num.isdigit():
                continue
            pid = int(num)
            row_s, col_s = cells[1].strip(), cells[2].strip()
            desc = cells[3].strip() if len(cells) > 3 else ""
            if pid in seen:
                dup.append((pid, side, row_s, col_s, desc))
                continue
            seen.add(pid)
            out.append(dict(id=pid, side=side, row=row_s, col=col_s, desc=desc))
    print("  register points:", len(out), "front:", sum(1 for p in out if p["side"] == "front"),
          "side:", sum(1 for p in out if p["side"] == "side"), "dups skipped:", dup)
    return out


# --------------------------------------------------------------------------- #
# 2. locate text + landmarks + grid definitions
# --------------------------------------------------------------------------- #
def parse_locate():
    txt = read_txt("cach-xac-dinh-huyet-dien-chan-bui-quoc-chau-nhanh-va-chinh-xac")
    lines = [l.strip() for l in txt.split("\n") if l.strip()]
    loc = {}
    for m in re.finditer(r"\*\s*Huyệt số\s*:?\s*(\d+)\s*=>\s*(.*?)(?=\*\s*Huyệt số|\*\*\*|$)", txt, re.S):
        pid = int(m.group(1))
        body = re.sub(r"\s+", " ", m.group(2)).strip(" .;,")
        if body and pid not in loc:
            loc[pid] = body
    # landmarks ("Cách chọn huyệt mốc")
    lm = {}
    k = txt.find("Cách chọn huyệt mốc")
    if k >= 0:
        seg = txt[k:k + 4000]
        for m in re.finditer(r"Huyệt\s+(?:số\s+)?([0-9O]+)\b", seg):
            tok = m.group(1).upper()
            pid = 0 if tok == "O" else (int(tok) if tok.isdigit() else None)
            if pid is None:
                continue
            i = m.end()
            # skip optional text up to the first '('
            j = seg.find("(", i)
            if j < 0 or j - i > 12:
                if j < 0:
                    continue
            # balanced parenthesis
            depth = 0
            e = None
            for q in range(j, len(seg)):
                ch = seg[q]
                if ch == "(":
                    depth += 1
                elif ch == ")":
                    depth -= 1
                    if depth == 0:
                        e = q
                        break
            if e:
                body = re.sub(r"\s+", " ", seg[j + 1:e]).strip()
                if len(body) > 8 and pid not in lm:
                    lm[pid] = body
    # grid definitions
    rows_def, cols_def = [], []
    k1 = txt.find("tuyến ngang")
    if k1 >= 0:
        seg = txt[k1:k1 + 1400]
        for m in re.finditer(r"Đường ngang số\s*([0-9IVX]+)\s*(?:\(\d+\))?\s*:?\s*=>\s*(.*?)(?=\*\s*Đường ngang|$)", seg, re.S):
            lab = m.group(1)
            body = re.sub(r"\s+", " ", m.group(2)).strip(" *")
            rows_def.append(dict(lab=lab, text=body))
    k2 = txt.find("tuyến dọc")
    if k2 >= 0:
        seg = txt[k2:k2 + 1900]
        for m in re.finditer(r"\*\s*Tuyến dọc\s+([A-Z]{1,2})\s*:?\s*(?:=>|:)?\s*(.*?)(?=\*\s*Tuyến dọc|\*\*\*|$)", seg, re.S):
            cols_def.append(dict(lab=m.group(1), text=re.sub(r"\s+", " ", m.group(2)).strip(" *")))
    print("  locate entries:", len(loc), "landmarks:", len(lm), "row defs:", len(rows_def), "col defs:", len(cols_def))
    return loc, lm, rows_def, cols_def


# --------------------------------------------------------------------------- #
# 3. classification tables (Bảng phân loại huyệt Diện Chẩn - Phần 17)
# --------------------------------------------------------------------------- #
def cell_points(td):
    txt = td.get_text(" ", strip=True)
    ids = [int(x) for x in re.findall(r"\d+", txt) if int(x) <= 630]
    main = set()
    for el in td.find_all(["strong", "b", "u"]):
        for x in re.findall(r"\d+", el.get_text(" ", strip=True)):
            if int(x) <= 630:
                main.add(int(x))
    for el in td.find_all("span"):
        if "underline" in (el.get("style") or ""):
            for x in re.findall(r"\d+", el.get_text(" ", strip=True)):
                if int(x) <= 630:
                    main.add(int(x))
    return uniq(ids), sorted(main)


def parse_classify():
    soup = BeautifulSoup(read_html("bang-phan-loai-huyet-dien-chan"), "html.parser")
    h1 = soup.find("h1", class_="title")
    cont = h1.find_parent("header").find_next_sibling()
    tables = cont.find_all("table")
    print("  classify tables:", len(tables))

    parts, effects, sensations = [], [], []

    def parse_grouped(t):
        groups = []
        pending_title = None
        for tr in t.find_all("tr")[1:]:
            cells = tr.find_all(["td", "th"])
            if not cells:
                continue
            name = cells[0].get_text(" ", strip=True)
            rest_empty = len(cells) == 1 or not cells[1].get_text(strip=True)
            if rest_empty:
                nm = re.sub(r"\s+", " ", name).strip("* :")
                if not nm:
                    continue
                if re.search(r"\d", nm):
                    # points-only row following a group title such as DA – NIÊM MẠC
                    ids = uniq([int(x) for x in re.findall(r"\d+", nm) if int(x) <= 630])
                    main = []
                    if pending_title and ids:
                        title = pending_title
                        groups.append(dict(g=title, items=[dict(n=title, pts=ids, main=main)]))
                    pending_title = None
                elif not re.search(r"\d", nm):
                    low = nm.lower()
                    pending_title = re.sub(r"(^|[\s–-])([a-zà-ỹ])",
                                           lambda m: m.group(1) + m.group(2).upper(), low)
                    groups.append(dict(g=pending_title, items=[]))
                continue
            if len(cells) < 2:
                continue
            nm = re.sub(r"\s+", " ", name).lstrip("*").strip(" :")
            ids, main = cell_points(cells[1])
            if not ids:
                continue
            if not groups:
                groups.append(dict(g="", items=[]))
            groups[-1]["items"].append(dict(n=nm, pts=ids, main=main))
            pending_title = None
        return [g for g in groups if g["items"]]

    def parse_flat(t):
        out = []
        for tr in t.find_all("tr")[1:]:
            cells = tr.find_all(["td", "th"])
            if len(cells) < 2:
                continue
            nm = cells[0].get_text(" ", strip=True).lstrip("*").strip(" :")
            ids, main = cell_points(cells[1])
            if not ids or nm in ("(1)", "(2)"):
                continue
            out.append(dict(n=nm, pts=ids, main=main))
        return out

    parts = parse_grouped(tables[0])
    effects = parse_flat(tables[1])
    sensations = parse_flat(tables[2])
    print("  parts groups:", len(parts), "items:", sum(len(g["items"]) for g in parts),
          "| effects:", len(effects), "| sensations:", len(sensations))
    return dict(parts=parts, effects=effects, sensations=sensations)


# --------------------------------------------------------------------------- #
# 4. ids extraction from free text
# --------------------------------------------------------------------------- #
def ids_from_text(text, valid):
    out = []
    for tok in re.findall(r"\d+", text):
        n = int(tok)
        if n in valid:
            out.append(n)
            continue
        # try to split a glued token like 467127 -> 467 + 127
        s = tok
        i, parts, ok = 0, [], True
        while i < len(s):
            for ln in (3, 2, 1):
                if i + ln <= len(s) and int(s[i:i + ln]) in valid:
                    parts.append(int(s[i:i + ln]))
                    i += ln
                    break
            else:
                ok = False
                break
        if ok and parts and len(parts) > 1:
            out.extend(parts)
    return uniq(out)


def split_author(text):
    m = re.search(r"\(\s*([^()]{2,70}?)\s*\)\s*\.?\s*$", text)
    if m and re.search(r"[A-Za-zÀ-ỹ]", m.group(1)) and not re.search(r"huyệt|ngày|tháng|năm", m.group(1), re.I):
        return text[:m.start()].strip(), m.group(1).strip()
    return text, ""


# --------------------------------------------------------------------------- #
# 5. protocol sources
# --------------------------------------------------------------------------- #
def parse_definite(valid):
    txt = read_txt("gioi-thieu-mot-so-phac-do-dien-chan-dac-hieu")
    lines = [l.strip() for l in txt.split("\n")]
    start = 0
    for i, l in enumerate(lines):
        if re.match(r"^1\s*\.\s*SUY NHƯỢC", l):
            start = i
            break
    items = []
    cur = None

    def new_item(name):
        name = clean_name(name)
        note = ""
        m = re.match(r"^(.*?)\s*:\s*(.*)$", name)
        if m and m.group(2):
            name, note = clean_name(m.group(1)), m.group(2).strip()
        return dict(name=name, note=note, variants=[], notes=[])

    for l in lines[start:]:
        if not l or l.startswith("[img]") or l.startswith("- "):
            continue
        if l.startswith("Các phác đồ") or l.startswith("Chú thích: Hai Phác đồ"):
            if cur is not None and l.startswith("Chú thích"):
                cur["notes"].append(l)
            if l.startswith("Các phác đồ"):
                break
            continue
        m = re.match(r"^(\d+)\s*\.\s*(.+)$", l)
        if m:
            cur = new_item(m.group(2))
            items.append(cur)
            continue
        if cur is None:
            continue
        lm = re.match(r"^([a-d])\s*[/.)]\s*(.+)$", l)
        if lm:
            body, author = split_author(lm.group(2))
            cur["variants"].append(dict(label=lm.group(1), text=body, author=author, pts=ids_from_text(body, valid)))
            continue
        if l.startswith("*"):
            body, author = split_author(l.lstrip("* ").strip())
            cur["variants"].append(dict(label="", text=body, author=author, pts=ids_from_text(body, valid)))
            continue
        if re.match(r"^(Chú thích|Lưu ý|Chú ý|Ghi chú)", l, re.I) or not re.search(r"\d", l):
            cur["notes"].append(l)
            continue
        body, author = split_author(l)
        pts = ids_from_text(body, valid)
        if pts:
            cur["variants"].append(dict(label="", text=body, author=author, pts=pts))
        else:
            cur["notes"].append(l)
    print("  definite conditions:", len(items), "variants:", sum(len(i["variants"]) for i in items))
    return items


def parse_52(valid):
    txt = read_txt("52-phac-do")
    items = []
    for l in txt.split("\n"):
        l = l.strip()
        if not l.startswith("- "):
            continue
        if "Các phác đồ Diện Chẩn thường dùng" in l or "Xem thêm" in l or "©" in l:
            break
        body = l.lstrip("- ").strip()
        m = re.match(r"^(.*?)\s*[::]\s*(.+)$", body)
        if not m:
            continue
        name = clean_name(m.group(1))
        raw = m.group(2).strip()
        pts = ids_from_text(raw, valid)
        if not pts:
            continue
        items.append(dict(name=name, raw=raw, pts=pts))
    print("  52 phac do items:", len(items))
    return items


def parse_vand(valid):
    txt = read_txt("dien-chan-chua-benh-theo-van-a-d")
    items = []
    cur = None
    letter = ""
    for l in txt.split("\n"):
        l = l.strip()
        if not l:
            continue
        m = re.match(r"^###.*theo vần\s+([A-Z])", l)
        if m:
            letter = m.group(1)
            cur = None
            continue
        m = re.match(r"^(\d+)\s*-\s*(.+)$", l)
        if m:
            cur = dict(name=clean_name(m.group(2)), letter=letter, pts=[], notes=[])
            items.append(cur)
            continue
        if cur is None:
            continue
        if re.match(r"^HUYỆT\s+SỐ\b", l, re.I):
            cur["pts"] = uniq(cur["pts"] + ids_from_text(l, valid))
            continue
        cur["notes"].append(l)
    out = []
    for it in items:
        notes = []
        for n in it["notes"]:
            if re.match(r"^\(.*\)$", n) and not notes:
                inner = n.strip("() ")
                if norm_key(inner) != norm_key(it["name"]):
                    it["name"] += " " + n
            else:
                notes.append(n)
        it["notes"] = notes
        out.append(it)
    print("  van A-D items:", len(out))
    return out


# --------------------------------------------------------------------------- #
# 6. merge protocols -> conditions
# --------------------------------------------------------------------------- #
SOURCE_ORDER = ["Đặc hiệu", "52 phác đồ", "Vần A–D", "Tác dụng", "Cảm giác"]
SRC_PRIO = {"article": 0, "52 phác đồ": 1, "Đặc hiệu": 2, "Vần A–D": 3, "Tác dụng": 4, "Cảm giác": 5}
ALIAS = {
    "ap huyet cao": "tang huyet ap",
    "ap huyet thap": "ha huyet ap",
    "tieu dam long dam": "tieu dom long dom",
    "viem da xoang thieu nang tuan hoan nao": "viem xoang",
    "viem xoang thieu nang tuan hoan nao": "viem xoang",
    "dau bao tu": "dau da day",
    "dau bung kiet ly": "kiet ly",
    "dau da day dau bao tu": "dau da day",
    "yeu sinh ly suy nhuoc sinh duc": "yeu sinh ly",
    "duong vat khong cung": "yeu sinh ly",
    "tang cuong tinh miem nhiem": "tang cuong tinh mien nhiem",
    "tang cuong suc de khang": "tang suc de khang",
    "on dinh tk": "on dinh than kinh",
    "nhuan truong": "lam nhuan truong",
    "say xe say song": "say xe",
    "tieu u buou": "tieu buou khoi u",
    "hoa hap ha nhiet": "lam mat ha nhiet",
    "lam mat": "lam mat ha nhiet",
    "lam am": "lam am nong",
    "dai duong": "tieu duong",
    "hen phe quan": "suyen",
    "dau bung tieu chay": "tieu chay",
    "u xo tu cung": "u cung",
    "dau khop goi thap khop goi": "dau khop goi thap khop goi",
}
RELATED = {
    "cam-lanh": ["cam-mao"], "cam-nong": ["cam-mao"],
    "nhuc-dau-mot-ben": ["nhuc-dau"],
    "dau-dau-dau-trong-con-mat": ["nhuc-dau"],
    "con-cao-huyet-ap": ["tang-huyet-ap"],
}


def fix_name(s):
    s = clean_name(s)
    base = s.split("(")[0].strip()
    if base and base == base.upper() and any(c.isalpha() for c in base):
        s = s.lower()
        s = s[0].upper() + s[1:]
    s = re.sub(r"\(\s+", "(", s)
    s = re.sub(r"\s+\)", ")", s)
    return s


def key_for(name):
    nk = norm_key(name)
    return ALIAS.get(nk, nk).replace(" ", "-")


def build_conditions(defi, p52, vand, classify):
    conds = {}

    def ensure(key, name, prio):
        name = fix_name(name)
        if key not in conds:
            conds[key] = dict(key=key, name=name, _p=prio, alt=[], groups=[], notes=[])
        c = conds[key]
        if prio < c["_p"]:
            if c["name"] != name and c["name"] not in c["alt"]:
                c["alt"].append(c["name"])
            c["name"] = name
            c["_p"] = prio
        elif name != c["name"] and name not in c["alt"]:
            c["alt"].append(name)
        return c

    def add_variant(key, name, src, variant):
        c = ensure(key, name, SRC_PRIO.get(src, 9))
        g = next((x for x in c["groups"] if x["src"] == src), None)
        if g is None:
            g = dict(src=src, variants=[])
            c["groups"].append(g)
        sig = tuple(variant["pts"])
        for v in g["variants"]:
            if tuple(v["pts"]) == sig and v.get("text", "") == variant.get("text", "") and v.get("raw", "") == variant.get("raw", ""):
                return c
        g["variants"].append(variant)
        return c

    # Đặc hiệu
    for it in defi:
        key = key_for(it["name"])
        c = ensure(key, it["name"], SRC_PRIO["Đặc hiệu"])
        for n in ([it["note"]] if it.get("note") else []) + it["notes"]:
            if n and n not in c["notes"]:
                c["notes"].append(n)
        for v in it["variants"]:
            add_variant(key, it["name"], "Đặc hiệu", dict(label=v["label"], text=v["text"], author=v["author"], pts=v["pts"]))

    # 52 phác đồ
    for it in p52:
        key = key_for(it["name"])
        c = ensure(key, it["name"], SRC_PRIO["52 phác đồ"])
        add_variant(key, it["name"], "52 phác đồ", dict(label="", text="", raw=it["raw"], pts=it["pts"]))

    # Vần A–D
    for it in vand:
        key = key_for(it["name"])
        c = ensure(key, it["name"], SRC_PRIO["Vần A–D"])
        for n in it["notes"]:
            if n not in c["notes"]:
                c["notes"].append(n)
        if it["pts"]:
            add_variant(key, it["name"], "Vần A–D", dict(label="", text="", pts=it["pts"]))

    # Tác dụng / Cảm giác from classification
    for src, arr in (("Tác dụng", classify["effects"]), ("Cảm giác", classify["sensations"])):
        for it in arr:
            key = key_for(it["n"])
            c = ensure(key, it["n"], SRC_PRIO[src])
            add_variant(key, it["n"], src, dict(label="", text="", pts=it["pts"], main=it.get("main", [])))

    # order groups
    out = []
    for key, c in conds.items():
        c["groups"].sort(key=lambda g: SOURCE_ORDER.index(g["src"]) if g["src"] in SOURCE_ORDER else 99)
        c["alt"] = uniq([a for a in c["alt"] if a and a != c["name"]])
        c["letter"] = c["name"].strip()[:1].upper() or "#"
        c.pop("_p", None)
        out.append(c)
    NAME_OVERRIDE = {"tang-cuong-suc-de-khang": "Tăng sức đề kháng", "on-dinh-tk": "Ổn định thần kinh", "viem-xoang": "Viêm xoang"}
    for c in out:
        if c["key"] in NAME_OVERRIDE and c["name"] != NAME_OVERRIDE[c["key"]]:
            c["alt"].append(c["name"])
            c["name"] = NAME_OVERRIDE[c["key"]]
            c["alt"] = uniq([a for a in c["alt"] if a != c["name"]])
        c["letter"] = c["name"].strip()[:1].upper() or "#"
    if c["letter"] == "Đ":
        c["letter"] = "Đ"
    out.sort(key=lambda c: (strip_acc(c["name"]).lower()))
    print("  merged conditions:", len(out))
    return out


# --------------------------------------------------------------------------- #
# 7b. detailed step-by-step protocols (dienchanviet.vn condition articles)
# --------------------------------------------------------------------------- #
DETAIL_DIR = os.path.join(SRC, "extra3")
DETAIL_MAP = [
    ("trao-nguoc-da-day", "Trào ngược dạ dày", ["benh-bao-tu-la-lach__4-buoc-dien-chan-chua-trao-nguoc-da-day"]),
    ("tieu-duong", "Tiểu đường", ["he-tim-mach-tuan-hoan-mau__5-buoc-dien-chan-chua-benh-tieu-duong", "benh-bao-tu-la-lach__3-buoc-dien-chan-khac-che-tieu-duong-14-nam"]),
    ("di-ung", "Dị ứng", ["benh-da-va-mo-duoi-da__dien-chan-ho-tro-khac-phuc-di-ung"]),
    ("cap-cuu-ngat-xiu-trung-gio", None, ["benh-he-than-kinh-tam-than__3-buoc-bam-huyet-chua-ngat-xiu"]),
    ("liet-day-than-kinh-so-7", "Liệt dây thần kinh số 7", ["benh-he-than-kinh-tam-than__4-buoc-chua-liet-day-than-kinh-so-7"]),
    ("tam-than-phan-liet", "Tâm thần phân liệt (kém trí nhớ)", ["benh-he-than-kinh-tam-than__4-buoc-tu-chua-tam-than-phan-liet-kem-tri-nho"]),
    ("say-xe", None, ["benh-he-than-kinh-tam-than__bi-kip-chong-say-xe-doc-xong-la-het-chong-mat-ngay"]),
    ("mat-ngu", None, ["benh-he-than-kinh-tam-than__dien-chan-chua-mat-ngu-mot-cach-an-toan"]),
    ("zona", "Zona (giời leo)", ["benh-he-than-kinh-tam-than__meo-don-gian-tri-zona-than-kinh", "benh-nhiem-trung-va-ky-sinh-trung__2-buoc-chua-benh-zona-than-kinh"]),
    ("suyen", "Suyễn (hen phế quản)", ["benh-phoi__4-buoc-dien-chan-chua-suyen-han", "benh-phoi__chua-hen-phe-quan-bang-dien-chan"]),
    ("tri", "Trĩ", ["benh-ruot-gia-ruot-non__2-buoc-don-gian-tu-chua-tri"]),
    ("tieu-chay", "Tiêu chảy", ["benh-ruot-gia-ruot-non__4-buoc-dien-chan-chua-benh-duong-ruot-tieu-chay"]),
    ("tao-bon", "Táo bón", ["benh-ruot-gia-ruot-non__4-buoc-dien-chan-tu-khac-phuc-tao-bon"]),
    ("viem-dai-trang", "Viêm đại tràng mạn", ["benh-ruot-gia-ruot-non__meo-dut-viem-dai-trang-man-tinh-dong-ung-vi-dieu"]),
    ("bi-tieu", "Bí tiểu", ["benh-than-bang-quang__3-buoc-dien-chan-chua-bi-tieu"]),
    ("suy-than-soi-than", "Suy thận, sỏi thận", ["benh-than-bang-quang__4-buoc-dien-chan-chua-benh-suy-than-soi-than-truong-nuoc"]),
    ("tieu-khong-cam", "Tiểu không cầm được", ["benh-than-bang-quang__dien-chan-chua-tieu-khong-cam-duoc"]),
    ("cam-lanh", None, ["benh-toan-than__3-buoc-chua-cam-lanh-giai-cam"]),
    ("mo-hoi-trom", "Mồ hôi trộm, mồ hôi toàn thân", ["benh-toan-than__3-buoc-dien-chan-khac-phuc-ra-mo-hoi-trom-mo-hoi-toan-than"]),
    ("nghien-ma-tuy", "Cắt cơn nghiện ma túy", ["benh-toan-than__5-buoc-cat-con-nghien-ma-tuy"]),
    ("gai-cot-song-co", "Gai cột sống cổ", ["benh-vung-co-vai-gay__4-buoc-bam-huyet-tu-chua-gai-cot-song-co"]),
    ("viem-than-kinh-khop-vai", "Viêm thần kinh khớp vai", ["benh-vung-co-vai-gay__5-buoc-chua-viem-than-kinh-khop-vai"]),
    ("dau-co-vai-canh-tay", "Đau cổ, bả vai, cánh tay không nhấc lên được", ["benh-vung-co-vai-gay__dau-nhuc-kho-co-ba-vai-canh-tay-khong-nhac-len-duoc"]),
    ("ket-khop-vai", None, ["benh-vung-co-vai-gay__dien-chan-chua-dau-khop-vai"]),
    ("tien-tai-bien", "Tiền tai biến mạch máu não", ["benh-vung-dau__5-buoc-dien-chan-chua-tien-tai-bien-mach-mau-nao"]),
    ("nhuc-dau", None, ["benh-vung-dau__dien-chan-dau-dau-nhu-bua-bo"]),
    ("stress", "Stress – căng thẳng thần kinh", ["benh-vung-dau__stress-cang-thang-than-kinh"]),
    ("roi-loan-tien-dinh", "Rối loạn tiền đình – chóng mặt", ["benh-vung-dau__tu-chua-roi-loan-tien-dinh-chong-mat-don-gian"]),
    ("viem-hong-hat", "Viêm họng hạt, viêm phế quản", ["benh-vung-hong__3-buoc-chua-viem-hong-hat-va-viem-phe-quan"]),
    ("ngu-ngay", "Ngủ ngáy", ["benh-vung-hong__3-buoc-dien-chan-chua-ngu-ngay"]),
    ("nac-cut", "Nấc cụt", ["benh-vung-hong__3-meo-chua-nac-cut-don-gian"]),
    ("viem-hong-cap", "Viêm họng cấp", ["benh-vung-hong__tu-chua-viem-hong-cap-bang-dien-chan"]),
    ("mat-mang-mong", "Mắt màng mộng", ["benh-vung-mat__3-ngay-bam-dien-chan-het-mat-mang-mong"]),
    ("mat-nuoc-mat-song", "Chảy nước mắt sống, sụp mí, lẹo, cườm", ["benh-vung-mat__chay-nuoc-mat-song-sup-mi-leo-mat-cuom-nuoc-cuom-kho", "benh-vung-mat__tuyet-chieu-dien-chan-chua-chay-nuoc-mat-song"]),
    ("benh-ve-mat", "Chăm sóc mắt, cải thiện thị lực", ["benh-vung-mat__dien-chan-cham-soc-cac-benh-ve-mat-cai-thien-thi-luc"]),
    ("leo-mat", "Lẹo (chắp) mắt", ["benh-vung-mat__huong-dan-chua-leo-chap-mat-don-gian-dien-chan"]),
    ("u-tai-tai-diec", "Ù tai, mủ lỗ tai, tai điếc", ["benh-vung-tai__3-buoc-chua-u-mu-lo-tai-tai-diec"]),
    ("lanh-cam", "Lãnh cảm", ["bo-phan-sinh-duc__2-buoc-dien-chan-khac-phuc-lanh-cam"]),
    ("dau-bung-kinh", None, ["bo-phan-sinh-duc__3-buoc-dien-chan-chua-dau-bung-kinh"]),
    ("tac-voi-trung", "Tắc vòi trứng, u nang buồng trứng", ["bo-phan-sinh-duc__3-buoc-dien-chan-chua-tac-voi-trung", "bo-phan-sinh-duc__u-nang-buon-trung-tac-voi-trung"]),
    ("rong-kinh", None, ["bo-phan-sinh-duc__3-buoc-dien-jchaanr-chua-rong-kinh-be-kinh", "bo-phan-sinh-duc__dien-chan-khac-phuc-rong-kinh"]),
    ("yeu-sinh-ly", None, ["bo-phan-sinh-duc__4-buoc-chua-yeu-sinh-ly-liet-duong"]),
    ("u-cung", None, ["bo-phan-sinh-duc__4-buoc-dien-chan-chua-u-xo-tu-cung"]),
    ("gai-khop-goi", "Gai khớp gối", ["chan-dui-nhuong-chan-ban-chan__2-buoc-tu-chua-gai-khop-goi-bang-dien-chan"]),
    ("gai-got-chan", "Gai gót chân", ["chan-dui-nhuong-chan-ban-chan__3-cach-dien-chan-tu-chua-gai-got-chan", "chan-dui-nhuong-chan-ban-chan__5-buoc-de-chua-gai-got-chan"]),
    ("viem-than-kinh-bap-chan", "Viêm thần kinh bắp chân", ["chan-dui-nhuong-chan-ban-chan__5-buoc-dien-chan-viem-than-kinh-bap-chan"]),
    ("dau-khop-goi-thap-khop-goi", None, ["chan-dui-nhuong-chan-ban-chan__chua-dau-dau-goi-do-viem-phong-thap"]),
    ("khop-hang", "Viêm đau khớp háng", ["chan-dui-nhuong-chan-ban-chan__dien-chan-chua-viem-than-kinh-khop-hang", "chan-dui-nhuong-chan-ban-chan__tu-chua-viem-dau-khop-hang"]),
    ("tim-dap-nhanh", "Tim đập nhanh", ["he-tim-mach-tuan-hoan-mau__2-meo-don-gian-tu-chua-tim-dap-nhanh"]),
    ("viem-than-kinh-lien-suon", "Viêm thần kinh liên sườn", ["he-tim-mach-tuan-hoan-mau__3-buoc-tu-khac-phuc-viem-than-kinh-lien-suon"]),
    ("ho-hep-van-tim", "Hở, hẹp van tim", ["he-tim-mach-tuan-hoan-mau__4-buoc-dien-chan-chua-ho-hep-van-dong-mach-chu", "he-tim-mach-tuan-hoan-mau__4-buoc-tu-chua-ho-hep-van-tim"]),
    ("mo-mau", "Mỡ máu", ["he-tim-mach-tuan-hoan-mau__5-buoc-dien-chan-chua-mo-mau"]),
    ("con-cao-huyet-ap", None, ["he-tim-mach-tuan-hoan-mau__phac-do-ha-huyet-ap-cao-dot-bien"]),
    ("gai-cot-song-lung", "Gai cột sống lưng", ["lung-mong-cot-song-lung__3-buoc-bam-huyet-chua-gai-cot-song-lung"]),
    ("dau-rang-viem-loi", "Đau răng, viêm lợi", ["mieng-luoi-rang-ham__3-buoc-chua-dau-rang-viem-loi"]),
    ("sai-quai-ham", "Sái quai hàm", ["mieng-luoi-rang-ham__3-buoc-dien-chan-chua-sai-quai-ham"]),
    ("lo-mieng", "Lở miệng, nhiệt miệng", ["mieng-luoi-rang-ham__5-buoc-dien-chan-chua-lo-mieng-nhiet-mieng"]),
]

DETAIL_JUNK = ("Top 55 dụng cụ", "Giảm sốc 400k", "BÀI VIẾT LIÊN QUAN", "Bài viết liên quan", "Chia sẻ", "Bình luận", "Để lại")


def parse_detail_file(stem, valid):
    path = os.path.join(DETAIL_DIR, stem + ".txt")
    raw = unicodedata.normalize("NFC", open(path, encoding="utf-8").read())
    lines = raw.split("\n")
    title = lines[0].replace("TITLE:", "").strip()
    url = lines[1].replace("URL:", "").strip()
    body = [l.strip() for l in lines[3:] if l.strip()]
    clean = []
    for l in body:
        if any(l.startswith(j) for j in DETAIL_JUNK):
            continue
        if l.startswith("[img]") or l == title:
            continue
        clean.append(l)
    author = ""
    if clean:
        last = clean[-1]
        if len(last) <= 28 and not re.search(r"\d", last) and last[-1] not in ".:;," and not last.startswith(("-", "*", "•", "#")):
            author = clean[-1]
            clean = clean[:-1]
    blocks = []
    for l in clean:
        l = re.sub(r"\s+", " ", l).strip()
        if not l:
            continue
        if l.startswith("### "):
            blocks.append(dict(t="h3", v=_cap_first(l[4:].strip())))
            continue
        if re.match(r"^\*?\s*(Chú ý|Lưu ý|Ghi chú|Cách chữa|Cách làm|Các bước|Thực hiện|Kiêng|Cữ|Nên|Đối tượng)\b", l, re.I) and len(l) < 96 and re.search(r"[:：]\s*$", l):
            blocks.append(dict(t="h3", v=l.lstrip("* ").strip()))
            continue
        m = re.match(r"^(\d{1,2})\s*[/.)]\s*(\S.*)$", l)
        if m and not re.match(r"^\d+\s*-\s*\d", l):
            blocks.append(dict(t="step", n=int(m.group(1)), v=m.group(2)))
            continue
        if re.match(r"^[\*\-•]\s+\S", l):
            blocks.append(dict(t="li", v=re.sub(r"^[\*\-•]\s+", "", l)))
            continue
        letters = re.sub(r"[^A-Za-zÀ-ỹ]", "", l)
        if letters and letters == letters.upper() and 6 <= len(l) <= 70 and len(l.split()) <= 10:
            blocks.append(dict(t="h3", v=_cap_first(l)))
            continue
        blocks.append(dict(t="p", v=l))
    alltext = " ".join(b["v"] for b in blocks)
    pts = ids_from_text(alltext, valid)
    return dict(title=title, url=url, author=author, blocks=blocks, pts=pts)


def build_detailed(valid):
    out = []
    for key, name, files in DETAIL_MAP:
        for stem in files:
            if not os.path.exists(os.path.join(DETAIL_DIR, stem + ".txt")):
                print("  !! missing detail file", stem)
                continue
            d = parse_detail_file(stem, valid)
            out.append(dict(id=stem, cond=key, title=d["title"], author=d["author"], url=d["url"], blocks=d["blocks"], pts=d["pts"]))
    print("  detailed protocols:", len(out), "conditions targeted:", len(set(x["cond"] for x in out)))
    return out


# --------------------------------------------------------------------------- #
# 7. long-form lecture articles
# --------------------------------------------------------------------------- #
ARTICLES = [
    dict(file="mat-ngu", key="mat-ngu", title="Mất ngủ", part="Phần 8",
         groups=[("Trường hợp chung (que dò thấy đau)", [124, 34, 217, 7, 17, 127, 51, 87, 60, 3, 26, 16]),
                 ("Tâm và Tỳ yếu", [8, 60, 37, 39]),
                 ("Âm hư Hỏa vượng", [26, 61, 3, 51, 17, 7, 63, 87, 0]),
                 ("Can, Đởm đều có Hỏa nhiệt", [124, 423, 26, 41]),
                 ("Tiêu hóa không tốt", [41, 50, 19, 39, 37]),
                 ("Khỏi bệnh còn yếu", [22, 127, 19, 45, 1, 37, 50, 60, 103, 0])]),
    dict(file="nhuc-dau", key="nhuc-dau", title="Nhức đầu", part="Phần 8",
         groups=[("Gợi ý chẩn đoán bằng que dò", [124, 34, 50, 26, 8, 7, 53, 156])]),
    dict(file="cam-mao", key="cam-mao", title="Cảm mạo", part="Phần 7",
         groups=[("Cảm nóng (ấn đau, day ấn hoặc chườm đá)", [26, 3, 39, 38, 15, 143, 14, 16, 222, 29, 85, 87, 60, 275]),
                 ("Cảm lạnh (ấn đau)", [0, 17, 127, 1, 7, 37, 19, 13, 63]),
                 ("Dự phòng – dán cao buổi tối", [0, 287, 7, 127, 51])]),
    dict(file="dau-da-day-dau-bao-tu", key="dau-da-day", title="Đau dạ dày (đau bao tử)", part="Phần 12",
         groups=[("Các huyệt ấn đau khi dò", [61, 120, 3, 121, 39, 63, 19, 113, 37, 50, 45, 14, 423, 0, 124, 34, 127, 222, 16])]),
    dict(file="tang-huyet-ap", key="tang-huyet-ap", title="Tăng huyết áp", part="Phần 10",
         groups=[("Các huyệt ấn đau khi dò", [26, 65, 51, 3, 188, 173, 143, 85, 87, 39, 60, 300, 0, 14, 15, 16, 180, 100, 57]),
                 ("Day ấn nhẹ luân phiên", [14, 15, 16, 180, 61, 3, 39, 87, 51]),
                 ("Gõ nhẹ liên tục", [85, 87])]),
    dict(file="dien-chan-chua-kiet-ly", key="kiet-ly", title="Kiết lỵ", part="Phần 13",
         groups=[("Các huyệt ấn đau khi dò", [143, 19, 38, 127, 61, 50, 37, 104, 222, 63, 0, 132])]),
    dict(file="dien-chan-chua-yeu-sinh-ly-hay-suy-nhuoc-sinh-duc", key="yeu-sinh-ly",
         title="Yếu sinh lý – suy nhược sinh dục", part="Phần 15",
         groups=[("Xuất tinh sớm", [124, 34, 45, 1, 127, 22, 7, 16, 0]),
                 ("Dương nuy", [127, 19, 0, 40, 37, 7, 63, 1, 45]),
                 ("Liệt dương", [127, 19, 1, 7, 0, 17, 113, 50, 37, 300]),
                 ("Lạnh cảm", [63, 7, 113, 287])]),
]

ROMAN_RE = re.compile(r"^(I{1,3}|IV|V|VI{0,3}|IX|X)\s*[/.\-]\s*(.*)$")
LET_RE = re.compile(r"^([A-ZĐ])\s*[./]\s+(.+)$")
NUM_RE = re.compile(r"^(\d{1,2})\s*[-.)/]\s*([A-ZĐÀ-Ỹ].*)$")


def article_blocks(txt):
    lines = [l.strip() for l in txt.split("\n") if l.strip()]
    # drop the first line (book / part line) and the trailing site furniture
    blocks = []
    for i, l in enumerate(lines):
        if i == 0 and ("Bài giảng" in l or "Sách Thực hành" in l):
            continue
        if l.startswith(" - Cơ sở Khoa học") or l.startswith("[img]"):
            continue
        if l.startswith("- 12 lợi ích") or l.startswith("- 20 năm") or l.startswith("- 30 năm") \
                or l.startswith("- Ẩm thực") or l.startswith("- Bảng phân loại"):
            break
        l2 = re.sub(r"\s+", " ", l).replace("\ufeff", "").strip()
        if not l2:
            continue
        if re.match(r"^[IVX]{1,4}\s*[/.]", l2):
            blocks.append(dict(t="h2", v=l2))
        elif LET_RE.match(l2) and len(l2) < 130:
            blocks.append(dict(t="h3", v=l2))
        elif NUM_RE.match(l2) and len(l2) < 160 and not re.match(r"^\d+\s*-\s*\d", l2):
            blocks.append(dict(t="h3", v=l2))
        elif re.match(r"^[-+•*]\s+", l2) or re.match(r"^[a-z][/)]\s*", l2):
            blocks.append(dict(t="li", v=re.sub(r"^[-+•*]\s+", "", l2)))
        else:
            blocks.append(dict(t="p", v=l2))
    return blocks


def build_articles():
    out = []
    for a in ARTICLES:
        txt = read_txt(a["file"])
        blocks = article_blocks(txt)
        out.append(dict(key=a["key"], title=a["title"], sub="Bài giảng Diện Chẩn Điều khiển Liệu pháp · GS.TSKH Bùi Quốc Châu · " + a["part"],
                        blocks=blocks, pts=uniq([p for _, pts in a["groups"] for p in pts]),
                        groups=[dict(n=n, pts=pts) for n, pts in a["groups"]]))
    print("  articles:", len(out), [(a["key"], len(a["blocks"])) for a in out])
    return out


# --------------------------------------------------------------------------- #
# 8. techniques / guides / diagrams (content pages)
# --------------------------------------------------------------------------- #
def _cap_first(s):
    s = s.strip()
    if not s:
        return s
    if s == s.upper():
        s = s.lower()
    return s[0].upper() + s[1:]


def smart_blocks(paras):
    """Turn plain paragraphs from the technique pages into headings / bullets."""
    out = []
    for x in paras:
        x = x.strip()
        if not x:
            continue
        m = re.match(r"^([IVX]{1,4})\s*/\s*(.+)$", x)
        if m:
            out.append(dict(t="h3", v=re.sub(r"\s+", " ", x)))
            continue
        m = re.match(r"^(\d+)\s*[/.)]\s*([A-ZĐÀ-Ỹ][^:]{0,40}?)\s*:\s*(.*)$", x)
        if m and len(m.group(2)) <= 34 and not m.group(2).endswith(" "):
            out.append(dict(t="h3", v=_cap_first(m.group(2))))
            if m.group(3):
                out.append(dict(t="p", v=m.group(3)))
            continue
        m = re.match(r"^(\d+)\s*[/.)]\s+(.{0,60})$", x)
        if m and len(x) < 72 and not re.match(r"^\d+\s*-\s*\d", x):
            out.append(dict(t="h3", v=re.sub(r"\s+", " ", x)))
            continue
        m = re.match(r"^([A-ZĐÀ-Ỹ][A-Za-zÀ-ỹĐđ, \-/]{0,28}?)\s*:\s*(.*)$", x)
        if m and (m.group(1) == m.group(1).upper() or m.group(1).lower() in ("lưu ý", "chú ý", "chú thích", "ghi chú")):
            out.append(dict(t="h3", v=_cap_first(m.group(1))))
            if m.group(2):
                out.append(dict(t="p", v=m.group(2)))
            continue
        if re.match(r"^[-+•]\s+", x):
            out.append(dict(t="li", v=re.sub(r"^[-+•]\s+", "", x)))
            continue
        out.append(dict(t="p", v=x))
    return out


def split_paras(txt):
    out = []
    for l in txt.split("\n"):
        l = re.sub(r"\s+", " ", l).strip().replace("\ufeff", "")
        if not l or l.startswith("[img]"):
            continue
        if l.startswith(" - ") and ("Cơ sở Khoa học" in l or "12 lợi ích" in l or "20 năm" in l or "30 năm" in l
                                    or "Ẩm thực" in l or "Bảng phân loại" in l):
            break
        out.append(l)
    return out


def cut_tail(paras, markers=("Có thể bạn chưa biết", "Xem thêm:", "Top 55 dụng cụ")):
    for i, p in enumerate(paras):
        if any(p.startswith(m) for m in markers):
            return paras[:i]
    return paras


def build_techniques():
    techs = []

    # --- thu phap (chinh + phu) ---
    p = cut_tail(split_paras(read_txt("cac-thu-phap-trong-dien-chan")))
    if p and ("Bài giảng" in p[0] or "Sách Thực hành" in p[0]):
        p = p[1:]
    techs.append(dict(
        key="thu-phap", name="Thủ pháp chính & thủ pháp phụ", sub="Gạch, Ấn, Lăn, Gõ, Cào, Day, Dán cao, Hơ nóng, Chườm lạnh",
        intro="Hai thủ pháp cơ bản là GẠCH (tác động trên vùng) và ẤN (tác động trên điểm). Khi Ấn không hiệu quả, chuyển ngay sang Gạch. Các thủ pháp phụ: Lăn, Gõ, Cào, Day, Dán cao – xức dầu, Hơ nóng, Chườm lạnh.",
        blocks=smart_blocks(p)))

    # --- 4 buoc kham bệnh + kỹ thuật chữa bệnh ---
    p = cut_tail(split_paras(read_txt("dien-chan-bon-buoc-kham-benh-va-cac-ky-thuat-chua-benh")))
    if p and "Bài giảng" in p[0]:
        p = p[1:]
    techs.append(dict(
        key="bon-buoc", name="Bốn bước khám bệnh & kỹ thuật chữa bệnh",
        sub="Nhìn (Vọng chẩn) · Sờ (Thiết chẩn) · Dò sinh huyệt (Ấn chẩn) · Hỏi (Vấn chẩn)",
        intro="Trước khi chữa trị phải khám: Nhìn – Sờ – Dò sinh huyệt – Hỏi. Sau đó dùng các kỹ thuật: Lăn, Gõ, Cào, Ấn, Day, Gạch, Dán cao – xức dầu, Hơ nóng, Chườm lạnh.",
        blocks=smart_blocks(p)))

    # --- 10 kỹ thuật điều trị ---
    p = cut_tail(split_paras(read_txt("cac-ky-thuat-dieu-tri-trong-dien-chan")))
    if p and ("Bài giảng" in p[0] or "Sách Thực hành" in p[0]):
        p = p[1:]
    techs.append(dict(
        key="dieu-tri", name="Mười cách điều trị & Thập nhị huyền công",
        sub="Chữa tại chỗ, theo đồ hình, theo phác đồ đặc hiệu, theo Đông Y – Tây Y, huyền công…",
        intro="Mười cách chữa bệnh trong Diện Chẩn (từ chữa tại chỗ đau đến chữa theo huyền công) và những điều cần điều chỉnh không dùng huyệt (vận động, ăn uống, sinh hoạt…).",
        blocks=smart_blocks(p)))

    # --- 32 gian thuat ---
    p = cut_tail(split_paras(read_txt("tong-quat-ve-32-gian-thuat-dien-chan")))
    txt = " ".join(p)
    m = re.search(r"(?:^|\s)1\.\s+Chà mặt bằng khăn nóng.*?(?=\sLưu ý:|$)", txt)
    items = []
    if m:
        raw = m.group(0).strip()
        # split by " N. " where N is the running number
        idx = [mm.start() for mm in re.finditer(r"(?:^|\s)(\d{1,2})\.\s+[A-ZĐÀ-Ỹ]", raw)]
        for i, s in enumerate(idx):
            e = idx[i + 1] if i + 1 < len(idx) else len(raw)
            seg = raw[s:e].strip()
            mm = re.match(r"^(\d{1,2})\.\s+(.*)$", seg)
            if mm:
                items.append(dict(n=int(mm.group(1)), v=re.sub(r"\s+", " ", mm.group(2)).strip(" .-")))
    keep = [x for x in p if not x.startswith("*Tác giả") and not x.startswith("Vào đầu năm") and not x.startswith("Thông tin này") and not x.startswith("Ngoài ra")]
    techs.append(dict(
        key="gian-thuat", name="32 giản thuật Diện Chẩn", sub="Danh mục 33 giản thuật (bản cập nhật 2015) kèm dụng cụ",
        intro="Từ năm 2015, giáo trình Diện Chẩn nâng danh mục ĐẠI GIẢN THUẬT lên 32 giản thuật (văn bản gốc liệt kê 33 mục).",
        items=items, blocks=[dict(t="p", v=x) for x in keep if not re.match(r"^\d+\.\s", x)]))

    techs.append(dict(
        key="tung-hoanh", name="Kỹ thuật Tung Hoành Ngang Dọc", sub="Lấy sinh huyệt làm điểm tựa, gạch dọc và ngang qua điểm tựa",
        intro="Kỹ thuật do GS.TSKH Bùi Quốc Châu công bố năm 2020: dùng que dò gạch một đường từ mí tóc trán thẳng xuống cằm đi xuyên qua sinh huyệt vừa tìm thấy (3 lần), sau đó gạch ngang qua điểm tựa.",
        blocks=_tung_hoanh_blocks()))

    techs.append(dict(
        key="khong-dung-huyet", name="8 nguyên tắc điều trị không dùng huyệt", sub="Tác động tại chỗ, lân cận, đối xứng, trước sau, giao thoa, trên dưới, đồng ứng, phản chiếu",
        intro="Tám nguyên tắc tác động không cần huyệt, trích giáo trình Diện Chẩn căn bản của GS.TSKH Bùi Quốc Châu.",
        blocks=_eight_rules_blocks()))

    # --- 42 dai gian thuat (2017) ---
    f42 = os.path.join(SRC, "extra3", "benh-vung-co-vai-gay__42-dai-gian-thuat-dien-chan.txt")
    if os.path.exists(f42):
        raw = unicodedata.normalize("NFC", open(f42, encoding="utf-8").read())
        l42 = [re.sub(r"\s+", " ", x).strip() for x in raw.split("\n")]
        l42 = [x for x in l42 if x and not x.startswith(("TITLE:", "URL:", "CAT:", "Top 55", "[img]"))]
        heads, items42, intro42 = [], [], []
        cur = None
        for x in l42:
            if x.startswith("### "):
                x = x[4:].strip()
                m = re.match(r"^([A-D])\.\s*(Cụm.+)$", x)
                if m:
                    cur = dict(n=m.group(1) + ". " + m.group(2).strip(), items=[])
                    items42.append(cur)
                continue
            m = re.match(r"^([A-D])\.\s*(Cụm.+)$", x)
            if m:
                cur = dict(n=m.group(1) + ". " + m.group(2).strip(), items=[])
                items42.append(cur)
                continue
            m = re.match(r"^(\d{1,2})\s*[.)]\s*(.+)$", x)
            if m and cur is not None:
                cur["items"].append(dict(n=int(m.group(1)), v=m.group(2).strip()))
                continue
            if cur is None and len(x) > 60:
                intro42.append(x)
            elif cur is not None and not re.match(r"^\d", x) and cur["items"] and len(x) > 25 and len(x) < 400:
                cur["items"][-1]["v"] += " " + x
        total42 = sum(len(g["items"]) for g in items42)
        print("  42 gian thuat groups:", len(items42), "items:", total42)
        if total42 >= 30:
            techs.append(dict(key="gian-thuat-42", name="42 đại giản thuật (2017)", sub="Bản cập nhật khóa Diện Chẩn 143/2017 – chia 2 cụm",
                              intro=(" ".join(intro42))[:560], groups=items42, blocks=[]))

    print("  techniques:", [(t["key"], len(t.get("blocks", [])), len(t.get("items", []))) for t in techs])
    return techs


def _tung_hoanh_blocks():
    raw = unicodedata.normalize("NFC", open(os.path.join(SRC, "extra", "dienchanvietvn_grid.txt"), encoding="utf-8").read())
    lines = [re.sub(r"\s+", " ", l).strip() for l in raw.split("\n")]
    out = []
    start = next((i for i, l in enumerate(lines) if l.startswith("Kỹ thuật Tung Hoành Ngang Dọc Diện Chẩn sử dụng")), 0)
    stop = next((i for i, l in enumerate(lines) if l.startswith("Chúc tất cả được nhiều")), len(lines))
    for l in lines[start:stop]:
        if not l or len(l) < 3:
            continue
        if l in ("Facebook", "Twitter", "Google Plus", "Youtube"):
            continue
        if l.startswith("Tags:") or l == "Bùi Quốc Châu" and out and out[-1]["v"].startswith("Chúc"):
            break
        out.append(dict(t="p", v=l))
    return out


def _eight_rules_blocks():
    raw = read_txt("8-quy-tac-khong-dung-huyet")
    lines = cut_tail(split_paras(raw))
    out = []
    for l in lines:
        if l.startswith('"Đây là quy trình'):
            out.append(dict(t="p", v=l.strip('"')))
        elif re.match(r"^\d+\.\s+", l):
            out.append(dict(t="h3", v=l))
        else:
            out.append(dict(t="p", v=l))
    return out


def build_guides():
    pages = []

    # Diện Chẩn là gì
    p = cut_tail(split_paras(read_txt("dien-chan-la-gi")))
    if p and ("Bài giảng" in p[0] or "Sách Thực hành" in p[0]):
        p = p[1:]
    blocks = []
    for l in p:
        if l.startswith("### "):
            blocks.append(dict(t="h3", v=l[4:].strip()))
        else:
            blocks.append(dict(t="p", v=l))
    pages.append(dict(key="la-gi", name="Diện Chẩn là gì?", sub="Diện Chẩn – Điều khiển Liệu pháp (FACY) · GS.TSKH Bùi Quốc Châu · từ 26/3/1980", blocks=blocks))

    # 5 phương pháp & 5 nguyên tắc
    p = cut_tail(split_paras(read_txt("5-phuong-phap-5-nguyen-tac")))
    blocks = []
    for l in p:
        if l.startswith("1- Nắm vững lý thuyết") or l.startswith("Có 5 cách chữa") or l.startswith("1- Phương pháp ĐỒNG ỨNG"):
            blocks.append(dict(t="h3", v=l[:110]))
            rest = l[110:].strip() if len(l) > 110 else ""
            if rest:
                blocks.append(dict(t="p", v=rest))
        elif l.startswith("Lớp học Diện Chẩn") or l.startswith("Ví dụ"):
            blocks.append(dict(t="p", v=l.split(" ----- ")[0]))
        else:
            blocks.append(dict(t="p", v=l))
    pages.append(dict(key="nam-phuong-phap", name="5 phương pháp & 5 cách chữa", sub="Điều người ứng dụng Diện Chẩn cần nhớ", blocks=blocks))

    # 8 thuyết
    pages.append(dict(key="tam-thuyet", name="8 thuyết căn bản", sub="Phản chiếu · Biểu hiện · Phản hiện · Cục bộ · Đồng bộ · Biến dạng · Đồng ứng · Giao thoa",
                      blocks=[dict(t="p", v="Diện Chẩn được xây dựng trên nền tảng văn hoá Việt và các nguyên lý Âm Dương – Ngũ hành. GS.TSKH Bùi Quốc Châu đưa ra 8 thuyết căn bản:"),
                              dict(t="li", v="1. Thuyết Phản chiếu"),
                              dict(t="li", v="2. Thuyết Biểu hiện"),
                              dict(t="li", v="3. Thuyết Phản hiện"),
                              dict(t="li", v="4. Thuyết Cục bộ"),
                              dict(t="li", v="5. Thuyết Đồng bộ"),
                              dict(t="li", v="6. Thuyết Biến dạng"),
                              dict(t="li", v="7. Thuyết Đồng ứng"),
                              dict(t="li", v="8. Thuyết Giao thoa")]))

    # Dong ung (Ly Khoa – dienchanviet.com)
    p = cut_tail(split_paras(read_txt("dong-ung-trong-dien-chan")))
    if p and p[-1] and len(p[-1]) < 22:
        p = p[:-1]
    pages.append(dict(key="dong-ung", name="Đồng ứng trong Diện Chẩn", sub="Đồng thanh tương ứng – đồng khí tương cầu", blocks=smart_blocks(p)))
    return pages


def build_diagrams():
    out = []
    # --- noi tang ---
    t = read_txt("do-hinh-phan-chieu-noi-tang")
    pairs = []
    for l in t.split("\n"):
        if "|" in l and "Đầu mũi" in l:
            a, b = [x.strip() for x in l.split("|", 1)]
            fa, ob = numlist(a), numlist(b)
            for i in range(min(len(fa), len(ob))):
                pairs.append(dict(n=str(i + 1), face=fa[i], organ=ob[i]))
    out.append(dict(key="noi-tang", name="Đồ hình phản chiếu nội tạng", sub="Các vùng trên mặt và trên trán phản chiếu nội tạng",
                    intro="Đồ hình phản chiếu nội tạng trên mặt và trên trán: mỗi vùng trên mặt tương ứng một cơ quan nội tạng.",
                    pairs=pairs,
                    extra=[dict(name="Đồ hình phản chiếu não bộ", list=[
                        "Hai bên trán — Bán cầu đại não", "Vùng sơn căn – ấn đường — Thân não, tiểu não",
                        "Vùng trên ấn đường — Não trung gian", "Sống mũi — Tủy sống"]),
                        dict(name="Đồ hình phản chiếu hệ sinh dục nam", list=["Viền lông mày — Ống dẫn tiểu", "Ổ mắt — Bàng quang", "Nguyên lỗ mũi — Bộ phận sinh dục"]),
                        dict(name="Đồ hình phản chiếu hệ sinh dục nữ", list=["Lông mày — Vòi trứng", "Ổ mắt — Buồng trứng", "Giữa hai lông mày — Đáy tử cung", "Sống mũi — Tử cung", "Lỗ mũi — Âm hộ"]),
                        dict(name="Đồ hình phản chiếu Tim", list=[]),
                        dict(name="Đồ hình phản chiếu Thái Cực Âm Dương trên mặt", list=[])],
                    blocks=[]))

    # --- ngoai vi ---
    t = read_txt("do-hinh-phan-chieu-ngoai-vi")
    intros, am, duong = [], [], []
    lines = [re.sub(r"\s+", " ", l.replace("\xa0", " ")).strip() for l in t.split("\n")]
    expect = None
    for l in lines:
        if not l or l.startswith("[img]") or l.strip(" |") == "":
            continue
        if l.startswith(" - ") or l.startswith("- "):
            continue
        if l.startswith("Hệ thống đồ hình") or l.startswith("Nhìn trên đồ hình"):
            intros.append(l)
            continue
        if l.startswith("Đồ hình Âm"):
            expect = "am"
            continue
        if l.startswith("Đồ hình Dương"):
            expect = "duong"
            continue
        if expect and "|" in l:
            face, body = [x.strip() for x in l.split("|", 1)]
            fl = numlist(face)
            g = dict(name="Đồ hình Âm – hình người đàn bà" if expect == "am" else "Đồ hình Dương – hình người đàn ông",
                     face=fl, body=body)
            if expect == "am":
                am = g
            else:
                duong = g
            expect = None
    out.append(dict(key="ngoai-vi", name="Đồ hình phản chiếu ngoại vi", sub="Hình người Âm – Dương phản chiếu trên mặt", intro=" ".join(intros[:2]),
                    groups=[g for g in (am, duong) if g], blocks=[],
                    others=["Đồ hình phản chiếu bàn tay mở & bàn tay nắm", "Đồ hình phản chiếu bàn chân", "Đồ hình phản chiếu hai lỗ tai",
                            "Đồ hình phản chiếu tay, chân, mắt, mũi, lưỡi", "Đồ hình phản chiếu ngoại vi cơ thể trên da đầu",
                            "Đồ hình Rodin & phản chiếu cơ thể nhìn nghiêng"]))

    # --- 32 do hinh (danh muc tu dienchanviet.vn/tra-huyet) ---
    names = []
    tf = os.path.join(SRC, "extra2", "tra-huyet.txt")
    if os.path.exists(tf):
        raw = open(tf, encoding="utf-8").read()
        k = raw.find("Đồ hình\n")
        if k >= 0:
            for l in raw[k:].split("\n"):
                l = l.strip()
                if re.match(r"^\d+(?:-\d+)?\.\s+", l) and len(l) < 110:
                    names.append(l)
        # dedupe keep order
        seen, un = set(), []
        for n in names:
            if n not in seen:
                seen.add(n)
                un.append(n)
        names = un
    out.append(dict(key="danh-muc", name="32 đồ hình phản chiếu", sub="Danh mục đồ hình theo Diện Chẩn Bùi Quốc Châu", intro="Danh mục 32 đồ hình phản chiếu (tên đồ hình).", items=names, blocks=[]))

    # --- 6 vung bach huyet ---
    p = cut_tail(split_paras(read_txt("sau-vung-phan-chieu-he-bach-huyet")))
    if p and "Sách Thực hành" in p[0]:
        p = p[1:]
    regions = [x for x in p if x.startswith("Vùng ")]
    rest = [x for x in p if not x.startswith("Vùng ")]
    out.append(dict(key="bach-huyet", name="6 vùng phản chiếu hệ bạch huyết", sub="Gạch 6 vùng phản chiếu – hỗ trợ điều trị",
                    intro="Theo thuyết Phản chiếu của Diện Chẩn, hệ Bạch huyết phản chiếu trên gương mặt trong 6 khu vực. Tác động trên 6 vùng này nghĩa là tác động đến toàn bộ hệ Bạch huyết.",
                    items=regions, blocks=[dict(t="p", v=x) for x in rest]))

    # --- nao bo ---
    out.append(dict(key="nao-bo", name="Đồ hình phản chiếu não bộ", sub="Hai bên trán, sơn căn – ấn đường, trên ấn đường và sống mũi",
                    intro="Bốn vùng trên trán – ấn đường – sống mũi phản chiếu não bộ và tủy sống.",
                    pairs=[dict(n="1", face="Hai bên trán", organ="Bán cầu đại não"),
                           dict(n="2", face="Vùng sơn căn – ấn đường", organ="Thân não, tiểu não"),
                           dict(n="3", face="Vùng trên ấn đường", organ="Não trung gian"),
                           dict(n="4", face="Sống mũi", organ="Tủy sống")], blocks=[]))

    # --- sinh duc nam / nu ---
    out.append(dict(key="sinh-duc", name="Đồ hình hệ sinh dục nam & nữ", sub="Lông mày, ổ mắt, sống mũi, lỗ mũi phản chiếu cơ quan sinh dục",
                    intro="Đồ hình phản chiếu hệ thống sinh dục nam và nữ trên mặt.",
                    groups=[dict(name="Nam", face=["Viền lông mày", "Ổ mắt", "Nguyên lỗ mũi"],
                                 body="Ống dẫn tiểu · Bàng quang · Bộ phận sinh dục"),
                            dict(name="Nữ", face=["Lông mày", "Ổ mắt", "Giữa hai lông mày", "Sống mũi", "Lỗ mũi"],
                                 body="Vòi trứng · Buồng trứng · Đáy tử cung · Tử cung · Âm hộ")], blocks=[]))

    # --- dong ung ---
    out.append(dict(key="dong-ung", name="Đồ hình đồng ứng", sub="Đồng thanh tương ứng – đồng khí tương cầu: bàn tay, ngón tay và các bộ phận tương ứng",
                    intro="Thân thể có nhiều bộ phận có tính chất và hình dáng tương tự nhau (sống mũi – sống lưng, cổ tay – cổ họng, bàn tay – bàn chân…). Từ nguyên lý Đồng ứng, GS.TSKH Bùi Quốc Châu xây dựng một kỹ thuật chữa bệnh không dùng thuốc: tác động lên bộ phận này để điều chỉnh bộ phận tương ứng.",
                    corr=[
                        dict(a="Sống mũi", b="Sống lưng", note="Đau thắt lưng: tác động đầu mũi / sống mũi (thử nghiệm đầu tiên ngày 26/3/1980); đau lưng có thể gạch sống mũi, mang tai."),
                        dict(a="Cổ tay", b="Cổ họng", note="Đồng âm trong tiếng Việt: cùng là “cổ”."),
                        dict(a="Bàn tay", b="Bàn chân", note="Đồng hình – đồng âm: cùng là “bàn”."),
                        dict(a="Đầu ngón tay", b="Đầu", note="Đau đầu: ấn sinh huyệt hoặc hơ ngải cứu ở đầu các ngón tay (thường dùng ngón giữa)."),
                        dict(a="Các khớp ngón tay", b="Khớp vai & khớp gối", note="Đau vai, đau khớp gối: tác động vào các khớp ngón tay."),
                        dict(a="Bàn tay úp", b="Não bộ", note="Hơ ngải cứu trên lưng bàn tay có tác dụng tốt đến tuần hoàn máu não."),
                        dict(a="Nắm tay giơ ngón cái", b="Trái tim", note="Mở ra – nắm lại bàn tay tác động tốt đến nhịp tim, hỗ trợ hạ huyết áp."),
                        dict(a="Hai tai", b="Thận", note="Muốn làm ấm Thận thì chà xát hai tai (đồng hình)."),
                        dict(a="Ngón chân cái", b="Đầu – cổ họng", note="Đau họng: ấn điểm đau dưới khớp ngón chân cái cho đến khi hết đau."),
                        dict(a="Đầu ngón tay giữa", b="Đỉnh đầu", note="Đau trên đỉnh đầu: ấn đầu ngón tay giữa."),
                        dict(a="Các “sống” trên cơ thể (sống mũi, sống tay, sống chân, sống đầu, sống trán…)", b="Cột sống lưng", note="Đồng âm: cạo, gõ dọc các “sống” để chữa đau lưng, đau cột sống."),
                    ], blocks=[]))
    print("  diagrams:", [(d["key"], len(d.get("pairs", d.get("items", d.get("corr", []))))) for d in out])
    return out


# --------------------------------------------------------------------------- #
# 9. main
# --------------------------------------------------------------------------- #
def main():
    print("== parse register")
    rows = parse_register()
    valid = set(r["id"] for r in rows)

    print("== classify")
    classify = parse_classify()
    for g in classify["parts"]:
        for it in g["items"]:
            valid.update(it["pts"])
    for it in classify["effects"] + classify["sensations"]:
        valid.update(it["pts"])

    print("== locate & grid")
    loc, lm, rows_def, cols_def = parse_locate()

    print("== protocols")
    defi = parse_definite(valid)
    p52 = parse_52(valid)
    vand = parse_vand(valid)
    for it in defi:
        for v in it["variants"]:
            valid.update(v["pts"])
    for it in p52:
        valid.update(it["pts"])
    for it in vand:
        valid.update(it["pts"])
    for a in ARTICLES:
        for _, g in a["groups"]:
            valid.update(g)

    print("== conditions")
    conds = build_conditions(defi, p52, vand, classify)

    print("== articles")
    arts = build_articles()

    # attach articles to conditions
    for a in arts:
        c = next((c for c in conds if c["key"] == a["key"]), None)
        if c:
            c["article"] = a["key"]
            if c["name"] != a["title"]:
                if c["name"] not in c["alt"]:
                    c["alt"].append(c["name"])
                c["name"] = a["title"]
        else:
            conds.append(dict(key=a["key"], name=a["title"], alt=[], groups=[], notes=[], letter=strip_acc(a["title"])[0].upper(), article=a["key"]))
    conds.sort(key=lambda c: strip_acc(c["name"]).lower())

    print("== detailed protocols")
    details = build_detailed(valid)
    by_key = {c["key"]: c for c in conds}
    detail_names = {k: nm for k, nm, _ in DETAIL_MAP}
    for d in details:
        c = by_key.get(d["cond"])
        if c is None:
            nm = detail_names.get(d["cond"]) or d["title"]
            c = dict(key=d["cond"], name=nm, alt=[], groups=[], notes=[], letter=nm.strip()[:1].upper() or "#")
            conds.append(c)
            by_key[d["cond"]] = c
        c.setdefault("details", []).append(d["id"])
    # merge detail point ids into the condition key set (for nothing else than completeness)
    conds.sort(key=lambda c: strip_acc(c["name"]).lower())

    # attach see-also
    for c in conds:
        rel = RELATED.get(c["key"])
        if rel:
            c["see"] = rel

    print("== points geometry")
    main_ids = set()
    for g in classify["parts"]:
        for it in g["items"]:
            main_ids.update(it["main"])
    for it in classify["effects"] + classify["sensations"]:
        main_ids.update(it["main"])

    # build raw placements then resolve collisions
    points = []
    placements = []  # (id, side, x, y)
    for r in rows:
        pid = r["id"]
        rr = parse_row(r["row"])
        cc = parse_col(r["col"])
        if not rr or not cc:
            print("  !! cannot parse row/col", r)
            continue
        rm = (rr[0] + rr[1]) / 2.0
        y = ROW_Y0 + rm * ROW_DY
        s = derive_side(r["desc"]) if r["side"] == "front" else "S"
        if r["side"] == "front":
            c0, c1, _ = cc
            dx0, dx1 = FRONT_DX.get(c0), FRONT_DX.get(c1)
            if dx0 is None or dx1 is None:
                print("  !! unknown front col", r)
                continue
            dx = (dx0 + dx1) / 2.0
            hw = half_width(rm)
            xs = []
            if dx == 0:
                xs = [float(CX)]
            elif s == "B":
                xs = [CX + dx, CX - dx]
            elif s == "L":
                xs = [CX + dx]
            else:  # R -> viewer left
                xs = [CX - dx]
            xs = [CX + (v - CX) * min(1.0, (hw + 2) / dx) if dx > 0 else v for v in xs]
            # clamp within silhouette
            xs = [min(max(v, CX - hw - 4), CX + hw + 4) for v in xs]
            for x in xs:
                placements.append([pid, "front", x, y])
            zone = front_zone(rm, dx)
        else:
            c0, c1, tai = cc
            if tai:
                x = SIDE_X["Tai"]
            else:
                x0, x1 = SIDE_X.get(c0), SIDE_X.get(c1)
                if x0 is None or x1 is None:
                    print("  !! unknown side col", r)
                    continue
                x = (x0 + x1) / 2.0
            placements.append([pid, "side", x, y])
            zone = "tai" if (tai or (cc[0] in ("P", "Q") or cc[1] in ("P", "Q"))) else "ben-mat"
        points.append(dict(id=pid, side=r["side"], row=r["row"], col=r["col"], desc=r["desc"],
                           loc=loc.get(pid, ""), lm=lm.get(pid, ""), zone=zone, main=pid in main_ids))

    # collision relax: group placements that are close, spread them on a tiny circle
    def relax(pl, min_d, radius_step=6.0):
        n = len(pl)
        used = [False] * n
        for i in range(n):
            if used[i]:
                continue
            group = [i]
            used[i] = True
            for j in range(i + 1, n):
                if not used[j] and pl[j][1] == pl[i][1] and abs(pl[j][2] - pl[i][2]) < min_d and abs(pl[j][3] - pl[i][3]) < min_d:
                    used[j] = True
                    group.append(j)
            if len(group) == 1:
                continue
            # keep centroid, spread
            gx = sum(pl[k][2] for k in group) / len(group)
            gy = sum(pl[k][3] for k in group) / len(group)
            m = len(group)
            if max(pl[k][2] for k in group) - min(pl[k][2] for k in group) < 0.01:
                # points on the same vertical line (e.g. midline) -> spread vertically
                for t, k in enumerate(group):
                    pl[k][3] = round(gy + (t - (m - 1) / 2.0) * 9.5, 1)
                continue
            r = max(4.0, 5.0 + 2.2 * (m - 2)) if m > 2 else 3.2
            start = (group[0] % 7) * 0.6
            for t, k in enumerate(group):
                ang = start + t * (2 * 3.14159265 / m)
                # keep the first point at centroid for singles to limit drift
                pl[k][2] = round(gx + r * __import__("math").cos(ang), 1)
                pl[k][3] = round(gy + r * __import__("math").sin(ang), 1)

    relax(placements, 9.5)

    by_id = {}
    for pid, side, x, y in placements:
        by_id.setdefault(pid, {}).setdefault(side, []).append((round(x, 1), round(y, 1)))

    out_points = []
    for p in points:
        pos = by_id.get(p["id"], {})
        p["xs"] = pos.get("front", [])       # list of [x,y]
        p["ps"] = pos.get("side", [])
        if p["xs"] or p["ps"]:
            first = (p["xs"] or p["ps"])[0]
            p["x"], p["y"] = first
        else:
            p["x"], p["y"] = None, None
        out_points.append(p)

    table_ids = set(p["id"] for p in points)
    ref_only = sorted(valid - table_ids)
    print("  points:", len(out_points), "placements:", len(placements), "referenced-only ids:", len(ref_only), ref_only)
    for pid in ref_only:
        out_points.append(dict(id=pid, side=None, row="", col="", desc="", loc="", lm="", zone="khac",
                               main=pid in main_ids, xs=[], ps=[], x=None, y=None, ref=True))
    out_points.sort(key=lambda p: p["id"])

    # conditions index: which conditions use each point
    dmap = {d["id"]: d for d in details}
    use = {}
    for c in conds:
        ids = set()
        for g in c["groups"]:
            for v in g["variants"]:
                ids.update(v["pts"])
        for did in c.get("details", []):
            ids.update(dmap[did]["pts"])
        c["npts"] = len(ids)
        for pid in ids:
            use.setdefault(pid, []).append(c["key"])

    techs = build_techniques()
    diagrams = build_diagrams()
    guides = build_guides()

    meta = dict(
        source=SOURCE_NOTE,
        sourceUrl="https://dienchanviet.com/",
        built="2026-12-30",
        counts=dict(
            points=sum(1 for p in out_points if not p.get("ref")),
            front=sum(1 for p in out_points if p["side"] == "front"),
            side=sum(1 for p in out_points if p["side"] == "side"),
            refOnly=len(ref_only),
            main=sum(1 for p in out_points if p.get("main")),
            conditions=len(conds),
            articles=len(arts),
            detailed=len(details),
            detailConditions=len(set(d["cond"] for d in details)),
            diagrams=len(diagrams),
            techniques=len(techs),
            guides=len(guides),
            partGroups=len(classify["parts"]),
            parts=sum(len(g["items"]) for g in classify["parts"]),
            effects=len(classify["effects"]),
            sensations=len(classify["sensations"]),
        ),
        refOnly=ref_only,
        zones=[
            dict(k="tran", n="Trán"), dict(k="may-mat", n="Mày & mắt"), dict(k="song-mui", n="Sống mũi"),
            dict(k="mui", n="Mũi & cánh mũi"), dict(k="ma", n="Má & gò má"), dict(k="mieng", n="Nhân trung & miệng"),
            dict(k="cam", n="Cằm"), dict(k="thaiduong", n="Thái dương"), dict(k="goc-ham", n="Góc hàm"),
            dict(k="ben-mat", n="Bên mặt"), dict(k="tai", n="Tai & vùng tai"), dict(k="khac", n="Khác"),
        ],
        grid=dict(
            rowY0=ROW_Y0, rowDy=ROW_DY, cx=CX,
            rowLabels=["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"],
            colLabels=["O", "A", "B", "C", "D", "E", "G", "H", "K", "L", "M", "N", "P", "Q"],
            rows=rows_def, cols=cols_def,
        ),
    )

    write_js("points.js", "points", out_points)
    write_js("classify.js", "classify", classify)
    write_js("conditions.js", "conditions", conds)
    write_js("articles.js", "articles", arts)
    write_js("detail.js", "detailed", details)
    write_js("content.js", "techniques", techs)
    write_js("diagrams.js", "diagrams", diagrams)
    write_js("guides.js", "guides", guides)
    write_js("meta.js", "meta", meta)

    # also an index of which conditions use each point (for point pages)
    write_js("uses.js", "uses", use)

    # debug dump
    dbg = os.path.join(ROOT, "tools", "_build")
    os.makedirs(dbg, exist_ok=True)
    with open(os.path.join(dbg, "summary.json"), "w", encoding="utf-8") as f:
        json.dump(dict(meta=meta, conditionKeys=[(c["key"], c["name"], [g["src"] for g in c["groups"]]) for c in conds]), f, ensure_ascii=False, indent=1)
    print("done. counts:", meta["counts"])


def front_zone(rm, cm):
    if rm < 3.5:
        return "tran" if cm <= 135 else "thaiduong"
    if rm < 5.3:
        return "may-mat" if cm <= 132 else "thaiduong"
    if rm < 8.6:
        if cm <= 12:
            return "song-mui"
        if cm <= 50:
            return "mui"
        if cm <= 132:
            return "ma"
        return "thaiduong"
    if rm < 10.5:
        return "mieng" if cm <= 132 else "ma"
    return "cam" if cm <= 132 else "goc-ham"


if __name__ == "__main__":
    main()
