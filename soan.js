/* 소안 예약 페이지. 입력값은 저장하거나 보내지 않는다. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* ---------- 달력: 이번 주부터 다섯 주. 방은 늘 비어 있다 ---------- */
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const say = d => `${d.getMonth() + 1}월 ${d.getDate()}일 ${DOW[d.getDay()]}요일`;
  const cal = $('[data-cal]'), pick = $('[data-pick]');
  const PARTY = ['한', '두', '세', '네', '다섯', '여섯'];
  let chosen = null, day = null, guests = 2;
  const tell = () => { pick.textContent = `${say(day)}부터 1박, ${PARTY[guests - 1]}\u00a0분 모시겠습니다.`; };
  const choose = (btn, d) => {
    if (chosen) chosen.setAttribute('aria-pressed', 'false');
    (chosen = btn).setAttribute('aria-pressed', 'true');
    day = d; tell();
  };
  DOW.forEach(n => { const s = document.createElement('span'); s.className = 'dow'; s.textContent = n; cal.append(s); });
  for (let i = 0, start = plus(today, -today.getDay()); i < 35; i++) {
    const d = plus(start, i), open = d >= today, el = document.createElement(open ? 'button' : 'span');
    el.className = open ? 'day' : 'day gone';
    el.append(d.getDate() === 1 ? `${d.getMonth() + 1}/1` : String(d.getDate()));
    if (open) {
      const o = document.createElement('i'); o.textContent = '○'; el.append(o);
      el.type = 'button';
      el.setAttribute('aria-label', `${say(d)}, 예약 가능`);
      el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', () => choose(el, d));
      if (+d === +plus(today, 1)) choose(el, d);
    }
    cal.append(el);
  }

  /* ---------- 인원 ---------- */
  const steps = $$('[data-step]');
  steps.forEach(b => b.addEventListener('click', () => {
    guests = Math.min(6, Math.max(1, guests + Number(b.dataset.step)));
    $('[data-guests]').textContent = `${PARTY[guests - 1]} 분`; tell();
    steps[0].disabled = guests === 1; steps[1].disabled = guests === 6;
  }));

  /* ---------- 예약하기 ---------- */
  const card = $('[data-card]'), html = document.documentElement;
  if (typeof card.showModal === 'function') {
    const steam = card.dataset.steam.trim();
    if (steam) { const a = $('[data-steam-link]'); a.href = steam; a.hidden = false; card.classList.add('has-steam'); }
    const open = () => {
      if (card.open) return;
      card.showModal(); card.scrollTop = 0; html.classList.add('held');
      history.pushState({ soan: 'card' }, ''); /* 휴대폰의 뒤로 가기가 카드를 닫는다 */
    };
    $$('[data-reserve]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(); }));
    $('[data-close]').addEventListener('click', () => card.close());
    card.addEventListener('click', e => { if (e.target === card) card.close(); });
    card.addEventListener('close', () => {
      html.classList.remove('held');
      if (history.state && history.state.soan === 'card') history.back();
    });
    addEventListener('popstate', () => { if (card.open) card.close(); });
  }

  /* ---------- 따라오는 예약 줄: 첫 화면과 예약 칸에서는 숨는다 ---------- */
  const bar = $('[data-bar]'), hide = new Set();
  const eye = new IntersectionObserver(es => {
    es.forEach(e => hide[e.isIntersecting || (e.target.id === 'reserve' && e.boundingClientRect.top < 0) ? 'add' : 'delete'](e.target));
    const on = hide.size === 0;
    bar.classList.toggle('on', on); bar.inert = !on;
  });
  [$('.hero'), $('#reserve')].forEach(el => eye.observe(el));
})();
