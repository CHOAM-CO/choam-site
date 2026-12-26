/* Donguri Ryokan: loops play only while they are on screen, sentences are lit when reached,
   and a picture opens onto the whole screen. The page is complete without this file. */
(() => {
  'use strict';
  const html = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('[data-nav-project="donguri-ryokan"]');
  if (nav) nav.setAttribute('aria-current', 'page');

  /* ---------- loops ---------- */
  const loops = [...document.querySelectorAll('video[data-loop]')], seen = new Set();
  const run = v => { if (seen.has(v) && !still.matches && !html.classList.contains('inn-lb-open')) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); };
  const eye = new IntersectionObserver(es => es.forEach(e => { seen[e.isIntersecting ? 'add' : 'delete'](e.target); run(e.target); }), { rootMargin: '12% 0px' });
  loops.forEach(v => { v.muted = true; eye.observe(v); });
  still.addEventListener('change', () => loops.forEach(run));

  /* ---------- sentences ---------- */
  if (!still.matches) {
    const lamp = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); lamp.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px' });
    html.classList.add('lamps');
    document.querySelectorAll('[data-lit]').forEach(el => lamp.observe(el));
  }

  /* ---------- descriptions follow the language switch ---------- */
  const lang = () => (html.lang === 'ko' || html.lang === 'ja' ? html.lang : 'en');
  const L = (en, ko, ja) => ({ en, ko, ja })[lang()];
  const said = ['alt', 'aria-label'].flatMap(a => [...document.querySelectorAll(`[data-${a}-ko]`)].map(el => ({ el, a, en: el.getAttribute(a) })));

  /* ---------- pictures ---------- */
  const imgs = [...document.querySelectorAll('.still img')];
  const box = document.createElement('dialog');
  box.className = 'inn-lb';
  const arrow = d => `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="1.25"/></svg>`;
  box.innerHTML = `<img class="gw-lb-img" alt="" width="2048" height="1152" draggable="false">
    <button class="gw-lb-close" type="button">&times;</button>
    <button class="gw-lb-nav gw-lb-prev" type="button">${arrow('M12.5 4L6.5 10L12.5 16')}</button>
    <button class="gw-lb-nav gw-lb-next" type="button">${arrow('M7.5 4L13.5 10L7.5 16')}</button>`;
  document.body.append(box);
  const [pic, shut, prev, next] = box.children;
  let at = 0, x0 = null;
  const show = i => { at = (i + imgs.length) % imgs.length; pic.src = imgs[at].src; pic.alt = imgs[at].alt; };
  const relabel = () => {
    said.forEach(({ el, a, en }) => el.setAttribute(a, lang() === 'en' ? en : el.getAttribute(`data-${a}-${lang()}`)));
    box.setAttribute('aria-label', L('Picture', '그림', '画像'));
    shut.setAttribute('aria-label', L('Close', '닫기', '閉じる'));
    prev.setAttribute('aria-label', L('Previous', '이전', '前へ'));
    next.setAttribute('aria-label', L('Next', '다음', '次へ'));
  };
  relabel();
  new MutationObserver(relabel).observe(html, { attributes: true, attributeFilter: ['lang'] });
  document.querySelectorAll('.still').forEach(b => b.addEventListener('click', () => {
    const [first, second] = b.querySelectorAll('img');
    show(imgs.indexOf(second && getComputedStyle(second).opacity > .5 ? second : first)); /* the season on screen is the one that opens */
    html.classList.add('inn-lb-open'); loops.forEach(run);
    box.showModal();
  }));
  box.addEventListener('close', () => { html.classList.remove('inn-lb-open'); loops.forEach(run); });
  box.addEventListener('click', e => {
    if (prev.contains(e.target)) show(at - 1); else if (next.contains(e.target)) show(at + 1); else box.close();
  });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); else if (e.key === 'ArrowRight') show(at + 1); });
  box.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', e => { const d = x0 == null ? 0 : e.changedTouches[0].clientX - x0; if (Math.abs(d) > 44) show(at + (d < 0 ? 1 : -1)); }, { passive: true });
})();
