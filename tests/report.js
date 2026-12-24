/* Ascend — raportul tuturor testelor (se încarcă ultimul) */
(() => {
const results = window.T.results, bad = results.filter((r) => !r.ok);
document.getElementById('sum').innerHTML = bad.length ? `<span class="bad">${bad.length} din ${results.length} teste au picat</span>` : `<span class="ok">Toate cele ${results.length} teste au trecut</span>`;
document.getElementById('out').innerHTML = results.map((r) => `<li class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'} ${A.esc(r.name)}${r.err ? `<pre>${A.esc(r.err)}</pre>` : ''}</li>`).join('');
document.title = (bad.length ? 'PICAT ' : 'OK ') + (results.length - bad.length) + '/' + results.length;
window.TEST_RESULTS = { total: results.length, failed: bad };
})();
