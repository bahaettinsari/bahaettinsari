// Minijob-Werte 2027. Jedes Jahr anpassen: Quelle minijob-zentrale.de
const MINIJOB = { wage: 14.6, limit: 633 };
// Nimmt "14,60", "14.60" oder "14,60 €" an; alles andere ergibt NaN.
const parseDe = s => /^\d+([.,]\d+)?$/.test(s = s.replace(/[€\s]/g, '')) ? Number(s.replace(',', '.')) : NaN;
// Höchststunden bei einem Stundenlohn; ein Monat hat rechnerisch 13/3 Wochen.
const maxHours = wage => { const month = MINIJOB.limit / wage; return { month, week: month * 3 / 13 }; };
const monthlyPay = (wage, week) => wage * week * 13 / 3;
if (typeof module !== 'undefined') module.exports = { MINIJOB, parseDe, maxHours, monthlyPay };
else (() => {
  const $ = id => document.getElementById(id);
  const n = (v, d) => v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
  const down = v => Math.floor(v * 10 + 1e-9) / 10; // abrunden, damit die Grenze nie überschritten wird
  function update() {
    const wage = parseDe($('m-wage').value), week = parseDe($('m-week').value);
    const okWage = wage > 0 && wage <= 633, okWeek = week >= 0 && week <= 60;
    $('m-month-max').textContent = okWage ? n(down(maxHours(wage).month), 1) : '–';
    $('m-week-max').textContent = okWage ? n(down(maxHours(wage).week), 1) : '–';
    $('m-pay').textContent = okWage && okWeek ? n(monthlyPay(wage, week), 2) + ' €' : '–';
    let ok = false, text;
    if (!okWage) text = 'Bitte einen Stundenlohn eingeben, zum Beispiel 14,60.';
    else if (wage < MINIJOB.wage) text = `Unter dem Mindestlohn von ${n(MINIJOB.wage, 2)} € ab Januar 2027. Es gibt nur wenige Ausnahmen.`;
    else if (!okWeek) text = 'Bitte Wochenstunden zwischen 0 und 60 eingeben.';
    else if (monthlyPay(wage, week) > MINIJOB.limit) text = `Über der Grenze: im Schnitt ${n(monthlyPay(wage, week) - MINIJOB.limit, 2)} € pro Monat zu viel für einen Minijob.`;
    else { ok = true; text = `Passt: Bis zur Grenze bleiben im Schnitt ${n(MINIJOB.limit - monthlyPay(wage, week), 2)} € pro Monat.`; }
    $('m-state').textContent = text; $('m-state').dataset.ok = ok;
  }
  document.querySelectorAll('#tool input').forEach(el => el.addEventListener('input', update));
  update();
})();
