(() => {
  // Startseite: Bewegung beim Scrollen. Ohne JS oder mit reduzierter Bewegung ist alles sofort sichtbar.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const stage = document.querySelector('.n-stage'), say = document.querySelector('.n-say'), words = say ? [...say.querySelectorAll('span')] : [];
  if (stage && say) {
    say.classList.add('lit');
    let queued = false;
    const update = () => {
      queued = false;
      const vh = innerHeight, s = stage.getBoundingClientRect(), p = say.getBoundingClientRect();
      stage.style.setProperty('--p', Math.min(1, Math.max(0, (vh - s.top) / (vh * .55))).toFixed(3));
      const k = (vh * .85 - p.top - p.height * .25) / (vh * .55);
      words.forEach((w, i) => w.classList.toggle('on', k * words.length > i));
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    update();
  }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }), { threshold: .45 });
  document.querySelectorAll('.t-ads, .t-web').forEach(el => { el.classList.add('wait'); io.observe(el); });
})();
