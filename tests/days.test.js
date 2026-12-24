/* Ascend — teste pentru modificarea zilelor trecute (stare și bife). Rulează în browser: tests/index.html */
(() => {
'use strict';
const { test, eq, ok } = window.T;
const { today, addDays, wkStart } = A;
const t = today();

// fiecare test lucrează pe o stare a lui și o repune la final;
// salvarea e oprită, ca testele să nu scrie peste datele aplicației de pe acest calculator
const withState = (fn) => {
  const S = A.S(), keep = {}, F = ['tasks', 'days', 'start', 'cry', 'frz', 'pause', 'lastProc'];
  for (const k of F) keep[k] = S[k];
  const save = A.Store.save; A.Store.save = () => {};
  Object.assign(S, { tasks: [], days: {}, start: addDays(t, -30), cry: 10, frz: {}, pause: null, lastProc: addDays(t, -1) });
  A.invalidate();
  try { fn(S); } finally { for (const k of F) S[k] = keep[k]; A.Store.save = save; A.invalidate(); }
};
const task = (o) => Object.assign({ id: 'tk' + Math.random().toString(36).slice(2, 8), name: 'Test', cat: 'fizic', freq: 'zi', diff: 2, created: addDays(t, -30) }, o);

test('se pot modifica doar ultimele 7 zile, fără azi și fără viitor', () => withState((S) => {
  eq([-8, -7, -1, 0, 1].map((n) => A.canEditDay(addDays(t, n))), [false, true, true, false, false]);
  S.start = addDays(t, -3);
  eq([A.canEditDay(addDays(t, -5)), A.canEditDay(addDays(t, -3))], [false, true], 'zilele de dinainte de start');
}));

test('o zi trecută arată doar task-urile care existau și erau programate atunci', () => withState((S) => {
  const k = addDays(t, -2), wd = (new Date(k + 'T12:00').getDay() + 6) % 7;
  const vechi = task({ name: 'vechi' }), nou = task({ name: 'nou', created: addDays(t, -1) });
  const arhivat = task({ name: 'arhivat', arch: k }), altaZi = task({ name: 'altă zi', days: [(wd + 1) % 7] });
  const sapt = task({ name: 'săptămânal', freq: 'sapt' });
  S.tasks.push(vechi, nou, arhivat, altaZi, sapt);
  eq(A.pastTasks(k).map((x) => x.tk.name), ['vechi', 'săptămânal']);
  eq(A.pastTasks(k).map((x) => x.done), [false, false]);
}));

test('bifa pe o zi trecută dă cristale, iar debifarea le ia înapoi', () => withState((S) => {
  const k = addDays(t, -1), tk = task(); S.tasks.push(tk);
  ok(A.setPastDone(tk.id, k, true), 'bifa nu s-a pus');
  eq(S.cry, 14); eq(S.days[k].done[tk.id].late, true); eq(S.days[k].done[tk.id].ph, null);
  eq(A.pastTasks(k)[0].done, true);
  eq(A.setPastDone(tk.id, k, true), false, 'a doua bifă');
  eq(S.cry, 14, 'a doua bifă a dat cristale');
  ok(A.setPastDone(tk.id, k, false), 'debifarea nu a mers');
  eq(S.cry, 10); ok(!S.days[k].done[tk.id], 'bifa a rămas');
  eq(typeof S.days[k].undone[tk.id], 'number', 'debifarea nu e ținută minte pentru sincronizare');
}));

test('bifa pe o zi trecută schimbă seria', () => withState((S) => {
  const tk = task(); S.tasks.push(tk);
  for (let i = 1; i <= 3; i++) A.setPastDone(tk.id, addDays(t, -i), true);
  eq(A.C().streak, 3);
  // ziua din mijloc golită se îngheață (luna mai are înghețări), deci seria nu se rupe, doar scade
  A.setPastDone(tk.id, addDays(t, -2), false);
  eq(A.C().streak, 2);
  S.frz = { [addDays(t, -2).slice(0, 7)]: 2 }; delete S.days[addDays(t, -2)].freeze; A.invalidate();
  eq(A.C().streak, 1, 'fără înghețări, seria se rupe');
}));

test('nu se poate modifica azi, o zi prea veche sau un task necunoscut', () => withState((S) => {
  const tk = task(); S.tasks.push(tk);
  eq([A.setPastDone(tk.id, t, true), A.setPastDone(tk.id, addDays(t, -8), true), A.setPastDone('nu-exista', addDays(t, -1), true)], [false, false, false]);
  eq(S.cry, 10);
}));

test('un task săptămânal deja bifat în săptămâna aceea nu mai dă cristale', () => withState((S) => {
  const tk = task({ freq: 'sapt', diff: 1 }); S.tasks.push(tk);
  // o zi trecută din aceeași săptămână cu o zi bifată după ea
  const ws = wkStart(addDays(t, -1)), k = ws < addDays(t, -1) ? ws : addDays(t, -1), later = addDays(k, 1) < t ? addDays(k, 1) : t;
  S.days[later] = { done: { [tk.id]: { t: 1, ph: null } } };
  if (later === k) return; // săptămâna are o singură zi trecută: cazul nu există azi
  eq(A.pastTasks(k).find((x) => x.tk.id === tk.id).done, true, 'nu arată bifa din săptămână');
  eq(A.setPastDone(tk.id, k, true), false);
  eq(S.cry, 10);
}));

test('debifarea nu duce cristalele sub zero', () => withState((S) => {
  const k = addDays(t, -1), tk = task(); S.tasks.push(tk);
  A.setPastDone(tk.id, k, true); S.cry = 1;
  A.setPastDone(tk.id, k, false);
  eq(S.cry, 0);
}));

test('o zi înghețată care primește o bifă își dă înghețarea înapoi lunii', () => withState((S) => {
  const k = addDays(t, -2), m = k.slice(0, 7), tk = task(); S.tasks.push(tk);
  S.days[k] = { freeze: true }; S.frz[m] = 1;
  A.setPastDone(tk.id, k, true);
  ok(!('freeze' in S.days[k]), 'ziua a rămas înghețată');
  eq(S.frz[m], 0);
  const k2 = addDays(t, -3), m2 = k2.slice(0, 7);
  S.days[k2] = { freeze: true }; S.frz[m2] = 0;
  A.setPastDone(tk.id, k2, true);
  eq(S.frz[m2], 0, 'contorul lunii a scăzut sub zero');
}));

test('o zi trecută golită se îngheață din nou dacă luna mai are înghețări', () => withState((S) => {
  const k = addDays(t, -2), m = k.slice(0, 7), tk = task(); S.tasks.push(tk);
  S.days[addDays(k, -1)] = { done: { [tk.id]: { t: 1, ph: null } } };
  A.setPastDone(tk.id, k, true); A.setPastDone(tk.id, k, false);
  eq(S.days[k].freeze, true); eq(S.frz[m], 1);
}));

test('starea unei zile trecute se poate alege, schimba și șterge', () => withState((S) => {
  const k = addDays(t, -1);
  ok(A.setDayMood(k, 'p', 'Calm'));
  { const m = S.days[k].mood.p; eq([m.e, m.mix, m.txt, m.manual, typeof m.t], ['Calm', null, '', true, 'number']); }
  eq(A.setDayMood(k, 'p', 'Inexistent'), false);
  eq(A.setDayMood(k, 'x', 'Calm'), false, 'slot greșit');
  eq(A.setDayMood(t, 'p', 'Calm'), false, 'azi');
  ok(A.setDayMood(k, 'p', null));
  ok(!('mood' in S.days[k]), 'starea goală a rămas');
}));

/* ---------- reparații după revizuire ---------- */
test('debifarea unui săptămânal nu atinge o bifă mai veche de 7 zile', () => withState((S) => {
  const k = addDays(t, -7), h = wkStart(k);
  if (h >= k) return; // ziua de acum 7 zile e luni: cazul nu există azi
  const tk = task({ freq: 'sapt' }); S.tasks.push(tk);
  S.days[h] = { done: { [tk.id]: { t: 1, ph: null } } };
  eq(A.setPastDone(tk.id, k, false), false);
  ok(S.days[h].done[tk.id], 'bifa veche a fost ștearsă'); eq(S.cry, 10);
}));

test('debifarea fără destule cristale nu lasă bifa din nou să dea cristale gratis', () => withState((S) => {
  const k = addDays(t, -1), tk = task(); S.tasks.push(tk);
  A.setPastDone(tk.id, k, true); S.cry = 1; // a cheltuit cristalele
  A.setPastDone(tk.id, k, false); eq(S.cry, 0);
  A.setPastDone(tk.id, k, true); eq(S.cry, 1, 'a doua bifă a plătit cristalele nedatorate');
  A.setPastDone(tk.id, k, false); A.setPastDone(tk.id, k, true);
  eq(S.cry, 1, 'bucla bifează/debifează tot dă cristale');
}));

test('bonusul de 7 zile se dă o singură dată pe săptămână', () => withState((S) => {
  const tk = task(); S.tasks.push(tk); S.bonus = {};
  for (let i = 0; i < 7; i++) S.days[addDays(t, -i)] = { done: { [tk.id]: { t: 1, ph: null } } };
  A.invalidate(); eq(A.C().streak, 7);
  eq(A.streakBonus(), 25); eq(S.cry, 35);
  eq(A.streakBonus(), 0, 'de două ori în aceeași zi');
  S.bonus = { ['w' + wkStart(t)]: 1 }; // primit deja în altă zi din săptămâna asta
  eq(A.streakBonus(), 0, 'de două ori în aceeași săptămână'); eq(S.cry, 35);
}));

test('sincronizarea nu readuce înghețarea unei zile bifate între timp', () => {
  const nd = A.mergeDay({ done: { x: { t: 5, ph: null, late: true } } }, { freeze: true });
  ok(!('freeze' in nd), 'ziua bifată a rămas înghețată'); eq(nd.done.x.late, true);
  eq(A.mergeDay({}, { freeze: true }).freeze, true, 'o zi goală înghețată pe celălalt dispozitiv');
  eq(A.countFreezes({ '2026-11-03': { freeze: true }, '2026-12-01': { freeze: true }, '2026-12-09': { freeze: true }, '2026-12-10': {} }), { '2026-11': 1, '2026-12': 2 });
});

test('starea schimbată păstrează textul scris și nu mai e suprascrisă de AI', () => withState((S) => {
  const k = addDays(t, -1);
  S.days[k] = { mood: { s: { e: 'Trist', mix: [{ e: 'Trist', p: 100 }], txt: 'zi grea la muncă' } } };
  A.setDayMood(k, 's', 'Calm');
  const m = S.days[k].mood.s;
  eq([m.e, m.txt, m.mix, m.manual], ['Calm', 'zi grea la muncă', null, true]);
  ok(!A.aiPending().em.some(([d, sl]) => d === k && sl === 's'), 'AI-ul ar reanaliza starea aleasă de mână');
}));

test('sincronizarea păstrează starea schimbată de mână și pe cea ștearsă', () => {
  const orig = { e: 'Trist', mix: [{ e: 'Trist', p: 100 }], txt: 'zi grea' };
  const edit = { e: 'Calm', mix: null, txt: 'zi grea', manual: true, t: 100 };
  eq(A.mergeDay({ mood: { s: edit } }, { mood: { s: orig } }).mood.s.e, 'Calm', 'importul a readus starea veche');
  eq(A.mergeDay({ mood: { s: orig } }, { mood: { s: edit } }).mood.s.e, 'Calm', 'schimbarea nu a ajuns pe celălalt dispozitiv');
  const del = A.mergeDay({ moodDel: { s: 200 } }, { mood: { s: orig } });
  ok(!del.mood || !del.mood.s, 'starea ștearsă a revenit');
  eq(A.mergeDay({ moodDel: { s: 50 } }, { mood: { s: edit } }).mood.s.e, 'Calm', 'o alegere nouă după ștergere');
});
})();
