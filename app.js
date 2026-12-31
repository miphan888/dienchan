/* Diện Chẩn — Sổ tay huyệt diện chẩn & phác đồ (vanilla JS, offline)
   Style: Team light paper — #f5f5f7 canvas, white cards, graphite type, Tesla red accent, 56px bar, 12px radius. */
(function () {
  'use strict';

  // ------------------------------------------------------------------ data
  var P = window.DC.points, CL = DC.classify, CD = DC.conditions, ART = DC.articles || [],
      TEC = DC.techniques || [], DIA = DC.diagrams || [], GUI = DC.guides || [], META = DC.meta, USES = DC.uses || {},
      DET = window.DC.detailed || [], ARTS = window.DC_ART || {};
  var byId = {}, condByKey = {}, artByKey = {}, tecByKey = {}, diaByKey = {}, guiByKey = {}, detByKey = {};
  P.forEach(function (p) { byId[p.id] = p; });
  CD.forEach(function (c) { condByKey[c.key] = c; });
  ART.forEach(function (a) { artByKey[a.key] = a; });
  TEC.forEach(function (t) { tecByKey[t.key] = t; });
  DIA.forEach(function (d) { diaByKey[d.key] = d; });
  GUI.forEach(function (g) { guiByKey[g.key] = g; });
  DET.forEach(function (d) { detByKey[d.id] = d; });
  var zones = META.zones, zoneName = {};
  zones.forEach(function (z) { zoneName[z.k] = z.n; });
  var GF = DC_CHART.grid;
  var CH = DC_CHART;
  function cpos(id, side) { var r = CH.pos[id]; return r ? (r[side] || null) : null; }
  function anyPos(id) { var r = CH.pos[id]; return r ? (r.front || r.side || null) : null; }
  function chartSideOf(id) { var r = CH.pos[id]; return r ? (r.front ? 'front' : 'side') : null; }
  function isPair(p) { return !!(p && p.xs && p.xs.length > 1); }
  var TABS = [['map', '', 'Bản đồ'], ['huyet', 'huyet', 'Huyệt'], ['phac-do', 'phac-do', 'Phác đồ'], ['ky-thuat', 'ky-thuat', 'Kỹ thuật'], ['do-hinh', 'do-hinh', 'Đồ hình'], ['co-so', 'co-so', 'Cơ sở']];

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
  function go(href) { if (location.hash === href) route(); else location.hash = href; }

  var IC = {
    search: '<circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.6 4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    back: '<path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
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
    expand: '<path d="M9 4.4H4.4V9M15 4.4h4.6V9M9 19.6H4.4V15M15 19.6h4.6V15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
    chev: '<path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    shield: '<path d="M12 21c4.6-2.2 6.6-5.4 6.6-9.6V6.2L12 3.4 5.4 6.2v5.2C5.4 15.6 7.4 18.8 12 21Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 12 2.2 2.2L15 10" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    layers: '<path d="m12 3.6 8.6 4.6L12 12.8 3.4 8.2 12 3.6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m3.8 12.2 8.2 4.4 8.2-4.4M3.8 16l8.2 4.4 8.2-4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    hand: '<path d="M8.2 12.6V4.6a1.6 1.6 0 0 1 3.2 0v6.2M11.4 10.4V3.4a1.6 1.6 0 0 1 3.2 0v7.2M14.6 11V4.8a1.6 1.6 0 0 1 3.2 0V14a6 6 0 0 1-6 6h-.9a5 5 0 0 1-4-2l-3.2-4.3a1.6 1.6 0 0 1 2.5-2l1.9 1.9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    spine: '<path d="M12 3.6c-0 0-3.4 3.6-3.4 6.4v4.4c0 2.4-1.6 3.4-1.6 3.4M12 3.6c0 0 3.4 3.6 3.4 6.4v4.4c0 2.4 1.6 3.4 1.6 3.4" fill="none" stroke="currentColor" stroke-width="0"/>'
  };

  var LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="url(#lg)"/><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ee3a52"/><stop offset="1" stop-color="#c4122b"/></linearGradient></defs><circle cx="20" cy="17.2" r="7.4" fill="none" stroke="#fff" stroke-width="1.7" stroke-opacity=".95"/><circle cx="20" cy="17.2" r="1.9" fill="#fff"/><path d="M20 5.4v3M20 26v3M10.4 17.2h2.6M27 17.2h2.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-opacity=".95"/><path d="M13.6 30.3c1.9 1.5 4 2.3 6.4 2.3s4.5-.8 6.4-2.3" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-opacity=".85"/></svg>';

  // ------------------------------------------------------------------ state
  var S = {
    huyet: { zone: 'all', q: '' },
    phac: { letter: 'all', q: '', detail: false },
    phanloai: { tab: 'bo-phan', q: '' }
  };

  // ------------------------------------------------------------------ indexes
  var pcls = {};
  function pcl(id) { return pcls[id] || (pcls[id] = { parts: [], effects: [], sensations: [] }); }
  CL.parts.forEach(function (g) {
    g.items.forEach(function (it) {
      it.pts.forEach(function (id) { pcl(id).parts.push({ g: g.g, n: it.n, main: it.main.indexOf(id) >= 0, pts: it.pts }); });
    });
  });
  CL.effects.forEach(function (it) { it.pts.forEach(function (id) { pcl(id).effects.push({ n: it.n, main: it.main.indexOf(id) >= 0, pts: it.pts }); }); });
  CL.sensations.forEach(function (it) { it.pts.forEach(function (id) { pcl(id).sensations.push({ n: it.n, main: it.main.indexOf(id) >= 0, pts: it.pts }); }); });

  // condition point sets + related conditions (shared points)
  var condPts = {}, RELATED_C = {};
  CD.forEach(function (c) {
    var s = {};
    c.groups.forEach(function (g) { g.variants.forEach(function (v) { v.pts.forEach(function (id) { s[id] = 1; }); }); });
    (c.details || []).forEach(function (d) { (detByKey[d] ? detByKey[d].pts : []).forEach(function (id) { s[id] = 1; }); });
    condPts[c.key] = s;
  });
  CD.forEach(function (a, ai) {
    for (var bi = ai + 1; bi < CD.length; bi++) {
      var b = CD[bi], n = 0;
      for (var k in condPts[a.key]) if (condPts[b.key][k]) n++;
      if (n >= 3) {
        (RELATED_C[a.key] = RELATED_C[a.key] || []).push([b.key, n]);
        (RELATED_C[b.key] = RELATED_C[b.key] || []).push([a.key, n]);
      }
    }
  });
  Object.keys(RELATED_C).forEach(function (k) { RELATED_C[k].sort(function (x, y) { return y[1] - x[1]; }); RELATED_C[k] = RELATED_C[k].slice(0, 8); });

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
    var dt = (c.details || []).map(function (d) { return detByKey[d] ? detByKey[d].title : ''; }).join(' ');
    var sub = 'Phác đồ';
    if (c.article) sub += ' · bài giảng';
    if (c.details && c.details.length) sub += ' · ' + c.details.length + ' phác đồ chi tiết';
    if (nv) sub += ' · ' + nv + ' bộ huyệt';
    addIndex({ ty: 'phac', key: c.key, title: c.name, sub: sub, kw: (c.alt || []).join(' ') + ' ' + srcs + ' ' + dt + ' ' + (c.groups.map(function (g) { return g.variants.map(function (v) { return (v.text || ''); }).join(' '); }).join(' ')), href: '#/phac-do/' + c.key });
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
  DIA.forEach(function (d) { addIndex({ ty: 'dh', key: d.key, title: d.name, sub: 'Đồ hình · ' + (d.sub || ''), kw: d.sub, href: '#/do-hinh/' + d.key }); });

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
  var TYPE_LABEL = { huyet: 'Huyệt', phac: 'Phác đồ', bo: 'Bảng phân loại', kt: 'Kỹ thuật', cs: 'Cơ sở', dh: 'Đồ hình' };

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
  function fillSugs(box, q) {
    var html = '';
    if (!norm(q)) {
      html += '<div class="sug-h">Phác đồ thường gặp</div><div class="sug-chips">';
      QUICK.forEach(function (k) { var c = condByKey[k]; if (c) html += '<button type="button" class="qchip" data-href="#/phac-do/' + k + '">' + esc(c.name) + '</button>'; });
      html += '</div><div class="sug-h">Huyệt thường dùng</div><div class="sug-chips">';
      QUICK_PTS.forEach(function (id) { html += '<button type="button" class="qchip" data-pt="' + id + '">Huyệt ' + id + '</button>'; });
      html += '</div>';
      box.innerHTML = html; SUGS = []; box.hidden = false;
      return;
    }
    var res = search(q, 24);
    SUGS = res;
    if (!res.length) {
      box.innerHTML = '<div class="sug-empty">Không tìm thấy “' + esc(q) + '”. Thử số huyệt (vd 127) hoặc tên bệnh (vd mất ngủ).</div>';
      box.hidden = false; return;
    }
    var byTy = {};
    res.forEach(function (it, i) { it._idx = i; (byTy[it.ty] = byTy[it.ty] || []).push(it); });
    orderByType(byTy).forEach(function (ty) {
      html += '<div class="sug-h">' + TYPE_LABEL[ty] + '</div><div class="sug-g">';
      byTy[ty].forEach(function (it) { html += sugRow(it, it._idx); });
      html += '</div>';
    });
    if (res.length >= 6) html += '<button type="button" class="sug-all" data-href="#/tim?q=' + encodeURIComponent(q) + '">Xem tất cả kết quả ' + ic('chev') + '</button>';
    box.innerHTML = html; box.hidden = false;
  }
  function bindSugBox(box, input, pick) {
    input.addEventListener('input', function () {
      fillSugs(box, input.value);
      var clr = $('#' + input.id + 'Clr'); if (clr) clr.hidden = !input.value;
    });
    input.addEventListener('focus', function () { fillSugs(box, input.value); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { box.hidden = true; input.blur(); } });
    box.addEventListener('click', function (e) {
      var q = e.target.closest('.qchip'); if (q) { if (q.dataset.href) go(q.dataset.href); else if (q.dataset.pt) pick({ ty: 'huyet', key: +q.dataset.pt }, input); return; }
      var all = e.target.closest('.sug-all'); if (all) { go(all.dataset.href); return; }
      var row = e.target.closest('.sug'); if (row) { var it = SUGS[+row.dataset.i]; if (it) pick(it, input); }
    });
  }

  // ------------------------------------------------------------------ overlay search
  function openOverlay() {
    var ov = $('#searchOv'), input = $('#qOv'), box = $('#sugOv');
    ov.hidden = false; document.body.classList.add('ov-open');
    input.value = '';
    fillSugs(box, '');
    setTimeout(function () { input.focus(); }, 30);
  }
  function closeOverlay() { var ov = $('#searchOv'); if (ov) ov.hidden = true; document.body.classList.remove('ov-open'); }

  // ------------------------------------------------------------------ map module
  var Map = (function () {
    var st = {
      side: 'front', vb: { front: null, side: null }, grid: false, nums: false,
      mirror: localStorage.getItem('dienchan_mirror') === '1',
      sel: null, hl: [], hlTitle: '', hlKey: ''
    };
    var svg = null, hoverId = null, dragged = false, lastTap = 0, lastTapX = 0, lastTapY = 0, drag = null;

    function g() { return DC_CHART.of(st.side); }
    function isZoomed() { var v = st.vb[st.side]; return !!v && v.w < g().w - 1; }
    function curVb() { return st.vb[st.side] || { x: 0, y: 0, w: g().w, h: g().h }; }
    function vbStr(v) { return [v.x, v.y, v.w, v.h].map(function (n) { return Math.round(n * 100) / 100; }).join(' '); }

    function gridLines(side) {
      var cf = g(), out = '', r0 = cf.rows[0], r12 = cf.rows[cf.rows.length - 1];
      cf.rows.forEach(function (y) { out += '<line x1="46" y1="' + y + '" x2="' + (cf.w - 46) + '" y2="' + y + '"/>'; });
      if (side === 'front') {
        Object.keys(cf.cols).forEach(function (c) {
          var d = cf.cols[c]; if (!d) return;
          out += '<line x1="' + (cf.cx - d) + '" y1="' + r0 + '" x2="' + (cf.cx - d) + '" y2="' + r12 + '"/>';
          out += '<line x1="' + (cf.cx + d) + '" y1="' + r0 + '" x2="' + (cf.cx + d) + '" y2="' + r12 + '"/>';
        });
        out += '<line x1="' + cf.cx + '" y1="' + r0 + '" x2="' + cf.cx + '" y2="' + r12 + '" class="axis"/>';
      } else {
        Object.keys(cf.cols).forEach(function (c) { out += '<line x1="' + cf.cols[c] + '" y1="' + r0 + '" x2="' + cf.cols[c] + '" y2="' + r12 + '"/>'; });
      }
      return out;
    }

    function pointGroups() {
      var side = st.side, arr = [];
      P.forEach(function (p) {
        var c = cpos(p.id, side);
        if (!c) return;
        var coords = [c];
        if (side === 'front' && isPair(p) && !st.mirror) coords.push([2 * g().cx - c[0], c[1]]);
        var on = st.sel === p.id, hl = st.hl.indexOf(p.id) >= 0;
        coords.forEach(function (cc) {
          var x = st.mirror ? 2 * g().cx - cc[0] : cc[0], y = cc[1];
          var cl = 'mp' + (p.main ? ' main' : '') + (hl ? ' hl' : '') + (on ? ' on' : '');
          arr.push({ ord: on ? 3 : hl ? 2 : 1, html: '<g class="' + cl + '" data-id="' + p.id + '" data-x="' + x + '" data-y="' + y + '" transform="translate(' + x + ' ' + y + ')"><circle class="hit" r="14"/><circle class="ring" r="9.5"/><circle class="dot" r="4"/><text class="lab">' + p.id + '</text></g>' });
        });
      });
      arr.sort(function (a, b) { return a.ord - b.ord; });
      return arr.map(function (a) { return a.html; }).join('');
    }

    function buildSvg() {
      return '<svg class="mapsvg chartmap' + (st.hl.length ? ' has-hl' : '') + (isZoomed() ? ' zoomed' : '') + '" id="mapSvg" viewBox="' + vbStr(curVb()) + '" role="img" aria-label="Bản đồ huyệt Diện Chẩn">' +
        DC_CHART.img(st.side) +
        '<g class="grid" id="gGrid"' + (st.grid ? '' : ' style="display:none"') + '>' + gridLines(st.side) + '</g>' +
        '<g class="pts" id="gPts">' + pointGroups() + '</g>' +
        '</svg>';
    }
    function refreshPoints() {
      if (!svg) return;
      var gp = $('#gPts', svg); if (gp) gp.innerHTML = pointGroups();
      svg.classList.toggle('has-hl', st.hl.length > 0);
      layoutLabels();
    }
    function applyVb() {
      if (!svg) return;
      svg.setAttribute('viewBox', vbStr(curVb()));
      var z = isZoomed();
      svg.classList.toggle('zoomed', z);
      svg.style.touchAction = z ? 'none' : 'pan-y';
    }
    function setVb(v) {
      var f = g();
      if (!v || v.w >= f.w - 1) st.vb[st.side] = null;
      else {
        v.w = Math.min(f.w, Math.max(f.w * 0.3, v.w));
        v.h = v.w * f.h / f.w;
        v.x = Math.max(0, Math.min(f.w - v.w, v.x));
        v.y = Math.max(0, Math.min(f.h - v.h, v.y));
        st.vb[st.side] = v;
      }
      applyVb(); syncCtl(); layoutLabels();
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
      var c = cpos(id, st.side);
      if (!c) {
        var other = st.side === 'front' ? 'side' : 'front';
        if (cpos(id, other)) { st.side = other; remountKeepVb(); c = cpos(id, other); }
        else return;
      }
      var f = g(), x = st.mirror ? 2 * f.cx - c[0] : c[0], y = c[1];
      var nw = f.w / (zoom || 2.1), nh = nw * f.h / f.w;
      setVb({ x: x - nw / 2, y: y - nh / 2, w: nw, h: nh });
    }

    function layoutLabels() {
      if (!svg) return;
      var v = curVb(), zoomed = isZoomed(), hlMode = st.hl.length > 0;
      var showAll = !hlMode && (st.nums || zoomed);
      var groups = $$('.mp', svg), need = [], occ = [], placed = [];
      groups.forEach(function (el) {
        var id = +el.dataset.id, p = byId[id];
        var vis = !hlMode || st.hl.indexOf(id) >= 0 || st.sel === id;
        if (!vis) return;
        var x = +el.dataset.x, y = +el.dataset.y;
        occ.push({ x: x - 5, y: y - 5, w: 10, h: 10 });
        if (st.sel === id || hoverId === id || st.hl.indexOf(id) >= 0 || showAll) {
          need.push({ el: el, id: id, x: x, y: y, pr: st.sel === id ? 0 : hoverId === id ? 1 : st.hl.indexOf(id) >= 0 ? 2 : (p && p.main ? 3 : 4) });
        }
      });
      need.sort(function (a, b) { return a.pr - b.pr || a.id - b.id; });
      function hit(r) {
        var i, o;
        for (i = 0; i < occ.length; i++) { o = occ[i]; if (r.x < o.x + o.w + 1.5 && r.x + r.w + 1.5 > o.x && r.y < o.y + o.h + 1 && r.y + r.h + 1 > o.y) return true; }
        for (i = 0; i < placed.length; i++) { o = placed[i]; if (r.x < o.x + o.w + 1 && r.x + r.w + 1 > o.x && r.y < o.y + o.h + 1 && r.y + r.h + 1 > o.y) return true; }
        return false;
      }
      groups.forEach(function (el) { var t = el.querySelector('.lab'); if (t) t.style.visibility = 'hidden'; });
      need.forEach(function (n) {
        var lab = n.el.querySelector('.lab'); if (!lab) return;
        var txt = lab.textContent, tw = 3 + txt.length * 9.5, th = 15;
        var cands = [
          { x: 6.5, y: -8, a: 'start', tx: 6.5, ty: 4.6 }, { x: -6.5 - tw, y: -8, a: 'end', tx: -6.5, ty: 4.6 },
          { x: -tw / 2, y: -24, a: 'middle', tx: 0, ty: -10.5 }, { x: -tw / 2, y: 9, a: 'middle', tx: 0, ty: 21 },
          { x: 5, y: -21, a: 'start', tx: 5, ty: -8 }, { x: -5 - tw, y: -21, a: 'end', tx: -5, ty: -8 },
          { x: 5, y: 6, a: 'start', tx: 5, ty: 19.5 }, { x: -5 - tw, y: 6, a: 'end', tx: -5, ty: 19.5 }
        ];
        for (var i = 0; i < cands.length; i++) {
          var c = cands[i], r = { x: n.x + c.x, y: n.y + c.y, w: tw, h: th };
          if (r.x < v.x - 20 || r.y < v.y - 20) continue;
          if (!hit(r)) {
            lab.setAttribute('x', c.tx); lab.setAttribute('y', c.ty); lab.setAttribute('text-anchor', c.a);
            lab.style.visibility = 'visible'; placed.push(r); break;
          }
        }
      });
    }

    function paintSelCard() {
      var box = $('#mapSel'); if (!box) return;
      var id = st.sel, p = id != null ? byId[id] : null;
      if (!p) { box.hidden = true; box.innerHTML = ''; return; }
      var c = pcls[id] || {}, tags = [];
      if (p.main) tags.push('<em class="tag main">Huyệt chính</em>');
      var nUse = (USES[id] || []).length, meta = [];
      if (p.ref) meta.push('Chưa có toạ độ trong bảng công khai');
      else {
        meta.push(p.side === 'front' ? 'Mặt chính diện' : 'Bên mặt & tai');
        meta.push('Ngang ' + p.row); meta.push('Dọc ' + p.col); meta.push(zoneName[p.zone] || '');
      }      box.innerHTML =
        '<div class="sel-h"><span class="seal lg' + (p.main ? ' main' : '') + '">' + id + '</span>' +
        '<div class="sel-b"><div class="sel-name">Huyệt ' + id + ' ' + tags.join(' ') + '</div>' +
        '<div class="sel-desc">' + esc(p.desc || (p.ref ? 'Có trong bảng phân loại, chưa có mô tả toạ độ.' : 'Chưa có mô tả.')) + '</div>' +
        '<div class="sel-meta">' + meta.filter(Boolean).map(esc).join(' · ') + (nUse ? ' · ' + nUse + ' phác đồ' : '') + '</div></div>' +
        '<button type="button" class="xbtn" id="selClose" aria-label="Đóng">' + ic('close') + '</button></div>' +
        '<div class="sel-acts"><a class="btn primary sm" href="#/huyet/' + id + '">Chi tiết huyệt ' + ic('chev') + '</a>' +
        (anyPos(id) ? '<button type="button" class="btn sm" id="selFocus">Soi trên bản đồ</button>' : '') +
        (c.effects && c.effects.length ? '<span class="sel-fx">' + c.effects.slice(0, 3).map(function (x) { return esc(x.n); }).join(' · ') + '</span>' : '') +
        '</div>';
      box.hidden = false;
      var cl = $('#selClose', box); if (cl) cl.addEventListener('click', function () { Map.select(null); });
      var sf = $('#selFocus', box); if (sf) sf.addEventListener('click', function () { focusPoint(id, 2.3); });
    }

    function select(id, opts) {
      st.sel = id == null ? null : +id;
      refreshPoints(); paintSelCard();
      if (opts && opts.zoom && st.sel != null) focusPoint(st.sel, 2.2);
      if (opts && opts.scroll) {
        var box = $('#mapSel');
        if (box && !box.hidden && box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
      }
    }

    function syncCtl() {
      $$('#mapSide [data-side]').forEach(function (b) { b.classList.toggle('on', b.dataset.side === st.side); });
      $$('.mapctl [data-act]').forEach(function (b) {
        var a = b.dataset.act;
        if (a === 'grid') b.classList.toggle('on', st.grid);
        if (a === 'nums') b.classList.toggle('on', st.nums);
        if (a === 'flip') b.classList.toggle('on', st.mirror);
      });
      var hint = $('#mapHint');
      if (hint) {
        if (st.side === 'side') hint.innerHTML = 'Mặt bên: huyệt vùng thái dương, trước tai, vành tai và góc hàm.';
        else if (st.mirror) hint.innerHTML = 'Đang đảo bên: <b>bên phải</b> người bệnh ở bên phải hình · bấm ⇄ để trả lại.';
        else hint.innerHTML = 'Hình nhìn thẳng vào mặt: <b>bên phải</b> người bệnh ở bên trái hình · bấm ⇄ để đảo bên.';
      }
      var hb = $('#hlBar');
      if (hb) {
        if (st.hl.length) {
          var other = st.hl.filter(function (id) {
            var p = byId[id]; if (!p) return false;
            return !cpos(id, st.side) && anyPos(id);
          }).length;
          hb.hidden = false;
          hb.innerHTML = '<span class="hl-t">' + ic('layers') + ' Đang làm nổi: <b>' + esc(st.hlTitle || 'bộ huyệt') + '</b> · ' + st.hl.length + ' huyệt' +
            (other ? ' <span class="hl-sub">(' + other + ' ở ' + (st.side === 'front' ? 'mặt bên' : 'chính diện') + ')</span>' : '') + '</span>' +
            '<span class="hl-acts">' + (st.hlKey && condByKey[st.hlKey] ? '<a class="btn xs" href="#/phac-do/' + st.hlKey + '">Mở phác đồ</a>' : '') +
            '<button type="button" class="btn xs" id="hlClear">Bỏ lọc</button></span>';
          var hc = $('#hlClear'); if (hc) hc.addEventListener('click', function () { st.hl = []; st.hlTitle = ''; st.hlKey = ''; go('#/?side=' + st.side); });
        } else { hb.hidden = true; hb.innerHTML = ''; }
      }
    }

    function remountKeepVb() {
      var box = $('#mapBox'); if (!box) return;
      box.innerHTML = buildSvg(); svg = $('#mapSvg', box);
      setAr(); bindSvg(); applyVb(); syncCtl(); layoutLabels(); paintSelCard();
    }

    function setAr() {
      var box = $('#mapBox'); if (!box) return;
      var cf = g();
      box.style.setProperty('--ar', (cf.w / cf.h).toFixed(4));
    }

    function toUser(cx, cy) {
      var m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
      var pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
      var u = pt.matrixTransform(m.inverse()); return { x: u.x, y: u.y };
    }
    function onMove(e) {
      if (!drag) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) < 5) return;
      drag.moved = true;
      var u = toUser(e.clientX, e.clientY);
      setVb({ x: drag.vb.x - (u.x - drag.ux), y: drag.vb.y - (u.y - drag.uy), w: drag.vb.w, h: drag.vb.h });
    }
    function onUp() {
      if (drag && drag.moved) { dragged = true; setTimeout(function () { dragged = false; }, 60); }
      drag = null;
    }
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
        if (gEl) { select(+gEl.dataset.id, { scroll: true }); return; }
        var now = Date.now();
        if (now - lastTap < 330 && Math.abs(e.clientX - lastTapX) < 24 && Math.abs(e.clientY - lastTapY) < 24) {
          lastTap = 0;
          var u = toUser(e.clientX, e.clientY), v = curVb();
          if (isZoomed()) setVb(null); else zoomAt(2.1, (u.x - v.x) / v.w, (u.y - v.y) / v.h);
        } else { lastTap = now; lastTapX = e.clientX; lastTapY = e.clientY; }
      });
      svg.addEventListener('pointerover', function (e) {
        var gEl = e.target.closest ? e.target.closest('.mp') : null;
        var id = gEl ? +gEl.dataset.id : null;
        if (id !== hoverId) { hoverId = id; layoutLabels(); }
      });
      svg.addEventListener('pointerout', function () { if (hoverId != null) { hoverId = null; layoutLabels(); } });
      svg.addEventListener('wheel', function (e) {
        e.preventDefault();
        var u = toUser(e.clientX, e.clientY), v = curVb();
        zoomAt(e.deltaY < 0 ? 1.22 : 0.82, (u.x - v.x) / v.w, (u.y - v.y) / v.h);
      }, { passive: false });
    }

    function mount() {
      var box = $('#mapBox'); if (!box) return;
      box.innerHTML = buildSvg(); svg = $('#mapSvg', box);
      setAr(); bindSvg(); applyVb(); syncCtl(); layoutLabels(); paintSelCard();
      var sideEl = $('#mapSide');
      if (sideEl) sideEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-side]'); if (!b || st.side === b.dataset.side) return;
        st.side = b.dataset.side; st.sel = null; remountKeepVb();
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
        else if (a === 'fs') toggleFs();
      });
      document.addEventListener('keydown', function (e) {
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if (e.key === 'f' || e.key === 'F') { if ($('#mapCard')) { e.preventDefault(); toggleFs(); } }
        else if (e.key === 'Escape' && document.body.classList.contains('map-fs')) toggleFs();
      });
    }

    function toggleFs() {
      var card = $('#mapCard'); if (!card) return;
      var on = card.classList.toggle('fs');
      document.body.classList.toggle('map-fs', on);
      var b = $('.mapctl [data-act="fs"]', card);
      if (b) {
        b.classList.toggle('on', on);
        b.setAttribute('title', on ? 'Thoát toàn màn hình (Esc)' : 'Toàn màn hình (F)');
      }
      layoutLabels();
    }

    function reset(q) {
      st.side = q.side === 'side' ? 'side' : 'front';
      st.vb = { front: null, side: null };
      st.sel = null; hoverId = null; st.hl = []; st.hlTitle = ''; st.hlKey = '';
      if (q.pts) {
        var ids = String(q.pts).split(',').map(function (x) { return parseInt(x, 10); }).filter(function (x) { return byId[x]; });
        st.hl = uniq(ids).filter(function (id) { return byId[id] && anyPos(id); });
        st.hlTitle = q.t || ''; st.hlKey = q.c || '';
        if (!q.side) {
          var onFront = st.hl.some(function (id) { return !!cpos(id, 'front'); });
          st.side = onFront ? 'front' : 'side';
        }
      }
    }
    return { st: st, mount: mount, reset: reset, select: select, focus: focusPoint, remount: remountKeepVb };
  })();

  // ------------------------------------------------------------------ shared render helpers
  function ptsHref(pts, title, ckey, side) {
    var u = '#/?pts=' + pts.join(',') + '&t=' + encodeURIComponent(title || '');
    if (ckey) u += '&c=' + encodeURIComponent(ckey);
    if (side) u += '&side=' + side;
    return u;
  }
  function pickSide(pts) {
    for (var i = 0; i < pts.length; i++) { if (cpos(pts[i], 'front')) return 'front'; }
    for (var j = 0; j < pts.length; j++) { if (cpos(pts[j], 'side')) return 'side'; }
    return 'front';
  }
  function chip(id, main) { return '<a class="chip seal sm' + (main ? ' main' : '') + '" href="#/huyet/' + id + '">' + id + '</a>'; }
  function chipsHtml(pts, mains) {
    var m = {}; (mains || []).forEach(function (x) { m[x] = 1; });
    return '<span class="chips">' + pts.map(function (id) { return chip(id, m[id]); }).join('') + '</span>';
  }
  function mapBtn(pts, title, ckey) {
    return '<a class="vmap" href="' + ptsHref(pts, title, ckey, pickSide(pts)) + '" title="Xem trên bản đồ" aria-label="Xem trên bản đồ">' + ic('pin') + '</a>';
  }
  function blocksHtml(blocks) {
    var out = '', inUl = false, steps = false;
    function closeAll() { if (inUl) { out += '</ul>'; inUl = false; } if (steps) { out += '</div>'; steps = false; } }
    (blocks || []).forEach(function (b) {
      if (b.t === 'li') { if (steps) { out += '</div>'; steps = false; } if (!inUl) { out += '<ul class="bul">'; inUl = true; } out += '<li>' + esc(b.v) + '</li>'; return; }
      if (b.t === 'step') { if (inUl) { out += '</ul>'; inUl = false; } if (!steps) { out += '<div class="dsteps">'; steps = true; } out += '<div class="dstep"><span class="dn">' + (b.n != null ? b.n : '•') + '</span><div class="dtx">' + esc(b.v) + '</div></div>'; return; }
      closeAll();
      if (b.t === 'h2') out += '<h3 class="bh2">' + esc(b.v) + '</h3>';
      else if (b.t === 'h3') out += '<h4 class="bh3">' + esc(b.v) + '</h4>';
      else out += '<p>' + esc(b.v) + '</p>';
    });
    closeAll();
    return out;
  }

  // ------------------------------------------------------------------ diagram art renderer
  var Art = { zones: [], gi: 0, sel: -1, key: '' };
  var SVGNS = 'http://www.w3.org/2000/svg';
  var _msvg = null;
  function msSvg() {
    if (_msvg && _msvg.parentNode) return _msvg;
    _msvg = document.createElementNS(SVGNS, 'svg');
    _msvg.setAttribute('viewBox', '0 0 640 840');
    _msvg.setAttribute('aria-hidden', 'true');
    _msvg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none;left:-9999px;top:0';
    document.body.appendChild(_msvg);
    return _msvg;
  }
  // the diagram art is authored on the old 640×840 face; sample every element
  // of a zone and push the samples through the chart warp so the zone lands on
  // the printed chart instead of the old drawing
  function sampleEl(el, mirror) {
    var len = 0;
    try { len = el.getTotalLength(); } catch (e) { len = 0; }
    if (!len) return '';
    var n = Math.max(14, Math.min(200, Math.round(len / 5)));
    var out = [], first = null, last = null;
    for (var i = 0; i <= n; i++) {
      var pt = el.getPointAtLength(len * i / n);
      var w = DC_CHART.warpFront(mirror ? 640 - pt.x : pt.x, pt.y);
      if (!i) first = w;
      last = w;
      out.push(w[0].toFixed(1) + ' ' + w[1].toFixed(1));
    }
    var closed = Math.abs(first[0] - last[0]) < 1.5 && Math.abs(first[1] - last[1]) < 1.5;
    var cls = el.getAttribute('class');
    return '<path d="M' + out.join(' L') + (closed ? ' Z' : '') + '"' + (cls ? ' class="' + cls + '"' : '') + '/>';
  }
  var WARP_CACHE = {};
  function warpMarkup(markup, mirror) {
    var key = markup + (mirror ? '|m' : '');
    if (WARP_CACHE[key] != null) return WARP_CACHE[key];
    var host = msSvg(), box = document.createElementNS(SVGNS, 'g');
    box.innerHTML = markup;
    host.appendChild(box);
    var out = '';
    Array.prototype.forEach.call(box.querySelectorAll('path,ellipse,rect,circle,polygon,polyline,line'), function (el) {
      out += sampleEl(el, mirror);
    });
    host.removeChild(box);
    WARP_CACHE[key] = out;
    return out;
  }
  function zoneSvg(z, i, mini, warpMode) {
    var markup = z.shape || '<circle cx="' + z.x + '" cy="' + z.y + '" r="' + (z.joint ? 7 : 8.5) + '"/>';
    var body;
    if (warpMode) body = warpMarkup(markup, false) + (z.m ? warpMarkup(markup, true) : '');
    else body = markup + (z.m ? '<g transform="translate(' + MIRROR + ' 0) scale(-1 1)">' + markup + '</g>' : '');
    var lab = '';
    if (!mini) {
      var lx = z.lx != null ? z.lx : z.x, ly = z.ly != null ? z.ly : z.y;
      if (warpMode) { var w = DC_CHART.warpFront(lx, ly); lx = w[0]; ly = w[1]; }
      lab = '<g class="azl" transform="translate(' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ')"><circle r="11"/><text>' + esc(z.n) + '</text></g>';
    }
    return '<g class="az" data-i="' + i + '"><g class="azs">' + body + '</g>' + lab + '</g>';
  }
  var MIRROR = 640;
  function artSvg(art, gi, mini) {
    var g = art.groups[gi || 0];
    var hand = art.view === 'hand', cf = DC_CHART.front;
    var vb = hand ? '0 0 ' + (art.w || 460) + ' ' + (art.h || 580) : '26 22 600 790';
    var base = hand ? art.base : DC_CHART.img('front');
    return '<svg class="artsvg' + (mini ? ' mini' : '') + ' view-' + art.view + '" viewBox="' + vb + '" role="img" aria-label="' + esc((art && art.title) || g.name) + '">' +
      '<g class="base">' + base + '</g><g class="azones">' +
      g.zones.map(function (z, i) { return zoneSvg(z, i, mini, !hand); }).join('') + '</g></svg>';
  }
  function artSelect(i) {
    Art.sel = i;
    var box = $('#artBox'); if (!box) return;
    $$('.az', box).forEach(function (el) { el.classList.toggle('on', +el.dataset.i === i); });
    var az = $('.azones', box); if (az) az.classList.toggle('has-sel', i >= 0);
    $$('.aleg-i').forEach(function (el) { el.classList.toggle('on', +el.dataset.i === i); });
    var z = Art.zones[i], det = $('#artDetail');
    if (z && det) {
      det.innerHTML = '<div class="ad-h"><span class="ad-n">' + esc(z.n) + '</span><b>' + esc(z.name) + '</b></div>' +
        (z.face ? '<p class="ad-f"><i>Vùng trên mặt</i>' + esc(z.face) + '</p>' : '') +
        (z.desc ? '<p class="ad-f">' + esc(z.desc) + '</p>' : '');
    }
    var leg = $('.aleg-i.on'); if (leg && leg.scrollIntoView) leg.scrollIntoView({ block: 'nearest' });
  }
  function bindArtSheet(art) {
    var box = $('#artBox'); if (!box) return;
    var g = art.groups[Art.gi || 0];
    Art.zones = g.zones; Art.sel = -1;
    var tabs = art.groups.length > 1 ? '<div class="seg wide" id="artTabs">' + art.groups.map(function (gg, i) {
      return '<button type="button" data-gi="' + i + '"' + (i === Art.gi ? ' class="on"' : '') + '>' + esc(gg.name) + '</button>';
    }).join('') + '</div>' : '';
    var wrap = $('#artTabs'); if (wrap) wrap.innerHTML = tabs;
    box.innerHTML = artSvg(art, Art.gi || 0, false);
    var leg = $('#artLeg');
    if (leg) {
      leg.innerHTML = '<div class="aleg-h">' + esc(g.name) + '</div>' +
        g.zones.map(function (z, i) { return '<button type="button" class="aleg-i" data-i="' + i + '"><span class="aleg-n">' + esc(z.n) + '</span><span>' + esc(z.name) + '</span></button>'; }).join('') +
        (g.notes && g.notes.length ? '<ul class="bul sm">' + g.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '');
    }
    box.onclick = function (e) { var az = e.target.closest('.az'); if (az) artSelect(+az.dataset.i); };
    if (leg) leg.onclick = function (e) { var b = e.target.closest('.aleg-i'); if (b) artSelect(+b.dataset.i); };
    var tw = $('#artTabs');
    if (tw) tw.onclick = function (e) {
      var b = e.target.closest('[data-gi]'); if (!b) return;
      Art.gi = +b.dataset.gi; bindArtSheet(art);
    };
    artSelect(0);
  }

  // ------------------------------------------------------------------ nav + tabbar
  function setNav(active) {
    var nav = $('#nav');
    var html = '<a class="brand" href="#/" aria-label="Diện Chẩn – trang chính">' + LOGO +
      '<span class="brand-t"><span class="bt1">Diện Chẩn</span><span class="bt2">Bùi Quốc Châu</span></span></a>' +
      '<nav class="tabs" aria-label="Điều hướng chính">' + TABS.map(function (t) {
        return '<a href="#/' + t[1] + '" data-tab="' + t[0] + '" class="' + (t[0] === active ? 'on' : '') + '">' + t[2] + '</a>';
      }).join('') + '</nav>' +
      '<div class="nav-r"><button type="button" class="nav-btn" id="navSearch" aria-label="Tìm kiếm">' + ic('search') + '<span class="kbd">/</span></button></div>';
    nav.innerHTML = html;
    var ts = $('#navSearch'); if (ts) ts.addEventListener('click', openOverlay);
    setTab(active);
  }
  function setTab(name) {
    $$('#tabbar .tab').forEach(function (a) { a.classList.toggle('on', a.dataset.tab === name); });
  }
  function scrollTop() {
    var app = $('#app'); if (app) app.scrollTop = 0;
    try { window.scrollTo(0, 0); } catch (e) { }
  }
  function crumb(items) {
    return '<nav class="crumb" aria-label="Breadcrumb">' + items.map(function (it, i) {
      return (i ? '<span class="sep">/</span>' : '') + (it[1] ? '<a href="' + it[1] + '">' + esc(it[0]) + '</a>' : '<span>' + esc(it[0]) + '</span>');
    }).join('') + '</nav>';
  }

  // ------------------------------------------------------------------ map (home) view
  function viewMap(q) {
    setNav('map');
    Map.reset(q);
    var app = $('#app');
    app.innerHTML =
      '<div class="home">' +
      '<div class="home-main">' +
      '<section class="hero">' +
      '<p class="kicker">Sổ tay Diện Chẩn · GS.TSKH Bùi Quốc Châu</p>' +
      '<h1 class="hero-t">Bản đồ huyệt trên mặt &amp; phác đồ điều trị</h1>' +
      '<p class="hero-s">Chạm vào điểm trên mặt để xem huyệt; tra cách chữa theo tên bệnh, triệu chứng hoặc số huyệt.</p>' +
      '<div class="searchbox" id="mapSearch">' + ic('search', 'si') +
      '<input id="qBig" type="search" placeholder="Tìm huyệt, phác đồ, triệu chứng…" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
      '<button type="button" class="clr" id="qBigClr" hidden aria-label="Xoá">' + ic('close') + '</button>' +
      '<div class="sugbox" id="sugBig" hidden></div></div>' +
      '<div class="statrow">' +
      '<div><b>' + META.counts.points + '</b><span>huyệt có toạ độ</span></div>' +
      '<div><b>' + META.counts.conditions + '</b><span>phác đồ</span></div>' +
      '<div><b>' + META.counts.detailed + '</b><span>phác đồ chi tiết</span></div>' +
      '<div><b>' + META.counts.diagrams + '</b><span>đồ hình</span></div>' +
      '</div></section>' +
      '<section class="card mapcard" id="mapCard">' +
      '<div class="mapbar"><div class="seg" id="mapSide" role="tablist" aria-label="Mặt chính diện hoặc bên mặt">' +
      '<button type="button" data-side="front" class="on">Chính diện</button><button type="button" data-side="side">Bên mặt</button></div>' +
      '<span class="mapbadge">' + ic('pin') + 'Đồ hình chính thức</span>' +
      '<div class="mapctl">' +
      '<button type="button" data-act="zout" title="Thu nhỏ" aria-label="Thu nhỏ">' + ic('minus') + '</button>' +
      '<button type="button" data-act="zin" title="Phóng to" aria-label="Phóng to">' + ic('plus') + '</button>' +
      '<button type="button" data-act="fit" title="Vừa khung" aria-label="Vừa khung">' + ic('fit') + '</button>' +
      '<span class="vsep"></span>' +
      '<button type="button" data-act="grid" title="Hiện các tuyến ngang – dọc" aria-label="Tuyến toạ độ">' + ic('grid') + '</button>' +
      '<button type="button" data-act="nums" title="Hiện số huyệt" aria-label="Hiện số huyệt">' + ic('nums') + '</button>' +
      '<button type="button" data-act="flip" title="Đảo bên phải / trái" aria-label="Đảo bên">' + ic('flip') + '</button>' +
      '<span class="vsep"></span>' +
      '<button type="button" data-act="fs" title="Toàn màn hình (F)" aria-label="Toàn màn hình">' + ic('expand') + '</button>' +
      '</div></div>' +
      '<div class="hlbar" id="hlBar" hidden></div>' +
      '<div class="mapbox chartbox" id="mapBox"></div>' +
      '<div class="maphint" id="mapHint"></div>' +
      '<p class="mapsrc">Đồ hình huyệt: <a href="https://dienchanviet.com/index.php/dien-chan-bui-quoc-chau/he-thong-huyet-dao-tren-vung-mat-cua-dien-chan" target="_blank" rel="noopener">dienchanviet.com</a> · toạ độ từng điểm đã đối chiếu với số in trên đồ hình.</p>' +
      '</section>' +
      '<section class="ptcard" id="mapSel" hidden></section>' +
      '</div>' +
      '<aside class="home-side">' +
      '<section class="card side-blk"><div class="blk-hd"><h2>Bộ huyệt thường dùng</h2><a class="blk-more" href="#/phac-do">Tất cả ' + ic('chev') + '</a></div>' +
      '<div class="hscroll">' + quickChips() + '</div></section>' +
      '<section class="card side-blk"><div class="blk-hd"><h2>Phác đồ chi tiết theo bước</h2><a class="blk-more" href="#/phac-do?detail=1">Tất cả ' + ic('chev') + '</a></div>' +
      '<div class="hscroll">' + detailChips() + '</div></section>' +
      '<section class="card side-blk"><div class="blk-hd"><h2>Đồ hình đồng ứng</h2><a class="blk-more" href="#/do-hinh">Tất cả ' + ic('chev') + '</a></div>' +
      '<div class="dlist">' + DIA.map(function (d) { return diagramCard(d, true); }).join('') + '</div></section>' +
      '<section class="card side-blk"><div class="blk-hd"><h2>Theo vùng trên mặt</h2><a class="blk-more" href="#/huyet">Tất cả huyệt ' + ic('chev') + '</a></div>' +
      '<div class="zonegrid">' + zones.filter(function (z) { return z.k !== 'khac'; }).map(function (z) {
        var n = P.filter(function (p) { return p.zone === z.k; }).length;
        return '<a class="ztile" href="#/huyet?zone=' + z.k + '"><b>' + esc(z.n) + '</b><span>' + n + ' huyệt</span></a>';
      }).join('') + '</div></section>' +
      '<p class="srcnote">' + esc(META.source) + ' · Chỉ dùng để tham khảo, học tập. <a href="#/nguon">Nguồn &amp; miễn trừ</a></p>' +
      '</aside></div>';

    Map.mount();
    var input = $('#qBig'), box = $('#sugBig');
    bindSugBox(box, input, function (it, inp) {
      box.hidden = true; inp.blur();
      if (it.ty === 'huyet') { Map.select(it.key, { scroll: true }); }
      else if (it.href) go(it.href);
    });
    var clr = $('#qBigClr');
    clr.addEventListener('click', function () { input.value = ''; clr.hidden = true; box.hidden = true; input.focus(); });
    scrollTop();
  }
  function quickChips() {
    return QUICK.map(function (k) { var c = condByKey[k]; return c ? '<a class="qchip" href="#/phac-do/' + k + '">' + esc(c.name) + '</a>' : ''; }).join('') +
      '<a class="qchip more" href="#/phac-do">Tất cả phác đồ ' + ic('chev') + '</a>';
  }
  function detailChips() {
    var keys = uniq(DET.map(function (d) { return d.cond; })).filter(function (k) { return condByKey[k]; });
    var pick = ['trao-nguoc-da-day', 'tien-tai-bien', 'liet-day-than-kinh-so-7', 'bi-tieu', 'zona', 'tao-bon'].filter(function (k) { return keys.indexOf(k) >= 0; });
    keys.forEach(function (k) { if (pick.length < 10 && pick.indexOf(k) < 0) pick.push(k); });
    return pick.map(function (k) { return '<a class="qchip" href="#/phac-do/' + k + '">' + esc(condByKey[k].name) + '</a>'; }).join('') +
      '<a class="qchip more" href="#/phac-do?detail=1">' + META.counts.detailed + ' phác đồ chi tiết ' + ic('chev') + '</a>';
  }

  function diagramCard(d, compact) {
    var art = ARTS[d.key], thumb = '';
    var icon = d.key === 'dong-ung' ? 'hand' : d.key === 'bach-huyet' ? 'layers' : d.key === 'danh-muc' ? 'book' : 'map';
    if (!compact) {
      thumb = art ? '<span class="dthumb">' + artSvg(art, 0, true) + '</span>'
        : '<span class="dthumb ph"><span class="ph-ic">' + ic('layers') + '</span></span>';
    }
    if (compact) {
      return '<a class="dlrow" href="#/do-hinh/' + d.key + '"><span class="tic sm">' + ic(icon) + '</span><span class="dlb"><b>' + esc(d.name) + '</b><span>' + esc(d.sub || '') + '</span></span>' + ic('chev', 'arr') + '</a>';
    }
    return '<a class="card dcard" href="#/do-hinh/' + d.key + '">' + thumb +
      '<span class="dcard-b"><b>' + esc(d.name) + '</b><span>' + esc(d.sub || '') + '</span></span></a>';
  }

  // ------------------------------------------------------------------ huyệt list
  function viewHuyetList(q) {
    setNav('huyet');
    if (q.zone) S.huyet.zone = q.zone;
    if (q.q != null) S.huyet.q = q.q;
    var app = $('#app');
    app.innerHTML =
      '<div class="pagehead"><h1 class="pt">Danh sách huyệt</h1><p class="ps">' + META.counts.points + ' huyệt có toạ độ trên bản đồ · ' + META.counts.refOnly + ' huyệt có trong bảng phân loại</p></div>' +
      '<div class="widelist">' +
      '<div class="listhead"><div class="searchbox sm" id="listSearch">' + ic('search', 'si') +
      '<input id="qList" type="search" placeholder="Tìm theo số, mô tả, bộ phận, tác dụng…" autocomplete="off" value="' + esc(S.huyet.q) + '"></div>' +
      '<div class="fchips" id="zoneChips"></div></div>' +
      '<div class="pcount" id="pCount"></div><div class="pgrid" id="pGrid"></div></div>';
    var input = $('#qList');
    input.addEventListener('input', function () { S.huyet.q = input.value; paintHuyetGrid(); });
    paintHuyetChips(); paintHuyetGrid();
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
    var toks = norm(S.huyet.q).split(' ').filter(Boolean);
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
    if (!p) { renderNotFound('Không tìm thấy huyệt ' + id); setNav('huyet'); return; }
    setNav('huyet');
    var app = $('#app');
    var side = chartSideOf(id) || (p.side === 'side' ? 'side' : 'front');
    var f = DC_CHART.of(side);
    var coords = [];
    var c0 = cpos(id, side);
    if (c0) { coords.push(c0); if (side === 'front' && isPair(p)) coords.push([2 * f.cx - c0[0], c0[1]]); }
    var vb;
    if (coords.length) {
      var q0 = coords[0], nw = f.w / 2.7, nh = nw * f.h / f.w;
      vb = { x: Math.max(0, Math.min(f.w - nw, q0[0] - nw / 2)), y: Math.max(0, Math.min(f.h - nh, q0[1] - nh / 2)), w: nw, h: nh };
    } else vb = { x: f.w * 0.2, y: f.h * 0.2, w: f.w * 0.6, h: f.h * 0.6 };
    var mini = '<svg class="ptmap" viewBox="' + [vb.x, vb.y, vb.w, vb.h].join(' ') + '" role="img" aria-label="Vị trí huyệt ' + id + '">' +
      DC_CHART.img(side) + '<g class="pts mini">' +
      P.filter(function (q2) { return q2.id !== id; }).map(function (q2) {
        var cc = cpos(q2.id, side);
        if (!cc) return '';
        var out = '<circle class="mdot" cx="' + cc[0] + '" cy="' + cc[1] + '" r="3.2"/>';
        if (side === 'front' && isPair(q2)) out += '<circle class="mdot" cx="' + (2 * f.cx - cc[0]).toFixed(1) + '" cy="' + cc[1] + '" r="3.2"/>';
        return out;
      }).join('') +
      coords.map(function (cc) { return '<g class="mp on pulse" transform="translate(' + cc[0] + ' ' + cc[1] + ')"><circle class="ring" r="13"/><circle class="dot" r="5.4"/><text class="lab" x="9" y="5">' + id + '</text></g>'; }).join('') +
      '</g></svg>';
    var c = pcls[id] || {}, facts = [];
    if (p.ref) facts.push(['Bảng toạ độ', 'Chưa có trong bảng toạ độ công khai']);
    else {
      facts.push(['Mặt', p.side === 'front' ? 'Chính diện' : 'Bên mặt / vùng tai']);
      facts.push(['Tuyến ngang', p.row]);
      facts.push(['Tuyến dọc', p.col]);
      facts.push(['Vùng', zoneName[p.zone] || '—']);
    }
    var use = USES[id] || [], nav = pointNav(id);

    function clsBlock(title, arr, kind) {
      if (!arr || !arr.length) return '';
      return '<div class="clsblk"><h4>' + title + '</h4><div class="clschips">' + arr.map(function (x) {
        var label = kind === 'parts' ? x.g + ' › ' + x.n : x.n;
        var t = kind === 'parts' ? 'Bộ phận: ' + x.n + ' – ' + x.g : (kind === 'effects' ? 'Tác dụng: ' : 'Cảm giác: ') + x.n;
        return '<a class="cchip' + (x.main ? ' main' : '') + '" href="' + ptsHref(x.pts, x.n, '', pickSide(x.pts)) + '" title="' + esc(t) + ' · xem trên bản đồ">' + esc(label) + (x.main ? ' ★' : '') + '</a>';
      }).join('') + '</div></div>';
    }
    var clsHtml = clsBlock('Bộ phận cơ thể', c.parts, 'parts') + clsBlock('Tác dụng', c.effects, 'effects') + clsBlock('Cảm giác', c.sensations, 'sensations');

    app.innerHTML = crumb([['Huyệt', '#/huyet'], ['Huyệt ' + id, null]]) +
      '<div class="pt-layout">' +
      '<div class="pt-left">' +
      '<section class="pt-hero"><div class="ptmapwrap">' + mini + '<span class="ptmap-tag">' + (p.side === 'front' ? 'Mặt chính diện' : p.side === 'side' ? 'Bên mặt' : '') + '</span></div>' +
      '<div class="pt-id"><span class="seal xl' + (p.main ? ' main' : '') + '">' + id + '</span>' +
      '<div><h1 class="pt-name">Huyệt ' + id + '</h1>' +
      '<p class="pt-sub">' + esc(p.desc || (p.ref ? 'Có trong bảng phân loại – chưa có toạ độ trong bảng công khai' : 'Chưa có mô tả trong bảng toạ độ.')) + '</p>' +
      '<div class="pt-tags">' + (p.main ? '<em class="tag main">Huyệt chính</em>' : '') + '<em class="tag">' + esc(p.side === 'front' ? 'Chính diện' : p.side === 'side' ? 'Bên mặt & tai' : 'Bảng phân loại') + '</em></div>' +
      '</div></div></section>' +
      '<section class="card facts"><div class="fgrid">' + facts.map(function (f2) { return '<div class="fact"><span>' + esc(f2[0]) + '</span><b>' + esc(f2[1]) + '</b></div>'; }).join('') + '</div>' +
      (p.ref ? '' : '<a class="btn primary block" href="#/?pts=' + id + '&t=' + encodeURIComponent('Huyệt ' + id) + '&side=' + side + '">' + ic('map') + ' Mở trên bản đồ lớn</a>') +
      '</section></div>' +
      '<div class="pt-right">' +
      (p.desc ? '<section class="card"><div class="card-h">' + ic('info') + '<h2>Mô tả trong bảng toạ độ</h2></div><p class="p">' + esc(p.desc) + '</p></section>' : '') +
      (p.loc ? '<section class="card"><div class="card-h">' + ic('pin') + '<h2>Cách xác định</h2></div><p class="p">' + esc(p.loc) + '</p></section>' : '') +
      (p.lm ? '<section class="card"><div class="card-h">' + ic('pin') + '<h2>Huyệt mốc</h2></div><p class="p">' + esc(p.lm) + '</p></section>' : '') +
      (clsHtml ? '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Thuộc bảng phân loại</h2></div>' + clsHtml + (c.parts && c.parts.some(function (x) { return x.main; }) ? '<p class="fine">★ Huyệt chính – thường báo đau khi có bệnh.</p>' : '') + '</section>' : '') +
      (use.length ? '<section class="card"><div class="card-h">' + ic('book') + '<h2>Phác đồ dùng huyệt ' + id + '</h2><span class="cnt">' + use.length + '</span></div><div class="links two">' +
        use.map(function (k) { var cc = condByKey[k]; return '<a class="lrow" href="#/phac-do/' + k + '"><span>' + esc(cc ? cc.name : k) + (cc && cc.details && cc.details.length ? ' <em class="dot-detail" title="Có phác đồ chi tiết">•</em>' : '') + '</span>' + ic('chev') + '</a>'; }).join('') + '</div></section>' : '') +
      '<div class="pager">' +
      (nav.prev != null ? '<a class="pbtn" href="#/huyet/' + nav.prev + '">' + ic('back') + '<span><small>Huyệt trước</small><b>' + nav.prev + '</b></span></a>' : '<span></span>') +
      (nav.next != null ? '<a class="pbtn r" href="#/huyet/' + nav.next + '"><span><small>Huyệt sau</small><b>' + nav.next + '</b></span>' + ic('chev') + '</a>' : '<span></span>') +
      '</div></div></div>';
    scrollTop();
  }

  // ------------------------------------------------------------------ phác đồ list
  function viewPhacList(q) {
    setNav('phac-do');
    if (q.q != null) S.phac.q = q.q;
    if (q.letter != null) S.phac.letter = q.letter;
    if (q.detail === '1') S.phac.detail = true;
    var app = $('#app');
    app.innerHTML =
      '<div class="pagehead"><h1 class="pt">Tra cứu cách chữa trị</h1><p class="ps">' + META.counts.conditions + ' phác đồ và bộ huyệt · ' + META.counts.detailed + ' phác đồ chi tiết từng bước — gõ tên bệnh hoặc triệu chứng</p></div>' +
      '<div class="listhead"><div class="searchbox sm" id="listSearch">' + ic('search', 'si') +
      '<input id="qPhac" type="search" placeholder="VD: mất ngủ, đau dạ dày, huyết áp, trào ngược…" autocomplete="off" value="' + esc(S.phac.q) + '"></div>' +
      '<div class="fchips abc" id="letterChips"></div>' +
      '<div class="fchips tools"><button type="button" id="detOnly" class="pill">' + ic('book') + ' Chỉ phác đồ chi tiết</button></div></div>' +
      '<div class="pcount" id="phacCount"></div><div class="clist" id="phacList"></div>';
    var input = $('#qPhac');
    input.addEventListener('input', function () { S.phac.q = input.value; paintPhacList(); });
    $('#detOnly').addEventListener('click', function () { S.phac.detail = !S.phac.detail; paintPhacList(); });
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
    var parts = [], nv = c.groups.reduce(function (n, g) { return n + g.variants.length; }, 0);
    if (c.details && c.details.length) parts.push(c.details.length + ' phác đồ chi tiết');
    if (nv) parts.push(nv + ' bộ huyệt');
    if (c.groups.length) parts.push(c.groups.map(function (g) { return g.src; }).join(' · '));
    if (c.article) parts.push('Bài giảng');
    return parts.join(' · ');
  }
  function paintPhacList() {
    var el = $('#phacList'), ce = $('#phacCount'), dbtn = $('#detOnly'); if (!el) return;
    if (dbtn) dbtn.classList.toggle('on', S.phac.detail);
    var toks = norm(S.phac.q).split(' ').filter(Boolean);
    var list = CD.filter(function (c) {
      if (S.phac.letter !== 'all' && c.letter !== S.phac.letter) return false;
      if (S.phac.detail && !(c.details && c.details.length)) return false;
      if (!toks.length) return true;
      var hay = norm([c.name, (c.alt || []).join(' '), c.groups.map(function (g) { return g.src; }).join(' '), (c.details || []).map(function (d) { return detByKey[d] ? detByKey[d].title : ''; }).join(' ')].join(' '));
      return toks.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    ce.textContent = list.length + ' phác đồ';
    el.innerHTML = list.map(function (c) {
      return '<a class="crow" href="#/phac-do/' + c.key + '"><span class="lseal">' + esc(c.letter) + '</span>' +
        '<span class="crow-b"><span class="crow-t">' + esc(c.name) +
        (c.details && c.details.length ? ' <em class="tag jade">Chi tiết</em>' : '') + (c.article ? ' <em class="tag gold">Bài giảng</em>' : '') + '</span>' +
        '<span class="crow-s">' + esc(condSub(c)) + '</span></span>' + ic('chev', 'arr') + '</a>';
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

  var SRC_TITLE = {
    'Đặc hiệu': 'Phác đồ đặc hiệu', '52 phác đồ': '52 phác đồ thường dùng', 'Vần A–D': 'Chữa bệnh theo vần',
    'Tác dụng': 'Bộ huyệt theo tác dụng', 'Cảm giác': 'Bộ huyệt theo triệu chứng cảm giác'
  };
  var SRC_ICON = { 'Đặc hiệu': 'shield', '52 phác đồ': 'book', 'Vần A–D': 'layers', 'Tác dụng': 'layers', 'Cảm giác': 'layers' };

  function detailHtml(d, ckey) {
    return '<div class="dproto"><div class="dp-h"><b>' + esc(d.title) + '</b>' +
      (d.author ? '<span class="dp-auth">' + esc(d.author) + '</span>' : '') + '</div>' +
      blocksHtml(d.blocks) +
      '<div class="dp-f">' + (d.pts && d.pts.length ? mapBtn(d.pts.slice(0, 24), d.title, ckey) : '') +
      '<a class="dp-src" href="' + esc(d.url) + '" target="_blank" rel="noopener">Nguồn: dienchanviet.vn</a></div></div>';
  }

  function viewCondition(key) {
    var c = condByKey[key];
    if (!c) { renderNotFound('Không tìm thấy phác đồ này'); setNav('phac-do'); return; }
    setNav('phac-do');
    var app = $('#app');
    var art = c.article ? artByKey[c.article] : null;
    var hasDet = c.details && c.details.length;
    var html = crumb([['Phác đồ', '#/phac-do'], [c.name, null]]) +
      '<section class="cond-hero"><div class="bigseal">' + esc(c.letter) + '</div><div class="cond-hb"><h1 class="pt">' + esc(c.name) + '</h1>' +
      (c.alt && c.alt.length ? '<p class="alt">Còn gọi: ' + c.alt.map(esc).join(' · ') + '</p>' : '') +
      '<div class="ctags">' + c.groups.map(function (g) { return '<em class="tag">' + esc(g.src) + '</em>'; }).join('') +
      (hasDet ? '<em class="tag jade">' + c.details.length + ' phác đồ chi tiết</em>' : '') + (art ? '<em class="tag gold">Bài giảng chi tiết</em>' : '') + '</div></div></section>' +
      '<div class="cond-layout"><div class="cond-main">';

    if (!c.groups.length && !art && !hasDet && !(c.notes && c.notes.length)) html += '<p class="empty">Phác đồ này chưa có bộ huyệt.</p>';

    c.groups.forEach(function (g) {
      html += '<section class="card grp"><div class="card-h">' + ic(SRC_ICON[g.src] || 'layers') +
        '<h2>' + esc(SRC_TITLE[g.src] || g.src) + '</h2><span class="cnt">' + g.variants.length + '</span></div>' +
        g.variants.map(function (v) { return variantHtml(v, c.key, c.name); }).join('') + '</section>';
    });

    if (hasDet) {
      html += '<section class="card grp"><div class="card-h">' + ic('book') + '<h2>Phác đồ chi tiết theo bước</h2><span class="cnt">' + c.details.length + '</span></div>' +
        c.details.map(function (d) { return detByKey[d] ? detailHtml(detByKey[d], c.key) : ''; }).join('') + '</section>';
    }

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
    html += '</div><aside class="cond-side">' +
      '<section class="card guidecard"><div class="card-h">' + ic('info') + '<h2>Cách thực hiện chung</h2></div><ol class="glist">' +
      '<li>Dùng <b>que dò</b> kiểm tra lần lượt các huyệt trong bộ — huyệt nào <b>báo đau (sinh huyệt)</b> mới tác động.</li>' +
      '<li><b>Day, ấn</b> mỗi huyệt 1–2 phút (hoặc đến khi đau giảm); ngày 2–3 lần.</li>' +
      '<li>Có thể thay bằng <b>dán cao Salonpas</b> (miếng ~4 mm, khoảng 2 giờ) hoặc <b>hơ ngải cứu</b> 3 lần với bệnh do lạnh.</li>' +
      '<li>Bệnh do nhiệt: ưu tiên ấn/day, chườm lạnh; tránh dán cao, hơ nóng.</li>' +
      '<li>Xem thêm <a href="#/ky-thuat/thu-phap">Thủ pháp</a> và <a href="#/ky-thuat/bon-buoc">Bốn bước khám bệnh</a>.</li></ol></section>';

    var rel = (RELATED_C[c.key] || []).filter(function (r) { return condByKey[r[0]]; });
    if (rel.length) {
      html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Phác đồ liên quan</h2><span class="cnt">chung huyệt</span></div><div class="relchips">' +
        rel.map(function (r) { return '<a class="relchip" href="#/phac-do/' + r[0] + '">' + esc(condByKey[r[0]].name) + '<i>' + r[1] + '</i></a>'; }).join('') + '</div></section>';
    }
    var see = (c.see || []).slice();
    CD.forEach(function (o) { if (o.see && o.see.indexOf(c.key) >= 0 && see.indexOf(o.key) < 0 && o.key !== c.key) see.push(o.key); });
    if (see.length) {
      html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Xem thêm</h2></div><div class="links">' + see.map(function (k) {
        var cc = condByKey[k]; return cc ? '<a class="lrow" href="#/phac-do/' + k + '"><span>' + esc(cc.name) + '</span>' + ic('chev') + '</a>' : '';
      }).join('') + '</div></section>';
    }
    html += '<p class="srcnote">' + esc(META.source) + ' · <a href="#/nguon">Nguồn &amp; miễn trừ</a></p></aside></div>';
    app.innerHTML = html;
    scrollTop();
  }

  function viewArticle(key) {
    var a = artByKey[key];
    if (!a) { renderNotFound('Không tìm thấy bài giảng'); setNav('phac-do'); return; }
    setNav('phac-do');
    var app = $('#app');
    app.innerHTML = crumb([['Phác đồ', '#/phac-do'], [condByKey[key] ? condByKey[key].name : a.title, '#/phac-do/' + key], ['Bài giảng', null]]) +
      '<article class="art narrow"><h1 class="pt">' + esc(a.title) + '</h1><p class="ps">' + esc(a.sub) + '</p>' +
      (a.groups && a.groups.length ? '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Bộ huyệt chính trong bài</h2></div>' +
        a.groups.map(function (g) { return '<div class="agroup"><div class="agroup-h">' + esc(g.n) + '</div><div class="var">' + chipsHtml(g.pts, []) + mapBtn(g.pts, g.n + ' – ' + a.title, key) + '</div></div>'; }).join('') + '</section>' : '') +
      '<section class="card artbody">' + blocksHtml(a.blocks) + '</section>' +
      '<a class="btn block" href="#/phac-do/' + key + '">' + ic('back') + ' Về trang phác đồ</a>' +
      '<p class="srcnote">' + esc(META.source) + '</p></article>';
    scrollTop();
  }

  // ------------------------------------------------------------------ kỹ thuật
  function viewKyList() {
    setNav('ky-thuat');
    var app = $('#app');
    app.innerHTML = '<div class="pagehead"><h1 class="pt">Kỹ thuật &amp; thủ pháp</h1><p class="ps">Cách khám, cách tác động và các nguyên tắc của Diện Chẩn</p></div>' +
      '<div class="tgrid">' + TEC.map(function (t) {
        return '<a class="card tcard" href="#/ky-thuat/' + t.key + '"><span class="tic">' + ic(t.key === 'thu-phap' ? 'tool' : t.key === 'bon-buoc' ? 'search' : t.key.indexOf('gian-thuat') === 0 ? 'layers' : t.key === 'tung-hoanh' ? 'flip' : t.key === 'khong-dung-huyet' ? 'shield' : 'info') + '</span>' +
          '<span class="tcb"><b>' + esc(t.name) + '</b><span>' + esc(t.sub || '') + '</span></span>' + ic('chev', 'arr') + '</a>';
      }).join('') + '</div><p class="srcnote">' + esc(META.source) + '</p>';
    scrollTop();
  }
  function viewKy(key) {
    var t = tecByKey[key];
    if (!t) { renderNotFound('Không tìm thấy mục này'); setNav('ky-thuat'); return; }
    setNav('ky-thuat');
    var app = $('#app');
    var html = crumb([['Kỹ thuật', '#/ky-thuat'], [t.name, null]]) +
      '<div class="narrow"><div class="pagehead"><h1 class="pt">' + esc(t.name) + '</h1><p class="ps">' + esc(t.sub || '') + '</p></div>';
    if (t.intro) html += '<p class="lead">' + esc(t.intro) + '</p>';
    if (t.items && t.items.length) html += '<section class="card"><ol class="numlist">' + t.items.map(function (i) { return '<li><span>' + i.n + '</span><p>' + esc(i.v) + '</p></li>'; }).join('') + '</ol></section>';
    if (t.groups && t.groups.length) {
      html += '<section class="card">' + t.groups.map(function (g) {
        return '<div class="kgroup"><h3 class="bh2">' + esc(g.n) + '</h3><ol class="numlist">' + g.items.map(function (i) { return '<li><span>' + i.n + '</span><p>' + esc(i.v) + '</p></li>'; }).join('') + '</ol></div>';
      }).join('') + '</section>';
    }
    if (t.blocks && t.blocks.length) html += '<section class="card artbody">' + blocksHtml(t.blocks) + '</section>';
    html += '<p class="srcnote">' + esc(META.source) + '</p></div>';
    app.innerHTML = html;
    scrollTop();
  }

  // ------------------------------------------------------------------ cơ sở
  function viewCoSo() {
    setNav('co-so');
    var app = $('#app');
    var rows = [];
    rows.push('<a class="lrow" href="#/ky-thuat"><span><b>Kỹ thuật &amp; thủ pháp</b><small>Thủ pháp chính – phụ · bốn bước khám bệnh · 32 giản thuật · 42 đại giản thuật · Tung Hoành Ngang Dọc</small></span>' + ic('chev') + '</a>');
    GUI.forEach(function (g) { rows.push('<a class="lrow" href="#/co-so/' + g.key + '"><span><b>' + esc(g.name) + '</b><small>' + esc(g.sub) + '</small></span>' + ic('chev') + '</a>'); });
    rows.push('<a class="lrow" href="#/phan-loai"><span><b>Bảng phân loại huyệt</b><small>Theo bộ phận cơ thể · tác dụng · cảm giác</small></span>' + ic('chev') + '</a>');
    rows.push('<a class="lrow" href="#/do-hinh"><span><b>Đồ hình phản chiếu</b><small>Nội tạng · ngoại vi Âm Dương · não bộ · hệ sinh dục · 6 vùng bạch huyết · đồng ứng · 32 đồ hình</small></span>' + ic('chev') + '</a>');
    rows.push('<a class="lrow" href="#/nguon"><span><b>Nguồn tư liệu &amp; miễn trừ</b><small>Dữ liệu công khai, phạm vi và lưu ý sử dụng</small></span>' + ic('chev') + '</a>');
    app.innerHTML = '<section class="about"><div class="about-in"><span class="bigmark">' + LOGO + '</span><div><h1 class="pt">Diện Chẩn</h1>' +
      '<p class="ps">Phương pháp Diện Chẩn – Điều khiển Liệu pháp (FACY) do GS.TSKH Bùi Quốc Châu sáng tạo từ ngày 26/3/1980: chẩn đoán và tác động qua vùng mặt bằng đồ hình phản chiếu và sinh huyệt.</p>' +
      '<div class="statrow">' +
      '<div><b>' + META.counts.points + '</b><span>huyệt có toạ độ</span></div>' +
      '<div><b>' + META.counts.partGroups + '</b><span>nhóm bộ phận</span></div>' +
      '<div><b>' + META.counts.detailed + '</b><span>phác đồ chi tiết</span></div>' +
      '<div><b>' + META.counts.diagrams + '</b><span>đồ hình</span></div></div></div></div></section>' +
      '<div class="narrow"><section class="card links">' + rows.join('') + '</section>' +
      '<p class="srcnote">' + esc(META.source) + '</p></div>';
    scrollTop();
  }
  function viewGuide(key) {
    var g = guiByKey[key];
    if (!g) { renderNotFound('Không tìm thấy mục này'); setNav('co-so'); return; }
    setNav('co-so');
    var app = $('#app');
    app.innerHTML = crumb([['Cơ sở', '#/co-so'], [g.name, null]]) +
      '<div class="narrow"><div class="pagehead"><h1 class="pt">' + esc(g.name) + '</h1><p class="ps">' + esc(g.sub || '') + '</p></div>' +
      (key === 'dong-ung' ? '<a class="card tcard handlink" href="#/do-hinh/dong-ung"><span class="tic">' + ic('hand') + '</span><span class="tcb"><b>Đồ hình đồng ứng bàn tay</b><span>Xem hình minh hoạ: đầu ngón tay – khớp ngón – bàn tay úp – nắm tay</span></span>' + ic('chev', 'arr') + '</a>' : '') +
      '<section class="card artbody">' + blocksHtml(g.blocks) + '</section><p class="srcnote">' + esc(META.source) + '</p></div>';
    scrollTop();
  }

  function viewPhanLoai(q) {
    setNav('co-so');
    if (q.tab) S.phanloai.tab = q.tab;
    S.phanloai.q = q.q || '';
    var app = $('#app');
    app.innerHTML = crumb([['Cơ sở', '#/co-so'], ['Bảng phân loại', null]]) +
      '<div class="pagehead"><h1 class="pt">Bảng phân loại huyệt</h1><p class="ps">Theo bộ phận cơ thể, tác dụng và triệu chứng cảm giác (GS.TSKH Bùi Quốc Châu)</p></div>' +
      '<div class="pl-tools"><div class="seg wide" id="plTabs"><button type="button" data-tab="bo-phan">Bộ phận</button><button type="button" data-tab="tac-dung">Tác dụng</button><button type="button" data-tab="cam-giac">Cảm giác</button></div>' +
      '<div class="searchbox sm" id="listSearch">' + ic('search', 'si') + '<input id="qPl" type="search" placeholder="Lọc theo tên bộ phận, tác dụng…" value="' + esc(S.phanloai.q) + '"></div></div>' +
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
    var toks = norm(S.phanloai.q).split(' ').filter(Boolean);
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

  // ------------------------------------------------------------------ đồ hình
  function viewDoHinh() {
    setNav('do-hinh');
    var app = $('#app');
    app.innerHTML = '<div class="pagehead"><h1 class="pt">Đồ hình phản chiếu &amp; đồng ứng</h1><p class="ps">Bản đồ phản chiếu các bộ phận cơ thể và nội tạng lên gương mặt — chạm vào từng vùng để xem chi tiết</p></div>' +
      '<div class="dgrid">' + DIA.map(function (d) { return diagramCard(d, false); }).join('') + '</div>' +
      '<p class="srcnote">' + esc(META.source) + '</p>';
    scrollTop();
  }
  function viewDoHinhDetail(key) {
    var d = diaByKey[key];
    if (!d) { renderNotFound('Không tìm thấy đồ hình'); setNav('do-hinh'); return; }
    setNav('do-hinh');
    var app = $('#app');
    var art = ARTS[key];
    var html = crumb([['Đồ hình', '#/do-hinh'], [d.name, null]]) +
      '<div class="pagehead"><h1 class="pt">' + esc(d.name) + '</h1><p class="ps">' + esc(d.sub || '') + '</p></div>';
    if (d.intro) html += '<p class="lead">' + esc(d.intro) + '</p>';

    if (art) {
      html += '<div class="sheet">' +
        '<div class="sheet-main"><div class="seg wide" id="artTabs"></div><div class="sheet-svg" id="artBox"></div>' +
        '<p class="fine">Sơ đồ minh hoạ theo mô tả trong bài giảng. Vị trí huyệt chi tiết xem bảng mô tả bên dưới hoặc <a href="#/">bản đồ huyệt</a>.</p></div>' +
        '<div class="sheet-side"><div class="adetail" id="artDetail"></div><div class="aleg" id="artLeg"></div></div></div>';
      if (d.groups && d.groups.length && key === 'ngoai-vi') {
        html += '<div class="twocol">' + d.groups.map(function (g) {
          return '<section class="card"><div class="card-h">' + ic('layers') + '<h2>' + esc(g.name) + '</h2></div><ol class="deflist">' +
            g.face.map(function (x, i) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
            '<p class="fine"><b>Cơ thể tương ứng:</b> ' + esc(g.body) + '</p></section>';
        }).join('') + '</div>';
      }
      if (d.groups && d.groups.length && key === 'sinh-duc') {
        html += '<div class="twocol">' + d.groups.map(function (g) {
          return '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Hệ sinh dục — ' + esc(g.name) + '</h2></div><ol class="deflist">' +
            g.face.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
            '<p class="fine"><b>Cơ quan tương ứng:</b> ' + esc(g.body) + '</p></section>';
        }).join('') + '</div>';
      }
    }

    if (d.pairs && d.pairs.length) {
      html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Vùng trên mặt → cơ quan</h2></div><div class="pairlist">' +
        d.pairs.map(function (p) { return '<div class="pair"><span class="pn">' + esc(p.n) + '</span><div><b>' + esc(p.organ) + '</b><span>' + esc(p.face) + '</span></div></div>'; }).join('') + '</div></section>';
    }
    if (d.corr && d.corr.length) {
      html += '<section class="card"><div class="card-h">' + ic('hand') + '<h2>Bộ phận này ↔ bộ phận tương ứng</h2></div><div class="corrlist">' +
        d.corr.map(function (p) {
          return '<div class="corr"><div class="corr-ab"><span class="corr-a">' + esc(p.a) + '</span><span class="corr-x">↔</span><span class="corr-b">' + esc(p.b) + '</span></div>' +
            (p.note ? '<p>' + esc(p.note) + '</p>' : '') + '</div>';
        }).join('') + '</div></section>';
      var gu = guiByKey['dong-ung'];
      if (gu) html += '<section class="card"><div class="card-h">' + ic('book') + '<h2>Đồng ứng trong Diện Chẩn</h2></div><div class="artbody">' + blocksHtml(gu.blocks) + '</div></section>';
    }
    if (d.items && d.items.length) {
      html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>' + (key === 'bach-huyet' ? 'Cách gạch 6 vùng' : 'Danh mục') + '</h2></div><ol class="deflist">' + d.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></section>';
    }
    if (d.blocks && d.blocks.length) html += '<section class="card artbody">' + blocksHtml(d.blocks) + '</section>';
    if (d.extra && d.extra.length) {
      html += '<div class="twocol">' + d.extra.map(function (e) {
        return '<section class="card"><div class="card-h">' + ic('layers') + '<h2>' + esc(e.name) + '</h2></div>' + (e.list && e.list.length ? '<ul class="bul">' + e.list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p class="fine">Sơ đồ lồng trong đồ hình nội tạng trên mặt (xem hình minh hoạ phía trên).</p>') + '</section>';
      }).join('') + '</div>';
    }
    if (d.others && d.others.length) html += '<section class="card"><div class="card-h">' + ic('layers') + '<h2>Đồ hình khác</h2></div><ul class="bul">' + d.others.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
    html += '<p class="srcnote">' + esc(META.source) + ' · <a href="#/nguon">Nguồn &amp; miễn trừ</a></p>';
    app.innerHTML = html;
    if (art) {
      if (Art.key !== key) { Art.key = key; Art.gi = 0; }
      bindArtSheet(art);
    }
    scrollTop();
  }

  function viewNguon() {
    setNav('co-so');
    var app = $('#app');
    var c = META.counts;
    app.innerHTML = crumb([['Cơ sở', '#/co-so'], ['Nguồn & miễn trừ', null]]) +
      '<div class="narrow"><div class="pagehead"><h1 class="pt">Nguồn tư liệu &amp; miễn trừ</h1><p class="ps">Ứng dụng tra cứu, tổng hợp từ nguồn công khai</p></div>' +
      '<section class="card"><div class="card-h">' + ic('book') + '<h2>Nguồn dữ liệu</h2></div><p class="p">' + esc(META.source) + ' — ' + esc(META.sourceUrl) + '</p>' +
      '<ul class="bul"><li>Bảng tìm huyệt Diện Chẩn trên mặt (Sách Thực hành Diện Chẩn Điều khiển Liệu pháp – Phần 02)</li><li>Bảng phân loại huyệt Diện Chẩn (Bài giảng – Phần 17)</li>' +
      '<li>52 phác đồ Diện Chẩn thường dùng (Vũ Văn Hội tổng hợp)</li><li>Giới thiệu một số phác đồ Diện Chẩn đặc hiệu (Bài giảng – Phần 21)</li><li>Diện Chẩn chữa bệnh theo vần A–D</li>' +
      '<li>Bài giảng: Diện Chẩn là gì (Phần 01), Bốn bước khám bệnh (Phần 5), Cảm mạo (Phần 7), Mất ngủ &amp; Nhức đầu (Phần 8), Tăng huyết áp (Phần 10), Đau dạ dày (Phần 12), Kiết lỵ (Phần 13), Yếu sinh lý (Phần 15)</li>' +
      '<li>Các thủ pháp trong Diện Chẩn (Phần 02), Các kỹ thuật điều trị, Tổng quát 32 giản thuật, 42 đại giản thuật (2017), 8 nguyên tắc điều trị không dùng huyệt, 5 phương pháp – 5 nguyên tắc, Đồng ứng trong Diện Chẩn</li>' +
      '<li>Đồ hình phản chiếu nội tạng, ngoại vi, não bộ, hệ sinh dục; 6 vùng phản chiếu hệ bạch huyết</li>' +
      '<li>Phác đồ chi tiết từng bước theo bệnh — các bài viết trên dienchanviet.vn (Hoàng Chu, Vũ Văn Hội và các tác giả khác), ghi rõ nguồn từng bài</li>' +
      '<li>Kỹ thuật Tung Hoành Ngang Dọc, danh mục 32 đồ hình (dienchanviet.vn)</li></ul></section>' +
      '<section class="card"><div class="card-h">' + ic('info') + '<h2>Phạm vi dữ liệu</h2></div><div class="fgrid four">' +
      '<div class="fact"><span>Huyệt có toạ độ</span><b>' + c.points + '</b></div><div class="fact"><span>— chính diện / bên mặt</span><b>' + c.front + ' / ' + c.side + '</b></div>' +
      '<div class="fact"><span>Huyệt chính (★)</span><b>' + c.main + '</b></div><div class="fact"><span>Chỉ có trong bảng phân loại</span><b>' + c.refOnly + '</b></div>' +
      '<div class="fact"><span>Phác đồ &amp; bộ huyệt</span><b>' + c.conditions + '</b></div><div class="fact"><span>Phác đồ chi tiết</span><b>' + c.detailed + '</b></div>' +
      '<div class="fact"><span>Bài giảng chuyên đề</span><b>' + c.articles + '</b></div><div class="fact"><span>Đồ hình</span><b>' + c.diagrams + '</b></div>' +
      '<div class="fact"><span>Mục bộ phận cơ thể</span><b>' + c.parts + '</b></div><div class="fact"><span>Tác dụng / cảm giác</span><b>' + c.effects + ' / ' + c.sensations + '</b></div>' +
      '<div class="fact"><span>Kỹ thuật &amp; nguyên tắc</span><b>' + c.techniques + '</b></div><div class="fact"><span>Trang cơ sở</span><b>' + c.guides + '</b></div></div>' +
      '<p class="fine">Toạ độ trên bản đồ được vẽ theo tuyến ngang I–XII và tuyến dọc O–Q của bảng tìm huyệt (12 tuyến ngang chia đều, tuyến dọc theo mốc giải phẫu). Đây là sơ đồ để định hướng — khi tìm huyệt thực tế hãy dùng que dò theo hướng dẫn “Cách xác định”.</p></section>' +
      '<section class="card warn"><div class="card-h">' + ic('shield') + '<h2>Miễn trừ</h2></div><p class="p">Thông tin chỉ phục vụ tra cứu, học tập và tham khảo. Đây không phải là chỉ định y khoa và không thay thế việc khám, chẩn đoán, điều trị của bác sĩ. Không tự chữa bệnh nặng, cấp cứu (ngất xỉu, trúng gió, đau ngực…) bằng phương pháp này — hãy gọi cấp cứu. Tránh tác động mạnh lên vùng tổn thương, nhiễm trùng, mụn nhọt; thận trọng với người già, trẻ nhỏ, phụ nữ có thai.</p></section>' +
      '<p class="srcnote">Dữ liệu biên soạn ngày ' + esc(META.built) + '.</p></div>';
    scrollTop();
  }

  function viewSearch(q) {
    var query = q.q || '';
    setNav('');
    var app = $('#app');
    app.innerHTML = '<div class="narrow"><div class="pagehead"><h1 class="pt">Tìm kiếm</h1></div><div class="searchbox sm" id="allSearch">' + ic('search', 'si') +
      '<input id="qAll" type="search" placeholder="Tìm huyệt, phác đồ, kỹ thuật…" value="' + esc(query) + '"></div><div id="allRes"></div></div>';
    var inp = $('#qAll');
    function paint() {
      var qq = inp.value.trim(), el = $('#allRes');
      if (!qq) { el.innerHTML = '<div class="sug-h">Phác đồ thường gặp</div><div class="sug-chips wrap">' + QUICK.map(function (k) { var c = condByKey[k]; return c ? '<a class="qchip" href="#/phac-do/' + k + '">' + esc(c.name) + '</a>' : ''; }).join('') + '</div>'; return; }
      var res = search(qq, 80);
      if (!res.length) { el.innerHTML = '<p class="empty">Không tìm thấy “' + esc(qq) + '”.</p>'; return; }
      var byTy = {}, html = '';
      res.forEach(function (it) { (byTy[it.ty] = byTy[it.ty] || []).push(it); });
      orderByType(byTy).forEach(function (ty) {
        html += '<div class="sug-h">' + TYPE_LABEL[ty] + '</div><section class="card suglist">';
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
    setNav('');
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
    var sec = parts[0] || '', id = parts[1] || '';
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
        if (b.hidden || b.id === 'sugOv') return;
        var box = b.closest('.searchbox');
        if (box && !box.contains(e.target)) b.hidden = true;
      });
    });
    window.addEventListener('hashchange', route);
    route();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
    }
    window.__dc = { search: search, byId: byId, condByKey: condByKey, Map: Map, P: P, CD: CD, CL: CL, DET: DET, RELATED_C: RELATED_C, Art: Art };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
