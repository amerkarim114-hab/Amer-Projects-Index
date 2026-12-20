/* TokenWrap Lab — Token-2022 transfer fee and interest-bearing maths. Eng Amer Karim. */
(function (root) {
  'use strict';
  var BPS = 10000;
  function transferFee(amount, bps, maxFee, decimals) {
    var a = Number(amount) || 0;
    var raw = (a * (Number(bps) || 0)) / BPS;
    var fee = maxFee && Number(maxFee) > 0 ? Math.min(raw, Number(maxFee)) : raw;
    var factor = Math.pow(10, Number(decimals) || 0);
    fee = Math.floor(fee * factor) / factor;
    return { fee: Number(fee.toFixed(9)), net: Number((a - fee).toFixed(9)), capped: Number(maxFee) > 0 && raw > Number(maxFee), raw: Number(raw.toFixed(9)) };
  }
  function interest(principal, bpsPerYear, days, compound) {
    var p = Number(principal) || 0;
    var rate = (Number(bpsPerYear) || 0) / BPS;
    var t = (Number(days) || 0) / 365;
    var value;
    if (compound === 'daily') value = p * Math.pow(1 + rate / 365, 365 * t);
    else if (compound === 'monthly') value = p * Math.pow(1 + rate / 12, 12 * t);
    else value = p * (1 + rate * t);
    return {
      value: Number(value.toFixed(9)),
      earned: Number((value - p).toFixed(9)),
      effectiveAnnualPct: Number(((Math.pow(value / (p || 1), 365 / Math.max(1, days || 1)) - 1) * 100).toFixed(4))
    };
  }
  function series(amount, bps, maxFee, decimals, transfers) {
    var out = [], totalFee = 0, net = amount;
    for (var i = 1; i <= transfers; i++) {
      var r = transferFee(net, bps, maxFee, decimals);
      totalFee += r.fee;
      net = r.net;
      out.push({ step: i, fee: r.fee, net: r.net, cumulativeFee: Number(totalFee.toFixed(9)) });
      if (net <= 0) break;
    }
    return out;
  }
  var api = { transferFee: transferFee, interest: interest, series: series };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Wrap = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
