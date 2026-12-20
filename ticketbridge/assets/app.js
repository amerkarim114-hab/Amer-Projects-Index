(function () {
  'use strict';
  var B = window.Bridge, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 0 : d }); }
  function parseTickets() {
    return ($('tickets').value || '').split('\n').map(function (line) {
      var p = line.trim().split(/\s+/).filter(Boolean);
      if (p.length < 3) return null;
      return { id: p[0], labels: (p[1] || '').split(',').filter(Boolean), ageMinutes: Number(p[2]) || 0 };
    }).filter(Boolean);
  }
  function calc() {
    var rules = B.parseRules($('rules').value);
    var fallback = ($('fallback').value || '#triage').trim();
    var routed = parseTickets().map(function (t) {
      var r = B.route(t.labels, rules, fallback);
      return { id: t.id, labels: t.labels, ageMinutes: t.ageMinutes, channel: r.channel, priority: r.priority, minutes: r.minutes, matched: r.matched };
    });
    var sum = B.summarize(routed);
    var q = B.queue(routed);
    var people = ($('people').value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    var loads = ($('loads').value || '').split(',').map(function (x) { return Number(x) || 0; });
    var next = B.assign(people, loads);
    Mo.countUp($('sTotal'), sum.total, { decimals: 0 });
    Mo.countUp($('sBreach'), sum.breached, { decimals: 0 });
    Mo.countUp($('sRisk'), sum.atRisk, { decimals: 0 });
    Mo.countUp($('sChannels'), Object.keys(sum.byChannel).length, { decimals: 0 });
    $('sNext').textContent = next.name || '—';
    var tb = $('tbl').querySelector('tbody'); tb.innerHTML = '';
    q.forEach(function (t, i) {
      var s = B.sla(t.ageMinutes, t.minutes);
      var tr = document.createElement('tr');
      tr.appendChild(el('td', 'mono', String(i + 1)));
      tr.appendChild(el('td', 'mono', t.id + ' · ' + t.labels.join(',')));
      tr.appendChild(el('td', 'mono', t.channel + (t.matched ? '' : ' (افتراضي)')));
      tr.appendChild(el('td', 'mono', String(t.priority)));
      tr.appendChild(el('td', 'mono', s.remaining < 0 ? 'متأخر ' + n(Math.abs(s.remaining)) + ' د' : n(s.remaining) + ' د'));
      var td = document.createElement('td');
      td.appendChild(el('span', s.breached ? 'bad-pill' : (s.atRisk ? 'warn-pill' : 'ok-pill'), s.breached ? 'متأخرة' : (s.atRisk ? 'قرب الموعد' : 'في الوقت')));
      tr.appendChild(td);
      tr.appendChild(el('td', 'mono', n(B.score(t.priority, t.ageMinutes), 1)));
      tb.appendChild(tr);
    });
    var cb = $('chanBox'); cb.innerHTML = '';
    var keys = Object.keys(sum.byChannel);
    var max = Math.max.apply(null, keys.map(function (k) { return sum.byChannel[k]; }).concat([1]));
    keys.forEach(function (k) {
      var row = el('div', 'bar-row');
      row.appendChild(el('span', 'lbl', k));
      var bar = el('div', 'bar');
      var fill = el('span');
      fill.style.width = ((sum.byChannel[k] / max) * 100).toFixed(1) + '%';
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('b', null, n(sum.byChannel[k])));
      cb.appendChild(row);
    });
    if (!keys.length) cb.appendChild(el('p', 'hint', 'مفيش تذاكر.'));
  }
  ['rules', 'fallback', 'tickets', 'people', 'loads'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();
