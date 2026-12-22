/* Ascend — UI framework: navigation, transitions, sheets, effects */
(() => {
'use strict';
const A = window.A;
const V = A.V = {};
const ACT = A.ACT = {};
let app, tabbar, cur = null, stack = [];
const EASE = 'cubic-bezier(.22,1,.36,1)';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
A.cur = () => cur;

A.icon = (n) => {
  const p = {
    home: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>',
    stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    road: '<path d="M8 3L5 21M16 3l3 18M12 5v2M12 11v2M12 17v2"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10h.01M12 10h.01M15 10h.01"/>',
    friends: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14.2c2.4.3 4 1.9 4.5 4.8"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" stroke-width="2.6"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', down: '<path d="M6 9l6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/>',
    snow: '<path d="M12 2v20M4 6l16 12M20 6L4 18"/>',
    gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20"/>',
    shop: '<path d="M4 7h16l-1 13H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    send: '<path d="M5 12h14M13 6l6 6-6 6"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
    heart: '<path d="M7 11v9H4v-9zM7 11l4-7c2 0 3 1 3 3v3h5c1 0 2 1 2 2l-2 7c0 1-1 1-2 1H7"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c2 2 5 2 7 0M9 9.5h.01M15 9.5h.01"/>',
    check: '<path d="M5 12l5 5 9-10"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  }[n] || '';
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
};

A.mount = () => {
  app = document.getElementById('app');
  app.innerHTML = '';
  tabbar = document.createElement('nav');
  tabbar.className = 'tabbar';
  tabbar.setAttribute('aria-label', 'Navigare');
  tabbar.innerHTML = `<button class="tb" data-a="tab" data-v="home" aria-label="Acasă">${A.icon('home')}<span>Acasă</span></button>
    <button class="tb" data-a="tab" data-v="stats" aria-label="Statistici">${A.icon('stats')}<span>Progres</span></button>
    <button class="plus" data-a="addTask" aria-label="Adaugă task">${A.icon('plus')}</button>
    <button class="tb" data-a="tab" data-v="road" aria-label="Drumul">${A.icon('road')}<span>Drum</span></button>
    <button class="tb" data-a="tab" data-v="me" aria-label="Personajul tău">${A.icon('me')}<span>Eu</span></button>`;
  app.appendChild(tabbar);
  app.addEventListener('click', onClick);
  app.addEventListener('change', onChange);
  app.addEventListener('input', onInput);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (A.sheetOpen()) A.closeSheet(); else if (stack.length) A.back(); } });
};
function onClick(e) {
  const el = e.target.closest('[data-a]'); if (!el || !app.contains(el)) return;
  const f = ACT[el.dataset.a]; if (!f) return;
  if (el.tagName !== 'LABEL') e.preventDefault();
  f(el, e);
}
function onChange(e) { const el = e.target.closest('[data-ch]'); if (el && ACT[el.dataset.ch]) ACT[el.dataset.ch](el, e); }
function onInput(e) { const el = e.target.closest('[data-in]'); if (el && ACT[el.dataset.in]) ACT[el.dataset.in](el, e); }

function build(v, p) {
  const el = document.createElement('div');
  el.className = 'view' + (V[v].noTab ? ' noTab' : '');
  el.innerHTML = V[v].html(p || {});
  return el;
}
A.go = (v, p = {}, opt = {}) => {
  const old = app.querySelector('.view.live');
  if (opt.push && cur) stack.push(cur);
  if (opt.reset) stack = [];
  const el = build(v, p);
  el.classList.add('live', 'enter');
  app.insertBefore(el, tabbar);
  cur = { v, p };
  tabbar.classList.toggle('hide', !!V[v].noTab);
  tabbar.querySelectorAll('.tb').forEach((b) => b.classList.toggle('on', b.dataset.v === (V[v].tab || v)));
  const dir = opt.dir || 1;
  if (old && !reduce) {
    old.classList.remove('live');
    old.style.pointerEvents = 'none';
    old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 28}px) scale(.985)` }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).onfinish = () => old.remove();
    el.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 460, easing: EASE });
  } else if (old) old.remove();
  after(el);
  setTimeout(() => el.classList.remove('enter'), 1000);
  if (V[v].mounted) V[v].mounted(el, p);
  dock();
};
A.back = () => { const prev = stack.pop(); if (prev) A.go(prev.v, prev.p, { dir: -1 }); else A.go('home', {}, { dir: -1 }); };
A.open = (v, p) => A.go(v, p, { push: true });
A.refresh = () => {
  if (!cur) return;
  A.invalidate();
  const old = app.querySelector('.view.live'); if (!old) return;
  const segs = {}; old.querySelectorAll('.seg[data-seg]').forEach((s) => { const i = s.querySelector('.ind'); if (i) segs[s.dataset.seg] = [i.style.left, i.style.width]; });
  const nums = {}; old.querySelectorAll('[data-n]').forEach((n) => { nums[n.dataset.n] = parseFloat(n.dataset.v); });
  const st = old.scrollTop;
  old.innerHTML = V[cur.v].html(cur.p);
  old.scrollTop = st;
  after(old, segs, nums);
  if (V[cur.v].mounted) V[cur.v].mounted(old, cur.p);
  dock();
};

/* ---------- bara plutitoare de jos (ex: Cumpără și poartă), cu efect de gelatină ---------- */
function dock() {
  const v = cur && V[cur.v]; const html = v && v.dock ? v.dock(cur.p) : '';
  let el = app.querySelector('.dock:not(.out)');
  if (!html) { if (el) { el.classList.add('out'); el.addEventListener('animationend', () => el.remove(), { once: true }); setTimeout(() => el.remove(), 400); } return; }
  if (!el) { el = document.createElement('div'); el.className = 'dock in'; el.innerHTML = html; app.insertBefore(el, tabbar); el.addEventListener('animationend', () => el.classList.remove('in'), { once: true }); return; }
  if (el.innerHTML !== html) { el.innerHTML = html; el.classList.remove('wob'); void el.offsetWidth; el.classList.add('wob'); }
}
A.dock = dock;
function after(el, segs = {}, nums = {}) {
  el.querySelectorAll('.seg[data-seg]').forEach((s) => {
    const on = s.querySelector('button.on'); let ind = s.querySelector('.ind');
    if (!ind) { ind = document.createElement('i'); ind.className = 'ind'; s.prepend(ind); }
    if (!on) { ind.style.opacity = 0; return; }
    const prev = segs[s.dataset.seg];
    const target = [on.offsetLeft + 'px', on.offsetWidth + 'px'];
    if (prev && prev[0]) { ind.style.transition = 'none'; ind.style.left = prev[0]; ind.style.width = prev[1]; void ind.offsetWidth; ind.style.transition = ''; }
    requestAnimationFrame(() => { ind.style.left = target[0]; ind.style.width = target[1]; });
  });
  el.querySelectorAll('[data-n]').forEach((n) => {
    const to = parseFloat(n.dataset.v), from = nums[n.dataset.n];
    if (from == null || isNaN(from) || from === to || reduce) return;
    const fmt = n.dataset.f || 'int'; const t0 = performance.now(), dur = 700;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), x = from + (to - from) * e; n.textContent = A.fmtNum(x, fmt); if (k < 1) requestAnimationFrame(step); };
    n.textContent = A.fmtNum(from, fmt); requestAnimationFrame(step);
  });
}
A.fmtNum = (x, f) => f === 'pct' ? A.fmtPct(x) : f === 'p0' ? Math.round(x) + '%' : f === 'usd' ? (x > 0.5 ? '+' : x < -0.5 ? '−' : '') + '$' + Math.abs(Math.round(x)).toLocaleString('ro-RO') : String(Math.round(x));
A.num = (key, v, f = 'int') => `<span data-n="${key}" data-v="${v}" data-f="${f}">${A.fmtNum(v, f)}</span>`;

/* ---------- sheets ---------- */
let sheet = null, scrim = null, sheetOnClose = null;
A.sheetOpen = () => !!sheet;
A.openSheet = (html, opt = {}) => {
  if (sheet) A.closeSheet(true);
  scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.a = 'closeSheet';
  sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
  sheet.innerHTML = `<div class="grab" aria-hidden="true"></div>${html}`;
  app.appendChild(scrim); app.appendChild(sheet);
  sheetOnClose = opt.onClose || null;
  requestAnimationFrame(() => scrim.classList.add('on'));
  sheet.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: reduce ? 0 : 520, easing: EASE, fill: 'forwards' });
  after(sheet);
  dragToClose(sheet);
  const f = sheet.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 350);
  return sheet;
};
A.sheetEl = () => sheet;
A.closeSheet = (instant) => {
  if (!sheet) return;
  const s = sheet, sc = scrim; sheet = null; scrim = null;
  const cb = sheetOnClose; sheetOnClose = null;
  if (instant || reduce) { s.remove(); sc.remove(); cb && cb(); return; }
  sc.classList.remove('on');
  const y = getComputedStyle(s).transform;
  s.animate([{ transform: y === 'none' ? 'translateY(0)' : y }, { transform: 'translateY(105%)' }], { duration: 320, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).onfinish = () => { s.remove(); sc.remove(); cb && cb(); };
};
A.reSheet = (html) => { if (!sheet) return; const segs = {}; sheet.querySelectorAll('.seg[data-seg]').forEach((s) => { const i = s.querySelector('.ind'); if (i) segs[s.dataset.seg] = [i.style.left, i.style.width]; }); const st = sheet.scrollTop; sheet.innerHTML = `<div class="grab" aria-hidden="true"></div>${html}`; sheet.scrollTop = st; after(sheet, segs); };
ACT.closeSheet = () => A.closeSheet();
function dragToClose(s) {
  let y0 = null, dy = 0, t0 = 0;
  const grab = s.querySelector('.grab');
  const down = (e) => { if (s.scrollTop > 0 && e.target !== grab) return; y0 = e.clientY; dy = 0; t0 = performance.now(); };
  s.addEventListener('pointerdown', down);
  s.addEventListener('pointermove', (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); if (dy > 6) { s.getAnimations().forEach((a) => a.cancel()); s.style.transform = `translateY(${dy}px)`; } });
  const up = () => { if (y0 == null) return; const v = dy / Math.max(1, performance.now() - t0); y0 = null; if (dy > 120 || v > 0.6) A.closeSheet(); else if (dy > 6) { s.animate([{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }], { duration: 380, easing: EASE, fill: 'forwards' }); s.style.transform = ''; } };
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
}

/* ---------- toast ---------- */
let tt = null;
// opt.action + opt.fn: un buton în mesaj (ex: „Anulează”), care stă mai mult pe ecran ca să ai timp să-l apeși
A.toast = (msg, opt) => {
  const t = document.getElementById('toast'); t.textContent = msg; t.classList.toggle('act', !!(opt && opt.action));
  if (opt && opt.action) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = opt.action;
    b.addEventListener('click', () => { clearTimeout(tt); t.classList.remove('on', 'act'); b.remove(); opt.fn && opt.fn(); }, { once: true });
    t.appendChild(b);
  }
  t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), opt && opt.action ? 5000 : 2600);
};

/* ---------- particles ---------- */
const fx = { c: null, x: null, ps: [], run: false };
A.burst = (x, y, colors, n = 26) => {
  if (reduce) return;
  if (!fx.c) { fx.c = document.getElementById('fx'); fx.x = fx.c.getContext('2d'); }
  const dpr = devicePixelRatio || 1; fx.c.width = innerWidth * dpr; fx.c.height = innerHeight * dpr; fx.x.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 5; fx.ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 1, c: colors[i % colors.length], r: 2 + Math.random() * 3, sq: Math.random() < 0.5, rot: Math.random() * 6 }); }
  if (!fx.run) { fx.run = true; requestAnimationFrame(tick); }
};
function tick() {
  const x = fx.x; x.clearRect(0, 0, innerWidth, innerHeight);
  fx.ps = fx.ps.filter((p) => p.life > 0);
  for (const p of fx.ps) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.vx *= 0.97; p.life -= 0.02; p.rot += 0.2;
    x.globalAlpha = Math.max(0, p.life); x.fillStyle = p.c;
    if (p.sq) { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); }
    else { x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }
  }
  x.globalAlpha = 1;
  if (fx.ps.length) requestAnimationFrame(tick); else { fx.run = false; x.clearRect(0, 0, innerWidth, innerHeight); }
}
A.floatText = (x, y, text) => {
  if (reduce) return;
  const e = document.createElement('div'); e.className = 'floatpts'; e.textContent = text; e.style.left = x + 'px'; e.style.top = y + 'px';
  document.body.appendChild(e);
  e.animate([{ transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-26px) scale(1.1)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-70px) scale(1)', opacity: 0 }], { duration: 1100, easing: EASE }).onfinish = () => e.remove();
};
A.vib = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* no */ } };

/* ---------- theme ---------- */
A.applyTheme = () => {
  const S = A.S(); const th = (window.D.THEMES[S.theme] || window.D.THEMES.negru).v;
  const r = document.documentElement.style;
  ['--bg', '--card', '--card2', '--line', '--text', '--muted', '--accent', '--ink'].forEach((k, i) => r.setProperty(k, th[i]));
  r.setProperty('--glow', th[6] + '55');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', th[0]);
  const light = S.theme === 'alb' || !!(window.D.THEMES[S.theme] || {}).light;
  [...document.documentElement.classList].filter((c) => c.startsWith('th-')).forEach((c) => document.documentElement.classList.remove(c)); document.documentElement.classList.add('th-' + (window.D.THEMES[S.theme] ? S.theme : 'negru')); r.colorScheme = light ? 'only light' : 'dark';
  document.querySelector('meta[name=color-scheme]')?.setAttribute('content', light ? 'only light' : 'dark');
};
/* ---------- butonul / gestul Back de pe Android ---------- */
A.hwBack = () => {
  if (A.sheetOpen()) { A.closeSheet(); return true; }
  if (stack.length) { A.back(); return true; }
  if (cur && cur.v !== 'home' && cur.v !== 'onboard') { A.go('home', {}, { reset: true, dir: -1 }); return true; }
  return false;
};
if (window.ASCEND_STANDALONE && window.history && history.pushState) {
  // fiecare pas din aplicație (ecran deschis, fereastră de jos, alt tab decât Acasă) are o intrare în istoric,
  // creată chiar în momentul apăsării, ca Android să nu o sară
  let depth = 0, traversing = false, queued = false;
  const want = () => (A.sheetOpen() ? 1 : 0) + stack.length + ((stack[0] || cur) && (stack[0] || cur).v !== 'home' && (stack[0] || cur).v !== 'onboard' ? 1 : 0);
  const sync = () => {
    if (traversing) { queued = true; return; }
    const w = want();
    while (depth < w) { try { history.pushState({ ascend: depth + 1 }, ''); } catch (e) { break; } depth++; }
    if (depth > w) { traversing = true; const n = depth - w; depth = w; history.go(-n); }
  };
  const later = () => setTimeout(sync, 0);
  for (const name of ['go', 'openSheet', 'closeSheet']) { const f = A[name]; A[name] = function () { const r = f.apply(this, arguments); later(); return r; }; }
  window.addEventListener('popstate', () => {
    if (traversing) { traversing = false; if (queued) { queued = false; sync(); } return; }
    depth = Math.max(0, depth - 1);
    A.hwBack();
  });
}

})();
