import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const V = require('./assets/viewer.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

// fov: 130mm screen with a 45mm focal length -> 2*atan(65/45) = 110.6 degrees
ck('fov 110.6', V.fov(130, 45) === 110.6, V.fov(130, 45));
// a longer focal length narrows the view
ck('fov narrower', V.fov(130, 60) < V.fov(130, 45), V.fov(130, 60));
ck('fov zero screen', V.fov(0, 45) === 0);

// ppd: 1440 px over 110.6 degrees = 13.02
const f = V.fov(130, 45);
ck('ppd 13.02', V.ppd(1440, f) === 13.02, V.ppd(1440, f));
ck('ppd zero fov', V.ppd(1440, 0) === 0);

// needed resolution for 30 ppd at that fov = 3318
ck('needed 3318', V.neededPx(30, f) === 3318, V.neededPx(30, f));

// per eye: half the width
ck('perEye 720', V.perEye(1440) === 720, V.perEye(1440));

// ipd: 0.5mm off is fine, 7mm off is not
const a = V.ipd(63, 63.5);
ck('0.5 diff', a.diff === 0.5, a);
ck('ok', a.ok === true, a);
ck('note matched', a.note === 'مطابق', a.note);
const b = V.ipd(63, 70);
ck('7 diff', b.diff === 7, b);
ck('not ok', b.ok === false, b);
ck('adjust 3.5', b.adjustmentMm === 3.5, b);

// screen distance returns the focal length when the fov came from it
ck('distance 45', V.screenDistance(130, f) === 45, V.screenDistance(130, f));

// sharpness bands
ck('13 ppd acceptable', V.sharpness(13).level === 'مقبول', V.sharpness(13));
ck('20 ppd sharp', V.sharpness(20).level === 'حاد', V.sharpness(20));
ck('30 ppd very sharp', V.sharpness(30).level === 'حاد جداً', V.sharpness(30));
ck('score capped', V.sharpness(80).score === 100, V.sharpness(80).score);

console.log('fov', f, 'ppd', V.ppd(1440, f), 'need', V.neededPx(30, f) + 'px', 'ipd', a.note);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);
