/* Diện Chẩn — Sổ tay huyệt diện chẩn & phác đồ (vanilla JS, offline) */
(function () {
  'use strict';

  // ------------------------------------------------------------------ data
  var P = window.DC.points, CL = DC.classify, CD = DC.conditions, ART = DC.articles || [],
      TEC = DC.techniques || [], DIA = DC.diagrams || [], GUI = DC.guides || [], META = DC.meta, USES = DC.uses || {};
  var byId = {}, condByKey = {}, artByKey = {}, tecByKey = {}, diaByKey = {}, guiByKey = {}, partByKey = {};
  P.forEach(function (p) { byId[p.id] = p; });
  CD.forEach(function (c) { condByKey[c.key] = c; });
  ART.forEach(function (a) { artByKey[a.key] = a; });
  TEC.forEach(function (t) { tecByKey[t.key] = t; });
  DIA.forEach(function (d) { diaByKey[d.key] = d; });
  GUI.forEach(function (g) { guiByKey[g.key] = g; });
  var PTABLE = P.filter(function (p) { return !p.ref; });
  var zones = META.zones, zoneName = {};
  zones.forEach(function (z) { zoneName[z.k] = z.n; });
  var GF = DC_FACE.grid;

  // ------------------------------------------------------------------ utils
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) {
    return String(s || '').replace(/đ/g, 'd').replace(/Đ/g, 'D').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function uniq(a) { var o = [], s = {}; a.forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }
  function cls(a) { return a ? ' ' + a : ''; }
  function ic(name, c) { return '<svg class="ic' + cls(c) + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[name] || '') + '</svg>'; }

  var IC = {
    search: '<circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.6 4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    back: '<path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    sun: '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    moon: '<path d="M20.5 14.6A8.6 8.6 0 1 1 9.4 3.5a7 7 0 0 0 11.1 11.1Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
    map: '<path d="M12 21s6.8-6.2 6.8-11.3A6.8 6.8 0 0 0 5.2 9.7C5.2 14.8 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="9.6" r="2.5" fill="currentColor"/>',
    pin: '<path d="M12 21s6.8-6.2 6.8-11.3A6.8 6.8 0 0 0 5.2 9.7C5.2 14.8 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="9.6" r="2.5" fill="currentColor"/>',
    huyet: '<circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    book: '<rect x="4.5" y="3.6" width="15" height="16.8" rx="3.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8.6 8.4h6.8M8.6 12h6.8M8.6 15.6h4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    tool: '<path d="m14.6 4.6 4.8 4.8-9.6 9.6H5v-4.8l9.6-9.6Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="m12.2 7 4.8 4.8" stroke="currentColor" stroke-width="1.8"/>',
    info: '<circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 11v5.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.25" fill="currentColor"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 9.4h16M4 14.6h16M9.4 4v16M14.6 4v16" stroke="currentColor" stroke-width="1.6"/>',
    nums: '<path d="M9.4 4.5 7.6 19.5M16.4 4.5l-1.8 15M4.6 9h15.4M4 15h15.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    flip: '<path d="M4.5 8.2h14l-3.2-3.2M19.5 15.8h-14l3.2 3.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
    minus: '<path d="M5 12h14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
    fit: '<path d="M4.5 9.5v-5h5M19.5 9.5v-5h-5M4.5 14.5v5h5M19.5 14.5v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
    chev: '<path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    shield: '<path d="M12 21c4.6-2.2 6.6-5.4 6.6-9.6V6.2L12 3.4 5.4 6.2v5.2C5.4 15.6 7.4 18.8 12 21Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 12 2.2 2.2L15 10" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    layers: '<path d="m12 3.6 8.6 4.6L12 12.8 3.4 8.2 12 3.6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m3.8 12.2 8.2 4.4 8.2-4.4M3.8 16l8.2 4.4 8.2-4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
  };

  var LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="url(#lg)"/><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d23a2a"/><stop offset="1" stop-color="#9e1f14"/></linearGradient></defs><circle cx="20" cy="17.2" r="7.4" fill="none" stroke="#fff" stroke-width="1.7" stroke-opacity=".92"/><circle cx="20" cy="17.2" r="1.9" fill="#fff"/><path d="M20 5.4v3M20 26v3M10.4 17.2h2.6M27 17.2h2.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-opacity=".92"/><path d="M13.6 30.3c1.9 1.5 4 2.3 6.4 2.3s4.5-.8 6.4-2.3" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-opacity=".8"/></svg>';

  // ------------------------------------------------------------------ state
  var THEME_KEY = 'dienchan_theme';
  var S = {
    theme: localStorage.getItem(THEME_KEY) || 'light',
    huyet: { zone: 'all', q: '', onlyMain: false },
    phac: { letter: 'all', q: '' },
    phanloai: { tab: 'bo-phan', q: '' }
  };

  function applyTheme(t) {
    S.theme = t === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', S.theme);
    localStorage.setItem(THEME_KEY, S.theme);
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', S.theme === 'dark' ? '#14110e' : '#f6f1e7');
  }

  // ------------------------------------------------------------------ indexes
  var pcls = {};   // point id -> {parts, effects, sensations}
  function pcl(id) { return pcls[id] || (pcls[id] = { parts: [], effects: [], sensations: [] }); }
  CL.parts.forEach(function (g) {
    g.items.forEach(function (it) {
      it.pts.forEach(function (id) {
        pcl(id).parts.push({ g: g.g, n: it.n, main: it.main.indexOf(id) >= 0, pts: it.pts });
      });
    });
  });
  CL.effects.forEach(function (it) {
    it.pts.forEach(function (id) { pcl(id).effects.push({ n: it.n, main: it.main.indexOf(id) >= 0, pts: it.pts }); });
  });
  CL.sensations.forEach(function (it) {
    it.pts.forEach(function (id) { pcl(id).sensations.push({ n: it.n, main: it.main.indexOf(id) >= 0, pts: it.pts }); });
  });

  var INDEX = [];
  function addIndex(it) { it.ntitle = norm(it.title); it.ntext = norm(it.title + ' ' + (it.sub || '') + ' ' + (it.kw || '')); INDEX.push(it); }
  P.forEach(function (p) {
    var c = pcls[p.id] || {};
    var kw = [p.desc, p.loc, p.lm, zoneName[p.zone] || '', p.side === 'front' ? 'chinh dien truoc' : 'ben trai tai ben']
      .concat((c.parts || []).map(function (x) { return x.n + ' ' + x.g; }))
      .concat((c.effects || []).map(function (x) { return x.n; }))
      .concat((c.sensations || []).map(function (x) { return x.n; })).join(' ');
    addIndex({ ty: 'huyet', key: p.id, title: 'Huyệt ' + p.id, sub: p.desc || (p.ref ? 'Chưa có toạ độ trong bảng công khai' : (zoneName[p.zone] || '')), kw: kw, href: '#/huyet/' + p.id });
  });
  CD.forEach(function (c) {
    var nv = c.groups.reduce(function (n, g) { return n + g.variants.length; }, 0);
    var srcs = c.groups.map(function (g) { return g.src; }).join(' ');
    addIndex({ ty: 'phac', key: c.key, title: c.name, sub: 'Phác đồ' + (c.article ? ' · có bài giảng' : '') + (nv ? ' · ' + nv + ' bộ huyệt' : ''), kw: (c.alt || []).join(' ') + ' ' + srcs + ' ' + (c.groups.map(function (g) { return g.variants.map(function (v) { return (v.text || ''); }).join(' '); }).join(' ')), href: '#/phac-do/' + c.key });
  });
  CL.parts.forEach(function (g) {
    g.items.forEach(function (it) {
      addIndex({ ty: 'bo', key: it.n, title: it.n, sub: 'Bộ phận · ' + g.g + ' · ' + it.pts.length + ' huyệt', kw: it.pts.join(' ') + ' ' + g.g, href: '#/phan-loai?tab=bo-phan&q=' + encodeURIComponent(it.n) });
    });
  });
  CL.effects.forEach(function (it) { addIndex({ ty: 'bo', key: it.n, title: it.n, sub: 'Tác dụng · ' + it.pts.length + ' huyệt', kw: 'tac dung ' + it.pts.join(' '), href: '#/phan-loai?tab=tac-dung&q=' + encodeURIComponent(it.n) }); });
  CL.sensations.forEach(function (it) { addIndex({ ty: 'bo', key: it.n, title: it.n, sub: 'Cảm giác · ' + it.pts.length + ' huyệt', kw: 'cam giac ' + it.pts.join(' '), href: '#/phan-loai?tab=cam-giac&q=' + encodeURIComponent(it.n) }); });
  TEC.forEach(function (t) { addIndex({ ty: 'kt', key: t.key, title: t.name, sub: 'Kỹ thuật', kw: t.sub, href: '#/ky-thuat/' + t.key }); });
  GUI.forEach(function (g) { addIndex({ ty: 'cs', key: g.key, title: g.name, sub: 'Cơ sở', kw: g.sub, href: '#/co-so/' + g.key }); });
  DIA.forEach(function (d) { addIndex({ ty: 'dh', key: d.key, title: d.name, sub: 'Đồ hình', kw: d.sub, href: '#/do-hinh/' + d.key }); });

  function search(q, limit) {
    var nq = norm(q);
    if (!nq) return [];
    var toks = nq.split(' ');
    var res = [];
    for (var i = 0; i < INDEX.length; i++) {
      var it = INDEX[i], sc = 0, ok = true;
      var t = it.ntitle, x = it.ntext;
      if (it.ty === 'huyet' && String(it.key) === nq) sc += 300;
      else if (t === nq) sc += 120;
      else if (t.indexOf(nq) === 0) sc += 75;
      else if ((' ' + t).indexOf(' ' + nq) >= 0) sc += 55;
      else if (t.indexOf(nq) >= 0) sc += 38;
      for (var k = 0; k < toks.length; k++) {
        var tk = toks[k];
        if (t.indexOf(tk) >= 0) sc += 14;
        else if (x.indexOf(tk) >= 0) sc += 6;
        else if (tk.length >= 4 && x.indexOf(tk.slice(0, tk.length - 1)) >= 0) sc += 1;
        else { ok = false; break; }
      }
      if (!ok || sc <= 0) continue;
      res.push([sc + (it.ty === 'huyet' ? 1 : it.ty === 'phac' ? 3 : 0), it]);
    }
    res.sort(function (a, b) { return b[0] - a[0]; });
    return res.slice(0, limit || 8).map(function (r) { r[1]._s = r[0]; return r[1]; });
  }
  function orderByType(byTy) {
    return Object.keys(byTy).sort(function (a, b) {
      var ma = 0, mb = 0;
      byTy[a].forEach(function (x) { if (x._s > ma) ma = x._s; });
      byTy[b].forEach(function (x) { if (x._s > mb) mb = x._s; });
      return mb - ma;
    });
  }

  var QUICK = ['mat-ngu', 'nhuc-dau', 'dau-da-day', 'tang-huyet-ap', 'cam-mao', 'kiet-ly', 'viem-xoang', 'dau-ba-vai-dau-vai', 'bo-thang', 'an-than'];
  var QUICK_PTS = [26, 127, 19, 50, 37, 3, 51, 61, 87, 0];

  // ------------------------------------------------------------------ search UI
  var SUGS = [];
  function sugIcon(it) {
    if (it.ty === 'huyet') return '<span class="seal sm' + (byId[it.key] && byId[it.key].main ? ' main' : '') + '">' + it.key + '</span>';
    var m = { phac: ['book', 'Phác'], bo: ['layers', 'Bộ'], kt: ['tool', 'KT'], cs: ['info', 'CS'], dh: ['layers', 'ĐH'] }[it.ty] || ['book', ''];
    return '<span class="sug-ic ty-' + it.ty + '">' + ic(m[0]) + '</span>';
  }
  function sugRow(it, idx) {
    return '<button type="button" class="sug" data-i="' + idx + '">' + sugIcon(it) +
      '<span class="sug-b"><span class="sug-t">' + esc(it.title) + '</span><span class="sug-s">' + esc(it.sub || '') + '</span></span></button>';
  }
  function fillSugs(box, q, opts) {
    opts = opts || {};
    var html = '';
    if (!norm(q)) {
      html += '<div class="sug-h">Phác đồ thường gặp</div><div class="sug-chips">';
      QUICK.forEach(function (k) { var c = condByKey[k]; if (c) html += '<button type="button" class="qchip" data-href="#/phac-do/' + k + '">' + esc(c.name) + '</button>'; });
      html += '</div><div class="sug-h">Huyệt thường dùng</div><div class="sug-chips">';
      QUICK_PTS.forEach(function (id) { html += '<button type="button" class="qchip" data-pt="' + id + '">Huyệt ' + id + '</button>'; });
      html += '</div>';
      box.innerHTML = html;
      SUGS = [];
      box.hidden = false;
      return;
    }
    var res = search(q, 24);
    SUGS = res;
    if (!res.length) {
      box.innerHTML = '<div class="sug-empty">Không tìm thấy “' + esc(q) + '”. Thử số huyệt (vd 127) hoặc tên bệnh (vd mất ngủ).</div>';
      box.hidden = false;
      return;
    }
    var groups = { huyet: 'Huyệt', phac: 'Phác đồ', bo: 'Bảng phân loại', kt: 'Kỹ thuật', cs: 'Cơ sở', dh: 'Đồ hình' };
    var byTy = {};
    res.forEach(function (it, i) { it._idx = i; (byTy[it.ty] = byTy[it.ty] || []).push(it); });
    orderByType(byTy).forEach(function (ty) {
      if (!byTy[ty]) return;
      html += '<div class="sug-h">' + groups[ty] + '</div><div class="sug-g">';
      byTy[ty].forEach(function (it) { html += sugRow(it, it._idx); });
      html += '</div>';
    });
    if (res.length >= 6) html += '<button type="button" class="sug-all" data-href="#/tim?q=' + encodeURIComponent(q) + '">Xem tất cả kết quả ' + ic('chev') + '</button>';
    box.innerHTML = html;
    box.hidden = false;
  }
  function bindSugBox(box, input, pick) {
    input.addEventListener('input', function () { fillSugs(box, input.value, {}); var clr = $('#' + input.id + 'Clr'); if (clr) clr.hidden = !input.value; });
    input.addEventListener('focus', function () { fillSugs(box, input.value, {}); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { box.hidden = true; input.blur(); } });
    box.addEventListener('click', function (e) {
      var q = e.target.closest('.qchip'); if (q) { if (q.dataset.href) go(q.dataset.href); else if (q.dataset.pt) pick({ ty: 'huyet', key: +q.dataset.pt, sel: true }, input); return; }
      var all = e.target.closest('.sug-all'); if (all) { go(all.dataset.href); return; }
      var row = e.target.closest('.sug'); if (row) { var it = SUGS[+row.dataset.i]; if (it) pick(it, input); }
    });
  }
  function go(href) { if (location.hash === href) route(); else location.hash = href; }

  // ------------------------------------------------------------------ theme + overlay
  function openOverlay() {
    var ov = $('#searchOv');
    var input = $('#qOv'), box = $('#sugOv');
    ov.hidden = false;
    document.body.classList.add('ov-open');
    input.value = '';
    fillSugs(box, '', {});
    setTimeout(function () { input.focus(); }, 30);
    function pick(it) { closeOverlay(); go(it.href); }
    if (!input._bound) {
      bindSugBox(box, input, pick);
      input._bound = true;
    } else {
      input._pick = pick;
    }
    input._pick = pick;
  }
  function closeOverlay() { var ov = $('#searchOv'); ov.hidden = true; document.body.classList.remove('ov-open'); }

  // ------------------------------------------------------------------ map module
  var Map = (function () {
    var st = {
      side: 'front', vb: { front: null, side: null }, grid: false, nums: false,
      mirror: localStorage.getItem('dienchan_mirror') === '1',
      sel: null, hl: [], hlTitle: '', hlKey: ''
    };
    var svg = null, hoverId = null, dragged = false, lastTap = 0, lastTapX = 0, lastTapY = 0;

    function g() { return DC_FACE[st.side]; }
    function isZoomed() { var v = st.vb[st.side]; return !!v && v.w < g().w - 1; }
    function curVb() { return st.vb[st.side] || { x: 0, y: 0, w: g().w, h: g().h }; }
    function vbStr(v) { return [v.x, v.y, v.w, v.h].map(function (n) { return Math.round(n * 100) / 100; }).join(' '); }

    function gridLines(side) {
      var out = '';
      if (side === 'front') {
        for (var r = 0; r <= 12; r++) {
          var y = GF.rowY0 + r * GF.rowDy;
          out += '<line x1="90" y1="' + y + '" x2="550" y2="' + y + '"/>';
        }
        Object.keys(GF.frontDx).forEach(function (c) {
          var dx = GF.frontDx[c]; if (!dx) return;
          out += '<line x1="' + (GF.cx - dx) + '" y1="84" x2="' + (GF.cx - dx) + '" y2="740"/>';
          out += '<line x1="' + (GF.cx + dx) + '" y1="84" x2="' + (GF.cx + dx) + '" y2="740"/>';
        });
      } else {
        for (var r2 = 0; r2 <= 12; r2++) out += '<line x1="40" y1="' + (GF.rowY0 + r2 * GF.rowDy) + '" x2="440" y2="' + (GF.rowY0 + r2 * GF.rowDy) + '"/>';
        Object.keys(GF.sideX).forEach(function (c) { out += '<line x1="' + GF.sideX[c] + '" y1="84" x2="' + GF.sideX[c] + '" y2="740"/>'; });
      }
      return out;
    }
    function gridLabels(side) {
      var out = '', xL = side === 'front' ? 82 : 34, xR = side === 'front' ? 558 : 446;
      var labels = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
      labels.forEach(function (t, i) {
        var y = GF.rowY0 + i * GF.rowDy + 5;
        out += '<text class="gl" x="' + xL + '" y="' + y + '" text-anchor="end">' + t + '</text>';
        out += '<text class="gl" x="' + xR + '" y="' + y + '" text-anchor="start">' + t + '</text>';
      });
      var cols = side === 'front' ? ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'K', 'L', 'M', 'N'] : ['L', 'M', 'N', 'P', 'Q'];
      out += '<rect class="glbg" x="' + (side === 'front' ? 142 : 56) + '" y="727" width="' + (side === 'front' ? 356 : 268) + '" height="50" rx="12"/>';
      cols.forEach(function (c, i) {
        var x = side === 'front' ? (st.mirror ? GF.cx - GF.frontDx[c] : GF.cx + GF.frontDx[c]) : GF.sideX[c];
        out += '<text class="gl gc" x="' + x + '" y="' + (744 + (i % 2) * 17) + '" text-anchor="middle">' + c + '</text>';
        if (side === 'front') out += '<text class="gl gc" x="' + (2 * GF.cx - x) + '" y="' + (744 + (i % 2) * 17) + '" text-anchor="middle">' + c + '</text>';
      });
      if (side === 'front') out += '<text class="gl gc" x="' + GF.cx + '" y="744" text-anchor="middle">O</text><text class="gl gc" x="' + GF.cx * 2 - GF.cx + '" y="761" text-anchor="middle"></text>';
      return out;
    }

    function pointGroups() {
      var side = st.side, out = [], arr = [];
      P.forEach(function (p) {
        var coords = side === 'front' ? p.xs : p.ps;
        if (!coords || !coords.length) return;
        var on = st.sel === p.id, hl = st.hl.indexOf(p.id) >= 0;
        coords.forEach(function (c) {
          var x = side === 'front' && st.mirror ? 2 * GF.cx - c[0] : c[0], y = c[1];
          var cl = 'mp' + (p.main ? ' main' : '') + (hl ? ' hl' : '') + (on ? ' on' : '');
          arr.push({ ord: on ? 3 : hl ? 2 : 1, html: '<g class="' + cl + '" data-id="' + p.id + '" data-x="' + x + '" data-y="' + y + '" transform="translate(' + x + ' ' + y + ')"><circle class="hit" r="15"/><circle class="ring" r="11"/><circle class="dot" r="4.4"/><text class="lab">' + p.id + '</text></g>' });
        });
      });
      arr.sort(function (a, b) { return a.ord - b.ord; });
      arr.forEach(function (a) { out.push(a.html); });
      return out.join('');
    }

    function buildSvg() {
      var f = g(), v = curVb();
      return '<svg class="mapsvg' + (st.hl.length ? ' has-hl' : '') + (isZoomed() ? ' zoomed' : '') + '" id="mapSvg" viewBox="' + vbStr(v) + '" role="img" aria-label="Bản đồ huyệt Diện Chẩn">' +
        '<defs><clipPath id="' + f.clip + '"><path d="' + f.facePath + '"/></clipPath></defs>' +
        '<g class="base">' + f.base + '</g>' +
        '<g class="grid" id="gGrid"' + (st.grid ? '' : ' style="display:none"') + ' clip-path="url(#' + f.clip + ')">' + gridLines(st.side) + '</g>' +
        '<g class="glabels" id="gGridLab"' + (st.grid ? '' : ' style="display:none"') + '>' + gridLabels(st.side) + '</g>' +
        '<g class="pts" id="gPts">' + pointGroups() + '</g>' +
        '</svg>';
    }

    function refreshPoints() {
      if (!svg) return;
      var gp = $('#gPts', svg);
      if (gp) gp.innerHTML = pointGroups();
      svg.classList.toggle('has-hl', st.hl.length > 0);
      layoutLabels();
    }

    function applyVb() {
      if (!svg) return;
      var v = curVb();
      svg.setAttribute('viewBox', vbStr(v));
      var z = isZoomed();
      svg.classList.toggle('zoomed', z);
      svg.style.touchAction = z ? 'none' : 'pan-y';
    }
    function setVb(v) {
      var f = g();
      if (!v || v.w >= f.w - 1) { st.vb[st.side] = null; }
      else {
        v.w = Math.min(f.w, Math.max(f.w * 0.3, v.w));
        v.h = v.w * f.h / f.w;
        v.x = Math.max(0, Math.min(f.w - v.w, v.x));
        v.y = Math.max(0, Math.min(f.h - v.h, v.y));
        st.vb[st.side] = v;
      }
      applyVb();
      syncCtl();
      layoutLabels();
    }
    function zoomAt(fac, ux, uy) {
      var f = g(), v = curVb();
      var nw = Math.min(f.w, Math.max(f.w * 0.3, v.w / fac));
      if (nw >= f.w - 0.5) { setVb(null); return; }
      var nh = nw * f.h / f.w;
      var px = v.x + ux * v.w, py = v.y + uy * v.h;
      setVb({ x: px - ux * nw, y: py - uy * nh, w: nw, h: nh });
    }
    function focusPoint(id, zoom) {
      var p = byId[id]; if (!p) return;
      var coords = st.side === 'front' ? p.xs : p.ps;
      if (!coords || !coords.length) { // try other side
        if (st.side === 'front' && p.ps.length) { st.side = 'side'; remountKeepVb(); coords = p.ps; }
        else if (st.side === 'side' && p.xs.length) { st.side = 'front'; remountKeepVb(); coords = p.xs; }
        else return;
      }
      var f = g(), c = coords[0], x = st.side === 'front' && st.mirror ? 2 * GF.cx - c[0] : c[0], y = c[1];
      var nw = f.w / (zoom || 2.1), nh = nw * f.h / f.w;
      setVb({ x: x - nw / 2, y: y - nh / 2, w: nw, h: nh });
    }

    function layoutLabels() {
      if (!svg) return;
      var v = curVb(), f = g(), zoomed = isZoomed();
      var hlMode = st.hl.length > 0;
      var showAll = !hlMode && (st.nums || zoomed);
      var groups = $$('.mp', svg);
      var need = [], occ = [];
      groups.forEach(function (el) {
        var id = +el.dataset.id, p = byId[id];
        var vis = !hlMode || st.hl.indexOf(id) >= 0 || st.sel === id;
        if (!vis) return;
        var x = +el.dataset.x, y = +el.dataset.y;
        occ.push({ x: x - 5, y: y - 5, w: 10, h: 10, id: id });
        var on = st.sel === id, hov = hoverId === id, hl = st.hl.indexOf(id) >= 0;
        if (on || hov || hl || showAll) {
          need.push({ el: el, id: id, x: x, y: y, pr: on ? 0 : hov ? 1 : hl ? 2 : (p && p.main ? 3 : 4) });
        }
      });
      need.sort(function (a, b) { return a.pr - b.pr || a.id - b.id; });
      function hit(r) {
        for (var i = 0; i < occ.length; i++) {
          var o = occ[i];
          if (r.x < o.x + o.w + 1.5 && r.x + r.w + 1.5 > o.x && r.y < o.y + o.h + 1 && r.y + r.h + 1 > o.y) return true;
        }
        for (var j = 0; j < placed.length; j++) {
          var o2 = placed[j];
          if (r.x < o2.x + o2.w + 1 && r.x + r.w + 1 > o2.x && r.y < o2.y + o2.h + 1 && r.y + r.h + 1 > o2.y) return true;
        }
        return false;
      }
      var placed = [];
      groups.forEach(function (el) { var t = el.querySelector('.lab'); if (t) t.style.visibility = 'hidden'; });
      need.forEach(function (n) {
        var lab = n.el.querySelector('.lab'); if (!lab) return;
        var txt = lab.textContent;
        var tw = 3 + txt.length * 9.5, th = 15;
        var cands = [
          { x: 6.5, y: -8, a: 'start', tx: 6.5, ty: 4.6 },
          { x: -6.5 - tw, y: -8, a: 'end', tx: -6.5, ty: 4.6 },
          { x: -tw / 2, y: -24, a: 'middle', tx: 0, ty: -10.5 },
          { x: -tw / 2, y: 9, a: 'middle', tx: 0, ty: 21 },
          { x: 5, y: -21, a: 'start', tx: 5, ty: -8 },
          { x: -5 - tw, y: -21, a: 'end', tx: -5, ty: -8 },
          { x: 5, y: 6, a: 'start', tx: 5, ty: 19.5 },
          { x: -5 - tw, y: 6, a: 'end', tx: -5, ty: 19.5 }
        ];
        for (var i = 0; i < cands.length; i++) {
          var c = cands[i], r = { x: n.x + c.x, y: n.y + c.y, w: tw, h: th };
          if (r.x < v.x - 20 || r.y < v.y - 20) continue;
          if (!hit(r)) {
            lab.setAttribute('x', c.tx); lab.setAttribute('y', c.ty); lab.setAttribute('text-anchor', c.a);
            lab.style.visibility = 'visible';
            placed.push(r);
            break;
          }
        }
      });
    }

    function paintSelCard() {
      var box = $('#mapSel'); if (!box) return;
      var id = st.sel, p = id != null ? byId[id] : null;
      if (!p) { box.hidden = true; box.innerHTML = ''; return; }
      var c = pcls[id] || {};
      var tags = [];
      if (p.main) tags.push('<em class="tag main">Huyệt chính</em>');
      var nUse = (USES[id] || []).length;
      var meta = [];
      if (p.ref) meta.push('Chưa có toạ độ trong bảng công khai');
      else {
        meta.push(p.side === 'front' ? 'Mặt chính diện' : 'Bên mặt & tai');
        meta.push('Ngang ' + p.row);
        meta.push('Dọc ' + p.col);
        meta.push(zoneName[p.zone] || '');
      }
      box.innerHTML =
        '<div class="sel-h"><span class="seal lg' + (p.main ? ' main' : '') + '">' + id + '</span>' +
        '<div class="sel-b"><div class="sel-name">Huyệt ' + id + ' ' + tags.join(' ') + '</div>' +
        '<div class="sel-desc">' + esc(p.desc || (p.ref ? 'Có trong bảng phân loại, chưa có mô tả toạ độ.' : 'Chưa có mô tả.')) + '</div>' +
        '<div class="sel-meta">' + meta.filter(Boolean).map(esc).join(' · ') + (nUse ? ' · ' + nUse + ' phác đồ' : '') + '</div></div>' +
        '<button type="button" class="xbtn" id="selClose" aria-label="Đóng">' + ic('close') + '</button></div>' +
        '<div class="sel-acts"><a class="btn primary sm" href="#/huyet/' + id + '">Chi tiết huyệt ' + ic('chev') + '</a>' +
        (p.xs.length || p.ps.length ? '<button type="button" class="btn sm" id="selFocus">Soi trên bản đồ</button>' : '') +
        (c.parts && c.parts.length ? '<a class="btn sm ghost" href="#/huyet/' + id + '">' + c.parts.length + ' bộ phận</a>' : '') +
        '</div>';
      box.hidden = false;
      var cl = $('#selClose', box); if (cl) cl.addEventListener('click', function () { Map.select(null); });
      var sf = $('#selFocus', box); if (sf) sf.addEventListener('click', function () { focusPoint(id, 2.3); });
    }

    function select(id, opts) {
      st.sel = id == null ? null : +id;
      refreshPoints();
      paintSelCard();
      if (opts && opts.zoom && st.sel != null) focusPoint(st.sel, 2.2);
      if (opts && opts.scroll) {
        var box = $('#mapSel');
        if (box && !box.hidden && box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
      }
    }

    function syncCtl() {
      $$('#mapSide [data-side]').forEach(function (b) { b.classList.toggle('on', b.dataset.side === st.side); });
      var btns = $$('.mapctl [data-act]');
      btns.forEach(function (b) {
        var a = b.dataset.act;
        if (a === 'grid') b.classList.toggle('on', st.grid);
        if (a === 'nums') b.classList.toggle('on', st.nums);
        if (a === 'flip') b.classList.toggle('on', st.mirror);
      });
      var hint = $('#mapHint');
      if (hint) {
        if (st.side === 'side') hint.innerHTML = 'Mặt bên: huyệt vùng thái dương, trước tai, vành tai và góc hàm.';
        else if (st.mirror) hint.innerHTML = 'Đang đảo bên: <b>bên phải</b> người bệnh ở bên phải hình · chạm ⇄ để trả lại.';
        else hint.innerHTML = '<b>Bên phải</b> người bệnh ở bên trái hình · chạm ⇄ để đảo bên.';
      }
      var hb = $('#hlBar');
      if (hb) {
        if (st.hl.length) {
          var other = st.hl.filter(function (id) {
            var p = byId[id]; if (!p) return false;
            return st.side === 'front' ? (!p.xs.length && p.ps.length) : (!p.ps.length && p.xs.length);
          }).length;
          hb.hidden = false;
          hb.innerHTML = '<span class="hl-t">' + ic('layers') + ' Đang làm nổi: <b>' + esc(st.hlTitle || 'bộ huyệt') + '</b> · ' + st.hl.length + ' huyệt' +
            (other ? ' <span class="hl-sub">(' + other + ' ở ' + (st.side === 'front' ? 'mặt bên' : 'chính diện') + ')</span>' : '') + '</span>' +
            (st.hlKey && condByKey[st.hlKey] ? '<a class="btn xs" href="#/phac-do/' + st.hlKey + '">Mở phác đồ</a>' : '') +
            '<button type="button" class="btn xs" id="hlClear">Bỏ lọc</button>';
          var hc = $('#hlClear'); if (hc) hc.addEventListener('click', function () { st.hl = []; st.hlTitle = ''; st.hlKey = ''; go('#/?side=' + st.side); });
        } else { hb.hidden = true; hb.innerHTML = ''; }
      }
    }

    function remountKeepVb() {
      var box = $('#mapBox'); if (!box) return;
      box.innerHTML = buildSvg();
      svg = $('#mapSvg', box);
      bindSvg();
      applyVb();
      syncCtl();
      layoutLabels();
      paintSelCard();
    }

    function toUser(cx, cy) {
      var m = svg.getScreenCTM();
      if (!m) return { x: 0, y: 0 };
      var pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
      var u = pt.matrixTransform(m.inverse());
      return { x: u.x, y: u.y };
    }
    function onMove(e) {
      if (!drag) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      drag.moved = true;
      var u = toUser(e.clientX, e.clientY), v = curVb();
      setVb({ x: drag.vb.x - (u.x - drag.ux), y: drag.vb.y - (u.y - drag.uy), w: drag.vb.w, h: drag.vb.h });
      void v;
    }
    function onUp(e) {
      if (drag && drag.moved) { dragged = true; setTimeout(function () { dragged = false; }, 60); }
      drag = null;
    }
    var drag = null;

    function bindSvg() {
      if (!svg) return;
      svg.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        if (!isZoomed()) return;
        var u = toUser(e.clientX, e.clientY);
        drag = { x0: e.clientX, y0: e.clientY, ux: u.x, uy: u.y, vb: curVb(), moved: false };
        try { svg.setPointerCapture(e.pointerId); } catch (err) { }
      });
      svg.addEventListener('pointermove', onMove);
      svg.addEventListener('pointerup', onUp);
      svg.addEventListener('pointercancel', onUp);
      svg.addEventListener('click', function (e) {
        if (dragged) { e.preventDefault(); return; }
        var gEl = e.target.closest ? e.target.closest('.mp') : null;
        if (gEl) {
          var id = +gEl.dataset.id;
          select(id, { scroll: true });
          return;
        }
        // double tap / double click on empty map
        var now = Date.now();
        if (now - lastTap < 330 && Math.abs(e.clientX - lastTapX) < 24 && Math.abs(e.clientY - lastTapY) < 24) {
          lastTap = 0;
          var u = toUser(e.clientX, e.clientY), v = curVb();
          var ux = (u.x - v.x) / v.w, uy = (u.y - v.y) / v.h;
          if (isZoomed()) setVb(null); else zoomAt(2.1, ux, uy);
        } else { lastTap = now; lastTapX = e.clientX; lastTapY = e.clientY; }
      });
      svg.addEventListener('pointerover', function (e) {
        var gEl = e.target.closest ? e.target.closest('.mp') : null;
        var id = gEl ? +gEl.dataset.id : null;
        if (id !== hoverId) { hoverId = id; layoutLabels(); }
      });
      svg.addEventListener('pointerout', function (e) {
        if (hoverId != null) { hoverId = null; layoutLabels(); }
      });
      svg.addEventListener('wheel', function (e) {
        e.preventDefault();
        var u = toUser(e.clientX, e.clientY), v = curVb();
        zoomAt(e.deltaY < 0 ? 1.22 : 0.82, (u.x - v.x) / v.w, (u.y - v.y) / v.h);
      }, { passive: false });
    }

    function mount() {
      var box = $('#mapBox'); if (!box) return;
      box.innerHTML = buildSvg();
      svg = $('#mapSvg', box);
      bindSvg();
      applyVb();
      syncCtl();
      layoutLabels();
      paintSelCard();
      var sideEl = $('#mapSide');
      if (sideEl) sideEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-side]'); if (!b) return;
        if (st.side === b.dataset.side) return;
        st.side = b.dataset.side; st.sel = null;
        remountKeepVb();
      });
      var ctl = $('.mapctl');
      if (ctl) ctl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]'); if (!b) return;
        var a = b.dataset.act;
        if (a === 'zin') zoomAt(1.3, .5, .5);
        else if (a === 'zout') zoomAt(0.77, .5, .5);
        else if (a === 'fit') setVb(null);
        else if (a === 'grid') { st.grid = !st.grid; var gg = $('#gGrid', svg), gl = $('#gGridLab', svg); if (gg) gg.style.display = st.grid ? '' : 'none'; if (gl) gl.style.display = st.grid ? '' : 'none'; syncCtl(); }
        else if (a === 'nums') { st.nums = !st.nums; syncCtl(); layoutLabels(); }
        else if (a === 'flip') { st.mirror = !st.mirror; localStorage.setItem('dienchan_mirror', st.mirror ? '1' : '0'); remountKeepVb(); }
      });
    }

    function reset(q) {
      st.side = q.side === 'side' ? 'side' : 'front';
      st.vb = { front: null, side: null };
      st.sel = null; hoverId = null;
      st.hl = []; st.hlTitle = ''; st.hlKey = '';
      if (q.pts) {
        var ids = String(q.pts).split(',').map(function (x) { return parseInt(x, 10); }).filter(function (x) { return byId[x]; });
        st.hl = uniq(ids).filter(function (id) { return byId[id] && (byId[id].xs.length || byId[id].ps.length); });
        st.hlTitle = q.t || '';
        st.hlKey = q.c || '';
        if (!q.side) {
          var anyFront = st.hl.some(function (id) { return byId[id].xs.length > 0; });
          var anySide = st.hl.some(function (id) { return byId[id].ps.length > 0; });
          st.side = anyFront ? 'front' : (anySide ? 'side' : 'front');
        }
      }
    }
    return { st: st, mount: mount, reset: reset, select: select };
  })();

  // ------------------------------------------------------------------ shared render helpers
  function ptsHref(pts, title, ckey, side) {
    var u = '#/?pts=' + pts.join(',') + '&t=' + encodeURIComponent(title || '');
    if (ckey) u += '&c=' + encodeURIComponent(ckey);
    if (side) u += '&side=' + side;
    return u;
  }
  function pickSide(pts) {
    for (var i = 0; i < pts.length; i++) { var p = byId[pts[i]]; if (p && p.xs.length) return 'front'; }
    for (var j = 0; j < pts.length; j++) { var q = byId[pts[j]]; if (q && q.ps.length) return 'side'; }
    return 'front';
  }
  function chip(id, main) {
    return '<a class="chip seal sm' + (main ? ' main' : '') + '" href="#/huyet/' + id + '">' + id + '</a>';
  }
  function chipsHtml(pts, mains) {
    var m = {};
    (mains || []).forEach(function (x) { m[x] = 1; });
    return '<span class="chips">' + pts.map(function (id) { return chip(id, m[id]); }).join('') + '</span>';
  }
  function mapBtn(pts, title, ckey) {
    return '<a class="vmap" href="' + ptsHref(pts, title, ckey, pickSide(pts)) + '" title="Xem trên bản đồ" aria-label="Xem trên bản đồ">' + ic('pin') + '</a>';
  }
  function blocksHtml(blocks) {
    var out = '', inUl = false;
    (blocks || []).forEach(function (b) {
      if (b.t === 'li') { if (!inUl) { out += '<ul class="bul">'; inUl = true; } out += '<li>' + esc(b.v) + '</li>'; return; }
      if (inUl) { out += '</ul>'; inUl = false; }
      if (b.t === 'h2') out += '<h3 class="bh2">' + esc(b.v) + '</h3>';
      else if (b.t === 'h3') out += '<h4 class="bh3">' + esc(b.v) + '</h4>';
      else out += '<p>' + esc(b.v) + '</p>';
    });
    if (inUl) out += '</ul>';
    return out;
  }

  // ------------------------------------------------------------------ nav + tabbar
  function setNav(o) {
    var nav = $('#nav');
    var html = '';
    if (o.back) html += '<a class="nav-back" id="navBack" href="' + o.back + '" aria-label="Quay lại">' + ic('back') + '</a>';
    else html += '<a class="brand" href="#/" aria-label="Diện Chẩn – trang chính">' + LOGO + '</a>';
    if (o.title) html += '<div class="nav-title">' + esc(o.title) + '</div>';
    else html += '<div class="nav-brand"><span class="nb-t">Diện Chẩn</span><span class="nb-s">Bùi Quốc Châu</span></div>';
    html += '<div class="nav-r"><button type="button" class="nav-btn" id="navSearch" aria-label="Tìm kiếm">' + ic('search') + '</button>' +
      '<button type="button" class="nav-btn" id="themeBtn" aria-label="Sáng / tối">' + ic(S.theme === 'dark' ? 'sun' : 'moon') + '</button></div>';
    nav.innerHTML = html;
    var ts = $('#navSearch'); if (ts) ts.addEventListener('click', openOverlay);
    var tb = $('#themeBtn'); if (tb) tb.addEventListener('click', function () { applyTheme(S.theme === 'dark' ? 'light' : 'dark'); var t2 = $('#themeBtn'); if (t2) t2.innerHTML = ic(S.theme === 'dark' ? 'sun' : 'moon'); });
  }
  function setTab(name) {
    $$('#tabbar .tab').forEach(function (a) { a.classList.toggle('on', a.dataset.tab === name); });
  }
  function scrollTop() {
    var app = $('#app'); if (app) app.scrollTop = 0;
    try { window.scrollTo(0, 0); } catch (e) { }
  }

  // ------------------------------------------------------------------ views
  function viewMap(q) {
    setNav({});
    setTab('map');
    Map.reset(q);
    var app = $('#app');
    app.innerHTML =
      '<section class="hero">' +
      '<p class="kicker">Bản đồ huyệt · Phác đồ · Kỹ thuật</p>' +
      '<h1 class="hero-t">Diện Chẩn Bùi Quốc Châu</h1>' +
      '<p class="hero-s">Bản đồ huyệt trên mặt và cách chữa trị theo tên bệnh — chạm vào điểm để xem huyệt.</p>' +
      '<div class="searchbox" id="mapSearch">' + ic('search', 'si') +
      '<input id="qBig" type="search" placeholder="Tìm huyệt, phác đồ, triệu chứng…" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
      '<button type="button" class="clr" id="qBigClr" hidden aria-label="Xoá">' + ic('close') + '</button>' +
      '<div class="sugbox" id="sugBig" hidden></div></div>' +
      '<div class="statrow"><div><b>' + META.counts.points + '</b><span>huyệt có toạ độ</span></div><div><b>' + META.counts.conditions + '</b><span>phác đồ</span></div><div><b>' + META.counts.articles + '</b><span>bài giảng</span></div></div>' +
      '</section>' +
      '<section class="card mapcard">' +
      '<div class="mapbar"><div class="seg" id="mapSide" role="tablist" aria-label="Mặt chính diện hoặc bên mặt">' +
      '<button type="button" data-side="front" class="on">Chính diện</button><button type="button" data-side="side">Bên mặt</button></div>' +
      '<div class="mapctl">' +
      '<button type="button" data-act="zout" title="Thu nhỏ" aria-label="Thu nhỏ">' + ic('minus') + '</button>' +
      '<button type="button" data-act="zin" title="Phóng to" aria-label="Phóng to">' + ic('plus') + '</button>' +
      '<button type="button" data-act="fit" title="Vừa khung" aria-label="Vừa khung">' + ic('fit') + '</button>' +
      '<span class="vsep"></span>' +
      '<button type="button" data-act="grid" title="Lưới toạ độ ngang – dọc" aria-label="Lưới toạ độ">' + ic('grid') + '</button>' +
      '<button type="button" data-act="nums" title="Hiện số huyệt" aria-label="Hiện số huyệt">' + ic('nums') + '</button>' +
      '<button type="button" data-act="flip" title="Đảo bên phải / trái" aria-label="Đảo bên">' + ic('flip') + '</button>' +
      '</div></div>' +
      '<div class="hlbar" id="hlBar" hidden></div>' +
      '<div class="mapbox" id="mapBox"></div>' +
      '<div class="maphint" id="mapHint"></div>' +
      '</section>' +
      '<section class="ptcard" id="mapSel" hidden></section>' +
      '<section class="blk"><div class="blk-hd"><h2 class="blk-h">Bộ huyệt thường dùng</h2><a class="blk-more" href="#/phac-do">Tất cả ' + ic('chev') + '</a></div>' +
      '<div class="hscroll" id="mapQuick">' + quickChips() + '</div></section>' +
      '<section class="blk"><div class="blk-hd"><h2 class="blk-h">Theo vùng trên mặt</h2><a class="blk-more" href="#/huyet">Tất cả huyệt ' + ic('chev') + '</a></div>' +
      '<div class="zonegrid">' + zones.filter(function (z) { return z.k !== 'khac'; }).map(function (z) {
        var n = P.filter(function (p) { return p.zone === z.k; }).length;
        return '<a class="ztile" href="#/huyet?zone=' + z.k + '"><b>' + esc(z.n) + '</b><span>' + n + ' huyệt</span></a>';
      }).join('') + '</div></section>' +
      '<p class="srcnote">' + esc(META.source) + ' · Chỉ dùng để tham khảo, học tập. <a href="#/nguon">Nguồn & miễn trừ</a></p>';

    Map.mount();
    var input = $('#qBig'), box = $('#sugBig');
    bindSugBox(box, input, function (it, inp) {
      box.hidden = true; inp.blur();
      if (it.ty === 'huyet') {
        Map.select(it.key, { scroll: true });
        var p = byId[it.key];
        if (p && (p.xs.length || p.ps.length)) { /* zoom after select */ }
      } else if (it.href) go(it.href);
    });
    var clr = $('#qBigClr');
    clr.addEventListener('click', function () { input.value = ''; clr.hidden = true; box.hidden = true; input.focus(); });
    scrollTop();
  }

  function quickChips() {
    return QUICK.map(function (k) { var c = condByKey[k]; return c ? '<a class="qchip" href="#/phac-do/' + k + '">' + esc(c.name) + '</a>' : ''; }).join('') +
      '<a class="qchip more" href="#/phac-do">Tất cả phác đồ ' + ic('chev') + '</a>';
  }

  function viewHuyetList(q) {
    setNav({ title: 'Huyệt' });
    setTab('huyet');
    if (q.zone) S.huyet.zone = q.zone;
    if (q.q != null) S.huyet.q = q.q;
    var app = $('#app');
    app.innerHTML =
      '<div class="pagehd"><h1 class="pt">Danh sách huyệt</h1><p class="ps">' + META.counts.points + ' huyệt có toạ độ trên bản đồ · ' + META.counts.refOnly + ' huyệt có trong bảng phân loại</p></div>' +
      '<div class="searchbox sm" id="listSearch">' + ic('search', 'si') +
      '<input id="qList" type="search" placeholder="Tìm theo số, mô tả, bộ phận…" autocomplete="off" value="' + esc(S.huyet.q) + '"></div>' +
      '<div class="fchips" id="zoneChips"></div>' +
      '<div class="pcount" id="pCount"></div><div class="pgrid" id="pGrid"></div>';
    var input = $('#qList');
    input.addEventListener('input', function () { S.huyet.q = input.value; paintHuyetGrid(); });
    paintHuyetChips();
    paintHuyetGrid();
    scrollTop();
  }
  function paintHuyetChips() {
    var el = $('#zoneChips'); if (!el) return;
    var html = '<button type="button" data-zone="all"' + (S.huyet.zone === 'all' ? ' class="on"' : '') + '>Tất cả</button>';
    zones.forEach(function (z) {
      if (z.k === 'khac') return;
      html += '<button type="button" data-zone="' + z.k + '"' + (S.huyet.zone === z.k ? ' class="on"' : '') + '>' + esc(z.n) + '</button>';
    });
    el.innerHTML = html;
    el.onclick = function (e) { var b = e.target.closest('[data-zone]'); if (!b) return; S.huyet.zone = b.dataset.zone; paintHuyetChips(); paintHuyetGrid(); };
  }
  function paintHuyetGrid() {
    var gEl = $('#pGrid'), cEl = $('#pCount'); if (!gEl) return;
    var nq = norm(S.huyet.q), toks = nq.split(' ').filter(Boolean);
    var list = P.filter(function (p) {
      if (S.huyet.zone !== 'all' && p.zone !== S.huyet.zone) return false;
      if (!toks.length) return true;
      var c = pcls[p.id] || {};
      var hay = norm([p.id, 'huyet ' + p.id, p.desc, p.loc, p.lm, zoneName[p.zone] || '',
        (c.parts || []).map(function (x) { return x.n + ' ' + x.g; }).join(' '),
        (c.effects || []).map(function (x) { return x.n; }).join(' '),
        (c.sensations || []).map(function (x) { return x.n; }).join(' ')].join(' '));
      return toks.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    cEl.textContent = list.length + ' huyệt' + (S.huyet.zone !== 'all' ? ' · ' + (zoneName[S.huyet.zone] || '') : '');
    gEl.innerHTML = list.map(function (p) {
      var sub = p.desc || (p.ref ? 'Chưa có toạ độ trong bảng công khai' : '');
      var meta = p.ref ? 'Trong bảng phân loại' : ('Ngang ' + p.row + ' · Dọc ' + p.col + ' · ' + (zoneName[p.zone] || ''));
      return '<a class="pcard" href="#/huyet/' + p.id + '"><span class="seal' + (p.main ? ' main' : '') + (p.ref ? ' ref' : '') + '">' + p.id + '</span>' +
        '<span class="pcard-b"><span class="pcard-d">' + esc(sub || ('Huyệt ' + p.id)) + '</span><span class="pcard-m">' + esc(meta) + '</span></span></a>';
    }).join('') || '<p class="empty">Không có huyệt nào khớp.</p>';
  }

  function pointNav(id) {
    var idx = -1;
    for (var i = 0; i < P.length; i++) if (P[i].id === id) { idx = i; break; }
    return { prev: idx > 0 ? P[idx - 1].id : null, next: idx >= 0 && idx < P.length - 1 ? P[idx + 1].id : null };
  }

  function viewPoint(id) {
    var p = byId[id];
    if (!p) { renderNotFound('Không tìm thấy huyệt ' + id); return; }
    setNav({ back: '#/huyet', title: 'Huyệt ' + id });
    setTab('huyet');
    var app = $('#app');
    var side = p.xs.length ? 'front' : 'side';
    var f = DC_FACE[side];
    var coords = side === 'front' ? p.xs : p.ps;
    var vb = { x: 0, y: 0, w: f.w, h: f.h };
    if (coords.length) {
      var c = coords[0], nw = f.w / 2.15, nh = nw * f.h / f.w;
      vb = { x: Math.max(0, Math.min(f.w - nw, c[0] - nw / 2)), y: Math.max(0, Math.min(f.h - nh, c[1] - nh / 2)), w: nw, h: nh };
    } else vb = { x: f.w * 0.2, y: f.h * 0.2, w: f.w * 0.6, h: f.h * 0.6 };
    var mini = '<svg class="ptmap" viewBox="' + [vb.x, vb.y, vb.w, vb.h].join(' ') + '" role="img" aria-label="Vị trí huyệt ' + id + '">' +
      '<defs><clipPath id="mclip-' + side + '"><path d="' + f.facePath + '"/></clipPath></defs>' +
      '<g class="base">' + f.base + '</g><g class="pts mini">' +
      P.filter(function (q) { return q.id !== id; }).map(function (q) {
        var cs = side === 'front' ? q.xs : q.ps;
        return cs.map(function (cc) { return '<circle class="mdot" cx="' + cc[0] + '" cy="' + cc[1] + '" r="3.6"/>'; }).join('');
      }).join('') +
      coords.map(function (cc) { return '<g class="mp on pulse" transform="translate(' + cc[0] + ' ' + cc[1] + ')"><circle class="ring" r="13"/><circle class="dot" r="5.6"/><text class="lab" x="9" y="5">' + id + '</text></g>'; }).join('') +
      '</g></svg>';

    var c = pcls[id] || {};
    var facts = [];
    if (p.ref) facts.push(['Bảng toạ độ', 'Chưa có trong bảng toạ độ công khai']);
    else {
      facts.push(['Mặt', p.side === 'front' ? 'Chính diện' : 'Bên mặt / vùng tai']);
      facts.push(['Tuyến ngang', p.row]);
      facts.push(['Tuyến dọc', p.col]);
      facts.push(['Vùng', zoneName[p.zone] || '—']);
    }
    var use = USES[id] || [];
    var nav = pointNav(id);

    var clsHtml = '';
    function clsBlock(title, arr, kind) {
      if (!arr || !arr.length) return '';
      return '<div class="clsblk"><h4>' + title + '</h4><div class="clschips">' + arr.map(function (x) {
        var label = kind === 'parts' ? x.g + ' › ' + x.n : x.n;
        var t = kind === 'parts' ? 'Bộ phận: ' + x.n + ' – ' + x.g : (kind === 'effects' ? 'Tác dụng: ' : 'Cảm giác: ') + x.n;
        return '<a class="cchip' + (x.main ? ' main' : '') + '" href="' + ptsHref(x.pts, (kind === 'parts' ? x.n : x.n), '', pickSide(x.pts)) + '" title="' + esc(t) + ' · xem trên bản đồ">' + esc(label) + (x.main ? ' ★' : '') + '</a>';
      }).join('') + '</div></div>';
    }
    clsHtml = clsBlock('Bộ phận cơ thể', c.parts, 'parts') + clsBlock('Tác dụng', c.effects, 'effects') + clsBlock('Cảm giác', c.sensations, 'sensations');

    app.innerHTML =
      '<section class="pt-hero">' +
      '<div class="ptmapwrap">' + mini + '<span class="ptmap-tag">' + (p.side === 'front' ? 'Mặt chính diện' : p.side === 'side' ? 'Bên mặt' : '') + '</span></div>' +
      '<div class="pt-id"><span class="seal xl' + (p.main ? ' main' : '') + '">' + id + '</span>' +
      '<div><h1 class="pt-name">Huyệt ' + id + '</h1>' +
      '<p class="pt-sub">' + esc(p.desc || (p.ref ? 'Có trong bảng phân loại – chưa có toạ độ trong bảng công khai' : 'Chưa có mô tả trong bảng toạ độ.')) + '</p>' +
      (p.main ? '<em class="tag main">Huyệt chính</em> ' : '') + '<em class="tag">' + esc(p.side === 'front' ? 'Chính diện' : p.side === 'side' ? 'Bên mặt & tai' : 'Bảng phân loại') + '</em>' +
      '</div></div></section>' +
      '<section class="card facts"><div class="fgrid">' + facts.map(function (f2) { return '<div class="fact"><span>' + esc(f2[0]) + '</span><b>' + esc(f2[1]) + '</b></div>'; }).join('') + '</div>' +
      (p.ref ? '' : '<a class="btn primary block" href="#/?pts=' + id + '&t=' + encodeURIComponent('Huyệt ' + id) + '&side=' + side + '">' + ic('map') + ' Mở trên bản đồ lớn</a>') +
      '</section>' +
      (p.desc ? '<section class="card"><div class="card-h">' + ic('info') + '<h2>Mô tả trong bảng toạ độ</h2></div><p class="p">' + esc(p.desc) + '</p></section>' : '') +
      (p.loc ? '<section class="card"><div class="card-h">' + ic('pin') + '<h2>Cách xác định</h2></div><p class="p">' + esc(p.loc) + '</p></section>' : '') +
      (p.lm ? '<section class="card"><div class="card-h">' + ic('pin') + '<h2>Huyệt mốc</h2></div><p class="p">' + esc(p.lm) + '</p></section>' : '') +
      (clsHtml ? '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Thuộc bảng phân loại</h2></div>' + clsHtml + (c.parts && c.parts.some(function (x) { return x.main; }) ? '<p class="fine">★ Huyệt chính – thường báo đau khi có bệnh.</p>' : '') + '</section>' : '') +
      (use.length ? '<section class="card"><div class="card-h">' + ic('book') + '<h2>Phác đồ dùng huyệt ' + id + '</h2><span class="cnt">' + use.length + '</span></div><div class="links">' +
        use.map(function (k) { var cc = condByKey[k]; return '<a class="lrow" href="#/phac-do/' + k + '"><span>' + esc(cc ? cc.name : k) + '</span>' + ic('chev') + '</a>'; }).join('') + '</div></section>' : '') +
      '<div class="pager">' +
      (nav.prev != null ? '<a class="pbtn" href="#/huyet/' + nav.prev + '">' + ic('back') + '<span><small>Huyệt trước</small><b>' + nav.prev + '</b></span></a>' : '<span></span>') +
      (nav.next != null ? '<a class="pbtn r" href="#/huyet/' + nav.next + '"><span><small>Huyệt sau</small><b>' + nav.next + '</b></span>' + ic('chev') + '</a>' : '<span></span>') +
      '</div>';
    scrollTop();
  }

  function viewPhacList(q) {
    setNav({ title: 'Phác đồ' });
    setTab('phac-do');
    if (q.q != null) S.phac.q = q.q;
    if (q.letter != null) S.phac.letter = q.letter;
    var app = $('#app');
    app.innerHTML =
      '<div class="pagehd"><h1 class="pt">Tra cứu cách chữa trị</h1><p class="ps">' + META.counts.conditions + ' phác đồ và bộ huyệt — gõ tên bệnh hoặc triệu chứng</p></div>' +
      '<div class="searchbox sm" id="listSearch">' + ic('search', 'si') +
      '<input id="qPhac" type="search" placeholder="VD: mất ngủ, đau dạ dày, huyết áp…" autocomplete="off" value="' + esc(S.phac.q) + '"></div>' +
      '<div class="fchips abc" id="letterChips"></div><div class="pcount" id="phacCount"></div><div class="clist" id="phacList"></div>';
    var input = $('#qPhac');
    input.addEventListener('input', function () { S.phac.q = input.value; paintPhacList(); });
    paintLetterChips(); paintPhacList();
    scrollTop();
  }
  function paintLetterChips() {
    var el = $('#letterChips'); if (!el) return;
    var letters = uniq(CD.map(function (c) { return c.letter; })).sort(function (a, b) { return a.localeCompare(b, 'vi'); });
    var html = '<button type="button" data-l="all"' + (S.phac.letter === 'all' ? ' class="on"' : '') + '>Tất cả</button>';
    letters.forEach(function (l) { html += '<button type="button" data-l="' + l + '"' + (S.phac.letter === l ? ' class="on"' : '') + '>' + l + '</button>'; });
    el.innerHTML = html;
    el.onclick = function (e) { var b = e.target.closest('[data-l]'); if (!b) return; S.phac.letter = b.dataset.l; paintLetterChips(); paintPhacList(); };
  }
  function condSub(c) {
    var parts = [];
    var nv = c.groups.reduce(function (n, g) { return n + g.variants.length; }, 0);
    if (nv) parts.push(nv + ' bộ huyệt');
    if (c.groups.length) parts.push(c.groups.map(function (g) { return g.src; }).join(' · '));
    if (c.article) parts.push('Bài giảng');
    return parts.join(' · ');
  }
  function paintPhacList() {
    var el = $('#phacList'), ce = $('#phacCount'); if (!el) return;
    var toks = norm(S.phac.q).split(' ').filter(Boolean);
    var list = CD.filter(function (c) {
      if (S.phac.letter !== 'all' && c.letter !== S.phac.letter) return false;
      if (!toks.length) return true;
      var hay = norm([c.name, (c.alt || []).join(' '), c.groups.map(function (g) { return g.src; }).join(' ')].join(' '));
      return toks.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    ce.textContent = list.length + ' phác đồ';
    el.innerHTML = list.map(function (c) {
      return '<a class="crow" href="#/phac-do/' + c.key + '"><span class="lseal">' + esc(c.letter) + '</span>' +
        '<span class="crow-b"><span class="crow-t">' + esc(c.name) + (c.article ? ' <em class="tag gold">Bài giảng</em>' : '') + '</span><span class="crow-s">' + esc(condSub(c)) + '</span></span>' + ic('chev', 'arr') + '</a>';
    }).join('') || '<p class="empty">Không tìm thấy phác đồ nào. Thử từ khoá ngắn hơn (vd “ngủ”, “dạ dày”).</p>';
  }

  function variantHtml(v, ck, cname) {
    var hasWords = v.text && /[A-Za-zÀ-ỹ]{3}/.test(v.text.replace(/\b(?:huyệt|H)\b/g, '').replace(/\d+/g, ''));
    var html = '<div class="var">';
    if (v.label) html += '<span class="vlab">' + esc(v.label) + '</span>';
    html += '<div class="vbody">' + chipsHtml(v.pts, v.main || []);
    if (hasWords) html += '<span class="vtext">' + esc(v.text) + '</span>';
    if (v.author) html += '<span class="vauth">' + esc(v.author) + '</span>';
    html += '</div>';
    if (v.pts && v.pts.length) html += mapBtn(v.pts, cname, ck);
    html += '</div>';
    return html;
  }

  function viewCondition(key) {
    var c = condByKey[key];
    if (!c) { renderNotFound('Không tìm thấy phác đồ này'); return; }
    setNav({ back: '#/phac-do', title: 'Phác đồ' });
    setTab('phac-do');
    var app = $('#app');
    var art = c.article ? artByKey[c.article] : null;
    var html = '<section class="cond-hero"><div class="bigseal">' + esc(c.letter) + '</div><div><h1 class="pt">' + esc(c.name) + '</h1>' +
      (c.alt && c.alt.length ? '<p class="alt">Còn gọi: ' + c.alt.map(esc).join(' · ') + '</p>' : '') +
      '<div class="ctags">' + c.groups.map(function (g) { return '<em class="tag">' + esc(g.src) + '</em>'; }).join(' ') + (art ? ' <em class="tag gold">Bài giảng chi tiết</em>' : '') + '</div></div></section>';

    if (!c.groups.length && !art) html += '<p class="empty">Phác đồ này chưa có bộ huyệt.</p>';

    c.groups.forEach(function (g) {
      html += '<section class="card grp"><div class="card-h">' + ic(g.src === 'Đặc hiệu' ? 'shield' : g.src === '52 phác đồ' ? 'book' : 'layers') +
        '<h2>' + esc(g.src === 'Đặc hiệu' ? 'Phác đồ đặc hiệu' : g.src === '52 phác đồ' ? '52 phác đồ thường dùng' : g.src === 'Vần A–D' ? 'Chữa bệnh theo vần' : g.src === 'Tác dụng' ? 'Bộ huyệt theo tác dụng' : 'Bộ huyệt theo triệu chứng cảm giác') + '</h2>' +
        '<span class="cnt">' + g.variants.length + '</span></div>' +
        g.variants.map(function (v) { return variantHtml(v, c.key, c.name); }).join('') + '</section>';
    });

    if (c.notes && c.notes.length) {
      html += '<section class="card notes"><div class="card-h">' + ic('info') + '<h2>Lưu ý &amp; ghi chú</h2></div><ul class="bul">' +
        c.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></section>';
    }

    if (art) {
      html += '<section class="card"><div class="card-h">' + ic('book') + '<h2>Bài giảng: ' + esc(art.title) + '</h2></div>' +
        '<p class="fine">' + esc(art.sub) + '</p>' +
        art.groups.map(function (g) {
          return '<div class="agroup"><div class="agroup-h">' + esc(g.n) + '</div><div class="var">' + chipsHtml(g.pts, []) + mapBtn(g.pts, g.n + ' – ' + art.title, c.key) + '</div></div>';
        }).join('') +
        '<a class="btn primary block" href="#/bai-giang/' + art.key + '">Đọc toàn bộ bài giảng ' + ic('chev') + '</a></section>';
    }

    var see = (c.see || []).slice();
    CD.forEach(function (o) { if (o.see && o.see.indexOf(c.key) >= 0 && see.indexOf(o.key) < 0 && o.key !== c.key) see.push(o.key); });
    if (see.length) {
      html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Xem thêm</h2></div><div class="links">' + see.map(function (k) {
        var cc = condByKey[k]; return cc ? '<a class="lrow" href="#/phac-do/' + k + '"><span>' + esc(cc.name) + '</span>' + ic('chev') + '</a>' : '';
      }).join('') + '</div></section>';
    }
    html += '<p class="srcnote">' + esc(META.source) + ' · <a href="#/nguon">Nguồn & miễn trừ</a></p>';
    app.innerHTML = html;
    scrollTop();
  }

  function viewArticle(key) {
    var a = artByKey[key];
    if (!a) { renderNotFound('Không tìm thấy bài giảng'); return; }
    setNav({ back: '#/phac-do/' + key, title: a.title });
    setTab('phac-do');
    var app = $('#app');
    var html = '<article class="art"><h1 class="pt">' + esc(a.title) + '</h1><p class="ps">' + esc(a.sub) + '</p>' +
      (a.groups && a.groups.length ? '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Bộ huyệt chính trong bài</h2></div>' +
        a.groups.map(function (g) { return '<div class="agroup"><div class="agroup-h">' + esc(g.n) + '</div><div class="var">' + chipsHtml(g.pts, []) + mapBtn(g.pts, g.n + ' – ' + a.title, key) + '</div></div>'; }).join('') + '</section>' : '') +
      '<section class="card artbody">' + blocksHtml(a.blocks) + '</section>' +
      '<a class="btn block" href="#/phac-do/' + key + '">' + ic('back') + ' Về trang phác đồ</a>' +
      '<p class="srcnote">' + esc(META.source) + '</p></article>';
    app.innerHTML = html;
    scrollTop();
  }

  function viewKyList() {
    setNav({ title: 'Kỹ thuật' });
    setTab('ky-thuat');
    var app = $('#app');
    app.innerHTML = '<div class="pagehd"><h1 class="pt">Kỹ thuật &amp; thủ pháp</h1><p class="ps">Cách khám, cách tác động và các nguyên tắc của Diện Chẩn</p></div>' +
      TEC.map(function (t) {
        return '<a class="card tcard" href="#/ky-thuat/' + t.key + '"><span class="tic">' + ic(t.key === 'thu-phap' ? 'tool' : t.key === 'bon-buoc' ? 'search' : t.key === 'gian-thuat' ? 'layers' : t.key === 'tung-hoanh' ? 'flip' : t.key === 'khong-dung-huyet' ? 'shield' : 'info') + '</span>' +
          '<span class="tcb"><b>' + esc(t.name) + '</b><span>' + esc(t.sub || '') + '</span></span>' + ic('chev', 'arr') + '</a>';
      }).join('') + '<p class="srcnote">' + esc(META.source) + '</p>';
    scrollTop();
  }
  function viewKy(key) {
    var t = tecByKey[key];
    if (!t) { renderNotFound('Không tìm thấy mục này'); return; }
    setNav({ back: '#/ky-thuat', title: 'Kỹ thuật' });
    setTab('ky-thuat');
    var app = $('#app');
    var html = '<div class="pagehd"><h1 class="pt">' + esc(t.name) + '</h1><p class="ps">' + esc(t.sub || '') + '</p></div>';
    if (t.intro) html += '<p class="lead">' + esc(t.intro) + '</p>';
    if (t.items && t.items.length) html += '<section class="card"><ol class="numlist">' + t.items.map(function (i) { return '<li><span>' + i.n + '</span><p>' + esc(i.v) + '</p></li>'; }).join('') + '</ol></section>';
    if (t.blocks && t.blocks.length) html += '<section class="card artbody">' + blocksHtml(t.blocks) + '</section>';
    html += '<p class="srcnote">' + esc(META.source) + '</p>';
    app.innerHTML = html;
    scrollTop();
  }

  function viewCoSo() {
    setNav({ title: 'Cơ sở' });
    setTab('co-so');
    var app = $('#app');
    var rows = [];
    GUI.forEach(function (g) { rows.push('<a class="lrow" href="#/co-so/' + g.key + '"><span><b>' + esc(g.name) + '</b><small>' + esc(g.sub) + '</small></span>' + ic('chev') + '</a>'); });
    rows.push('<a class="lrow" href="#/phan-loai"><span><b>Bảng phân loại huyệt</b><small>Theo bộ phận cơ thể · tác dụng · cảm giác</small></span>' + ic('chev') + '</a>');
    rows.push('<a class="lrow" href="#/do-hinh"><span><b>Đồ hình phản chiếu</b><small>Nội tạng · ngoại vi · 32 đồ hình · 6 vùng bạch huyết</small></span>' + ic('chev') + '</a>');
    rows.push('<a class="lrow" href="#/nguon"><span><b>Nguồn tư liệu &amp; miễn trừ</b><small>Dữ liệu công khai, phạm vi và lưu ý sử dụng</small></span>' + ic('chev') + '</a>');
    app.innerHTML = '<section class="about"><div class="about-top"><span class="bigmark">' + LOGO + '</span><div><h1 class="pt">Diện Chẩn</h1><p class="ps">Phương pháp Diện Chẩn – Điều khiển Liệu pháp (FACY) do GS.TSKH Bùi Quốc Châu sáng tạo từ ngày 26/3/1980: chẩn đoán và tác động qua vùng mặt bằng đồ hình phản chiếu và sinh huyệt.</p></div></div>' +
      '<div class="statrow light"><div><b>' + META.counts.points + '</b><span>huyệt có toạ độ</span></div><div><b>' + META.counts.conditions + '</b><span>phác đồ</span></div><div><b>' + META.counts.parts + '</b><span>mục bộ phận</span></div></div></section>' +
      '<section class="card links">' + rows.join('') + '</section>' +
      '<p class="srcnote">' + esc(META.source) + '</p>';
    scrollTop();
  }
  function viewGuide(key) {
    var g = guiByKey[key];
    if (!g) { renderNotFound('Không tìm thấy mục này'); return; }
    setNav({ back: '#/co-so', title: 'Cơ sở' });
    setTab('co-so');
    var app = $('#app');
    app.innerHTML = '<div class="pagehd"><h1 class="pt">' + esc(g.name) + '</h1><p class="ps">' + esc(g.sub || '') + '</p></div>' +
      '<section class="card artbody">' + blocksHtml(g.blocks) + '</section><p class="srcnote">' + esc(META.source) + '</p>';
    scrollTop();
  }

  function viewPhanLoai(q) {
    setNav({ back: '#/co-so', title: 'Bảng phân loại' });
    setTab('co-so');
    if (q.tab) S.phanloai.tab = q.tab;
    S.phanloai.q = q.q || '';
    var app = $('#app');
    app.innerHTML = '<div class="pagehd"><h1 class="pt">Bảng phân loại huyệt</h1><p class="ps">Theo bộ phận cơ thể, tác dụng và triệu chứng cảm giác (GS.TSKH Bùi Quốc Châu)</p></div>' +
      '<div class="seg wide" id="plTabs"><button type="button" data-tab="bo-phan">Bộ phận</button><button type="button" data-tab="tac-dung">Tác dụng</button><button type="button" data-tab="cam-giac">Cảm giác</button></div>' +
      '<div class="searchbox sm" id="listSearch">' + ic('search', 'si') + '<input id="qPl" type="search" placeholder="Lọc theo tên bộ phận, tác dụng…" value="' + esc(S.phanloai.q) + '"></div>' +
      '<div class="pcount" id="plCount"></div><div id="plBody"></div>';
    var inp = $('#qPl');
    inp.addEventListener('input', function () { S.phanloai.q = inp.value; paintPhanLoai(); });
    var tabs = $('#plTabs');
    tabs.onclick = function (e) { var b = e.target.closest('[data-tab]'); if (!b) return; S.phanloai.tab = b.dataset.tab; S.phanloai.q = ''; inp.value = ''; paintPhanLoai(); };
    paintPhanLoai();
    scrollTop();
  }
  function paintPhanLoai() {
    $$('#plTabs [data-tab]').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === S.phanloai.tab); });
    var body = $('#plBody'), cnt = $('#plCount'); if (!body) return;
    var nq = norm(S.phanloai.q), toks = nq.split(' ').filter(Boolean);
    function ok(txt) { var h = norm(txt); return toks.every(function (t) { return h.indexOf(t) >= 0; }); }
    var html = '', n = 0;
    if (S.phanloai.tab === 'bo-phan') {
      CL.parts.forEach(function (g) {
        var items = g.items.filter(function (it) { return !toks.length || ok(it.n + ' ' + g.g); });
        if (!items.length) return;
        html += '<section class="card cls-g"><div class="card-h"><h2>' + esc(g.g) + '</h2><span class="cnt">' + items.length + '</span></div>';
        items.forEach(function (it) {
          n++;
          html += '<div class="cls-row"><div class="cls-n">' + esc(it.n) + '</div><div class="cls-p">' + chipsHtml(it.pts, it.main) + mapBtn(it.pts, it.n + ' (' + g.g + ')') + '</div></div>';
        });
        html += '</section>';
      });
    } else {
      var arr = S.phanloai.tab === 'tac-dung' ? CL.effects : CL.sensations;
      html += '<section class="card cls-g"><div class="card-h"><h2>' + (S.phanloai.tab === 'tac-dung' ? 'Theo tác dụng' : 'Theo triệu chứng cảm giác') + '</h2><span class="cnt">' + arr.length + '</span></div>';
      arr.forEach(function (it) {
        if (!ok(it.n)) return;
        n++;
        html += '<div class="cls-row"><div class="cls-n">' + esc(it.n) + '</div><div class="cls-p">' + chipsHtml(it.pts, it.main) + mapBtn(it.pts, it.n) + '</div></div>';
      });
      html += '</section>';
    }
    cnt.textContent = n + ' mục';
    body.innerHTML = html || '<p class="empty">Không có mục nào khớp.</p>';
  }

  function viewDoHinh() {
    setNav({ back: '#/co-so', title: 'Đồ hình' });
    setTab('co-so');
    var app = $('#app');
    app.innerHTML = '<div class="pagehd"><h1 class="pt">Đồ hình phản chiếu</h1><p class="ps">Bản đồ phản chiếu các bộ phận cơ thể và nội tạng lên gương mặt</p></div>' +
      DIA.map(function (d) {
        return '<a class="card tcard" href="#/do-hinh/' + d.key + '"><span class="tic">' + ic('layers') + '</span><span class="tcb"><b>' + esc(d.name) + '</b><span>' + esc(d.sub || '') + '</span></span>' + ic('chev', 'arr') + '</a>';
      }).join('') + '<p class="srcnote">' + esc(META.source) + '</p>';
    scrollTop();
  }
  function viewDoHinhDetail(key) {
    var d = diaByKey[key];
    if (!d) { renderNotFound('Không tìm thấy đồ hình'); return; }
    setNav({ back: '#/do-hinh', title: 'Đồ hình' });
    setTab('co-so');
    var app = $('#app');
    var html = '<div class="pagehd"><h1 class="pt">' + esc(d.name) + '</h1><p class="ps">' + esc(d.sub || '') + '</p></div>';
    if (d.intro) html += '<p class="lead">' + esc(d.intro) + '</p>';
    if (d.pairs && d.pairs.length) {
      html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Vùng trên mặt → cơ quan</h2></div><div class="pairlist">' +
        d.pairs.map(function (p) { return '<div class="pair"><span class="pn">' + esc(p.n) + '</span><div><b>' + esc(p.organ) + '</b><span>' + esc(p.face) + '</span></div></div>'; }).join('') + '</div></section>';
    }
    if (d.groups && d.groups.length) {
      d.groups.forEach(function (g) {
        html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>' + esc(g.name) + '</h2></div><ol class="deflist">' +
          g.face.map(function (x, i) { return '<li><span>' + (g.name.indexOf('Âm') >= 0 ? '' : '') + (i === 0 && g.face.length > 15 ? '' : '') + '</span>' + esc(x) + '</li>'; }).join('') + '</ol>' +
          '<p class="fine"><b>Cơ thể tương ứng:</b> ' + esc(g.body) + '</p></section>';
      });
    }
    if (d.items && d.items.length) {
      html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Danh mục</h2></div><ol class="deflist">' + d.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></section>';
    }
    if (d.blocks && d.blocks.length) html += '<section class="card artbody">' + blocksHtml(d.blocks) + '</section>';
    if (d.extra && d.extra.length) {
      html += d.extra.map(function (e) {
        return '<section class="card"><div class="card-h">' + ic('layers') + '<h2>' + esc(e.name) + '</h2></div>' + (e.list && e.list.length ? '<ul class="bul">' + e.list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</section>';
      }).join('');
    }
    if (d.others && d.others.length) html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Đồ hình khác</h2></div><ul class="bul">' + d.others.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
    html += '<p class="srcnote">' + esc(META.source) + '</p>';
    app.innerHTML = html;
    scrollTop();
  }

  function viewNguon() {
    setNav({ back: '#/co-so', title: 'Nguồn & miễn trừ' });
    setTab('co-so');
    var app = $('#app');
    var c = META.counts;
    app.innerHTML = '<div class="pagehd"><h1 class="pt">Nguồn tư liệu &amp; miễn trừ</h1><p class="ps">Ứng dụng tra cứu, tổng hợp từ nguồn công khai</p></div>' +
      '<section class="card"><div class="card-h">' + ic('book') + '<h2>Nguồn dữ liệu</h2></div><p class="p">' + esc(META.source) + ' — ' + esc(META.sourceUrl) + '</p>' +
      '<ul class="bul"><li>Bảng tìm huyệt Diện Chẩn trên mặt (Sách Thực hành Diện Chẩn Điều khiển Liệu pháp – Phần 02)</li><li>Bảng phân loại huyệt Diện Chẩn (Bài giảng – Phần 17)</li>' +
      '<li>52 phác đồ Diện Chẩn thường dùng (Vũ Văn Hội tổng hợp)</li><li>Giới thiệu một số phác đồ Diện Chẩn đặc hiệu (Bài giảng – Phần 21)</li><li>Diện Chẩn chữa bệnh theo vần A–D</li>' +
      '<li>Bài giảng: Diện Chẩn là gì (Phần 01), Bốn bước khám bệnh (Phần 5), Cảm mạo (Phần 7), Mất ngủ &amp; Nhức đầu (Phần 8), Tăng huyết áp (Phần 10), Đau dạ dày (Phần 12), Kiết lỵ (Phần 13), Yếu sinh lý (Phần 15)</li>' +
      '<li>Các thủ pháp trong Diện Chẩn (Phần 02), Các kỹ thuật điều trị trong Diện Chẩn, Tổng quát 32 giản thuật, 8 nguyên tắc điều trị không dùng huyệt, 5 phương pháp – 5 nguyên tắc</li>' +
      '<li>Đồ hình phản chiếu nội tạng, ngoại vi; 6 vùng phản chiếu hệ bạch huyết; danh mục 32 đồ hình và Kỹ thuật Tung Hoành Ngang Dọc (dienchanviet.vn)</li></ul></section>' +
      '<section class="card"><div class="card-h">' + ic('info') + '<h2>Phạm vi dữ liệu</h2></div><div class="fgrid two">' +
      '<div class="fact"><span>Huyệt có toạ độ</span><b>' + c.points + '</b></div><div class="fact"><span>— chính diện / bên mặt</span><b>' + c.front + ' / ' + c.side + '</b></div>' +
      '<div class="fact"><span>Huyệt chính (★)</span><b>' + c.main + '</b></div><div class="fact"><span>Huyệt chỉ có trong bảng phân loại</span><b>' + c.refOnly + '</b></div>' +
      '<div class="fact"><span>Phác đồ &amp; bộ huyệt</span><b>' + c.conditions + '</b></div><div class="fact"><span>Bài giảng chi tiết</span><b>' + c.articles + '</b></div>' +
      '<div class="fact"><span>Mục bộ phận cơ thể</span><b>' + c.parts + '</b></div><div class="fact"><span>Tác dụng / cảm giác</span><b>' + c.effects + ' / ' + c.sensations + '</b></div></div>' +
      '<p class="fine">Toạ độ trên bản đồ được vẽ theo tuyến ngang I–XII và tuyến dọc O–Q của bảng tìm huyệt (12 tuyến ngang chia đều, tuyến dọc theo mốc giải phẫu). Đây là sơ đồ để định hướng — khi tìm huyệt thực tế hãy dùng que dò theo hướng dẫn “Cách xác định”.</p></section>' +
      '<section class="card warn"><div class="card-h">' + ic('shield') + '<h2>Miễn trừ</h2></div><p class="p">Thông tin chỉ phục vụ tra cứu, học tập và tham khảo. Đây không phải là chỉ định y khoa và không thay thế việc khám, chẩn đoán, điều trị của bác sĩ. Không tự chữa bệnh nặng, cấp cứu (ngất xỉu, trúng gió, đau ngực…) bằng phương pháp này — hãy gọi cấp cứu. Tránh tác động mạnh lên vùng tổn thương, nhiễm trùng, mụn nhọt; thận trọng với người già, trẻ nhỏ, phụ nữ có thai.</p></section>' +
      '<p class="srcnote">Dữ liệu biên soạn ngày ' + esc(META.built) + '.</p>';
    scrollTop();
  }

  function viewSearch(q) {
    var query = q.q || '';
    setNav({ title: 'Tìm kiếm' });
    setTab('');
    var app = $('#app');
    app.innerHTML = '<div class="searchbox sm" id="allSearch">' + ic('search', 'si') + '<input id="qAll" type="search" placeholder="Tìm huyệt, phác đồ, kỹ thuật…" value="' + esc(query) + '"></div><div id="allRes"></div>';
    var inp = $('#qAll');
    function paint() {
      var qq = inp.value.trim();
      var el = $('#allRes');
      if (!qq) { el.innerHTML = '<div class="sug-h">Phác đồ thường gặp</div><div class="sug-chips wrap">' + QUICK.map(function (k) { var c = condByKey[k]; return c ? '<a class="qchip" href="#/phac-do/' + k + '">' + esc(c.name) + '</a>' : ''; }).join('') + '</div>'; return; }
      var res = search(qq, 80);
      if (!res.length) { el.innerHTML = '<p class="empty">Không tìm thấy “' + esc(qq) + '”.</p>'; return; }
      var groups = { huyet: 'Huyệt', phac: 'Phác đồ', bo: 'Bảng phân loại', kt: 'Kỹ thuật', cs: 'Cơ sở', dh: 'Đồ hình' };
      var byTy = {}, html = '';
      res.forEach(function (it) { (byTy[it.ty] = byTy[it.ty] || []).push(it); });
      orderByType(byTy).forEach(function (ty) {
        if (!byTy[ty]) return;
        html += '<div class="sug-h">' + groups[ty] + '</div><section class="card suglist">';
        byTy[ty].forEach(function (it) {
          html += '<a class="srow" href="' + it.href + '">' + sugIcon(it) + '<span class="sug-b"><span class="sug-t">' + esc(it.title) + '</span><span class="sug-s">' + esc(it.sub || '') + '</span></span>' + ic('chev', 'arr') + '</a>';
        });
        html += '</section>';
      });
      el.innerHTML = html;
    }
    inp.addEventListener('input', paint);
    paint();
    scrollTop();
  }

  function renderNotFound(msg) {
    setNav({ back: '#/', title: 'Không tìm thấy' });
    setTab('');
    var app = $('#app');
    app.innerHTML = '<div class="notfound"><span class="bigseal">?</span><h1 class="pt">' + esc(msg || 'Không tìm thấy nội dung') + '</h1><a class="btn primary" href="#/">Về bản đồ</a></div>';
    scrollTop();
  }

  // ------------------------------------------------------------------ router
  function route() {
    var raw = location.hash.replace(/^#/, '') || '/';
    var qi = raw.indexOf('?'), q = {};
    if (qi >= 0) {
      raw.slice(qi + 1).split('&').forEach(function (kv) {
        var i = kv.indexOf('='); if (i < 0) return;
        try { q[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } catch (e) { }
      });
      raw = raw.slice(0, qi);
    }
    var parts = raw.split('/').filter(Boolean).map(function (p) { try { return decodeURIComponent(p); } catch (e) { return p; } });
    var sec = parts[0] || '';
    var id = parts[1] || '';
    closeOverlay();
    if (sec === '') viewMap(q);
    else if (sec === 'huyet') { if (id) viewPoint(parseInt(id, 10)); else viewHuyetList(q); }
    else if (sec === 'phac-do') { if (id) viewCondition(id); else viewPhacList(q); }
    else if (sec === 'bai-giang') viewArticle(id);
    else if (sec === 'ky-thuat') { if (id) viewKy(id); else viewKyList(); }
    else if (sec === 'co-so') { if (id) viewGuide(id); else viewCoSo(); }
    else if (sec === 'phan-loai') viewPhanLoai(q);
    else if (sec === 'do-hinh') { if (id) viewDoHinhDetail(id); else viewDoHinh(); }
    else if (sec === 'nguon') viewNguon();
    else if (sec === 'tim') viewSearch(q);
    else renderNotFound('Đường dẫn không hợp lệ');
    var main = $('#app'); if (main) main.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    applyTheme(S.theme);
    // overlay markup
    var ov = document.createElement('div');
    ov.id = 'searchOv'; ov.className = 'ov'; ov.hidden = true;
    ov.innerHTML = '<div class="ov-inner"><div class="searchbox" id="ovSearch">' + ic('search', 'si') +
      '<input id="qOv" type="search" placeholder="Tìm huyệt, phác đồ, triệu chứng…" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="clr" id="ovClose" aria-label="Đóng">' + ic('close') + '</button></div><div class="sugbox static" id="sugOv" hidden></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov) closeOverlay(); });
    $('#ovClose').addEventListener('click', closeOverlay);
    var qOv = $('#qOv'), sugOv = $('#sugOv');
    bindSugBox(sugOv, qOv, function (it) { closeOverlay(); go(it.href); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeOverlay(); $$('.sugbox').forEach(function (b) { b.hidden = true; }); }
      if (e.key === '/' && !/input|textarea/i.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); var qb = $('#qBig'); if (qb) qb.focus(); else openOverlay(); }
    });
    document.addEventListener('click', function (e) {
      $$('.sugbox').forEach(function (b) {
        if (b.hidden) return;
        if (b.id === 'sugOv') return;
        var box = b.closest('.searchbox');
        if (box && !box.contains(e.target)) b.hidden = true;
      });
    });
    window.addEventListener('hashchange', route);
    route();
    // PWA service worker (only when served over http/https)
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
    }
    window.__dc = { search: search, byId: byId, condByKey: condByKey, Map: Map, P: P, CD: CD, CL: CL };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
