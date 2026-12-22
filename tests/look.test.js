/* Ascend — teste pentru personaj și customizare. Rulează în browser: tests/index.html */
(() => {
'use strict';
const results = [];
const test = (name, fn) => { try { fn(); results.push({ name, ok: true }); } catch (e) { results.push({ name, ok: false, err: e && e.message ? e.message : String(e) }); } };
const eq = (a, b, msg) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error((msg || 'diferit') + `\n  primit:   ${x}\n  așteptat: ${y}`); };
const ok = (v, msg) => { if (!v) throw new Error(msg || 'condiție falsă'); };
const D = window.D, DEF = A.DEF, keys = (L) => L.map((x) => x[0]);

// un SVG desenat corect: fără valori lipsă, NaN sau variabile neînlocuite, și se poate citi ca XML
const parser = new DOMParser();
const goodSvg = (svg, label) => {
  ok(!/NaN|undefined|\{\{/.test(svg), `${label}: conține NaN / undefined / {{ }}`);
  const doc = parser.parseFromString(svg, 'image/svg+xml');
  ok(!doc.querySelector('parsererror'), `${label}: SVG invalid`);
};

/* ---------- validarea ținutei ---------- */
test('o ținută lipsă devine ținuta de bază', () => {
  eq(A.cleanLook(undefined), DEF().look);
  eq(A.cleanLook(null), DEF().look);
  eq(A.cleanLook([1, 2]), DEF().look);
  eq(A.cleanLook('text'), DEF().look);
});
test('o salvare veche fără opțiunile noi le primește, fără să-și piardă alegerile', () => {
  const old = { build: 'musculos', height: 'scund', skin: '#C98E64', hair: '#C8343A', eye: '#3FB37F', top: 'kimono', bottom: 'hakama', socks: 'lungi', shoes: 'sandale', topColor: '#1B1E26', bottomColor: '#ECE4D2', shoeColor: '#C6F432', accent: '#F472B6', acc: ['pelerina', 'ceas'], accColor: '#C8343A' };
  const L = A.cleanLook(old);
  for (const k in old) eq(L[k], old[k], 'a schimbat ' + k);
  eq([L.expr, L.marks, L.sockColor], ['calm', 'bujori', '#ECEEF1']);
});
test('valorile invalide se înlocuiesc cu cele de bază', () => {
  const L = A.cleanLook({ top: 'costum-spatial', bottom: 5, build: null, height: 'urias', skin: 'red', hair: '#12', eye: '#GGGGGG', expr: 'plange', marks: {}, sockColor: 'albastru', shoes: 'aripi' });
  const d = DEF().look;
  eq([L.top, L.bottom, L.build, L.height, L.skin, L.hair, L.eye, L.expr, L.marks, L.sockColor, L.shoes], [d.top, d.bottom, d.build, d.height, d.skin, d.hair, d.eye, d.expr, d.marks, d.sockColor, d.shoes]);
});
test('accesoriile necunoscute, duplicate sau de tip greșit dispar', () => {
  eq(A.cleanLook({ acc: ['ceas', 'jetpack', 'ceas', 7] }).acc, ['ceas']);
  eq(A.cleanLook({ acc: 'lant, ceas ,xyz' }).acc, ['lant', 'ceas']);
  eq(A.cleanLook({ acc: { a: 1 } }).acc, []);
});
test('din pălării și din ochelari rămâne una singură (ultima aleasă)', () => {
  eq(A.cleanLook({ acc: ['sapca', 'fes', 'ceas', 'bucket'] }).acc, ['ceas', 'bucket']);
  eq(A.cleanLook({ acc: ['soare', 'ochelari', 'petic', 'masca'] }).acc, ['petic', 'masca']);
});
test('cheile necunoscute (din versiuni viitoare) se păstrează', () => {
  eq(A.cleanLook({ ceva: 1 }).ceva, 1);
});
test('validarea nu modifică obiectul primit', () => {
  const src = { top: 'xyz', acc: ['sapca', 'fes'] }; const copy = JSON.stringify(src);
  A.cleanLook(src); eq(JSON.stringify(src), copy);
});
test('companionul își păstrează piesele proprii (rochie, fustă)', () => {
  const L = A.cleanLook({ top: 'rochie', bottom: 'fusta' }, DEF().comp.look);
  eq([L.top, L.bottom], ['rochie', 'fusta']);
  ok(!('build' in L), 'companionul nu are constituție');
});

/* ---------- accesorii ---------- */
test('toggleAcc pune și scoate un accesoriu', () => {
  eq(A.toggleAcc([], 'ceas'), ['ceas']);
  eq(A.toggleAcc(['ceas'], 'ceas'), []);
  eq(A.toggleAcc(undefined, 'lant'), ['lant']);
});
test('toggleAcc înlocuiește pălăria veche cu cea nouă', () => {
  eq(A.toggleAcc(['casti', 'ceas'], 'sapca'), ['ceas', 'sapca']);
  eq(A.toggleAcc(['ochelari'], 'soare'), ['soare']);
  eq(A.toggleAcc(['sapca'], 'soare'), ['sapca', 'soare']);
});

/* ---------- încărcarea stării ---------- */
test('o stare salvată stricată se repară la încărcare', () => {
  const s = A.normalize(Object.assign(DEF(), { look: { top: '???', acc: ['fes', 'sapca'] }, comp: { owned: true, look: { hair: 'nu', acc: 'scantei' } } }));
  eq([s.look.top, s.look.acc], [DEF().look.top, ['sapca']]);
  eq([s.comp.owned, s.comp.look.hair, s.comp.look.acc], [true, DEF().comp.look.hair, ['scantei']]);
});

/* ---------- desenul ---------- */
test('ținuta de bază și companionul se desenează corect', () => {
  goodSvg(A.body(DEF().look), 'el'); goodSvg(A.body(DEF().comp.look, { gender: 'f', height: 'mediu' }), 'ea');
});
test('orice piesă de sus × orice piesă de jos', () => {
  for (const t of keys(D.TOPS).concat('rochie')) for (const b of keys(D.BOTTOMS).concat('fusta')) goodSvg(A.body(Object.assign({}, DEF().look, { top: t, bottom: b })), `${t}+${b}`);
});
test('orice încălțăminte × orice șosete × fiecare constituție și înălțime', () => {
  for (const sh of keys(D.SHOES)) for (const so of keys(D.SOCKS)) goodSvg(A.body(Object.assign({}, DEF().look, { shoes: sh, socks: so })), `${sh}+${so}`);
  for (const b of keys(D.BUILDS)) for (const h of keys(D.HEIGHTS)) for (const g of ['m', 'f']) goodSvg(A.body(DEF().look, { build: b, height: h, gender: g }), `${b}/${h}/${g}`);
});
test('fiecare expresie × fiecare semn pe față, la el și la ea', () => {
  for (const e of keys(D.EXPR)) for (const m of keys(D.MARKS)) for (const g of ['m', 'f']) goodSvg(A.body(Object.assign({}, DEF().look, { expr: e, marks: m }), { gender: g }), `${e}/${m}/${g}`);
});
test('fiecare accesoriu și toate odată', () => {
  const all = D.ACC.flatMap((g) => keys(g[1]));
  for (const k of all) goodSvg(A.body(Object.assign({}, DEF().look, { acc: [k] })), k);
  goodSvg(A.body(Object.assign({}, DEF().look, { acc: all })), 'toate');
});
test('fiecare culoare din palete se vede în desen', () => {
  for (const key in D.PAL) for (const c of D.PAL[key]) {
    const look = Object.assign({}, DEF().look, { [key]: c, socks: 'lungi', shoes: 'crampoane', acc: ['sapca'] });
    const svg = A.body(look); goodSvg(svg, `${key} ${c}`);
    ok(svg.toUpperCase().includes(c.toUpperCase()), `${key} ${c} nu apare în SVG`);
  }
});
test('expresia schimbă gura, iar semnul ales e singurul vizibil', () => {
  const svg = A.body(Object.assign({}, DEF().look, { expr: 'fericit', marks: 'pistrui' }));
  ok(svg.includes('M-6 23Q0 23.6 6 23Q4.5 30 0 30Q-4.5 30 -6 23Z'), 'lipsește gura deschisă');
  ok(/<g opacity="1" fill="#B98E7E">/.test(svg), 'pistruii nu sunt vizibili');
  ok(/<path opacity="0" d="M-24 18l3-4/.test(svg), 'bujorii nu ar trebui să se vadă');
});
test('ținuta veche arată exact ca înainte (bujori, gură calmă, șosete albe)', () => {
  const svg = A.body(DEF().look);
  ok(/<path opacity="1" d="M-24 18l3-4/.test(svg), 'bujorii lipsesc');
  ok(svg.includes('d="M-4 25Q0 27 4 25" stroke="#14151A"'), 'gura calmă lipsește');
  ok(svg.includes('fill="#ECEEF1" stroke="#14151A" stroke-width="1.4" stroke-linejoin="round" opacity="1"'), 'șosetele nu sunt albe');
});
test('o piele nouă primește umbra calculată, nu una fixă', () => {
  const svg = A.body(Object.assign({}, DEF().look, { skin: '#F9EDE4' }));
  ok(svg.includes('#d9cec6'), 'umbra calculată lipsește');
  ok(!svg.includes('#E2C4B2'), 'a folosit umbra fixă veche');
});
test('o ținută stricată tot se desenează', () => {
  goodSvg(A.body({ top: 42, skin: 'x', acc: 'fes,sapca,???' }), 'stricată');
  goodSvg(A.body(null), 'null');
});

/* ---------- butonul Aleator ---------- */
test('Aleator nu alege nimic necumpărat și dă mereu o ținută validă', () => {
  const owned = DEF().owned; const priced = new Set();
  for (const L of [D.TOPS, D.BOTTOMS, D.SHOES]) for (const x of L) if (x[2]) priced.add(x[0]);
  for (const g of D.ACC) for (const x of g[1]) if (x[2]) priced.add(x[0]);
  for (let i = 0; i < 300; i++) for (const tab of ['corp', 'haine', 'acc']) {
    const L = A.randomLook(DEF().look, tab, owned);
    eq(A.cleanLook(L), L, 'ținută invalidă');
    for (const k of [L.top, L.bottom, L.shoes].concat(L.acc)) ok(!priced.has(k) || owned[k], `a ales ${k}, care nu e cumpărat`);
    if (tab === 'corp') eq([L.top, L.skin, L.build], [DEF().look.top, DEF().look.skin, DEF().look.build], 'Corp a schimbat și altceva');
  }
});

/* ---------- raport ---------- */
const bad = results.filter((r) => !r.ok);
document.getElementById('sum').innerHTML = bad.length ? `<span class="bad">${bad.length} din ${results.length} teste au picat</span>` : `<span class="ok">Toate cele ${results.length} teste au trecut</span>`;
document.getElementById('out').innerHTML = results.map((r) => `<li class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'} ${A.esc(r.name)}${r.err ? `<pre>${A.esc(r.err)}</pre>` : ''}</li>`).join('');
document.title = (bad.length ? 'PICAT ' : 'OK ') + (results.length - bad.length) + '/' + results.length;
window.TEST_RESULTS = { total: results.length, failed: bad };
})();
