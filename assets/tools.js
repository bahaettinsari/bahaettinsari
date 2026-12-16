// Rechner und Werkzeuge des Ratgebers. Reine Funktionen oben (tests/check_tools.js), Seitenlogik unten.
const num = s => /^\d+([.,]\d+)?$/.test(s = String(s).replace(/[€%\s]/g, '')) ? Number(s.replace(',', '.')) : NaN;
const toMonth = (hourly, week) => hourly * week * 13 / 3;
const toHour = (monthly, week) => monthly * 3 / (week * 13);
// Modifizierte bayerische Formel; unter der Bestehensgrenze gibt es kein Ergebnis.
const grade = (best, pass, own) => {
  if (![best, pass, own].every(Number.isFinite) || best === pass) return NaN;
  const g = 1 + 3 * (best - own) / (best - pass);
  return g >= 1 - 1e-9 && g <= 4 + 1e-9 ? g : NaN;
};
// ISO 8601: Die Woche gehört zu dem Jahr, in dem ihr Donnerstag liegt.
function isoWeek(y, m, d) {
  const t = new Date(Date.UTC(y, m - 1, d));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return { year: t.getUTCFullYear(), week: Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7) };
}
const ratio = (a, b, f = 1) => Number.isFinite(a) && Number.isFinite(b) && b > 0 ? a / b * f : NaN;
const ads = ({ cost, imp, clicks, conv, rev }) => ({ cpm: ratio(cost, imp, 1000), ctr: ratio(clicks, imp, 100), cpc: ratio(cost, clicks), cr: ratio(conv, clicks, 100), cpa: ratio(cost, conv), roas: ratio(rev, cost) });
const countText = t => ({ chars: [...t].length, bare: [...t.replace(/\s/g, '')].length, words: (t.match(/[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu) || []).length });
function utm(base, o) {
  let u; try { u = new URL(/^[a-z]+:\/\//i.test(base.trim()) ? base.trim() : 'https://' + base.trim()); } catch (e) { return ''; }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return '';
  for (const k of ['source', 'medium', 'campaign', 'content']) {
    const v = (o[k] || '').trim().toLowerCase().replace(/\s+/g, '-');
    if (v) u.searchParams.set('utm_' + k, v);
  }
  return u.href;
}
if (typeof module !== 'undefined') module.exports = { num, toMonth, toHour, grade, isoWeek, ads, countText, utm };
else (() => {
  const $ = id => document.getElementById(id), box = $('tool'), v = id => num($(id).value);
  const f = (n, d = 2, unit = '') => Number.isFinite(n) ? n.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }) + unit : '–';
  const pages = {
    lohn() {
      const w = v('w-week'), ok = w > 0 && w <= 80;
      const byHour = document.querySelector('input[name="w-mode"]:checked').value === 'hour', x = v('w-val');
      $('w-lab').textContent = byHour ? 'Stundenlohn brutto in €' : 'Monatslohn brutto in €';
      const h = !ok ? NaN : byHour ? x : toHour(x, w), m = ok ? toMonth(h, w) : NaN;
      $('o-hour').textContent = f(h, 2, '\u00a0€'); $('o-month').textContent = f(m, 2, '\u00a0€'); $('o-year').textContent = f(m * 12, 2, '\u00a0€');
      $('o-state').textContent = !Number.isFinite(h) ? 'Bitte Lohn und Wochenstunden eingeben.' : h + .005 < 14.6 ? 'Unter dem Mindestlohn von 14,60 €, der ab Januar 2027 gilt.' : 'Liegt beim oder über dem Mindestlohn 2027.';
      $('o-state').dataset.ok = h + .005 >= 14.6;
    },
    note() {
      const g = grade(v('g-best'), v('g-pass'), v('g-own'));
      $('o-grade').textContent = f(g);
      $('o-state').textContent = Number.isFinite(g) ? 'Umgerechnet mit der modifizierten bayerischen Formel.' : 'Bitte prüfen: Die eigene Note muss zwischen Bestehensgrenze und Bestnote liegen.';
      $('o-state').dataset.ok = Number.isFinite(g);
    },
    kw() {
      const [y, m, d] = $('k-date').value.split('-').map(Number), r = y > 0 ? isoWeek(y, m, d) : null;
      $('o-kw').textContent = r ? 'KW ' + r.week : '–'; $('o-year').textContent = r ? r.year : '–';
    },
    ads() {
      const r = ads({ cost: v('a-cost'), imp: v('a-imp'), clicks: v('a-clk'), conv: v('a-conv'), rev: v('a-rev') });
      for (const [k, d, u] of [['cpm', 2, '\u00a0€'], ['ctr', 2, '\u00a0%'], ['cpc', 2, '\u00a0€'], ['cr', 2, '\u00a0%'], ['cpa', 2, '\u00a0€'], ['roas', 2, '']]) $('o-' + k).textContent = f(r[k], d, u);
    },
    zeichen() {
      const r = countText($('z-text').value);
      $('o-chars').textContent = f(r.chars, 0); $('o-bare').textContent = f(r.bare, 0); $('o-words').textContent = f(r.words, 0);
      document.querySelectorAll('[data-max]').forEach(li => { const left = li.dataset.max - r.chars; li.dataset.ok = left >= 0; li.querySelector('span').textContent = left >= 0 ? `noch ${f(left, 0)} Zeichen` : `${f(-left, 0)} Zeichen zu viel`; });
    },
    utm() {
      const url = utm($('u-url').value, { source: $('u-source').value, medium: $('u-medium').value, campaign: $('u-campaign').value, content: $('u-content').value });
      $('o-url').textContent = url || 'Bitte eine gültige Adresse eingeben.'; $('u-copy').disabled = !url;
    }
  };
  const run = pages[box.dataset.tool];
  if (box.dataset.tool === 'kw') { const n = new Date(); $('k-date').value = [n.getFullYear(), String(n.getMonth() + 1).padStart(2, '0'), String(n.getDate()).padStart(2, '0')].join('-'); }
  box.addEventListener('input', run);
  $('u-copy')?.addEventListener('click', async e => {
    try { await navigator.clipboard.writeText($('o-url').textContent); e.target.textContent = 'Kopiert'; }
    catch (err) { getSelection().selectAllChildren($('o-url')); e.target.textContent = 'Markiert, jetzt kopieren'; }
    setTimeout(() => { e.target.textContent = 'Link kopieren'; }, 2000);
  });
  run();
})();
