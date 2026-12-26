/* 소안 예약 페이지. 고른 언어만 이 기기에 기억하고, 예약 입력값은 저장하거나 보내지 않는다. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* ---------- 문구. 한국어 원문은 soan.html에 있고 여기에는 일본어와 영어만 둔다. '|'는 줄이 바뀌어도 되는 자리, '{ }'는 한 덩어리로 붙여 두는 말 ---------- */
  const TEXT = {
    ja: {
      desc: '山あいの澄んだ湯が湧く、小さな温泉旅館です。心を込めてお迎えいたします。',
      menu: 'ご案内', nav1: 'ご挨拶', nav2: '客室', nav3: '温泉', nav4: 'お食事', nav5: '基本情報', nav6: 'ご予約',
      name: '温泉旅館 そあん', checkin: 'チェックイン 15:00', rate: '1泊2食 15,000円', reserve: 'ご予約', vacancy: '本日の空室：|全室ご予約いただけます',
      news1: '冬の露天風呂 通常営業のご案内', news2: '会席のご夕食とご朝食のご案内',
      hi: '女将のご挨拶',
      hi1: 'このたびは温泉旅館そあんにお目を留めていただき、誠に{ありがとうございます。}',
      hi2: '当館は、清らかな水の音が聞こえる山あいに佇む、小さな宿でございます。客室の数は多くございませんが、ご滞在の間、身も心も安らかにお過ごしいただけますよう、お一人おひとりを真心込めて{お迎えしております。}',
      hi3: '折よく全室が空いておりますので、いちばん日当たりのよいお部屋から暖めてお待ちしております。どうぞお足元にお気をつけて{お越しくださいませ。}',
      who: '末の妹・女将 あんず',
      room: '館内は|廊下も客室も畳敷き', roomP: '客室はもちろん、廊下にいたるまで畳を敷いております。玄関で履物をお脱ぎいただき、どうぞごゆるりと{お上がりくださいませ。}',
      onsen: '山あいの|澄んだ露天風呂', onsenP: '山あいに湧く清らかな温泉が、四季を通じて湯船を満たしております。秋は色づく紅葉を、冬は静かに降り積もる雪を眺めながら、ゆっくりと旅の疲れを{お癒やしください。}',
      meal: '季節の味を|込めたお料理', mealP: 'ご夕食には旬の食材を生かした会席料理を、ご朝食には炊きたてのご飯と温かい汁物をご用意いたします。お料理はすべて、二番目の姉が{手づくりしております。}',
      heart: '心をこめた|おもてなし', heartP: 'ご到着の際には、まず温かい一杯をお出しし、ご夕食の間にお布団を敷いておきます。お発ちの折には、お姿が見えなくなるまで手を振って{お見送りいたします。}',
      info: '基本情報', dt1: 'ご到着／ご出発', dd1: '15:00 / 10:00', dt2: '客室', dd2: '畳敷きの和室', dt3: '温泉', dd3: '露天風呂', dt4: 'ご夕食', dd4: '会席料理', dt5: 'ご朝食', dd5: '08:00より',
      dt6: '宿泊料金', dd6: '1泊2食 15,000円', dt7: '予約金', dd7: '不要', dt8: '混雑時間帯', dd8: 'まだ確認されておりません',
      book: 'ご宿泊のご予約', free: '空室あり', guests: 'ご人数', less: '1名減らす', more: '1名増やす',
      foot: 'このページは、ゲーム『どんぐり旅館』に登場する架空の温泉旅館のご案内です。実際のご宿泊予約やお支払いは{承っておりません。}',
      bar: '1泊2食 <b>15,000円</b>',
      wait0: 'ただいまお待ち 0組', soon: '最初のお客様をお迎えする|支度を進めております',
      truth: '<span class="line">温泉旅館そあんは、|{ゲーム『どんぐり旅館』の中で}|皆様をお待ちする|小さな宿です。</span> <span class="line">開館の日、|心を込めて|お迎えいたします。</span>',
      steam: 'Steamのウィッシュリストへ', peek: 'どんぐり旅館をひと足先に見る', stay: 'もう少し館内を見てまわる',
      aHero: '初雪の積もる山あいの温泉旅館そあん。灯りのともる玄関先で、タオルを手にお客様をお迎えする仲居', aHi: '日の差し込む玄関の板の間に座り、両手を上げてお客様を迎えるあんず',
      aRoom: '行灯のともる畳の客室と、その奥へ続く廊下', aOnsen: '紅葉の庭に湯けむりの立つ露天風呂', aMeal: '夕暮れの台所で汁物をよそう二番目の姉', aHeart: '椿を生けた卓の前でお酒を注ぐ一番上の姉', aBow: '玄関の板の間で深くお辞儀をするあんず'
    },
    en: {
      desc: 'A small hot spring inn in the mountains, fed by clear spring water. We look forward to welcoming you.',
      menu: 'Guide', nav1: 'Welcome', nav2: 'Rooms', nav3: 'Onsen', nav4: 'Dining', nav5: 'Info', nav6: 'Reserve',
      name: 'Soan Onsen Ryokan', checkin: 'Check-in 15:00', rate: '1 Night, 2 Meals ¥15,000', reserve: 'Reserve', vacancy: 'Rooms available today: All rooms open',
      news1: 'Open-air bathing all winter', news2: 'Evening kaiseki and breakfast',
      hi: 'A Word from the Innkeeper',
      hi1: 'Thank you for finding your way to Soan Onsen Ryokan.',
      hi2: 'Our inn stands in the mountains, within earshot of a clear running stream. We have only a few rooms, and we care for each guest personally, so that body and mind may rest for as long as you are with us.',
      hi3: 'As it happens, every room is free at the moment, so we have begun by warming the sunniest one. Please take care on the road here.',
      who: 'Anzu, youngest sister and innkeeper',
      room: 'Tatami Corridors &amp;&nbsp;Guest Rooms', roomP: 'Tatami is laid throughout the inn, along the corridors as well as in the guest rooms. Kindly leave your shoes at the entrance and step inside at your ease.',
      onsen: 'Mountain {Open-Air} Hot&nbsp;Spring', onsenP: 'Clear water rises from the mountain and fills the bath in every season. Rest here as long as you wish, beneath the maples in autumn or among deep snow in winter.',
      meal: 'Seasonal Kaiseki &amp;&nbsp;Breakfast', mealP: 'Dinner is a kaiseki course of ingredients at their seasonal best. Breakfast brings freshly cooked rice and a bowl of hot soup. The second of us three sisters prepares every dish by hand.',
      heart: 'Heartfelt Hospitality', heartP: 'We greet you with a warm drink on arrival, and lay out your futon while you are at dinner. On the day you leave, we will stand and wave until you are out of sight.',
      info: 'Information', dt1: 'Check-in / out', dd1: '15:00 / 10:00', dt2: 'Rooms', dd2: 'Tatami rooms', dt3: 'Hot spring', dd3: 'Open-air bath', dt4: 'Dinner', dd4: 'Kaiseki', dt5: 'Breakfast', dd5: 'From 08:00',
      dt6: 'Rate', dd6: '1 Night, 2 Meals ¥15,000', dt7: 'Deposit', dd7: 'None', dt8: 'Peak Hours', dd8: 'Not yet observed',
      book: 'Reservations', free: 'Available', guests: 'Guests', less: 'One guest fewer', more: 'One more guest',
      foot: 'This page introduces a fictional ryokan from the game Donguri Ryokan. No actual reservations or payments are {taken here.}',
      bar: '1 Night, 2 Meals <b>¥15,000</b>',
      wait0: '0 parties waiting', soon: 'Preparing to welcome our very first guest',
      truth: '<span class="line">Soan Onsen Ryokan is a small mountain inn waiting inside the game Donguri&nbsp;Ryokan.</span> <span class="line">When our doors open, we look forward to welcoming you.</span>',
      steam: 'Wishlist on Steam', peek: 'A first look at Donguri Ryokan', stay: 'Look around a little longer',
      aHero: 'Soan Onsen Ryokan under the first snow, with an attendant holding fresh towels by the lantern-lit entrance', aHi: 'Anzu seated in the sunlit entrance hall, both hands raised in welcome',
      aRoom: 'A lantern-lit tatami room opening onto the corridor beyond', aOnsen: 'Mist rising over the open-air bath in a garden of autumn maples', aMeal: 'The second sister ladling soup in the kitchen at dusk', aHeart: 'The eldest sister pouring sake at a table set with camellias', aBow: 'Anzu bowing deeply in the entrance hall'
    }
  };
  /* 날짜와 인원처럼 그때그때 만드는 말 */
  const KO_PARTY = ['한', '두', '세', '네', '다섯', '여섯'];
  const EN_DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const EN_MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const guestsEn = n => `${n} ${n === 1 ? 'guest' : 'guests'}`;
  const SAY = {
    ko: { dow: [...'일월화수목금토'], date: d => `${d.getMonth() + 1}월 ${d.getDate()}일 ${SAY.ko.dow[d.getDay()]}요일`, open: s => `${s}, 예약 가능`,
      party: n => `${KO_PARTY[n - 1]} 분`, stay: (d, n) => `${SAY.ko.date(d)}부터 1박, ${KO_PARTY[n - 1]}\u00a0분 모시겠습니다.` },
    ja: { dow: [...'日月火水木金土'], date: d => `${d.getMonth() + 1}月${d.getDate()}日（${SAY.ja.dow[d.getDay()]}）`, open: s => `${s}、空室あり`,
      party: n => `${n}名様`, stay: (d, n) => `${SAY.ja.date(d)}より1泊、${n}名様で承ります。` },
    en: { dow: EN_DAY.map(s => s.slice(0, 3)), date: d => `${EN_DAY[d.getDay()]}, ${EN_MONTH[d.getMonth()]} ${d.getDate()}`, open: s => `${s}, available`,
      party: n => guestsEn(n).replace('g', 'G'), stay: (d, n) => `1 night from ${EN_DAY[d.getDay()].slice(0, 3)}, ${EN_MONTH[d.getMonth()].slice(0, 3)} ${d.getDate()}, for ${guestsEn(n)}` }
  };
  const root = document.documentElement, KEY = 'choam-lang', LANGS = ['ja', 'en', 'ko'];
  let lang = 'ko';

  /* ---------- 달력: 이번 주부터 다섯 주. 방은 늘 비어 있다 ---------- */
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const cal = $('[data-cal]'), pick = $('[data-pick]'), days = [];
  let chosen = null, day = null, guests = 2;
  const tell = () => { pick.textContent = SAY[lang].stay(day, guests); $('[data-guests]').textContent = SAY[lang].party(guests); };
  const choose = (btn, d) => {
    if (chosen) chosen.setAttribute('aria-pressed', 'false');
    (chosen = btn).setAttribute('aria-pressed', 'true');
    day = d; tell();
  };
  const heads = SAY.ko.dow.map(() => { const s = document.createElement('span'); s.className = 'dow'; cal.append(s); return s; });
  for (let i = 0, start = plus(today, -today.getDay()); i < 35; i++) {
    const d = plus(start, i), open = d >= today, el = document.createElement(open ? 'button' : 'span');
    el.className = open ? 'day' : 'day gone';
    el.append(d.getDate() === 1 ? `${d.getMonth() + 1}/1` : String(d.getDate()));
    if (open) {
      const o = document.createElement('i'); o.textContent = '○'; el.append(o);
      el.type = 'button';
      el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', () => choose(el, d));
      if (+d === +plus(today, 1)) choose(el, d);
      days.push([el, d]);
    }
    cal.append(el);
  }

  /* ---------- 인원 ---------- */
  const steps = $$('[data-step]');
  steps.forEach(b => b.addEventListener('click', () => {
    guests = Math.min(6, Math.max(1, guests + Number(b.dataset.step))); tell();
    steps[0].disabled = guests === 1; steps[1].disabled = guests === 6;
  }));

  /* ---------- 언어 ---------- */
  const meta = $$('meta[name="description"], meta[property="og:description"]'), ogTitle = $('meta[property="og:title"]');
  const SPOTS = [['t', el => el.innerHTML, (el, v) => { el.innerHTML = v; }], ['tAlt', el => el.alt, (el, v) => { el.alt = v; }], ['tLabel', el => el.getAttribute('aria-label'), (el, v) => el.setAttribute('aria-label', v)]]
    .flatMap(([k, get, set]) => $$(`[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}]`).map(el => ({ key: el.dataset[k], ko: get(el), put: v => set(el, v) })));
  const KO = { desc: meta[0].content, name: $('h1').textContent };
  const setLang = (next, save) => {
    lang = next; root.lang = lang;
    const T = lang === 'ko' ? null : TEXT[lang];
    SPOTS.forEach(s => s.put(T ? T[s.key].replace(/\|/g, '<wbr>').replace(/\{(.+?)\}/g, '<span class="nb">$1</span>') : s.ko));
    document.title = ogTitle.content = (T || KO).name;
    meta.forEach(m => { m.content = (T || KO).desc; });
    heads.forEach((s, i) => { s.textContent = SAY[lang].dow[i]; });
    days.forEach(([el, d]) => el.setAttribute('aria-label', SAY[lang].open(SAY[lang].date(d))));
    tell();
    $$('[data-lang]').forEach(a => { if (a.dataset.lang === lang) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (save) try { localStorage.setItem(KEY, lang); } catch (e) { /* 저장이 막혀 있어도 이 화면은 바뀐다 */ }
  };
  $$('[data-lang]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; /* 새 탭으로 여는 동작은 그대로 둔다 */
    e.preventDefault(); setLang(a.dataset.lang, true);
    const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(history.state, '', u);
  }));
  const asked = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
  setLang(LANGS.includes(root.dataset.first) ? root.dataset.first : 'ko', LANGS.includes(asked));
  root.classList.remove('wait');

  /* ---------- 예약하기 ---------- */
  const card = $('[data-card]'), html = root;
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
