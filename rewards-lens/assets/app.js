(function () {
  'use strict';
  var R = window.Rewards, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label)); row.appendChild(el('b', null, value)); parent.appendChild(row);
  }
  function parseOthers() {
    return ($('others').value || '').split(/[\s,]+/).filter(function (x) { return x !== ''; }).map(function (x) { return Number(x) || 0; });
  }

  function chart(pool, ownW, othersW) {
    var svg = $('chart'), Wd = 520, H = 190, pad = 30;
    var all = [ownW].concat(othersW).sort(function (a, b) { return b - a; });
    var total = all.reduce(function (a, b) { return a + b; }, 0) || 1;
    var barW = Math.max(6, (Wd - pad * 2) / all.length - 6);
    var body = '', labels = '';
    var maxW = all[0] || 1;
    all.forEach(function (w, i) {
      var h = (w / maxW) * (H - pad - 26);
      var x = Wd - pad - (i + 1) * (barW + 6);
      var isOwn = i === 0 && w === ownW && (all.filter(function (v) { return v === w; })[0] === w);
      var fill = (w === ownW && i === 0) ? '#c8f751' : '#3d4354';
      body += '<rect x="' + x.toFixed(1) + '" y="' + (H - pad - h).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="4" fill="' + fill + '"/>';
      if (all.length <= 14) {
        labels += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - pad + 13) + '" text-anchor="middle">' + Math.round((w / total) * 100) + '%</text>';
      }
    });
    svg.innerHTML = '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (Wd - pad) + '" y2="' + (H - pad) + '" stroke="rgba(255,255,255,.12)"/>' + body + labels;
  }

  function calc() {
    var pool = Number($('pool').value) || 0;
    var epochs = Number($('epochs').value) || 0;
    var price = Number($('price').value) || 0;
    var days = Number($('days').value) || 0;
    var own = Number($('own').value) || 0;
    var cap = Number($('cap').value) || 0;
    var base = Number($('base').value) || 0;
    var others = parseOthers();

    var h = R.hotspot(pool, own, others, cap, base);
    var pr = R.project(h.reward, epochs, days, price);

    Mo.countUp($('sWeight'), h.weight, { decimals: 0 });
    Mo.countUp($('sShare'), h.share * 100, { decimals: 2, suffix: '%' });
    Mo.countUp($('sEpoch'), h.reward, { decimals: 2 });
    Mo.countUp($('sMonth'), pr.total, { decimals: 2 });
    Mo.countUp($('sUsd'), pr.usdPerDay, { decimals: 2 });

    var pb = $('poolBox'); pb.innerHTML = '';
    kv(pb, 'البركة في الحقبة', n(pool));
    kv(pb, 'البركة في اليوم', n(pool * epochs));
    kv(pb, 'وزن الشبكة', n(h.networkWeight));
    kv(pb, 'وزن باقي الشبكة', n(h.othersWeight));

    var ob = $('ownBox'); ob.innerHTML = '';
    ob.appendChild(el('div', own > cap ? 'warn-box' : 'ok-box', own > cap
      ? 'شهودك (' + n(own) + ') فوق السقف، فوزنك بيتحسب على السقف (' + n(cap) + ') + الأساس.'
      : 'وزنك = ' + n(base) + ' + ' + n(own) + ' شاهد = ' + n(h.weight) + ' من ' + n(h.networkWeight) + ' في الشبكة.'));
    kv(ob, 'حصتك من البركة', n(h.share * 100, 3) + '%');
    kv(ob, 'مكافأة الحقبة', n(h.reward, 4));
    kv(ob, 'في اليوم', n(pr.perDay, 4));
    kv(ob, 'في ' + days + ' يوم', n(pr.total, 2));
    kv(ob, 'بالدولار', '$' + n(pr.usdTotal, 2));

    var db = $('dilBox'); db.innerHTML = '';
    var d = R.dilution(pool, own, others, cap, base);
    var wv = R.witnessValue(pool, own, others, cap, base);
    db.appendChild(el('div', 'warn-box', 'نقطة جديدة في الشبكة تنقص مكافأة الحقبة عندك بنسبة ' + n(d.dropPct, 2) + '%.'));
    kv(db, 'مكافأة الحقبة قبل النقطة الجديدة', n(d.before, 2));
    kv(db, 'مكافأة الحقبة بعد النقطة الجديدة', n(d.after, 2));
    kv(db, 'النقص في الحقبة', n(d.drop, 2));
    kv(db, 'قيمة شاهد زيادة عندك', n(wv.gain, 4));
    kv(db, 'عندك دلوقتي', n(wv.now, 4));
    kv(db, 'لو زاد شاهد واحد', n(wv.next, 4));
    kv(db, 'على السقف؟', wv.atCap ? 'أيوه، الشاهد الزيادة مش بيضيف' : 'لأ، لسه بتزيد');

    chart(pool, h.weight, others.map(function (o) { return R.weight(o, cap, base); }));

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    [0, 1, 2, 3, 5, 8, 10, 12, 14, 16, 20].forEach(function (w) {
      var r = R.hotspot(pool, w, others, cap, base);
      var tr = document.createElement('tr');
      [String(w), String(r.weight), n(r.share * 100, 2), n(r.reward, 2)].forEach(function (v) {
        tr.appendChild(el('td', 'mono', v));
      });
      tb.appendChild(tr);
    });
  }

  ['pool', 'epochs', 'price', 'days', 'own', 'cap', 'base', 'others'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();
