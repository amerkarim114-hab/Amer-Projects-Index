import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const S = require('./assets/sol.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// rent-exempt for a 165-byte token account is the well-known 2039280 lamports
ck('rent 165 bytes', S.rentExempt(165) === 2039280, S.rentExempt(165));
ck('rent 0 bytes', S.rentExempt(0) === 890880, S.rentExempt(0));
ck('rent scales linearly', S.rentExempt(1000) - S.rentExempt(0) === 1000 * 3480 * 2, S.rentExempt(1000) - S.rentExempt(0));

// base fee
ck('base fee 1 sig', S.txCost({ signatures: 1 }).baseFee === 5000);
ck('base fee 2 sigs', S.txCost({ signatures: 2 }).baseFee === 10000);
ck('min 1 sig', S.txCost({ signatures: 0 }).baseFee === 5000);

// priority fee: micro-lamports per CU
ck('prio 1000 micro x 200k CU = 200 lamports', S.priorityFee(1000, 200000) === 200, S.priorityFee(1000, 200000));
ck('prio 0', S.priorityFee(0, 200000) === 0);

const p = S.plan({ balanceSol: 1, dataSize: 165, signatures: 1, microLamportsPerCU: 1000, computeUnits: 200000 });
ck('balance lamports', p.balanceLamports === 1000000000, p.balanceLamports);
ck('reserve', p.reserveLamports === 2039280, p.reserveLamports);
ck('spendable', p.spendableLamports === 1000000000 - 2039280, p.spendableLamports);
ck('fee per tx 5200', p.feePerTx === 5200, p.feePerTx);
ck('max tx', p.maxTx === Math.floor((1000000000 - 2039280) / 5200), p.maxTx);
ck('pct per tx', p.pctOfBalancePerTx === 0.00052, p.pctOfBalancePerTx);

const poor = S.plan({ balanceSol: 0.001, dataSize: 165, signatures: 1, microLamportsPerCU: 1000, computeUnits: 200000 });
ck('below reserve flagged', poor.belowReserve === true, poor.belowReserve);
ck('maxTx zero when below reserve', poor.maxTx === 0, poor.maxTx);

const lad = S.ladder({ balanceSol: 1, dataSize: 165, signatures: 1, computeUnits: 200000 });
ck('ladder 5 levels', lad.length === 5, lad.length);
ck('ladder increasing fee', lad[4].fee > lad[0].fee, lad);
ck('ladder decreasing maxTx', lad[4].maxTx < lad[0].maxTx, lad);

console.log('fee', p.feePerTx, 'maxTx', p.maxTx, 'reserve', p.reserveLamports, 'ladder', JSON.stringify(lad.map(l => l.fee)));
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);
