(() => {
  // Homepage effects: spotlight hover, count-up numbers, funnel bars. All optional; content is complete without JS.
  document.documentElement.classList.add('js');
  // Rotating hero word: size the box to each word (in em, so it survives resizes) to avoid a gap after shorter words.
  document.fonts.ready.then(() => document.querySelectorAll('.rot').forEach(r => {
    const fs = parseFloat(getComputedStyle(r).fontSize);
    [...r.children].slice(0, 3).forEach((el, i) => { const g = document.createRange(); g.selectNodeContents(el); r.style.setProperty('--w' + i, (g.getBoundingClientRect().width / fs).toFixed(3) + 'em'); });
  }));
  // Subpages: give plain cards and rows the same hover glow and scroll reveal as the homepage tiles.
  document.querySelectorAll('main .card:not(.contact):not(.now), main .row, .page-head').forEach(el => { el.classList.add('rv'); if (el.matches('.card')) el.classList.add('spot'); });
  const resets = []; // cached rects go stale on scroll
  addEventListener('scroll', () => resets.forEach(f => f()), { passive: true });
  for (const el of document.querySelectorAll('.spot')) {
    let r; resets.push(() => { r = null; }); // measure once per hover, not on every pointermove (avoids forced reflow)
    el.addEventListener('pointerenter', () => { r = el.getBoundingClientRect(); });
    el.addEventListener('pointermove', e => {
      r ||= el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = new Intl.NumberFormat('de-DE');
  const count = el => {
    const end = Number(el.dataset.count), t0 = performance.now(), dur = 1400;
    const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt.format(Math.round(end * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  // 3D tilt on the profile card
  const tilt = document.querySelector('.tilt');
  if (tilt && !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(hover: hover)').matches) {
    let tr; resets.push(() => { tr = null; });
    tilt.addEventListener('pointerenter', () => { tr = tilt.getBoundingClientRect(); });
    tilt.addEventListener('pointermove', e => {
      const r = tr ||= tilt.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    tilt.addEventListener('pointerleave', () => { tilt.style.transform = ''; tr = null; });
  }
  const funnels = document.querySelectorAll('.funnel-viz, .rv, .rvh, .draw, .rowlinks');
  if (reduce || !('IntersectionObserver' in window)) { funnels.forEach(f => f.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    if (e.target.dataset.count) count(e.target); else e.target.classList.add('in');
  }), { threshold: .2 });
  document.querySelectorAll('[data-count]').forEach(el => io.observe(el));
  funnels.forEach(f => io.observe(f));
})();
