/* Ascend — mini-harness comun pentru teste: test, eq, ok. Raportul e în report.js. */
(() => {
'use strict';
const results = [];
const test = (name, fn) => { try { fn(); results.push({ name, ok: true }); } catch (e) { results.push({ name, ok: false, err: e && e.message ? e.message : String(e) }); } };
const eq = (a, b, msg) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error((msg || 'diferit') + `\n  primit:   ${x}\n  așteptat: ${y}`); };
const ok = (v, msg) => { if (!v) throw new Error(msg || 'condiție falsă'); };
window.T = { results, test, eq, ok };
})();
