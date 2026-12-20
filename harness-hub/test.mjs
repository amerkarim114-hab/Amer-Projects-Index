import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const H = require('./assets/harness.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// 7B at fp16 = 14 GB
ck('7B fp16', H.weightsGB(7, 'fp16', 0) === 14, H.weightsGB(7, 'fp16', 0));
ck('7B int4', H.weightsGB(7, 'int4', 0) === 3.5, H.weightsGB(7, 'int4', 0));
ck('7B int8', H.weightsGB(7, 'int8', 0) === 7, H.weightsGB(7, 'int8', 0));
// 10% overhead on 14 GB = 15.4
ck('overhead', H.weightsGB(7, 'fp16', 10) === 15.4, H.weightsGB(7, 'fp16', 10));

// kv: 2 x 32 layers x 32 heads x 128 dim x 2 bytes x 4096 tokens
// 2*32*32*128*2*4096 = 2,147,483,648 bytes = 2.147 GB
const kv = H.kvCacheGB(32, 32, 128, 4096, 'fp16');
ck('kv 2.147', Math.abs(kv - 2.147) < 0.001, kv);

// fit: 7B int4 (3.5) + kv 2 GB on 24 GB with 4 reserve -> usable 20, need 5.5
const f = H.fit(7, 'int4', 0, 2, 24, 4);
ck('weights 3.5', f.weights === 3.5, f);
ck('need 5.5', f.need === 5.5, f);
ck('usable 20', f.usable === 20, f);
ck('fits', f.fits === true, f);
ck('headroom 14.5', f.headroom === 14.5, f);
// 7B fp16 on 16 GB with 2 reserve: need 16, usable 14 -> no
const f2 = H.fit(7, 'fp16', 0, 2, 16, 2);
ck('does not fit', f2.fits === false, f2);
ck('fill 114.3', f2.fillPct === 114.3, f2.fillPct);

// maxParams: 24 GB with 4 reserve at int4, no kv -> 20 / 0.5 = 40
ck('max 40B', H.maxParams(24, 4, 'int4', 0, 0) === 40, H.maxParams(24, 4, 'int4', 0, 0));
ck('max 10B fp16', H.maxParams(24, 4, 'fp16', 0, 0) === 10, H.maxParams(24, 4, 'fp16', 0, 0));

// maxTokens: free = 24 - 4 - 3.5 = 16.5 GB, per token = 2*32*32*128*2/1e9
const mt = H.maxTokens(24, 4, 3.5, 32, 32, 128, 'fp16');
ck('tokens 31471', mt === 31471, mt);

// quantize fp16 -> int4 on 7B
const q = H.quantize(7, 'fp16', 'int4', 0, 2);
ck('from 14', q.before === 14, q);
ck('to 3.5', q.after === 3.5, q);
ck('saved 10.5', q.saved === 10.5, q);
ck('saved 75%', q.savedPct === 75, q);
ck('kv unchanged', q.kvUnchanged === 2, q);

console.log('7B int4', f.weights + 'GB', 'fits', f.fits, 'maxTokens', mt, 'saved', q.savedPct + '%');
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);
