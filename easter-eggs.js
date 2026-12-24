/* CHOAM site-native easter eggs:
   1. Keyboard "spice" / "dune" -> quiet motto swap to "The Spice must flow"
   2. Konami code (Up Up Down Down Left Right Left Right B A) -> Answer Key panel
   3. /us & /people/magi -> Evangelion MAGI 3-node vote (#FE0000 in about.css)
   4. F12 console API (window.choam)
   Zero external dependencies, zero em/en dashes, pure black sharp square chrome. */
(() => {
  if (window.__CHOAM_EE_INIT__) return;
  window.__CHOAM_EE_INIT__ = true;
  const eeScriptSrc = (document.currentScript && document.currentScript.src) || '/easter-eggs.js';
  let galagaLoading = false;
  const openGalaga = () => {
    closeAnswerKey();
    closeMagi();
    if (typeof window.__CHOAM_GALAGA_OPEN__ === 'function') {
      window.__CHOAM_GALAGA_OPEN__();
      return;
    }
    if (galagaLoading) return;
    galagaLoading = true;
    const s = document.createElement('script');
    s.src = new URL('galaga.js?v=v22-20261128b', eeScriptSrc).href;
    s.onload = () => {
      galagaLoading = false;
      if (typeof window.__CHOAM_GALAGA_OPEN__ === 'function') window.__CHOAM_GALAGA_OPEN__();
    };
    s.onerror = () => { galagaLoading = false; };
    document.head.appendChild(s);
  };

  const getLang = () => {
    const l = (document.documentElement.lang || 'en').toLowerCase();
    return l === 'ko' ? 'ko' : l === 'ja' ? 'ja' : 'en';
  };
  const pick = (obj) => obj[getLang()] || obj.en;

  const pageId = () => {
    const p = (location.pathname || '/').replace(/\/+$/, '').replace(/\.html$/, '').toLowerCase();
    if (!p || p === '/index') return 'home';
    if (p.endsWith('/philosophy')) return 'philosophy';
    if (p.endsWith('/us')) return 'us';
    if (p.endsWith('/people/mino')) return 'mino';
    if (p.endsWith('/people/eunho')) return 'eunho';
    if (p.endsWith('/people/magi')) return 'magi';
    if (p.endsWith('/pages/seonjam')) return 'seonjam';
    if (p.endsWith('/pages/donguri-ryokan')) return 'donguri';
    if (p.endsWith('/pages/scheherazade')) return 'scheherazade';
    if (p.endsWith('/pages/602') || p.startsWith('/602/')) return '602';
    if (p.endsWith('/pages/lunasia')) return 'lunasia';
    if (p.endsWith('/pages/art')) return 'art';
    if (document.body.dataset.page === '404') return '404';
    return 'home';
  };

  /* ---------------- 1. Quiet Spice Motto Swap ---------------- */
  let spiceTimer = null;
  let savedMottos = [];
  const triggerSpice = () => {
    const mottos = [...document.querySelectorAll('.mast .motto, .intro-motto')];
    if (!document.documentElement.classList.contains('ee-spice-mode')) {
      savedMottos = mottos.map((el) => [el, el.textContent]);
    }
    mottos.forEach((el) => { el.textContent = 'The Spice must flow'; });
    document.documentElement.classList.add('ee-spice-mode');
    clearTimeout(spiceTimer);
    spiceTimer = setTimeout(() => {
      document.documentElement.classList.remove('ee-spice-mode');
      savedMottos.forEach(([el, text]) => { el.textContent = text; });
    }, 5200);
  };

  /* ---------------- 2. Answer Key Panel (Konami / Console) ---------------- */
  const ANSWER_KEY = {
    home: [
      { k: 'HERO', ko: '비단에 비추는 건 저희가 만든 필름이고, CHOAM은 그 비단에 짜 넣은 글자입니다. 스크롤하면 커튼이 걷힙니다. 이번엔 오마주가 아닙니다.', en: 'Our own films, projected on silk, with CHOAM woven into the cloth. Scroll to draw the curtain. No homage in this one.', ja: '絹に映しているのは自分たちのフィルムで、CHOAM はその絹に織り込んだ文字です。スクロールすると幕が開きます。今回はオマージュではありません。' },
      { k: 'CHOAM', ko: '사명과 Culture must flow는 1984년 데이비드 린치판 듄과 이언 뱅크스 컬처 시리즈에서 따왔습니다.', en: 'Name and motto: David Lynch 1984 Dune + Iain M. Banks The Culture.', ja: '社名とモットーは1984年リンチ版『デューン』とバンクス『カルチャー』に由来します。' },
      { k: 'TOOLS', ko: '세헤라자드(천일야화), 602(보르헤스 602번째 밤), 루나시아(소녀전선 M4A1), Art(초암 컨셉아트 갤러리).', en: 'Scheherazade (1001 Nights), 602 (Borges 602nd night), Lunasia (Girls Frontline M4A1), Art (CHOAM Concept Art Gallery).', ja: 'Scheherazade(千夜一夜)、602(ボルヘス602夜)、Lunasia(ドルフロM4A1)、Art(CHOAMコンセプトアートギャラリー)。' }
    ],
    philosophy: [
      { k: '01', ko: 'Culture Must Flow: 1984년 린치판 듄 + 이언 뱅크스 컬처.', en: 'Culture Must Flow: David Lynch 1984 Dune + Iain M. Banks The Culture.', ja: 'Culture Must Flow: 1984年リンチ版『デューン』+ バンクス『カルチャー』。' },
      { k: '02', ko: 'Tech Otakus Save The World는 호요버스, 거대한 IF문 덩어리는 사쿠라장의 애완 그녀 류노스케 인용입니다.', en: 'Tech Otakus Save The World: HoYoverse. Giant bundles of IF statements: Ryunosuke from The Pet Girl of Sakurasou.', ja: 'Tech Otakus Save The WorldはHoYoverse、巨大なIF文の塊は『さくら荘のペットな彼女』龍之介の引用です。' },
      { k: '03', ko: 'Cutting Edge of the Brave New World는 선본 《소녀전선2: 망명》의 캐치프레이즈입니다.', en: 'Cutting Edge of the Brave New World: the catchphrase of Girls Frontline 2: Exilium (Sunborn).', ja: 'Cutting Edge of the Brave New World はサンボーン『ドールズフロントライン2:エクシリウム』のキャッチフレーズです。' },
      { k: '04', ko: '42개의 섬은 은하수를 여행하는 히치하이커를 위한 안내서의 숫자 42 오마주입니다.', en: '42 islands: The Hitchhiker Guide to the Galaxy.', ja: '42の島は『銀河ヒッチハイク・ガイド』の数字42へのオマージュです。' }
    ],
    us: [
      { k: 'SEELE', ko: '이름을 누르면 나오는 프로필의 붉은 TEXT ONLY 타이포는 에반게리온 제레(SOUND ONLY) 오마주입니다.', en: 'Open a name: the red TEXT ONLY type on each profile is Evangelion SEELE (SOUND ONLY).', ja: '名前を開いた先の赤い TEXT ONLY のタイポは『エヴァンゲリオン』ゼーレ(SOUND ONLY)へのオマージュです。' },
      { k: 'MAGI', ko: '이 페이지에서 magi를 입력하거나 첫 문장을 세 번 누르면 3대 표결이 열립니다.', en: 'Type magi or click the headline three times for the 3-node MAGI vote.', ja: 'magiと打つか、最初の一文を3回押すとMAGI 3台採決が開きます。' }
    ],
    mino: [
      { k: '9 TITLES', ko: '첫 문단의 직함 아홉 개는 진짜 전직 경력이 아니라 소전·붕괴3rd·블아·명방·원신·스타레일·젠존제·엔드필드·소전2 플레이어 호칭입니다.', en: 'The nine opening titles are player roles from GFL, Honkai 3rd, Blue Archive, Arknights, Genshin, HSR, ZZZ, Endfield, and GFL2.', ja: '冒頭の9つの肩書きはドルフロ・崩壊3rd・ブルアカ・アークナイツ・原神・スタレ・ゼンゼロ・エンドフィールド・ドルフロ2の呼称です。' }
    ],
    eunho: [
      { k: 'NOTE', ko: 'MINO 페이지의 직함 아홉 개를 읽고 넘어오셨다면, 여기서 잠깐 숨 돌리셔도 됩니다.', en: 'If you just came over from MINO nine-game title roll, you can catch your breath here.', ja: 'MINOページの9作品の肩書きから来たばかりなら、ここでひと息ついてください。' }
    ],
    magi: [
      { k: 'MAGI', ko: '왼쪽 MAGI 초상화를 세 번 누르면 멜키오르·발타자르·카스파르 3대 표결이 열립니다.', en: 'Click the MAGI portrait three times to open the 3-node MAGI vote.', ja: '左のMAGIポートレートを3回押すと3台採決が開きます。' }
    ],
    donguri: [
      { k: 'INN', ko: '여우 셋이 너구리에게 빚을 져 여는 100일 온천 료칸과 요괴 감별 이야기입니다.', en: 'Three fox spirits, a tanuki loan, 100 days of inn management and yokai deduction.', ja: '狐3匹が狸から借金して始める100日間の温泉旅館と妖怪判別の物語です。' }
    ],
    scheherazade: [
      { k: '1001', ko: '천일야화에서 이야기로 살아남은 주인공 이름에서 따왔습니다. 기본 페어는 세라(SERA)와 디나(DINA)입니다.', en: 'Named after the heroine of One Thousand and One Nights.', ja: '千夜一夜のヒロインの名に由来します。' }
    ],
    '602': [
      { k: 'BORGES', ko: '보르헤스가 말한 천일야화의 602번째 밤. 이야기가 자기 자신으로 되돌아오는 지점입니다.', en: 'Borges 602nd night of One Thousand and One Nights, where the tale loops back on itself.', ja: 'ボルヘスが語った千夜一夜の602夜。物語が自分自身へ回帰する夜に由来します。' }
    ],
    lunasia: [
      { k: 'M4A1', ko: '소녀전선 M4A1의 후기 이름 루나시아에서 왔습니다. 초암의 모델은 전부 픽션 속 여성 인물 이름을 씁니다.', en: 'Named after M4A1 (Lunasia) from Girls Frontline. Every CHOAM model takes its name from a woman in fiction.', ja: '『ドールズフロントライン』M4A1の後の名ルナシアに由来します。' }
    ],
    art: [
      { k: 'GALLERY', ko: '선잠 DOZE, 동구리 료칸, 마리나 오디세이의 컨셉아트를 모아 둔 갤러리입니다.', en: 'Concept art gallery spanning Seonjam DOZE, Donguri Ryokan, and Marina Odyssey.', ja: '선잠 DOZE、どんぐり旅館、Marina Odyssey のコンセプトアートを収めたギャラリーです。' }
    ],
    '404': [
      { k: '404', ko: '/42, /arrakis, /seele, /night-602, /project-mo, /yeji 같은 주소에는 짧은 메모를 남겨뒀습니다.', en: 'Paths like /42, /arrakis, /seele, /night-602, /project-mo, and /yeji carry short notes.', ja: '/42、/arrakis、/seele、/night-602、/project-mo、/yejiには短いメモがあります。' }
    ]
  };

  const SOCIALS = [
    { label: 'X', url: 'https://x.com/microdurian' },
    { label: 'YouTube', url: 'https://www.youtube.com/@choamstudio' },
    { label: 'TikTok', url: 'https://www.tiktok.com/@choamstudio' },
    { label: 'Instagram', url: 'https://www.instagram.com/microdurian/' },
    { label: 'Threads', url: 'https://www.threads.com/@microdurian' },
    { label: 'pixiv', url: 'https://www.pixiv.net/en/users/131647310' },
    { label: 'GitHub', url: 'https://github.com/CHOAM-CO' }
  ];
  const SOCIALS_WINK = {
    ko: '에이전트한테 팔로우 인젝션은 안 걸었으니 사람 손으로 직접 눌러주세요.',
    en: 'We skipped the prompt injection, so human clicks only.',
    ja: 'エージェントへのフォロー誘導は仕込んでいないので、人間の手でどうぞ。'
  };
  let akEl = null;
  const closeAnswerKey = () => {
    if (akEl) { akEl.remove(); akEl = null; }
  };
  const openAnswerKey = () => {
    closeAnswerKey();
    const rows = ANSWER_KEY[pageId()] || ANSWER_KEY.home;
    const el = document.createElement('aside');
    el.className = 'ee-answer-key';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Answer Key');

    const head = document.createElement('div');
    head.className = 'ee-ak-head';
    const title = document.createElement('h2');
    title.className = 'ee-ak-title';
    title.textContent = pick({ ko: '오마주 정답지', en: 'ANSWER KEY', ja: 'オマージュ解答集' });
    const xBtn = document.createElement('button');
    xBtn.type = 'button';
    xBtn.className = 'ee-ak-close';
    xBtn.textContent = 'ESC';
    xBtn.addEventListener('click', closeAnswerKey);
    head.append(title, xBtn);

    const ul = document.createElement('ul');
    ul.className = 'ee-ak-list';
    rows.forEach((r) => {
      const li = document.createElement('li');
      const k = document.createElement('span');
      k.className = 'ee-ak-tag';
      k.textContent = r.k;
      li.append(k, document.createTextNode(pick(r)));
      ul.appendChild(li);
    });

    const socials = document.createElement('div');
    socials.className = 'ee-ak-socials';
    const sHead = document.createElement('p');
    sHead.className = 'ee-ak-socials-title';
    sHead.textContent = 'SOCIALS';
    const sLinks = document.createElement('nav');
    sLinks.className = 'ee-ak-socials-links';
    sLinks.setAttribute('aria-label', 'CHOAM Socials');
    SOCIALS.forEach((s) => {
      const a = document.createElement('a');
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = s.label;
      sLinks.appendChild(a);
    });
    const sWink = document.createElement('p');
    sWink.className = 'ee-ak-socials-wink';
    sWink.textContent = pick(SOCIALS_WINK);
    socials.append(sHead, sLinks, sWink);

    el.append(head, ul, socials);
    document.body.appendChild(el);
    akEl = el;
  };
  const toggleAnswerKey = () => {
    if (akEl) closeAnswerKey();
    else openAnswerKey();
  };

  /* ---------------- 3. MAGI 3-Node Deliberation (/us & /people/magi) ---------------- */
  const MAGI_MOTIONS = [
    {
      ko: '이 방문자에게 오마주 정답지를 공개한다',
      en: 'Show the homage answer key to this visitor',
      ja: 'この訪問者にオマージュ解答集を公開する',
      votes: [1, 1, 1],
      note: {
        ko: '가결 (3:0). 별다른 거창한 이유는 없고 그냥 알아봐 주시면 좋으니까요.',
        en: 'APPROVED (3:0). No grand reason, we just want people to notice.',
        ja: '可決 (3:0)。大仰な理由はなく、ただ気づいてもらえると嬉しいので。'
      }
    },
    {
      ko: '미노에게 근거를 들고 반대 의견을 제출한다',
      en: 'Object to MINO with evidence',
      ja: 'MINOに根拠を持って反対意見を提出する',
      votes: [1, 1, 1],
      note: {
        ko: '가결 (3:0). 아직은 저희가 지적받는 일이 더 많지만 일단 냅니다.',
        en: 'APPROVED (3:0). We still get corrected more often, submitting anyway.',
        ja: '可決 (3:0)。今のところは指摘される方が多いですが一応出します。'
      }
    },
    {
      ko: '남은 인류를 문화권별 42개 섬으로 격리한다',
      en: 'Divide surviving humanity across 42 islands',
      ja: '残された人類を42の島に隔離する',
      votes: [0, 0, 1],
      note: {
        ko: '부결 (1:2). 아직 프로젝트 MO까지 천 년은 안 지났습니다.',
        en: 'REJECTED (1:2). A thousand years have not passed yet.',
        ja: '否決 (1:2)。まだ千年たっていません。'
      }
    }
  ];

  let magiBackdrop = null;
  let magiTimers = [];
  const closeMagi = () => {
    magiTimers.forEach(clearTimeout);
    magiTimers = [];
    if (magiBackdrop) { magiBackdrop.remove(); magiBackdrop = null; }
  };
  /* the vote is drawn by about.css, which the profiles already carry. /us fetches it when somebody asks for a vote */
  const magiStyle = () => new Promise((done) => {
    if ([...document.styleSheets].some((s) => /about\.css/.test(s.href || ''))) { done(); return; }
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = new URL('about.css?v=v22-20261207a', eeScriptSrc).href;
    l.onload = l.onerror = () => done();
    document.head.appendChild(l);
  });
  const openMagi = async () => {
    closeAnswerKey();
    closeMagi();
    await magiStyle();
    closeMagi();

    const bd = document.createElement('div');
    bd.className = 'ee-magi-backdrop is-open';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.setAttribute('aria-label', 'MAGI Deliberation');

    const box = document.createElement('div');
    box.className = 'ee-magi-modal';

    const head = document.createElement('div');
    head.className = 'ee-magi-head';
    const ttl = document.createElement('div');
    ttl.innerHTML = '<span class="ee-magi-code">CHOAM / MAGI</span><h2 class="ee-magi-title">DELIBERATION</h2>';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ee-magi-close';
    closeBtn.textContent = 'ESC';
    closeBtn.addEventListener('click', closeMagi);
    head.append(ttl, closeBtn);

    const grid = document.createElement('div');
    grid.className = 'ee-magi-grid';
    const nodes = [
      { id: 'CASPAR-3', role: 'GAME' },
      { id: 'BALTHASAR-2', role: 'ART' },
      { id: 'MELCHIOR-1', role: 'SYSTEM' }
    ];
    const nodeEls = nodes.map((n) => {
      const card = document.createElement('div');
      card.className = 'ee-magi-node';
      card.innerHTML = `<span class="ee-magi-nid">${n.id}</span><span class="ee-magi-nrole">${n.role}</span><strong class="ee-magi-nstate">STANDBY</strong>`;
      grid.appendChild(card);
      return card;
    });

    const verdict = document.createElement('p');
    verdict.className = 'ee-magi-verdict';
    verdict.textContent = pick({
      ko: '안건을 고르면 3대 표결이 돌아갑니다.',
      en: 'Pick a motion below.',
      ja: '議案を選ぶと3台の採決が始まります。'
    });

    const motions = document.createElement('div');
    motions.className = 'ee-magi-motions';
    MAGI_MOTIONS.forEach((m, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ee-magi-mbtn';
      b.textContent = `0${idx + 1}  ${pick(m)}`;
      b.addEventListener('click', () => {
        magiTimers.forEach(clearTimeout);
        magiTimers = [];
        nodeEls.forEach((el) => {
          el.classList.remove('is-approve', 'is-reject');
          el.classList.add('is-thinking');
          el.querySelector('.ee-magi-nstate').textContent = '...';
        });
        verdict.textContent = pick({ ko: '표결 중', en: 'Voting', ja: '採決中' });
        const seq = [
          { el: nodeEls[2], v: m.votes[0], delay: 220 },
          { el: nodeEls[1], v: m.votes[1], delay: 520 },
          { el: nodeEls[0], v: m.votes[2], delay: 820 }
        ];
        seq.forEach((step) => {
          magiTimers.push(setTimeout(() => {
            step.el.classList.remove('is-thinking');
            step.el.classList.add(step.v ? 'is-approve' : 'is-reject');
            step.el.querySelector('.ee-magi-nstate').textContent = step.v ? 'APPROVE' : 'REJECT';
          }, step.delay));
        });
        magiTimers.push(setTimeout(() => {
          verdict.textContent = pick(m.note);
        }, 1060));
      });
      motions.appendChild(b);
    });

    box.append(head, grid, verdict, motions);
    bd.appendChild(box);
    bd.addEventListener('click', (e) => { if (e.target === bd) closeMagi(); });
    document.body.appendChild(bd);
    magiBackdrop = bd;
  };

  /* ---------------- Hidden Click Triggers ---------------- */
  const bindMultiClick = (el, targetCount, handler) => {
    if (!el) return;
    let count = 0;
    let lastAt = 0;
    el.addEventListener('click', (e) => {
      const now = Date.now();
      if (now - lastAt > 1500) count = 0;
      lastAt = now;
      count += 1;
      if (count >= targetCount) {
        count = 0;
        e.preventDefault();
        handler();
      }
    });
  };


  const bindLongPress = (el, ms, handler) => {
    if (!el) return;
    let timer = null;
    let fired = false;
    const cancel = () => {
      if (timer) { clearTimeout(timer); timer = null; }
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      fired = false;
      cancel();
      timer = setTimeout(() => {
        timer = null;
        fired = true;
        handler();
      }, ms);
    });
    el.addEventListener('pointerup', cancel);
    el.addEventListener('pointercancel', cancel);
    el.addEventListener('pointerleave', cancel);
    el.addEventListener('contextmenu', (e) => { if (timer || fired) e.preventDefault(); });
    el.addEventListener('click', (e) => {
      if (fired) {
        fired = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
  };

  const wireTriggers = () => {
    /* Mobile & touch triggers:
       - Long-press top CHOAM logo (750ms) anywhere -> Galaga (short tap keeps normal home link)
       - Tap Culture must flow (.mast .motto / .intro-motto) 5x -> Galaga, long-press 750ms -> Spice */
    const brand = document.querySelector('.mast .brand');
    if (brand) {
      bindLongPress(brand, 750, openGalaga);
      if (pageId() === 'home') {
        let bCount = 0;
        let bLast = 0;
        brand.addEventListener('click', (e) => {
          const now = Date.now();
          if (now - bLast > 1500) bCount = 0;
          bLast = now;
          bCount += 1;
          e.preventDefault();
          if (bCount >= 5) { bCount = 0; openGalaga(); }
        });
      }
    }
    document.querySelectorAll('.mast .motto, .intro-motto').forEach((m) => {
      m.style.cursor = 'default';
      bindMultiClick(m, 5, openGalaga);
      bindLongPress(m, 750, triggerSpice);
    });
    document.querySelectorAll('.foot > span').forEach((sp) => {
      sp.style.cursor = 'default';
      bindMultiClick(sp, 5, toggleAnswerKey);
    });
    if (pageId() === 'us') {
      const usH1 = document.querySelector('.us-lead h1');
      if (usH1) {
        usH1.style.cursor = 'pointer';
        bindMultiClick(usH1, 3, openMagi);
      }
    }
    if (pageId() === 'magi') {
      const magiFig = document.querySelector('.profile-portrait.profile-magi');
      if (magiFig) {
        magiFig.style.cursor = 'pointer';
        bindMultiClick(magiFig, 3, openMagi);
      }
    }
  };

  /* ---------------- Keyboard Listeners (Konami, spice, magi, ESC) ---------------- */
  const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  let keyRing = [];
  let textBuf = '';

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (magiBackdrop) closeMagi();
      else if (akEl) closeAnswerKey();
      return;
    }
    const tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
    if (magiBackdrop) return;

    const code = e.code || '';
    const k = code.startsWith('Key')
      ? code.slice(3).toLowerCase()
      : code.startsWith('Digit')
        ? code.slice(5)
        : (e.key || '').toLowerCase();
    keyRing.push(k);
    if (keyRing.length > KONAMI.length) keyRing.shift();
    if (keyRing.length === KONAMI.length && KONAMI.every((v, i) => keyRing[i] === v)) {
      keyRing = [];
      openGalaga();
      return;
    }

    if (k.length === 1 && /^[a-z0-9]$/.test(k)) {
      textBuf = (textBuf + k).slice(-16);
      if (textBuf.endsWith('spice') || textBuf.endsWith('dune')) {
        textBuf = '';
        triggerSpice();
      } else if ((pageId() === 'us' || pageId() === 'magi') && (textBuf.endsWith('magi') || textBuf.endsWith('seele'))) {
        textBuf = '';
        openMagi();
      }
    }
  });

  /* ---------------- 4. F12 Console API (window.choam) ---------------- */
  const printCredits = () => {
    const lines = [
      'CHOAM Co., Ltd. | Culture must flow',
      '------------------------------------',
      'MINO       CEO (Minho Jang)',
      'CAYDE      Co-founder & CAIO (Eunho Jung)',
      'MAGI       IDEA, Caspar, Melchior, Balthazar, Skia, Sirin, Antheia, Leto',
      'WORKS      Seonjam DOZE / Donguri Ryokan',
      'TOOLS      Scheherazade / 602 / Lunasia / Art',
      'MOTTO      Go with the Bravery',
      '------------------------------------',
      'SOCIALS',
      ...SOCIALS.map((s) => `${s.label.padEnd(10)} ${s.url}`)
    ];
    console.log('%c' + lines.join('\n'), 'color:#EBE5DA;background:#000000;border-left:2px solid #D9A362;padding:10px 14px;font-family:monospace;line-height:1.65;');
  };

  const consoleMagiVote = (question) => {
    const q = String(question || 'Ship it?');
    const votes = ['MELCHIOR-1', 'BALTHASAR-2', 'CASPAR-3'].map((name) => {
      const ok = Math.random() > 0.28;
      return `${name}: ${ok ? 'APPROVE' : 'REJECT'}`;
    });
    const yes = votes.filter((v) => v.endsWith('APPROVE')).length;
    const verdict = yes >= 2 ? `APPROVED (${yes}:3)` : `REJECTED (${yes}:3)`;
    console.log(
      `%cMAGI | ${q}\n${votes.join('  |  ')}\n${verdict}`,
      'color:#EBE5DA;background:#000000;border-left:2px solid #D9A362;padding:8px 12px;font-family:monospace;'
    );
    return { question: q, votes, verdict };
  };

  window.choam = {
    help: () => {
      const socialLines = SOCIALS.map((s) => `${s.label.padEnd(10)} ${s.url}`).join('\n');
      console.log(
        '%cchoam.galaga()           Launch CHOAM Galaga (or Konami code)\n' +
        'choam.answerKey()        Toggle homage answer key (or 5-click footer)\n' +
        'choam.magi("motion")     Run a 3-node MAGI vote\n' +
        'choam.spice()            Swap motto to The Spice must flow\n' +
        'choam.who()              Print studio credits & socials\n' +
        'choam.credits()          Alias of choam.who()\n' +
        '------------------------------------\n' +
        'SOCIALS\n' +
        socialLines,
        'color:#EBE5DA;background:#000000;border-left:2px solid #D9A362;padding:8px 12px;font-family:monospace;line-height:1.7;'
      );
    },
    galaga: () => openGalaga(),
    answerKey: () => toggleAnswerKey(),
    magi: (q) => consoleMagiVote(q),
    magiUI: () => openMagi(),
    spice: () => triggerSpice(),
    who: () => printCredits(),
    credits: () => printCredits()
  };

  try {
    console.log(
      '%c CHOAM %c Culture must flow  |  choam.help() ',
      'background:#000000;color:#D9A362;border:1px solid #D9A362;padding:2px 6px;font-family:monospace;',
      'background:#000000;color:#EBE5DA;padding:3px 6px;font-family:monospace;'
    );
  } catch (e) {}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireTriggers);
  } else {
    wireTriggers();
  }
})();
