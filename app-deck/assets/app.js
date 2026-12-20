(function () {
  'use strict';
  var D = window.Deck, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function rows() {
    return ($('apps').value || '').split('\n').map(function (line) {
      var p = line.trim().split(/\s+/).filter(Boolean);
      if (p.length < 4) return null;
      return { app: p[0], installed: p[1], latest: p[2], deltaKb: Number(p[3]) || 0 };
    }).filter(Boolean);
  }
  function calc() {
    var rs = rows();
    var b = D.behind(rs);
    var p = D.payload(rs);
    var t = D.downloadTime(p.bytes, Number($('speed').value) || 0);
    var r = D.rollout(Number($('users').value) || 0, Number($('waves').value) || 1, Number($('first').value) || 1);
    var k = D.disk(Number($('free').value) || 0, p.mb, false);
    Mo.countUp($('sBehind'), b.length, { decimals: 0 });
    Mo.countUp($('sPayload'), p.mb, { decimals: 2 });
    Mo.countUp($('sTime'), t.seconds, { decimals: 1 });
    Mo.countUp($('sWave'), r.finalPct, { decimals: 0 });
    var dEl = $('sDisk'); dEl.textContent = k.enough ? 'تكفي' : 'مش تكفي';
    dEl.style.color = k.enough ? 'var(--lime)' : '#ff7a9c';
    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    b.forEach(function (row) {
      var full = rs.filter(function (x) { return x.app === row.app; })[0];
      var tr = document.createElement('tr');
      [row.app, row.installed, row.latest, row.gap === 'major' ? 'إصدار كبير' : (row.gap === 'minor' ? 'إصدار فرعي' : 'تصحيح'), n(full.deltaKb / 1000, 1) + ' MB'].forEach(function (v, i) {
        tr.appendChild(el('td', i === 3 ? '' : 'mono', v));
      });
      tb.appendChild(tr);
    });
    var wt = $('wtbl').querySelector('tbody'); wt.innerHTML = '';
    r.waves.forEach(function (w) {
      var tr = document.createElement('tr');
      [String(w.wave), n(w.pct, 0) + '%', n(w.users, 0), n(w.remaining, 0)].forEach(function (v) {
        tr.appendChild(el('td', 'mono', v));
      });
      wt.appendChild(tr);
    });
    var db = $('diskBox'); db.innerHTML = '';
    db.appendChild(el('div', k.enough ? 'ok-box' : 'warn-box', k.enough
      ? 'المساحة تكفي: محتاج ' + n(k.needsMB, 0) + ' ميجا، وفاضل بعد التحديث ' + n(k.afterMB, 0) + ' ميجا.'
      : 'المساحة مش كفاية: محتاج ' + n(k.needsMB, 0) + ' ميجا وناقص ' + n(k.shortageMB, 0) + ' ميجا.'));
    kv(db, 'حجم التحديث', n(p.mb, 2) + ' MB');
    kv(db, 'وقت التحميل', n(t.seconds, 1) + ' ث على ' + n(Number($('speed').value) || 0, 0) + ' Mbit/s');
    kv(db, 'على نت 10 ميجا', n(t.at10, 1) + ' ث');
    kv(db, 'تحديثات إصدار كبير', n(p.majors, 0));
  }
  ['apps', 'speed', 'free', 'users', 'waves', 'first'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();
