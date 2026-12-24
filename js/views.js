/* Ascend — views and actions */
(() => {
'use strict';
const A = window.A, D = window.D, SCN = window.SCN;
const V = A.V, ACT = A.ACT, Store = A.Store;
const { esc, today, addDays, ddiff, wkStart, CAT, PTS, CRY, icon } = Object.assign({}, A, { icon: A.icon });
const S = () => A.S();
const ui = A.ui = { wk: false, statTab: 'prog', range: 30, calM: 0, meTab: 'corp', shopTab: 'teme', compTab: 'haine', emoTab: 'write', friendsTab: 'rank', taskTab: 'hist', tryLook: null, tryComp: null };
const seg = (id, items, cur, act) => `<div class="seg" data-seg="${id}">${items.map(([k, n]) => `<button class="${k === cur ? 'on' : ''}" data-a="${act}" data-v="${k}">${n}</button>`).join('')}</div>`;
A.segHtml = (...a) => seg(...a);
const backBar = (title, right = '') => `<div class="back st"><button class="ib" data-a="back" aria-label="Înapoi">${icon('back')}</button><h1>${title}</h1><span class="sp"></span>${right}</div>`;
const gemPill = (n) => `<span class="pill"><svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z" fill="#7DD3FC" stroke="#0E1016" stroke-width="1.5" stroke-linejoin="round"/></svg>${A.num('cry', n)}</span>`;
const catOf = (k) => CAT[k] || D.CATS[0];
const find = (id) => S().tasks.find((x) => x.id === id);
const slot = () => { const h = new Date().getHours(); return h < 12 ? 'm' : h < 18 ? 'p' : 's'; };
const SLOTN = { m: 'Dimineață', p: 'Prânz', s: 'Seară' };
const moodNow = () => { const m = (S().days[today()] || {}).mood || {}; return m.s || m.p || m.m || null; };
ACT.back = () => A.back();
ACT.tab = (el) => A.go(el.dataset.v, {}, { reset: true });
ACT.open = (el) => A.open(el.dataset.v, Object.assign({}, el.dataset));

/* ================= ONBOARDING ================= */
const ob = { name: '', pick: {} };
V.onboard = {
  noTab: true,
  html() {
    const sugg = D.CATS.map((c) => `<div class="st" style="margin-bottom:12px"><div class="lbl" style="color:${c.c};font-weight:700;margin-bottom:6px">${c.n.toUpperCase()}</div><div class="chips">${D.HABITS[c.k].map((h, i) => { const id = c.k + i; return `<button class="chip ${ob.pick[id] ? 'on' : ''}" data-a="obPick" data-id="${id}">${esc(h[0])}</button>`; }).join('')}</div></div>`).join('');
    const n = Object.keys(ob.pick).filter((k) => ob.pick[k]).length;
    return `<div class="st" style="padding:30px 0 10px;text-align:center"><div class="h" style="font-size:44px;font-weight:700;letter-spacing:.1em">ASCEND</div><p class="muted" style="margin:6px 0 0">Crești în fiecare zi. Și se vede.</p></div>
      <div class="scene st" style="margin:10px 0 18px">${A.scene({ lvl: 0, jdays: 0, stage: 0 })}<span class="badge">Ziua 1 · personajul tău încă doarme</span></div>
      <div class="field st"><span>Cum te cheamă?</span><input class="in" data-in="obName" value="${esc(ob.name)}" placeholder="Numele tău" maxlength="24" autocomplete="given-name"></div>
      <div class="st" style="margin:6px 0 10px"><b>Alege primele obiceiuri</b><div class="note">Poți adăuga, schimba sau șterge oricând cu butonul +.</div></div>
      ${sugg}
      <button class="btn st" data-a="obStart" ${n && ob.name.trim() ? '' : 'disabled'} style="margin-top:8px">Începe drumul · ${n} ${n === 1 ? 'obicei' : 'obiceiuri'}</button>
      <button class="btn ghost st" data-a="open" data-v="sync" style="margin-top:8px">Ai un backup? Importă-l</button>`;
  }
};
ACT.obName = (el) => { ob.name = el.value; const b = document.querySelector('[data-a=obStart]'); if (b) b.disabled = !(ob.name.trim() && Object.values(ob.pick).some(Boolean)); };
ACT.obPick = (el) => { ob.pick[el.dataset.id] = !ob.pick[el.dataset.id]; el.classList.toggle('on'); const n = Object.values(ob.pick).filter(Boolean).length; const b = document.querySelector('[data-a=obStart]'); if (b) { b.disabled = !(ob.name.trim() && n); b.textContent = `Începe drumul · ${n} ${n === 1 ? 'obicei' : 'obiceiuri'}`; } };
ACT.obStart = () => {
  const s = S(); const t = today();
  s.name = ob.name.trim().slice(0, 24); s.start = t;
  for (const id in ob.pick) if (ob.pick[id]) { const ck = id.replace(/\d+$/, ''), i = +id.match(/\d+$/)[0]; const h = D.HABITS[ck][i]; s.tasks.push({ id: A.uid(), name: h[0], cat: ck, diff: h[1], freq: h[2], photo: true, ai: true, rem: '', note: '', created: t, upd: Date.now() }); }
  Store.save(); A.invalidate(); A.go('home', {}, { reset: true });
  setTimeout(() => A.toast('Drumul a început. Bifează primul task!'), 600);
};

/* ================= HOME ================= */
V.home = {
  tab: 'home',
  html() {
    const s = S(), c = A.C(), t = c.t, h = new Date().getHours();
    const greet = h < 5 ? 'Noapte bună' : h < 12 ? 'Bună dimineața' : h < 18 ? 'Salut' : 'Bună seara';
    const q = D.QUOTES[(ddiff('2026-01-01', t) % D.QUOTES.length + D.QUOTES.length) % D.QUOTES.length];
    const showQ = s.quoteSeen !== t && h >= 5;
    const wk = ui.wk;
    const list = s.tasks.filter((x) => !x.arch && x.freq === (wk ? 'sapt' : 'zi') && (wk || A.onDay(x, t)));
    const isDone = (x) => wk ? !!A.weekDone(x.id, t) : A.taskDone(x.id, t);
    const daily = s.tasks.filter((x) => !x.arch && x.freq === 'zi' && A.onDay(x, t)), weekly = s.tasks.filter((x) => !x.arch && x.freq === 'sapt');
    const dDone = daily.filter((x) => A.taskDone(x.id, t)).length, wDone = weekly.filter((x) => A.weekDone(x.id, t)).length;
    const sorted = list.slice().sort((a, b) => isDone(a) - isDone(b));
    const mood = moodNow();
    const L = SCN.loc[c.loc];
    const rk = c.overall;
    return `<div class="top st"><div class="t"><small>${esc(A.niceDate(t))}</small><b>${greet}${s.name ? ', ' + esc(s.name) : ''}</b></div><div class="row" style="gap:8px">${gemPill(s.cry)}${A.tradeHeaderBtn ? A.tradeHeaderBtn() : ''}<button class="ib" data-a="open" data-v="friends" aria-label="Prieteni">${icon('friends')}</button><button class="ib" data-a="open" data-v="coach" aria-label="Coach AI">${icon('chat')}</button></div></div>
    ${showQ ? `<div class="st" style="position:relative;margin-bottom:14px">${A.quoteCard(q)}<button class="ib" data-a="quoteSeen" aria-label="Ascunde mesajul" style="position:absolute;right:8px;top:8px;width:36px;height:36px;background:rgba(0,0,0,.35);color:#fff">${icon('x')}</button></div>` : ''}
    ${c.lvl > 0 ? `<div class="card st tap" data-a="tab" data-v="road" style="background:#2A1416;border:1px solid #FF6B6B"><div class="cap" style="color:#FF6B6B">Ai ieșit de pe drum · nivelul ${c.lvl}</div><div style="margin-top:4px"><span>${esc(L[4] || 'Calea greșită')}</span>. <span>Încă ${3 - c.climb} ${3 - c.climb === 1 ? 'zi' : 'zile'} cu taskuri ca să urci un nivel.</span></div></div>` : ''}
    ${A.backupDue && A.backupDue() ? A.backupCard() : ''}
    <div class="card st tap" data-a="compare" role="button" aria-label="Comparații">
      <div class="row" style="align-items:flex-start"><div class="sp"><div class="cap">Față de ziua 1</div><div class="big acc" style="margin:6px 0 4px">${A.num('pct', c.pct, 'pct')}</div><div class="muted" style="font-size:13px">Apasă pentru comparații</div></div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:4px"><svg width="54" height="60" viewBox="0 0 54 60" aria-hidden="true"><path d="M27 2l23 13v30L27 58 4 45V15z" fill="${rk.c}" opacity=".18" stroke="${rk.c}" stroke-width="2"/><path d="M27 16l11 6.5v13L27 42l-11-6.5v-13z" fill="${rk.c}"/></svg><span style="font-size:12px;font-weight:700;color:${rk.c}">${rk.name}</span></div></div>
      <div class="grid2" style="margin-top:14px"><div class="mini row" style="gap:8px"><span style="color:#FF8A3D;width:20px">${icon('fire')}</span><div><b>${A.num('streak', c.streak)} ${c.streak === 1 ? 'zi' : 'zile'}</b><span>streak</span></div></div>
      <div class="mini row" style="gap:8px" ${A.inPause(t) ? '' : ''}><span style="color:#7DD3FC;width:20px">${icon('snow')}</span><div><b>${A.inPause(t) ? 'Pauză' : A.freezesLeft() + ' freeze'}</b><span>${A.inPause(t) ? 'medicală activă' : 'rămase luna asta'}</span></div></div></div>
    </div>
    ${seg('wk', [['zi', `Azi · ${dDone}/${daily.length}`], ['sapt', `Săptămâna · ${wDone}/${weekly.length}`]], wk ? 'sapt' : 'zi', 'wk')}
    <div id="tlist">${sorted.length ? sorted.map((x, i) => taskRow(x, isDone(x), i)).join('') : `<div class="empty st">${wk ? 'Niciun task săptămânal încă.' : 'Niciun task pentru azi.'}<br>Apasă <b class="acc">+</b> ca să adaugi unul.</div>`}</div>
    <div class="grid2" style="margin-top:14px">
      <div class="card tap st" data-a="open" data-v="emo" style="margin:0;display:flex;gap:10px;align-items:center"><div class="avatar" style="width:52px;height:52px">${A.face(mood ? mood.e : 'Neutru')}</div><div><div class="cap">Cum te simți?</div><b style="font-size:14px">${mood ? esc(mood.e) : SLOTN[slot()]}</b></div></div>
      <div class="card tap st" data-a="tab" data-v="road" style="margin:0"><div class="cap">Drumul tău</div><b style="font-size:14px;display:block;margin-top:4px">${esc(c.jdays < 16 ? SCN.stages[c.stage][2] : L[2])}</b><div class="muted" style="font-size:12px">${c.loc >= 26 ? 'Ai ajuns!' : `încă ${c.toNext} ${c.toNext === 1 ? 'zi' : 'zile'}`}</div></div>
    </div>
    <div class="card tap st" data-a="stats" data-v="anul" style="margin-top:12px"><div class="row"><div class="sp"><div class="cap">Anul ${new Date().getFullYear()}</div><div style="margin-top:4px"><b>${c.yearPct}% gata</b> <span class="muted">· ai lucrat ${c.workPct}% din an</span></div></div><div style="width:120px;display:grid;grid-template-columns:repeat(20,1fr);gap:2px">${Array.from({ length: 40 }, (_, i) => `<i style="aspect-ratio:1;border-radius:50%;background:${i < Math.round(c.workPct * 0.4) ? 'var(--accent)' : i < Math.round(c.yearPct * 0.4) ? 'var(--text)' : 'var(--line)'}"></i>`).join('')}</div></div></div>`;
  }
};

/* ---------- cardul cu citatul zilei: alb-negru, litere mari, ca un afiș ---------- */
A.quoteCard = (q) => {
  const art = ['laur', 'munte', 'diamant', 'sabie', 'stea'][(q[0].length + q[1].length) % 5];
  const svg = {
    laur: '<path d="M60 150 C20 120 18 60 52 26" fill="none" stroke="#E9E9E9" stroke-width="3"/><path d="M60 150 C100 120 102 60 68 26" fill="none" stroke="#E9E9E9" stroke-width="3"/>' + [0, 1, 2, 3, 4, 5].map((i) => { const y = 135 - i * 20, x = 30 + Math.abs(2.5 - i) * 4; return `<ellipse cx="${x}" cy="${y}" rx="11" ry="5" transform="rotate(-40 ${x} ${y})" fill="#D8D8D8"/><ellipse cx="${120 - x}" cy="${y}" rx="11" ry="5" transform="rotate(40 ${120 - x} ${y})" fill="#D8D8D8"/>`; }).join(''),
    munte: '<path d="M0 160 L48 60 L70 95 L88 70 L120 160Z" fill="#CFCFCF"/><path d="M48 60 L58 80 L50 78 L42 86 Z M88 70 L96 84 L86 82Z" fill="#fff"/><path d="M40 130 l6 -10 l6 10" fill="none" stroke="#111" stroke-width="2"/><circle cx="47" cy="117" r="2.5" fill="#111"/>',
    diamant: '<path d="M30 70 L45 50 L75 50 L90 70 L60 120Z" fill="#F2F2F2" stroke="#9A9A9A" stroke-width="1.5"/><path d="M30 70 H90 M45 50 L52 70 L60 50 L68 70 L75 50 M52 70 L60 120 L68 70" fill="none" stroke="#9A9A9A" stroke-width="1.2"/><path d="M95 40 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3z" fill="#fff"/>',
    sabie: '<path d="M60 18 L66 30 L66 112 L54 112 L54 30Z" fill="#E6E6E6" stroke="#8C8C8C" stroke-width="1.2"/><path d="M60 22 V110" stroke="#9E9E9E" stroke-width="1.2"/><rect x="38" y="112" width="44" height="7" rx="3" fill="#BDBDBD"/><rect x="56" y="119" width="8" height="24" rx="3" fill="#9C9C9C"/><circle cx="60" cy="147" r="6" fill="#BDBDBD"/>',
    stea: '<circle cx="60" cy="80" r="42" fill="none" stroke="#3A3A3A" stroke-width="1"/><path d="M60 30 L67 72 L108 80 L67 88 L60 130 L53 88 L12 80 L53 72Z" fill="#F4F4F4"/><circle cx="60" cy="80" r="5" fill="#111"/>'
  }[art];
  return `<div class="qcard"><div class="qtxt"><div class="qbig">${esc(q[0])}</div><div class="qwho">${esc(q[1])}</div></div><div class="qart" aria-hidden="true"><svg viewBox="0 0 120 160" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">${svg}</svg></div></div>`;
};
const DAYN = ['L', 'Ma', 'Mi', 'J', 'V', 'S', 'D'];
const daysTxt = (x) => x.freq === 'zi' && Array.isArray(x.days) && x.days.length && x.days.length < 7 ? x.days.slice().sort().map((i) => DAYN[i]).join(', ') : '';
A.daysTxt = daysTxt;
const taskRow = (x, done, i) => {
  const c = catOf(x.cat);
  return `<div class="task st ${done ? 'done' : ''}" data-id="${x.id}" style="animation-delay:${0.03 * i}s"><span class="dot" style="background:${c.c}"></span>
    <button class="nm" data-a="taskOpen" data-id="${x.id}"><b>${esc(x.name)}</b><small>${c.n} · +${PTS[x.freq][x.diff]} pct${daysTxt(x) ? ' · ' + daysTxt(x) : ''}${x.rem ? ' · ' + esc(x.rem) : ''}</small></button>
    <button class="chk" data-a="check" data-id="${x.id}" aria-label="${done ? 'Anulează bifa' : x.photo ? 'Fă poza de dovadă' : 'Bifează'}">${x.photo ? `<span class="cam" style="width:20px;height:20px;color:var(--muted)">${icon('cam')}</span>` : ''}<svg viewBox="0 0 24 24" aria-hidden="true"><path class="ck" d="M5 12l5 5 9-10"/></svg></button></div>`;
};
ACT.wk = (el) => { ui.wk = el.dataset.v === 'sapt'; A.refresh(); };
ACT.quoteSeen = () => { S().quoteSeen = today(); Store.save(); A.refresh(); };
ACT.stats = (el) => { ui.statTab = el.dataset.v; A.go('stats', {}, { reset: true }); };
ACT.taskOpen = (el) => { ui.taskTab = 'hist'; A.open('task', { id: el.dataset.id }); };
ACT.check = (el) => {
  const tk = find(el.dataset.id); if (!tk) return; const t = today();
  const wd = tk.freq === 'sapt' ? A.weekDone(tk.id, t) : (A.taskDone(tk.id, t) ? t : null);
  if (wd) { undo(tk, wd); return; }
  if (tk.photo) A.proof(tk, el); else complete(tk, null, el);
};
function complete(tk, pid, el, ai) {
  const s = S(), t = today();
  s.days[t] = s.days[t] || {}; s.days[t].done = s.days[t].done || {};
  s.days[t].done[tk.id] = { t: Date.now(), ph: pid || null }; if (ai) s.days[t].done[tk.id].ai = ai;
  if (s.days[t].undone) delete s.days[t].undone[tk.id];
  const cr = CRY[tk.freq][tk.diff]; s.cry += cr;
  s.acts.push({ id: A.uid(), t: Date.now(), txt: `a bifat „${tk.name}”${pid ? ' cu poză' : ''}`, cat: tk.cat });
  if (s.acts.length > 30) s.acts = s.acts.slice(-30);
  Store.save(t); Store.save(); A.invalidate();
  const c = A.C();
  if (c.streak > 0 && c.streak % 7 === 0 && !s.bonus[t]) { s.bonus[t] = 1; s.cry += 25; setTimeout(() => A.toast(`${c.streak} zile la rând! +25 cristale`), 900); }
  const row = el && el.isConnected ? el.closest('.task') : document.querySelector(`.task[data-id="${tk.id}"]`);
  if (row) {
    row.classList.add('done');
    const r = row.querySelector('.chk').getBoundingClientRect();
    A.burst(r.left + r.width / 2, r.top + r.height / 2, [catOf(tk.cat).c, getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#C6F432', '#ffffff']);
    A.floatText(r.left + r.width / 2, r.top - 4, `+${PTS[tk.freq][tk.diff]}`);
  }
  A.vib(18);
  checkMeet();
  setTimeout(() => A.refresh(), 700);
}
A.complete = complete;
function undo(tk, k) {
  const s = S(); const d = s.days[k]; if (!d || !d.done) return;
  const prev = d.done[tk.id], cry0 = s.cry;
  delete d.done[tk.id]; s.cry = Math.max(0, s.cry - CRY[tk.freq][tk.diff]); const lost = cry0 - s.cry;
  d.undone = d.undone || {}; d.undone[tk.id] = Date.now(); // ținut minte, ca sincronizarea să nu readucă bifa
  Store.save(k); Store.save(); A.invalidate(); A.refresh(); A.vib(10);
  A.toast('Bifa a fost anulată', { action: 'Anulează', fn: () => redo(tk, k, prev, lost) });
}
// o atingere greșită: bifa revine exact cum era (cu poza și verificarea AI)
function redo(tk, k, prev, lost) {
  const s = S(); const d = s.days[k] = s.days[k] || {}; d.done = d.done || {};
  if (d.done[tk.id]) return;
  d.done[tk.id] = Object.assign({}, prev, { t: Date.now() }); if (d.undone) delete d.undone[tk.id];
  s.cry += lost;
  Store.save(k); Store.save(); A.invalidate(); A.refresh(); A.vib(18); A.toast('Bifa a revenit');
}

/* ---------- proof ---------- */
A.proof = (tk, el, again) => {
  ui.proofEl = el; ui.proofTask = tk.id;
  A.openSheet(`<h2>Dovada de azi</h2><div class="muted">${esc(tk.name)}</div>
    <div id="pv" class="scene" style="aspect-ratio:4/3;margin:14px 0;background:var(--card2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:var(--muted)"><span style="width:44px;height:44px">${icon('cam')}</span><span style="font-size:13px">Fă o poză sau alege una din galerie</span></div>
    <div id="pst" class="note" style="min-height:20px;margin-bottom:10px">${again ? '<span style="color:#FF8A3D;font-weight:600">Telefonul a închis aplicația cât era deschisă camera.</span> Dacă ai făcut deja poza, alege-o din galerie.' : tk.ai ? 'AI-ul verifică poza înainte să primești punctele.' : 'Poza se salvează în istoricul taskului.'}</div>
    <div class="row" style="gap:8px"><label class="btn sp" for="pf" data-a="proofArm">${icon('cam')} Fă poza</label><label class="btn ghost sp" for="pg" data-a="proofArm">Din galerie</label></div>
    <input id="pf" type="file" accept="image/*" capture="environment" hidden data-ch="photo"><input id="pg" type="file" accept="image/*" hidden data-ch="photo">
    <button class="btn ghost" data-a="noPhoto" style="margin-top:8px">Bifează fără poză (fără verificare)</button>`);
};
// dacă Android închide aplicația cât e deschisă camera, la redeschidere revenim direct la poza taskului
const PEND = 'ascend-proof';
ACT.proofArm = () => { try { localStorage.setItem(PEND, JSON.stringify({ id: ui.proofTask, t: Date.now() })); } catch (e) { /* none */ } };
A.proofDone = () => { try { localStorage.removeItem(PEND); } catch (e) { /* none */ } };
A.proofResume = () => {
  let p = null; try { p = JSON.parse(localStorage.getItem(PEND) || 'null'); } catch (e) { /* none */ }
  A.proofDone(); if (!p || Date.now() - p.t > 15 * 60 * 1000) return;
  const tk = find(p.id); if (!tk || tk.arch) return;
  const t = today(); if (tk.freq === 'sapt' ? A.weekDone(tk.id, t) : A.taskDone(tk.id, t)) return;
  setTimeout(() => A.proof(tk, null, true), 500);
};
ACT.noPhoto = () => { A.proofDone(); const tk = find(ui.proofTask); A.closeSheet(); if (tk) setTimeout(() => complete(tk, null, ui.proofEl), 250); };
async function loadImg(file) { const url = URL.createObjectURL(file); const img = new Image(); img.src = url; await img.decode(); return img; }
function fit(img, max) { const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)); const cv = document.createElement('canvas'); cv.width = Math.round(img.naturalWidth * sc); cv.height = Math.round(img.naturalHeight * sc); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); return cv; }
ACT.photo = async (inp) => {
  A.proofDone();
  const f = inp.files && inp.files[0]; if (!f) return;
  const tk = find(ui.proofTask); if (!tk) return;
  const pv = document.getElementById('pv'), st = document.getElementById('pst');
  let img; try { img = await loadImg(f); } catch (e) { st.textContent = 'Nu am putut deschide poza. Încearcă alta.'; return; }
  const thumb = fit(img, 420).toDataURL('image/jpeg', 0.74);
  pv.innerHTML = `<img src="${thumb}" alt="Poza ta" style="width:100%;height:100%;object-fit:cover;animation:fadein .4s"><i class="scan"></i>`;
  let ok = true, motiv = '', aiDone = false;
  const smp = Store.sample;
  if (tk.ai && smp) {
    st.innerHTML = '<span class="row" style="gap:8px"><i class="spinner"></i> AI-ul verifică poza…</span>';
    try {
      const lim = smp.limits ? await smp.limits() : null;
      if (lim && lim.images) {
        const blob = await new Promise((r) => fit(img, 768).toBlob(r, 'image/jpeg', 0.8));
        const r = await smp.json(`Ești verificatorul de dovezi al unei aplicații de obiceiuri. Taskul utilizatorului: "${tk.name}" (categoria ${catOf(tk.cat).n}). Uită-te la poză și decide dacă e o dovadă plauzibilă că a făcut taskul. Fii îngăduitor: o poză cu sala, cu o carte deschisă, cu o sticlă de apă sau cu locul activității e suficientă. Respinge doar poze care clar nu au legătură (ex: tavan gol, ecran negru). Răspunde doar cu JSON: {"ok": true sau false, "motiv": "o propoziție scurtă în română, la persoana a doua"}`, { images: [blob], modelTier: 'quick' });
        ok = !!(r && r.ok); motiv = (r && r.motiv) || ''; aiDone = true;
      } else motiv = 'Verificarea pozelor nu e disponibilă aici. Am acceptat-o.';
    } catch (e) { ok = true; motiv = e && e.code === 'not_granted' ? 'Verificarea AI e oprită. Am acceptat poza.' : 'Verificarea AI nu a mers acum. Am acceptat poza.'; }
  }
  pv.querySelector('.scan')?.remove();
  if (!ok) {
    st.innerHTML = `<span style="color:#FF6B6B;font-weight:600">Poza nu pare o dovadă.</span> ${esc(motiv)}`;
    pv.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 320 });
    return;
  }
  st.innerHTML = `<span class="acc" style="font-weight:700">✓ Dovadă acceptată.</span> ${esc(motiv)}`;
  let pid = A.uid();
  const saved = await Store.savePhoto(pid, { d: thumb, task: tk.id, day: today(), t: Date.now() });
  if (!saved) { pid = null; st.innerHTML = '<span style="color:#FF8A3D;font-weight:600">Poza nu s-a putut salva (memoria e plină).</span> Taskul se bifează fără poză.'; }
  setTimeout(() => { A.closeSheet(); setTimeout(() => complete(tk, pid, ui.proofEl, aiDone ? 'ok' : null), 260); }, saved ? 900 : 2200);
};

/* ---------- compare ---------- */
ACT.compare = () => {
  const c = A.C();
  const rows = [['Față de ieri', 1], ['Față de acum o săptămână', 7], ['Față de acum o lună', 30], ['Față de acum un an', 365]].map(([n, d]) => {
    const v = c.cmp(d); const col = v == null ? 'var(--muted)' : v >= 0 ? 'var(--accent)' : '#FF6B6B';
    return `<div class="mini" style="margin-bottom:8px"><div class="row"><span class="sp" style="font-weight:600">${n}</span><b class="num" style="font-size:20px;color:${col}">${v == null ? '—' : A.fmtPct(v)}</b></div>${v == null ? `<span>Disponibil din ${esc(A.niceDate(addDays(c.start, d)))}</span>` : `<div class="bar" style="margin-top:8px"><i style="width:${Math.min(100, Math.abs(v) * 8 + 4)}%;background:${col}"></i></div>`}</div>`;
  }).join('');
  const rk = c.overall;
  A.openSheet(`<h2>Cât ai crescut</h2><div class="muted" style="margin-bottom:14px">Față de ziua 1 (${esc(A.niceDate(c.start))}): <b class="acc">${A.fmtPct(c.pct)}</b></div>${rows}
    <div class="mini" style="margin-top:6px"><div class="row"><span class="sp" style="font-weight:600">Rank general: <span style="color:${rk.c}">${rk.name}</span></span><span class="muted" style="font-size:12px">${rk.r} / 1000</span></div><div class="bar" style="margin-top:8px"><i style="width:${Math.round(rk.f * 100)}%;background:${rk.c}"></i></div>${rk.next ? `<span>Încă ${rk.next - rk.r} puncte până la ${D.RANKS[rk.i + 1]}</span>` : '<span>Rangul maxim</span>'}</div>
    <p class="note" style="margin-top:12px">Procentul crește puțin în fiecare zi în care îți faci taskurile și scade puțin când nu le faci. Zilele mici contează puțin; consecvența pe termen lung contează mult.</p>`);
};

/* ---------- add / edit task ---------- */
ACT.addTask = () => { ui.draft = { name: '', cat: 'fizic', freq: 'zi', diff: 2, photo: true, ai: true, rem: '', note: '', days: [0, 1, 2, 3, 4, 5, 6] }; openDraft(); };
ACT.dDay = (el) => { const d = ui.draft, i = +el.dataset.i; d.days = Array.isArray(d.days) && d.days.length ? d.days.slice() : [0, 1, 2, 3, 4, 5, 6]; d.days = d.days.includes(i) ? d.days.filter((x) => x !== i) : d.days.concat(i); if (!d.days.length) { d.days = [i]; A.toast('Alege cel puțin o zi'); } reDraft(); };
ACT.dDays = (el) => { ui.draft.days = { all: [0, 1, 2, 3, 4, 5, 6], work: [0, 1, 2, 3, 4], six: [0, 1, 2, 3, 4, 5] }[el.dataset.v]; reDraft(); };
function draftHtml() {
  const d = ui.draft;
  const edit = !!d.id;
  return `<h2>${edit ? 'Editează taskul' : 'Task nou'}</h2><div class="muted" style="margin-bottom:14px">${edit ? 'Schimbările se aplică de azi.' : 'Alege categoria, cât de des și cât de greu.'}</div>
    <div class="field"><span>Nume</span><input class="in" data-in="dName" value="${esc(d.name)}" placeholder="ex: Citit 20 de pagini" maxlength="60" ${edit ? '' : 'autofocus'}></div>
    <div class="field"><span>Categorie</span><div class="chips">${D.CATS.map((c) => `<button class="chip ${d.cat === c.k ? 'on' : ''}" data-a="dSet" data-k="cat" data-v="${c.k}"><i style="width:9px;height:9px;border-radius:5px;background:${c.c}"></i>${c.n}</button>`).join('')}</div></div>
    ${edit ? '' : `<div class="field"><span>Idei pentru ${catOf(d.cat).n}</span><div class="chips">${D.HABITS[d.cat].map((h, i) => `<button class="chip" data-a="dSug" data-i="${i}">${esc(h[0])}</button>`).join('')}</div></div>`}
    <div class="field"><span>Cât de des</span>${seg('freq', [['zi', 'Zilnic'], ['sapt', 'Săptămânal']], d.freq, 'dFreq')}</div>
    ${d.freq === 'zi' ? `<div class="field"><span>În ce zile</span><div class="days7">${DAYN.map((n, i) => `<button class="chip ${(d.days || []).includes(i) ? 'on' : ''}" data-a="dDay" data-i="${i}" aria-pressed="${(d.days || []).includes(i)}">${n}</button>`).join('')}</div><div class="row" style="gap:6px;margin-top:8px"><button class="chip" data-a="dDays" data-v="all" style="height:32px">Toate</button><button class="chip" data-a="dDays" data-v="work" style="height:32px">L–V</button><button class="chip" data-a="dDays" data-v="six" style="height:32px">L–S</button></div></div>` : ''}
    <div class="field"><span>Dificultate</span>${seg('diff', [['1', `Ușor · +${PTS[d.freq][1]}`], ['2', `Mediu · +${PTS[d.freq][2]}`], ['3', `Greu · +${PTS[d.freq][3]}`]], String(d.diff), 'dDiff')}</div>
    <div class="grid2" style="margin-bottom:12px"><button class="chip ${d.photo ? 'on' : ''}" data-a="dTog" data-k="photo" style="height:44px;justify-content:center">${d.photo ? '✓ ' : ''}Poză de dovadă</button><button class="chip ${d.ai ? 'on' : ''}" data-a="dTog" data-k="ai" style="height:44px;justify-content:center">${d.ai ? '✓ ' : ''}Verificare AI</button></div>
    <div class="field"><span>Mementou (opțional)</span><input class="in" type="time" data-in="dRem" value="${esc(d.rem)}"></div>
    <div class="field"><span>Notă (opțional)</span><textarea class="in" data-in="dNote" maxlength="300" placeholder="ex: Genuflexiuni, presă, fandări">${esc(d.note)}</textarea></div>
    <button class="btn" data-a="dSave" ${d.name.trim() ? '' : 'disabled'}>${edit ? 'Salvează' : 'Adaugă taskul'}</button>
    <p class="note" style="margin-top:10px;text-align:center">+${A.CRY[d.freq][d.diff]} cristale la fiecare bifă</p>`;
}
function openDraft() { A.openSheet(draftHtml()); }
const reDraft = () => A.reSheet(draftHtml());
ACT.dName = (el) => { ui.draft.name = el.value; const b = document.querySelector('[data-a=dSave]'); if (b) b.disabled = !el.value.trim(); };
ACT.dRem = (el) => { ui.draft.rem = el.value; };
ACT.dNote = (el) => { ui.draft.note = el.value; };
ACT.dSet = (el) => { ui.draft[el.dataset.k] = el.dataset.v; reDraft(); };
ACT.dSug = (el) => { const h = D.HABITS[ui.draft.cat][+el.dataset.i]; Object.assign(ui.draft, { name: h[0], diff: h[1], freq: h[2] }); reDraft(); };
ACT.dFreq = (el) => { ui.draft.freq = el.dataset.v; reDraft(); };
ACT.dDiff = (el) => { ui.draft.diff = +el.dataset.v; reDraft(); };
ACT.dTog = (el) => { ui.draft[el.dataset.k] = !ui.draft[el.dataset.k]; if (el.dataset.k === 'photo' && !ui.draft.photo) ui.draft.ai = false; reDraft(); };
ACT.dSave = () => {
  const d = ui.draft, s = S(); if (!d.name.trim()) return;
  const days = d.freq === 'zi' && Array.isArray(d.days) && d.days.length && d.days.length < 7 ? d.days.slice().sort() : undefined;
  if (d.id) { const t = find(d.id); Object.assign(t, { name: d.name.trim(), cat: d.cat, freq: d.freq, diff: d.diff, photo: d.photo, ai: d.ai, rem: d.rem, note: d.note, days, upd: Date.now() }); A.toast('Taskul a fost salvat'); }
  else { s.tasks.push({ id: A.uid(), name: d.name.trim(), cat: d.cat, freq: d.freq, diff: d.diff, photo: d.photo, ai: d.ai && d.photo, rem: d.rem, note: d.note, days, created: today(), upd: Date.now() }); ui.wk = d.freq === 'sapt'; A.toast('Task adăugat'); }
  Store.save(); A.closeSheet(); A.invalidate();
  if (A.cur().v === 'home') A.refresh(); else if (!d.id) A.go('home', {}, { reset: true }); else A.refresh();
};

/* ================= TASK DETAIL ================= */
V.task = {
  noTab: true, tab: 'home',
  html(p) {
    const tk = find(p.id); if (!tk) return backBar('Task șters');
    const c = catOf(tk.cat), t = today(), s = S();
    const daysList = []; let doneN = 0, possible = 0, pts = 0;
    const st = tk.created || s.start || t;
    for (let k = st; k <= t; k = addDays(k, 1)) { const dn = A.taskDone(tk.id, k); if (dn) { doneN++; pts += PTS[tk.freq][tk.diff]; daysList.push(k); } if (tk.freq === 'zi' && A.onDay(tk, k) && !(s.days[k] || {}).freeze && !A.inPause(k)) possible++; }
    if (tk.freq === 'sapt') possible = Math.max(1, Math.ceil((ddiff(st, t) + 1) / 7));
    let streak = 0, best = 0, run = 0;
    if (tk.freq === 'zi') { for (let k = st; k <= t; k = addDays(k, 1)) { if (A.taskDone(tk.id, k)) { run++; best = Math.max(best, run); } else if (A.onDay(tk, k) && !(s.days[k] || {}).freeze && !A.inPause(k) && k !== t) run = 0; } streak = run; }
    else { let w = wkStart(t); while (w >= wkStart(st)) { const we = addDays(w, 6); let ok = false; for (let k = w; k <= we; k = addDays(k, 1)) if (A.taskDone(tk.id, k)) ok = true; if (ok) streak++; else if (w !== wkStart(t)) break; w = addDays(w, -7); } best = streak; }
    const rate = possible ? Math.round(100 * doneN / possible) : 0;
    const tabs = seg('tt', [['hist', 'Istoric'], ['poze', 'Poze'], ['set', 'Setări']], ui.taskTab, 'tTab');
    let body = '';
    if (ui.taskTab === 'hist') {
      const cells = []; const end = t; const startH = addDays(wkStart(end), -7 * 15);
      for (let k = startH; k <= addDays(wkStart(end), 6); k = addDays(k, 1)) { const fz = (s.days[k] || {}).freeze; const dn = A.taskDone(tk.id, k); cells.push(`<i style="background:${k > end || k < st ? 'transparent' : dn ? c.c : fz ? '#1D3B4A' : 'var(--line)'}"></i>`); }
      const weeks = []; for (let i = 11; i >= 0; i--) { const w = addDays(wkStart(t), -7 * i); let n = 0; for (let k = w; k <= addDays(w, 6); k = addDays(k, 1)) if (A.taskDone(tk.id, k)) n++; weeks.push(n); }
      const mx = Math.max(1, ...weeks);
      const log = daysList.slice(-4).reverse().map((k) => { const e = s.days[k].done[tk.id]; return `<div class="mini row" style="margin-bottom:6px"><i style="width:8px;height:8px;border-radius:4px;background:${c.c}"></i><span class="sp">${esc(A.niceDate(k))}</span><span class="muted" style="font-size:12px">${e.ai === 'no' ? '<span style="color:#FF6B6B">poză respinsă de AI</span> · ' : e.ai === 'ok' ? 'verificată AI · ' : e.ph ? 'cu poză · ' : ''}+${PTS[tk.freq][tk.diff]}</span></div>`; }).join('');
      body = `<div class="card st"><div class="row"><b class="sp" style="font-size:13px">Ultimele 16 săptămâni</b><span class="muted" style="font-size:11px">${doneN} bifări</span></div><div class="heat" style="margin-top:10px;grid-template-columns:repeat(16,minmax(0,1fr))">${cells.join('')}</div></div>
        <div class="card st"><b style="font-size:13px">Pe săptămână</b><div style="display:flex;align-items:flex-end;gap:6px;height:80px;margin-top:10px">${weeks.map((n) => `<i style="flex:1;border-radius:6px 6px 3px 3px;background:${c.c};opacity:${n ? 1 : .25};height:${Math.max(6, 100 * n / mx)}%;animation:grow .7s var(--ease) both;transform-origin:bottom"></i>`).join('')}</div></div>
        <div class="st"><b style="font-size:13px;display:block;margin-bottom:8px">Ultimele bifări</b>${log || '<div class="empty">Încă nicio bifă.</div>'}</div>`;
    } else if (ui.taskTab === 'poze') {
      const withPh = daysList.filter((k) => s.days[k].done[tk.id].ph).reverse();
      body = withPh.length ? `<div class="muted st" style="font-size:13px;margin-bottom:10px">${withPh.length} ${withPh.length === 1 ? 'poză' : 'poze'} de dovadă</div><div class="grid3">${withPh.slice(0, 30).map((k) => `<div class="st" style="aspect-ratio:1;border-radius:14px;background:var(--card);overflow:hidden;position:relative"><img data-ph="${s.days[k].done[tk.id].ph}" alt="Dovada din ${esc(k)}" style="width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .4s"><span style="position:absolute;left:7px;bottom:6px;font-size:10.5px;font-weight:700;text-shadow:0 1px 4px #000">${esc(A.parse(k).getDate() + ' ' + A.MONTHS[A.parse(k).getMonth()].slice(0, 3))}</span></div>`).join('')}</div>` : '<div class="empty st">Pozele de dovadă apar aici.</div>';
    } else {
      body = `<div class="st">${[['Repetare', tk.freq === 'zi' ? (daysTxt(tk) || 'În fiecare zi') : 'O dată pe săptămână'], ['Dificultate', ['', 'Ușor', 'Mediu', 'Greu'][tk.diff] + ` · +${PTS[tk.freq][tk.diff]} pct`], ['Mementou', tk.rem || 'Fără'], ['Poză obligatorie', tk.photo ? 'Da' : 'Nu'], ['Verificare AI', tk.ai ? 'Pornită' : 'Oprită']].map(([k, v]) => `<div class="mini row" style="margin-bottom:8px;height:50px"><span class="sp">${k}</span><b style="font-size:13.5px">${esc(v)}</b></div>`).join('')}
        ${tk.note ? `<div class="mini" style="margin-bottom:8px"><span>Notă</span><div style="margin-top:4px">${esc(tk.note)}</div></div>` : ''}
        <button class="btn ghost" data-a="tEdit" data-id="${tk.id}" style="margin:6px 0 8px">${icon('edit')} Editează</button>
        <button class="btn ghost" data-a="tDel" data-id="${tk.id}" style="color:#FF6B6B">${icon('trash')} ${ui.confirmDel === tk.id ? 'Apasă din nou ca să ștergi' : 'Șterge taskul'}</button>
        <p class="note" style="margin-top:8px">Ștergerea păstrează punctele și istoricul de până acum.</p></div>`;
    }
    const doneToday = tk.freq === 'sapt' ? A.weekDone(tk.id, t) : A.taskDone(tk.id, t);
    return `<div class="back st"><button class="ib" data-a="back" aria-label="Închide">${icon('down')}</button><span class="sp"></span><button class="ib" data-a="tEdit" data-id="${tk.id}" aria-label="Editează">${icon('edit')}</button></div>
      <div class="st" style="margin-bottom:14px"><div style="font-size:12px;font-weight:700;letter-spacing:.06em;color:${c.c}">${c.n.toUpperCase()} <span class="muted" style="font-weight:500;letter-spacing:0">· ${tk.freq === 'zi' ? (daysTxt(tk) || 'zilnic') : 'săptămânal'} · +${PTS[tk.freq][tk.diff]} pct${tk.photo ? ' · poză' : ''}</span></div><h1 class="h" style="margin:4px 0 0;font-size:27px;font-weight:600;line-height:1.15">${esc(tk.name)}</h1></div>
      <div class="grid4 st" style="margin-bottom:12px">${[[streak, tk.freq === 'zi' ? 'streak' : 'săpt. la rând', c.c], [best, 'record', null], [rate + '%', 'reușită', 'var(--accent)'], [pts, 'puncte', null]].map(([v, l, col]) => `<div class="mini" style="text-align:center;padding:10px 4px"><b style="${col ? 'color:' + col : ''}">${v}</b><span>${l}</span></div>`).join('')}</div>
      ${tabs}${body}
      <button class="btn st" data-a="check" data-id="${tk.id}" style="margin-top:14px">${doneToday ? icon('check') + ' Făcut' + (tk.freq === 'sapt' ? ' săptămâna asta' : ' azi') + ' · apasă ca să anulezi' : (tk.photo ? icon('cam') + ' Fă poza de azi' : icon('check') + ' Bifează')}</button>`;
  },
  mounted(el) { el.querySelectorAll('img[data-ph]').forEach(async (im) => { const d = await Store.getPhoto(im.dataset.ph); if (d && d.d && /^data:image\//.test(d.d)) { im.src = d.d; im.onload = () => { im.style.opacity = 1; }; } }); }
};
ACT.tTab = (el) => { ui.taskTab = el.dataset.v; ui.confirmDel = null; A.refresh(); };
ACT.tEdit = (el) => { const t = find(el.dataset.id); ui.draft = Object.assign({}, t, { days: Array.isArray(t.days) && t.days.length ? t.days.slice() : [0, 1, 2, 3, 4, 5, 6] }); openDraft(); };
ACT.tDel = (el) => { if (ui.confirmDel !== el.dataset.id) { ui.confirmDel = el.dataset.id; A.refresh(); return; } const t = find(el.dataset.id); t.arch = today(); t.upd = Date.now(); ui.confirmDel = null; Store.save(); A.invalidate(); A.go('home', {}, { reset: true, dir: -1 }); A.toast('Task șters'); };

/* ================= STATS ================= */
V.stats = {
  tab: 'stats',
  html() {
    const c = A.C(), s = S();
    const head = `<div class="top st"><div class="t"><b>Progres</b></div><button class="ib" data-a="open" data-v="settings" aria-label="Setări">${icon('gear')}</button></div>${seg('st', [['prog', 'Statistici'], ['cal', 'Calendar'], ['anul', 'Anul']], ui.statTab, 'sTab')}`;
    if (ui.statTab === 'cal') return head + calHtml();
    if (ui.statTab === 'anul') return head + yearHtml();
    // radar
    const cx = 160, cy = 118, R = 84;
    const pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
    const grid = [1, 0.66, 0.33].map((g) => `<polygon points="${[0, 1, 2, 3, 4, 5].map((i) => pt(i, g).join(',')).join(' ')}" fill="none" stroke="var(--line)"/>`).join('');
    const axes = [0, 1, 2, 3, 4, 5].map((i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, 1)[0]}" y2="${pt(i, 1)[1]}" stroke="var(--line)"/>`).join('');
    const poly = c.cats.map((x, i) => pt(i, Math.max(0.06, x.r / 1000)).join(',')).join(' ');
    const labels = c.cats.map((x, i) => { const [lx, ly] = pt(i, 1.24); return `<text x="${lx}" y="${ly}" text-anchor="middle" fill="${x.c}">${x.n}</text><text x="${lx}" y="${ly + 13}" text-anchor="middle" fill="var(--muted)" font-weight="400" font-size="10">${x.name}</text>`; }).join('');
    // line chart
    const n = ui.range, keys = []; for (let i = n - 1; i >= 0; i--) { const k = addDays(c.t, -i); if (k >= c.start) keys.push(k); }
    const vals = keys.map((k) => c.hist[k] || 100);
    const MOODV = { Fericit: 5, Motivat: 5, Calm: 4, Neutru: 3, Obosit: 2, Anxios: 2, Trist: 1, Furios: 1 };
    const moods = keys.map((k) => { const m = (s.days[k] || {}).mood || {}; const e = (m.s || m.p || m.m); return e ? MOODV[e.e] || 3 : null; });
    const W = 320, H = 120; const lo = Math.min(...vals, 100) - 0.5, hi = Math.max(...vals, 100) + 0.5;
    const X = (i) => keys.length > 1 ? i * W / (keys.length - 1) : W / 2, Y = (v) => H - 8 - (v - lo) / (hi - lo) * (H - 16);
    const line = vals.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
    const area = line + `L${X(vals.length - 1)} ${H}L${X(0)} ${H}Z`;
    let mline = ''; moods.forEach((m, i) => { if (m != null) mline += (mline ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (H - 8 - (m - 1) / 4 * (H - 16)).toFixed(1); });
    const cmpRows = [['Ieri', 1], ['7 zile', 7], ['30 zile', 30], ['1 an', 365]].map(([l, d]) => { const v = c.cmp(d); return `<div class="mini" style="text-align:center;padding:10px 4px"><b style="font-size:15px;color:${v == null ? 'var(--muted)' : v >= 0 ? 'var(--accent)' : '#FF6B6B'}">${v == null ? '—' : A.fmtPct(v)}</b><span>${l}</span></div>`; }).join('');
    return head + `
      <div class="card st"><div class="row"><div class="sp"><div class="cap">Față de ziua 1</div><div class="h acc" style="font-size:34px;font-weight:700">${A.fmtPct(c.pct)}</div></div><div style="text-align:right" class="tap" data-a="open" data-v="focus" role="button" aria-label="Istoricul focusului"><div class="cap">Focus ›</div><div class="h" style="font-size:26px;font-weight:700;color:#7DD3FC">${c.focus}%</div></div></div><div class="grid4" style="margin-top:12px">${cmpRows}</div></div>
      <div class="card st tap" data-a="open" data-v="dir" role="button"><div class="row"><div class="cap sp">Unde te îndrepți</div><span class="muted" style="font-size:12px">pe zile, săptămâni, luni ›</span></div><svg class="radar" viewBox="0 0 320 240" width="100%" role="img" aria-label="Diagramă radar cu cele 6 categorii">${grid}${axes}<polygon points="${poly}" fill="var(--accent)" fill-opacity=".18" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" style="transform-origin:${cx}px ${cy}px;animation:pop .9s var(--ease) both"/>${labels}</svg></div>
      <div class="card st"><div class="row" style="margin-bottom:8px"><div class="cap sp">Cum merge viața ta</div><div class="chips">${[[30, '1L'], [90, '3L'], [365, '1A']].map(([r, l]) => `<button class="chip ${ui.range === r ? 'on' : ''}" data-a="range" data-v="${r}" style="height:30px;padding:0 10px">${l}</button>`).join('')}</div></div>
        <svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="none" style="height:130px;overflow:visible" role="img" aria-label="Graficul scorului de viață"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".3"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs><line x1="0" x2="${W}" y1="${Y(100)}" y2="${Y(100)}" stroke="var(--line)" stroke-dasharray="4 4"/><path d="${area}" fill="url(#ga)"/><path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" pathLength="1" style="stroke-dasharray:1;animation:draw 1.2s var(--ease) both"/>${mline ? `<path d="${mline}" fill="none" stroke="#7DD3FC" stroke-width="1.6" stroke-dasharray="4 4" opacity=".8"/>` : ''}</svg>
        <div class="row" style="gap:14px;font-size:12px;color:var(--muted);margin-top:6px"><span class="row" style="gap:6px"><i style="width:14px;height:3px;background:var(--accent);border-radius:2px"></i>Scor de viață</span><span class="row" style="gap:6px"><i style="width:14px;height:3px;background:#7DD3FC;border-radius:2px"></i>Starea ta</span></div></div>
      <div class="card st"><div class="cap" style="margin-bottom:10px">Rankuri pe categorii</div>${c.cats.map((x) => `<div style="margin-bottom:10px"><div class="row" style="font-size:13.5px"><span class="sp" style="font-weight:600">${x.n}</span><span style="color:${x.c};font-weight:700">${x.name}</span><span class="muted" style="font-size:11px;width:54px;text-align:right">${x.r}/1000</span></div><div class="bar" style="margin-top:6px"><i style="width:${Math.max(2, x.r / 10)}%;background:${x.c}"></i></div></div>`).join('')}</div>
      <div class="card st row" style="gap:14px"><div style="width:64px;height:64px;border-radius:32px;border:3px solid var(--accent);display:flex;align-items:center;justify-content:center;flex:none" class="h acc"><b style="font-size:18px">${c.top}%</b></div><div><b>Top ${c.top}% din generația ta</b><div class="note" style="margin-top:3px">Estimare din câte zile ești activ și câte domenii lucrezi, comparat cu ce arată studiile publice despre tineri. Nu e un clasament real.</div></div></div>`;
  }
};
ACT.sTab = (el) => { ui.statTab = el.dataset.v; A.refresh(); };
ACT.range = (el) => { ui.range = +el.dataset.v; A.refresh(); };
function calHtml() {
  const c = A.C(), s = S(); const now = new Date(); const m = new Date(now.getFullYear(), now.getMonth() + ui.calM, 1);
  const first = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  let cells = ''; for (let i = 0; i < first; i++) cells += '<span></span>';
  let total = 0;
  for (let d = 1; d <= days; d++) {
    const k = A.dkey(new Date(m.getFullYear(), m.getMonth(), d)); const p = c.dayPts[k] || 0; total += p; const r = c.dayR[k];
    const cls = r === 'frz' ? 'frz' : r === 'pause' ? 'frz' : typeof r === 'number' && p ? (r >= 0.75 ? 'full' : 'part') : '';
    const ed = A.canEditDay && A.canEditDay(k); // ultimele 7 zile se pot deschide și modifica
    cells += `<div class="d ${cls} ${k === c.t ? 'today' : ''} ${ed ? 'ed tap' : ''}"${ed ? ` data-a="dayOpen" data-v="${k}" role="button" aria-label="Modifică ${esc(A.dayLabel(k))}"` : ''}><span>${d}</span><b>${r === 'frz' ? 'F' : r === 'pause' ? 'P' : p ? '+' + p : ''}</b></div>`;
  }
  const goals = s.goals.map((g) => { const pc = Math.min(100, Math.round(100 * g.done / Math.max(1, g.target))); const col = catOf(g.cat).c; return `<div class="mini" style="margin-bottom:8px"><div class="row"><i style="width:9px;height:9px;border-radius:5px;background:${col}"></i><b class="sp" style="font-size:14px;font-family:Inter">${esc(g.name)}</b><span class="muted" style="font-size:12px">${g.done}/${g.target}</span><button class="ib" data-a="goalInc" data-id="${g.id}" aria-label="Adaugă progres" style="width:36px;height:36px;background:var(--card)">${icon('plus')}</button></div><div class="bar" style="margin-top:8px"><i style="width:${pc}%;background:${col}"></i></div>${g.due ? `<span>până la ${esc(A.niceDate(g.due))}</span>` : ''}</div>`; }).join('');
  return `<div class="row st" style="margin-bottom:10px"><button class="ib" data-a="calM" data-v="-1" aria-label="Luna trecută">${icon('back')}</button><b class="sp h" style="text-align:center;font-size:18px">${A.MONTHS[m.getMonth()].replace(/^./, (x) => x.toUpperCase())} ${m.getFullYear()}</b><button class="ib" data-a="calM" data-v="1" aria-label="Luna următoare" style="transform:scaleX(-1)">${icon('back')}</button></div>
    <div class="cal st" style="margin-bottom:6px">${['L', 'Ma', 'Mi', 'J', 'V', 'S', 'D'].map((d) => `<span style="text-align:center;font-size:11px;color:var(--muted)">${d}</span>`).join('')}${cells}</div>
    <div class="row st" style="gap:14px;font-size:11.5px;color:var(--muted);margin:8px 0 16px"><span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:var(--accent)"></i>zi plină</span><span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:color-mix(in srgb,var(--accent) 28%,var(--card))"></i>parțială</span><span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:#1D3B4A"></i>freeze / pauză</span><span class="sp"></span><b style="color:var(--text)">${total} pct</b></div>
    <div class="row st" style="margin-bottom:8px"><b class="sp">Obiective următoare</b><button class="chip" data-a="goalNew">+ Obiectiv</button></div>
    <div class="st">${goals || '<div class="empty">Pune-ți un obiectiv mare: 100 de zile de sală, un fond de urgență, 12 cărți.</div>'}</div>`;
}
ACT.calM = (el) => { ui.calM += +el.dataset.v; A.refresh(); };
ACT.goalNew = () => { ui.goal = { name: '', cat: 'fizic', target: 30, due: '' }; A.openSheet(goalHtml()); };
const goalHtml = () => { const g = ui.goal; return `<h2>Obiectiv nou</h2><div class="field" style="margin-top:12px"><span>Ce vrei să atingi?</span><input class="in" data-in="gName" value="${esc(g.name)}" placeholder="ex: 100 de zile de sală" maxlength="50" autofocus></div><div class="field"><span>Categorie</span><div class="chips">${D.CATS.map((c) => `<button class="chip ${g.cat === c.k ? 'on' : ''}" data-a="gCat" data-v="${c.k}">${c.n}</button>`).join('')}</div></div><div class="grid2"><div class="field"><span>Ținta (număr)</span><input class="in" type="number" min="1" max="10000" data-in="gTarget" value="${g.target}"></div><div class="field"><span>Până la (opțional)</span><input class="in" type="date" data-in="gDue" value="${esc(g.due)}"></div></div><button class="btn" data-a="gSave">Adaugă obiectivul</button>`; };
ACT.gName = (el) => { ui.goal.name = el.value; }; ACT.gTarget = (el) => { ui.goal.target = Math.max(1, +el.value || 1); }; ACT.gDue = (el) => { ui.goal.due = el.value; };
ACT.gCat = (el) => { ui.goal.cat = el.dataset.v; A.reSheet(goalHtml()); };
ACT.gSave = () => { const g = ui.goal; if (!g.name.trim()) { A.toast('Scrie numele obiectivului'); return; } S().goals.push({ id: A.uid(), name: g.name.trim(), cat: g.cat, target: g.target, due: g.due, done: 0 }); Store.save(); A.closeSheet(); A.refresh(); };
ACT.goalInc = (el) => { const g = S().goals.find((x) => x.id === el.dataset.id); if (!g) return; g.done++; if (g.done === g.target) { const r = el.getBoundingClientRect(); A.burst(r.left + 18, r.top + 18, ['#F5C542', '#C6F432', '#fff'], 40); A.toast('Obiectiv atins! +50 cristale'); S().cry += 50; } Store.save(); A.refresh(); };
function yearHtml() {
  const c = A.C(); const q = D.QUOTES[(A.ddiff('2026-01-01', c.t) % D.QUOTES.length + D.QUOTES.length) % D.QUOTES.length];
  const dots = Array.from({ length: 100 }, (_, i) => `<i class="${i < c.workPct ? 'w' : i < c.yearPct ? 'p' : ''} ${i === c.yearPct - 1 ? 'now' : ''}" style="animation:pop .4s ${i * 0.008}s var(--ease) both"></i>`).join('');
  const circ = 2 * Math.PI * 27;
  return `<div class="card st"><div class="h" style="font-size:23px;font-weight:600;line-height:1.25">${new Date().getFullYear()} e ${c.yearPct}% gata.<br><span class="muted">Ai lucrat <span class="acc">${c.workPct}%</span> din an.</span></div><div class="dots" style="margin-top:16px">${dots}</div>
    <div class="row" style="gap:14px;font-size:11.5px;color:var(--muted);margin-top:12px;flex-wrap:wrap"><span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:5px;background:var(--accent)"></i>zile în care ai lucrat</span><span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:5px;background:var(--text)"></i>an trecut</span><span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:5px;background:var(--line)"></i>rămas</span></div></div>
    <div class="card st row tap" data-a="open" data-v="focus" style="gap:14px"><svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Focus ${c.focus}%"><circle cx="32" cy="32" r="27" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="32" cy="32" r="27" fill="none" stroke="#7DD3FC" stroke-width="6" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - c.focus / 100)}" transform="rotate(-90 32 32)" style="transition:stroke-dashoffset 1s var(--ease)"/><text x="32" y="37" text-anchor="middle" font-family="Space Grotesk" font-size="15" font-weight="700" fill="var(--text)">${c.focus}%</text></svg><div><b>Focus</b><div class="note">Cât de constant îți faci taskurile în ultima săptămână, cât ține streak-ul și cât de departe ești de drum.</div></div></div>
    <div class="st">${A.quoteCard(q)}</div>`;
}

/* ================= ROAD ================= */
V.road = {
  tab: 'road',
  html() {
    const c = A.C(), s = S(); const L = SCN.loc[c.loc];
    const name = c.lvl > 0 ? (L[4] || 'Calea greșită') : c.jdays < 16 ? SCN.stages[c.stage][2] : L[2];
    const final = c.loc >= 26 && c.lvl === 0;
    let tl = '', lastCh = '';
    SCN.loc.forEach((l, i) => {
      if (l[0] !== lastCh) { tl += `<div class="chap">${l[0]} · ${esc(l[1])}</div>`; lastCh = l[0]; }
      const done = i < c.loc, curr = i === c.loc;
      tl += `<button class="n ${done ? 'done' : ''} ${curr ? 'cur' : ''}" ${done || curr ? `data-a="locView" data-i="${i}"` : 'disabled'} style="display:block;text-align:left;width:100%"><b style="${done || curr ? '' : 'color:var(--muted)'}">${i + 1}. ${esc(l[2])}</b><small>${curr ? 'Ești aici' : done ? 'Parcurs' : l[4] ? 'Cale greșită: ' + esc(l[4]) : 'Finalul'}</small></button>`;
    });
    return `<div class="top st"><div class="t"><small>${c.lvl > 0 ? 'Cale greșită · nivel ' + c.lvl : `Capitolul ${L[0]} · ${esc(L[1])}`}</small><b>${esc(name)}</b></div><button class="ib" data-a="open" data-v="settings" aria-label="Setări">${icon('gear')}</button></div>
      ${final ? `<div class="scene st tap card" data-a="open" data-v="final" style="padding:0">${A.tokyo()}<span class="badge acc">Finalul · apasă</span></div>` : `<div class="scene st" style="animation:pop .7s var(--ease) both">${A.scene(c)}<span class="badge">${c.jdays < 16 && c.lvl === 0 ? 'Ziua ' + (c.jdays + 1) + ' de drum' : esc(L[2])}</span></div>`}
      ${c.lvl > 0 ? `<div class="card st" style="background:#2A1416;border:1px solid #FF6B6B;margin-top:12px"><b style="color:#FF6B6B">Ai coborât la nivelul ${c.lvl} din 3</b><div style="margin-top:4px;font-size:14px"><span>Fiecare 3 zile cu taskuri te urcă un nivel.</span> <span>Mai ai ${3 - c.climb} ${3 - c.climb === 1 ? 'zi' : 'zile'} până la următorul.</span> <span>Când ieși, continui exact din</span> „<span>${esc(L[2])}</span>”.</div><div class="row" style="gap:6px;margin-top:10px">${[1, 2, 3].map((n) => `<i style="flex:1;height:6px;border-radius:3px;background:${n <= c.lvl ? '#FF6B6B' : 'var(--line)'}"></i>`).join('')}</div></div>`
        : `<div class="grid2 st" style="margin-top:12px"><div class="mini"><b>${c.jdays}</b><span>zile pe drum</span></div><div class="mini"><b>${c.loc >= 26 ? '—' : c.toNext}</b><span>${c.loc >= 26 ? 'ai ajuns' : 'zile până la următorul loc'}</span></div></div>`}
      ${!s.comp.owned ? `<div class="card tap st" data-a="shopComp" style="margin-top:12px;display:flex;gap:12px;align-items:center;border:1px solid #3A3220"><span style="width:28px;color:#F5C542">${icon('spark')}</span><div class="sp"><b>Companion mitic</b><div class="note">Cineva te poate însoți pe drum · 2000 cristale</div></div><span style="width:20px;transform:scaleX(-1)">${icon('back')}</span></div>` : s.comp.met ? '' : `<div class="card st" style="margin-top:12px"><b>Companionul te așteaptă</b><div class="note">Vă veți întâlni pe Strada goală.</div></div>`}
      <div class="card st" style="margin-top:12px"><div class="cap" style="margin-bottom:6px">Harta · 27 de locuri</div><div class="tl">${tl}</div></div>`;
  }
};
ACT.locView = (el) => { const i = +el.dataset.i; const L = SCN.loc[i]; if (L[3] === 'tokyo') { A.open('final'); return; } A.openSheet(`<h2>${esc(L[2])}</h2><div class="muted" style="margin-bottom:12px">Capitolul ${L[0]} · ${esc(L[1])}</div><div class="scene">${A.scene(A.C(), { locIndex: i, label: L[2] })}</div>${L[4] ? `<p class="note" style="margin-top:12px">Calea greșită de aici: <b style="color:#FF6B6B">${esc(L[4])}</b></p>` : ''}`); };
ACT.shopComp = () => { ui.shopTab = 'comp'; A.open('shop'); };
V.final = {
  noTab: true,
  html() { return `${backBar('Finalul')}<div class="scene st" style="border-radius:22px">${A.tokyo()}</div><div class="card st" style="margin-top:14px;text-align:center"><div class="h" style="font-size:30px;font-weight:700">Am reușit.</div><p class="muted">Balconul hotelului din Tokyo. Ultimul loc de pe hartă, după ${A.C().jdays} de zile de drum.</p></div>`; },
  mounted(el) { const r = el.querySelector('.scene').getBoundingClientRect(); setTimeout(() => { A.burst(r.left + r.width * 0.42, r.top + r.height * 0.35, ['#F5C542', '#FF5C8A', '#7DD3FC', '#fff'], 60); A.vib(30); }, 900); }
};
function checkMeet() {
  const s = S(), c = A.C();
  if (s.comp.owned && !s.comp.met && c.loc >= 2 && c.lvl === 0) { s.comp.met = true; Store.save(); setTimeout(() => A.playMeet(), 1000); }
}
A.checkMeet = checkMeet;
A.playMeet = () => {
  let i = 0;
  const lines = SCN.meet.map((m) => m[2]);
  const html = () => `<div class="h" style="font-size:12px;letter-spacing:.1em;color:#F5C542;font-weight:700;margin-bottom:8px">ÎNTÂLNIREA · ${i + 1}/${SCN.meet.length}</div><div class="scene" style="animation:fadein .5s">${A.meet(i)}</div><p style="margin:12px 0 14px">${esc(lines[i])}</p><button class="btn" data-a="meetNext">${i < SCN.meet.length - 1 ? 'Continuă' : 'Mergeți împreună'}</button>`;
  ui.meetI = 0; ui.meetHtml = () => { i = ui.meetI; return html(); };
  A.openSheet(html());
};
ACT.meetNext = () => { ui.meetI++; if (ui.meetI >= SCN.meet.length) { A.closeSheet(); A.toast('De acum nu mai mergi singur.'); A.refresh(); return; } A.reSheet(ui.meetHtml()); };

/* ================= ME (character) ================= */
const lookOf = () => ui.tryLook || (ui.tryLook = JSON.parse(JSON.stringify(S().look)));
const priceOf = (key) => { for (const L of [D.TOPS, D.BOTTOMS, D.SOCKS, D.SHOES]) { const f = L.find((x) => x[0] === key); if (f) return f[2]; } for (const g of D.ACC) { const f = g[1].find((x) => x[0] === key); if (f) return f[2]; } return 0; };
const unpaid = (lk) => [lk.top, lk.bottom, lk.shoes].concat(lk.acc || []).filter((k) => priceOf(k) > 0 && !S().owned[k]);
V.me = {
  tab: 'me',
  dock() {
    const s = S(), lk = lookOf(); if (JSON.stringify(lk) === JSON.stringify(s.look)) return '';
    const cost = unpaid(lk).reduce((a, k) => a + priceOf(k), 0);
    return `<div class="row" style="gap:8px"><button class="btn ghost" data-a="lkReset" aria-label="Renunță la probă" style="width:52px;flex:none;padding:0">${icon('x')}</button><button class="btn sp" data-a="lkSave" ${cost > s.cry ? 'disabled' : ''} style="${cost ? 'background:#7DD3FC' : ''}">${cost ? (cost > s.cry ? `Îți lipsesc ${cost - s.cry} cristale` : `Cumpără și poartă · ${cost} cristale`) : 'Salvează ținuta'}</button></div>`;
  },
  html() {
    const s = S(), c = A.C(), lk = lookOf(), tab = ui.meTab;
    const corp = tab === 'corp';
    const view = corp ? Object.assign({}, lk, { top: 'nimic', bottom: 'scurti', bottomColor: '#ECEEF1', socks: 'nimic', shoes: 'descult', acc: [], plain: true }) : lk;
    const words = (label, key, list) => `<div class="field"><span>${label}</span><div class="chips">${list.map(([k, n, p]) => `<button class="chip ${lk[key] === k ? 'on' : ''}" data-a="lk" data-k="${key}" data-v="${k}">${n}${p && !s.owned[k] ? ` <span class="pr">${p}</span>` : ''}</button>`).join('')}</div></div>`;
    const sw = (label, key, list) => `<div class="field"><span>${label}</span><div class="chips">${list.map((col) => `<button class="sw ${lk[key] === col ? 'on' : ''}" data-a="lk" data-k="${key}" data-v="${col}" style="background:${col}" aria-label="${label} ${col}"></button>`).join('')}</div></div>`;
    let ctrl = '';
    const P = D.PAL;
    if (corp) ctrl = words('Constituție', 'build', D.BUILDS) + words('Înălțime', 'height', D.HEIGHTS) + sw('Piele', 'skin', P.skin) + sw('Păr', 'hair', P.hair) + sw('Ochi', 'eye', P.eye) + sw('Accent (șuvița)', 'accent', P.accent) + words('Expresie', 'expr', D.EXPR) + words('Semne pe față', 'marks', D.MARKS);
    else if (tab === 'haine') ctrl = words('Sus', 'top', D.TOPS) + words('Jos', 'bottom', D.BOTTOMS) + words('Șosete', 'socks', D.SOCKS) + words('Încălțări', 'shoes', D.SHOES) + sw('Culoare sus', 'topColor', P.topColor) + sw('Culoare jos', 'bottomColor', P.bottomColor) + sw('Culoare încălțări', 'shoeColor', P.shoeColor) + (lk.socks !== 'nimic' ? sw('Culoare șosete', 'sockColor', P.sockColor) : '');
    else ctrl = D.ACC.map(([g, list]) => `<div class="field"><span>${g}</span><div class="chips">${list.map(([k, n, p]) => `<button class="chip ${(lk.acc || []).includes(k) ? 'on' : ''}" data-a="lkAcc" data-v="${k}">${n}${!s.owned[k] ? ` <span class="pr">${p}</span>` : ''}</button>`).join('')}</div></div>`).join('') + sw('Culoare accesorii', 'accColor', P.accColor) + '<p class="note" style="margin-top:4px">Din pălării și ochelari porți câte una: alegerea nouă o înlocuiește pe cea veche.</p>';
    const up = unpaid(lk), cost = up.reduce((a, k) => a + priceOf(k), 0);
    const changed = JSON.stringify(lk) !== JSON.stringify(s.look);
    return `<div class="top st"><div class="t"><small>${c.overall.name} · ${A.fmtPct(c.pct)}</small><b>${esc(s.name || 'Personajul tău')}</b></div><div class="row" style="gap:8px">${gemPill(s.cry)}<button class="ib" data-a="open" data-v="shop" aria-label="Magazin">${icon('shop')}</button></div></div>
      <div class="card st" style="height:340px;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:0"><div style="position:absolute;width:260px;height:260px;border-radius:50%;background:var(--accent);opacity:.08;top:40px"></div>${A.body(view, { size: 0.8 })}<span class="badge" style="color:${corp ? 'var(--muted)' : cost ? '#7DD3FC' : 'var(--accent)'}">${corp ? 'Forma corpului' : cost ? 'Probezi gratis' : 'Ținuta ta'}</span><button class="ib" data-a="lkRand" aria-label="Încearcă o combinație la întâmplare" style="position:absolute;right:10px;top:10px">${icon('dice')}</button></div>
      ${seg('me', [['corp', 'Corp'], ['haine', 'Haine'], ['acc', 'Accesorii']], tab, 'meTab')}
      <div class="st">${ctrl}</div>
      ${changed ? '<div style="height:84px"></div>' : ''}`;
  }
};
ACT.meTab = (el) => { ui.meTab = el.dataset.v; A.refresh(); };
ACT.lk = (el) => { lookOf()[el.dataset.k] = el.dataset.v; A.refresh(); };
ACT.lkAcc = (el) => { const lk = lookOf(); lk.acc = A.toggleAcc(lk.acc, el.dataset.v); A.refresh(); };
ACT.lkReset = () => { ui.tryLook = null; A.refresh(); };
// „Aleator”: amestecă doar tab-ul deschis și doar lucruri gratuite sau deja cumpărate, ca să nu coste nimic
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
A.randomLook = (lk, tab, owned) => {
  const P = D.PAL, free = (L) => L.filter((x) => !x[2] || owned[x[0]]).map((x) => x[0]);
  const out = JSON.parse(JSON.stringify(lk));
  if (tab === 'corp') Object.assign(out, { hair: pick(P.hair), eye: pick(P.eye), accent: pick(P.accent), expr: pick(D.EXPR)[0], marks: pick(D.MARKS)[0] });
  else if (tab === 'haine') Object.assign(out, { top: pick(free(D.TOPS).filter((k) => k !== 'nimic')), bottom: pick(free(D.BOTTOMS).filter((k) => k !== 'nimic')), socks: pick(free(D.SOCKS)), shoes: pick(free(D.SHOES)), topColor: pick(P.topColor), bottomColor: pick(P.bottomColor), shoeColor: pick(P.shoeColor), sockColor: pick(P.sockColor) });
  else {
    const mine = D.ACC.flatMap((g) => free(g[1])); let acc = [];
    for (let i = 0, n = Math.min(3, mine.length); i < n; i++) { const k = pick(mine); if (!acc.includes(k)) acc = A.toggleAcc(acc, k); }
    Object.assign(out, { acc, accColor: pick(P.accColor) });
  }
  return A.cleanLook(out);
};
ACT.lkRand = () => { const lk = lookOf(); ui.tryLook = A.randomLook(lk, ui.meTab, S().owned); A.vib(8); A.refresh(); };
ACT.lkSave = (el) => {
  const s = S(), lk = lookOf(), up = unpaid(lk), cost = up.reduce((a, k) => a + priceOf(k), 0);
  if (cost > s.cry) return;
  s.cry -= cost; up.forEach((k) => { s.owned[k] = 1; }); s.look = JSON.parse(JSON.stringify(lk)); s.lookT = Date.now(); ui.tryLook = null;
  Store.save(); const r = el.getBoundingClientRect(); A.burst(r.left + r.width / 2, r.top, ['#7DD3FC', '#C6F432', '#fff'], 34); A.vib(20);
  A.toast(cost ? `Cumpărat! −${cost} cristale` : 'Ținuta a fost salvată'); A.refresh();
};

/* ================= SHOP ================= */
const compLook = () => ui.tryComp || (ui.tryComp = JSON.parse(JSON.stringify(S().comp.look)));
V.shop = {
  tab: 'me', noTab: true,
  html() {
    const s = S(), tab = ui.shopTab;
    let body = '';
    if (tab === 'teme') {
      body = `<div class="grid2 st">${Object.entries(D.THEMES).map(([k, t]) => { const own = s.owned[k], on = s.theme === k; return `<button class="item ${on ? 'on' : ''}" data-a="theme" data-v="${k}"><div class="theme-prev" style="background:${t.prev || t.v[0]};border:1px solid ${t.v[3]}"><i style="width:30px;background:${t.v[6]}"></i><i style="width:16px;background:${t.v[3]}"></i><i style="width:10px;background:${t.v[4]}"></i></div><b>${t.n}</b><small style="color:${on ? 'var(--accent)' : own ? 'var(--muted)' : '#7DD3FC'}">${on ? 'Activă' : own ? 'Deținută' : t.p + ' cristale'}</small></button>`; }).join('')}</div><p class="note st" style="margin-top:12px">Apeși pe o temă ca s-o vezi pe toată aplicația. O cumperi doar dacă îți place.</p>`;
    } else if (tab === 'comp') {
      const cl = compLook(), ct = ui.compTab;
      const words = (label, key, list) => `<div class="field"><span>${label}</span><div class="chips">${list.map(([k, n]) => `<button class="chip ${cl[key] === k ? 'on' : ''}" data-a="cl" data-k="${key}" data-v="${k}">${n}</button>`).join('')}</div></div>`;
      const sw = (label, key, list) => `<div class="field"><span>${label}</span><div class="chips">${list.map((col) => `<button class="sw ${cl[key] === col ? 'on' : ''}" data-a="cl" data-k="${key}" data-v="${col}" style="background:${col}" aria-label="${label}"></button>`).join('')}</div></div>`;
      let ctrl = '';
      const uni = (first, more) => [...new Set(first.concat(more))];
      if (ct === 'aspect') ctrl = sw('Păr', 'hair', uni(['#3A2A24', '#1E2230', '#F2E6B8', '#C8343A', '#E8A0C8', '#ECEEF1'], D.PAL.hair)) + sw('Ochi', 'eye', uni(['#3FB37F', '#2F86E0', '#9B5DE5', '#D9463B', '#E0A030'], D.PAL.eye)) + sw('Piele', 'skin', D.PAL.skin) + words('Expresie', 'expr', D.EXPR) + words('Semne pe față', 'marks', D.MARKS);
      else if (ct === 'haine') ctrl = words('Sus', 'top', [['pulover', 'Pulover'], ['tricou', 'Tricou'], ['hanorac', 'Hanorac'], ['camasa', 'Cămașă'], ['geaca', 'Geacă'], ['trench', 'Trench'], ['kimono', 'Kimono'], ['rochie', 'Rochie']]) + words('Jos', 'bottom', [['fusta', 'Fustă'], ['lungi', 'Pantaloni'], ['blugi', 'Blugi'], ['jogger', 'Jogger'], ['cargo', 'Cargo']]) + words('Șosete', 'socks', [['lungi', 'Lungi'], ['scurte', 'Scurte'], ['nimic', 'Fără']]) + words('Încălțări', 'shoes', [['bocanci', 'Bocanci'], ['adidasi', 'Adidași'], ['hightop', 'Teniși înalți'], ['sandale', 'Sandale']]) + sw('Culoare sus', 'topColor', ['#ECE4D2', '#ECEEF1', '#1B1E26', '#7A2E35', '#2F5D4A', '#E8A0C8']) + sw('Culoare jos', 'bottomColor', ['#3A4152', '#1B1E26', '#3B5B8C', '#7A2E35', '#ECE4D2']);
      else ctrl = `<div class="field"><span>Accesorii</span><div class="chips">${[['casti', 'Căști'], ['ochelari', 'Ochelari'], ['soare', 'Ochelari de soare'], ['fes', 'Fes'], ['sapca', 'Șapcă'], ['bandana', 'Bandană'], ['lant', 'Lanț'], ['choker', 'Choker'], ['esarfa', 'Eșarfă'], ['geanta', 'Geantă'], ['bratari', 'Brățări'], ['scantei', 'Scântei']].map(([k, n]) => `<button class="chip ${(cl.acc || []).includes(k) ? 'on' : ''}" data-a="clAcc" data-v="${k}">${n}</button>`).join('')}</div></div>` + sw('Culoare accesorii', 'accColor', ['#F472B6', '#3A4152', '#C8343A', '#2F86E0', '#ECEEF1']);
      const own = s.comp.owned, P = D.COMPANION_PRICE;
      body = `<div class="card st" style="height:320px;display:flex;align-items:flex-end;justify-content:center;padding:0;overflow:hidden;border:1px solid #3A3220"><div style="position:absolute;width:280px;height:280px;border-radius:50%;background:#F5C542;opacity:.07;top:24px"></div>${A.body(S().look, { size: 0.72 })}${A.body(cl, { gender: 'f', height: 'mediu', size: 0.72 })}<span class="badge" style="color:#F5C542">MITIC · ${own ? 'deținut' : 'probezi gratis'}</span></div>
        ${seg('ct', [['aspect', 'Aspect'], ['haine', 'Haine'], ['acc', 'Accesorii']], ct, 'clTab')}<div class="st">${ctrl}</div>
        <div class="st" style="margin-top:6px">${own ? '<button class="btn" data-a="clSave">Salvează cum arată</button>' : `<button class="btn" data-a="compBuy" ${s.cry < P ? 'disabled' : ''} style="background:#F5C542">${s.cry < P ? `Deblochează · ${P} cristale (îți lipsesc ${P - s.cry})` : `Deblochează · ${P} cristale`}</button><p class="note" style="margin-top:8px;text-align:center">Cel mai scump lucru din aplicație. După ce o deblochezi, vă cunoașteți pe Strada goală și merge alături de tine tot drumul.</p>`}</div>`;
    }
    return `${backBar('Magazin', gemPill(s.cry))}
      <div class="card st" style="background:color-mix(in srgb,#7DD3FC 10%,var(--card))"><div class="row"><svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true" style="animation:floaty 3s ease-in-out infinite"><path d="M6 3h12l4 6-10 12L2 9z" fill="#7DD3FC" stroke="#0E1016" stroke-width="1.2" stroke-linejoin="round"/><path d="M2 9h20M8 9l4 12 4-12M6 3l2 6 4-6 4 6 2-6" fill="none" stroke="#0E1016" stroke-width=".8" opacity=".6"/></svg><div class="sp"><div class="h" style="font-size:28px;font-weight:700;line-height:1">${s.cry}</div><div class="note">cristale · le câștigi din taskuri</div></div></div>
      <div class="grid3" style="margin-top:12px"><div class="mini"><b style="color:#7DD3FC">+2–6</b><span>task zilnic</span></div><div class="mini"><b style="color:#7DD3FC">+10–20</b><span>task săptămânal</span></div><div class="mini"><b style="color:#7DD3FC">+25</b><span>7 zile streak</span></div></div></div>
      ${seg('sh', [['teme', 'Teme'], ['comp', 'Companion']], tab, 'shTab')}
      ${body}
      <p class="note st" style="margin-top:12px">Hainele și accesoriile pentru personajul tău le probezi și le cumperi din tab-ul Eu.</p>`;
  }
};
ACT.shTab = (el) => { ui.shopTab = el.dataset.v; A.refresh(); };
ACT.clTab = (el) => { ui.compTab = el.dataset.v; A.refresh(); };
ACT.cl = (el) => { compLook()[el.dataset.k] = el.dataset.v; A.refresh(); };
ACT.clAcc = (el) => { const cl = compLook(); cl.acc = A.toggleAcc(cl.acc, el.dataset.v); A.refresh(); };
ACT.clSave = () => { S().compT = Date.now(); S().comp.look = JSON.parse(JSON.stringify(compLook())); ui.tryComp = null; Store.save(); A.toast('Salvat'); A.refresh(); };
ACT.compBuy = (el) => {
  const s = S(); if (s.cry < D.COMPANION_PRICE) return;
  s.cry -= D.COMPANION_PRICE; s.comp.owned = true; s.compT = Date.now(); s.comp.look = JSON.parse(JSON.stringify(compLook())); ui.tryComp = null;
  Store.save(); const r = el.getBoundingClientRect(); A.burst(r.left + r.width / 2, r.top, ['#F5C542', '#F472B6', '#fff'], 70); A.vib(40);
  A.refresh(); A.invalidate();
  if (A.C().loc >= 2) { s.comp.met = true; Store.save(); setTimeout(() => A.playMeet(), 900); } else A.toast('Vă veți întâlni pe Strada goală');
};
ACT.theme = (el) => {
  const s = S(), k = el.dataset.v, t = D.THEMES[k];
  if (s.owned[k]) { s.theme = k; s.themeT = Date.now(); Store.save(); A.applyTheme(); A.refresh(); return; }
  if (ui.themeTry === k) {
    if (s.cry < t.p) { A.toast(`Îți lipsesc ${t.p - s.cry} cristale`); return; }
    s.cry -= t.p; s.owned[k] = 1; s.theme = k; s.themeT = Date.now(); ui.themeTry = null; Store.save(); A.applyTheme(); A.refresh(); const r = el.getBoundingClientRect(); A.burst(r.left + r.width / 2, r.top + 30, [t.v[6], '#fff'], 40); A.toast(`Tema ${t.n} e a ta`); return;
  }
  ui.themeTry = k; const prev = s.theme; s.theme = k; A.applyTheme(); s.theme = prev;
  A.toast(`Probezi ${t.n} · apasă din nou ca s-o cumperi (${t.p})`);
  clearTimeout(ui.themeT); ui.themeT = setTimeout(() => { if (ui.themeTry === k) { ui.themeTry = null; A.applyTheme(); } }, 6000);
};

/* ================= EMOTIONS ================= */
V.emo = {
  noTab: true, tab: 'home',
  html() {
    const s = S(), t = today(), m = (s.days[t] || {}).mood || {}, sl = slot();
    const curE = ui.emoPick || (m[sl] && m[sl].e) || 'Neutru';
    const E = D.EMO.find((x) => x.name === curE) || D.EMO[7];
    const slots = ['m', 'p', 's'].map((k) => `<div class="mini" style="flex:1;${k === sl ? 'background:var(--text);color:var(--ink)' : ''}"><span style="${k === sl ? 'color:var(--ink);opacity:.7' : ''}">${SLOTN[k]}${k === sl ? ' · acum' : ''}</span><b style="font-size:13px;font-family:Inter;${m[k] && k !== sl ? 'color:' + ((D.EMO.find((x) => x.name === m[k].e) || {}).color || 'inherit') : ''}">${m[k] ? esc(m[k].e) : k === sl ? 'alege' : '—'}</b></div>`).join('');
    const c = A.C(); const asleep = c.jdays < 3;
    let body;
    if (ui.emoTab === 'write') {
      const an = ui.emoAn;
      body = `<div class="field st"><span>Scrie liber cum te simți (text sau emoji)</span><textarea class="in" data-in="emoText" maxlength="400" placeholder="ex: Am dormit prost, dar am fost la sală, mâine am examen">${esc(ui.emoText || '')}</textarea></div>
        <button class="btn ghost st" data-a="emoAnalyze" ${Store.sample ? '' : 'disabled'}>${ui.emoBusy ? '<i class="spinner"></i> Analizez…' : 'Analizează cu AI'}</button>
        ${!Store.sample ? '<p class="note" style="margin-top:6px">Analiza AI merge doar în varianta din Claude. Alege din listă.</p>' : ''}
        ${an ? `<div class="card st" style="margin-top:12px"><div class="cap acc">Analiza AI</div>${an.mix.map((x) => { const e = D.EMO.find((y) => y.name === x.e) || D.EMO[7]; return `<div class="row" style="margin-top:8px"><span style="width:70px;font-size:13px;font-weight:600">${esc(x.e)}</span><div class="bar sp"><i style="width:${x.p}%;background:${e.color}"></i></div><span class="muted" style="width:38px;text-align:right;font-size:12px">${x.p}%</span></div>`; }).join('')}<p class="note" style="margin-top:8px">${esc(an.why || '')}</p></div>` : ''}`;
    } else {
      body = `<div class="grid4 st">${D.EMO.map((e) => `<button class="item ${curE === e.name ? 'on' : ''}" data-a="emoPick" data-v="${e.name}" style="border-color:${curE === e.name ? e.color : 'transparent'}"><i style="width:11px;height:11px;border-radius:6px;background:${e.color}"></i><b>${e.name}</b></button>`).join('')}</div>`;
    }
    return `${backBar('Cum te simți?')}
      <div class="row st" style="gap:8px;margin-bottom:12px">${slots}</div>
      <div class="card st" style="height:220px;display:flex;align-items:center;justify-content:center;overflow:hidden"><div style="position:absolute;width:190px;height:190px;border-radius:50%;background:${E.color};opacity:.16;transition:background .4s"></div><div style="width:190px;height:190px;position:relative;animation:floaty 3s ease-in-out infinite;${asleep ? 'filter:grayscale(.6) brightness(.8)' : ''}">${A.face(asleep ? 'Calm' : curE)}</div><span class="badge" style="color:${E.color}">${asleep ? 'Personajul încă doarme · emoțiile se salvează' : esc(ui.emoAn && ui.emoTab === 'write' ? ui.emoAn.mix.map((x) => x.e).slice(0, 2).join(' + ') : curE)}</span></div>
      ${seg('emo', [['write', 'Scrie liber'], ['pick', 'Alege din listă']], ui.emoTab, 'emoTab')}
      ${body}
      <button class="btn st" data-a="emoSave" style="margin-top:14px">Salvează pentru ${SLOTN[sl].toLowerCase()}</button>`;
  }
};
ACT.emoTab = (el) => { ui.emoTab = el.dataset.v; A.refresh(); };
ACT.emoPick = (el) => { ui.emoPick = el.dataset.v; ui.emoAn = null; A.refresh(); };
ACT.emoText = (el) => { ui.emoText = el.value; };
ACT.emoAnalyze = async () => {
  const txt = (ui.emoText || '').trim(); if (!txt || !Store.sample) { A.toast('Scrie mai întâi cum te simți'); return; }
  ui.emoBusy = true; A.refresh();
  try {
    const names = D.EMO.map((e) => e.name).join(', ');
    const r = await Store.sample.json(`Analizează ce emoții exprimă textul de mai jos (poate conține emoji). Alege 1-3 emoții DOAR din lista: ${names}. Procentele însumează 100. Răspunde doar JSON: {"mix":[{"e":"Nume","p":numar}], "why":"o propoziție scurtă în română, la persoana a doua, caldă și concretă"}.\n\nText: """${txt.slice(0, 400)}"""`, { modelTier: 'quick' });
    const mix = (r && Array.isArray(r.mix) ? r.mix : []).filter((x) => D.EMO.some((e) => e.name === x.e)).slice(0, 3).map((x) => ({ e: x.e, p: Math.max(1, Math.min(100, Math.round(+x.p || 0))) }));
    ui.emoAn = mix.length ? { mix, why: String(r.why || '').slice(0, 220) } : null; ui.emoPick = mix.length ? mix[0].e : ui.emoPick;
    if (!mix.length) A.toast('Nu am putut înțelege. Încearcă altfel.');
  } catch (e) { A.toast(e && e.code === 'rate_limited' ? 'Prea multe cereri. Încearcă puțin mai târziu.' : 'Analiza nu a mers acum.'); }
  ui.emoBusy = false; A.refresh();
};
ACT.emoSave = () => {
  const s = S(), t = today(), sl = slot();
  const e = ui.emoTab === 'write' && ui.emoAn ? ui.emoAn.mix[0].e : (ui.emoPick || 'Neutru');
  s.days[t] = s.days[t] || {}; s.days[t].mood = s.days[t].mood || {};
  s.days[t].mood[sl] = { e, mix: ui.emoTab === 'write' && ui.emoAn ? ui.emoAn.mix : null, txt: ui.emoTab === 'write' ? (ui.emoText || '').slice(0, 400) : '' };
  Store.save(t); ui.emoAn = null; ui.emoText = ''; ui.emoPick = null; A.toast('Salvat · ' + e); A.back();
};

/* ================= COACH ================= */
V.coach = {
  noTab: true,
  html() {
    const s = S(); const chat = ui.chat || (ui.chat = (s.chat || []).slice(-20));
    const m = moodNow();
    return `${backBar('Coach', `<div class="avatar" style="width:44px;height:44px">${A.face(m ? m.e : 'Motivat')}</div>`)}
      ${!Store.sample ? '<div class="banner st">Coach-ul AI merge doar în varianta din Claude.</div>' : ''}
      <div class="row st" style="gap:6px;flex-wrap:wrap;margin-bottom:12px">${[['week', 'Recenzia săptămânii'], ['habits', 'Recomandă-mi obiceiuri'], ['plan', 'Fă-mi un plan pentru mâine'], ['weak', 'Unde stau cel mai prost?']].map(([k, n]) => `<button class="chip" data-a="coachQ" data-v="${k}">${n}</button>`).join('')}</div>
      <div id="chat" class="st">${chat.length ? chat.map((x) => `<div class="msg ${x.r === 'u' ? 'me' : 'ai'}">${esc(x.t)}</div>`).join('') : '<div class="empty">Întreabă-mă orice despre obiceiurile tale, cum să crești într-o categorie sau cum să-ți organizezi ziua.</div>'}${ui.coachBusy ? `<div class="msg ai" id="stream">${esc(ui.stream || '…')}</div>` : ''}</div>
      <div class="row st" style="gap:8px;position:sticky;bottom:12px;margin-top:12px"><label for="ask" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Întreabă coach-ul</label><input id="ask" class="in" data-in="askIn" placeholder="Întreabă orice…" value="${esc(ui.ask || '')}" style="border-radius:25px"><button class="ib" data-a="coachSend" aria-label="Trimite" style="width:50px;height:50px;background:var(--accent);color:var(--ink);flex:none">${icon('send')}</button></div>`;
  },
  mounted(el) { const ch = el.querySelector('#chat'); if (ch) el.scrollTop = el.scrollHeight; const inp = el.querySelector('#ask'); if (inp) inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); ACT.coachSend(); } }; }
};
ACT.askIn = (el) => { ui.ask = el.value; };
const QS = { week: 'Fă-mi recenzia săptămânii: ce a mers, ce nu și un singur lucru concret de schimbat săptămâna viitoare.', habits: 'Recomandă-mi 3 obiceiuri noi, câte unul pentru categoriile mele cele mai slabe, cu dificultate și dacă să fie zilnic sau săptămânal.', plan: 'Fă-mi un plan simplu pentru mâine, pe ore, folosind taskurile mele.', weak: 'În ce categorie stau cel mai prost și ce să fac concret ca să urc?' };
ACT.coachQ = (el) => { ui.ask = QS[el.dataset.v]; ACT.coachSend(); };
function context() {
  const s = S(), c = A.C(), t = today();
  const tasks = s.tasks.filter((x) => !x.arch).map((x) => `- ${x.name} (${catOf(x.cat).n}, ${x.freq === 'zi' ? 'zilnic' : 'săptămânal'}, ${x.freq === 'zi' ? (A.taskDone(x.id, t) ? 'făcut azi' : 'nefăcut azi') : (A.weekDone(x.id, t) ? 'făcut săptămâna asta' : 'nefăcut săptămâna asta')})`).join('\n');
  const last7 = []; for (let i = 6; i >= 0; i--) { const k = addDays(t, -i); last7.push(`${k}: ${c.dayPts[k] || 0} pct`); }
  const moods = []; for (let i = 6; i >= 0; i--) { const m = (s.days[addDays(t, -i)] || {}).mood; if (m) moods.push(Object.values(m).map((x) => x.e).join('/')); }
  return `Ești coach-ul din aplicația Ascend (self-improvement gamificat). ${A.lang === 'en' ? 'Reply in English, speaking directly to the user,' : 'Vorbești în română, la persoana a doua,'} cald, direct, concret și scurt (max 120 de cuvinte, fără titluri mari). Nu dai sfaturi medicale; pentru probleme serioase recomanzi un specialist.
Utilizator: ${s.name || 'utilizatorul'}. Progres față de ziua 1: ${A.fmtPct(c.pct)}. Rank: ${c.overall.name}. Streak: ${c.streak} zile. Focus: ${c.focus}%. ${c.lvl ? `E pe o cale greșită, nivel ${c.lvl}.` : ''}
Categorii (rating/1000): ${c.cats.map((x) => `${x.n} ${x.r}`).join(', ')}.
Taskuri:\n${tasks || '(niciunul)'}
Ultimele 7 zile: ${last7.join('; ')}.
Stări recente: ${moods.join(', ') || 'nenotate'}.`;
}
ACT.coachSend = async () => {
  const q = (ui.ask || '').trim(); if (!q || ui.coachBusy) return;
  if (!Store.sample) { A.toast('Coach-ul AI nu e disponibil aici'); return; }
  const s = S(); ui.chat = ui.chat || []; ui.chat.push({ r: 'u', t: q }); ui.ask = ''; ui.coachBusy = true; ui.stream = '';
  A.refresh();
  const msgs = [{ role: 'user', content: context() + '\n\nÎncepe conversația.' }, { role: 'assistant', content: 'Sunt aici. Cu ce te ajut?' }].concat(ui.chat.slice(-12).map((x) => ({ role: x.r === 'u' ? 'user' : 'assistant', content: x.t })));
  try {
    const r = await Store.sample(msgs, { cache: false, onText: ({ text }) => { ui.stream = text; const st = document.getElementById('stream'); if (st) { st.textContent = text; const v = st.closest('.view'); if (v) v.scrollTop = v.scrollHeight; } } });
    ui.chat.push({ r: 'a', t: (r && r.text) || ui.stream || '…' });
  } catch (e) { ui.chat.push({ r: 'a', t: e && e.code === 'rate_limited' ? 'Am primit prea multe întrebări deodată. Mai încearcă puțin mai târziu.' : e && e.code === 'not_granted' ? 'Coach-ul are nevoie de permisiune ca să răspundă.' : 'Nu am putut răspunde acum.' }); }
  ui.coachBusy = false; s.chat = ui.chat.slice(-20); Store.save(); A.refresh();
};

/* ================= FRIENDS ================= */
const names = {};
async function resolveNames(ids) { if (!Store.user || !Store.user.profiles || !ids.length) return; try { const ps = await Store.user.profiles(ids); let ch = false; for (const id of ids) { const n = (ps[id] && ps[id].name) || ''; if (n && names[id] !== n) { names[id] = n; ch = true; } } if (ch && A.cur().v === 'friends') A.refresh(); } catch (e) { /* none */ } }
const nm = (id) => id === Store.id ? 'Tu' : (names[id] || 'Prieten');
const mini = (look) => `<svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="19" fill="var(--card2)"/><path d="M8 24Q8 8 19 8Q30 8 30 24Q26 16 19 16Q12 16 8 24Z" fill="${/^#[0-9a-f]{6}$/i.test(look && look.hair) ? look.hair : '#1E2230'}"/><path d="M11 20Q11 31 19 33Q27 31 27 20Q19 14 11 20Z" fill="${/^#[0-9a-f]{6}$/i.test(look && look.skin) ? look.skin : '#F6E7DA'}"/><circle cx="15.5" cy="23" r="1.6" fill="#14151A"/><circle cx="22.5" cy="23" r="1.6" fill="#14151A"/></svg>`;
V.friends = {
  noTab: true,
  html() {
    const s = S();
    if (Store.mode !== 'db') return `${backBar('Prieteni')}<div class="card st"><b>Prietenii apar când aplicația e deschisă din Claude</b><p class="note" style="margin-top:6px">Clasamentul, activitatea și provocările folosesc profilurile salvate ale celor care deschid același link al aplicației. Aici datele se salvează doar în acest browser.</p></div>`;
    const fr = Store.friends.filter((f) => f && typeof f === 'object');
    resolveNames(fr.map((f) => f.id).filter((id) => !names[id] && id !== Store.id));
    const tab = ui.friendsTab;
    let body = '';
    if (tab === 'rank') {
      const list = fr.slice().sort((a, b) => (+b.week || 0) - (+a.week || 0));
      body = list.length ? list.map((f, i) => { const rk = A.rankOf(Math.max(0, Math.min(1000, +f.rank || 0))); const me = f.id === Store.id; return `<div class="row st" style="background:${me ? 'color-mix(in srgb,var(--accent) 10%,var(--card))' : 'var(--card)'};border:1px solid ${me ? 'var(--accent)' : 'transparent'};border-radius:16px;padding:9px 12px;margin-bottom:8px"><b class="h" style="width:20px;color:${i === 0 ? '#F5C542' : 'var(--muted)'}">${i + 1}</b>${mini(f.look)}<div class="sp"><div class="row" style="gap:6px"><b style="font-size:14px">${esc(nm(f.id))}</b><span style="font-size:11px;font-weight:700;color:${rk.c}">${rk.name}</span></div><div class="muted" style="font-size:11.5px">${+f.week || 0} pct săptămâna asta</div></div><div style="text-align:right"><b class="h" style="color:${(+f.pct || 0) >= 0 ? 'var(--accent)' : '#FF6B6B'}">${A.fmtPct(+f.pct || 0)}</b><div class="muted" style="font-size:11px">${+f.streak || 0} zile</div></div></div>`; }).join('') : '<div class="empty st">Încă nu e nimeni aici. Trimite link-ul aplicației prietenilor.</div>';
      body = `<div class="row muted st" style="font-size:12px;margin-bottom:8px"><span class="sp">Clasamentul săptămânii</span><span>se resetează luni</span></div>` + body;
    } else if (tab === 'feed') {
      const acts = []; fr.forEach((f) => (Array.isArray(f.acts) ? f.acts : []).forEach((a) => { if (a && a.id) acts.push(Object.assign({ who: f.id }, a)); }));
      acts.sort((a, b) => (+b.t || 0) - (+a.t || 0));
      body = acts.slice(0, 30).map((a) => { const key = a.who + ':' + a.id; const cnt = fr.filter((f) => f.resp && f.resp[key]).length; const on = !!s.resp[key]; const ct = catOf(a.cat); return `<div class="row st" style="background:var(--card);border-radius:16px;padding:10px 12px;margin-bottom:8px;align-items:center">${mini((fr.find((f) => f.id === a.who) || {}).look)}<div class="sp"><div style="font-size:13.5px;line-height:1.35"><b>${esc(nm(a.who))}</b> ${esc(String(a.txt || '').slice(0, 120))}</div><div style="font-size:11px;color:${ct.c}">${ct.n} · ${ago(+a.t)}</div></div>${a.who === Store.id ? `<span class="muted" style="font-size:12px">${cnt} ${icon('heart').replace('<svg ', '<svg width="13" height="13" ')}</span>` : `<button class="chip ${on ? 'on' : ''}" data-a="resp" data-k="${esc(key)}" aria-label="Respect">${icon('heart').replace('<svg ', '<svg width="14" height="14" ')}${cnt}</button>`}</div>`; }).join('') || '<div class="empty st">Activitatea prietenilor apare aici.</div>';
    } else {
      const mine = s.ch.map((ch) => { const other = fr.find((f) => f.id === ch.with); const och = other && Array.isArray(other.ch) ? other.ch.find((x) => x.id === ch.id) : null; const me = A.chProgress(ch), them = och ? +och.me || 0 : null; const days = A.ddiff(ch.from, ch.to) + 1; const left = A.ddiff(today(), ch.to); return `<div class="card st"><div class="row"><b class="sp">${esc(ch.title)}</b><span class="muted" style="font-size:11px">${left >= 0 ? `încă ${left + 1} zile` : 'încheiată'}</span></div><div class="row" style="margin-top:8px"><span style="width:52px;font-size:12px" class="muted">Tu</span><div class="bar sp"><i style="width:${100 * me / days}%"></i></div><b style="width:40px;text-align:right;font-size:12px">${me}/${days}</b></div><div class="row" style="margin-top:6px"><span style="width:52px;font-size:12px" class="muted">${esc(nm(ch.with))}</span><div class="bar sp"><i style="width:${them == null ? 0 : 100 * them / days}%;background:#7DD3FC"></i></div><b style="width:40px;text-align:right;font-size:12px">${them == null ? 'așteaptă' : them + '/' + days}</b></div><div class="note" style="margin-top:6px">Câștigătorul primește 100 de cristale.</div></div>`; }).join('');
      const invites = []; fr.forEach((f) => (Array.isArray(f.ch) ? f.ch : []).forEach((x) => { if (x && x.with === Store.id && !s.ch.some((y) => y.id === x.id)) invites.push(Object.assign({ from: f.id }, x)); }));
      body = invites.map((x) => `<div class="card st" style="border:1px solid var(--accent)"><b>${esc(nm(x.from))} te provoacă</b><div class="note">${esc(String(x.title || '').slice(0, 80))}</div><button class="btn" data-a="chAccept" data-id="${esc(x.id)}" data-from="${esc(x.from)}" style="margin-top:10px">Acceptă provocarea</button></div>`).join('') + (mine || '<div class="empty st">Nicio provocare activă.</div>') + `<button class="btn ghost st" data-a="chNew" style="margin-top:8px">+ Provoacă un prieten</button>`;
    }
    return `${backBar('Prieteni')}
      <div class="card st row"><div class="sp"><div class="lbl">Cum îi inviți</div><div style="font-size:13.5px;margin-top:2px">Trimite-le link-ul aplicației. Când o deschid, apar aici.</div></div><button class="chip ${s.vis ? 'on' : ''}" data-a="vis">${s.vis ? 'Vizibil' : 'Ascuns'}</button></div>
      ${seg('fr', [['rank', 'Clasament'], ['feed', 'Activitate'], ['ch', 'Provocări']], tab, 'frTab')}${body}`;
  }
};
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'acum' : m < 60 ? `acum ${m} min` : m < 1440 ? `acum ${Math.round(m / 60)} h` : `acum ${Math.round(m / 1440)} zile`; };
ACT.frTab = (el) => { ui.friendsTab = el.dataset.v; A.refresh(); };
ACT.vis = () => { S().vis = !S().vis; Store.save(); A.refresh(); A.toast(S().vis ? 'Prietenii te pot vedea' : 'Ești ascuns pentru prieteni'); };
ACT.resp = (el) => { const s = S(), k = el.dataset.k; if (s.resp[k]) delete s.resp[k]; else s.resp[k] = 1; const keys = Object.keys(s.resp); if (keys.length > 200) delete s.resp[keys[0]]; Store.save(); A.vib(10); A.refresh(); };
ACT.chNew = () => {
  const fr = Store.friends.filter((f) => f.id !== Store.id);
  if (!fr.length) { A.toast('Nu ai încă prieteni în aplicație'); return; }
  ui.chDraft = ui.chDraft || { with: fr[0].id, cat: 'fizic', days: 7 };
  const html = () => { const d = ui.chDraft; return `<h2>Provocare nouă</h2><div class="field" style="margin-top:12px"><span>Pe cine provoci</span><div class="chips">${fr.map((f) => `<button class="chip ${d.with === f.id ? 'on' : ''}" data-a="chSet" data-k="with" data-v="${esc(f.id)}">${esc(nm(f.id))}</button>`).join('')}</div></div><div class="field"><span>Categoria</span><div class="chips">${D.CATS.map((c) => `<button class="chip ${d.cat === c.k ? 'on' : ''}" data-a="chSet" data-k="cat" data-v="${c.k}">${c.n}</button>`).join('')}</div></div><div class="field"><span>Durata</span><div class="chips">${[7, 14, 30].map((n) => `<button class="chip ${d.days === n ? 'on' : ''}" data-a="chSet" data-k="days" data-v="${n}">${n} zile</button>`).join('')}</div></div><p class="note">Câștigă cine are mai multe zile cu cel puțin un task de ${catOf(d.cat).n}.</p><button class="btn" data-a="chSave" style="margin-top:10px">Trimite provocarea</button>`; };
  ui.chHtml = html; A.openSheet(html());
};
ACT.chSet = (el) => { const k = el.dataset.k; ui.chDraft[k] = k === 'days' ? +el.dataset.v : el.dataset.v; A.reSheet(ui.chHtml()); };
ACT.chSave = () => { const d = ui.chDraft, t = today(); S().ch.push({ id: A.uid(), with: d.with, cat: d.cat, title: `${d.days} zile de ${catOf(d.cat).n}`, from: t, to: addDays(t, d.days - 1) }); Store.save(); A.closeSheet(); A.toast('Provocare trimisă'); A.refresh(); };
ACT.chAccept = (el) => { const f = Store.friends.find((x) => x.id === el.dataset.from); const x = f && f.ch.find((y) => y.id === el.dataset.id); if (!x) return; S().ch.push({ id: x.id, with: f.id, cat: CAT[x.cat] ? x.cat : 'fizic', title: String(x.title || '').slice(0, 60), from: x.from, to: x.to }); Store.save(); A.toast('Provocare acceptată'); A.refresh(); };

/* ================= SETTINGS ================= */
V.settings = {
  noTab: true,
  html() {
    const s = S(), t = today();
    const p = s.pause && s.pause.to >= t ? s.pause : null;
    return `${backBar('Setări')}
      ${Store.mode === 'local' && !window.ASCEND_STANDALONE ? '<div class="banner st">Aici datele se salvează doar în acest browser. Deschide aplicația din Claude ca să se salveze în contul tău.</div>' : Store.mode === 'fail' ? '<div class="banner st">Nu am putut încărca datele din cont. Modificările de acum nu se salvează. Redeschide aplicația.</div>' : ''}
      ${A.syncCard ? A.syncCard() : ''}<div class="card st"><div class="field" style="margin:0"><span>Numele tău</span><input class="in" data-in="setName" value="${esc(s.name)}" maxlength="24"></div></div>
      <div class="card st"><b>${A.lang === 'en' ? 'Language' : 'Limba aplicației'}</b><div class="chips" style="margin-top:10px"><button class="chip ${A.lang !== 'en' ? 'on' : ''}" data-a="setLang" data-v="ro">🇷🇴 Română</button><button class="chip ${A.lang === 'en' ? 'on' : ''}" data-a="setLang" data-v="en">🇬🇧 English</button></div></div>
      <div class="card st"><b>Temă</b><div class="chips" style="margin-top:10px">${Object.entries(D.THEMES).filter(([k]) => s.owned[k]).map(([k, th]) => `<button class="chip ${s.theme === k ? 'on' : ''}" data-a="setTheme" data-v="${k}"><i style="width:12px;height:12px;border-radius:6px;background:${th.v[6]}"></i>${th.n}</button>`).join('')}</div><button class="chip" data-a="goShop" style="margin-top:10px">Mai multe teme în magazin</button></div>
      <div class="card st"><b>Pauză medicală</b><p class="note" style="margin:4px 0 10px">Dacă ești bolnav, streak-ul și drumul îngheață. Nu pierzi nimic.</p>${p ? `<div class="mini" style="margin-bottom:8px">Pauză activă până la <b style="display:inline;font-size:14px">${esc(A.niceDate(p.to))}</b></div><div class="grid2"><button class="btn ghost" data-a="pauseExt">Prelungește 7 zile</button><button class="btn ghost" data-a="pauseEnd">Mă simt bine</button></div>` : `<div class="grid2"><button class="btn ghost" data-a="pauseStart" data-v="3">3 zile</button><button class="btn ghost" data-a="pauseStart" data-v="7">7 zile</button></div>`}<p class="note" style="margin-top:8px">Freeze-uri automate: ${A.freezesLeft()} din 2 rămase luna asta (se folosesc singure dacă ratezi o zi).</p></div>
      <div class="card st"><b>Aplicație pe calculator</b><p class="note" style="margin:4px 0 10px">Instalată din aplicația Claude pentru desktop, are fereastra ei și îți trimite mesajul de dimineață ca notificare.</p><div id="inst"><button class="btn ghost" disabled>Se verifică…</button></div></div>
      <div class="card st"><b>Date</b><p class="note" style="margin:4px 0 10px">Început: ${s.start ? esc(A.niceDate(s.start)) : '—'} · ${s.tasks.filter((x) => !x.arch).length} taskuri active.</p>${window.ASCEND_STANDALONE ? `<p class="note" style="margin:0 0 10px">Datele stau doar pe acest telefon. Fișierul de sincronizare e și backup-ul tău: dacă schimbi telefonul sau ștergi aplicația, îl imporți și îți revine tot progresul.</p><button class="btn" data-a="syncOut" style="margin-bottom:8px">Fă backup acum</button>` : ''}<button class="btn ghost" data-a="reset" style="color:#FF6B6B">${ui.resetC ? 'Apasă din nou: șterge tot progresul' : 'Ia-o de la capăt'}</button></div>
      ${A.tradeSettings ? A.tradeSettings() : ''}<button class="note st" data-a="secret" style="display:block;width:100%;text-align:center;margin-top:10px;background:none;-webkit-tap-highlight-color:transparent">Ascend · procentul crește puțin în fiecare zi bună</button>`;
  },
  async mounted(el) {
    const box = el.querySelector('#inst'); const d = Store.desktop; if (window.ASCEND_STANDALONE) { el.querySelector('#inst').closest('.card').remove(); return; }
    if (d && d.notification) { box.innerHTML = '<div class="mini">Rulezi aplicația instalată. Mesajul de dimineață vine la 08:30.</div>'; return; }
    let st = 'unavailable'; try { st = d && d.install ? await d.install.state() : 'unavailable'; } catch (e) { /* none */ }
    if (!el.isConnected) return;
    box.innerHTML = st === 'available' ? '<button class="btn" data-a="install">Instalează ca aplicație</button>' : st === 'installed' ? '<button class="btn ghost" data-a="openApp">Deschide aplicația instalată</button>' : '<div class="note">Instalarea se face din aplicația Claude pentru desktop (meniul artifactului › Install as app). Pe telefon o deschizi din aplicația Claude.</div>';
  }
};
ACT.setLang = (el) => { if (el.dataset.v === A.lang) return; A.toast(el.dataset.v === 'en' ? 'Switching to English…' : 'Trec pe română…'); A.setLang(el.dataset.v); };
ACT.setName = (el) => { S().name = el.value.slice(0, 24); Store.save(); };
ACT.setTheme = (el) => { S().theme = el.dataset.v; S().themeT = Date.now(); Store.save(); A.applyTheme(); A.refresh(); };
ACT.goShop = () => { ui.shopTab = 'teme'; A.open('shop'); };
ACT.pauseStart = (el) => { const t = today(); S().pause = { from: t, to: addDays(t, +el.dataset.v - 1) }; Store.save(); A.invalidate(); A.refresh(); A.toast('Pauză pornită. Însănătoșire grabnică!'); };
ACT.pauseExt = () => { const p = S().pause; p.to = addDays(p.to, 7); Store.save(); A.invalidate(); A.refresh(); A.toast('Pauză prelungită cu 7 zile'); };
ACT.pauseEnd = () => { const p = S().pause; p.to = addDays(today(), -1); if (p.to < p.from) S().pause = null; Store.save(); A.invalidate(); A.refresh(); A.toast('Bine ai revenit!'); };
ACT.install = async () => { try { const r = await Store.desktop.install.request(); if (r === 'installed') A.toast('Se instalează…'); } catch (e) { A.toast('Instalarea nu a mers.'); } };
ACT.openApp = async () => { try { await Store.desktop.install.open(); } catch (e) { /* no */ } };
ACT.reset = async () => {
  if (!ui.resetC) { ui.resetC = true; A.refresh(); setTimeout(() => { ui.resetC = false; }, 5000); return; }
  const old = Object.keys(S().days);
  if (Store.mode === 'db') { for (const k of old) { try { await Store.col().doc('d-' + k).delete(); } catch (e) { /* skip */ } } }
  A.STATE.set(A.DEF()); Store.save(); A.invalidate(); A.applyTheme(); ui.resetC = false; ui.tryLook = null; ui.chat = null;
  A.go('onboard', {}, { reset: true });
};
})();
