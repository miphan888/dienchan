/* Diện Chẩn — chart mapping.

   The point positions come from the official "Đồ hình huyệt Diện Chẩn"
   charts published by dienchanviet.com (GS.TSKH Bùi Quốc Châu): every point of
   data/chart.js was calibrated on the printed chart and then snapped onto the
   blue dot the chart itself prints for that number (tools/calibrate_chart.py).

   This file also warps the old schematic 640×840 grid (used by the diagram
   artwork in art.js) onto the printed chart, so the reflection zones land on
   the same face the points live on. */
(function () {
  'use strict';

  var C = (window.DC && window.DC.chart) || null;
  if (!C) return;

  // the schematic grid the diagram shapes were authored on
  var GF = {
    rowY0: 84, rowDy: 52, cx: 320,
    frontDx: { O: 0, A: 7, B: 17, C: 30, D: 42, E: 56, G: 72, H: 88, K: 106, L: 122, M: 140, N: 158 },
    sideX: { L: 104, M: 146, N: 176, P: 208, Q: 242 }
  };

  // schematic dx -> distance from the centre line on the printed chart
  var FRONT_X = [[0, 0], [7, 7.5], [17, 20], [30, 41.5], [42, 57], [56, 85],
    [72, 111.5], [88, 138], [106, 166], [122, 195.5], [140, 224.5], [158, 253.5]];
  var SIDE_X = [[104, 248], [146, 282], [176, 317], [208, 415], [242, 477]];

  function lerp(tbl, v) {
    var n = tbl.length;
    if (v <= tbl[0][0]) {
      var a0 = tbl[0], a1 = tbl[1];
      return a0[1] + (v - a0[0]) * (a1[1] - a0[1]) / (a1[0] - a0[0]);
    }
    for (var i = 0; i < n - 1; i++) {
      var p = tbl[i], q = tbl[i + 1];
      if (v <= q[0]) return p[1] + (v - p[0]) * (q[1] - p[1]) / (q[0] - p[0]);
    }
    var l0 = tbl[n - 2], l1 = tbl[n - 1];
    return l1[1] + (v - l1[0]) * (l1[1] - l0[1]) / (l1[0] - l0[0]);
  }

  function rowY(rows, y) {
    var r = (y - GF.rowY0) / GF.rowDy;
    var i = Math.floor(r), f = r - i;
    if (i < 0) return rows[0] + r * (rows[1] - rows[0]);
    if (i >= rows.length - 1) return rows[rows.length - 1] + (r - (rows.length - 1)) * (rows[rows.length - 1] - rows[rows.length - 2]);
    return rows[i] + f * (rows[i + 1] - rows[i]);
  }

  function warpFront(x, y) {
    var dx = x - GF.cx, s = dx < 0 ? -1 : 1;
    return [C.front.cx + s * lerp(FRONT_X, Math.abs(dx)), rowY(C.front.rows, y)];
  }
  function warpSide(x, y) {
    return [lerp(SIDE_X, x), rowY(C.side.rows, y)];
  }
  function warp(side, x, y) { return side === 'side' ? warpSide(x, y) : warpFront(x, y); }

  // id -> { front:[x,y], side:[x,y] }
  var POS = {};
  C.pts.forEach(function (p) {
    var cur = POS[p.id] || (POS[p.id] = {});
    cur[p.side] = [p.x, p.y];
  });

  // the chart prints the numbers itself; the app only needs the geometry
  window.DC_CHART = {
    front: C.front,
    side: C.side,
    grid: GF,
    pos: POS,
    of: function (side) { return side === 'side' ? C.side : C.front; },
    at: function (id, side) {
      var rec = POS[id];
      if (!rec) return null;
      if (rec[side]) return rec[side];
      var other = rec[side === 'front' ? 'side' : 'front'];
      return other || null;
    },
    sideOf: function (id) {
      var rec = POS[id];
      if (!rec) return null;
      return rec.front ? 'front' : rec.side ? 'side' : null;
    },
    img: function (side) {
      var cf = side === 'side' ? C.side : C.front;
      return '<image class="chart-img" href="' + cf.src + '" x="0" y="0" width="' + cf.w + '" height="' + cf.h +
        '" preserveAspectRatio="none" aria-hidden="true"/>';
    },
    warp: warp,
    warpFront: warpFront,
    warpSide: warpSide,
    mirrorX: function (x) { return 2 * C.front.cx - x; }
  };
})();
