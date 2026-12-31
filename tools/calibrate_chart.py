"""Calibrate the official Diện Chẩn charts (dienchanviet.com) and render a
debug overlay so the synthetic grid coordinates can be replaced by positions
on the real printed chart.

Run:  python tools/calibrate_chart.py
Out:  data/chart.js   (lattice + warp tables used by the site)
      sources/charts/_debug_front.png / _debug_side.png
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---------------------------------------------------------------- lattice
# pixel positions measured on the official charts (700x879 / 703x848 scans)
FRONT = {
    "src": "charts/front.jpg", "w": 700, "h": 879, "scale": 2,
    "rows": [155, 203, 251, 300, 349, 393, 442, 490, 536, 591, 645, 696, 752],
    "cx": 323.5,
    "cols": {  # offset in px from the centre line (column O)
        "O": 0.0, "A": 7.5, "B": 20.0, "C": 41.5, "D": 57.0, "E": 85.0,
        "G": 111.5, "H": 138.0, "K": 166.0, "L": 195.5, "M": 224.5, "N": 253.5,
    },
}
SIDE = {
    "src": "charts/side.jpg", "w": 703, "h": 848, "scale": 2,
    "rows": [144, 191, 238, 288, 338, 381, 429, 478, 525, 579, 629, 684, 740],
    "cols": {"K": 228.0, "L": 248.0, "M": 282.0, "N": 317.0, "P": 415.0, "Q": 477.0},
    "tai": 356.0,   # second N line = ear canal on the profile chart
}
ROMAN = {"O": 0, "0": 0, "I": 1, "II": 2, "III": 3, "IV": 4, "V": 5, "VI": 6,
         "VII": 7, "VIII": 8, "IX": 9, "X": 10, "XI": 11, "XII": 12}

# positions read by hand where the printed dot merges with a line or a number
OVERRIDES = {
    10: ("side", 348.0, 547.0),
    57: ("side", 472.0, 421.0),
    139: ("side", 505.0, 301.0),
    170: ("side", 462.0, 460.0),
    567: ("side", 480.0, 240.0),   # the source table lists it as front/Q, the chart prints it on the profile
}


def parse_row(s):
    s = (s or "").replace(" ", "").upper()
    if not s:
        return None
    parts = [p for p in s.split("-") if p]
    vals = [ROMAN.get(p) for p in parts]
    vals = [v for v in vals if v is not None]
    return sum(vals) / len(vals) if vals else None


def parse_col(s, side):
    s = (s or "").replace(" ", "")
    if not s:
        return None
    cols = FRONT["cols"] if side == "front" else SIDE["cols"]
    if s.lower() == "tai":
        return SIDE["tai"] if side == "side" else None
    parts = [p.upper() for p in s.split("-") if p]
    vals = [cols.get(p) for p in parts]
    vals = [v for v in vals if v is not None]
    return sum(vals) / len(vals) if vals else None


def y_for_row(side, row):
    rows = FRONT["rows"] if side == "front" else SIDE["rows"]
    if row is None:
        return None
    i = int(row)
    f = row - i
    if i >= len(rows) - 1:
        return rows[-1] + (row - (len(rows) - 1)) * (rows[-1] - rows[-2])
    return rows[i] + f * (rows[i + 1] - rows[i])


def x_for_col(side, off):
    if off is None:
        return None
    if side == "front":
        return FRONT["cx"] + off
    return off


def chart_pos(side, col, row):
    x = x_for_col(side, parse_col(col, side))
    y = y_for_row(side, parse_row(row))
    if x is None or y is None:
        return None
    return [round(x, 1), round(y, 1)]


# ---------------------------------------------------------------- points
def load_points():
    raw = open(os.path.join(ROOT, "data", "points.js"), encoding="utf-8").read()
    return json.loads(raw[raw.index("["):raw.rindex("]") + 1])


def points_on_chart(points):
    out = []
    for p in points:
        side = p.get("side")
        if side not in ("front", "side"):
            continue
        pos = chart_pos(side, p.get("col"), p.get("row"))
        if p["id"] in OVERRIDES:
            side, x, y = OVERRIDES[p["id"]]
            pos = [x, y]
        if not pos:
            continue
        sp = {"id": p["id"], "side": side, "x": pos[0], "y": pos[1]}
        # bilateral front points: the chart prints one side, mirror the other
        if side == "front" and len(p.get("xs") or []) > 1:
            d = abs(pos[0] - FRONT["cx"])
            sp["pair"] = [round(FRONT["cx"] + d, 1), round(FRONT["cx"] - d, 1)]
        out.append(sp)
    return out


# ---------------------------------------------------------------- dot detection
def detect_dots(path, w, h):
    """Find the small filled blue dots the charts print next to every point."""
    from collections import deque

    im = Image.open(path).convert("RGB")
    if im.size != (w, h):
        im = im.resize((w, h), Image.LANCZOS)
    a = im.load()
    mask = bytearray(w * h)
    for y in range(h):
        for x in range(w):
            r, g, b = a[x, y]
            if b > r + 10 and r + g + b < 430 and b > 45:
                mask[y * w + x] = 1

    seen = bytearray(w * h)
    dots = []
    for y in range(h):
        for x in range(w):
            i = y * w + x
            if not mask[i] or seen[i]:
                continue
            q = deque([i])
            seen[i] = 1
            pts = []
            while q:
                j = q.popleft()
                jy, jx = divmod(j, w)
                pts.append((jx, jy))
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        nx, ny = jx + dx, jy + dy
                        if 0 <= nx < w and 0 <= ny < h:
                            k = ny * w + nx
                            if mask[k] and not seen[k]:
                                seen[k] = 1
                                q.append(k)
            n = len(pts)
            if not (14 <= n <= 90):
                continue
            xs = [p[0] for p in pts]
            ys = [p[1] for p in pts]
            bw = max(xs) - min(xs) + 1
            bh = max(ys) - min(ys) + 1
            if not (4 <= bw <= 10 and 4 <= bh <= 10):
                continue
            if not (0.55 <= bw / bh <= 1.8):
                continue
            if n / float(bw * bh) < 0.5:
                continue
            dots.append((sum(xs) / n, sum(ys) / n))
    return dots


def snap(pts, dots, side, radius):
    """Move each mapped point onto the closest printed dot, keeping the
    calibrated position as the prior."""
    pool = [d for d in dots]
    snapped = 0
    for p in pts:
        if p["side"] != side:
            continue
        best = None
        bd = radius
        for d in pool:
            dist = ((d[0] - p["x"]) ** 2 + (d[1] - p["y"]) ** 2) ** 0.5
            if dist < bd:
                bd = dist
                best = d
        if best:
            p["_map"] = (p["x"], p["y"])
            p["x"] = round(best[0], 1)
            p["y"] = round(best[1], 1)
            snapped += 1
    return snapped


def drift_pass(pts, dots, side, radius):
    """Points the first pass could not place get the median offset of their
    already-snapped neighbours, then one more snap attempt."""
    got = [p for p in pts if p["side"] == side and "_map" in p]
    todo = [p for p in pts if p["side"] == side and "_map" not in p]
    if not got or not todo:
        return 0
    n = 0
    for p in todo:
        near = sorted(got, key=lambda q: (q["_map"][0] - p["x"]) ** 2 + (q["_map"][1] - p["y"]) ** 2)[:6]
        dx = sorted(q["x"] - q["_map"][0] for q in near)[len(near) // 2]
        dy = sorted(q["y"] - q["_map"][1] for q in near)[len(near) // 2]
        px, py = p["x"] + dx, p["y"] + dy
        best, bd = None, radius
        for d in dots:
            dist = ((d[0] - px) ** 2 + (d[1] - py) ** 2) ** 0.5
            if dist < bd:
                bd, best = dist, d
        if best:
            p["_map"] = (px, py)
            p["x"], p["y"] = round(best[0], 1), round(best[1], 1)
            n += 1
    return n


# ---------------------------------------------------------------- debug image
def debug(side, cfg, pts, path):
    img = Image.open(os.path.join(ROOT, cfg["src"]))
    s = cfg["scale"]
    img = img.convert("RGB").resize((cfg["w"] * s, cfg["h"] * s), Image.LANCZOS)
    d = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype("arial.ttf", 13 * s)
    except Exception:
        font = ImageFont.load_default()
    for p in pts:
        if p["side"] != side:
            continue
        xs = [p["x"]] + ([p["pair"][1]] if p.get("pair") else [])
        for x in xs:
            X, Y = x * s, p["y"] * s
            r = 4 * s
            d.ellipse([X - r, Y - r, X + r, Y + r], outline=(220, 0, 0), width=2 * s // 2 or 1)
            d.text((X + 6 * s, Y - 8 * s), str(p["id"]), fill=(0, 140, 0), font=font)
    img.save(path)
    print("wrote", path)


def main():
    pts = points_on_chart(load_points())
    for side, cfg in (("front", FRONT), ("side", SIDE)):
        dots = detect_dots(os.path.join(ROOT, cfg["src"]), cfg["w"], cfg["h"])
        print(side, "dots detected:", len(dots))
        n = snap(pts, dots, side, 26)
        n2 = drift_pass(pts, dots, side, 20)
        print(side, "snapped:", n, "+ drift:", n2)
    # hand fixes read off the printed charts (ink merged with a line / number)
    for pid, (side, x, y) in OVERRIDES.items():
        for p in pts:
            if p["id"] == pid:
                p["side"], p["x"], p["y"] = side, x, y
    for side, cfg in (("front", FRONT), ("side", SIDE)):
        debug(side, cfg, pts, os.path.join(ROOT, "sources", "charts", "_debug_%s.png" % side))

    for p in pts:
        p.pop("_map", None)
    data = {
        "front": {k: FRONT[k] for k in ("src", "w", "h", "scale", "rows", "cx", "cols")},
        "side": {k: SIDE[k] for k in ("src", "w", "h", "scale", "rows", "cols", "tai")},
        "pts": pts,
    }
    out = os.path.join(ROOT, "data", "chart.js")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write("window.DC = window.DC || {};\n")
        f.write("DC.chart = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("wrote", out, "points:", len(pts))
    missing = [p["id"] for p in load_points()
               if p.get("side") in ("front", "side") and not chart_pos(p["side"], p.get("col"), p.get("row"))]
    if missing:
        print("no chart position for:", missing[:20], "..." if len(missing) > 20 else "")


if __name__ == "__main__":
    main()
