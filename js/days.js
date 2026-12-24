/* Ascend — modificarea zilelor trecute: starea și bifele din ultimele 7 zile */
(() => {
'use strict';
const A = window.A, D = window.D, Store = A.Store;
const { today, addDays, wkStart, CRY } = A;
const S = () => A.S();
const BACK = 7, SLOTS = ['m', 'p', 's'];

// ultimele 7 zile, fără azi, fără viitor și fără zilele de dinainte de start
A.canEditDay = (k) => { const t = today(), st = S().start || t; return k < t && k >= addDays(t, -BACK) && k >= st; };

// zilele săptămânii lui k care au trecut deja (până azi inclusiv)
const weekOf = (k) => { const out = [], t = today(); for (let d = wkStart(k), i = 0; i < 7 && d <= t; i++, d = addDays(d, 1)) out.push(d); return out; };
const doneOn = (id, k) => !!(S().days[k] && S().days[k].done && S().days[k].done[id]);
// ziua care ține bifa: k pentru zilnice, oricare zi din săptămână pentru săptămânale
const holder = (tk, k) => (tk.freq === 'sapt' ? weekOf(k).find((d) => doneOn(tk.id, d)) : (doneOn(tk.id, k) ? k : null)) || null;

A.pastTasks = (k) => {
  const L = S().tasks.filter((x) => A.alive(x, k));
  const daily = L.filter((x) => x.freq === 'zi' && A.onDay(x, k)), weekly = L.filter((x) => x.freq === 'sapt');
  return daily.concat(weekly).map((tk) => ({ tk, done: !!holder(tk, k) }));
};

const touch = (k) => { Store.save(k); Store.save(); A.invalidate(); };

A.setPastDone = (id, k, on) => {
  if (!A.canEditDay(k)) return false;
  const s = S(), tk = s.tasks.find((x) => x.id === id); if (!tk || !A.alive(tk, k)) return false;
  const h = holder(tk, k);
  if (on) {
    if (h) return false;
    const d = s.days[k] = s.days[k] || {}; d.done = d.done || {};
    d.done[id] = { t: Date.now(), ph: null, late: true };
    if (d.undone) delete d.undone[id];
    s.cry += CRY[tk.freq][tk.diff];
    if (d.freeze) { delete d.freeze; const m = k.slice(0, 7); s.frz[m] = Math.max(0, (s.frz[m] || 0) - 1); }
    touch(k); return true;
  }
  if (!h) return false;
  const d = s.days[h];
  delete d.done[id]; d.undone = d.undone || {}; d.undone[id] = Date.now();
  s.cry = Math.max(0, s.cry - CRY[tk.freq][tk.diff]);
  if (h < today() && !Object.keys(d.done).length) A.freezeIfMissed(h);
  touch(h); return true;
};

A.setDayMood = (k, sl, e) => {
  if (!A.canEditDay(k) || !SLOTS.includes(sl)) return false;
  if (e != null && !D.EMO.some((x) => x.name === e)) return false;
  const s = S(), d = s.days[k] = s.days[k] || {};
  if (e == null) { if (!d.mood || !d.mood[sl]) return false; delete d.mood[sl]; if (!Object.keys(d.mood).length) delete d.mood; }
  else { d.mood = d.mood || {}; d.mood[sl] = { e, mix: null, txt: '' }; }
  touch(k); return true;
};
})();
