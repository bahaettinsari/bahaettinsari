(() => {
  // Contact clicks as GA4 events; only sent once GTM is loaded (i.e. after consent), never queued before.
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || !window.__gtmLoaded) return;
    const where = a.closest('section, header, footer')?.id || 'seite';
    if (a.href.startsWith('mailto:')) gtag('event', 'email_click', { link_location: where });
    else if (a.hostname.endsWith('linkedin.com')) gtag('event', 'linkedin_click', { link_location: where });
  });
  // Cookie consent: "Ablehnen" and "Akzeptieren" are equally prominent; choice is stored locally and can be changed in the footer.
  const banner = document.getElementById('cookie-banner');
  const get = () => { try { return localStorage.getItem('consent'); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem('consent', v); } catch (e) {} };
  if (!banner) return;
  if (!get()) banner.hidden = false;
  document.getElementById('cookie-accept').addEventListener('click', () => { set('granted'); banner.hidden = true; loadGTM(); });
  document.getElementById('cookie-deny').addEventListener('click', () => {
    const wasGranted = get() === 'granted';
    set('denied'); banner.hidden = true;
    if (wasGranted) location.reload(); // unload GTM that is already running
  });
  document.getElementById('cookie-settings')?.addEventListener('click', () => { banner.hidden = false; document.getElementById('cookie-deny').focus(); });
})();
(() => {
  // Close mobile menu after choosing a section
  document.querySelectorAll('.mnav a').forEach(a => a.addEventListener('click', () => a.closest('details').open = false));

  // Reveal blocks below the fold
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); e.target.classList.remove('tw-wait'); io.unobserve(e.target); }
  }, { threshold: .08 });
  for (const el of document.querySelectorAll('.head .label, .head p, .card, .row, .lead, .stats, .facts li, .does li, .steps li, .result, .to-portfolio, .story p, .story mark, .path li, .tools li, .pf-real a, .btile')) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add('reveal');
    if (el.matches('li, .btile, .pf-real a')) el.style.transitionDelay = [...el.parentNode.children].indexOf(el) % 4 * 90 + 'ms';
    el.addEventListener('transitionend', () => { el.classList.remove('reveal', 'in'); el.style.transitionDelay = ''; }, { once: true }); // give hover its own transition back
    io.observe(el);
  }
  // Headlines below the fold appear word by word (plain-text h2 only)
  for (const h of document.querySelectorAll('main h2')) {
    if (h.children.length || h.getBoundingClientRect().top < innerHeight) continue;
    const words = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w'; s.style.setProperty('--i', i); s.textContent = w;
      h.append(i ? ' ' : '', s);
    });
    h.classList.add('tw', 'tw-wait');
    io.observe(h);
  }
})();
