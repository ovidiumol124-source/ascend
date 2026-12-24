/* Ascend — core: utilities, storage, scoring engine, character rendering */
(() => {
'use strict';
const D = window.D, SCN = window.SCN, BODY = window.BODY;
const A = window.A = {};

/* ---------- utils ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dkey(d); };
const ddiff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const today = () => dkey(new Date());
const wkStart = (k) => { const d = parse(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dkey(d); };
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
const CAT = Object.fromEntries(D.CATS.map((c) => [c.k, c]));
const PTS = { zi: { 1: 2, 2: 3, 3: 4 }, sapt: { 1: 15, 2: 20, 3: 25 } };
const CRY = { zi: { 1: 2, 2: 4, 3: 6 }, sapt: { 1: 10, 2: 15, 3: 20 } };
const fmtPct = (x) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1).replace('.', ',') + '%';
const MONTHS = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
const WD = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
const niceDate = (k) => { const d = parse(k); return `${WD[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
Object.assign(A, { esc, pad, dkey, parse, addDays, ddiff, today, wkStart, uid, CAT, PTS, CRY, fmtPct, MONTHS, WD, niceDate });

/* ---------- state ---------- */
const DEF = () => ({
  v: 1, name: '', start: null, tasks: [], days: {}, cry: 120, owned: { casti: 1, negru: 1, alb: 1 },
  look: { build: 'atletic', height: 'inalt', skin: '#F6E7DA', hair: '#1E2230', eye: '#2F86E0', top: 'tricou', bottom: 'scurti', socks: 'scurte', shoes: 'adidasi', topColor: '#ECEEF1', bottomColor: '#1B1E26', shoeColor: '#C6F432', accent: '#C6F432', acc: ['casti'], accColor: '#3A4152', expr: 'calm', marks: 'bujori', sockColor: '#ECEEF1' },
  comp: { owned: false, met: false, look: { hair: '#3A2A24', eye: '#3FB37F', skin: '#F6E7DA', top: 'pulover', bottom: 'fusta', socks: 'lungi', shoes: 'bocanci', topColor: '#ECE4D2', bottomColor: '#3A4152', acc: [], accColor: '#F472B6', expr: 'calm', marks: 'bujori', sockColor: '#ECEEF1' } },
  theme: 'negru', frz: {}, pause: null, goals: [], bonus: {}, lastProc: null, quoteSeen: null, vis: true, acts: [], resp: {}, ch: [], notif: {}
});
let S = DEF();
A.S = () => S;

/* ---------- storage ---------- */
const LS = 'ascend-v1';
const Store = A.Store = {
  mode: 'local', db: null, id: null, user: null, sample: null, desktop: null, dirty: new Set(), timer: null, friends: [], onFriends: null,
  async boot() {
    const cl = window.claude;
    if (cl && cl.use) {
      const t = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise((r) => setTimeout(() => r(null), ms))]);
      cl.use('sample').then((s) => { this.sample = s; A.onCap && A.onCap(); }).catch(() => {});
      cl.use('desktop').then((d) => { this.desktop = d; A.onDesktop && A.onDesktop(d); }).catch(() => {});
      const [db, user] = await Promise.all([t(cl.use('db'), 15000), t(cl.use('user'), 15000)]);
      if (db && user) {
        try { this.id = await user.id(); this.db = db; this.user = user; this.mode = 'db'; } catch (e) { /* stay local */ }
      }
    }
    if (this.mode === 'db') {
      const ok = await this.loadDb();
      if (ok) { this.watchFriends(); return; }
      this.mode = 'fail';
    }
    this.loadLocal();
  },
  col() { return this.db.collection('data/users/' + this.id); },
  async loadDb() {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const snap = await Promise.race([this.col().get(), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 10000))]);
        const docs = snap.docs || [];
        if (!docs.length && snap.metadata && snap.metadata.fromCache) { await new Promise((r) => setTimeout(r, 1500)); continue; }
        const base = DEF();
        for (const d of docs) {
          const data = d.data ? d.data() : {};
          if (d.id === 'main') Object.assign(base, JSON.parse(JSON.stringify(data)));
          else if (d.id.startsWith('d-')) base.days[d.id.slice(2)] = JSON.parse(JSON.stringify(data));
        }
        S = merge(base);
        return true;
      } catch (e) { await new Promise((r) => setTimeout(r, 1200)); }
    }
    return false;
  },
  loadLocal() {
    try { const raw = localStorage.getItem(LS); if (raw) S = merge(Object.assign(DEF(), JSON.parse(raw))); } catch (e) { /* ignore */ }
  },
  save(dayKey) {
    if (dayKey) this.dirty.add('d-' + dayKey); else this.dirty.add('main');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 600);
  },
  async flush() {
    const keys = [...this.dirty]; this.dirty.clear();
    if (this.mode === 'db') {
      for (const k of keys) {
        try {
          if (k === 'main') { const m = Object.assign({}, S); delete m.days; await this.col().doc('main').set(JSON.parse(JSON.stringify(m))); }
          else { const day = S.days[k.slice(2)]; if (day) await this.col().doc(k).set(JSON.parse(JSON.stringify(day))); }
        } catch (e) { this.dirty.add(k); A.toast && A.toast('Nu s-a putut salva. Reîncerc…'); clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 4000); }
      }
      this.pushProfile();
    } else if (this.mode === 'local') {
      try { localStorage.setItem(LS, JSON.stringify(S)); this.failT = 0; } catch (e) { this.saveFail('Nu s-a putut salva pe telefon (memoria e plină). Fă un backup din Setări și eliberează spațiu.'); }
    } else if (this.mode === 'fail') {
      this.saveFail('Nu se salvează: datele din cont nu s-au încărcat. Închide și redeschide aplicația.');
    }
  },
  failT: 0,
  saveFail(msg) {
    // spunem o dată pe minut, nu la fiecare atingere
    if (this.failT && Date.now() - this.failT < 60000) return;
    this.failT = Date.now(); A.toast && A.toast(msg);
  },
  async savePhoto(pid, data) {
    if (this.mode === 'db') { try { await this.db.collection('data/users/' + this.id + '/lists/photos').doc(pid).set(data); return true; } catch (e) { return false; } }
    try { localStorage.setItem(LS + '-ph-' + pid, JSON.stringify(data)); return true; } catch (e) { return false; }
  },
  photoCache: {},
  async getPhoto(pid) {
    if (this.photoCache[pid]) return this.photoCache[pid];
    let d = null;
    if (this.mode === 'db') { try { const s = await this.db.collection('data/users/' + this.id + '/lists/photos').doc(pid).get(); if (s.exists) d = s.data(); } catch (e) { /* none */ } }
    else { try { d = JSON.parse(localStorage.getItem(LS + '-ph-' + pid)); } catch (e) { /* none */ } }
    if (d) this.photoCache[pid] = d;
    return d;
  },
  /* shared profile for friends */
  profTimer: null,
  pushProfile() {
    if (this.mode !== 'db') return;
    clearTimeout(this.profTimer);
    this.profTimer = setTimeout(async () => {
      try {
        if (!S.vis) { await this.db.doc('profiles/' + this.id).delete(); return; }
        const c = A.C();
        await this.db.doc('profiles/' + this.id).set(JSON.parse(JSON.stringify({
          pct: c.pct, week: c.weekPts, streak: c.streak, rank: c.overall.r, cats: c.cats.map((x) => x.r), look: { hair: S.look.hair, skin: S.look.skin },
          acts: S.acts.slice(-15), resp: S.resp, ch: S.ch.map((x) => Object.assign({}, x, { me: A.chProgress(x) })), t: Date.now()
        })));
      } catch (e) { /* offline */ }
    }, 2500);
  },
  watchFriends() {
    try {
      this.db.collection('profiles').onSnapshot((snap) => {
        this.friends = (snap.docs || []).map((d) => Object.assign({ id: d.id }, JSON.parse(JSON.stringify(d.data()))));
        this.onFriends && this.onFriends();
      }, () => {});
    } catch (e) { /* no friends */ }
  }
};
/* ---------- look: validare ---------- */
// O ținută salvată de o versiune veche sau stricată (valori lipsă, necunoscute, culori invalide,
// accesorii care se suprapun) se repară aici, ca personajul să se deseneze mereu corect.
const HEX = /^#[0-9a-f]{6}$/i;
const COLOR_KEYS = ['skin', 'hair', 'eye', 'accent', 'topColor', 'bottomColor', 'shoeColor', 'sockColor', 'accColor'];
const keys = (L) => L.map((x) => x[0]);
const enums = () => ({ build: keys(D.BUILDS), height: keys(D.HEIGHTS), top: keys(D.TOPS).concat('rochie'), bottom: keys(D.BOTTOMS).concat('fusta'), socks: keys(D.SOCKS), shoes: keys(D.SHOES), expr: keys(D.EXPR), marks: keys(D.MARKS), model: keys(D.MODELS || [['clasic']]) });
const ACC_KEYS = () => new Set(D.ACC.flatMap((g) => keys(g[1])));
// fără dubluri; dintr-un grup exclusiv rămâne ultimul ales
const exclusive = (list) => list.reduce((out, k) => { const g = D.ACC_EXCL.find((x) => x.includes(k)) || [k]; return out.filter((x) => !g.includes(x)).concat(k); }, []);
const cleanLook = (look, base = DEF().look) => {
  const src = look && typeof look === 'object' && !Array.isArray(look) ? look : {};
  const L = Object.assign({}, base, src), E = enums(), fix = (k) => { if (k in base) L[k] = base[k]; else delete L[k]; };
  for (const k in E) if (k in L && !E[k].includes(L[k])) fix(k);
  for (const k of COLOR_KEYS) if (k in L && !HEX.test(String(L[k]))) fix(k);
  const known = ACC_KEYS(); let acc = L.acc;
  if (typeof acc === 'string') acc = acc.split(',');
  L.acc = exclusive((Array.isArray(acc) ? acc : []).map((x) => String(x).trim()).filter((x) => known.has(x)));
  return L;
};
const toggleAcc = (list, k) => { const cur = Array.isArray(list) ? list : []; return cur.includes(k) ? cur.filter((x) => x !== k) : exclusive(cur.concat(k)); };
Object.assign(A, { cleanLook, toggleAcc });
function merge(s) {
  const d = DEF();
  s.look = cleanLook(s.look, d.look);
  s.comp = Object.assign(d.comp, s.comp || {}); s.comp.look = cleanLook(s.comp.look, DEF().comp.look);
  s.owned = Object.assign(d.owned, s.owned || {});
  for (const k of ['tasks', 'goals', 'acts', 'ch']) if (!Array.isArray(s[k])) s[k] = [];
  for (const k of ['days', 'frz', 'bonus', 'resp', 'notif']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  return s;
}

/* ---------- engine ---------- */
let cache = null;
A.invalidate = () => { cache = null; };
const inPause = (k) => S.pause && k >= S.pause.from && k <= S.pause.to;
const alive = (t, k) => (t.created || S.start) <= k && (!t.arch || t.arch > k);
const onDay = (t, k) => !Array.isArray(t.days) || !t.days.length || t.days.includes((parse(k).getDay() + 6) % 7);
A.onDay = onDay; A.alive = alive;
const rankOf = (r) => {
  let i = 0; while (i < 7 && r >= D.RANKT[i + 1]) i++;
  const lo = D.RANKT[i], hi = D.RANKT[i + 1], f = (r - lo) / (hi - lo);
  const sub = i === 7 ? '' : f < 1 / 3 ? ' III' : f < 2 / 3 ? ' II' : ' I';
  return { i, name: D.RANKS[i] + sub, c: D.RANKC[i], r, next: hi > 1000 ? null : hi, f };
};
A.rankOf = rankOf;
A.taskDone = (id, k) => !!(S.days[k] && S.days[k].done && S.days[k].done[id]);
A.weekDone = (id, k) => { const ws = wkStart(k); for (let d = ws; d <= k; d = addDays(d, 1)) if (A.taskDone(id, d)) return d; return null; };
A.C = function compute() {
  if (cache) return cache;
  const t = today(), start = S.start || t;
  let idx = 100, lvl = 0, climb = 0, miss = 0, jdays = 0, active = 0;
  const hist = {}, dayPts = {}, dayR = {}, catPts = {}, actSet = new Set(), restSet = new Set(), dayCat = {}, dayFocus = {};
  let runS = 0;
  const from90 = addDays(t, -89);
  for (let k = start; k <= t; k = addDays(k, 1)) {
    const day = S.days[k] || {}, done = day.done || {};
    const plan = S.tasks.filter((x) => x.freq === 'zi' && alive(x, k) && onDay(x, k));
    const planPts = plan.reduce((a, x) => a + PTS.zi[x.diff], 0);
    let dp = 0, cnt = 0, wk = 0, all = 0; const catDay = {};
    for (const id in done) {
      const tk = S.tasks.find((x) => x.id === id); if (!tk) continue;
      const p = PTS[tk.freq][tk.diff]; all += p;
      if (tk.freq === 'zi') { dp += p; cnt++; } else wk++;
      if (k >= from90) catPts[tk.cat] = (catPts[tk.cat] || 0) + p;
      catDay[tk.cat] = (catDay[tk.cat] || 0) + p;
    }
    dayCat[k] = catDay;
    dayPts[k] = all;
    const act = cnt + wk > 0, isT = k === t, paused = inPause(k), frz = !!day.freeze;
    const r = planPts ? Math.min(1, dp / planPts) : (act ? 1 : 0);
    const rest = !planPts && !act;
    if (rest) restSet.add(k);
    dayR[k] = paused ? 'pause' : frz ? 'frz' : rest ? 'rest' : r;
    if (!(paused || frz || rest)) { if (isT) idx *= 1 + 0.003 * Math.max(0, r - 0.4); else idx *= 1 + 0.003 * (r - 0.4); }
    if (wk) idx *= 1 + 0.001 * wk;
    hist[k] = idx;
    if (act) actSet.add(k);
    if (paused || frz || rest) { dayFocus[k] = null; continue; }
    if (act) { miss = 0; active++; if (lvl > 0) { climb++; if (climb >= 3) { lvl--; climb = 0; } } else jdays++; }
    else if (!isT) { miss++; climb = 0; const nl = miss >= 7 ? 3 : miss >= 4 ? 2 : miss >= 2 ? 1 : 0; if (nl > lvl) lvl = nl; }
    if (act) runS++; else if (!isT) runS = 0;
    dayFocus[k] = isT && !act ? null : Math.round(100 * (0.6 * r + 0.25 * Math.min(runS, 14) / 14 + 0.15 * (1 - lvl / 3)));
  }
  let streak = 0, k = actSet.has(t) ? t : addDays(t, -1);
  while (k >= start && (actSet.has(k) || restSet.has(k) || (S.days[k] && S.days[k].freeze) || inPause(k))) { if (actSet.has(k)) streak++; k = addDays(k, -1); }
  let best = 0, run = 0;
  for (let d = start; d <= t; d = addDays(d, 1)) { if (actSet.has(d)) { run++; best = Math.max(best, run); } else if (!restSet.has(d) && !(S.days[d] && S.days[d].freeze) && !inPause(d) && d !== t) run = 0; }
  const cats = D.CATS.map((c) => Object.assign({ k: c.k, n: c.n, c: c.c, pts: catPts[c.k] || 0 }, rankOf(Math.round(1000 * (1 - Math.exp(-(catPts[c.k] || 0) / 350))))));
  const overall = rankOf(Math.round(cats.reduce((a, x) => a + x.r, 0) / 6));
  const pct = idx - 100;
  const cmp = (n) => { const k2 = addDays(t, -n); return k2 < start ? null : idx / hist[k2] * 100 - 100; };
  const last7 = []; for (let i = 0; i < 7; i++) { const kk = addDays(t, -i - 1); if (kk >= start && typeof dayR[kk] === 'number') last7.push(dayR[kk]); }
  const comp7 = last7.length ? last7.reduce((a, b) => a + b, 0) / last7.length : (typeof dayR[t] === 'number' ? dayR[t] : 0);
  const focus = Math.round(100 * (0.6 * comp7 + 0.25 * Math.min(streak, 14) / 14 + 0.15 * (1 - lvl / 3)));
  let a30 = 0; const cat30 = new Set();
  for (let i = 0; i < 30; i++) { const kk = addDays(t, -i); if (actSet.has(kk)) a30++; const dn = (S.days[kk] || {}).done || {}; for (const id in dn) { const tk = S.tasks.find((x) => x.id === id); if (tk) cat30.add(tk.cat); } }
  const span = Math.min(30, ddiff(start, t) + 1);
  const sc = 0.7 * (a30 / span) + 0.3 * (cat30.size / 6);
  const top = Math.max(3, Math.min(95, Math.round(100 - 95 * Math.pow(sc, 0.8))));
  let weekPts = 0; for (let d = wkStart(t); d <= t; d = addDays(d, 1)) weekPts += dayPts[d] || 0;
  let stage = 0, loc = 0, toNext = 0;
  if (jdays < 16) { stage = Math.min(7, Math.floor(jdays / 2)); loc = stage <= 6 ? 0 : 1; toNext = 2 - (jdays % 2); }
  else { loc = Math.min(26, 2 + Math.floor((jdays - 16) / 13)); toNext = loc >= 26 ? 0 : 13 - ((jdays - 16) % 13); stage = 8; }
  const y = new Date().getFullYear(), y0 = `${y}-01-01`, dy = ddiff(y0, `${y + 1}-01-01`);
  let worked = 0; for (const a of actSet) if (a >= y0) worked++;
  const yearPct = Math.floor(100 * (ddiff(y0, t) + 1) / dy), workPct = Math.round(100 * worked / dy);
  const tdone = Object.keys((S.days[t] || {}).done || {}).length;
  cache = { dayCat, dayFocus, t, start, idx, pct, hist, dayPts, dayR, cats, overall, streak, best, lvl, climb, miss, jdays, active, stage, loc, toNext, focus, top, weekPts, cmp, yearPct, workPct, tdone, comp7 };
  return cache;
};
A.chProgress = (ch) => { let n = 0; for (let d = ch.from; d <= today() && d <= ch.to; d = addDays(d, 1)) { const dn = (S.days[d] || {}).done || {}; if (Object.keys(dn).some((id) => { const tk = S.tasks.find((x) => x.id === id); return tk && tk.cat === ch.cat; })) n++; } return n; };

/* daily processing: auto freezes, streak bonus */
// +25 cristale la fiecare 7 zile de serie, cel mult o dată pe săptămână
// (zilele trecute se pot modifica, deci seria poate fi „reglată”; o serie reală atinge 7, 14… în săptămâni diferite)
A.streakBonus = () => {
  const t = today(), wk = 'w' + wkStart(t), c = A.C();
  if (!(c.streak > 0 && c.streak % 7 === 0) || S.bonus[t] || S.bonus[wk]) return 0;
  S.bonus[wk] = 1; S.cry += 25; Store.save(); return 25;
};
// câte înghețări a folosit fiecare lună, numărate din zilele înghețate
A.countFreezes = (days) => { const o = {}; for (const k in days) if (days[k] && days[k].freeze) { const m = k.slice(0, 7); o[m] = (o[m] || 0) + 1; } return o; };
// o zi ratată primește automat o înghețare dacă ziua dinainte a fost bună și luna mai are înghețări (max. 2)
A.freezeIfMissed = (k) => {
  const day = S.days[k] || {}; const act = day.done && Object.keys(day.done).length > 0;
  if (act || day.freeze || inPause(k)) return false;
  const prev = addDays(k, -1); const prevOk = prev < S.start || A.taskDoneAny(prev) || (S.days[prev] && S.days[prev].freeze);
  const m = k.slice(0, 7);
  if (!prevOk || (S.frz[m] || 0) >= 2) return false;
  S.frz[m] = (S.frz[m] || 0) + 1; S.days[k] = Object.assign({}, day, { freeze: true }); Store.save(k);
  return true;
};
A.process = () => {
  const t = today(); if (!S.start) return;
  let k = S.lastProc ? addDays(S.lastProc, 1) : S.start;
  let changed = false;
  for (; k < t; k = addDays(k, 1)) if (A.freezeIfMissed(k)) changed = true;
  if (S.lastProc !== addDays(t, -1)) { S.lastProc = addDays(t, -1); changed = true; }
  if (changed) { Store.save(); A.invalidate(); }
};
A.taskDoneAny = (k) => !!(S.days[k] && S.days[k].done && Object.keys(S.days[k].done).length);
A.freezesLeft = () => 2 - (S.frz[today().slice(0, 7)] || 0);

/* ---------- character ---------- */
const BodyC = new Function('DCLogic', BODY.code + '\nreturn Component;')(class { constructor(p) { this.props = p || {}; this.state = {}; } });
A.body = (look, extra = {}) => {
  // se desenează mereu o ținută validă, chiar dacă vine dintr-un fișier vechi sau stricat
  const p = Object.assign(cleanLook(look, extra.gender === 'f' ? DEF().comp.look : DEF().look), extra);
  if (Array.isArray(p.acc)) p.acc = p.acc.join(',');
  const v = new BodyC(p).renderVals();
  return BODY.tpl.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => (v[k] == null ? '' : v[k]));
};
A.face = (emoName, extra = {}) => {
  const E = D.EMO; const c = E.find((x) => x.name === emoName) || E[7];
  const L = 'M-21 0Q-13 -5 -5 -1M5 -1Q13 -5 21 0';
  const v = { brow: c.brow, eo: c.eo, eyeRy: c.eyeRy || 7, pupilRy: c.pupilRy || 4.2, lash: c.lash || L, arc: c.arc, mouth: c.mouth, mfill: c.mfill, tear: c.tear || 0, sweat: extra.sweat ?? (c.sweat || 0), vein: c.vein || 0, gloom: c.gloom || 0, cheek: c.cheek || '#F08A8A' };
  return `<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">${D.FACE.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => (v[k] == null ? '' : v[k]))}</svg>`;
};
/* scene composition */
A.scene = (c, opts = {}) => {
  const wrap = (inner) => `<svg viewBox="0 0 300 240" role="img" aria-label="${esc(opts.label || 'Personajul tău pe drum')}">${inner}</svg>`;
  if (opts.locIndex == null && c.lvl > 0) { const w = SCN.wrong[c.lvl - 1]; return wrap(`<use href="#${w[0]}"/>${w[1]}`); }
  const li = opts.locIndex ?? c.loc;
  if (opts.locIndex == null && c.jdays < 16) { const st = SCN.stages[c.stage]; return wrap(`<use href="#${st[0]}"/>${st[1]}`); }
  const L = SCN.loc[li];
  if (L[3] === 'tokyo') return A.tokyo();
  const comp = S.comp.owned && S.comp.met && li >= 2;
  const him = A.body(S.look, { size: 1 }).replace('<svg ', `<svg x="${comp ? 86 : 113}" y="58" `).replace(/width="\d+" height="\d+"/, 'width="74" height="152"');
  const her = comp ? A.body(S.comp.look, { gender: 'f', height: 'mediu', size: 1 }).replace('<svg ', '<svg x="146" y="66" ').replace(/width="\d+" height="\d+"/, 'width="70" height="144"') : '';
  return wrap(`<use href="#${L[3]}"/>${him}${her}`);
};
A.tokyo = () => `<svg viewBox="0 0 1200 720" role="img" aria-label="Finalul: balconul din Tokyo">${SCN.tokyo}</svg>`;
A.meet = (i) => `<svg viewBox="0 0 300 240" role="img" aria-label="Întâlnirea">${'<use href="#' + SCN.meet[i][0] + '"/>' + SCN.meet[i][1]}</svg>`;
A.STATE = { get: () => S, set: (s) => { S = s; } };
A.DEF = DEF;
A.normalize = merge;
A.inPause = inPause;
})();
