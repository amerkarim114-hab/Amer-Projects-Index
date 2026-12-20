(function () {
  'use strict';
  var M = window.Merkle, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  var SAMPLE = 'address,amount\n7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU,1200\n9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM,850\n3h1zGmCVA84KLEDMZ6GYkCFQLZPBtdPYbE5vM1n8XKJH,400\n5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1,3000\n8mK8YQ1n2zD5yZ4v8W1kKjH4p2sN6rT9uE3cA7bF5dGh,150\n2vMj9Kq3sN8pQ4rT7uW1xY5zA6bC0dE2fG4hJ6kL8mN,75\n4rT8yU2iO6pA0sD3fG5hJ7kL9zX1cV3bN5mQ7wE9rT,2200\n6yH4jK8lM2nB6vC0xZ4aS8dF2gH6jK0lQ4wE8rT2yU6,50';
  var tree = null, selected = 0, tampered = false;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function build() {
    var t0 = performance.now();
    var parsed = M.parseCsv($('csv').value);
    var parseMs = performance.now() - t0;
    var rep = $('csvReport'); rep.innerHTML = '';
    if (!parsed.entries.length) { rep.appendChild(el('div', 'warn-box', 'مفيش سطور صالحة. الشكل المطلوب: address,amount')); tree = null; $('root').textContent = '—'; $('tree').innerHTML = ''; $('proofBox').innerHTML = ''; return; }
    if (parsed.errors.length) rep.appendChild(el('div', 'warn-box', parsed.errors.length + ' سطر مرفوض: ' + parsed.errors.slice(0, 4).map(function (e) { return 'سطر ' + e.line + ' (' + e.reason + ')'; }).join('، ')));
    rep.appendChild(el('div', 'ok-box', parsed.stats.recipients + ' مستحق · إجمالي ' + parsed.stats.total + ' · متوسط ' + parsed.stats.average + ' · أكبر ' + parsed.stats.max + ' · أصغر ' + parsed.stats.min + (parsed.stats.duplicates ? ' · تكرار ' + parsed.stats.duplicates : '')));

    var t1 = performance.now();
    tree = M.build(parsed.entries);
    var buildMs = performance.now() - t1;
    Mo.countUp($('sRec'), parsed.stats.recipients);
    Mo.countUp($('sTotal'), parsed.stats.total, { decimals: parsed.stats.total % 1 ? 2 : 0 });
    $('sDepth').textContent = tree.depth + ' / ' + tree.nodes;
    Mo.countUp($('sTime'), Number((parseMs + buildMs).toFixed(1)), { decimals: 1 });

    selected = 0; tampered = false;
    render();
    var s2 = $('stats2'); s2.innerHTML = '';
    [['الجذر', tree.root], ['عمق الشجرة', tree.depth], ['كل النودز', tree.nodes], ['أوراق', tree.entries.length],
     ['متوسط المبلغ', parsed.stats.average], ['أكبر مبلغ', parsed.stats.max], ['أصغر مبلغ', parsed.stats.min],
     ['تكرارات', parsed.stats.duplicates], ['سطور مرفوضة', parsed.errors.length]].forEach(function (p) {
      var row = el('div', 'row'); row.style.justifyContent = 'space-between'; row.style.borderBottom = '1px solid var(--line)'; row.style.padding = '5px 0';
      row.appendChild(el('span', null, p[0])); row.appendChild(el('span', 'mono', String(p[1])));
      s2.appendChild(row);
    });
  }

  function render() {
    var box = $('tree'); box.innerHTML = '';
    if (!tree) return;
    $('root').textContent = tree.root;
    tree.levels.forEach(function (level, li) {
      var row = el('div', 'level');
      row.appendChild(el('span', 'tag' + (li === tree.levels.length - 1 ? ' lime' : ''), li === 0 ? 'leaves' : li === tree.levels.length - 1 ? 'root' : 'L' + li));
      level.forEach(function (h, hi) {
        var n = el('span', 'node' + (li === 0 ? ' leaf' : '') + (li === tree.levels.length - 1 ? ' root' : '') + (li === 0 && hi === selected ? ' sel' : ''), h.slice(0, 10));
        n.title = h;
        if (li === 0) n.onclick = function () { selected = hi; tampered = false; render(); };
        row.appendChild(n);
      });
      box.appendChild(row);
    });
    var e = tree.entries[selected];
    var p = M.proof(tree, selected);
    var amount = tampered ? e.amount + 1 : e.amount;
    var leaf = tampered ? M.leafHash(selected, e.address, amount) : e.hash;
    var ok = M.verify(leaf, p, tree.root);
    $('selTag').textContent = 'الورقة #' + selected + ' · ' + e.address.slice(0, 12) + '… · ' + amount;
    var pb = $('proofBox'); pb.innerHTML = '';
    pb.appendChild(el('div', ok ? 'ok-box' : 'warn-box', ok
      ? 'الإثبات صح: الورقة + ' + p.length + ' هاش بتوصل لنفس الجذر.'
      : 'الإثبات فشل: المبلغ اتغيّر، والجذر مش بيتطابق — ده اللي بيمنع أي تلاعب في التوزيع.'));
    $('proofJson').textContent = JSON.stringify({ index: selected, address: e.address, amount: amount, leaf: leaf.slice(0, 16) + '…', proof: p.map(function (x) { return x.slice(0, 12) + '…'; }), root: tree.root.slice(0, 16) + '…' }, null, 2);
    $('verifyTag').textContent = ok ? 'PASS' : 'FAIL';
    $('verifyTag').className = 'tag ' + (ok ? 'lime' : 'gold');
  }

  $('csv').value = SAMPLE;
  $('buildBtn').onclick = build;
  $('sampleBtn').onclick = function () { $('csv').value = SAMPLE; build(); };
  $('verifyBtn').onclick = function () { tampered = false; render(); };
  $('tamperBtn').onclick = function () { tampered = !tampered; render(); };
  $('exportBtn').onclick = function () {
    if (!tree) return;
    var blob = new Blob([M.exportJson(tree)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'merkle-distribution.json'; a.click();
  };
  $('themeBtn').onclick = function () {
    var r = document.documentElement;
    r.setAttribute('data-theme', r.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  build();
})();
