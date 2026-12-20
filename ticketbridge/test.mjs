import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const B = require('./assets/bridge.js');
let fails = 0;
const ck = (n, c, x) => { if (!c) { fails++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };

const rules = B.parseRules('bug=#bugs:1:60\nfeature=#ideas:4:1440\nsecurity=#sec:0:15\n');
ck('3 rules', rules.length === 3, rules);
ck('bug minutes 60', rules[0].minutes === 60, rules[0]);
ck('security priority 0', rules[2].priority === 0, rules[2]);

// routing: first matching rule wins
const r1 = B.route(['docs', 'bug'], rules, '#triage');
ck('routed to bugs', r1.channel === '#bugs', r1);
ck('priority 1', r1.priority === 1, r1);
ck('by bug', r1.by === 'bug', r1);
const r2 = B.route(['Feature'], rules, '#triage');
ck('case insensitive', r2.channel === '#ideas', r2);
const r3 = B.route(['docs'], rules, '#triage');
ck('fallback', r3.channel === '#triage' && r3.matched === false, r3);
ck('fallback 1440', r3.minutes === 1440, r3);

// score: priority 1 aged 60 min = 5*100 + 6 = 506
ck('score 506', B.score(1, 60) === 506, B.score(1, 60));
ck('score 0 prio', B.score(0, 0) === 600, B.score(0, 0));

// sla: 45 of 60 used = 15 left, 75%
const s1 = B.sla(45, 60);
ck('15 left', s1.remaining === 15, s1);
ck('75%', s1.usedPct === 75, s1);
ck('not breached', s1.breached === false, s1);
ck('not at risk', s1.atRisk === false, s1);
const s2 = B.sla(50, 60);
ck('at risk at 83%', s2.atRisk === true, s2);
const s3 = B.sla(61, 60);
ck('breached', s3.breached === true, s3);
ck('negative remaining', s3.remaining === -1, s3);

// assign: fewest open tickets, tie broken by name
const a1 = B.assign(['sara', 'omar', 'nada'], [4, 2, 2]);
ck('nada wins tie (earlier name)', a1.name === 'nada' && a1.load === 2, a1);
const a2 = B.assign(['sara', 'omar'], [0, 3]);
ck('sara wins', a2.name === 'sara', a2);
ck('empty', B.assign([], []).name === null);

// summarize
const tickets = [
  { channel: '#bugs', priority: 1, ageMinutes: 45, minutes: 60 },
  { channel: '#bugs', priority: 1, ageMinutes: 70, minutes: 60 },
  { channel: '#ideas', priority: 4, ageMinutes: 10, minutes: 1440 },
  { channel: '#sec', priority: 0, ageMinutes: 13, minutes: 15 }
];
const sum = B.summarize(tickets);
ck('total 4', sum.total === 4, sum);
ck('bugs 2', sum.byChannel['#bugs'] === 2, sum.byChannel);
ck('breached 1', sum.breached === 1, sum);
ck('at risk 1', sum.atRisk === 1, sum);
ck('healthy 2', sum.healthy === 2, sum);

// queue: breached first
const q = B.queue(tickets);
ck('breached first', q[0].channel === '#bugs' && q[0].ageMinutes === 70, q[0]);
ck('queue length', q.length === 4, q.length);

console.log('rules', rules.length, 'fallback', r3.channel, 'breached', sum.breached, 'queue head', q[0].channel);
console.log(fails === 0 ? 'OK' : 'FAILURES ' + fails);
process.exit(fails === 0 ? 0 : 1);
