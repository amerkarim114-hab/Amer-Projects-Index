(function () {
  'use strict';
  var V = window.Viewer, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label));
    var b = el('b', null, value); b.setAttribute('dir', 'ltr'); row.appendChild(b);
    parent.appendChild(row);
  }
  function draw(fovDeg, target) {
    var svg = $('chart'), Wd = 520, H = 170, pad = 32;
    var steps = [720, 1080, 1440, 2160, 2880, 4320];
    var vals = steps.map(function (px) { return V.ppd(px, fovDeg); });
    var max = Math.max.apply(null, vals.concat([target || 1])) * 1.15;
    var barW = (Wd - pad * 2) / steps.length - 8;
    var body = '', labels = '';
    vals.forEach(function (v, i) {
      var h = (v / max) * (H - pad - 26);
      var x = pad + i * ((Wd - pad * 2) / steps.length) + 4;
      body += '<rect x="' + x.toFixed(1) + '" y="' + (H - pad - h).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="4" fill="' + (v >= target ? '#c8f751' : '#3d4354') + '"/>';
      labels += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - pad + 13) + '" text-anchor="middle">' + steps[i] + '</text>';
    });
    var ty = H - pad - ((target || 0) / max) * (H - pad - 26);
    var targetLine = '<line x1="' + pad + '" y1="' + ty.toFixed(1) + '" x2="' + (Wd - pad) + '" y2="' + ty.toFixed(1) + '" stroke="#fca311" stroke-width="1.6" stroke-dasharray="6 5"/>';
    svg.innerHTML = '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (Wd - pad) + '" y2="' + (H - pad) + '" stroke="rgba(255,255,255,.12)"/>' + body + targetLine + labels;
  }
  function calc() {
    var hmm = Number($('hmm').value) || 0;
    var focal = Number($('focal').value) || 0;
    var hpx = Number($('hpx').value) || 0;
    var wpx = Number($('wpx').value) || 0;
    var target = Number($('target').value) || 0;
    var ipdmm = Number($('ipdmm').value) || 0;
    var lensmm = Number($('lensmm').value) || 0;
    var f = V.fov(hmm, focal);
    var p = V.ppd(hpx, f);
    var need = V.neededPx(target, f);
    var eye = V.perEye(wpx);
    var ip = V.ipd(lensmm, ipdmm);
    var sh = V.sharpness(p);
    Mo.countUp($('sFov'), f, { decimals: 1 });
    Mo.countUp($('sPpd'), p, { decimals: 2 });
    Mo.countUp($('sNeed'), need, { decimals: 0 });
    Mo.countUp($('sEye'), eye, { decimals: 0 });
    var iEl = $('sIpd'); iEl.textContent = ip.note;
    iEl.style.color = ip.ok ? 'var(--lime)' : '#ff7a9c';

    var ob = $('outBox'); ob.innerHTML = '';
    ob.appendChild(el('div', p >= target ? 'ok-box' : 'warn-box', p >= target
      ? 'شاشتك بتوصل ' + n(p, 2) + ' بكسل/درجة، وفوق هدفك (' + n(target, 0) + ').'
      : 'شاشتك بتوصل ' + n(p, 2) + ' بكسل/درجة، وهدفك ' + n(target, 0) + '. محتاج ارتفاع ' + n(need, 0) + ' بكسل للهدف ده.'));
    kv(ob, 'زاوية النظر', n(f, 1) + '°');
    kv(ob, 'المسافة بين العدستين', n(lensmm, 1) + ' مم مقابل ' + n(ipdmm, 1) + ' مم لعينك');
    kv(ob, 'الفرق', n(ip.diff, 1) + ' مم (تعديل ' + n(ip.adjustmentMm, 1) + ' مم لكل ناحية)');
    kv(ob, 'مسافة الشاشة عن العدسة', n(V.screenDistance(hmm, f), 1) + ' مم');

    var sb = $('sharpBox'); sb.innerHTML = '';
    sb.appendChild(el('div', sh.score >= 50 ? 'ok-box' : 'warn-box', 'الحدة: ' + sh.level + ' (درجة ' + n(sh.score, 0) + ' من 100).'));
    kv(sb, 'لكل عين', n(eye, 0) + ' بكسل عرض');
    kv(sb, 'الهدف', n(target, 0) + ' بكسل/درجة');
    kv(sb, 'دقة مطلوبة للهدف', n(need, 0) + ' بكسل ارتفاع');

    draw(f, target);
  }
  ['hmm', 'focal', 'hpx', 'wpx', 'target', 'ipdmm', 'lensmm'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();
