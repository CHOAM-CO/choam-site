/* CHOAM home: picks the film for the screen, and plays the page on its own when the canvas is not there. */
(() => {
  'use strict';
  const html = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  const films = [...document.querySelectorAll('video[data-film]')];
  const base = v => (matchMedia('(max-width: 767px)').matches ? v.dataset.m : v.dataset.d);
  films.forEach(v => { v.muted = true; if (v.dataset.film !== 'reel') v.src = `${base(v)}.mp4`; });
  /* each line of a scene waits for its own turn under the light */
  const turn = (el, d) => { el.classList.add('lw'); el.style.setProperty('--d', d); };
  document.querySelectorAll('.catch [data-lang-block]').forEach(b => { const w = b.textContent.trim().split(' '); b.textContent = '';
    w.forEach((t, i) => { const s = document.createElement('span'); s.textContent = t; turn(s, i * .30); b.append(i ? ' ' : '', s); }); });
  document.querySelectorAll('.doze-title h2, .ryokan-copy h2, .marks h2, .art-copy h2').forEach(e => turn(e, 0));
  document.querySelectorAll('.doze-title .genre, .ryokan-copy .line, .marks .line').forEach(e => turn(e, .42));
  document.querySelectorAll('.doze-line .acts, .ryokan-copy .acts, .marks .acts, .art-copy .acts').forEach(e => turn(e, .92));
  const native = () => {
    films.forEach(v => { if (!v.poster) v.poster = `${base(v)}.webp`; });
    if (still.matches) { films.forEach(v => { v.pause(); }); return; }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { const p = e.target.play(); if (p) p.catch(() => {}); } else e.target.pause();
    }), { threshold: .15 });
    films.forEach(v => io.observe(v));
  };
  if (html.classList.contains('gl')) addEventListener('choam:stage-off', native, { once: true }); else native();
})();
