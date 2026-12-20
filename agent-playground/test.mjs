import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const A = require('./assets/agent.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// p = 0.2: success within 5 steps = 1 - 0.8^5 = 0.6723
ck('0.6723 in 5', A.successWithin(0.2, 5) === 0.6723, A.successWithin(0.2, 5));
ck('1 in 0 steps', A.successWithin(0.2, 0) === 0, A.successWithin(0.2, 0));
ck('p=1 always', A.successWithin(1, 1) === 1, A.successWithin(1, 1));

// expected steps for p = 0.2 is 5
ck('expected 5', A.expectedSteps(0.2) === 5, A.expectedSteps(0.2));
ck('expected 1.43', A.expectedSteps(0.7) === 1.43, A.expectedSteps(0.7));

// loop: p 0.2, 2000 tokens/step, cap 10, $3/M
// expected 5 steps -> 10,000 tokens -> $0.03; success in 10 = 1 - 0.8^10 = 0.8926
const l = A.loop(0.2, 2000, 10, 3);
ck('5 steps', l.cappedSteps === 5, l);
ck('10000 tokens', l.tokens === 10000, l);
ck('cost 0.03', l.cost === 0.03, l);
ck('success 0.8926', l.success === 0.8926, l);
ck('cap hit 0.1074', l.capHit === 0.1074, l);

// a low-probability step is capped by max steps
const l2 = A.loop(0.02, 1000, 5, 3);
ck('capped at 5', l2.cappedSteps === 5, l2);
ck('tokens 5000', l2.tokens === 5000, l2);
ck('success 0.0961', l2.success === 0.0961, l2.success);

// retries: p 0.2 with 3 tries = 1 - 0.8^3 = 0.488
ck('0.488', A.withRetries(0.2, 3) === 0.488, A.withRetries(0.2, 3));
ck('single try', A.withRetries(0.2, 1) === 0.2, A.withRetries(0.2, 1));

// breakdown: at p 0.2, 80% of the spend is on failures
const b = A.breakdown(l, 0.2);
ck('wasted 0.024', b.wastedCost === 0.024, b);
ck('useful 0.006', b.usefulCost === 0.006, b);

// steps for 95% confidence at p 0.2: ceil(log(0.05)/log(0.8)) = 14
ck('14 steps', A.stepsFor(0.2, 0.95) === 14, A.stepsFor(0.2, 0.95));
ck('99% needs 21', A.stepsFor(0.2, 0.99) === 21, A.stepsFor(0.2, 0.99));

console.log('steps', l.cappedSteps, 'tokens', l.tokens, 'cost', l.cost, 'success', l.success, 'for95', A.stepsFor(0.2, 0.95));
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);
