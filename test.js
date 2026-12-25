// 実行: /System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc test.js
load('data/ch1.js'); load('data/ch2.js'); load('data/ch3.js'); load('data/ch4.js'); load('data/ch5.js'); load('data/ch6.js'); load('engine.js');
let bad = 0, cnt = 0; const ok = (c, m) => { cnt++; if (!c) { bad++; print('NG ' + m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: ${JSON.stringify(a)} / 期待 ${JSON.stringify(b)}`);
const Q = T.byId, ansText = id => Q[id].ans.map(i => Q[id].opts[i]).join();

// ---- データの形
eq(T.chapters.map(c => c.questions.length), [40, 30, 20, 55, 45, 10], '問題数'); eq(new Set(T.questions.map(q => q.id)).size, 200, 'idの重複');
eq(Object.keys(T.los).map(k => T.questions.filter(q => q.lo === k).length), [3, 2, 2, 2, 4, 7, 5, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 8, 5, 3, 2, 2, 2, 3, 2, 3, 3, 3, 2, 3, 6, 6, 6, 6, 3, 3, 2, 3, 3, 2, 3, 3, 6, 2, 2, 3, 5, 4, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 5, 6, 4], '目的ごとの数');
eq([...new Set(T.lessons.map(l => l.lo))].sort(), Object.keys(T.los).sort(), 'レッスンと目的'); eq(new Set(T.lessons.map(l => l.id)).size, T.lessons.length, 'レッスンのid');
for (const l of T.lessons) { eq(T.lessonQs(l).length, 2, '確認問題の数 ' + l.id); ok(T.lessonQs(l).every(i => Q[i]?.lo === l.lo), '確認問題の目的 ' + l.id); }
for (const q of T.questions) {
  ok(T.los[q.lo], '目的 ' + q.id); ok(q.id.startsWith(q.lo.replace(/\./g, '')), 'id ' + q.id);
  eq(q.opts.length, q.ans.length === 2 ? 5 : 4, '選択肢の数 ' + q.id); eq(q.why.length, q.opts.length, '説明の数 ' + q.id);
  eq(new Set(q.opts).size, q.opts.length, '選択肢の重複 ' + q.id); ok(q.why.every(w => w && /。$/.test(w)), '説明 ' + q.id);
  ok(/2つ選べ/.test(q.text) === (q.ans.length === 2), '2つ選べの表記 ' + q.id); ok(!q.fig || T.fig(q), '図 ' + q.id);
  if (q.keep && q.opts.every(o => /^[\d,]+(%|円)?$/.test(o))) { const n = q.opts.map(o => +o.replace(/[^\d]/g, '')); eq(n, n.slice().sort((a, b) => a - b), '数値の順 ' + q.id); }
  // ---- 採点：全部の選び方を試し、正解は1通りだけ
  let hits = 0;
  for (let m = 0; m < 1 << q.opts.length; m++) {
    const sel = q.opts.map((_, i) => i).filter(i => m >> i & 1), g = T.good(q, sel); if (g) hits++;
    eq(T.state(q, sel), sel.length === 0 ? 'blank' : sel.length < q.ans.length ? 'short' : sel.length > q.ans.length ? 'over' : 'full', '入力の状態 ' + q.id);
    ok((T.warn(q, sel) === '') === (sel.length === q.ans.length), '入力漏れの知らせ ' + q.id);
    ok(!!T.hint(q, sel) === (sel.length === q.ans.length && !g), '一言 ' + q.id);
  }
  eq(hits, 1, '正解の数 ' + q.id); ok(T.good(q, q.ans.slice().reverse()), '順番 ' + q.id);
  for (let s = 0; s < 20; s++) { const o = T.order(q, s); eq(o.slice().sort(), q.opts.map((_, i) => i), '並び ' + q.id); eq(o, T.order(q, s), '同じ並び ' + q.id); }
}
// 正解の位置がかたよらない
{ const c = [0, 0, 0, 0]; for (const q of T.questions) if (!q.keep && q.opts.length === 4) for (let s = 0; s < 200; s++) c[T.order(q, s * 7919).indexOf(q.ans[0])]++; const n = c.reduce((a, b) => a + b); ok(c.every(x => Math.abs(x / n - .25) < .02), '正解の位置 ' + c); }

// ---- 答えを、データの ans とは別に計算して照合する
const pct = (a, b) => Math.round(a / b * 100) + '%';
const parts = (cuts, vals) => new Set(vals.map(v => cuts.filter(c => v >= c).length)).size; // cuts＝各組の始まり
eq(ansText('421a'), String([0, 6, 18, 65].length), '421a'); eq(ansText('421b'), pct(parts([1, 31], [5, 12, 28]), 3), '421b');
const yen = s => s.split('、').map(x => +x.replace(/[円,]/g, '').replace('−', '-'));
Q['421c'].opts.forEach((o, i) => ok((parts([1, 1000, 5000], yen(o)) === 4) === (i === 0), '421c ' + o));
eq(ansText('421d'), String(Math.max(3, 2, 4)), '421d');
{ const all = ['一般', 'プレミアム', 'スマートフォン', 'PC', 'タブレット']; Q['421e'].opts.forEach((o, i) => { const s = new Set(['一般', 'スマートフォン', 'PC', ...o.split('、')]); eq(all.every(x => s.has(x)), i === 0, '421e ' + o); }); }
Q['421f'].opts.forEach((o, i) => { const f = v => v < 20 ? 0 : v < 80 ? 1 : 2, ps = o.split('、').map(p => p.split('〜').map(Number)); let good = true; for (let v = 0; v <= 100; v++) if (ps.filter(([a, b]) => v >= a && v <= b).length !== 1) good = false; for (const [a, b] of ps) if (f(a) !== f(b)) good = false; eq(good, i === 0, '421f ' + o); });
const bva2 = cuts => cuts.flatMap(c => [c - 1, c]), bva3 = vs => [...new Set(vs.flatMap(v => [v - 1, v, v + 1]))].sort((a, b) => a - b), nums = s => s.split('、').map(Number);
Q['422a'].opts.forEach((o, i) => eq(JSON.stringify(nums(o)) === JSON.stringify(bva2([1, 21])), i === 0, '422a ' + o));
Q['422b'].opts.forEach((o, i) => eq(JSON.stringify(nums(o)) === JSON.stringify(bva3([24, 96])), i === 0, '422b ' + o));
Q['422c'].opts.forEach((o, i) => { const v = yen(o)[0]; eq((v >= 3000) !== (v > 3000), Q['422c'].ans.includes(i), '422c ' + o); });
eq([69, 70, 71].filter(v => (v >= 70) !== (v === 70)), [71], '422d');
eq(ansText('422e'), pct([2, 8, 9].filter(v => bva2([2, 9]).includes(v)).length, 4), '422e');
const combos = ns => ns.reduce((a, n) => a.flatMap(x => Array.from({ length: n }, (_, i) => [...x, i])), [[]]);
eq(ansText('423a'), String(combos([2, 2, 2, 2]).length), '423a');
eq(ansText('423b'), pct(3, combos([2, 2, 2]).filter(([login, paid]) => login || !paid).length), '423b');
eq(ansText('423f'), String(combos([3, 2, 2]).filter(([age, , member]) => !(age === 0 && member)).length), '423f');
const rules = (q, conds) => { const f = T.fig(q); return f.head.slice(1).filter((_, c) => conds.every((v, r) => { const x = f.rows[r][c + 1]; return x === '－' || (x === 'T') === v; })); };
eq(rules(Q['423c'], [false, true, true]), ['R2'], '423c'); eq(combos([2, 2, 2]).map(c => rules(Q['423c'], c.map(Boolean)).length), Array(8).fill(1), '423cの表に抜けと重なりがない');
eq(rules(Q['423d'], [true, true]), ['R1', 'R4'], '423d'); eq(rules(Q['423d'], [true, false]), ['R2'], '423d 会員のみ'); eq(rules(Q['423d'], [false, false]), ['R3'], '423d どちらもなし');
Q['423e'].opts.forEach((o, i) => { const s = new Set(o.split(/曜日(?:、|$)/).filter(Boolean).flatMap(x => { const [, y, d] = x.match(/^([\d,]+)円で(.)$/); return rules(Q['423e'], [+y.replace(',', '') >= 2000, !'土日'.includes(d)]); })); eq(s.size === 3, i === 0, '423e ' + o); });

const F = T.chapters.find(c => c.no === 4).figs;
const walk = (f, seq) => { let s = f.init, inv = 0; const st = new Set([s]), ed = new Set(); for (const e of seq) { const k = f.edges.findIndex(x => x[0] === s && x[1] === e); if (k < 0) { inv++; continue; } ed.add(k); s = f.edges[k][2]; st.add(s); } return { s, st: st.size, ed, inv }; };
{ const f = F.apply, ends = ['承認済み', '破棄済み'], paths = [], go = (s, seq) => { if (ends.includes(s) || seq.length > 6) { if (ends.includes(s)) paths.push(seq); return; } for (const e of f.edges) if (e[0] === s) go(e[2], [...seq, e[1]]); }; go(f.init, []);
  ok(!paths.some(p => walk(f, p).ed.size === 4), '424a 1件では足りない'); ok(paths.some(p => paths.some(q => new Set([...walk(f, p).ed, ...walk(f, q).ed]).size === 4)), '424a 2件で足りる'); eq(ansText('424a'), '2', '424a'); }
{ const w = walk(F.fan, ['電源', '切替', '電源']); eq(ansText('424b'), `全状態は${pct(w.st, 3)}、有効遷移は${pct(w.ed.size, F.fan.edges.length)}`, '424b'); }
Q['424c'].seqs.forEach((s, i) => { eq(s, Q['424c'].opts[i].replace(/、/g, ' '), '424c 表記'); eq(walk(F.fan, s.split(' ')).ed.size === 5, i === 0, '424c ' + s); });
{ const f = Q['424d'].fig; eq(ansText('424d'), String(f.rows.length * (f.head.length - 1)), '424d'); eq(f.rows.flatMap(r => r.slice(1)).filter(Boolean).length, 4, '424d 有効'); }
{ let s = '施錠中', n = 0; for (const e of ['誤', '誤', '正', '閉', '誤', '誤']) { if (s === '施錠中' && e === '誤') { if (++n === 3) s = '停止中'; } else if (s === '施錠中' && e === '正') { s = '解錠中'; n = 0; } else if (s === '解錠中' && e === '閉') s = '施錠中'; } eq(ansText('424e'), s, '424e'); }
Q['424f'].seqs.forEach((s, i) => { eq(s, Q['424f'].opts[i].replace('の順に操作する', '').replace(/、/g, ' '), '424f 表記'); eq(walk(F.apply, s.split(' ')).inv === 1, i === 0, '424f ' + s); });
eq(ansText('431a'), pct([1, 1, 1, 3000 >= 5000, 1].filter(Boolean).length, 5), '431a');
{ const run = ([minor, mem]) => [1, 2, minor ? 3 : 4, 5, ...(mem ? [6] : []), 7], cs = combos([2, 2]); ok(!cs.some(c => new Set(run(c)).size === 7), '431b 1件'); ok(cs.some(a => cs.some(b => new Set([...run(a), ...run(b)]).size === 7)), '431b 2件'); eq(ansText('431b'), '2', '431b'); }
{ const f = (late, n, add) => late ? '延滞' : n + add > 5 ? '上限' : n + add; eq([f(false, 3, 2), f(false, 4, 2), f(true, 1, 1), f(false, 5, 1)], [5, '上限', '延滞', '上限'], '453f'); }

// 5章
eq(ansText('514a'), 450 / 5 * 2 + '人日', '514a'); eq(ansText('514b'), [22, 30, 26, 30].reduce((a, b) => a + b) / 4 + '人時', '514b');
const e3 = (a, m, b) => (a + 4 * m + b) / 6, sd3 = (a, b) => (b - a) / 6; eq(ansText('514c'), e3(4, 7, 22) + '人時', '514c');
eq(ansText('514d'), `${e3(10, 16, 28) - sd3(10, 28)}〜${e3(10, 16, 28) + sd3(10, 28)}人時`, '514d'); eq([e3(3, 5, 13), 200 / 4], [6, 50], 'レッスン5.1.4の例');
{ const t = Object.fromEntries(Q['515a'].fig.rows.map(([n, p, d]) => [n.slice(0, 2), { p: +p, d: d === 'なし' ? null : d }])), perm = a => a.length ? a.flatMap(x => perm(a.filter(y => y !== x)).map(r => [x, ...r])) : [[]];
  const can = perm(Object.keys(t)).filter(o => o.every((x, i) => !t[x].d || o.indexOf(t[x].d) < i)), top = Object.keys(t).find(x => t[x].p === 1), min = Math.min(...can.map(o => o.indexOf(top)));
  const best = can.filter(o => o.indexOf(top) === min).sort((a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return i < min ? 0 : t[a[i]].p - t[b[i]].p; return 0; }); eq(new Set(can.filter(o => o.indexOf(top) === min).map(o => o.slice(0, min + 1).join())).size, 1, '515a 前半は1通り'); eq(ansText('515a'), best[0].join('、'), '515a'); eq(Q['515a'].opts[1], Object.keys(t).sort((x, y) => t[x].p - t[y].p).join('、'), '515a 優先度だけの順'); }
{ const c = Q['515b'].fig.rows.map(([n, s]) => [n, s.split('、')]), seen = new Set(), out = [], rest = c.slice(); while (rest.length) { const g = rest.map(x => x[1].filter(v => !seen.has(v)).length), m = Math.max(...g); eq(g.filter(x => x === m).length, 1, '515b 同点がない'); const [x] = rest.splice(g.indexOf(m), 1); x[1].forEach(v => seen.add(v)); out.push(x[0]); } eq(seen.size, 10, '515b 文の数'); eq(ansText('515b'), out.join('、'), '515b'); }
{ const v = Q['515c'].fig.rows.map(([n, p, i]) => [n, p * i]).sort((a, b) => b[1] - a[1]); eq(ansText('515c'), v[0][0] + 'のテスト', '515c'); ok(v[0][1] > v[1][1], '515c 同点がない'); }
eq(ansText('521a'), Math.round(.3 * 200) + '万円', '521a'); eq(ansText('551b'), `期待結果は${(2000 * .9).toLocaleString('en-US')}円、実際の結果は1,600円`, '551b');

// ---- 復習、苦手
let r = T.learn(null, false, '2027-01-31'); eq([r.n, r.ok, r.due], [1, 0, '2027-02-01'], '間違いは翌日');
eq(T.learn(r, true, '2027-01-31').due, '2027-02-01', '当日に解き直しても復習日は残る');
let d = r.due; for (const g of [3, 7, 14, 30]) { r = T.learn(r, true, d); eq(r.due, T.addDays(d, g), '間隔 ' + g); d = r.due; } r = T.learn(r, true, d); eq([r.box, r.due], [null, null], '復習の終わり');
r = T.peek({ n: 2, ok: 2, last: 1 }, '2027-01-01'); eq([r.n, r.ok, r.last, r.due], [2, 2, 1, '2027-01-02'], '答えを見ても成績は変わらない');
eq(T.wrongs({ '411a': T.peek(null, '2027-01-01') }), [], '答えを見た問題は間違いに数えない'); eq(T.due({ '411a': T.peek(null, '2027-01-01') }, '2027-01-02'), ['411a'], '翌日の復習に出る');
eq(T.weak({ '4.2.1': [0, 0], '4.2.2': [1, 0, 0], '4.2.3': [1, 1, 0, 1], '4.2.4': [1, 1, 0] }).map(x => x.k), ['4.2.2', '4.2.4'], '苦手');
{ const s = T.weakSet({}, { '4.2.2': [0, 0, 0] }, T.rand(1)); eq(s.length, 6, '苦手の出題数'); ok(s.every(i => Q[i].lo === '4.2.2'), '苦手の出題'); }

// ---- 模試
eq([T.passMark(40), T.mockSec(40)], [26, 3600], '40問の合格点と時間'); eq([T.passMark(11), T.mockSec(11)], [8, 990], '11問'); eq([T.passMark(17), T.mockSec(17)], [12, 1530], '17問'); eq([T.passMark(26), T.mockSec(26)], [17, 2340], '26問'); eq([T.passMark(34), T.mockSec(34)], [23, 3060], '34問');
for (let s = 0; s < 500; s++) {
  const ids = T.mock(s), c = p => ids.filter(i => Q[i].lo.startsWith(p)).length; eq(new Set(ids).size, 40, '模試の数'); eq([c('2.1.2'), c('2.1.3'), c('2.1'), c('2.2.1') + c('2.2.2'), c('2.')], [1, 1, 4, 1, 6], '2章の配分'); eq([c('4.1'), c('4.2'), c('4.3'), c('4.4'), c('4.5')], [1, 4, 2, 2, 2], '模試の配分'); eq([c('5.1.2') + c('5.1.6') + c('5.2.1') + c('5.3.1'), c('5.1.1') + c('5.1.3'), c('5.1.7'), c('5.2.2') + c('5.2.3') + c('5.2.4'), c('5.3.2') + c('5.3.3'), c('5.4.1'), c('5.1.4') + c('5.1.5') + c('5.5.1'), c('5.')], [1, 1, 1, 1, 1, 1, 3, 9], '5章の配分'); eq([c('1.1.1') + c('1.2.2'), c('1.5.2'), c('1.1.2') + c('1.2.1') + c('1.2.3'), c('1.3.1'), c('1.4'), c('1.5.1') + c('1.5.3'), c('1.')], [1, 1, 1, 1, 3, 1, 8], '1章の配分'); eq([c('3.1.1') + c('3.2.1') + c('3.2.3') + c('3.2.5'), c('3.1.2') + c('3.1.3'), c('3.2.2') + c('3.2.4'), c('6.1.1'), c('6.2.1')], [2, 1, 1, 1, 1], '3章と6章の配分'); eq([1, 2, 3, 4, 5, 6].map(n => c(n + '.')), [8, 6, 4, 11, 9, 2], '章ごとの数'); eq(ids.filter(i => /^4\.2|4\.5\.3/.test(Q[i].lo)).length, 5, 'K3の数'); eq(new Set(ids.map(i => Q[i].lo)).size, 40, '目的の重なり');
  const all = Object.fromEntries(ids.map(i => [i, Q[i].ans])), x = T.mockScore(ids, all); eq([x.score, x.pass, x.none.length], [40, true, 0], '全問正解で満点');
  const part = Object.fromEntries(ids.slice(0, 7).map(i => [i, Q[i].ans])), y = T.mockScore(ids, part); eq([y.score, y.pass, y.none.length, y.ng.length], [7, false, 33, 0], '一部だけ入力');
  const z = T.mockScore(ids, {}); eq([z.score, z.none.length, z.ng.length], [0, 40, 0], '空欄');
  const w = T.mockScore(ids, Object.fromEntries(ids.map(i => [i, Q[i].opts.map((_, k) => k).filter(k => !Q[i].ans.includes(k)).slice(0, Q[i].ans.length)]))); eq([w.score, w.ng.length], [0, 40], '全問不正解');
}
eq(T.mockScore(['411c'], { '411c': [0] }), { ok: [], ng: [], none: ['411c'], score: 0, pass: false }, '2つのうち1つだけは未回答');

// ---- 記録
for (const x of [null, 1, 'a', [], {}, { q: 1, t: 1, mocks: {}, run: 1, mock: 'x', days: 3 }, { run: { ids: ['x'], i: 0, seed: 1 } }, { q: { '411a': { n: -1, ok: 5 } } }]) eq(T.clean(x), T.blank(), 'こわれた記録 ' + JSON.stringify(x));
{ const s = T.blank(); s.date = '2027-06-20'; s.les['4.2.1'] = 1; s.q['411a'] = T.learn(null, false, '2027-01-01'); s.t['4.1.1'] = [0]; s.days['2027-01-01'] = 1; s.mocks = [{ d: '2027-01-02', s: 8, n: 11 }]; s.memo = 'メモ';
  s.run = { ids: ['411c', '421a'], i: 0, seed: 5, sel: [1], done: '', title: '練習', back: 'practice', lesson: '', ok: [], miss: [] }; const ids = T.mock(3); s.mock = { ids, seed: 3, sel: { [ids[0]]: [1] }, end: 123, i: 2, flag: { [ids[1]]: 1 } }; s.last = { ids, seed: 3, sel: {}, d: '2027-01-02' };
  for (const k of ['run', 'mock', 'last']) s[k].sig = T.sig(s[k].ids);
  eq(T.clean(JSON.parse(JSON.stringify(s))), s, '記録の往復');
  const x = JSON.parse(JSON.stringify(s)); x.mock.sig++; x.run.sig++; eq([T.clean(x).mock, T.clean(x).run, T.clean(x).last?.sig], [null, null, s.last.sig], '問題が変わった途中の記録は使わない');
  ok(!T.foreign(s) && !T.foreign({ ...s, app: undefined }) && T.foreign({ ...s, app: 'x' }) && T.foreign({ les: {}, q: { zzz: {} } }), '別のアプリの記録'); }
eq(T.clean({ run: { ids: ['411a'], i: 0, seed: 1, sel: [1], done: 'ok' } }).run.done, '', '不正解を正解として読み込まない');
{ const r = T.clean({ run: { ids: ['411a'], i: 0, seed: 1, sel: [1], done: 'ok', ok: ['411a'], miss: [] } }).run; eq([r.ok, r.miss], [[], []], '判定し直す問題を二重に数えない'); }
eq(T.clean({ date: '2027-02-30' }).date, '', 'ない日付');

{ const o = (title, back) => T.clean({ v: 1, run: { ids: ['221a', '421a'], i: 0, seed: 5, sel: [], done: '', title, back, lesson: '', ok: [], miss: [] } }).run;
  eq([o('x', ['home']).back, o('x').back, o({ toString: 1, valueOf: 1 }, 'home').title, o('x', 'lesson-2.2.1.2').back], ['home', 'home', '練習', 'lesson-2.2.1.2'], 'おかしなtitleとback'); }

// ---- 電卓
const calc = s => { const c = T.calcNew(); for (const k of s.split(' ')) T.calcKey(c, k); return c.s; };
eq([calc('3 ÷ 5 × 1 0 0 ＝'), calc('1 2 − 8 ＝'), calc('. 1 ＋ . 2 ＝'), calc('5 ÷ 0 ＝')], ['60', '4', '0.3', '0'], '電卓');
// 文章の決まり
for (const s of [...T.questions.flatMap(q => [q.text, ...q.opts, ...q.why]), ...T.lessons.map(l => l.body)]) ok(!/[—→]|重要です|さまざまな|といえるでしょう/.test(s), '文章 ' + s.slice(0, 30));
// 答えの控え。うっかり変えたり消したりしたら失敗にする。答えを意図して変えたときは、確かめてから HASH を書き換える
{ const HASH = -1507958428; let h = 0; for (const c of JSON.stringify(T.questions.map(q => [q.id, q.ans.map(i => q.opts[i])]))) h = (Math.imul(h, 31) + c.codePointAt(0)) | 0; ok(h === HASH, '答えが変わった（今の値 ' + h + '）'); }
print(bad ? `${bad}件の誤り（全${cnt}件）` : `すべて合格（${cnt}件）`); 
if (bad) throw 'test NG'; // この jsc は quit(1) でも 0 で終わるので、例外で失敗にする
