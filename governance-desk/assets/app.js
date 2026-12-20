(function () {
  'use strict';
  var G = window.Gov, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  function calc() {
    var pv = G.parseVoters($('voters').value);
    var votes = G.parseVotes($('votes').value);
    var t = G.tally(pv.voters, ['yes', 'no', 'abstain'], votes, {
      quorumPct: Number($('quorum').value), passPct: Number($('pass').value)
    });
    var yes = (t.counts.filter(function (c) { return c.option === 'yes'; })[0] || { weight: 0 }).weight;
    var no = (t.counts.filter(function (c) { return c.option === 'no'; })[0] || { weight: 0 }).weight;
    var abs = (t.counts.filter(function (c) { return c.option === 'abstain'; })[0] || { weight: 0 }).weight;

    Mo.countUp($('sTurnout'), t.turnoutPct, { decimals: 1, suffix: '%' });
    Mo.countUp($('sYes'), yes, { decimals: 0 });
    Mo.countUp($('sNo'), no, { decimals: 0 });
    Mo.countUp($('sTotal'), t.totalWeight, { decimals: 0 });
    Mo.countUp($('sCycles'), t.cycles.length);

    var v = $('verdict'); v.innerHTML = '';
    var box = el('div', 'verdict ' + (t.passed ? 'pass' : 'fail'));
    box.textContent = t.passed
      ? 'القرار عدّى: ' + t.winner + ' بنسبة ' + t.topSharePct + '% من الأصوات المصوّتة، والنصاب اتحقق (' + t.turnoutPct + '%).'
      : (t.quorumMet ? 'النصاب اتحقق لكن ' + (t.winner || '—') + ' عند ' + t.topSharePct + '% بس، والحد المطلوب ' + t.passPct + '%.'
                     : 'النصاب مش متحقق: ' + t.turnoutPct + '% مشاركة والحد ' + t.quorumPct + '%.');
    v.appendChild(box);

    var bars = $('bars'); bars.innerHTML = '';
    [['yes', 'مع', yes], ['no', 'ضد', no], ['abs', 'ممتنع', abs]].forEach(function (row) {
      var head = el('div', 'opt');
      head.appendChild(el('span', null, row[1]));
      head.appendChild(el('b', 'mono', row[2] + ' (' + (t.castWeight ? ((row[2] / t.castWeight) * 100).toFixed(1) : '0') + '%)'));
      bars.appendChild(head);
      var bar = el('div', 'bar ' + row[0]); var fill = el('i'); bar.appendChild(fill); bars.appendChild(bar);
      setTimeout(function () { fill.style.width = (t.castWeight ? (row[2] / t.castWeight) * 100 : 0).toFixed(1) + '%'; }, 60);
    });

    var flags = $('flags'); flags.innerHTML = '';
    if (pv.errors.length) flags.appendChild(el('div', 'warn-box', pv.errors.length + ' مشكلة في الناخبين: ' + pv.errors.slice(0, 3).map(function (e) { return e.reason; }).join('، ')));
    t.cycles.forEach(function (c) {
      flags.appendChild(el('div', 'warn-box', 'دورة تفويض: ' + c.join(' → ') + ' — وزنهم مش بيتحسب لحد ما تتكسر.'));
    });

    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    pv.voters.forEach(function (v2) {
      var tr = document.createElement('tr');
      [v2.id, String(v2.weight), v2.delegate || '—', String(t.power[v2.id] || 0)].forEach(function (x) { tr.appendChild(el('td', 'mono', x)); });
      tb.appendChild(tr);
    });

    var r = $('read'); r.innerHTML = '';
    [['إجمالي الوزن', t.totalWeight], ['الوزن المصوّت', t.castWeight], ['المشاركة', t.turnoutPct + '%'],
     ['النصاب', t.quorumPct + '% — ' + (t.quorumMet ? 'متحقق' : 'مش متحقق')],
     ['أعلى خيار', (t.winner || '—') + ' بـ' + t.topSharePct + '%'],
     ['الحكم', t.passed ? 'عدّى' : 'لم يعدِّ']].forEach(function (x) {
      var row = el('div', 'kv');
      row.appendChild(el('span', null, x[0])); row.appendChild(el('b', null, String(x[1])));
      r.appendChild(row);
    });
  }

  $('voters').value = G.SAMPLE_VOTERS;
  $('votes').value = G.SAMPLE_VOTES;
  $('calcBtn').onclick = calc;
  $('sampleBtn').onclick = function () { $('voters').value = G.SAMPLE_VOTERS; $('votes').value = G.SAMPLE_VOTES; calc(); };
  ['quorum', 'pass'].forEach(function (id) { $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 200); }); });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();
