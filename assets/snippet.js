// Kürzt Text an einer Wortgrenze, sobald er breiter als max ist. measure(text) liefert die Breite.
function cutSnippet(text, max, measure) {
  text = text.trim().replace(/\s+/g, ' ');
  if (measure(text) <= max) return text;
  let out = '';
  for (const word of text.split(' ')) {
    const next = out ? out + ' ' + word : word;
    if (measure(next + ' …') > max) break;
    out = next;
  }
  // Ein einzelnes überlanges Wort wird nach Zeichen gekürzt.
  if (!out) for (const c of text) { if (measure(out + c + ' …') > max) break; out += c; }
  return out + ' …';
}
if (typeof module !== 'undefined') module.exports = { cutSnippet };
else (() => {
  // shortcut: Pixelgrenzen sind Richtwerte aus SEO-Tools, Google nennt keine; anpassen, wenn sich die Ergebnisseite ändert.
  const LIMIT = { title: 600, desktop: 920, mobile: 680 };
  const $ = id => document.getElementById(id);
  const ctx = document.createElement('canvas').getContext('2d');
  const width = font => t => { ctx.font = font; return ctx.measureText(t).width; };
  const wTitle = width('20px Arial, sans-serif'), wDesc = width('14px Arial, sans-serif');
  const clean = t => t.trim().replace(/\s+/g, ' ');
  const state = (id, ok, text) => { $(id).textContent = text; $(id).dataset.ok = ok; };
  function update() {
    const title = clean($('s-title').value), desc = clean($('s-desc').value);
    const tw = Math.round(wTitle(title)), dw = Math.round(wDesc(desc));
    const mobile = document.querySelector('input[name="s-dev"]:checked').value === 'mobile';
    $('p-title').textContent = cutSnippet(title, LIMIT.title, wTitle) || 'Ihr Seitentitel';
    $('p-desc').textContent = cutSnippet(desc, mobile ? LIMIT.mobile : LIMIT.desktop, wDesc) || 'Ihre Meta-Description';
    $('preview').classList.toggle('mob', mobile);
    $('c-title').textContent = `${[...title].length} Zeichen · ${tw} px`;
    $('c-desc').textContent = `${[...desc].length} Zeichen · ${dw} px`;
    state('r-title', !!title && tw <= LIMIT.title, !title ? 'Titel fehlt' : tw <= LIMIT.title ? 'Titel passt' : 'Titel wird wahrscheinlich gekürzt');
    state('r-desk', !!desc && dw <= LIMIT.desktop, !desc ? 'Beschreibung fehlt' : dw <= LIMIT.desktop ? 'Passt am Computer' : 'Wird am Computer wahrscheinlich gekürzt');
    state('r-mob', !!desc && dw <= LIMIT.mobile, !desc ? 'Beschreibung fehlt' : dw <= LIMIT.mobile ? 'Passt am Smartphone' : 'Wird am Smartphone wahrscheinlich gekürzt');
  }
  document.querySelectorAll('#tool input, #tool textarea').forEach(el => el.addEventListener('input', update));
  update();
})();
