(function () {
  'use strict';
  var P = window.Profile, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function calc() {
    var repos = P.parse($('repos').value);
    var hl = Number($('hl').value) || 90;
    var pinCount = Number($('pins').value) || 4;
    var quietDays = Number($('quiet').value) || 180;
    var langs = P.languages(repos);
    var total = P.total(repos, hl);
    var ranked = P.rank(repos, hl);
    var pin = P.pins(repos, hl, pinCount);
    var quiet = P.quiet(repos, quietDays);
    var conc = P.concentration(repos);

    Mo.countUp($('sRepos'), repos.length, { decimals: 0 });
    Mo.countUp($('sLangs'), langs.length, { decimals: 0 });
    Mo.countUp($('sScore'), total, { decimals: 1 });
    $('sTop').textContent = ranked.length ? ranked[0].name : '—';
    Mo.countUp($('sQuiet'), quiet.length, { decimals: 0 });

    var pb = $('pinBox'); pb.innerHTML = '';
    pb.appendChild(el('div', conc.singleLanguage ? 'warn-box' : 'ok-box', conc.singleLanguage
      ? 'البروفايل ' + n(conc.pct, 1) + '% لغة واحدة (' + conc.top + ')، فالمثبّت هيبان مكرر. نوّع.'
      : 'البروفايل متنوع: أعلى لغة ' + (conc.top || '—') + ' بـ' + n(conc.pct, 1) + '% بس.'));
    pin.forEach(function (r, i) {
      var row = el('div', 'kv');
      row.appendChild(el('span', null, (i + 1) + '. ' + r.name + ' · ' + r.lang));
      var val = el('b', null, n(r.score, 2));
      val.setAttribute('dir', 'ltr');
      row.appendChild(val);
      pb.appendChild(row);
    });
    kv(pb, 'ساكت أكتر من ' + n(quietDays, 0) + ' يوم', quiet.length ? quiet.join(' · ') : 'مفيش');

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    ranked.forEach(function (r) {
      var tr = document.createElement('tr');
      [r.name, r.lang, n(r.stars, 0), n(r.score, 2)].forEach(function (x, i) {
        tr.appendChild(el('td', i < 2 ? '' : 'mono', x));
      });
      tb.appendChild(tr);
    });

    var lb = $('langBox'); lb.innerHTML = '';
    var max = langs.length ? langs[0].count : 1;
    langs.forEach(function (l) {
      var row = el('div', 'bar-row');
      row.appendChild(el('span', 'lbl', l.lang));
      var bar = el('div', 'bar');
      var fill = el('span');
      fill.style.width = ((l.count / max) * 100).toFixed(1) + '%';
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('b', null, n(l.count, 0) + ' · ' + n(l.pct, 1) + '%'));
      lb.appendChild(row);
    });
  }
  ['repos', 'hl', 'pins', 'quiet'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();
