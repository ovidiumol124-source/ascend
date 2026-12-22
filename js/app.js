/* Ascend — boot */
(() => {
'use strict';
const A = window.A, Store = A.Store, D = window.D;
const st = document.createElement('style');
st.textContent = window.SCN.css + '\n' + window.BODY.css.replace(/body\{[^}]*\}/, '') + '\n@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}\n@keyframes tw{0%,100%{opacity:.25}50%{opacity:1}}@keyframes bk{0%,60%,100%{opacity:1}70%,90%{opacity:.15}}@keyframes nf{0%,100%{opacity:.95}47%{opacity:.55}50%{opacity:1}}@keyframes popb{0%{opacity:0;transform:translateY(8px) scale(.9)}100%{opacity:1;transform:none}}@keyframes stm{0%{opacity:0;transform:translateY(4px)}50%{opacity:.6}100%{opacity:0;transform:translateY(-6px)}}@keyframes fl{to{stroke-dashoffset:-48}}@keyframes wv{0%,100%{transform:translateX(0)}50%{transform:translateX(6px)}}\n.tw{animation:tw 3s ease-in-out infinite}.blink{animation:bk 1.6s infinite}.pop{transform-box:fill-box;transform-origin:bottom right;animation:popb .8s 1s cubic-bezier(.2,.8,.2,1) both}.steam{animation:stm 2.4s ease-in-out infinite}.fall path{animation:fl 1s linear infinite}.wave{animation:wv 3s ease-in-out infinite}.fire1{transform-box:fill-box;transform-origin:bottom;animation:flick .8s ease-in-out infinite}@keyframes flick{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.15)}}';
document.head.appendChild(st);
document.getElementById('scdefs').innerHTML = window.SCN.defs;

function drawIcon() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#0B0D10'; x.beginPath(); x.roundRect(0, 0, 256, 256, 56); x.fill();
  x.strokeStyle = '#C6F432'; x.lineWidth = 22; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(62, 190); x.lineTo(128, 58); x.lineTo(194, 190); x.stroke();
  x.beginPath(); x.moveTo(92, 146); x.lineTo(164, 146); x.stroke();
  return c.toDataURL('image/png');
}
A.onDesktop = (d) => {
  if (!d) return;
  if (d.app && d.app.dock) d.app.dock.setIcon(drawIcon()).catch(() => {});
  if (A.cur() && A.cur().v === 'settings') A.refresh();
};
A.onCap = () => { const v = A.cur() && A.cur().v; if (v === 'coach' || v === 'emo') A.refresh(); };

let lastDay = null;
function tick() {
  const S = A.S(); const t = A.today();
  if (lastDay && lastDay !== t) { A.process(); A.invalidate(); if (A.cur()) A.refresh(); }
  lastDay = t;
  const d = Store.desktop; if (!d || !d.notification || !S.start) return;
  const now = new Date(), hm = A.pad(now.getHours()) + ':' + A.pad(now.getMinutes());
  const send = (key, body) => { if (S.notif[key]) return; S.notif[key] = 1; const ks = Object.keys(S.notif); if (ks.length > 60) delete S.notif[ks[0]]; Store.save(); d.notification.show({ body: body.slice(0, 300) }).catch(() => {}); };
  if (hm >= '08:30' && now.getHours() < 22) { const q = D.QUOTES[(A.ddiff('2026-01-01', t) % D.QUOTES.length + D.QUOTES.length) % D.QUOTES.length]; send('q' + t, `“${q[0]}” — ${q[1]}`); }
  for (const tk of S.tasks) if (!tk.arch && tk.rem && hm >= tk.rem && hm < '23:59') { const done = tk.freq === 'sapt' ? A.weekDone(tk.id, t) : A.taskDone(tk.id, t); if (!done) send('r' + tk.id + t, `Mementou: ${tk.name}`); }
}

async function start() {
  const t0 = performance.now();
  await Store.boot();
  // cere telefonului să nu șteargă singur datele aplicației când rămâne fără spațiu
  if (window.ASCEND_STANDALONE && navigator.storage && navigator.storage.persist) {
    navigator.storage.persisted().then((p) => p || navigator.storage.persist()).then((p) => { Store.persisted = !!p; }).catch(() => {});
  }
  A.applyTheme();
  A.process();
  Store.onFriends = () => { if (A.cur() && A.cur().v === 'friends') A.refresh(); };
  const wait = Math.max(0, 700 - (performance.now() - t0));
  setTimeout(() => {
    A.mount();
    const S = A.S();
    A.go(S.start ? 'home' : 'onboard', {}, { reset: true });
    A.checkMeet();
    if (A.proofResume) A.proofResume();
    Store.pushProfile();
    tick(); setInterval(tick, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  }, wait);
}
start();
})();
