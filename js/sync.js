/* Ascend — sincronizare între aplicația de pe telefon și varianta din Claude */
(() => {
'use strict';
const A = window.A, ACT = A.ACT, Store = A.Store, V = A.V;
const { esc, today, addDays } = A, icon = A.icon;
const S = () => A.S();
const START = 120;
const HERE = window.ASCEND_STANDALONE ? 'tel' : 'claude';
const devId = () => { if (!window.ASCEND_STANDALONE) return 'claude'; try { let d = localStorage.getItem('ascend-dev'); if (!d) { d = 'tel-' + A.uid(); localStorage.setItem('ascend-dev', d); } return d; } catch (e) { return 'tel'; } };

/* ---------- poze în IndexedDB pe telefon (localStorage se umple repede) ---------- */
if (window.ASCEND_STANDALONE && window.indexedDB) {
  let dbp = null;
  const idb = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('ascend', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('photos', mode); const st = t.objectStore('photos'); const q = fn(st); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  const oldSave = Store.savePhoto.bind(Store), oldGet = Store.getPhoto.bind(Store);
  Store.savePhoto = async (pid, data) => { if (Store.mode !== 'local') return oldSave(pid, data); try { await tx('readwrite', (st) => st.put(data, pid)); return true; } catch (e) { return oldSave(pid, data); } };
  Store.getPhoto = async (pid) => { if (Store.mode !== 'local') return oldGet(pid); if (Store.photoCache[pid]) return Store.photoCache[pid]; try { const d = await tx('readonly', (st) => st.get(pid)); if (d) { Store.photoCache[pid] = d; return d; } } catch (e) { /* fall back */ } return oldGet(pid); };
}

/* ---------- cristale: contor pe fiecare aparat, ca să nu se dubleze sau să se piardă ---------- */
function settle() {
  const s = S(); const me = devId();
  if (!s.ledger || typeof s.ledger !== 'object') { s.ledger = {}; s.ledger[me] = { e: Math.max(0, s.cry - START), s: Math.max(0, START - s.cry) }; s.cryMark = s.cry; }
  if (!s.ledger[me]) s.ledger[me] = { e: 0, s: 0 };
  const d = s.cry - (typeof s.cryMark === 'number' ? s.cryMark : s.cry);
  if (d > 0) s.ledger[me].e += d; else if (d < 0) s.ledger[me].s += -d;
  s.cryMark = s.cry;
}
const total = (L) => START + Object.values(L).reduce((a, x) => a + (+x.e || 0) - (+x.s || 0), 0);

/* ---------- export ---------- */
async function buildFile() {
  settle(); const s = S();
  const since = addDays(today(), -45);
  const photos = {};
  for (const k in s.days) { if (k < since) continue; const dn = (s.days[k] || {}).done || {}; for (const id in dn) { const pid = dn[id] && dn[id].ph; if (pid && !photos[pid]) { const p = await Store.getPhoto(pid); if (p) photos[pid] = p; } } }
  return { app: 'ascend', v: 1, from: HERE, dev: devId(), t: Date.now(), state: JSON.parse(JSON.stringify(s)), photos };
}
async function deliver(obj) {
  const name = `ascend-${HERE === 'tel' ? 'telefon' : 'claude'}-${today()}.json`;
  const blob = new Blob([JSON.stringify(obj)], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Ascend', text: 'Sincronizare Ascend' }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  }
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  return 'downloaded';
}
ACT.syncOut = async (el) => {
  el.disabled = true; const old = el.innerHTML; el.innerHTML = '<i class="spinner"></i> Pregătesc fișierul…';
  try {
    const f = await buildFile(); const r = await deliver(f);
    if (r !== 'cancel') { S().syncOut = Date.now(); Store.save(); }
    A.toast(r === 'cancel' ? 'Anulat' : r === 'shared' ? 'Fișier trimis' : 'Fișierul s-a descărcat');
    if (r !== 'cancel') A.refresh();
  } catch (e) { A.toast('Nu am putut face fișierul'); }
  el.disabled = false; el.innerHTML = old;
};

/* ---------- backup: pe telefon datele stau doar aici, așa că amintim de un fișier de siguranță ---------- */
A.backupDue = () => {
  const s = S(), t = today();
  if (!window.ASCEND_STANDALONE || !s.start || A.ddiff(s.start, t) < 3) return false;
  if (s.bkLater && s.bkLater > t) return false;
  return !s.syncOut || Date.now() - s.syncOut > 7 * 864e5;
};
A.backupCard = () => `<div class="card st" style="border:1px solid var(--accent)"><div class="row" style="gap:12px;align-items:flex-start"><span style="width:24px;color:var(--accent);flex:none">${icon('lock')}</span><div class="sp"><b>Fă un backup</b><p class="note" style="margin:4px 0 0">Tot progresul tău stă doar pe acest telefon. Salvează fișierul în Google Drive sau trimite-ți-l pe WhatsApp, ca să nu-l pierzi niciodată.</p><div class="note" style="margin-top:6px">Ultimul backup: ${ago(S().syncOut)}</div></div></div><div class="grid2" style="margin-top:12px"><button class="btn" data-a="syncOut">Fă backup acum</button><button class="btn ghost" data-a="bkLater">Mai târziu</button></div></div>`;
ACT.bkLater = () => { S().bkLater = addDays(today(), 2); Store.save(); A.refresh(); };

/* ---------- import + unire ---------- */
const byId = (a, b, pick) => { const m = new Map(); (a || []).forEach((x) => x && x.id && m.set(x.id, x)); (b || []).forEach((x) => { if (!x || !x.id) return; const o = m.get(x.id); m.set(x.id, o ? pick(o, x) : x); }); return [...m.values()]; };
// unește o zi de aici (a) cu aceeași zi din import (b)
A.mergeDay = (a, b) => {
  // bifele anulate sunt ținute minte cu ora lor: o bifă mai veche decât anularea nu mai revine
  const und = Object.assign({}, a.undone || {});
  for (const id in (b.undone || {})) und[id] = Math.max(+und[id] || 0, +b.undone[id] || 0);
  const done = Object.assign({}, a.done || {});
  for (const id in (b.done || {})) { const o = done[id], x = b.done[id]; if (!x) continue; if (!o) { if (!(und[id] >= (+x.t || 0))) done[id] = x; } else done[id] = Object.assign({}, o, x, { ph: o.ph || x.ph, ai: o.ai || x.ai, aiWhy: o.aiWhy || x.aiWhy }); }
  for (const id in done) if (und[id] && und[id] >= (+(done[id] || {}).t || 0)) delete done[id];
  // starea: o alegere făcută de mână câștigă după oră; altfel rămâne cea de aici, dacă nu cea din import are analiza AI
  const mood = Object.assign({}, b.mood || {}, a.mood || {});
  for (const sl in (b.mood || {})) {
    const o = a.mood && a.mood[sl], x = b.mood[sl];
    if (!o) mood[sl] = x;
    else if (o.manual || x.manual) { if ((+x.t || 0) > (+o.t || 0)) mood[sl] = x; }
    else if (!o.mix && x.mix) mood[sl] = x;
  }
  // stările șterse sunt ținute minte cu ora lor, ca bifele anulate
  const del = Object.assign({}, a.moodDel || {});
  for (const sl in (b.moodDel || {})) del[sl] = Math.max(+del[sl] || 0, +b.moodDel[sl] || 0);
  for (const sl in del) if (mood[sl] && (+mood[sl].t || 0) <= del[sl]) delete mood[sl];
  const nd = Object.assign({}, a, { done, mood }); if (b.freeze || a.freeze) nd.freeze = a.freeze || b.freeze;
  if (Object.keys(done).length) delete nd.freeze; // o zi bifată nu mai e înghețată
  if (Object.keys(und).length) nd.undone = und;
  if (Object.keys(del).length) nd.moodDel = del;
  return nd;
};
function mergeState(inc, fromName) {
  const s = S(); settle();
  const ch = { days: 0, tasks: 0, trades: 0 };
  // taskuri și obiective
  // câștigă varianta modificată mai recent; fără oră pe niciuna (taskuri vechi), ca înainte
  const nT = byId(s.tasks, inc.tasks, (o, x) => {
    const incNewer = (x.upd || 0) > (o.upd || 0) || (!x.upd && !o.upd);
    return Object.assign({}, incNewer ? o : x, incNewer ? x : o, { arch: o.arch || x.arch });
  });
  ch.tasks = nT.length - s.tasks.length; s.tasks = nT;
  s.goals = byId(s.goals, inc.goals, (o, x) => Object.assign({}, o, x, { done: Math.max(+o.done || 0, +x.done || 0) }));
  // zile
  const changed = [];
  for (const k in (inc.days || {})) {
    const a = s.days[k] || {}, before = JSON.stringify(a);
    const nd = A.mergeDay(a, inc.days[k] || {});
    if (JSON.stringify(nd) !== before) { s.days[k] = nd; changed.push(k); }
  }
  ch.days = changed.length;
  s.frz = A.countFreezes(s.days); // din zilele unite, nu din contoarele celor două dispozitive
  // cristale
  const L = Object.assign({}, s.ledger); for (const d in (inc.ledger || {})) { const x = inc.ledger[d] || {}, o = L[d] || { e: 0, s: 0 }; L[d] = { e: Math.max(+o.e || 0, +x.e || 0), s: Math.max(+o.s || 0, +x.s || 0) }; }
  s.ledger = L; s.cry = Math.max(0, total(L)); s.cryMark = s.cry;
  // magazin, aspect, companion
  s.owned = Object.assign({}, inc.owned || {}, s.owned || {});
  const newer = (inc.lookT || 0) > (s.lookT || 0);
  if (newer && inc.look) { s.look = A.cleanLook(inc.look, A.DEF().look); s.lookT = inc.lookT; }
  if ((inc.themeT || 0) > (s.themeT || 0) && inc.theme && s.owned[inc.theme]) { s.theme = inc.theme; s.themeT = inc.themeT; }
  if (inc.comp) { s.comp.owned = s.comp.owned || !!inc.comp.owned; s.comp.met = s.comp.met || !!inc.comp.met; if ((inc.compT || 0) > (s.compT || 0) && inc.comp.look) { s.comp.look = A.cleanLook(inc.comp.look, A.DEF().comp.look); s.compT = inc.compT; } }
  // restul
  if (inc.start && (!s.start || inc.start < s.start)) s.start = inc.start;
  if (!s.name && inc.name) s.name = inc.name;
  if (inc.pause && (!s.pause || inc.pause.to > s.pause.to)) s.pause = inc.pause;
  s.bonus = Object.assign({}, inc.bonus || {}, s.bonus || {});
  s.notif = Object.assign({}, inc.notif || {}, s.notif || {});
  s.resp = Object.assign({}, inc.resp || {}, s.resp || {});
  s.acts = byId(s.acts, inc.acts, (o) => o).sort((a, b) => (a.t || 0) - (b.t || 0)).slice(-30);
  s.ch = byId(s.ch, inc.ch, (o) => o);
  if (inc.quoteSeen && (!s.quoteSeen || inc.quoteSeen > s.quoteSeen)) s.quoteSeen = inc.quoteSeen;
  // trading
  if (inc.trade && typeof inc.trade === 'object') {
    const t = s.trade = s.trade || {}; const it = inc.trade;
    const before = (t.trades || []).length;
    // tradeurile șterse sunt ținute minte, ca importul să nu le readucă
    const del = Object.assign({}, t.del || {}); for (const id in (it.del || {})) del[id] = Math.max(+del[id] || 0, +it.del[id] || 0);
    const old = Date.now() - 180 * 864e5; for (const id in del) if (del[id] < old) delete del[id];
    t.del = del;
    t.trades = byId(t.trades, it.trades, (o, x) => (o.open && !x.open ? x : !o.open && x.open ? o : (x.tc || x.t || 0) > (o.tc || o.t || 0) ? x : o)).filter((x) => !del[x.id]).sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : a.t - b.t).slice(-300);
    ch.trades = t.trades.length - before;
    t.unlocked = t.unlocked || it.unlocked; t.on = t.on || it.on;
    if ((it.setT || 0) > (t.setT || 0)) Object.assign(t, { goal: it.goal, maxT: it.maxT, maxL: it.maxL, check: it.check, setT: it.setT });
  }
  s.syncIn = Date.now(); s.syncFrom = fromName;
  return { ch, changed };
}
ACT.syncIn = () => { const inp = document.getElementById('syncFile'); if (inp) { inp.value = ''; inp.click(); } };
ACT.syncFile = async (inp) => {
  const f = inp.files && inp.files[0]; if (!f) return;
  let obj; try { obj = JSON.parse(await f.text()); } catch (e) { A.toast('Fișierul nu e de la Ascend'); return; }
  if (!obj || obj.app !== 'ascend' || !obj.state) { A.toast('Fișierul nu e de la Ascend'); return; }
  // propriul backup se poate importa aici doar dacă aplicația e goală (de ex. după „Ia-o de la capăt”)
  if (obj.dev === devId() && S().start) { A.toast('E fișierul făcut chiar aici. Importă-l pe celălalt aparat.'); return; }
  const st = A.ui.syncSt = { busy: true, msg: 'Unesc datele…' }; A.refresh();
  let n = 0; for (const pid in (obj.photos || {})) { const p = obj.photos[pid]; if (p && typeof p.d === 'string' && /^data:image\//.test(p.d)) { if (!(await Store.getPhoto(pid))) { await Store.savePhoto(pid, p); n++; } } }
  if (!S().start) {
    // aplicația e goală: restaurăm backup-ul întreg (aspect, teme, cristale), nu doar unim
    A.STATE.set(A.normalize(Object.assign(A.DEF(), JSON.parse(JSON.stringify(obj.state)))));
    Object.keys(S().days).forEach((k) => Store.save(k)); Store.save(); A.invalidate(); A.process(); A.applyTheme();
    A.ui.syncSt = null; A.vib(20); A.go('home', {}, { reset: true });
    setTimeout(() => A.toast('Progresul tău a revenit'), 600);
    return;
  }
  const r = mergeState(obj.state, obj.from === 'tel' ? 'telefon' : 'Claude');
  r.changed.forEach((k) => Store.save(k)); Store.save(); A.invalidate(); A.process(); A.applyTheme();
  st.busy = false; st.res = { days: r.ch.days, trades: Math.max(0, r.ch.trades), tasks: Math.max(0, r.ch.tasks), photos: n, from: obj.from };
  A.vib(20); A.refresh();
  if (Store.sample) setTimeout(() => A.aiCatchUp(), 400);
};

/* ---------- AI după sincronizare: pozele și emoțiile rămase neverificate ---------- */
async function blobFromData(d) { const r = await fetch(d); return r.blob(); }
A.aiPending = () => {
  const s = S(), since = addDays(today(), -45); const ph = [], em = [];
  for (const k in s.days) { if (k < since) continue; const d = s.days[k]; for (const id in (d.done || {})) { const e = d.done[id]; const tk = s.tasks.find((x) => x.id === id); if (e && e.ph && !e.ai && tk && tk.ai) ph.push([k, id]); } for (const sl in (d.mood || {})) { const m = d.mood[sl]; if (m && m.txt && !m.mix && !m.manual) em.push([k, sl]); } }
  return { ph, em };
};
A.aiCatchUp = async () => {
  const smp = Store.sample; if (!smp) return; const st = A.ui.syncSt = A.ui.syncSt || {};
  const p = A.aiPending(); if (!p.ph.length && !p.em.length) return;
  st.ai = { busy: true, ok: 0, no: 0, em: 0, total: p.ph.length + p.em.length, done: 0 }; A.refresh();
  let imgs = false; try { const l = smp.limits ? await smp.limits() : null; imgs = !!(l && l.images); } catch (e) { /* none */ }
  const s = S();
  for (const [k, id] of p.ph) {
    const e = s.days[k].done[id], tk = s.tasks.find((x) => x.id === id);
    if (imgs) {
      try {
        const ph = await Store.getPhoto(e.ph);
        if (ph && ph.d) {
          const r = await smp.json(`Ești verificatorul de dovezi al unei aplicații de obiceiuri. Taskul: "${tk.name}". Decide dacă poza e o dovadă plauzibilă că a făcut taskul. Fii îngăduitor; respinge doar poze care clar nu au legătură. Răspunde doar JSON: {"ok": true sau false, "motiv": "o propoziție scurtă în română, la persoana a doua"}`, { images: [await blobFromData(ph.d)], modelTier: 'quick' });
          e.ai = r && r.ok === false ? 'no' : 'ok'; e.aiWhy = String((r && r.motiv) || '').slice(0, 160);
          if (e.ai === 'no') st.ai.no++; else st.ai.ok++;
          Store.save(k);
        }
      } catch (err) { if (err && err.code === 'rate_limited') break; }
    }
    st.ai.done++; A.refresh();
  }
  const names = window.D.EMO.map((x) => x.name);
  for (const [k, sl] of p.em) {
    const m = s.days[k].mood[sl];
    try {
      const r = await smp.json(`Analizează ce emoții exprimă textul (poate avea emoji). Alege 1-3 emoții DOAR din: ${names.join(', ')}. Procentele însumează 100. Răspunde doar JSON: {"mix":[{"e":"Nume","p":numar}]}.\n\nText: """${String(m.txt).slice(0, 400)}"""`, { modelTier: 'quick' });
      const mix = (r && Array.isArray(r.mix) ? r.mix : []).filter((x) => names.includes(x.e)).slice(0, 3).map((x) => ({ e: x.e, p: Math.max(1, Math.min(100, Math.round(+x.p || 0))) }));
      if (mix.length) { m.mix = mix; m.e = mix[0].e; st.ai.em++; Store.save(k); }
    } catch (err) { if (err && err.code === 'rate_limited') break; }
    st.ai.done++; A.refresh();
  }
  st.ai.busy = false; A.invalidate(); A.refresh();
};

/* ---------- ecranul ---------- */
const ago = (t) => { if (!t) return 'niciodată'; const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'acum' : m < 60 ? `acum ${m} min` : m < 1440 ? `acum ${Math.round(m / 60)} h` : `acum ${Math.round(m / 1440)} zile`; };
V.sync = {
  noTab: true,
  html() {
    const s = S(), st = A.ui.syncSt || {}, tel = HERE === 'tel';
    const other = tel ? 'Claude' : 'telefon';
    const p = Store.sample ? A.aiPending() : null;
    const res = st.res ? `<div class="card st" style="border:1px solid var(--accent)"><div class="cap acc">Sincronizat</div><div class="grid4" style="margin-top:10px">${[[st.res.days, 'zile'], [st.res.tasks, 'taskuri noi'], [st.res.trades, 'trades noi'], [st.res.photos, 'poze']].map(([v, l]) => `<div class="mini" style="text-align:center;padding:9px 4px"><b>${v}</b><span>${l}</span></div>`).join('')}</div></div>` : '';
    const ai = st.ai ? `<div class="card st"><div class="row"><b class="sp">${st.ai.busy ? 'AI-ul verifică…' : 'Verificarea AI e gata'}</b><span class="muted" style="font-size:12px">${st.ai.done}/${st.ai.total}</span></div><div class="bar" style="margin-top:8px"><i style="width:${100 * st.ai.done / Math.max(1, st.ai.total)}%"></i></div><div class="note" style="margin-top:8px">${st.ai.ok} poze acceptate · ${st.ai.no ? `<span style="color:#FF6B6B">${st.ai.no} respinse</span>` : '0 respinse'} · ${st.ai.em} emoții analizate</div>${!st.ai.busy ? '<button class="btn ghost" data-a="syncReview" style="margin-top:10px">Recenzia zilei cu coach-ul</button>' : ''}</div>` : (p && (p.ph.length || p.em.length) ? `<div class="card st"><b>De verificat cu AI</b><div class="note" style="margin:4px 0 10px">${p.ph.length} poze și ${p.em.length} emoții scrise liber de pe telefon.</div><button class="btn" data-a="syncAI">Verifică acum</button></div>` : '');
    return `<div class="back st"><button class="ib" data-a="back" aria-label="Înapoi">${icon('back')}</button><h1>Sincronizare</h1></div>
      <div class="card st"><div class="row" style="gap:12px"><div style="width:46px;height:46px;border-radius:14px;background:color-mix(in srgb,var(--accent) 16%,var(--card2));display:flex;align-items:center;justify-content:center;color:var(--accent);flex:none"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="animation:spin 6s linear infinite"><path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/></svg></div><div class="sp"><b>${tel ? 'Telefon ⇄ Claude' : 'Claude ⇄ telefon'}</b><div class="note">Trimis ultima dată: ${ago(s.syncOut)} · primit: ${ago(s.syncIn)}</div></div></div></div>
      ${res}${ai}
      <div class="card st"><b>1. Trimite spre ${other}</b><p class="note" style="margin:4px 0 10px">${tel ? 'Seara: face un fișier cu ziua ta (taskuri, poze, emoții, trades). Salvează-l sau trimite-l, apoi deschide Ascend în aplicația Claude și apasă Importă.' : 'Dimineața: face un fișier cu ce s-a schimbat aici (verificările AI, cumpărături), ca să-l imporți în aplicația de pe telefon.'}</p><button class="btn" data-a="syncOut">${icon('send')} Trimite spre ${other}</button></div>
      <div class="card st"><b>2. Importă de pe ${other}</b><p class="note" style="margin:4px 0 10px">Alegi fișierul primit. Datele se unesc: nu se pierde nimic, iar cristalele nu se dublează.</p><button class="btn ghost" data-a="syncIn" ${st.busy ? 'disabled' : ''}>${st.busy ? '<i class="spinner"></i> ' + esc(st.msg || '') : 'Alege fișierul'}</button><input id="syncFile" type="file" accept=".json,application/json" hidden data-ch="syncFile"></div>
      <p class="note st" style="text-align:center">${tel ? 'Verificarea pozelor cu AI și analiza emoțiilor se fac în varianta din Claude, după import.' : 'După import, AI-ul verifică singur pozele și emoțiile de pe telefon.'}</p>`;
  }
};
ACT.syncAI = () => A.aiCatchUp();
ACT.syncReview = () => { A.ui.ask = 'Fă-mi recenzia zilei de azi: ce a mers, ce nu, și un singur lucru concret pentru mâine.'; A.open('coach'); setTimeout(() => ACT.coachSend && ACT.coachSend(), 400); };
A.syncCard = () => `<div class="card st tap" data-a="open" data-v="sync" style="display:flex;gap:12px;align-items:center"><span style="width:24px;color:var(--accent)">${icon('send')}</span><div class="sp"><b>Sincronizare ${HERE === 'tel' ? 'cu Claude' : 'cu telefonul'}</b><div class="note">Ultima: ${ago(Math.max(S().syncOut || 0, S().syncIn || 0))}</div></div><span style="width:20px;transform:scaleX(-1)">${icon('back')}</span></div>`;
})();
