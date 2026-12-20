(function () {
  'use strict';
  var V = window.Voice, Mo = window.Motion;
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function n(v, d) { return Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d }); }
  function kv(parent, label, value) {
    var row = el('div', 'kv'); row.appendChild(el('span', null, label)); row.appendChild(el('b', null, value)); parent.appendChild(row);
  }
  function mmss(sec) {
    var s = Math.max(0, Math.round(sec));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function calc() {
    var text = $('text').value || '';
    var wpm = Number($('wpm').value) || 150;
    var kbps = Number($('kbps').value) || 128;
    var maxc = Number($('maxc').value) || 180;

    var d = V.duration(text, wpm);
    var s = V.size(d.seconds, kbps);
    var cs = V.chunks(text, maxc);
    var b = V.budget(10, kbps);

    Mo.countUp($('sWords'), d.words, { decimals: 0 });
    Mo.countUp($('sDur'), d.minutes, { decimals: 2 });
    Mo.countUp($('sSize'), s.mb, { decimals: 2 });
    Mo.countUp($('sChunks'), cs.length, { decimals: 0 });
    Mo.countUp($('sBudget'), b.minutes, { decimals: 1 });

    var ob = $('outBox'); ob.innerHTML = '';
    ob.appendChild(el('div', s.mb > 25 ? 'warn-box' : 'ok-box', s.mb > 25
      ? 'الملف ' + n(s.mb, 2) + ' ميجا — كبير للرفع في طلب واحد، قلّل الجودة أو قسّم النص.'
      : 'الملف ' + n(s.mb, 2) + ' ميجا، مناسب لطلب واحد أو اتنين.'));
    kv(ob, 'المدة', mmss(d.seconds) + ' (' + n(d.seconds, 1) + ' ث)');
    kv(ob, 'الحجم', n(s.kb, 1) + ' كيلوبايت = ' + n(s.mb, 3) + ' ميجا');
    kv(ob, 'عدد الحروف', n(V.chars(text)));
    kv(ob, 'مقاطع بحد ' + n(maxc) + ' حرف', n(cs.length));
    kv(ob, 'أطول مقطع', cs.length ? n(Math.max.apply(null, cs.map(function (c) { return c.chars; }))) + ' حرف' : '—');
    kv(ob, '10 ميجا تجيب', n(b.minutes, 1) + ' دقيقة صوت');

    var cue = V.cuePlan(text, Number($('cps').value) || 15, Number($('pause').value) || 0);
    var cb = $('cueBox'); cb.innerHTML = '';
    kv(cb, 'عدد الجمل', n(cue.sentences));
    kv(cb, 'إجمالي التوقيت', mmss(cue.totalSeconds));
    kv(cb, 'الفرق عن سرعة الكلام', (cue.totalSeconds > d.seconds ? '+' : '') + n(cue.totalSeconds - d.seconds, 1) + ' ث');

    var ct = $('ctbl').querySelector('tbody'); ct.innerHTML = '';
    cs.forEach(function (c) {
      var tr = document.createElement('tr');
      var dd = V.duration(c.text, wpm);
      [String(c.index), String(c.chars), String(c.words), n(dd.seconds, 1) + 'ث', c.text].forEach(function (v, i) {
        tr.appendChild(el('td', i === 4 ? '' : 'mono', v));
      });
      ct.appendChild(tr);
    });

    var st = $('stbl').querySelector('tbody'); st.innerHTML = '';
    cue.rows.forEach(function (r, i) {
      var tr = document.createElement('tr');
      [String(i + 1), String(r.chars), n(r.seconds, 2), r.sentence].forEach(function (v, j) {
        tr.appendChild(el('td', j === 3 ? '' : 'mono', v));
      });
      st.appendChild(tr);
    });
  }

  ['text', 'wpm', 'kbps', 'maxc', 'cps', 'pause'].forEach(function (id) {
    $(id).addEventListener('input', function () { clearTimeout(window.__t); window.__t = setTimeout(calc, 160); });
  });
  $('themeBtn').onclick = function () {
    var root = document.documentElement;
    root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };
  Mo.reveal('.reveal');
  calc();
})();
