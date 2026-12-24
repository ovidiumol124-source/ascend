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

/* ---------- fereastra unei zile trecute (din Progres → Calendar) ---------- */
const ACT = A.ACT, esc = A.esc, ui = A.ui;
const SLOTN = { m: 'Dimineață', p: 'Prânz', s: 'Seară' };
const catOf = (k) => D.CATS.find((c) => c.k === k) || D.CATS[0];
const title = (k) => { const [y, m, d] = k.split('-').map(Number); const s = new Date(y, m - 1, d).toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' }); return s.charAt(0).toUpperCase() + s.slice(1); };
A.dayLabel = title;
const dayHtml = (k) => {
  const mood = (S().days[k] || {}).mood || {}, sl = ui.daySl || 'm', cur = mood[sl] && mood[sl].e;
  const slots = SLOTS.map((x) => { const e = mood[x] && D.EMO.find((y) => y.name === mood[x].e); return `<button class="mini" data-a="dayMoodSl" data-v="${x}" aria-pressed="${x === sl}" style="flex:1;text-align:left;${x === sl ? 'background:var(--text);color:var(--ink)' : ''}"><span style="${x === sl ? 'color:var(--ink);opacity:.7' : ''}">${SLOTN[x]}</span><b style="display:block;font-size:13px;font-family:Inter;${e && x !== sl ? 'color:' + e.color : ''}">${e ? esc(e.name) : '—'}</b></button>`; }).join('');
  const emos = D.EMO.map((e) => `<button class="item ${cur === e.name ? 'on' : ''}" data-a="dayMood" data-v="${e.name}" style="border-color:${cur === e.name ? e.color : 'transparent'}"><i style="width:11px;height:11px;border-radius:6px;background:${e.color}"></i><b>${e.name}</b></button>`).join('');
  const L = A.pastTasks(k);
  const rows = L.map(({ tk, done }) => { const c = catOf(tk.cat); return `<div class="task ${done ? 'done' : ''}" style="animation:none"><span class="dot" style="background:${c.c}"></span><div class="nm"><b>${esc(tk.name)}</b><small>${c.n} · +${A.PTS[tk.freq][tk.diff]} pct${tk.freq === 'sapt' ? ' · săptămânal' : ''}</small></div><button class="chk" data-a="dayChk" data-id="${tk.id}" aria-label="${done ? 'Anulează bifa' : 'Bifează'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="ck" d="M5 12l5 5 9-10"/></svg></button></div>`; }).join('');
  return `<h2>${title(k)}</h2><div class="muted" style="font-size:13px">Modificările schimbă seria și cristalele, ca o bifă normală.</div>
    <div class="cap" style="margin:16px 0 8px">Cum te-ai simțit</div>
    <div class="row" style="gap:8px;margin-bottom:10px">${slots}</div>
    <div class="grid4">${emos}</div>
    ${cur ? `<button class="chip" data-a="dayMood" data-v="" style="margin-top:10px">Șterge starea de ${SLOTN[sl].toLowerCase()}</button>` : ''}
    <div class="cap" style="margin:18px 0 8px">Task-uri</div>
    ${rows || '<div class="empty">Nu aveai task-uri programate în ziua asta.</div>'}`;
};
const redraw = () => { A.reSheet(dayHtml(ui.dayK)); A.refresh(); };
ACT.dayOpen = (el) => { const k = el.dataset.v; if (!A.canEditDay(k)) return; ui.dayK = k; ui.daySl = 'm'; A.openSheet(dayHtml(k)); };
ACT.dayMoodSl = (el) => { ui.daySl = el.dataset.v; A.reSheet(dayHtml(ui.dayK)); };
ACT.dayMood = (el) => { if (A.setDayMood(ui.dayK, ui.daySl || 'm', el.dataset.v || null)) redraw(); };
ACT.dayChk = (el) => {
  const k = ui.dayK, it = A.pastTasks(k).find((x) => x.tk.id === el.dataset.id); if (!it) return;
  if (!A.setPastDone(it.tk.id, k, !it.done)) { A.toast('Bifa e deja pusă în altă zi din săptămâna asta'); return; }
  A.vib && A.vib(it.done ? 10 : 18); redraw();
};
})();
