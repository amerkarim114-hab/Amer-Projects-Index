/* SolKit — Solana rent, fees and affordability maths. Eng Amer Karim. */
(function (root) {
  'use strict';
  var LAMPORTS = 1000000000;          // 1 SOL
  var LAMPORTS_PER_BYTE_YEAR = 3480;  // rent rate used by the runtime
  var EXEMPT_YEARS = 2;               // rent-exempt = 2 years of rent
  var BASE_FEE_PER_SIG = 5000;        // lamports per signature

  function rentExempt(dataSize) {
    var bytes = Math.max(0, Number(dataSize) || 0);
    return Math.ceil((128 + bytes) * LAMPORTS_PER_BYTE_YEAR * EXEMPT_YEARS);
  }

  /* Priority fee is quoted in micro-lamports per compute unit. */
  function priorityFee(microLamportsPerCU, computeUnits) {
    var micro = Math.max(0, Number(microLamportsPerCU) || 0);
    var cu = Math.max(0, Number(computeUnits) || 0);
    return Math.ceil((micro * cu) / 1000000);
  }

  function txCost(opts) {
    var sigs = Math.max(1, Number(opts.signatures) || 1);
    var base = sigs * BASE_FEE_PER_SIG;
    var prio = priorityFee(opts.microLamportsPerCU, opts.computeUnits);
    return { baseFee: base, priorityFee: prio, total: base + prio };
  }

  function plan(opts) {
    var balanceSol = Math.max(0, Number(opts.balanceSol) || 0);
    var balance = Math.round(balanceSol * LAMPORTS);
    var reserve = rentExempt(opts.dataSize);
    var cost = txCost(opts);
    var spendable = Math.max(0, balance - reserve);
    var maxTx = cost.total > 0 ? Math.floor(spendable / cost.total) : 0;
    var leftAfterOne = balance - cost.total;
    return {
      balanceLamports: balance,
      reserveLamports: reserve,
      spendableLamports: spendable,
      feePerTx: cost.total,
      baseFee: cost.baseFee,
      priorityFee: cost.priorityFee,
      maxTx: maxTx,
      leftAfterOne: leftAfterOne,
      belowReserve: balance < reserve,
      wouldDropBelowReserve: leftAfterOne < reserve,
      burnRatePer100: cost.total * 100,
      solSpentPer100: Number(((cost.total * 100) / LAMPORTS).toFixed(9)),
      pctOfBalancePerTx: balance ? Number(((cost.total / balance) * 100).toFixed(6)) : 0
    };
  }

  /* Fee comparison across priority levels, so the trade-off is visible in numbers. */
  function ladder(opts, levels) {
    return (levels || [0, 1000, 10000, 100000, 1000000]).map(function (micro) {
      var c = txCost({ signatures: opts.signatures, computeUnits: opts.computeUnits, microLamportsPerCU: micro });
      return { microLamportsPerCU: micro, fee: c.total, maxTx: c.total ? Math.floor(Math.max(0, Math.round((Number(opts.balanceSol) || 0) * LAMPORTS) - rentExempt(opts.dataSize)) / c.total) : 0 };
    });
  }

  var api = { LAMPORTS: LAMPORTS, BASE_FEE_PER_SIG: BASE_FEE_PER_SIG, rentExempt: rentExempt, priorityFee: priorityFee, txCost: txCost, plan: plan, ladder: ladder };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Sol = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
