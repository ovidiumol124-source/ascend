/* Ascend — istoricul de Focus și „Unde te îndrepți” */
(() => {
'use strict';
const A = window.A, D = window.D, V = A.V, ACT = A.ACT;
const { esc, addDays, wkStart } = A, icon = A.icon;
const CAT = (k) => D.CATS.find((c) => c.k === k) || D.CATS[0];
const ui = { fm: 0, fr: 30, dTab: 'zi', dm: 0 };
const DAYN = ['L', 'Ma', 'Mi', 'J', 'V', 'S', 'D'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const monthOf = (off) => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth() + off, 1); };
const back = (t) => `<div class="back st"><button class="ib" data-a="back" aria-label="Înapoi">${icon('back')}</button><h1>${t}</h1></div>`;
const monthNav = (m, act) => `<div class="row" style="margin-bottom:10px"><button class="ib" data-a="${act}" data-v="-1" aria-label="Luna trecută">${icon('back')}</button><b class="sp h" style="text-align:center;font-size:18px">${cap(A.MONTHS[m.getMonth()])} ${m.getFullYear()}</b><button class="ib" data-a="${act}" data-v="1" aria-label="Luna următoare" style="transform:scaleX(-1)">${icon('back')}</button></div>`;
const head7 = DAYN.map((d) => `<span style="text-align:center;font-size:11px;color:var(--muted);padding-bottom:2px">${d}</span>`).join('');
const swipe = (el, act) => { const c = el.querySelector('.tcal'); if (!c) return; let x0 = null; c.addEventListener('pointerdown', (e) => { x0 = e.clientX; }, { passive: true }); c.addEventListener('pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) ACT[act]({ dataset: { v: dx < 0 ? 1 : -1 } }); }); };
const fcol = (f) => f == null ? 'var(--card)' : f >= 75 ? `rgba(125,211,252,${0.25 + 0.55 * (f - 75) / 25})` : f >= 50 ? 'rgba(125,211,252,.16)' : `rgba(255,138,61,${0.18 + 0.3 * (50 - f) / 50})`;

/* ================= FOCUS ================= */
V.focus = {
  noTab: true,
  html() {
    const c = A.C(), F = c.dayFocus, t = c.t;
    const vals = (from, to) => { const a = []; for (let k = from; k <= to; k = addDays(k, 1)) if (typeof F[k] === 'number') a.push(F[k]); return a; };
    const avg = (a) => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
    const a30 = avg(vals(addDays(t, -29), t)), p30 = avg(vals(addDays(t, -59), addDays(t, -30)));
    const allK = Object.keys(F).filter((k) => typeof F[k] === 'number').sort();
    const best = allK.reduce((b, k) => (b == null || F[k] > F[b] ? k : b), null);
    let run = 0, bestRun = 0; for (let k = c.start; k <= t; k = addDays(k, 1)) { const f = F[k]; if (typeof f === 'number') { if (f >= 70) { run++; bestRun = Math.max(bestRun, run); } else run = 0; } }
    // calendar
    const m = monthOf(ui.fm), off = (m.getDay() + 6) % 7, nd = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let cells = head7; for (let i = 0; i < off; i++) cells += '<span></span>';
    for (let d = 1; d <= nd; d++) { const k = A.dkey(new Date(m.getFullYear(), m.getMonth(), d)), f = F[k]; const rest = c.dayR[k] === 'rest' || c.dayR[k] === 'frz' || c.dayR[k] === 'pause'; cells += `<div class="tcd ${k === t ? 'now' : ''} ${k > t ? 'fut' : ''}" style="background:${fcol(typeof f === 'number' ? f : null)};animation-delay:${(off + d) * 0.012}s"><span class="dn">${d}</span>${typeof f === 'number' ? `<b style="font-size:13px">${f}%</b>` : rest && k <= t && k >= c.start ? '<small>liber</small>' : ''}</div>`; }
    // chart
    const n = ui.fr, keys = []; for (let i = n - 1; i >= 0; i--) { const k = addDays(t, -i); if (k >= c.start) keys.push(k); }
    const fv = keys.map((k) => F[k]).filter((x) => typeof x === 'number'); const lo = Math.max(0, Math.min(50, ...fv) - 5);
    const W = 320, H = 130, X = (i) => keys.length > 1 ? i * W / (keys.length - 1) : W / 2, Y = (v) => H - 8 - (v - lo) / (100 - lo) * (H - 16);
    const dots = keys.map((k, i) => typeof F[k] === 'number' ? `<circle cx="${X(i).toFixed(1)}" cy="${Y(F[k]).toFixed(1)}" r="${n > 90 ? 1.4 : 2.4}" fill="#7DD3FC" opacity=".55"/>` : '').join('');
    let line = ''; keys.forEach((k, i) => { const w = []; for (let j = Math.max(0, i - 6); j <= i; j++) if (typeof F[keys[j]] === 'number') w.push(F[keys[j]]); if (w.length) line += (line ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(w.reduce((a, b) => a + b, 0) / w.length).toFixed(1); });
    // weekdays
    const wd = [0, 0, 0, 0, 0, 0, 0].map(() => []); allK.forEach((k) => wd[(A.parse(k).getDay() + 6) % 7].push(F[k]));
    const wda = wd.map(avg), wdMax = Math.max(1, ...wda.map((x) => x || 0)), bestWd = wda.indexOf(Math.max(...wda.map((x) => x == null ? -1 : x)));
    const trend = a30 != null && p30 != null ? a30 - p30 : null;
    return back('Focus') + `
      <div class="card st"><div class="row"><div class="sp"><div class="cap">Azi</div><div class="h" style="font-size:40px;font-weight:700;color:#7DD3FC">${c.focus}%</div></div><div style="text-align:right"><div class="cap">Media pe 30 de zile</div><b class="h" style="font-size:24px">${a30 == null ? '—' : a30 + '%'}</b>${trend != null ? `<div style="font-size:12px;font-weight:700;color:${trend >= 0 ? 'var(--accent)' : '#FF6B6B'}">${trend >= 0 ? '▲' : '▼'} ${Math.abs(trend)} față de luna dinainte</div>` : ''}</div></div>
        <div class="grid3" style="margin-top:12px"><div class="mini"><b>${best ? F[best] + '%' : '—'}</b><span>${best ? 'cea mai bună zi · ' + A.parse(best).getDate() + ' ' + A.MONTHS[A.parse(best).getMonth()].slice(0, 3) : 'cea mai bună zi'}</span></div><div class="mini"><b>${bestRun}</b><span>zile la rând peste 70%</span></div><div class="mini"><b>${bestWd >= 0 && wda[bestWd] != null ? DAYN[bestWd] : '—'}</b><span>ziua ta cea mai bună</span></div></div></div>
      <div class="card st">${monthNav(m, 'fM')}<div class="tcal">${cells}</div><div class="row" style="gap:12px;font-size:11px;color:var(--muted);margin-top:10px;flex-wrap:wrap"><span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:rgba(125,211,252,.75)"></i>75%+</span><span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:rgba(125,211,252,.16)"></i>50–74%</span><span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:rgba(255,138,61,.4)"></i>sub 50%</span></div></div>
      <div class="card st"><div class="row" style="margin-bottom:8px"><div class="cap sp">Cum îți merge</div><div class="chips">${[[30, '1L'], [90, '3L'], [365, '1A']].map(([r, l]) => `<button class="chip ${ui.fr === r ? 'on' : ''}" data-a="fR" data-v="${r}" style="height:30px;padding:0 10px">${l}</button>`).join('')}</div></div>
        <svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="none" style="height:140px;overflow:visible" role="img" aria-label="Graficul focusului"><line x1="0" x2="${W}" y1="${Y(75)}" y2="${Y(75)}" stroke="var(--line)" stroke-dasharray="4 4"/><line x1="0" x2="${W}" y1="${Y(50)}" y2="${Y(50)}" stroke="var(--line)" stroke-dasharray="2 6"/>${dots}${line ? `<path d="${line}" fill="none" stroke="#7DD3FC" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" pathLength="1" style="stroke-dasharray:1;animation:draw 1.2s var(--ease) both"/>` : ''}</svg>
        <div class="note" style="margin-top:6px">Punctele sunt zilele, linia e media pe 7 zile. Linia punctată de sus e 75%.</div></div>
      <div class="card st"><div class="cap" style="margin-bottom:10px">Pe zile ale săptămânii</div><div style="display:flex;align-items:flex-end;gap:8px;height:110px">${wda.map((v, i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end"><b style="font-size:11px">${v == null ? '' : v + '%'}</b><i style="width:100%;border-radius:8px 8px 4px 4px;background:${i === bestWd ? '#7DD3FC' : 'var(--line)'};height:${v == null ? 4 : Math.max(6, 80 * v / wdMax)}px;animation:grow .7s ${i * 0.05}s var(--ease) both;transform-origin:bottom"></i><span style="font-size:11px;color:var(--muted)">${DAYN[i]}</span></div>`).join('')}</div></div>
      <p class="note st">Focusul unei zile: 60% cât din taskurile zilei ai făcut, 25% cât de lung e streak-ul, 15% cât de departe ești de calea greșită. Zilele libere nu se socotesc.</p>`;
  },
  mounted(el) { swipe(el, 'fM'); }
};
ACT.fM = (el) => { ui.fm += +el.dataset.v; A.refresh(); };
ACT.fR = (el) => { ui.fr = +el.dataset.v; A.refresh(); };

/* ================= UNDE TE ÎNDREPȚI ================= */
const sumCats = (c, from, to) => { const s = {}; for (let k = from; k <= to; k = addDays(k, 1)) { const dc = c.dayCat[k]; if (dc) for (const ck in dc) s[ck] = (s[ck] || 0) + dc[ck]; } return s; };
const ranked = (s) => Object.entries(s).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
const top3 = (s) => { const r = ranked(s); if (!r.length) return []; const cut = r[Math.min(2, r.length - 1)][1]; return r.filter(([, v], i) => i < 3 || v === cut); };
const medal = ['#F5C542', '#C9D1D9', '#D08B54'];
const podium = (s) => { const t = top3(s); if (!t.length) return '<span class="muted" style="font-size:12px">Nimic încă</span>'; let rank = 0, last = null; return t.map(([k, v], i) => { if (v !== last) { rank = i; last = v; } const C = CAT(k); return `<span class="chip" style="height:30px;padding:0 10px;gap:6px;border-color:${C.c}55"><b style="color:${medal[rank] || 'var(--muted)'};font-size:12px">${rank + 1}</b><i style="width:9px;height:9px;border-radius:5px;background:${C.c}"></i>${C.n}<span class="muted" style="font-size:11px">${v}</span></span>`; }).join(''); };
const stack = (s) => { const r = ranked(s), tot = r.reduce((a, [, v]) => a + v, 0); return `<div style="display:flex;height:8px;border-radius:4px;overflow:hidden;background:var(--line);margin-top:8px">${r.map(([k, v]) => `<i style="width:${100 * v / (tot || 1)}%;background:${CAT(k).c}"></i>`).join('')}</div>`; };
V.dir = {
  noTab: true,
  html() {
    const c = A.C(), t = c.t;
    const tabs = A.segHtml('dir', [['zi', 'Zi'], ['sapt', 'Săptămână'], ['luna', 'Lună'], ['an', 'An']], ui.dTab, 'dTabs');
    const legend = `<div class="row st" style="gap:10px;flex-wrap:wrap;font-size:11.5px;color:var(--muted);margin:10px 0 4px">${D.CATS.map((x) => `<span class="row" style="gap:5px"><i style="width:10px;height:10px;border-radius:3px;background:${x.c}"></i>${x.n}</span>`).join('')}</div>`;
    let body = '';
    if (ui.dTab === 'zi') {
      const m = monthOf(ui.dm), off = (m.getDay() + 6) % 7, nd = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      let cells = head7; for (let i = 0; i < off; i++) cells += '<span></span>';
      for (let d = 1; d <= nd; d++) {
        const k = A.dkey(new Date(m.getFullYear(), m.getMonth(), d)); const r = ranked(c.dayCat[k] || {});
        const win = r.length ? r.filter(([, v]) => v === r[0][1]).map(([x]) => CAT(x)) : [];
        const bg = !win.length ? 'var(--card)' : win.length === 1 ? win[0].c + '55' : `linear-gradient(135deg,${win.map((w, i) => `${w.c}66 ${100 * i / win.length}% ${100 * (i + 1) / win.length}%`).join(',')})`;
        cells += `<button class="tcd ${k === t ? 'now' : ''} ${k > t ? 'fut' : ''}" ${r.length ? `data-a="dDayInfo" data-k="${k}"` : ''} style="background:${bg};animation-delay:${(off + d) * 0.012}s"><span class="dn">${d}</span>${win.length ? `<b style="font-size:9.5px;line-height:1.15;white-space:normal">${win.map((w) => w.n.slice(0, 3)).join(' + ')}</b>` : ''}</button>`;
      }
      body = `<div class="card st">${monthNav(m, 'dM')}<div class="tcal">${cells}</div>${legend}<div class="note">Fiecare zi are culoarea categoriei în care ai strâns cele mai multe puncte. La egalitate apar amândouă.</div></div>`;
    } else if (ui.dTab === 'sapt') {
      let rows = ''; for (let i = 0; i < 12; i++) { const ws = addDays(wkStart(t), -7 * i), we = addDays(ws, 6); if (we < c.start) break; const s = sumCats(c, ws, we > t ? t : we); rows += `<div class="mini st" style="margin-bottom:8px"><div class="row"><b class="sp" style="font-size:13px;font-family:Inter">${i === 0 ? 'Săptămâna asta' : i === 1 ? 'Săptămâna trecută' : `${A.parse(ws).getDate()} ${A.MONTHS[A.parse(ws).getMonth()].slice(0, 3)} – ${A.parse(we).getDate()} ${A.MONTHS[A.parse(we).getMonth()].slice(0, 3)}`}</b></div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${podium(s)}</div>${stack(s)}</div>`; }
      body = rows || '<div class="empty">Încă nu ai săptămâni.</div>';
    } else if (ui.dTab === 'luna') {
      const y = new Date().getFullYear(); let rows = '';
      for (let mi = new Date().getMonth(); mi >= 0; mi--) { const from = A.dkey(new Date(y, mi, 1)), to = A.dkey(new Date(y, mi + 1, 0)); if (to < c.start) break; const s = sumCats(c, from, to > t ? t : to); rows += `<div class="mini st" style="margin-bottom:8px"><b style="font-size:13px;font-family:Inter">${cap(A.MONTHS[mi])}</b><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${podium(s)}</div>${stack(s)}</div>`; }
      body = rows;
    } else {
      const y = new Date().getFullYear(), s = sumCats(c, `${y}-01-01`, t), tot = Object.values(s).reduce((a, b) => a + b, 0) || 1;
      const cx = 160, cy = 118, R = 84; const mx = Math.max(1, ...D.CATS.map((x) => s[x.k] || 0));
      const pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
      const grid = [1, 0.66, 0.33].map((g) => `<polygon points="${[0, 1, 2, 3, 4, 5].map((i) => pt(i, g).join(',')).join(' ')}" fill="none" stroke="var(--line)"/>`).join('');
      const poly = D.CATS.map((x, i) => pt(i, Math.max(0.05, (s[x.k] || 0) / mx)).join(',')).join(' ');
      const labels = D.CATS.map((x, i) => { const [lx, ly] = pt(i, 1.24); return `<text x="${lx}" y="${ly}" text-anchor="middle" fill="${x.c}" font-size="11" font-weight="700">${x.n}</text><text x="${lx}" y="${ly + 13}" text-anchor="middle" fill="var(--muted)" font-size="10">${Math.round(100 * (s[x.k] || 0) / tot)}%</text>`; }).join('');
      const n30 = sumCats(c, addDays(t, -29), t), p30 = sumCats(c, addDays(t, -59), addDays(t, -30));
      const tr = D.CATS.map((x) => { const a = n30[x.k] || 0, b = p30[x.k] || 0; const dlt = b ? Math.round(100 * (a - b) / b) : (a ? 100 : 0); return `<div class="mini row" style="margin-bottom:6px;gap:8px"><i style="width:10px;height:10px;border-radius:5px;background:${x.c}"></i><span class="sp" style="font-size:13.5px">${x.n}</span><b style="font-size:13px;color:${dlt > 0 ? 'var(--accent)' : dlt < 0 ? '#FF6B6B' : 'var(--muted)'}">${dlt > 0 ? '▲ +' : dlt < 0 ? '▼ ' : ''}${dlt}%</b></div>`; }).join('');
      // stacked months
      const months = []; for (let mi = 0; mi <= new Date().getMonth(); mi++) { const from = A.dkey(new Date(y, mi, 1)), to = A.dkey(new Date(y, mi + 1, 0)); months.push([mi, sumCats(c, from, to > t ? t : to)]); }
      const mMax = Math.max(1, ...months.map(([, ms]) => Object.values(ms).reduce((a, b) => a + b, 0)));
      const bars = months.map(([mi, ms]) => { const r = ranked(ms), tt = r.reduce((a, [, v]) => a + v, 0); return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><div style="width:100%;height:${Math.max(3, 100 * tt / mMax)}%;display:flex;flex-direction:column-reverse;border-radius:5px;overflow:hidden;animation:grow .7s ${mi * 0.04}s var(--ease) both;transform-origin:bottom">${r.map(([k, v]) => `<i style="height:${100 * v / (tt || 1)}%;background:${CAT(k).c}"></i>`).join('')}</div><span style="font-size:9.5px;color:var(--muted)">${A.MONTHS[mi].slice(0, 3)}</span></div>`; }).join('');
      body = `<div class="card st"><div class="cap">Anul ${y}</div><svg viewBox="0 0 320 240" width="100%" role="img" aria-label="Diagramă radar pe tot anul">${grid}<polygon points="${poly}" fill="var(--accent)" fill-opacity=".18" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" style="transform-origin:${cx}px ${cy}px;animation:pop .9s var(--ease) both"/>${labels}</svg><div class="row" style="gap:6px;flex-wrap:wrap">${podium(s)}</div></div>
        <div class="card st"><div class="cap" style="margin-bottom:10px">Lună de lună</div><div style="display:flex;gap:5px;height:130px;align-items:flex-end">${bars}</div>${legend}</div>
        <div class="card st"><div class="cap" style="margin-bottom:10px">Încotro te miști · ultimele 30 de zile față de cele 30 dinainte</div>${tr}</div>`;
    }
    return back('Unde te îndrepți') + `<div class="st">${tabs}</div>` + body;
  },
  mounted(el) { swipe(el, 'dM'); }
};
ACT.dTabs = (el) => { ui.dTab = el.dataset.v; A.refresh(); };
ACT.dM = (el) => { ui.dm += +el.dataset.v; A.refresh(); };
ACT.dDayInfo = (el) => {
  const c = A.C(), k = el.dataset.k, r = ranked(c.dayCat[k] || {}), tot = r.reduce((a, [, v]) => a + v, 0) || 1;
  A.openSheet(`<h2>${esc(cap(A.niceDate(k)))}</h2><div class="muted" style="margin-bottom:12px">${tot} puncte</div>${r.map(([x, v]) => { const C = CAT(x); return `<div class="row" style="margin-bottom:10px"><span style="width:84px;font-weight:600;color:${C.c}">${C.n}</span><div class="bar sp"><i style="width:${100 * v / tot}%;background:${C.c}"></i></div><b style="width:40px;text-align:right;font-size:13px">${v}</b></div>`; }).join('')}`);
};
})();
