(function () {
  'use strict';
  var S = window.Skill, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function calc() {
    var skills = S.parse($('skills').value);
    var hl = Number($('hl').value) || 45;
    var cut = Number($('cut').value) || 1;
    var days = Number($('days').value) || 90;
    var c = S.coverage(skills);
    var st = S.stale(skills, days, 1);
    var plan = S.archivePlan(skills, hl, cut);
    Mo.countUp($('sCount'), skills.length, { decimals: 0 });
    Mo.countUp($('sCats'), c.categories, { decimals: 0 });
    Mo.countUp($('sStale'), st.length, { decimals: 0 });
    Mo.countUp($('sArchive'), plan.count, { decimals: 0 });
    Mo.countUp($('sKept'), plan.keptPct, { decimals: 1 });

    var pb = $('planBox'); pb.innerHTML = '';
    pb.appendChild(el('div', plan.count ? 'warn-box' : 'ok-box', plan.count
      ? 'الخطة: أرشف ' + plan.archive.join(' و ') + '، وهيفضل ' + n(plan.kept, 0) + ' من ' + n(skills.length, 0) + '.'
      : 'كل المهارات فوق حد الأرشفة، مفيش حاجة تتشال.'));

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    S.rank(skills, hl).forEach(function (s) {
      var v = S.verdict(s, hl, cut);
      var tr = document.createElement('tr');
      tr.appendChild(el('td', null, s.name));
      tr.appendChild(el('td', null, s.category));
      tr.appendChild(el('td', 'mono', n(s.daysSince, 0) + ' يوم'));
      tr.appendChild(el('td', 'mono', n(s.score, 2)));
      var td = document.createElement('td');
      td.appendChild(el('span', v.keep ? 'ok-pill' : 'bad-pill', v.keep ? 'يفضل' : 'أرشفة'));
      tr.appendChild(td);
      tb.appendChild(tr);
    });

    var cb = $('catBox'); cb.innerHTML = '';
    var max = c.byCategory.length ? c.byCategory[0].count : 1;
    c.byCategory.forEach(function (x) {
      var row = el('div', 'bar-row');
      row.appendChild(el('span', 'lbl', x.category));
      var bar = el('div', 'bar');
      var fill = el('span');
      fill.style.width = ((x.count / max) * 100).toFixed(1) + '%';
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('b', null, n(x.count, 0) + ' · ' + n(x.pct, 1) + '%'));
      cb.appendChild(row);
    });
    var thin = S.thin(skills);
    kv(cb, 'تصنيفات قايمة على مهارة واحدة', thin.length ? thin.join(' · ') : 'مفيش');
    kv(cb, 'مهارات ميتة (أكتر من ' + n(days, 0) + ' يوم)', st.length ? st.map(function (s) { return s.name; }).join(' · ') : 'مفيش');
  }
  ['skills', 'hl', 'cut', 'days'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();
