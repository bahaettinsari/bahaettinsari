(() => {
  // Contact clicks as GA4 events; only sent once GTM is loaded (i.e. after consent), never queued before.
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || !window.__gtmLoaded) return;
    const where = a.closest('section, header, footer')?.id || 'seite';
    if (a.dataset.share) gtag('event', 'share', { method: a.dataset.share });
    else if (a.hasAttribute('download')) gtag('event', 'vorlage_download', { file_name: a.pathname.split('/').pop() });
    else if (a.href.startsWith('mailto:')) gtag('event', 'email_click', { link_location: where });
    else if (a.hostname.endsWith('linkedin.com')) gtag('event', 'linkedin_click', { link_location: where });
  });
  // Erste Eingabe in einem Werkzeug zählt einmal pro Seitenaufruf; der eingegebene Text wird nie gesendet.
  let used = false;
  document.getElementById('tool')?.addEventListener('input', () => { if (!used && window.__gtmLoaded) { used = true; gtag('event', 'tool_use', { tool_name: location.pathname.split('/').pop() }); } });
  // Cookie consent: "Ablehnen" and "Akzeptieren" are equally prominent; choice is stored locally and can be changed in the footer.
  const banner = document.getElementById('cookie-banner');
  const set = v => { try { localStorage.setItem('consent-v2', JSON.stringify({ v, t: Date.now() })); localStorage.removeItem('consent'); } catch (e) {} };
  // Ohne gültige Einwilligung bleiben keine Analytics-Cookies zurück (Widerruf, Ablauf nach 12 Monaten).
  if (consentState() !== 'granted') document.cookie.split('; ').forEach(c => {
    const n = c.split('=')[0];
    if (/^_ga(_|$)/.test(n)) for (const d of ['', '; domain=' + location.hostname]) document.cookie = n + '=; max-age=0; path=/' + d;
  });
  if (!banner) return;
  if (!consentState()) banner.hidden = false;
  document.getElementById('cookie-accept').addEventListener('click', () => { set('granted'); banner.hidden = true; loadGTM(); });
  document.getElementById('cookie-deny').addEventListener('click', () => {
    const wasGranted = consentState() === 'granted';
    set('denied'); banner.hidden = true;
    if (wasGranted) location.reload(); // unload GTM that is already running
  });
  document.getElementById('cookie-settings')?.addEventListener('click', () => { banner.hidden = false; document.getElementById('cookie-deny').focus(); });
})();
(() => {
  // Close mobile menu after choosing a section
  document.querySelectorAll('.mnav a').forEach(a => a.addEventListener('click', () => a.closest('details').open = false));

  // Reveal blocks below the fold (not on the CV: recruiters should read at once)
  if (document.body.classList.contains('still')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    // Positions come from the observer; measuring each element here would force a reflow on load.
    for (const e of entries) {
      const el = e.target;
      if (e.isIntersecting) { el.classList.add('in'); io.unobserve(el); }
      else if (e.boundingClientRect.top >= innerHeight) {
        el.classList.add('reveal');
        if (el.matches('li, .btile, .pf-real a')) el.style.transitionDelay = [...el.parentNode.children].indexOf(el) % 4 * 60 + 'ms';
      }
    }
  }, { threshold: .08 });
  for (const el of document.querySelectorAll('.head, main h2, .card, .row, .lead, .stats, .facts li, .does li, .steps li, .result, .to-portfolio, .story p, .story mark, .path li, .tools li, .pf-real a, .btile')) {
    if (el.matches('.head h2')) continue;
    // Give hover its own transition back. Keep 'in': fx.js (.rv) needs it to stay visible.
    el.addEventListener('transitionend', e => { if (e.target === el && el.classList.contains('in')) { el.classList.remove('reveal'); el.style.transitionDelay = ''; } });
    io.observe(el);
  }
})();
