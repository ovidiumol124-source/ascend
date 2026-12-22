/* Ascend — mod trading ascuns */
(() => {
'use strict';
const A = window.A, V = A.V, ACT = A.ACT, Store = A.Store;
const { esc, today, addDays, wkStart } = A, icon = A.icon;
const S = () => A.S();
const CHECK0 = [
  'Sunt calm: nu sunt nervos și nu vreau să recuperez o pierdere',
  'Am mai puțin de 2 tranzacții și mai puțin de 2 pierderi azi',
  'Văd un range de acumulare clar',
  'Break of structure confirmat, nu e liquidity sweep',
  'Delta e puternică în direcția breakului',
  'Locația pe volume profile e bună (zonă subțire / marginea zonei)',
  'Stopul e pus logic, nu „confortabil”',
  'Știu unde ies și accept pierderea dinainte'
];
const EXITS = [['target', 'Target atins'], ['stop', 'Stop loss'], ['plan', 'Manual, după plan'], ['mutat', 'Stop mutat pe profit'], ['frica', 'Manual, de frică']];
const T = () => { const s = S(); if (!s.trade || typeof s.trade !== 'object') s.trade = {}; const t = s.trade; t.trades = Array.isArray(t.trades) ? t.trades : []; t.check = Array.isArray(t.check) && t.check.length ? t.check : CHECK0.slice(); t.goal = +t.goal || 400; t.maxT = +t.maxT || 2; t.maxL = +t.maxL || 2; return t; };
const money = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('ro-RO');
const col = (v) => v > 0 ? 'var(--accent)' : v < 0 ? '#FF6B6B' : 'var(--muted)';
const ui = { tab: 'cal' };
const dayStats = (k) => { const ts = T().trades.filter((x) => x.day === k && !x.open); const all = T().trades.filter((x) => x.day === k); return { n: all.reduce((a, x) => a + (x.sum ? (+x.cnt || 0) : 1), 0), loss: ts.reduce((a, x) => a + (x.sum ? (+x.cnt || 0) - (+x.wins || 0) : x.pnl < 0 ? 1 : 0), 0), pnl: ts.reduce((a, x) => a + (+x.pnl || 0), 0) }; };

/* ---------- deblocare ascunsă: 7 atingeri pe textul de jos din Setări ---------- */
let taps = 0, tapT = 0;
ACT.secret = () => {
  const t = T(); const now = Date.now(); if (now - tapT > 1500) taps = 0; tapT = now; taps++;
  if (t.unlocked) { if (taps === 3) A.toast('Modul trader e deja deblocat'); return; }
  if (taps >= 4 && taps < 7) A.toast(`Încă ${7 - taps}…`);
  if (taps >= 7) { taps = 0; t.unlocked = true; Store.save(); A.vib(30); A.toast('Ai deblocat modul trader'); A.refresh(); }
};
A.tradeSettings = () => {
  const t = T(); if (!t.unlocked) return '';
  return `<div class="card st"><div class="row"><div class="sp"><b>Mod trading</b><div class="note">Ecran secret pentru tranzacții: checklist A+, reguli pe zi și jurnal. Apare ca iconiță pe Acasă doar când e pornit.</div></div><button class="chip ${t.on ? 'on' : ''}" data-a="tradeOn">${t.on ? 'Pornit' : 'Oprit'}</button></div>${t.on ? '<button class="btn ghost" data-a="open" data-v="trade" style="margin-top:10px">Deschide ecranul de trading</button>' : ''}<button class="chip" data-a="tradeHide" style="margin-top:10px">Ascunde complet funcția</button></div>`;
};
ACT.tradeOn = () => { const t = T(); t.on = !t.on; Store.save(); A.refresh(); };
ACT.tradeHide = () => { const t = T(); t.on = false; t.unlocked = false; Store.save(); A.toast('Ascuns. Datele de trading rămân salvate.'); A.refresh(); };
A.tradeHeaderBtn = () => { const t = S().trade; return t && t.unlocked && t.on ? `<button class="ib" data-a="open" data-v="trade" aria-label="Trading">${icon('stats')}</button>` : ''; };

/* ---------- ecranul ---------- */
V.trade = {
  noTab: true,
  mounted(el) { A.tradeCalMount(el); },
  html() {
    const t = T(), k = today(), d = dayStats(k);
    const open = t.trades.find((x) => x.open);
    const stopN = d.n >= t.maxT, stopL = d.loss >= t.maxL, blocked = stopN || stopL;
    const wk = wkStart(k); let wPnl = 0; for (let i = 0; i < 7; i++) wPnl += dayStats(addDays(wk, i)).pnl;
    const goalPct = Math.max(0, Math.min(100, 100 * d.pnl / t.goal));
    let head = `<div class="back st"><button class="ib" data-a="back" aria-label="Înapoi">${icon('back')}</button><h1>Trading</h1><span class="sp"></span><button class="ib" data-a="tSetOpen" aria-label="Reguli">${icon('gear')}</button></div>
      ${A.tradePctCard()}
      <div class="card st" style="${blocked ? 'background:#2A1416;border:1px solid #FF6B6B' : ''}"><div class="row"><div class="sp"><div class="cap" style="${blocked ? 'color:#FF6B6B' : ''}">${blocked ? 'Stop pe azi' : 'Azi'}</div><div class="h" style="font-size:30px;font-weight:700;color:${col(d.pnl)}">${money(d.pnl)}</div></div><div style="text-align:right"><div class="cap">Săptămâna</div><b class="h" style="font-size:18px;color:${col(wPnl)}">${money(wPnl)}</b></div></div>
      <div class="bar" style="margin-top:10px"><i style="width:${goalPct}%"></i></div><div class="note" style="margin-top:4px">Ținta zilei: $${t.goal}</div>
      <div class="grid2" style="margin-top:12px"><div class="mini"><b style="color:${stopN ? '#FF6B6B' : 'inherit'}">${d.n}/${t.maxT}</b><span>tranzacții azi</span></div><div class="mini"><b style="color:${stopL ? '#FF6B6B' : 'inherit'}">${d.loss}/${t.maxL}</b><span>pierderi azi</span></div></div>
      ${blocked ? `<p style="margin:10px 0 0;font-size:14px">${stopL ? 'Ai atins limita de pierderi. Închide platforma, azi nu mai intri.' : 'Ai atins limita de tranzacții. Ziua de trading s-a terminat.'}</p>` : ''}</div>`;
    if (open) head += `<div class="card st" style="border:1px solid var(--accent)"><div class="cap acc">Trade deschis</div><div class="row" style="margin-top:6px"><b class="sp h" style="font-size:20px">${esc(open.inst)} · ${open.dir === 'long' ? 'Long' : 'Short'}</b><span class="muted" style="font-size:12px">${new Date(open.t).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}</span></div><div class="grid3" style="margin-top:10px"><div class="mini"><b>${esc(open.entry || '—')}</b><span>intrare</span></div><div class="mini"><b style="color:#FF6B6B">${esc(open.stop || '—')}</b><span>stop</span></div><div class="mini"><b class="acc">${esc(open.tgt || '—')}</b><span>target</span></div></div>${open.aplus ? '' : '<p class="note" style="color:#FF8A3D;margin-top:8px">Nu e un setup A+ complet.</p>'}${(open.why || []).length ? listView(open.why, 'Motive') : ''}${(open.live || []).length ? listView(open.live, 'Note pe parcurs') : ''}<p class="note" style="margin-top:8px">Ai un plan. Lasă stopul și targetul să-și facă treaba.</p><div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost" data-a="tNote" style="width:auto;padding:0 16px;flex:none">${icon('plus')} Notă</button><button class="btn sp" data-a="tClose">Închide tradeul</button></div></div>`;
    else head += `<button class="btn st" data-a="tNew" style="${blocked ? 'background:var(--card2);color:var(--muted)' : ''}">${blocked ? 'Intru oricum (încalc regula)' : 'Intru într-un trade'}</button>`;
    const tabs = A.segHtml('tr', [['cal', 'Calendar'], ['azi', 'Jurnal'], ['stat', 'Statistici']], ui.tab, 'trTab');
    let body = '';
    if (ui.tab === 'cal') body = A.tradeCal();
    else if (ui.tab === 'azi') {
      const list = t.trades.filter((x) => !x.open).slice().reverse().slice(0, 40);
      let lastDay = '';
      body = list.map((x) => { const h = x.day !== lastDay ? `<div class="cap" style="margin:14px 0 6px">${esc(A.niceDate(x.day))} · <span style="color:${col(dayStats(x.day).pnl)}">${money(dayStats(x.day).pnl)}</span></div>` : ''; lastDay = x.day; const ex = (EXITS.find((e) => e[0] === x.exit) || [, ''])[1]; return h + `<button class="mini st" data-a="tView" data-id="${x.id}" style="display:block;width:100%;text-align:left;margin-bottom:8px"><div class="row"><b class="sp" style="font-size:14px;font-family:Inter">${x.sum ? 'Rezultatul zilei · ' + x.cnt + ' trades' : esc(x.inst) + ' · ' + (x.dir === 'long' ? 'Long' : 'Short')}</b><b class="h" style="color:${col(x.pnl)}">${money(x.pnl)}</b></div><span>${x.sum ? x.wins + 'W · ' + (x.cnt - x.wins) + 'L' : esc(ex) + (x.aplus ? ' · A+' : ' · fără A+') + (x.rule ? ' · regulă încălcată' : '')}</span></button>`; }).join('') || '<div class="empty st">Jurnalul e gol. Primul trade apare aici.</div>';
    } else {
      const all = t.trades.filter((x) => !x.open); const cl = all.filter((x) => !x.sum); const n = all.reduce((a, x) => a + (x.sum ? +x.cnt || 0 : 1), 0); const nW = all.reduce((a, x) => a + (x.sum ? +x.wins || 0 : x.pnl > 0 ? 1 : 0), 0);
      const w = cl.filter((x) => x.pnl > 0), l = cl.filter((x) => x.pnl < 0);
      const tot = all.reduce((a, x) => a + (+x.pnl || 0), 0);
      const avgW = w.length ? w.reduce((a, x) => a + x.pnl, 0) / w.length : 0, avgL = l.length ? l.reduce((a, x) => a + x.pnl, 0) / l.length : 0;
      const ap = cl.filter((x) => x.aplus), apW = ap.filter((x) => x.pnl > 0).length, na = cl.filter((x) => !x.aplus), naW = na.filter((x) => x.pnl > 0).length;
      const fear = cl.filter((x) => x.exit === 'frica').length, rules = cl.filter((x) => x.rule).length;
      let eq = 0; const pts = all.map((x) => (eq += +x.pnl || 0)); const mn = Math.min(0, ...pts), mx = Math.max(0, ...pts) || 1;
      const W = 320, H = 100, X = (i) => pts.length > 1 ? i * W / (pts.length - 1) : W / 2, Y = (v) => H - 6 - (v - mn) / ((mx - mn) || 1) * (H - 12);
      const path = pts.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
      body = n ? `<div class="card st"><div class="row"><div class="sp"><div class="cap">Total</div><div class="h" style="font-size:28px;font-weight:700;color:${col(tot)}">${money(tot)}</div></div><div style="text-align:right"><div class="cap">Câștigătoare</div><b class="h" style="font-size:22px">${Math.round(100 * nW / n)}%</b></div></div>${pts.length > 1 ? `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="none" style="height:100px;margin-top:10px" role="img" aria-label="Curba contului"><line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="4 4"/><path d="${path}" fill="none" stroke="${col(tot)}" stroke-width="2.4" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1;animation:draw 1.1s var(--ease) both"/></svg>` : ''}</div>
        <div class="grid2 st"><div class="mini"><b class="acc">${money(avgW)}</b><span>câștig mediu</span></div><div class="mini"><b style="color:#FF6B6B">${money(avgL)}</b><span>pierdere medie</span></div><div class="mini"><b>${ap.length ? Math.round(100 * apW / ap.length) + '%' : '—'}</b><span>reușită cu A+ (${ap.length})</span></div><div class="mini"><b>${na.length ? Math.round(100 * naW / na.length) + '%' : '—'}</b><span>reușită fără A+ (${na.length})</span></div><div class="mini"><b style="color:${fear ? '#FF8A3D' : 'inherit'}">${fear}</b><span>ieșiri de frică</span></div><div class="mini"><b style="color:${rules ? '#FF6B6B' : 'inherit'}">${rules}</b><span>reguli încălcate</span></div></div>` : '<div class="empty st">Statisticile apar după primul trade închis.</div>';
    }
    return head + `<div style="margin-top:14px">${tabs}</div>` + body;
  }
};
ACT.trTab = (el) => { ui.tab = el.dataset.v; A.refresh(); };


/* ---------- motive / explicații cu + ---------- */
const pnlField = (o, act, label, ph, af) => `<div class="field"><span>${label}</span><div class="seg2" style="display:flex;gap:6px;margin-bottom:8px"><button class="chip ${!o.neg ? 'on' : ''}" data-a="${act}Sign" data-v="0" style="flex:1;justify-content:center;height:42px;${!o.neg ? 'background:rgba(61,220,132,.18);border-color:#3DDC84;color:#3DDC84' : ''}">＋ Câștig</button><button class="chip ${o.neg ? 'on' : ''}" data-a="${act}Sign" data-v="1" style="flex:1;justify-content:center;height:42px;${o.neg ? 'background:rgba(255,107,107,.18);border-color:#FF6B6B;color:#FF6B6B' : ''}">− Pierdere</button></div><div style="position:relative"><b style="position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:17px;color:${o.neg ? '#FF6B6B' : '#3DDC84'};pointer-events:none">${o.neg ? '−$' : '+$'}</b><input class="in" inputmode="decimal" data-in="${act}In" data-k="pnl" value="${esc(String(o.pnl || '').replace('-', ''))}" placeholder="${ph}" style="padding-left:44px" ${af ? 'autofocus' : ''}></div></div>`;
const pnlVal = (o) => { const raw = String(o.pnl || ''); const v = parseFloat(raw.replace(',', '.').replace(/[^\d.]/g, '')); if (!isFinite(v)) return NaN; return (o.neg || raw.trim().startsWith('-')) && v !== 0 ? -Math.abs(v) : Math.abs(v); };
const pnlSign = (o, el, redraw) => { const box = el.closest('.sheet'); const inp = box && box.querySelector('input[data-k=pnl]'); if (inp) o.pnl = inp.value; o.neg = el.dataset.v === '1'; o.pnl = String(o.pnl || '').replace('-', ''); redraw(); };
const listEd = (arr, key, label, ph, add) => `<div class="field"><span>${label}</span>${arr.map((v, i) => `<div class="row" style="gap:6px;margin-bottom:6px;animation:rise .35s var(--ease) both"><input class="in sp" data-in="lxIn" data-key="${key}" data-i="${i}" value="${esc(v)}" placeholder="${ph}" maxlength="160"><button class="ib" data-a="lxDel" data-key="${key}" data-i="${i}" aria-label="Șterge" style="flex:none;width:40px;height:40px">${icon('x')}</button></div>`).join('')}<button class="chip" data-a="lxAdd" data-key="${key}" style="height:38px">${icon('plus').replace('<svg ', '<svg width="15" height="15" ')} ${add}</button></div>`;
const LX = { why: () => nw.why, exp: () => cl.exp, qwhy: () => q.why };
const LXR = { why: () => A.reSheet(newHtml()), exp: () => A.reSheet(closeHtml()), qwhy: () => A.reSheet(qHtml()) };
ACT.lxIn = (el) => { const a = LX[el.dataset.key](); a[+el.dataset.i] = el.value; };
ACT.lxAdd = (el) => { const k = el.dataset.key; const a = LX[k](); if (a.length >= 8) return; a.push(''); LXR[k](); setTimeout(() => { const ins = document.querySelectorAll(`[data-in=lxIn][data-key=${k}]`); if (ins.length) ins[ins.length - 1].focus({ preventScroll: true }); }, 60); };
ACT.lxDel = (el) => { const k = el.dataset.key; LX[k]().splice(+el.dataset.i, 1); LXR[k](); };
const clean = (a) => (a || []).map((x) => String(x).trim().slice(0, 160)).filter(Boolean).slice(0, 8);
const listView = (a, label) => a && a.length ? `<div class="mini" style="margin-top:8px"><span>${label}</span>${a.map((x) => `<div style="margin-top:4px">• ${esc(typeof x === 'string' ? x : x.txt)}</div>`).join('')}</div>` : '';
ACT.tNote = () => { ui.note = ''; A.openSheet(`<h2>Notă în timpul tradeului</h2><div class="muted" style="margin-bottom:12px">ex: de ce muți stopul, ce vezi în delta, ce simți acum</div><textarea class="in" data-in="tNoteIn" maxlength="200" autofocus></textarea><button class="btn" data-a="tNoteSave" style="margin-top:12px">Adaugă nota</button>`); };
ACT.tNoteIn = (el) => { ui.note = el.value; };
ACT.tNoteSave = () => { const o = T().trades.find((x) => x.open); const v = (ui.note || '').trim(); if (!o || !v) { A.closeSheet(); return; } o.live = (o.live || []).concat({ t: Date.now(), txt: v.slice(0, 200) }).slice(-10); Store.save(); A.closeSheet(); A.refresh(); A.toast('Notă adăugată'); };

/* ---------- intrare: checklist A+ ---------- */
const nw = {};
const newHtml = () => {
  const t = T(), ok = t.check.every((_, i) => nw.c[i]);
  return `<h2>Checklist A+</h2><div class="muted" style="margin-bottom:12px">Bifează doar ce e adevărat acum.</div>
    ${t.check.map((c, i) => `<button class="mini row" data-a="tChk" data-i="${i}" style="width:100%;text-align:left;margin-bottom:6px;gap:10px;${nw.c[i] ? 'background:color-mix(in srgb,var(--accent) 14%,var(--card2))' : ''}"><span style="width:22px;height:22px;flex:none;border-radius:7px;border:2px solid ${nw.c[i] ? 'var(--accent)' : 'var(--line)'};background:${nw.c[i] ? 'var(--accent)' : 'transparent'};color:var(--ink);display:flex;align-items:center;justify-content:center">${nw.c[i] ? icon('check') : ''}</span><span style="font-size:13.5px;color:var(--text)">${esc(c)}</span></button>`).join('')}
    <div class="grid2" style="margin-top:10px"><div class="field"><span>Instrument</span><input class="in" data-in="tIn" data-k="inst" value="${esc(nw.inst)}" maxlength="12"></div><div class="field"><span>Direcție</span>${A.segHtml('dir', [['long', 'Long'], ['short', 'Short']], nw.dir, 'tDir')}</div></div>
    <div class="grid3"><div class="field"><span>Intrare</span><input class="in" inputmode="decimal" data-in="tIn" data-k="entry" value="${esc(nw.entry)}"></div><div class="field"><span>Stop</span><input class="in" inputmode="decimal" data-in="tIn" data-k="stop" value="${esc(nw.stop)}"></div><div class="field"><span>Target</span><input class="in" inputmode="decimal" data-in="tIn" data-k="tgt" value="${esc(nw.tgt)}"></div></div>
    ${listEd(nw.why, 'why', 'Alte motive pentru intrare', 'ex: retest la VAH, știri la 16:30', 'Alt motiv')}
    <button class="btn" data-a="tGo" style="${ok ? '' : 'background:#FF8A3D'}">${ok ? 'Setup A+ · intru' : `Lipsesc ${t.check.length - t.check.filter((_, i) => nw.c[i]).length} puncte · intru oricum`}</button>
    ${ok ? '' : '<p class="note" style="margin-top:8px;text-align:center">Un trade fără A+ se notează separat în statistici.</p>'}`;
};
ACT.tNew = () => { const last = T().trades[T().trades.length - 1]; Object.assign(nw, { c: {}, why: [], inst: (last && last.inst) || 'MNQ', dir: 'long', entry: '', stop: '', tgt: '' }); A.openSheet(newHtml()); };
ACT.tChk = (el) => { nw.c[el.dataset.i] = !nw.c[el.dataset.i]; A.vib(8); A.reSheet(newHtml()); };
ACT.tDir = (el) => { nw.dir = el.dataset.v; A.reSheet(newHtml()); };
ACT.tIn = (el) => { nw[el.dataset.k] = el.value.slice(0, 14); };
ACT.tGo = () => {
  const t = T(), k = today(), d = dayStats(k);
  const aplus = t.check.every((_, i) => nw.c[i]);
  t.trades.push({ id: A.uid(), day: k, t: Date.now(), inst: (nw.inst || 'MNQ').toUpperCase(), dir: nw.dir, entry: nw.entry, stop: nw.stop, tgt: nw.tgt, aplus, why: clean(nw.why), rule: d.n >= t.maxT || d.loss >= t.maxL, open: true });
  if (t.trades.length > 300) t.trades = t.trades.slice(-300);
  Store.save(); A.closeSheet(); A.refresh();
};

/* ---------- ieșire ---------- */
const cl = {};
const closeHtml = () => `<h2>Închide tradeul</h2><div style="margin-top:12px"></div>${pnlField(cl, 'c', 'Rezultat', 'ex: 120', true)}
  <div class="field"><span>Cum ai ieșit</span><div class="chips">${EXITS.map(([k, n]) => `<button class="chip ${cl.exit === k ? 'on' : ''}" data-a="cExit" data-v="${k}">${n}</button>`).join('')}</div></div>
  ${cl.exit === 'frica' ? '<p class="note" style="color:#FF8A3D;margin:-4px 0 10px">Notează ce ai simțit. Așa vezi tiparul și scapi de el.</p>' : ''}
  <div class="field"><span>Ce ai simțit</span><textarea class="in" data-in="cIn" data-k="feel" maxlength="300" placeholder="ex: calm la intrare, frică la pullback">${esc(cl.feel)}</textarea></div>
  <div class="field"><span>Ce ai învățat</span><textarea class="in" data-in="cIn" data-k="note" maxlength="300">${esc(cl.note)}</textarea></div>
  ${listEd(cl.exp, 'exp', 'Alte explicații', 'ex: am ieșit înainte de știri', 'Altă explicație')}
  <button class="btn" data-a="cSave">Salvează în jurnal</button>`;
ACT.tClose = () => { Object.assign(cl, { pnl: '', neg: false, exit: '', feel: '', note: '', exp: [] }); A.openSheet(closeHtml()); };
ACT.cIn = (el) => { cl[el.dataset.k] = el.value; };
ACT.cSign = (el) => pnlSign(cl, el, () => A.reSheet(closeHtml()));
ACT.cExit = (el) => { cl.exit = el.dataset.v; A.reSheet(closeHtml()); };
ACT.cSave = () => {
  const v = pnlVal(cl);
  if (!isFinite(v)) { A.toast('Scrie rezultatul în $'); return; }
  if (!cl.exit) { A.toast('Alege cum ai ieșit'); return; }
  const t = T(), o = t.trades.find((x) => x.open); if (!o) return;
  Object.assign(o, { open: false, pnl: v, exit: cl.exit, feel: cl.feel.slice(0, 300), note: cl.note.slice(0, 300), exp: clean(cl.exp), tc: Date.now() });
  if (o.aplus && !o.rule && cl.exit !== 'frica') { S().cry += 3; A.toast('Disciplină respectată · +3 cristale'); }
  Store.save(); A.closeSheet(); A.refresh();
  const d = dayStats(today());
  if (d.loss >= t.maxL || d.n >= t.maxT) setTimeout(() => A.toast(d.loss >= t.maxL ? 'Limita de pierderi atinsă. Gata pe azi.' : 'Limita de tranzacții atinsă. Gata pe azi.'), 1200);
};
const actBtns = (x) => `<div class="grid2" style="margin-top:14px"><button class="btn ghost" data-a="tEdit" data-id="${x.id}">✎ Editează</button><button class="btn ghost" data-a="tDelT" data-id="${x.id}" style="color:#FF6B6B;border-color:rgba(255,107,107,.45)">🗑 Șterge</button></div>${ui.from ? `<button class="btn ghost" data-a="tcBack" style="margin-top:8px">‹ Înapoi la zi</button>` : ''}`;
ACT.tcBack = () => { if (ui.from) A.reSheet(dayHtml(ui.from)); };
ACT.tView = (el) => {
  ui.del = null; if (el.dataset.from !== undefined) ui.from = el.dataset.from || null; else if (!el.closest || !el.closest('.sheet')) ui.from = null;
  const x = T().trades.find((y) => y.id === el.dataset.id); if (!x) return;
  const ex = (EXITS.find((e) => e[0] === x.exit) || [, ''])[1];
  const show = (h) => A.sheetOpen() ? A.reSheet(h) : A.openSheet(h);
  if (x.sum) { show(`<h2>Rezultatul zilei</h2><div class="muted">${esc(A.niceDate(x.day))}</div><div class="h" style="font-size:32px;font-weight:700;margin:10px 0;color:${col(x.pnl)}">${money(x.pnl)}</div><div class="mini">${x.cnt} trades · ${x.wins}W · ${x.cnt - x.wins}L</div>${actBtns(x)}`); return; }
  show(`<h2>${esc(x.inst)} · ${x.dir === 'long' ? 'Long' : 'Short'}</h2><div class="muted">${esc(A.niceDate(x.day))} · ${new Date(x.t).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}</div>
    <div class="h" style="font-size:32px;font-weight:700;margin:10px 0;color:${col(x.pnl)}">${money(x.pnl)}</div>
    <div class="grid3"><div class="mini"><b>${esc(x.entry || '—')}</b><span>intrare</span></div><div class="mini"><b>${esc(x.stop || '—')}</b><span>stop</span></div><div class="mini"><b>${esc(x.tgt || '—')}</b><span>target</span></div></div>
    <div class="mini" style="margin-top:8px"><span>Ieșire</span><div>${esc(ex)}${x.aplus ? ' · setup A+' : ' · fără A+'}${x.rule ? ' · peste limita zilei' : ''}</div></div>
    ${listView(x.why, 'Motive')}${listView(x.live, 'Note pe parcurs')}${listView(x.exp, 'Alte explicații')}${x.feel ? `<div class="mini" style="margin-top:8px"><span>Ce ai simțit</span><div>${esc(x.feel)}</div></div>` : ''}${x.note ? `<div class="mini" style="margin-top:8px"><span>Ce ai învățat</span><div>${esc(x.note)}</div></div>` : ''}
    ${actBtns(x)}`);
};
const afterChange = (msg) => { Store.save(); A.refresh(); A.toast(msg); if (ui.from) A.reSheet(dayHtml(ui.from)); else A.closeSheet(); };
ACT.tDelT = (el) => {
  const id = el.dataset.id;
  if (ui.del !== id) { ui.del = id; A.vib(10); el.innerHTML = 'Sigur? Apasă din nou'; el.style.background = '#FF6B6B'; el.style.color = '#fff'; el.style.borderColor = '#FF6B6B'; el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1.3)' }); clearTimeout(ui.delT); ui.delT = setTimeout(() => { if (ui.del === id && el.isConnected) { ui.del = null; el.innerHTML = '🗑 Șterge'; el.style.background = ''; el.style.color = '#FF6B6B'; el.style.borderColor = 'rgba(255,107,107,.45)'; } }, 4000); return; }
  const t = T(); t.trades = t.trades.filter((x) => x.id !== id); t.del = t.del || {}; t.del[id] = Date.now(); ui.del = null; A.vib(20); afterChange('Trade șters');
};
const ed = {};
const editHtml = () => `<h2>Editează</h2><div class="muted" style="margin-bottom:10px">${esc(A.niceDate(ed.x.day))}${ed.x.sum ? ' · rezultatul zilei' : ' · ' + esc(ed.x.inst)}</div>${pnlField(ed, 'e', ed.x.sum ? 'P&L total al zilei' : 'Rezultat', 'ex: 120', true)}${ed.x.sum ? `<div class="grid2"><div class="field"><span>Câte trades</span><input class="in" type="number" min="1" max="50" data-in="eIn" data-k="cnt" value="${esc(ed.cnt)}"></div><div class="field"><span>Câte câștigătoare</span><input class="in" type="number" min="0" max="50" data-in="eIn" data-k="wins" value="${esc(ed.wins)}"></div></div>` : ''}<button class="btn" data-a="eSave">Salvează</button><button class="btn ghost" data-a="eBack" style="margin-top:8px">Înapoi</button>`;
ACT.tEdit = (el) => { const x = T().trades.find((y) => y.id === el.dataset.id); if (!x) return; Object.assign(ed, { x, pnl: String(Math.abs(+x.pnl || 0)), neg: (+x.pnl || 0) < 0, cnt: String(x.cnt || 1), wins: String(x.wins || 0) }); A.reSheet(editHtml()); };
ACT.eIn = (el) => { ed[el.dataset.k] = el.value; };
ACT.eSign = (el) => pnlSign(ed, el, () => A.reSheet(editHtml()));
ACT.eBack = () => ACT.tView({ dataset: { id: ed.x.id }, closest: () => true });
ACT.eSave = () => { const v = pnlVal(ed); if (!isFinite(v)) { A.toast('Scrie rezultatul în $'); return; } const x = ed.x; x.pnl = v; x.tc = Date.now(); if (x.sum) { const c = Math.max(1, Math.min(50, parseInt(ed.cnt, 10) || 1)); x.cnt = c; x.wins = Math.max(0, Math.min(c, parseInt(ed.wins, 10) || 0)); } afterChange('Salvat'); };

/* ---------- reguli ---------- */
const st = {};
const setHtml = () => `<h2>Regulile tale</h2><div class="grid3" style="margin-top:12px"><div class="field"><span>Max trades / zi</span><input class="in" type="number" min="1" max="20" data-in="sIn" data-k="maxT" value="${st.maxT}"></div><div class="field"><span>Max pierderi / zi</span><input class="in" type="number" min="1" max="20" data-in="sIn" data-k="maxL" value="${st.maxL}"></div><div class="field"><span>Ținta zilei ($)</span><input class="in" type="number" min="1" data-in="sIn" data-k="goal" value="${st.goal}"></div></div>
  <div class="field"><span>Checklist A+ (un punct pe rând)</span><textarea class="in" data-in="sIn" data-k="check" style="min-height:200px">${esc(st.check)}</textarea></div><button class="btn" data-a="sSave">Salvează regulile</button>`;
ACT.tSetOpen = () => { const t = T(); Object.assign(st, { maxT: t.maxT, maxL: t.maxL, goal: t.goal, check: t.check.join('\n') }); A.openSheet(setHtml()); };
ACT.sIn = (el) => { st[el.dataset.k] = el.value; };
ACT.sSave = () => { const t = T(); t.maxT = Math.max(1, Math.min(20, +st.maxT || 2)); t.maxL = Math.max(1, Math.min(20, +st.maxL || 2)); t.goal = Math.max(1, +st.goal || 400); const c = String(st.check).split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 15).map((x) => x.slice(0, 120)); t.check = c.length ? c : CHECK0.slice(); t.setT = Date.now(); Store.save(); A.closeSheet(); A.refresh(); A.toast('Reguli salvate'); };
/* ---------- calendar + progres trading ---------- */
const cnt = (x) => x.sum ? (+x.cnt || 0) : 1;
const wins = (x) => x.sum ? (+x.wins || 0) : (x.pnl > 0 ? 1 : 0);
const kfmt = (v) => { const a = Math.abs(v); const s = a >= 10000 ? (a / 1000).toFixed(0) + 'k' : a >= 1000 ? (a / 1000).toFixed(1).replace('.0', '') + 'k' : Math.round(a); return (v > 0 ? '+' : v < 0 ? '−' : '') + '$' + s; };
const rangeStats = (from, to) => { const ts = T().trades.filter((x) => !x.open && x.day >= from && x.day <= to); const n = ts.reduce((a, x) => a + cnt(x), 0), w = ts.reduce((a, x) => a + wins(x), 0); return { n, w, l: n - w, pnl: ts.reduce((a, x) => a + (+x.pnl || 0), 0), wr: n ? Math.round(100 * w / n) : 0 }; };
A.tIndex = () => {
  const t = T(); const cl = t.trades.filter((x) => !x.open); if (!cl.length) return null;
  const by = {}; cl.forEach((x) => { (by[x.day] = by[x.day] || []).push(x); });
  const first = Object.keys(by).sort()[0], k0 = today();
  const hist = {}; let idx = 100, pts = 0; const ptsDay = {};
  for (let k = first; k <= k0; k = addDays(k, 1)) {
    const ts = by[k];
    if (ts) {
      const real = ts.filter((x) => !x.sum);
      const disc = real.length ? real.filter((x) => x.aplus && !x.rule && x.exit !== 'frica').length / real.length : 0.5;
      const over = ts.reduce((a, x) => a + cnt(x), 0) > t.maxT ? 0.25 : 0;
      const pnl = ts.reduce((a, x) => a + (+x.pnl || 0), 0);
      const res = (Math.max(-1, Math.min(1, pnl / t.goal)) + 1) / 2;
      const r = Math.max(0, Math.min(1, 0.6 * disc + 0.4 * res - over));
      idx *= 1 + 0.003 * (r - 0.4); ptsDay[k] = r * 10;
    }
    hist[k] = idx;
  }
  for (const k in ptsDay) if (A.ddiff(k, k0) < 90) pts += ptsDay[k];
  const rating = Math.round(1000 * (1 - Math.exp(-pts / 350)));
  return { first, hist, pct: idx - 100, cmp: (d) => { const b = addDays(k0, -d); if (b < first) return null; const v = hist[b] || 100; return (idx / v - 1) * 100; }, rank: A.rankOf(rating), rating };
};
const tcal = { y: null, m: null, mode: 'luna' };
const calNow = () => { if (tcal.y == null) { const d = new Date(); tcal.y = d.getFullYear(); tcal.m = d.getMonth(); } };
const cellBg = (v, mx) => { if (!v) return 'var(--card)'; const a = 0.18 + 0.5 * Math.min(1, Math.abs(v) / (mx || 1)); return v > 0 ? `rgba(70,200,120,${a})` : `rgba(240,85,85,${a})`; };
A.tradeCal = () => {
  calNow();
  const t = T(), k0 = today();
  const head = `<div class="row" style="margin-bottom:10px"><button class="ib" data-a="tcM" data-v="-1" aria-label="Înapoi">${icon('back')}</button><b class="sp h" style="text-align:center;font-size:18px">${tcal.mode === 'luna' ? A.MONTHS[tcal.m].replace(/^./, (c) => c.toUpperCase()) + ' ' + tcal.y : tcal.y}</b><button class="ib" data-a="tcM" data-v="1" aria-label="Înainte" style="transform:scaleX(-1)">${icon('back')}</button></div>
    <div class="row" style="gap:6px;margin-bottom:12px">${[['luna', 'Lună'], ['an', 'An']].map(([k, n]) => `<button class="chip ${tcal.mode === k ? 'on' : ''}" data-a="tcMode" data-v="${k}" style="height:32px">${n}</button>`).join('')}<span class="sp"></span><button class="chip" data-a="tcToday" style="height:32px">Azi</button></div>`;
  if (tcal.mode === 'an') {
    const ys = rangeStats(tcal.y + '-01-01', tcal.y + '-12-31');
    let mxAll = 1; const days = {}; t.trades.forEach((x) => { if (!x.open && x.day.startsWith(tcal.y + '-')) days[x.day] = (days[x.day] || 0) + (+x.pnl || 0); }); for (const k in days) mxAll = Math.max(mxAll, Math.abs(days[k]));
    const tiles = A.MONTHS.map((mn, m) => {
      const from = A.dkey(new Date(tcal.y, m, 1)), to = A.dkey(new Date(tcal.y, m + 1, 0)); const s = rangeStats(from, to);
      const off = (new Date(tcal.y, m, 1).getDay() + 6) % 7, nd = new Date(tcal.y, m + 1, 0).getDate();
      let dots = ''; for (let i = 0; i < off; i++) dots += '<i></i>'; for (let d = 1; d <= nd; d++) { const k = A.dkey(new Date(tcal.y, m, d)); dots += `<i style="background:${days[k] ? cellBg(days[k], mxAll) : 'var(--line)'};${k === k0 ? 'outline:1.5px solid var(--accent)' : ''}"></i>`; }
      return `<button class="mini" data-a="tcPick" data-v="${m}" style="text-align:left;padding:10px;animation:pop .5s ${m * 0.03}s var(--ease) both"><div class="row"><b class="sp" style="font-size:12.5px;font-family:Inter">${mn.slice(0, 3).replace(/^./, (c) => c.toUpperCase())}</b><b style="font-size:12px;color:${col(s.pnl)}">${s.n ? kfmt(s.pnl) : ''}</b></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:7px">${dots.replace(/<i/g, '<i class="yd"')}</div></button>`;
    }).join('');
    return head + `<div class="card" style="margin-bottom:12px"><div class="row"><div class="sp"><div class="cap">P&L ${tcal.y}</div><div class="h" style="font-size:30px;font-weight:700;color:${col(ys.pnl)}">${money(ys.pnl)}</div></div><div style="text-align:right;font-size:12.5px" class="muted">${ys.n} trades<br><span class="acc">${ys.w}W</span> · <span style="color:#FF6B6B">${ys.l}L</span> · ${ys.wr}%</div></div></div><div class="grid3" id="tcal">${tiles}</div>`;
  }
  const y = tcal.y, m = tcal.m, from = A.dkey(new Date(y, m, 1)), to = A.dkey(new Date(y, m + 1, 0));
  const ms = rangeStats(from, to);
  const dayP = {}, dayN = {}; t.trades.forEach((x) => { if (!x.open && x.day >= from && x.day <= to) { dayP[x.day] = (dayP[x.day] || 0) + (+x.pnl || 0); dayN[x.day] = (dayN[x.day] || 0) + cnt(x); } });
  const mx = Math.max(1, ...Object.values(dayP).map(Math.abs));
  const off = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate();
  let cells = ['L', 'Ma', 'Mi', 'J', 'V', 'S', 'D'].map((d) => `<span style="text-align:center;font-size:11px;color:var(--muted);padding-bottom:2px">${d}</span>`).join('');
  for (let i = 0; i < off; i++) cells += '<span></span>';
  for (let d = 1; d <= nd; d++) {
    const k = A.dkey(new Date(y, m, d)), v = dayP[k], n = dayN[k];
    cells += `<button class="tcd ${k === k0 ? 'now' : ''} ${k > k0 ? 'fut' : ''}" data-a="tcDay" data-k="${k}" style="background:${cellBg(v, mx)};animation-delay:${(off + d) * 0.012}s" aria-label="${d} ${A.MONTHS[m]}${n ? ', ' + money(v) : ''}"><span class="dn">${d}</span>${n ? `<b style="color:${v > 0 ? '#9CF0B8' : v < 0 ? '#FFB0B0' : 'var(--text)'}">${kfmt(v)}</b><small>${n} ${n === 1 ? 'trade' : 'trades'}</small>` : ''}</button>`;
  }
  // săptămâni
  let wk = '', i = 1; let ws = A.wkStart(from);
  while (ws <= to) {
    const we = addDays(ws, 6), s = rangeStats(ws < from ? from : ws, we > to ? to : we);
    wk += `<div class="mini row" style="margin-bottom:6px;gap:10px;animation:rise .5s ${i * 0.05}s var(--ease) both"><div style="width:62px"><b style="font-size:12px;font-family:Inter">Săpt. ${i}</b><span style="font-size:10.5px">${A.parse(ws < from ? from : ws).getDate()}–${A.parse(we > to ? to : we).getDate()}</span></div><div class="sp">${s.n ? `<div class="bar" style="height:6px"><i style="width:${s.wr}%;background:${s.wr >= 50 ? 'var(--accent)' : '#FF8A3D'}"></i></div><span style="font-size:11px;margin-top:4px;display:block">${s.n} trades · <span class="acc">${s.w}W</span> · <span style="color:#FF6B6B">${s.l}L</span> · ${s.wr}%</span>` : '<span style="font-size:11.5px">Nicio tranzacție</span>'}</div><b class="h" style="font-size:16px;color:${col(s.pnl)};min-width:70px;text-align:right">${s.n ? money(s.pnl) : '—'}</b></div>`;
    ws = addDays(ws, 7); i++;
  }
  const best = Object.entries(dayP).sort((a, b) => b[1] - a[1]);
  return head + `<div class="card" style="margin-bottom:12px"><div class="row"><div class="sp"><div class="cap">P&L ${A.MONTHS[m]}</div><div class="h" style="font-size:30px;font-weight:700;color:${col(ms.pnl)}">${A.num('tcm' + y + m, Math.round(ms.pnl), 'usd')}</div></div><div style="text-align:right;font-size:12.5px" class="muted">${ms.n} trades<br><span class="acc">${ms.w}W</span> · <span style="color:#FF6B6B">${ms.l}L</span> · ${ms.wr}%</div></div>${best.length ? `<div class="row" style="gap:8px;margin-top:10px;font-size:12px"><span class="mini sp" style="padding:8px 10px">Cea mai bună zi<b style="font-size:14px;color:var(--accent)">${money(best[0][1])}</b></span><span class="mini sp" style="padding:8px 10px">Cea mai slabă zi<b style="font-size:14px;color:${col(best[best.length - 1][1])}">${money(best[best.length - 1][1])}</b></span></div>` : ''}</div>
    <div class="tcal" id="tcal">${cells}</div><p class="note" style="text-align:center;margin:8px 0 12px">Apasă pe o zi ca s-o vezi sau s-o completezi · glisează pentru altă lună</p>${wk}`;
};
ACT.tcM = (el) => { calNow(); const d = +el.dataset.v; if (tcal.mode === 'an') tcal.y += d; else { tcal.m += d; if (tcal.m < 0) { tcal.m = 11; tcal.y--; } if (tcal.m > 11) { tcal.m = 0; tcal.y++; } } A.vib(6); slide(d); };
ACT.tcMode = (el) => { tcal.mode = el.dataset.v; A.refresh(); };
ACT.tcToday = () => { tcal.y = null; calNow(); tcal.mode = 'luna'; A.refresh(); };
ACT.tcPick = (el) => { tcal.m = +el.dataset.v; tcal.mode = 'luna'; A.refresh(); };
function slide(d) { const c = document.getElementById('tcal'); if (c && c.animate) { c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-d * 30}px)` }], { duration: 140, easing: 'ease-in' }).onfinish = () => { A.refresh(); const n = document.getElementById('tcal'); if (n) n.animate([{ opacity: 0, transform: `translateX(${d * 30}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); }; } else A.refresh(); }
A.tradeCalMount = (el) => {
  const c = el.querySelector('#tcal'); if (!c) return; let x0 = null, y0 = 0;
  c.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; }, { passive: true });
  c.addEventListener('pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { ui.swiped = Date.now(); ACT.tcM({ dataset: { v: dx < 0 ? 1 : -1 } }); } });
};
/* zi */
const dayHtml = (k) => {
  const ts = T().trades.filter((x) => x.day === k && !x.open); const p = ts.reduce((a, x) => a + (+x.pnl || 0), 0); const s = rangeStats(k, k);
  return `<h2>${esc(A.niceDate(k).replace(/^./, (c) => c.toUpperCase()))}</h2><div class="h" style="font-size:32px;font-weight:700;margin:6px 0 2px;color:${col(p)}">${ts.length ? money(p) : '$0'}</div><div class="muted" style="font-size:13px;margin-bottom:12px">${s.n ? `${s.n} trades · ${s.w}W · ${s.l}L · ${s.wr}%` : 'Nicio tranzacție în ziua asta'}</div>
    ${ts.map((x) => `<button class="mini" data-a="tView" data-id="${x.id}" data-from="${k}" style="display:block;width:100%;text-align:left;margin-bottom:6px"><div class="row"><b class="sp" style="font-size:14px;font-family:Inter">${x.sum ? `Rezultatul zilei · ${x.cnt} trades` : esc(x.inst) + ' · ' + (x.dir === 'long' ? 'Long' : 'Short')}</b><b class="h" style="color:${col(x.pnl)}">${money(x.pnl)}</b></div><span>${x.sum ? `${x.wins}W · ${x.cnt - x.wins}L` : esc((EXITS.find((e) => e[0] === x.exit) || [, ''])[1]) + (x.aplus ? ' · A+' : '')}</span></button>`).join('')}
    ${k <= today() ? `<div class="grid2" style="margin-top:10px"><button class="btn ghost" data-a="qAdd" data-k="${k}" data-v="one">+ Un trade</button><button class="btn ghost" data-a="qAdd" data-k="${k}" data-v="sum">+ Rezultatul zilei</button></div><p class="note" style="margin-top:8px">„Rezultatul zilei” e pentru zilele vechi: pui doar totalul, câte trades și câte câștigătoare.</p>` : ''}`;
};
ACT.tcDay = (el) => { if (ui.swiped && Date.now() - ui.swiped < 400) return; ui.day = el.dataset.k; A.vib(6); A.openSheet(dayHtml(el.dataset.k)); };
const q = {};
const qHtml = () => q.mode === 'sum'
  ? `<h2>Rezultatul zilei</h2><div class="muted" style="margin-bottom:12px">${esc(A.niceDate(q.k))}</div>${pnlField(q, 'q', 'P&L total al zilei', 'ex: 452.25', true)}<div class="grid2"><div class="field"><span>Câte trades</span><input class="in" type="number" min="1" max="50" data-in="qIn" data-k="cnt" value="${esc(q.cnt)}"></div><div class="field"><span>Câte câștigătoare</span><input class="in" type="number" min="0" max="50" data-in="qIn" data-k="wins" value="${esc(q.wins)}"></div></div><button class="btn" data-a="qSave">Salvează ziua</button>`
  : `<h2>Trade în ${esc(A.niceDate(q.k))}</h2><div class="grid2" style="margin-top:12px"><div class="field"><span>Instrument</span><input class="in" data-in="qIn" data-k="inst" value="${esc(q.inst)}" maxlength="12"></div><div class="field"><span>Direcție</span>${A.segHtml('qd', [['long', 'Long'], ['short', 'Short']], q.dir, 'qDir')}</div></div>${pnlField(q, 'q', 'Rezultat', 'ex: 120')}<div class="field"><span>Cum ai ieșit</span><div class="chips">${EXITS.map(([k, n]) => `<button class="chip ${q.exit === k ? 'on' : ''}" data-a="qExit" data-v="${k}">${n}</button>`).join('')}</div></div>${listEd(q.why, 'qwhy', 'Motive / explicații', 'ex: break după range-ul de dimineață', 'Adaugă')}<button class="chip ${q.aplus ? 'on' : ''}" data-a="qA" style="height:44px;width:100%;justify-content:center;margin-bottom:12px">${q.aplus ? '✓ ' : ''}A fost setup A+</button><button class="btn" data-a="qSave">Salvează tradeul</button>`;
ACT.qAdd = (el) => { const last = T().trades.filter((x) => !x.sum).pop(); Object.assign(q, { k: el.dataset.k, mode: el.dataset.v, pnl: '', neg: false, cnt: '1', wins: '0', inst: (last && last.inst) || 'MNQ', dir: 'long', exit: '', aplus: false, why: [] }); A.reSheet(qHtml()); };
ACT.qIn = (el) => { q[el.dataset.k] = el.value; };
ACT.qSign = (el) => pnlSign(q, el, () => A.reSheet(qHtml()));
ACT.qDir = (el) => { q.dir = el.dataset.v; A.reSheet(qHtml()); };
ACT.qExit = (el) => { q.exit = el.dataset.v; A.reSheet(qHtml()); };
ACT.qA = () => { q.aplus = !q.aplus; A.reSheet(qHtml()); };
ACT.qSave = () => {
  const v = pnlVal(q); if (!isFinite(v)) { A.toast('Scrie rezultatul în $'); return; }
  const t = T(); const base = { id: A.uid(), day: q.k, t: A.parse(q.k).getTime() + 15.5 * 3600e3, open: false, pnl: v };
  if (q.mode === 'sum') { const c = Math.max(1, Math.min(50, parseInt(q.cnt, 10) || 1)); const w = Math.max(0, Math.min(c, parseInt(q.wins, 10) || 0)); t.trades.push(Object.assign(base, { sum: true, cnt: c, wins: w, inst: '', dir: '' })); }
  else { if (!q.exit) { A.toast('Alege cum ai ieșit'); return; } t.trades.push(Object.assign(base, { inst: (q.inst || 'MNQ').toUpperCase().slice(0, 12), dir: q.dir, exit: q.exit, aplus: q.aplus, why: clean(q.why), rule: false, feel: '', note: '' })); }
  t.trades.sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : a.t - b.t);
  if (t.trades.length > 300) t.trades = t.trades.slice(-300);
  Store.save(); A.reSheet(dayHtml(q.k)); A.refresh();
};
/* procent */
A.tradePctCard = () => {
  const ix = A.tIndex();
  if (!ix) return `<div class="card st"><div class="cap">Trading · față de ziua 1</div><div class="h" style="font-size:30px;font-weight:700;color:var(--muted)">+0,0%</div><div class="note">Pornește din prima zi în care închizi un trade. Crește cu disciplina (A+, reguli, fără ieșiri de frică) și cu rezultatul față de ținta zilei.</div></div>`;
  const rows = [['Ieri', 1], ['7 zile', 7], ['30 zile', 30], ['1 an', 365]].map(([l, d]) => { const v = ix.cmp(d); return `<div class="mini" style="text-align:center;padding:9px 4px"><b style="font-size:14px;color:${v == null ? 'var(--muted)' : v >= 0 ? 'var(--accent)' : '#FF6B6B'}">${v == null ? '—' : A.fmtPct(v)}</b><span>${l}</span></div>`; }).join('');
  return `<div class="card st tap" data-a="tPctInfo"><div class="row" style="align-items:flex-start"><div class="sp"><div class="cap">Trading · față de ziua 1</div><div class="h" style="font-size:34px;font-weight:700;margin:4px 0;color:${ix.pct >= 0 ? 'var(--accent)' : '#FF6B6B'}">${A.num('tpct', ix.pct, 'pct')}</div></div><div style="text-align:center"><svg width="44" height="50" viewBox="0 0 54 60" aria-hidden="true"><path d="M27 2l23 13v30L27 58 4 45V15z" fill="${ix.rank.c}" opacity=".18" stroke="${ix.rank.c}" stroke-width="2"/><path d="M27 16l11 6.5v13L27 42l-11-6.5v-13z" fill="${ix.rank.c}"/></svg><div style="font-size:11px;font-weight:700;color:${ix.rank.c}">${ix.rank.name}</div></div></div><div class="grid4" style="margin-top:8px">${rows}</div></div>`;
};
ACT.tPctInfo = () => { const ix = A.tIndex(); if (!ix) return; const keys = Object.keys(ix.hist).slice(-90); const vals = keys.map((k) => ix.hist[k]); const lo = Math.min(...vals, 100) - 0.3, hi = Math.max(...vals, 100) + 0.3; const W = 320, H = 110; const X = (i) => vals.length > 1 ? i * W / (vals.length - 1) : W / 2, Y = (v) => H - 6 - (v - lo) / (hi - lo) * (H - 12); const p = vals.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  A.openSheet(`<h2>Cât de bun ai devenit la trading</h2><div class="muted" style="margin-bottom:10px">De la ${esc(A.niceDate(ix.first))}: <b style="color:${col(ix.pct)}">${A.fmtPct(ix.pct)}</b> · rank ${ix.rank.name} (${ix.rating}/1000)</div><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="none" style="height:120px" role="img" aria-label="Evoluția la trading"><line x1="0" x2="${W}" y1="${Y(100)}" y2="${Y(100)}" stroke="var(--line)" stroke-dasharray="4 4"/><path d="${p}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1;animation:draw 1.1s var(--ease) both"/></svg><p class="note" style="margin-top:10px">Fiecare zi de trading contează 60% disciplină (setup A+, în limitele zilei, fără ieșiri de frică) și 40% rezultat față de ținta de $${T().goal}. O zi cu prea multe trades scade scorul. Zilele fără trading nu schimbă nimic.</p>`); };

})();
