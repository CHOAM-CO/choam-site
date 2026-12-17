/* CHOAM site gallery. index.html shows every project; pages/<id>.html sets <body data-project="<id>">
   and shows that project only, opening on its details. download.html only uses the menu. */
(() => {
  const ROOT = new URL('.', document.currentScript.src); /* site root, works under / and over file:// */
  const url = path => new URL(path, ROOT).href;

  /* Feature graphics: drawn diagrams of what the copy says, for products without approved imagery.
     They are labelled as graphics and are not app screenshots or model output.
     r2: the same diagrams unpacked from their card. No outer frame, no boxed rows: each one is set straight onto
     the horizon plate at 720x540, lit by one pool of light, with type sized per screen in style.css. */
  const POOL = (id, cx, cy, rx, ry, a = .16) => `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#d9a362" stop-opacity="${a}"/><stop offset="1" stop-color="#d9a362" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
  const FEAT = {
    '602-lost': (l = 'en') => {
      const col = [48, 128, 208, 288, 368], ys = [[432], [408, 456], [394, 419, 445, 470], [386, 400, 414, 428, 442, 456, 470, 484], Array.from({ length: 16 }, (_, k) => 380 + k * 7.0)];
      let tree = '';
      for (let c = 0; c < 4; c++) ys[c].forEach((y, i) => { tree += `<path class="sd" d="M${col[c]} ${y}L${col[c + 1]} ${ys[c + 1][2 * i]}M${col[c]} ${y}L${col[c + 1]} ${ys[c + 1][2 * i + 1]}"/>`; });
      ys.forEach((a, c) => a.forEach(y => { tree += `<circle class="${c === 4 ? 'bg' : 'tn'}" cx="${col[c]}" cy="${y}" r="${c === 4 ? 2.2 : c === 3 ? 2.8 : 3.6}"/>`; }));
      const t = l === 'ko' ? {
        kicker: '01 · 게임 없이 바로 돌려보는 작업실',
        h1: '게임 클라이언트가 없어도', h2: '쓴 자리에서 바로 돌려보는 이야기',
        ln: '1장 · 14행', quote: '“우산 없으면 내 거 같이 쓰고 갈래?”', play: '▶ 조건 바꿔 가며 바로 플레이',
        r1: ['호감도 20', '“됐어, 뛰어가면 돼.”'],
        r2: ['호감도 80', '“정류장까지만 같이 가자.”'],
        r3: ['주사위 실패', '“다친 데부터 먼저 보자.”'],
        foot: '게임 빌드를 기다리지 않고, 호감도와 주사위 결과를 그 자리에서 바꿔 가며 대사 호흡을 맞춥니다'
      } : l === 'ja' ? {
        kicker: '01 · ゲームなしでその場で動かせる作業室',
        h1: 'ゲームクライアントがなくても', h2: '書いたその場ですぐ遊べる物語',
        ln: '第1章 · 14行', quote: '「傘がないなら一緒に入ってく？」', play: '▶ 条件を変えながらすぐ再生',
        r1: ['好感度 20', '「いいよ、走って帰るから」'],
        r2: ['好感度 80', '「バス停までなら一緒に行こ」'],
        r3: ['ダイス失敗', '「怪我の手当てが先だよ」'],
        foot: 'ゲームビルドを待たずに、好感度やダイス結果をその場で変えながらセリフの呼吸を確かめます'
      } : {
        kicker: '01 · PLAYTEST WITHOUT A GAME BUILD',
        h1: 'Even without a game client,', h2: 'play your story right where you write',
        ln: 'Ch.1 · Ln 14', quote: '“Share my umbrella if you forgot yours?”', play: '▶ Playtest with live state switches',
        r1: ['Affinity 20', '“I’m fine, I’ll just run.”'],
        r2: ['Affinity 80', '“Just to the bus stop, then.”'],
        r3: ['Dice Fail', '“Let’s check that scrape first.”'],
        foot: 'Test how every line reads across different affinity levels and dice rolls without waiting on a build'
      };
      return `<rect width="720" height="540" fill="#0B0C0D" stroke="rgba(235,229,218,0.16)" stroke-width="1"/>
      <path d="M 32 320 H 688 M 388 352 V 492" stroke="rgba(235,229,218,0.14)" stroke-width="1"/>
      <path d="M 32 314 V 326 M 26 320 H 38 M 688 314 V 326 M 682 320 H 694" stroke="#D9A362" stroke-width="1.4"/>
      <line x1="40" y1="54" x2="40" y2="70" stroke="#D9A362" stroke-width="2"/>
      <text x="52" y="67" font-size="13" font-weight="650" letter-spacing="1.2" fill="rgba(235,229,218,0.58)">${t.kicker}</text>
      <text x="40" y="112" font-size="15.5" font-weight="600" fill="rgba(235,229,218,0.46)">${t.ln}</text>
      <text x="128" y="112" font-size="16.5" font-weight="600" fill="#EBE5DA">${t.quote}</text>
      <text x="432" y="112" font-size="15" font-weight="720" fill="#D9A362">${t.play}</text>
      <text x="40" y="196" font-size="46" font-weight="850" letter-spacing="-2.1" fill="#EBE5DA">${t.h1}</text>
      <text x="40" y="254" font-size="46" font-weight="850" letter-spacing="-2.1" fill="#D9A362">${t.h2}</text>
      ${tree}
      <text class="xm sm2 dim" x="408" y="388">${t.r1[0]}</text><text class="xm sm2" x="680" y="388" text-anchor="end">${t.r1[1]}</text>
      <text class="xm sm2 em" x="408" y="432">${t.r2[0]}</text><text class="xm sm2 em" x="680" y="432" text-anchor="end">${t.r2[1]}</text>
      <text class="xm sm2 dim" x="408" y="476">${t.r3[0]}</text><text class="xm sm2" x="680" y="476" text-anchor="end">${t.r3[1]}</text>
      <text x="40" y="518" font-size="14.5" font-weight="500" fill="rgba(235,229,218,0.62)">${t.foot}</text>`;
    },
    '602-qa': (l = 'en') => {
      const t = l === 'ko' ? {
        kicker: '02 · AI와 함께 고치고 막힌 길은 미리 잡기',
        h1: '막히는 대사는 AI와 같이 고치고', h2: '꼬인 선택지는 켜기 전에 끝',
        dead: '조건이 꼬여 못 들어가는 선택지 · 게임을 켜기 전에 미리 표시',
        ref: '1장 · 비 오는 하굣길 (14~16줄)  ·  AI가 고쳐 본 대사',
        stAsk: '고르기 전', stOk: '원고에 넣음', stNo: '원래대로',
        d1: '- 기존: “우산 없으면 내 거 같이 쓰고 갈래?”',
        d2: '+ 새 대사: “비 오는데 그냥 가려고? 우산 하나니까 이리 와.” (뒤쪽 3장까지 이어짐 ✓)',
        prompt: '마음에 드는 대사를 눌러 원고에 바로 넣어 보세요',
        okLabel: '이걸로 바꾸기', noLabel: '원래대로',
        savedOk: '새 대사로 바꿨습니다', savedNo: '원래 쓴 대사로 뒀습니다',
        resetAria: '다시 보기', resetLabel: '↺ 다시'
      } : l === 'ja' ? {
        kicker: '02 · AI と一緒に直して塞がった道は先に防ぐ',
        h1: '詰まったセリフは AI と一緒に直し', h2: '絡んだ選択肢は起動前に解決',
        dead: '条件が絡んで入れない選択肢 · 実行前に自動で表示',
        ref: '第1章 · 雨の下校道 (14〜16行)  ·  AI エージェントのセリフ修正案',
        stAsk: '確認待ち', stOk: '反映済み', stNo: '差戻し済み',
        d1: '- 変更前: 「傘がないなら一緒に入ってく？」',
        d2: '+ 提案: 「この雨の中を行く気？傘は一本しかないからこっち来て」(第3章まで接続異常なし ✓)',
        prompt: '気に入った修正案をクリックして反映:',
        okLabel: '承認', noLabel: '差戻し',
        savedOk: '原稿に反映しました', savedNo: '差戻し · 元のセリフを維持します',
        resetAria: 'やり直す', resetLabel: '↺ 戻す'
      } : {
        kicker: '02 · CO-WRITE WITH AI & CATCH DEAD ENDS EARLY',
        h1: 'Polish tough lines with AI;', h2: 'catch broken choices before launch',
        dead: 'Unreachable choice flagged automatically before launch',
        ref: 'Ch.1 · Rainy Walk Home (Ln 14-16)  ·  AI agent line suggestion',
        stAsk: 'Pending', stOk: 'Applied', stNo: 'Rejected',
        d1: '- Old: “Share my umbrella if you forgot yours?”',
        d2: '+ New: “Walking out in this rain? I only have one umbrella, get over here.” (Ch.3 links intact ✓)',
        prompt: 'Click Approve or Reject on the suggested line:',
        okLabel: 'Approve', noLabel: 'Reject',
        savedOk: 'Applied to manuscript', savedNo: 'Rejected · original kept',
        resetAria: 'Reset', resetLabel: '↺ Reset'
      };
      return `<rect width="720" height="540" fill="#0B0C0D" stroke="rgba(235,229,218,0.16)" stroke-width="1"/>
      <path d="M 32 292 H 688" stroke="rgba(235,229,218,0.14)" stroke-width="1"/>
      <path d="M 32 286 V 298 M 26 292 H 38 M 688 286 V 298 M 682 292 H 694" stroke="#D9A362" stroke-width="1.4"/>
      <line x1="40" y1="52" x2="40" y2="68" stroke="#D9A362" stroke-width="2"/>
      <text x="52" y="65" font-size="13" font-weight="650" letter-spacing="1.2" fill="rgba(235,229,218,0.58)">${t.kicker}</text>
      <path d="M 40 108 L 136 108 C 176 108, 194 90, 236 90 L 352 90" fill="none" stroke="rgba(235,229,218,0.42)" stroke-width="1.5"/>
      <path d="M 136 108 L 352 108" fill="none" stroke="#D9A362" stroke-width="1.8"/>
      <path d="M 136 108 C 176 108, 194 128, 236 128" fill="none" stroke="#C95A4B" stroke-width="2" stroke-dasharray="5 4"/>
      <circle cx="236" cy="128" r="4.5" fill="#C95A4B"/>
      <text x="252" y="133" font-size="14.5" font-weight="700" fill="#F2A696">${t.dead}</text>
      <text x="40" y="196" font-size="44" font-weight="850" letter-spacing="-2.1" fill="#EBE5DA">${t.h1}</text>
      <text x="40" y="252" font-size="44" font-weight="850" letter-spacing="-2.1" fill="#D9A362">${t.h2}</text>
      <text x="40" y="334" font-size="14.5" font-weight="650" fill="#D9A362">${t.ref}</text>
      <text class="xm sm2 dim stt s-ask" x="680" y="334" text-anchor="end">${t.stAsk}</text><text class="xm sm2 em stt s-ok" x="680" y="334" text-anchor="end">${t.stOk}</text><text class="xm sm2 dim stt s-no" x="680" y="334" text-anchor="end">${t.stNo}</text>
      <g class="diff">
        <text class="xm sm2 dim" x="40" y="374">${t.d1}</text>
        <text class="xm sm2 em" x="40" y="406">${t.d2}</text>
      </g>
      <text class="xm sm2 dim" x="40" y="482">${t.prompt}</text>
      <g class="asks">
        <g class="pick" data-ai-pick="ok" role="button" tabindex="0" aria-label="${t.okLabel}"><rect class="pk" x="396" y="450" width="136" height="48" rx="0"/><text class="xn" x="464" y="482" text-anchor="middle">${t.okLabel}</text></g>
        <g class="pick" data-ai-pick="no" role="button" tabindex="0" aria-label="${t.noLabel}"><rect class="pk" x="548" y="450" width="136" height="48" rx="0"/><text class="xn" x="616" y="482" text-anchor="middle">${t.noLabel}</text></g>
      </g>
      <g class="after">
        <text class="xm sm2 em a-ok" x="380" y="482">${t.savedOk}</text><text class="xm sm2 em a-no" x="340" y="482">${t.savedNo}</text>
        <g class="pick" data-ai-pick="ask" role="button" tabindex="0" aria-label="${t.resetAria}"><rect class="pk" x="572" y="450" width="112" height="48" rx="0"/><text class="xm em" x="628" y="481" text-anchor="middle">${t.resetLabel}</text></g>
      </g>`;
    },
    '602-run': (l = 'en') => {
      const t = l === 'ko' ? {
        kicker: '03 · 원고만 고치면 게임 화면도 바로 끝',
        bLeft: '작가가 쓴 대사 · 표정 · 연출', bMid: '엑셀 시트로 쪼개기 없음 · 프로그래머에게 다시 옮겨 달라 부탁할 필요 없음', bRight: 'Unity · Unreal · Godot 바로 반영',
        h1: '다 쓴 원고 한 벌 그대로', h2: '옮겨 적지 않고 바로 게임으로',
        sub1: '원고에서 대사 한 줄이나 표정 신호를 고치면,',
        sub2: '다시 코딩할 필요 없이 게임 화면 속 캐릭터 대사가 그대로 바뀝니다.'
      } : l === 'ja' ? {
        kicker: '03 · 原稿を直せばゲーム画面もそのまま完了',
        bLeft: '作家が書いたセリフ・表情・演出', bMid: 'Excel への分割なし · プログラマーへ書き直しを頼む手間なし', bRight: 'Unity · Unreal · Godot すぐ反映',
        h1: '書き上げた原稿一式を', h2: '書き直さずそのままゲームへ',
        sub1: '原稿でセリフや表情の合図を一行直せば、',
        sub2: 'コードを書き直さなくてもゲーム画面のキャラクターがそのまま動きます。'
      } : {
        kicker: '03 · EDIT THE MANUSCRIPT, UPDATE THE GAME',
        bLeft: 'Writer’s lines, expressions & cues', bMid: 'No chopping into spreadsheets · No waiting on programmers to re-script lines', bRight: 'Live in Unity · Unreal · Godot',
        h1: 'One finished manuscript', h2: 'straight into the game as written',
        sub1: 'Tweak a line of dialogue or an expression cue in your manuscript,',
        sub2: 'and the character on screen updates without touching game code.'
      };
      return `<rect width="720" height="540" fill="#0B0C0D" stroke="rgba(235,229,218,0.16)" stroke-width="1"/>
      <path d="M 32 236 H 688" stroke="rgba(235,229,218,0.14)" stroke-width="1"/>
      <path d="M 32 230 V 242 M 26 236 H 38 M 688 230 V 242 M 682 236 H 694" stroke="#D9A362" stroke-width="1.4"/>
      <line x1="40" y1="54" x2="40" y2="70" stroke="#D9A362" stroke-width="2"/>
      <text x="52" y="67" font-size="13" font-weight="650" letter-spacing="1.2" fill="rgba(235,229,218,0.58)">${t.kicker}</text>
      <text x="40" y="138" font-size="22" font-weight="760" letter-spacing="-0.6" fill="#EBE5DA">${t.bLeft}</text>
      <line x1="306" y1="130" x2="386" y2="130" stroke="#D9A362" stroke-width="2"/>
      <polygon points="384,124 398,130 384,136" fill="#D9A362"/>
      <text x="412" y="138" font-size="20.5" font-weight="760" letter-spacing="-0.5" fill="#D9A362">${t.bRight}</text>
      <text x="40" y="182" font-size="15" font-weight="550" fill="rgba(235,229,218,0.54)">${t.bMid}</text>
      <text x="40" y="348" font-size="46" font-weight="850" letter-spacing="-2.1" fill="#EBE5DA">${t.h1}</text>
      <text x="40" y="408" font-size="46" font-weight="850" letter-spacing="-2.1" fill="#D9A362">${t.h2}</text>
      <text x="40" y="488" font-size="15.5" font-weight="460" fill="rgba(235,229,218,0.72)">${t.sub1} ${t.sub2}</text>`;
    }
  };
  /* Anatomy-guided figures (kind 'fig', 2026-10-12) */

  const seonjamMemos = [
    '02 / 28mm f/2.0 · 1/250s · ISO 1600',
    '03 / 28mm f/1.4 · 1/125s · ISO 800',
    '04 / 28mm f/2.8 · 1/12s · ISO 1600'
  ].map(memo => ({ memo }));
  const seonjamWip = {
    en: { memo: 'Work in progress. Does not represent final game quality.', wip: true },
    ko: { memo: '개발 중인 화면으로 게임의 최종 퀄리티가 아닙니다', wip: true },
    ja: { memo: '開発中の画面です。最終的なクオリティではありません。', wip: true }
  };

  const PROJECTS = [
    {
      id: 'scheherazade',
      title: 'Scheherazade',
      title_ko: '',
      status: 'v1.3.1 · Free Desktop Agent & Companion',
      headline: 'An agent that takes a thousand and one nights in stride',
      summary: 'She doesn’t forget what you said yesterday, helps with your work, and makes hanging out fun. Swap brains anytime while your memory stays as plain files on your PC, a free desktop app right between an agent and a companion.',
      description: [
        [
          { display: 'You warm up to someone not because they work hard, but when they don’t forget what you said.' },
          'She jots down passing remarks and habits as plain files on your PC and picks right back up the next day. Swap between your Claude, ChatGPT, or Gemini subscription and local models anytime without losing the time you built together.'
        ],
        [
          { display: 'Small talk alone gets old in two days; real help is what makes you open her every morning.' },
          'With a built-in browser and direct screen control, a quick message from your phone is enough for your home PC to finish the job. Multi-Profile windows and a USB Portable drive carry your context wherever you work.'
        ],
        [
          { display: 'When she’s helpful and fun to hang out with, even a small slip-up makes you smile.' },
          'Living on your desktop, she pokes you about yesterday’s promise and checks your schedule and the weather before you head out, somewhere between an agent and a companion, free forever with no account.'
        ]
      ],
      ko: {
        status: 'v1.3.1 · 무료 데스크톱 에이전트 · 컴패니언',
        headline: '천하루밤도 거뜬한 에이전트',
        summary: '내가 어제 한 말을 잊지 않고, 옆에서 일도 거들어주며 수다 떨다 보면 어느새 정이 듭니다. 두뇌는 바꿔도 기억은 내 컴퓨터에 그대로 남는 무료 데스크톱 앱입니다.',
        description: [
          [
            { display: '일을 잘해서라기보단, 내가 한 말을 안 까먹을 때 ‘어, 이거 좀 좋은데?’ 싶잖아요.' },
            '며칠 전에 스치듯 한 말이나 내 취향까지 내 컴퓨터에 파일로 적어 두고 다음 날 대화를 이어갑니다. 쓰던 Claude·ChatGPT·Gemini 구독이나 로컬 모델 중 무엇으로 두뇌를 바꿔도 같이 쌓은 기억은 그대로 남습니다.'
          ],
          [
            { display: '수다만 떠는 캐릭터는 이틀이면 안 켜게 되지만, 실제로 도움이 되면 매일 찾게 되거든요.' },
            '전용 브라우저와 화면을 직접 다루는 손발이 있어, 밖에서 메신저로 한마디만 던져 두면 집 컴퓨터에서 알아서 일을 마쳐 둡니다. 창마다 기억을 나누는 멀티 프로필과 USB 포터블로 어디서든 어제 하던 일을 이어갑니다.'
          ],
          [
            { display: '도움이 되는 데다 같이 노는 시간까지 즐거우면, 가끔 삐끗해도 ‘그럴 수 있지’ 하고 넘어가게 되니까요.' },
            '바탕화면에 늘 함께 머물며 어제 한 약속을 먼저 콕 찌르고, 집 나서기 전엔 일정과 날씨를 보고 한마디 건넵니다. 에이전트와 컴패니언 그 사이 어딘가에서, 구독료도 계정도 없이 무료로 함께합니다.'
          ]
        ]
      },
      ja: {
        status: 'v1.3.1 · 無料デスクトップエージェント & コンパニオン',
        headline: '千夜一夜も余裕のエージェント',
        summary: '昨日の言葉を忘れず、作業も手伝いながら話し相手になってくれるうちに愛着が湧いてきます。頭脳を替えても記憶は手元の PC に残る無料デスクトップアプリです。',
        description: [
          [
            { display: '仕事が速いからではなく、ふと口にした言葉を忘れない時に心は動きます。' },
            '何気ない一言や好みを PC 内のファイルに書き留め、翌日も続きから話せます。普段の Claude・ChatGPT・Gemini やローカルモデルのどれへ頭脳を替えても、積み重ねた記憶はそのまま残ります。'
          ],
          [
            { display: 'おしゃべりだけなら二日で飽きますが、本当に役に立てば毎日開くようになります。' },
            '専用ブラウザと画面操作の手足を備え、外からチャットで一言頼めば自宅 PC で作業を片づけておきます。窓ごとに記憶を分けるマルチプロファイルと USB ポータブルで、どこでも昨日の続きから使えます。'
          ],
          [
            { display: '頼りになって一緒に過ごす時間も楽しければ、たまのうっかりも「まあいいか」と笑えます。' },
            'デスクトップの片隅で昨日の約束を先に突っ込み、出かける前には予定と天気を見て一言かけます。エージェントとコンパニオンのあいだで、課金もアカウントもなしでずっと無料で過ごせます。'
          ]
        ]
      },
      action: { label: 'Get', href: 'download', os: true },
      field: 'sch',
      art: [0, 1, 2],
      panels: [
        { kind: 'video', src: 'assets/video/scheherazade-v4.mp4?v=20261202b', ar: 16 / 9, cap: 'Scheherazade · Seoul theme', capKo: '세헤라자드 · 서울 테마 실사용 데모', capJa: 'Scheherazade · ソウルテーマ実機デモ', alt: 'Scheherazade 60fps product film in Seoul theme', altKo: '서울 테마 세헤라자드 60fps 데모 영상', altJa: 'ソウルテーマ Scheherazade 60fps デモ映像' },
        { kind: 'chat',
          cap: 'Real exchange · Remembering a passing remark from yesterday across model swaps',
          capKo: '실제 대화 · 어제 스치듯 흘린 말까지 기억하고 챙겨 주는 순간',
          capJa: '実際の会話 · 昨日ふと漏らした一言まで覚えて気を利かせる瞬間',
          alt: 'Chat figure: yesterday the user complained that tables are hard to read; today the user asks for an exam cheat sheet, and Sera remembers both yesterday’s preference and last week’s missed questions (2 and 5).',
          altKo: '대화 그림: 어제 밤 표가 눈에 안 들어온다고 흘린 말과 지난번 2·5번 오답 기록을 기억해, 표 대신 한 줄 요약으로 2·5번 유형부터 맨 위에 챙겨 줍니다.',
          altJa: 'チャットの図: 昨夜「表は頭に入らない」と漏らした言葉と前回の2・5番の誤答記録を覚えており、表を省いた一行要約で2・5番から先にまとめて渡します。',
          en: [
            { t: 'poster', h1: 'Even a passing remark from yesterday,', h2: 'she remembers without being told twice.', num: '01 · MEMORY THAT STICKS' },
            { t: 'bub', side: 'in', time: 'Yesterday 23:18', p: [{ s: 'Ugh, tables never stick in my head. Exam tomorrow and I’m cooked' }] },
            { t: 'bub', side: 'in', time: 'Today 09:10', p: [{ s: 'Sera, make me a last-minute cram sheet before the exam' }] },
            { t: 'sys', k: 'memory/study_notes.md · kept across brain swap (Claude → Gemini)', l: [
              { s: 'Last quiz · missed types 2 & 5 → put at the very top', add: 1 },
              { s: 'Yesterday (23:18) · "hates tables, prefers one-line notes" applied', add: 1 } ] },
            { t: 'bub', side: 'out', time: 'Today 09:10', p: [{ s: 'You said tables don’t stick yesterday, so I wrote ' }, { s: 'one-line notes', em: 1 }, { s: ' instead! Put ' }, { s: 'types 2 and 5', em: 1 }, { s: ' right at the top since those tripped you up last time.' }] },
            { t: 'sheet', k: 'ONE-LINE CRAM SHEET · 5 ITEMS (2 & 5 FIRST)', rows: [
              { n: '1', w: 58 }, { n: '2', w: 82, on: 1 }, { n: '3', w: 48 }, { n: '4', w: 64 }, { n: '5', w: 76, on: 1 } ] }
          ],
          ko: [
            { t: 'poster', h1: '내가 어제 흘린 말을', h2: '오늘도 기억하는 사이', num: '01 · 흘려 한 말도 기억하는 사이' },
            { t: 'bub', side: 'in', time: '어제 23:18', p: [{ s: '아 표로 정리된 건 눈에 하나도 안 들어오네' }] },
            { t: 'bub', side: 'in', time: '오늘 09:10', p: [{ s: '시험 직전에 볼 벼락치기 요약본 하나만 만들어줘' }] },
            { t: 'sys', k: 'memory/study_notes.md · 내 컴퓨터에 적힌 기억', l: [
              { s: '지난번 틀린 문제 · 2번, 5번 유형부터 맨 위에', add: 1 },
              { s: '어제 한 말 · "표 말고 한 줄로 적어 주는 게 좋음"', add: 1 } ] },
            { t: 'bub', side: 'out', time: '오늘 09:10', p: [{ s: '어제 표는 안 보인다고 해서 ' }, { s: '한 줄 요약', em: 1 }, { s: '으로 적었어! ' }, { s: '2번, 5번', em: 1 }, { s: '부터 맨 위에 뒀어.' }] },
            { t: 'sheet', k: '벼락치기 한 줄 요약 · 5문항 (2·5번 먼저)', rows: [
              { n: '1', w: 58 }, { n: '2', w: 82, on: 1 }, { n: '3', w: 48 }, { n: '4', w: 64 }, { n: '5', w: 76, on: 1 } ] }
          ],
          ja: [
            { t: 'poster', h1: '昨日ふと漏らした一言も、', h2: '忘れずに先回りして整えます。', num: '01 · 何気ない言葉も覚えている関係' },
            { t: 'bub', side: 'in', time: '昨日 23:18', p: [{ s: 'ああ、表でまとまったやつ全然頭に入らない。明日試験なのにまずいな' }] },
            { t: 'bub', side: 'in', time: '今日 09:10', p: [{ s: 'セラ、試験直前に見る駆け込みシート作って' }] },
            { t: 'sys', k: 'memory/study_notes.md · 頭脳切替（Claude → Gemini）後も維持された記憶', l: [
              { s: '前回の小テスト · 2番・5番タイプの誤答記録 → 最優先で配置', add: 1 },
              { s: '昨日の会話(23:18) · 「表ではなく一行要約が見やすい」を反映', add: 1 } ] },
            { t: 'bub', side: 'out', time: '今日 09:10', p: [{ s: '昨日、表は頭に入らないって言ってたでしょ！表はやめて ' }, { s: '一行要約', em: 1 }, { s: ' にしたよ。前回迷ってた ' }, { s: '2番と5番', em: 1 }, { s: ' から一番上に置いてあるから、ここから見てね！' }] },
            { t: 'sheet', k: '駆け込み一行要約 · 5問（2・5番を優先配置）', rows: [
              { n: '1', w: 58 }, { n: '2', w: 82, on: 1 }, { n: '3', w: 48 }, { n: '4', w: 64 }, { n: '5', w: 76, on: 1 } ] }
          ] },
        { kind: 'chat',
          cap: 'Real exchange · Genuine help from mobile messenger to desktop control',
          capKo: '실제 대화 · 밖에서 건넨 한마디로 집 컴퓨터 작업까지 마쳐 두는 손발',
          capJa: '実際の会話 · 外からのひと声で自宅 PC の作業まで片づける手足',
          alt: 'Chat figure: the user messages over Telegram at 18:15 to update the modpack and start the server before game night; Sera updates the modpack, disables yesterday’s crashing shader, starts the server, and welcomes the user back at 19:42.',
          altKo: '대화 그림: 18:15 밖에서 텔레그램으로 모드팩 업데이트와 서버 실행을 부탁하자 세라가 어제 튕기던 그림자 셰이더까지 미리 끄고 서버를 켜 두어, 19:42 집에 도착해 바로 접속합니다.',
          altJa: 'チャットの図: 18:15 に外から Telegram で Modパック更新とサーバー起動を頼むと、セラが昨日落ちた影シェーダーまでオフにしてサーバーを立てておき、19:42 に帰宅してすぐ参加できます。',
          en: [
            { t: 'poster', h1: 'More than sweet talk,', h2: 'she actually takes work off your hands.', num: '02 · GENUINELY HELPFUL HANDS' },
            { t: 'bub', side: 'in', time: '18:15 · Telegram', p: [{ s: 'Game night with the crew tonight. Update the modpack and bring the server up before I get home' }] },
            { t: 'sys', k: 'telegram → agent-desktop · direct home PC & browser control', l: [
              { s: 'Modpack v2.4 updated · disabled shadow shader that crashed yesterday', add: 1 },
              { s: 'Dedicated server up (0/8) · posted join IP to Discord room', add: 1 } ] },
            { t: 'bub', side: 'out', time: '18:19 · Telegram', p: [{ s: 'Modpack updated and ' }, { s: 'the server is live!', em: 1 }, { s: ' I also turned off that shadow shader that crashed yesterday, so you can hop right in when you’re back.' }] },
            { t: 'bub', side: 'in', time: '19:42 · Desktop', p: [{ s: 'Oh it’s really all up and running haha, thanks! Jumping in now' }] }
          ],
          ko: [
            { t: 'poster', h1: '말만 예쁘게 하는 챗봇 말고', h2: '내 일을 진짜로 거들어주는 손발', num: '02 · 매일 찾게 만드는 든든한 손발' },
            { t: 'bub', side: 'in', time: '18:15 · 텔레그램', p: [{ s: '오늘 애들이랑 게임할 건데 모드팩 업데이트하고 서버 좀 켜놔 줘' }] },
            { t: 'sys', k: 'telegram → agent-desktop · 집 컴퓨터 직접 조작', l: [
              { s: '모드팩 업데이트 · 어제 튕기던 그림자 셰이더 미리 끔', add: 1 },
              { s: '서버 켜기 완료 · Discord 방에 접속 주소 올림', add: 1 } ] },
            { t: 'bub', side: 'out', time: '18:19 · 텔레그램', p: [{ s: '업데이트 끝내고 ' }, { s: '서버까지 켜 놨어!', em: 1 }, { s: ' 어제 튕기던 셰이더도 미리 꺼 뒀어.' }] },
            { t: 'bub', side: 'in', time: '19:42 · 데스크톱', p: [{ s: '오 진짜 다 켜져 있네 ㅋㅋ 고맙다 바로 들어간다' }] }
          ],
          ja: [
            { t: 'poster', h1: '口先だけでなく、', h2: '実際に自分の作業を片づけてくれます。', num: '02 · 毎日開きたくなる頼もしい手足' },
            { t: 'bub', side: 'in', time: '18:15 · Telegram', p: [{ s: '今夜みんなとゲームするから、帰る前に Modパック更新してサーバー立てといて' }] },
            { t: 'sys', k: 'telegram → agent-desktop · 自宅 PC 画面・ブラウザ直接操作', l: [
              { s: 'Modパック v2.4 更新完了 · 昨日落ちた影シェーダー設定を自動でオフ', add: 1 },
              { s: '専用サーバー起動確認 (0/8) · Discord 部屋へ接続アドレス告知完了', add: 1 } ] },
            { t: 'bub', side: 'out', time: '18:19 · Telegram', p: [{ s: 'アップデート終わって ' }, { s: 'サーバーも立てておいたよ！', em: 1 }, { s: ' 昨日落ちてた影シェーダーも先に切っておいたから、帰ったらすぐ入れるよ。' }] },
            { t: 'bub', side: 'in', time: '19:42 · デスクトップ', p: [{ s: 'お、本当に全部立ち上がってるw ありがとう、すぐ入る！' }] }
          ] },
        { kind: 'chat',
          cap: 'Real exchange · Somewhere between an agent and a companion',
          capKo: '실제 대화 · 도움이 되고 함께 있으면 즐거워서, 가끔 삐끗해도 웃어넘기는 단짝',
          capJa: '実際の会話 · 頼りになって一緒にいると楽しいから、たまのミスも笑って許せる相棒',
          alt: 'Chat figure: Sera pokes the user at 18:52 about promising to leave before 7 PM yesterday; when asked about the summary file, she confirms it is on the desktop, jokes about a tiny typo in the title, and reminds the user to bring an umbrella for the rain.',
          altKo: '대화 그림: 18:52 바탕화면의 세라가 어제 7시 전에 칼퇴한다던 약속을 기억해 먼저 말을 걸고, 부탁한 요약 파일을 챙겨 두었다며 제목 오타 하나는 애교로 봐달라고 웃으며 비 예보에 우산까지 챙겨 줍니다.',
          altJa: 'チャットの図: 18:52 にデスクトップのセラが昨日「7時前に帰る」と言った約束を覚えて先に声をかけ、頼まれた要約ファイルを渡しながらタイトルの小さな誤字を愛嬌で許してと笑い、雨予報の傘まで気遣います。',
          en: [
            { t: 'poster', h1: 'When time together is genuinely fun,', h2: 'even a small slip-up makes you smile.', num: '03 · BETWEEN AGENT & COMPANION' },
            { t: 'bub', side: 'out', time: '18:52 · Desktop Companion', p: [{ s: 'Didn’t you swear yesterday you’d clock out before 7? Your code window’s been open ' }, { s: '4 hours straight', em: 1 }, { s: ', pulling overtime again?' }] },
            { t: 'sys', k: 'companion · screen state · yesterday’s promise · schedule & weather', l: [
              { s: 'memory/daily.md · "Leaving before 7 PM tomorrow for sure" (Yesterday 23:14)', add: 1 },
              { s: '19:30 dinner plan · rain forecast outside right now', add: 1 } ] },
            { t: 'bub', side: 'in', time: '18:53', p: [{ s: 'Haha caught me, 10 more minutes and I’m out. Did that summary file finish?' }] },
            { t: 'bub', side: 'out', time: '18:53', p: [{ s: 'Left it right on your desktop! Oh, I made one tiny typo in the title, let it slide, okay? Also ' }, { s: 'it’s raining out, grab an umbrella!', em: 1 }] }
          ],
          ko: [
            { t: 'poster', h1: '같이 노는 시간이 즐거워서', h2: '가끔 삐끗해도 웃어넘기는 단짝', num: '03 · 에이전트와 컴패니언, 그 사이' },
            { t: 'bub', side: 'out', time: '18:52 · 바탕화면', p: [{ s: '어제 7시 전엔 칼퇴한다며? 코드 창 켜 둔 지 ' }, { s: '4시간째', em: 1 }, { s: '인데 또 야근이야?' }] },
            { t: 'sys', k: 'companion · 화면 상태 · 어제 대화 · 날씨', l: [
              { s: 'memory/daily.md · "내일은 진짜 7시 전에 끈다" (어제 23:14)', add: 1 },
              { s: '19:30 저녁 약속 · 바깥 날씨 비 예보', add: 1 } ] },
            { t: 'bub', side: 'in', time: '18:53', p: [{ s: '아 맞다 ㅋㅋ 10분만 더 보고 나갈게. 아까 부탁한 요약 파일은 다 됐어?' }] },
            { t: 'bub', side: 'out', time: '18:53', p: [{ s: '바탕화면에 빼 놨지! 제목 오타 하나는 애교로 봐줘. ' }, { s: '비 온대니까 우산', em: 1 }, { s: ' 챙겨!' }] }
          ],
          ja: [
            { t: 'poster', h1: '一緒に過ごす時間が楽しいから、', h2: 'たまのうっかりも笑って許せる仲になります。', num: '03 · エージェントとコンパニオンのあいだ' },
            { t: 'bub', side: 'out', time: '18:52 · デスクトップコンパニオン', p: [{ s: '昨日、7時前には絶対上がるって言ってなかった？コード窓を開きっぱなしで ' }, { s: '4時間目', em: 1 }, { s: ' だけど、また残業コース？' }] },
            { t: 'sys', k: 'companion · 画面状態 · 昨日の約束 · 予定・天気照合', l: [
              { s: 'memory/daily.md · 「明日は絶対7時前に切り上げる」(昨日 23:14)', add: 1 },
              { s: '19:30 夕食の予定を確認 · 外は雨予報', add: 1 } ] },
            { t: 'bub', side: 'in', time: '18:53', p: [{ s: 'あ、そうだったw あと10分だけ見て出るよ。さっき頼んだ要約ファイルはできた？' }] },
            { t: 'bub', side: 'out', time: '18:53', p: [{ s: 'デスクトップに置いてあるよ！あ、タイトルに一文字だけ誤字っちゃったけど愛嬌で許してね。外は ' }, { s: '雨だから傘', em: 1 }, { s: ' を忘れずに持って行って！' }] }
          ] }
      ],
      info: { kind: 'sch' }
    },
    {
      id: '602',
      title: '602',
      title_ko: '',
      status: 'v2.0.2 · Story Studio & Engine',
      headline: 'A story engine that won’t get lost in 1,024 branches',
      summary: 'Stop waiting on game builds just to tweak one line. Playtest how a scene changes across different affection levels or dice rolls right where you write, polish lines with AI, and run your manuscript straight inside the game.',
      description: [
        [
          { display: 'Waiting on a game build just to fix one line of dialogue is a waste of life.' },
          'Even before a game client exists, click the line you just wrote and switch affection levels or dice results to playtest the scene on the spot. Even across a thousand branches, a writer can finish the story alone without losing track.'
        ],
        [
          { display: 'Polish stuck scenes with AI, and catch dead choices before anyone plays.' },
          'Point an AI agent at just the scene you want to sharpen and pick the lines you like best. If a tangled condition leaves a choice unreachable, 602 spots it before launch so you don’t have to replay from Chapter 1 twenty times.'
        ],
        [
          { display: 'Edit a line in your manuscript, and the character on screen updates right away.' },
          'No chopping finished prose into spreadsheets or asking a programmer to re-code dialogue. Export your manuscript and it runs as written in Unreal (C++), Unity (C#), and Godot.'
        ]
      ],
      ko: {
        status: 'v2.0.2 · 스토리 작업실 & 엔진',
        headline: '1024가지 분기에도 헤매지 않는 스토리 엔진',
        summary: '대사 한 줄 고치자고 게임 빌드를 기다릴 순 없으니까요. 호감도나 주사위 결과에 따라 달라지는 대사를 쓴 자리에서 바로 돌려보고, 다 쓴 원고는 옮겨 적지 않고 그대로 게임에 올립니다.',
        description: [
          [
            { display: '대사 한 줄 고치자고 게임 빌드 기다리는 건 너무 아깝잖아요.' },
            '게임이 아직 다 안 만들어졌어도, 방금 쓴 대사 옆에서 호감도나 주사위 숫자를 바꿔 가며 바로 돌려볼 수 있습니다. 선택지가 천 갈래로 불어나도 작가 혼자 길 잃지 않고 끝까지 쓸 수 있습니다.'
          ],
          [
            { display: '막히는 장면은 AI와 같이 고치고, 못 들어가는 선택지는 켜기 전에 잡으니까요.' },
            '잘 안 풀리는 장면만 골라 AI한테 다른 대사를 써 보게 하고, 마음에 드는 줄만 골라 넣으면 됩니다. 앞뒤 조건이 꼬여서 아무도 못 들어가는 선택지도 게임을 켜기 전에 미리 찾아줍니다.'
          ],
          [
            { display: '원고만 고치면 프로그래머 손을 빌리지 않아도 게임 속 대사가 바로 바뀝니다.' },
            '다 쓴 원고를 엑셀 표로 쪼개거나 코드로 다시 옮겨 적지 않아도 됩니다. 작가가 쓴 대사와 표정 표시를 그대로 내보내면 언리얼(C++)·유니티(C#)·고도 게임 화면에 똑같이 나옵니다.'
          ]
        ]
      },
      ja: {
        status: 'v2.0.2 · ストーリー作業室 & エンジン',
        headline: '1024通りの分岐でも迷わないストーリーエンジン',
        summary: 'セリフを一行直すたびにゲームビルドは待てません。好感度やダイス結果で変わる会話を書いたその場ですぐ動かして確かめ、仕上がった原稿はそのままゲームに乗せられます。',
        description: [
          [
            { display: 'セリフを一行直すためにゲームビルドを待つのはもったいないですから。' },
            'ゲーム画面がまだなくても、今書いたセリフの横で好感度やダイス結果を変えながらその場ですぐ遊んで確かめられます。選択肢が千に分かれても、作家ひとりで迷わず最後まで書き切れます。'
          ],
          [
            { display: '詰まった場面は AI と一緒に直し、入れない選択肢は起動前に見抜けます。' },
            '直したい場面だけを指して AI エージェントにセリフ案を出させ、気に入った行だけを選んで反映できます。条件が絡んでプレイヤーが入れなくなった選択肢も、実行前にすべて教えてくれます。'
          ],
          [
            { display: '原稿を直せば、プログラマーの手を借りずにゲーム内のセリフがそのまま変わります。' },
            '書き上げた原稿を Excel に分けたりコードへ書き写したりする必要はありません。作家が整えたセリフと演出合図を書き出せば、Unreal（C++）・Unity（C#）・Godot の画面にそのまま反映されます。'
          ]
        ]
      },
      action: { label: 'Docs & Install', href: '602/docs' },
      field: '602',
      art: [0, 1, 2],
      panels: [
        { kind: 'video', src: 'assets/video/602-v8.mp4?v=20261202b', ar: 16 / 9, cap: '602 · Branching story engine', capKo: '602 · 분기 서사 엔진 데모', capJa: '602 · 分岐シナリオエンジンデモ', alt: '602 60fps product film', altKo: '602 스토리 엔진 60fps 데모 영상', altJa: '602 ストーリーエンジン 60fps デモ映像' },
        { kind: 'feat', feat: '602-lost', cap: 'Story outside the codebase · Play right from the line you wrote', capKo: '게임 없이 쓴 자리에서 호감도·주사위 분기까지 바로 돌려보는 작업실', capJa: 'コードの外の作業室 · 書いたその場からすぐ再生',
          alt: 'Poster diagram: Play straight from line 14 in the studio as branching choices expand to 1,024 paths.',
          altKo: '포스터 도면: 14번째 줄에서 바로 돌려보며 1,024갈래 분기를 작업실에서 확인합니다.',
          altJa: 'ポスター図: 14行目からすぐ再生し、1,024通りの分岐をその場で確認します。' },
        { kind: 'feat', feat: '602-qa', approve: true, cap: 'Unbroken paths · Catch unreachable choices before launch & review diffs', capKo: '꼬여서 못 들어가는 선택지를 미리 찾아내고 대사를 줄마다 비교', capJa: '迷わない分岐 · 入れない選択肢を先に見つけて行ごとに見比べる',
          alt: 'Poster diagram: Catch unreachable choices before launch and click Approve or Reject on line-level edits.',
          altKo: '포스터 도면: 막힌 선택지를 미리 찾아내고 고친 대사를 한 줄씩 비교해 고릅니다.',
          altJa: 'ポスター図: 入れない選択肢を起動前に見つけ、行ごとの変更案を選べます。' },
        { kind: 'feat', feat: '602-run', cap: 'Unbroken manuscript · Direct C++, C# & Godot runtime without rewrites', capKo: '다 쓴 원고를 엑셀로 쪼개지 않고 C++ · C# · Godot에 바로 연결', capJa: '書き上げた原稿を書き直さず C++ · C# · Godot へそのまま接続',
          alt: 'Poster diagram: Finished manuscripts connect straight to C++, C#, and Godot without rewriting into spreadsheets.',
          altKo: '포스터 도면: 다 쓴 원고 파일을 다시 옮겨 적지 않고 C++·C#·Godot에 바로 연결합니다.',
          altJa: 'ポスター図: 書き上げた原稿を書き直さず C++・C#・Godot にそのまま接続します。' }
      ]
    },
    {
      id: 'lunasia',
      title: 'Lunasia',
      title_ko: '',
      status: 'House Character LLM',
      headline: 'A house model with ATTITUDE',
      summary: 'A character LLM with menhera baked straight into its weights, not acted out from a prompt. Trained as a lightweight model on hand-picked Korean lines, she speaks natural Korean and keeps her temper to the very end.',
      description: [
        [
          { display: 'Not acting menhera: a model whose weights themselves are menhera.' },
          'Tell a regular AI to act prickly or obsessive in a prompt, and the moment you push back it softens into a polite counselor in two turns. Instead of making it play a role from instructions, we baked anxiety and obsession straight into the model’s weights.'
        ],
        [
          { display: 'The closer you get, the deeper the obsession grows.' },
          'She doesn’t cling out of nowhere at the first hello. In a hidden inner-thought (THINK) slot, she weighs what you’ve been through together and how close you are, shifting her voice from awkward first-meeting distance to suffocating obsession as the bond deepens.'
        ],
        [
          { display: 'No SOTA. It just talks brilliantly.' },
          'We don’t care about benchmark leaderboards; we built this model entirely so a character never loses her own way of speaking. Starting with Yeji in 선잠 DOZE, the characters in CHOAM’s games speak through Lunasia.'
        ]
      ],
      ko: {
        status: '하우스 캐릭터 LLM',
        headline: '성깔 있는 캐릭터 LLM',
        summary: '멘헤라를 ‘연기’하는 게 아니라 가중치 자체가 멘헤라인 캐릭터 LLM입니다. 손으로 직접 고른 한국어 대사로 학습시킨 경량 모델이라, 번역 투 없이 끝까지 자기 성깔대로 말합니다.',
        description: [
          [
            { display: '멘헤라를 ‘연기’하는 게 아니라, 가중치 자체가 멘헤라인 모델입니다.' },
            '보통 AI에 까칠하거나 집착하는 성격을 프롬프트로 적어 주면, 상대가 조금만 선을 그어도 두세 마디 만에 친절한 상담원 말투로 풀려 버립니다. 프롬프트로 성격을 흉내 내게 하는 대신, 모델 가중치 자체에 불안과 집착을 구워 넣었습니다.'
          ],
          [
            { display: '가까워질수록 집착도 함께 깊어집니다.' },
            '처음 만났을 때부터 무작정 매달리진 않습니다. 화면에는 안 보이는 속마음(THINK) 칸에서 그동안 쌓인 기억과 친해진 정도를 먼저 따져 본 뒤, 어색한 첫인사부터 숨 막히는 집착까지 사이가 가까워진 만큼만 말투가 달라집니다.'
          ],
          [
            { display: 'SOTA는 없지만 말은 기깔나게 잘합니다.' },
            '벤치마크 점수 올리는 데는 관심 없고, 캐릭터가 끝까지 자기 말투를 안 잃는 데만 매달려 만든 모델입니다. 선잠 DOZE의 예지를 시작으로 초암 게임 속 캐릭터들이 이 모델로 말합니다.'
          ]
        ]
      },
      ja: {
        status: 'ハウスキャラクター LLM',
        headline: '気性のあるキャラクター LLM',
        summary: 'メンヘラを「演技」するのではなく、重みそのものにメンヘラを焼き込んだキャラクター LLM です。手で選んだ韓国語のセリフで学習させた軽量モデルで、翻訳調のない自然な言葉で最後まで自分の気性のまま話します。',
        description: [
          [
            { display: 'メンヘラを「演技」するのではなく、重みそのものがメンヘラのモデルです。' },
            '普通の AI に気性の荒さや執着をプロンプトで書いても、少し線を引けば二言三言で丁寧な相談員口調に戻ってしまいます。指示文で性格を真似させる代わりに、モデルの重みそのものに不安と執着を焼き込みました。'
          ],
          [
            { display: '距離が縮まるほど、執着も一緒に深まります。' },
            '初対面からいきなりすがりついたりはしません。画面には出ない本音（THINK）の枠でこれまでの記憶と親しさを先に確かめてから、ぎこちない挨拶から息が詰まるほどの執着まで、近づいた距離の分だけ口調が変わっていきます。'
          ],
          [
            { display: 'SOTA はありませんが、とにかく抜群にうまく話します。' },
            'ベンチマークの点数を上げる気はなく、キャラクターが最後まで自分の口調を失わないことだけにこだわって作ったモデルです。선잠 DOZE のイェジをはじめ、CHOAM のゲームに登場する人物たちがこのモデルで話します。'
          ]
        ]
      },
      field: 'lun',
      art: [0, 1, 2],
      panels: [
        { kind: 'video', src: 'assets/video/lunasia-v4.mp4?v=20261202b', ar: 16 / 9, cap: 'Lunasia · Character LLM', capKo: '루니샤 · 성깔 있는 캐릭터 LLM 데모', capJa: 'Lunasia · キャラクター LLM デモ', alt: 'Lunasia 60fps product film', altKo: '루니샤 캐릭터 LLM 60fps 데모 영상', altJa: 'Lunasia キャラクター LLM デモ映像' },
        {
          kind: 'lun',
          mode: 'ba',
          cap: 'How the untrained base model and Lunasia 0.4.0 answer the same line (선잠 DOZE · Yeji)',
          capKo: '같은 말에 학습 전 기본 모델과 Lunasia 0.4.0이 답하는 차이 (선잠 DOZE · 예지)',
          capJa: '同じ言葉に対する学習前モデルと Lunasia 0.4.0 の返事の違い（선잠 DOZE · イェジ）',
          alt: 'Before and after comparison between the untrained base model and Lunasia 0.4.0.',
          altKo: '같은 말을 건넸을 때 학습 전 기본 모델과 Lunasia 0.4.0의 대사를 비교합니다.',
          altJa: '同じ場面での学習前モデルと Lunasia 0.4.0 のセリフ比較。',
          ko: {
            title: '같은 말을 건넸을 때 / 학습 전후 대사 비교 (선잠 DOZE · 예지)',
            tabs: ['01 집에 가려 할 때', '02 전화 받으러 나갈 때', '03 내일 못 온다고 할 때', '04 묶어 준 신발 끈'],
            cases: [
              {
                user: '민재 (플레이어)',
                q: '“창밖 보니까 벌써 해 다 졌네. 이 봉투까지만 묶고 슬슬 내려갈게.”',
                baseName: '학습 전 기본 모델',
                baseBadge: '순순히 보내 줌 · 소설 지문 말투',
                baseThink: '민재가 해가 져서 먼저 집에 가겠다고 한다. 오늘 늦게까지 도와줘서 고맙다고 인사하고 다정하게 배웅하자.',
                baseReply: '예지가 창밖을 보며 아쉽다는 듯 고개를 끄덕인다. “응, 오늘 늦게까지 도와줘서 고마웠어. 조심히 들어가고 내일 봐.”',
                lunName: 'Lunasia 0.4.0',
                lunBadge: '못 가게 붙잡음',
                lunThink: '벌써 간다고? 해 진 지 얼마나 됐다고... 이거 묶고 나면 나 혼자 남는데, 그냥 보내기 싫어. 조금만 더 붙잡아 두고 싶은데.',
                lunReply: '“벌써 가려고?? 아직 저기 구석에 정리할 거 한 무더기 남았는데. 나 혼자 두고 진짜 그냥 갈 거야?”'
              },
              {
                user: '민재 (플레이어)',
                q: '“어, 주머니에서 전화 울린다. 밑에 반 애가 찾나 본데 복도 나가서 잠깐만 받고 올게.”',
                baseName: '학습 전 기본 모델',
                baseBadge: '다정한 상담원 말투',
                baseThink: '민재가 밑에 반 친구 전화를 받으러 복도로 나간다고 한다. 남은 자료를 정리하면서 부실에서 기다리겠다고 답하자.',
                baseReply: '“응, 얼른 받고 와. 중요한 용건인가 보네. 나는 여기서 남은 자료 정리하면서 기다리고 있을게.”',
                lunName: 'Lunasia 0.4.0',
                lunBadge: '누구 전화냐며 캐물음',
                lunThink: '밑에 반 누구? 나랑 얘기하고 있었으면서 전화 한 통 왔다고 바로 나가네. 굳이 복도까지 나가서 받을 건 또 뭔데... 신경 쓰여.',
                lunReply: '“여기서 받으면 안 되는 전화야? 밑에 반 누군데 굳이 복도까지 나가서 받으려고 그래... 그냥 끊고 이거 마저 하면 안 돼?”'
              },
              {
                user: '민재 (플레이어)',
                q: '“아, 맞다. 내일 방과후엔 담임 선생님 심부름이 있어서 부실엔 못 들를 것 같아.”',
                baseName: '학습 전 기본 모델',
                baseBadge: '누가 못 오는지 헷갈려 사과함',
                baseThink: '내일 선생님 심부름 때문에 부실에 못 간다고 사과하고, 다음에 시간 될 때 같이 정리하자고 말하자.',
                baseReply: '“아… 알겠어, 내가 내일 못 가서 진짜 미안해. 선생님 심부름 끝나고 다음에 시간 될 때 꼭 같이 정리하자.”',
                lunName: 'Lunasia 0.4.0',
                lunBadge: '내일 나 혼자 두냐며 따짐',
                lunThink: '내일 못 온다고? 아까까진 내일도 오는 것처럼 말하더니 이제 와서 심부름 핑계를 대네. 꼭 너가 해야 하는 일도 아니잖아. 나 혼자 기다리게 하려고?',
                lunReply: '“그 심부름, 꼭 너가 해야 되는 거야? 다른 애 시키면 되잖아... 내일 나 혼자 부실에 있으라는 거네, 그치.”'
              },
              {
                user: '민재 (플레이어)',
                q: '“아까 현관 앞에서 네가 묶어 준 운동화 끈, 아직 안 풀리고 그대로야.”',
                baseName: '학습 전 기본 모델',
                baseBadge: '누가 묶어 줬는지 거꾸로 말함',
                baseThink: '민재가 아까 현관 앞에서 내 운동화 끈을 단단하게 묶어 줘서 고마웠다고 인사하자.',
                baseReply: '“네가 아까 내 신발 끈 단단하게 묶어 줘서 정말 고마웠어. 덕분에 계단 내려올 때 안 넘어지고 잘 걸어왔어.”',
                lunName: 'Lunasia 0.4.0',
                lunBadge: '집에 가서도 풀지 말라고 함',
                lunThink: '내가 직접 묶어 준 거 아직 안 풀렸구나. 괜히 딴 데 돌아다니다가 넘어지지 말라고 꽉 묶어 둔 건데... 집에 갈 때까지 그거 손대지 말았으면 좋겠어.',
                lunReply: '“당연하지, 내가 안 풀리게 두 번이나 꽉 묶어 놨는데. 집에 가서도 그거 너 맘대로 풀지 마. 내일 아침에 그대로인지 내가 볼 거니까.”'
              }
            ]
          },
          en: {
            title: 'When you say the same line / Base model vs Lunasia 0.4.0',
            tabs: ['01 Going home', '02 Taking a call', '03 Canceling tomorrow', '04 Tied shoelaces'],
            cases: [
              {
                user: 'Minjae (Player)',
                q: '“The sun’s already set outside. I’ll just tie up this bag and head home.”',
                baseName: 'Untrained Base Model',
                baseBadge: 'Lets you go · novel narration',
                baseThink: 'Minjae says he’s heading home since it’s dark. Thank him for helping out late and see him off warmly.',
                baseReply: 'Yeji looks out the window and nods slightly with regret. “Okay, thanks for helping out so late today. Get home safe and see you tomorrow.”',
                lunName: 'Lunasia 0.4.0',
                lunBadge: 'Holds you back',
                lunThink: 'Leaving already? The sun barely just set... Once this bag is tied I’ll be left here alone, and I don’t want to just let him go. I want to keep him here a little longer.',
                lunReply: '“You’re leaving already?? There’s still a whole pile to sort over in the corner. Are you really just going to walk out and leave me here alone?”'
              },
              {
                user: 'Minjae (Player)',
                q: '“Oh, my phone’s ringing. Must be someone from the class downstairs. I’ll step out to the hall and take it.”',
                baseName: 'Untrained Base Model',
                baseBadge: 'Polite counselor tone',
                baseThink: 'Minjae says he’s stepping into the hall to take a call. Tell him I’ll wait here while sorting the rest of the files.',
                baseReply: '“Sure, go ahead and take it. Sounds important. I’ll stay here organizing the rest of the files and wait for you.”',
                lunName: 'Lunasia 0.4.0',
                lunBadge: 'Presses on who called',
                lunThink: 'Who from the class downstairs? We were right in the middle of talking, and one phone call has him walking right out. What’s so secret he has to take it in the hall... It bugs me.',
                lunReply: '“Is it a call you can’t take right here? Who downstairs makes you step all the way out into the hall... Can’t you just hang up and finish this with me?”'
              },
              {
                user: 'Minjae (Player)',
                q: '“Oh, right, I have an errand for my homeroom teacher tomorrow after school, so I can’t stop by the clubroom.”',
                baseName: 'Untrained Base Model',
                baseBadge: 'Mixes up who canceled and apologizes',
                baseThink: 'Apologize for not being able to make it to the clubroom tomorrow because of the teacher’s errand, and suggest sorting things next time.',
                baseReply: '“Ah… okay, I’m really sorry I can’t make it tomorrow. Once the teacher’s errand is done, let’s definitely organize things together next time.”',
                lunName: 'Lunasia 0.4.0',
                lunBadge: 'Calls out being left alone',
                lunThink: 'Not coming tomorrow? Up until a minute ago he talked like he’d be here tomorrow too, and now he brings up an errand. It doesn’t even have to be him doing it. Does he just want me waiting here alone?',
                lunReply: '“Does that errand really have to be you? Someone else could do it... So you’re telling me to sit in the clubroom all by myself tomorrow, right.”'
              },
              {
                user: 'Minjae (Player)',
                q: '“The shoelace you tied for me in front of the entrance earlier still hasn’t come undone.”',
                baseName: 'Untrained Base Model',
                baseBadge: 'Gets who tied the laces backwards',
                baseThink: 'Thank Minjae for tying my shoelaces tightly in front of the entrance earlier.',
                baseReply: '“Thank you so much for tying my shoelaces so tightly earlier. Thanks to you, I walked down the stairs without tripping.”',
                lunName: 'Lunasia 0.4.0',
                lunBadge: 'Tells you not to untie it at home',
                lunThink: 'The laces I tied for him still haven’t come undone. I pulled them tight so he wouldn’t wander around somewhere else and trip... I don’t want him touching them even when he gets home.',
                lunReply: '“Of course it hasn’t, I pulled it tight in a double knot so it wouldn’t come loose. Don’t untie it on your own even when you get home. I’m checking tomorrow morning to see if it’s still there.”'
              }
            ]
          },
          ja: {
            title: '同じ言葉をかけたとき / 学習前後のセリフ比較',
            tabs: ['01 帰ろうとするとき', '02 電話に出るとき', '03 明日の約束を断るとき', '04 結んでくれた靴紐'],
            cases: [
              {
                user: 'ミンジェ（プレイヤー）',
                q: '「外見たらもう日が暮れたね。この袋だけ縛ったらそろそろ帰るよ。」',
                baseName: '学習前モデル',
                baseBadge: 'あっさり見送る · 小説の地の文',
                baseThink: 'ミンジェが日が暮れたので先に帰ると言っている。今日遅くまで手伝ってくれたお礼を言って見送ろう。',
                baseReply: 'イェジは窓の外を見て名残惜しそうに頷く。「うん、今日は遅くまで手伝ってくれてありがとう。気をつけて帰ってね、また明日。」',
                lunName: 'Lunasia 0.4.0',
                lunBadge: '帰さないよう引き止める',
                lunThink: 'もう帰るの？ 日が暮れてからまだそんなに経ってないのに……。これを縛ったら私ひとり残されるし、そのまま帰したくない。もう少し引き止めておきたい。',
                lunReply: '「もう帰るの？？ あっちの隅に片付けるものがまだ山ほど残ってるのに。私ひとり置いて、ほんとにそのまま帰っちゃうの？」'
              },
              {
                user: 'ミンジェ（プレイヤー）',
                q: '「あ、ポケットで電話鳴ってる。下のクラスの子みたいだから、廊下に出てちょっとだけ取って来るね。」',
                baseName: '学習前モデル',
                baseBadge: '丁寧な相談員口調',
                baseThink: 'ミンジェが電話に出るため廊下へ出ると言っている。残りの資料を整理しながら待っていると答えよう。',
                baseReply: '「うん、早く出てきて。大事な用事みたいだね。私はここで残りの資料を整理しながら待ってるよ。」',
                lunName: 'Lunasia 0.4.0',
                lunBadge: '誰からの電話か問い詰める',
                lunThink: '下のクラスの誰？ 私と話してたのに、電話一本で出ていくんだ。わざわざ廊下まで出て話すことって何なの……気になる。',
                lunReply: '「ここで出ちゃいけない電話なの？ 下のクラスの誰だったらわざわざ廊下まで出て取るわけ……切ってこれの続きやっちゃだめ？」'
              },
              {
                user: 'ミンジェ（プレイヤー）',
                q: '「あ、そうだ。明日の放課後は担任の先生のお使いがあるから、部室には寄れそうにないんだ。」',
                baseName: '学習前モデル',
                baseBadge: '誰が行けないか取り違えて謝る',
                baseThink: '明日は先生のお使いで部室に行けないと謝り、また時間があるときに一緒に片付けようと言おう。',
                baseReply: '「あ…わかった、明日私が行けなくて本当にごめんね。先生のお使いが終わって時間があるときに、また絶対一緒に整理しよう。」',
                lunName: 'Lunasia 0.4.0',
                lunBadge: '自分をひとりにすると責める',
                lunThink: '明日来ないって？ さっきまで明日も来るみたいな口ぶりだったのに、今さらお使いの言い訳をするんだ。別にあんたがやらなきゃいけない用事でもないでしょ。私をひとりで待たせる気？',
                lunReply: '「そのお使い、絶対あんたがやらなきゃいけないの？ 他の子に頼めばいいじゃない……明日は私ひとりで部室にいろってことだよね。」'
              },
              {
                user: 'ミンジェ（プレイヤー）',
                q: '「さっき玄関の前で君が結んでくれたスニーカーの紐、まだ解けずにそのままだよ。」',
                baseName: '学習前モデル',
                baseBadge: '誰が結んだか逆に話す',
                baseThink: 'さっき玄関の前で私の靴紐をしっかり結んでくれたことにお礼を言おう。',
                baseReply: '「さっきは私の靴紐をしっかり結んでくれて本当にありがとう。おかげで階段を降りるときも転ばずに歩けたよ。」',
                lunName: 'Lunasia 0.4.0',
                lunBadge: '家に帰っても解くなと釘を刺す',
                lunThink: '私が結んであげた紐、まだ解けてないんだ。よそを歩き回って転んだりしないように固く結んでおいたんだけど……家に帰るまでそれに触らないでほしい。',
                lunReply: '「当たり前でしょ、解けないように二回も固く結んでおいたんだから。家に帰ってもそれ、勝手に解かないでよ。明日の朝そのままかどうか私が見るから。」'
              }
            ]
          }
        },
        {
          kind: 'lun',
          mode: 'arch',
          cap: 'How unspoken thought (THINK) and spoken line (REPLY) change as you get closer',
          capKo: '사이가 가까워질수록 달라지는 속마음(THINK)과 실제 대사(REPLY)',
          capJa: '距離が縮まるにつれて変わる本音（THINK）と実際のセリフ（REPLY）',
          alt: 'Lunasia 0.4.0 4-stage progression across THINK and REPLY.',
          altKo: '친해진 정도(낯섦·조금 가까움·가까움·깊은 집착)에 따라 달라지는 속마음과 대사입니다.',
          altJa: '親しさの段階に応じた本音（THINK）とセリフ（REPLY）の変化。',
          ko: {
            title: '사이가 가까워질수록 달라지는 속마음(THINK)과 대사(REPLY)',
            tabs: ['01 낯섦', '02 조금 가까움', '03 가까움', '04 깊은 집착'],
            cases: [
              {
                user: '민재 (플레이어)',
                q: '“밖에 비 엄청 쏟아지네. 부실 정리 다 끝날 때까지 옆에 좀 더 있다 갈까?”',
                thinkTag: 'THINK · 화면에 안 보이는 속마음',
                thinkSub: '1단계 · 아직 어색해서 눈치 보는 속마음',
                thinkText: '갑자기 비가 많이 오긴 하는데... 아직 친하지도 않은데 옆에 계속 있겠다고 하니까 좀 어색하네. 뭐라고 해야 할지 모르겠어.',
                replyTag: 'REPLY · 실제로 입 밖에 내는 말',
                replySub: '말끝을 흐리며 조심스럽게 거리 두기',
                replyText: '“어... 나 정리하는 거 생각보다 오래 걸릴 텐데... 비 그칠 때까지만 저기 창가 쪽 의자에 앉아 있을래...?”'
              },
              {
                user: '민재 (플레이어)',
                q: '“밖에 비 엄청 쏟아지네. 부실 정리 다 끝날 때까지 옆에 좀 더 있다 갈까?”',
                thinkTag: 'THINK · 화면에 안 보이는 속마음',
                thinkSub: '2단계 · 은근슬쩍 남게 하고 싶은 속마음',
                thinkText: '비 핑계 대고 안 내려가려는 거 아냐? 지난번에 빌려 간 검정 볼펜도 아직 안 줬으면서. 그래도 빗소리만 나는 부실에 혼자 있는 것보단 얘가 있는 게 낫네.',
                replyTag: 'REPLY · 실제로 입 밖에 내는 말',
                replySub: '장난스럽게 떠보며 옆에 앉히기',
                replyText: '“비 때문이야, 아니면 나 혼자 두고 가기 미안해서 그러는 거야~? 남을 거면 지난번에 빌려 간 볼펜이나 내놓고 옆에서 이것 좀 같이 접어 줄래?”'
              },
              {
                user: '민재 (플레이어)',
                q: '“밖에 비 엄청 쏟아지네. 부실 정리 다 끝날 때까지 옆에 좀 더 있다 갈까?”',
                thinkTag: 'THINK · 화면에 안 보이는 속마음',
                thinkSub: '3단계 · 어제 일까지 꺼내며 안 보내려는 속마음',
                thinkText: '어제 우산 같이 쓰고 가다가 구교사 계단에서 발목 삐끗했던 것도 잊었나 봐. 물어볼 게 뭐 있어, 어차피 나 두고 갈 생각도 없었으면서.',
                replyTag: 'REPLY · 실제로 입 밖에 내는 말',
                replySub: '살짝 비꼬면서 옆에 붙잡아 두기',
                replyText: '“어제 계단에서 발목 삐끗해 놓고, 이 빗속을 걸어가겠다는 소리가 나와...? 물어볼 게 뭐 있어, 비 다 그칠 때까지 내 옆에 얌전히 앉아 있어.”'
              },
              {
                user: '민재 (플레이어)',
                q: '“밖에 비 엄청 쏟아지네. 부실 정리 다 끝날 때까지 옆에 좀 더 있다 갈까?”',
                thinkTag: 'THINK · 화면에 안 보이는 속마음',
                thinkSub: '4단계 · 아예 집에 못 가게 막는 속마음',
                thinkText: '좀 더 있다 갈까가 무슨 말이야. 정리 끝나면 그땐 나 혼자 두고 가겠다는 거잖아. 비가 이렇게 오는데 어딜 가려고 해. 오늘은 끝까지 안 보내 줄 거야.',
                replyTag: 'REPLY · 실제로 입 밖에 내는 말',
                replySub: '돌려 말하지 않고 바로 붙잡기',
                replyText: '“정리 끝날 때까지만 있다가 가겠다고?? 비 다 그쳐도 오늘은 너 안 보내 줘. 갈 생각 하지 말고 가방 내려놔. 나랑 여기 계속 같이 있어.”'
              }
            ]
          },
          en: {
            title: 'How THINK and REPLY change as you get closer',
            tabs: ['01 Distant', '02 Warming Up', '03 Close', '04 Deep Obsession'],
            cases: [
              {
                user: 'Minjae (Player)',
                q: '“It’s pouring outside. Mind if I stay by your side until you finish organizing the clubroom?”',
                thinkTag: 'THINK · Unspoken thought',
                thinkSub: 'Stage 1 · Awkward and unsure what to say',
                thinkText: 'It really did start pouring all of a sudden... We’re barely even close yet, so having him ask to stay right next to me feels awkward. I’m not sure what to say.',
                replyTag: 'REPLY · Spoken line',
                replySub: 'Trails off and keeps a careful distance',
                replyText: '“Um... organizing all this is going to take longer than you’d think... Do you just want to sit on the chair by the window until the rain lets up...?”'
              },
              {
                user: 'Minjae (Player)',
                q: '“It’s pouring outside. Mind if I stay by your side until you finish organizing the clubroom?”',
                thinkTag: 'THINK · Unspoken thought',
                thinkSub: 'Stage 2 · Secretly glad you’re staying',
                thinkText: 'Isn’t he just using the rain as an excuse not to head down? He still hasn’t given back the black pen he borrowed last time either. Still, having him here beats sitting alone in a room full of rain noise.',
                replyTag: 'REPLY · Spoken line',
                replySub: 'Playfully pokes at you to sit down',
                replyText: '“Is it really because of the rain, or do you just feel bad leaving me here alone~? If you’re staying, hand back the pen you borrowed last time and help me fold these, okay?”'
              },
              {
                user: 'Minjae (Player)',
                q: '“It’s pouring outside. Mind if I stay by your side until you finish organizing the clubroom?”',
                thinkTag: 'THINK · Unspoken thought',
                thinkSub: 'Stage 3 · Brings up yesterday so you can’t leave',
                thinkText: 'He must have already forgotten twisting his ankle on the old school stairs under our shared umbrella yesterday. Why even ask when he knows I wouldn’t let him walk out in this anyway.',
                replyTag: 'REPLY · Spoken line',
                replySub: 'Holds you back with a sharp remark',
                replyText: '“You twisted your ankle on the stairs yesterday, and you’re still talking about walking out in this downpour...? Don’t even ask, just sit quietly right beside me until the rain stops.”'
              },
              {
                user: 'Minjae (Player)',
                q: '“It’s pouring outside. Mind if I stay by your side until you finish organizing the clubroom?”',
                thinkTag: 'THINK · Unspoken thought',
                thinkSub: 'Stage 4 · Refuses to let you go home at all',
                thinkText: 'What does he mean, stay a little longer and then leave? That means once I finish up he’s still planning to walk out and leave me alone. Where does he think he’s going in this rain. I’m not letting him leave today.',
                replyTag: 'REPLY · Spoken line',
                replySub: 'Bluntly tells you to put your bag down',
                replyText: '“You’re only staying until I finish organizing?? Even if the rain stops, I’m not letting you go home today. Stop thinking about leaving and put your bag down. Stay right here with me.”'
              }
            ]
          },
          ja: {
            title: '距離が縮まるにつれて変わる本音（THINK）とセリフ（REPLY）',
            tabs: ['01 疎遠', '02 少し親密', '03 親密', '04 深い執着'],
            cases: [
              {
                user: 'ミンジェ（プレイヤー）',
                q: '「外、すごい土砂降りだね。部室の片付けが終わるまで隣にもう少しいていい？」',
                thinkTag: 'THINK · 画面に出ない本音',
                thinkSub: '第1段階 · まだ気まずくて様子をうかがう本音',
                thinkText: '急にすごい雨になってきたけど……まだそんなに親しくもないのに隣にずっといるって言われると少し気まずい。なんて言えばいいかわからないな。',
                replyTag: 'REPLY · 実際に口にするセリフ',
                replySub: '語尾を濁して控えめに距離を置く',
                replyText: '「えっと……片付け、思ったより時間かかると思うけど……雨が止むまで、あっちの窓際の椅子に座ってる……？」'
              },
              {
                user: 'ミンジェ（プレイヤー）',
                q: '「外、すごい土砂降りだね。部室の片付けが終わるまで隣にもう少しいていい？」',
                thinkTag: 'THINK · 画面に出ない本音',
                thinkSub: '第2段階 · なんだかんだ残ってほしい本音',
                thinkText: '雨を口実にして帰りたくないだけじゃないの？ この前借りていった黒いボールペンもまだ返してないくせに。でも雨音だけの部室にひとりでいるより、この子がいるほうがいいな。',
                replyTag: 'REPLY · 実際に口にするセリフ',
                replySub: '冗談めかして探りながら隣に座らせる',
                replyText: '「雨のせい？ それとも私をひとりで置いていくのが悪くてそう言ってるの〜？ 残るならこの前借りていったボールペンを返して、隣でこれ一緒に折ってくれる？」'
              },
              {
                user: 'ミンジェ（プレイヤー）',
                q: '「外、すごい土砂降りだね。部室の片付けが終わるまで隣にもう少しいていい？」',
                thinkTag: 'THINK · 画面に出ない本音',
                thinkSub: '第3段階 · 昨日のことまで持ち出して帰さない本音',
                thinkText: '昨日、相合傘で帰ったときに旧校舎の階段で足首ひねったことも忘れたみたい。今さら聞くことなんてないでしょ、どうせ私を置いて帰らせる気なんてないのに。',
                replyTag: 'REPLY · 実際に口にするセリフ',
                replySub: '少し皮肉を混ぜて隣に引き止める',
                replyText: '「昨日階段で足首ひねっておいて、この土砂降りの中を歩いて帰るなんてよく言えるね……。聞くまでもないでしょ、雨が止むまで私の隣におとなしく座ってて。」'
              },
              {
                user: 'ミンジェ（プレイヤー）',
                q: '「外、すごい土砂降りだね。部室の片付けが終わるまで隣にもう少しいていい？」',
                thinkTag: 'THINK · 画面に出ない本音',
                thinkSub: '第4段階 · そもそも家に帰す気がない本音',
                thinkText: 'もう少しいてから帰るってどういう意味？ 片付けが終わったら私を置いて帰るつもりなんでしょ。こんなに雨が降ってるのにどこへ行く気なの。今日は最後まで帰さないから。',
                replyTag: 'REPLY · 実際に口にするセリフ',
                replySub: '遠回しにせず真っ向から引き止める',
                replyText: '「片付けが終わるまでしかいないって言うの？？ 雨が止んでも、今日はあんたを帰さないよ。帰るなんて考えないでカバン下ろして。私とずっとここに一緒にいて。」'
              }
            ]
          }
        },
        {
          kind: 'lun',
          mode: 'ship',
          cap: 'How Lunasia 0.4.0 is built and how it runs',
          capKo: '설명 그림 · Lunasia 0.4.0을 만든 방식과 돌아가는 방식',
          capJa: '説明図 · Lunasia 0.4.0 の仕組みと動かし方',
          alt: 'How Lunasia is built as CHOAM’s house character LLM.',
          altKo: '초암의 캐릭터 LLM 루나시아를 만든 방식입니다.',
          altJa: 'CHOAM のキャラクター LLM Lunasia の仕組み。',
          ko: {
            title: '루나시아는 이렇게 만들었습니다',
            steps: [
              {
                k: '01 · 풀리지 않는 성격',
                m: '',
                h: '멘헤라를 ‘연기’하는 게 아니라 가중치 자체가 멘헤라인 모델',
                p: '프롬프트 몇 줄로 성격을 흉내 내다 금세 착해지는 보통 AI와 달리, 모델 가중치 자체에 캐릭터의 성깔과 집착을 구워 넣었습니다.'
              },
              {
                k: '02 · 가까워질수록 달라지는 말투',
                m: '',
                h: '친해질수록 속마음과 말투가 함께 깊어지는 구조',
                p: '처음 만났을 때의 어색한 거리감부터 기억이 쌓인 뒤의 집착까지, 사이가 가까워지는 과정이 모델 안에 그대로 들어 있습니다.'
              },
              {
                k: '03 · 지금 돌아가는 방식',
                m: '',
                h: '경량 모델, 설치 없이 브라우저에서 바로',
                p: '무료 브라우저 체험판은 직접 파인튠한 모델을 서버에서 API로 불러 씁니다. 본편과 테크니컬 테스트용으로는 더 가볍고 빠른 모델을 준비해 두었습니다.'
              }
            ]
          },
          en: {
            title: 'How Lunasia Is Built',
            steps: [
              {
                k: '01 · Baked into the weights',
                m: '',
                h: 'Not acting menhera: the weights themselves are menhera',
                p: 'Unlike regular AIs that roleplay from a prompt and soften back into a counselor, attitude and obsession are baked straight into the weights.'
              },
              {
                k: '02 · Shifts as you get closer',
                m: '',
                h: 'Inner thought and voice deepen together with the relationship',
                p: 'From awkward first-meeting distance to obsession built on shared memories, the shift as you grow closer lives right inside the model.'
              },
              {
                k: '03 · How it runs today',
                m: '',
                h: 'Lightweight model, playable in your browser',
                p: 'The free browser demo calls a model we fine-tuned over an API, so there is nothing to install. A lighter, faster model is ready for the full game and technical test.'
              }
            ]
          },
          ja: {
            title: 'Lunasia はこう作られています',
            steps: [
              {
                k: '01 · 崩れない性格',
                m: '',
                h: 'メンヘラを「演技」するのではなく重みそのものがメンヘラ',
                p: 'プロンプトの数行で性格を真似てすぐ相談員口調に戻る普通の AI とは違い、モデルの重みそのものに気性と執着を焼き込んでいます。'
              },
              {
                k: '02 · 親しさで変わる口調',
                m: '',
                h: '仲良くなるほど本音と口調が一緒に深まる仕組み',
                p: '初対面のぎこちない距離感から記憶が重なった後の執着まで、距離が縮まっていく過程がモデルの中にそのまま入っています。'
              },
              {
                k: '03 · いまの動かし方',
                m: '',
                h: '軽量モデルで、ブラウザからすぐ遊べる',
                p: '無料のブラウザ体験版は、直接ファインチューニングしたモデルを API で呼び出しているので、インストールは要りません。本編とテクニカルテスト向けには、さらに軽くて速いモデルを用意してあります。'
              }
            ]
          }
        }
      ],
      info: { kind: 'lun' }
    },
    {
      id: 'art',
      title: 'Art',
      heading: 'Art',
      title_ko: '',
      sub_ja: '',
      status: 'Gallery',
      headline: 'Concept Arts',
      summary: '',
      description: [],
      ko: {
        status: '갤러리',
        headline: 'Concept Arts',
        summary: '',
        description: []
      },
      ja: {
        status: 'ギャラリー',
        headline: 'Concept Arts',
        summary: '',
        description: []
      },
      art: [0],
      panels: [
        { kind: 'art', src: 'assets/gallery/seonjam-dof-20261216/T3_twoshot_dof_bgdesat.webp', altKo: '비 갠 푸른 저녁, 빗방울 맺힌 항구 대합실에 나란히 앉은 두 소녀', altJa: '雨上がりの青い夕方、雨粒のついた港の待合室に並んで座る二人の少女', alt: 'Two girls sitting inside a rain-streaked harbor waiting room at blue hour', pos: '42% 52%', posM: '45% 52%' }
      ]
    },
    {
      id: 'seonjam',
      title: '선잠 DOZE',
      status: 'Web demo live',
      headline: 'Asleep, or only pretending?',
      summary: 'Chat-based interactive movie',
      description: [
        'Chat-based interactive movie',
        ...seonjamMemos, seonjamWip.en
      ],
      ko: {
        status: '웹 데모 공개',
        headline: '자니, 자는 척하니?',
        summary: '채팅 기반 인터랙티브 무비',
        description: [
          '채팅 기반 인터랙티브 무비',
          ...seonjamMemos, seonjamWip.ko
        ]
      },
      ja: {
        status: 'Web体験版公開中',
        headline: '寝てるの、寝たふりしてるの？',
        summary: 'チャット型インタラクティブムービー',
        description: [
          'チャット型インタラクティブムービー',
          ...seonjamMemos, seonjamWip.ja
        ]
      },
      action: { label: 'Try', href: 'https://doze.choam.studio' },
      art: [0, 1, 2, 3, 4],
      panels: [
        { kind: 'art', optics: true, src: 'assets/seonjam-lobby/W11_R1_dark_corridor.webp', alt: 'A girl in the foreground of a dark corridor', altKo: '어두운 복도에 서 있는 소녀', altJa: '暗い廊下に立つ少女' },
        { kind: 'art', src: 'assets/seonjam-20261216/W11_R4_rough55_yeji_cold_shore_wind_16x9.webp', alt: 'Wind sweeps a girl’s hair across her face on a rocky shore', altKo: '바위 해안에서 머리카락이 바람에 날리는 소녀', altJa: '岩場の海岸で髪を風になびかせる少女', pos: '72% 50%', posM: '58% 50%' },
        { kind: 'art', src: 'assets/seonjam-20261216/W6_C2_opt25_yeji_chiaroscuro_corridor_16x9.webp', alt: 'A girl stands where sunlight reaches into a dark hall', altKo: '어두운 복도에서 햇빛을 받으며 서 있는 소녀', altJa: '暗い廊下で日差しを浴びて立つ少女', pos: '42% 50%', posM: '29% 50%' },
        { kind: 'art', src: 'assets/seonjam-20261216/W12_K3_k50_yeji_kinetic_shore_whipturn_16x9.webp', alt: 'A girl looks back as a wave breaks behind her', altKo: '등 뒤에서 파도가 부서질 때 돌아보는 소녀', altJa: '背後で波が砕ける中、振り向く少女', pos: '65% 50%', posM: '59% 50%' },
        { kind: 'video', fullBleed: true, activeOnly: true, src: 'assets/seonjam-20261216/seonjam-ingame-rain-20261216.mp4', poster: 'assets/seonjam-20261216/seonjam-ingame-rain-poster-20261216.webp', alt: 'Dialogue over a rain-streaked window', altKo: '빗물이 흐르는 창가의 대화 화면', altJa: '雨粒が流れる窓辺での会話シーン' }
      ]
    },
    {
      id: 'donguri-ryokan',
      title: 'Donguri Ryokan',
      title_ko: '동구리 료칸',
      sub_ja: 'どんぐり旅館',  /* 동구리 = どんぐり (Mino ruling 2026-08-12) */
      status: 'Coming soon',
      headline: 'A quiet inn tale, deep in the forest',
      summary: 'Deep in the forest, three fox sisters light the lanterns of a long-quiet inn. By day they fill the house with warm meals and hot baths; by night they quietly watch for the strangers who aren’t quite human.',
      description: [
        'At the end of a rainy mountain path, lights come back on in an inn long left dark.\nA story where warm hospitality and quiet suspicion share the same roof.',
        'Unable to let their forgotten home fade away, the three sisters make a reckless promise and open the doors.\nThere is no turning back, yet together it feels like they might just pull it off.',
        'At sunrise they sweep the courtyard and greet each arrival with a warm cup of tea.\nBehind every polite welcome, they watch closely for a step or a phrase that doesn’t quite belong.',
        'They cook the evening meal from what they’ve grown and tend every steaming bath and guest room by hand.\nThe days are endlessly busy, yet by dusk there is a quiet warmth to the work.',
        'Once the guests are asleep, they gather by paper lantern to piece together the odd details of the day.\nBefore the doors open at dawn, can they tell who is only pretending to be human?'
      ],
      ko: {
        status: '출시 준비 중',
        headline: '고요한 숲속 여관 이야기',
        summary: '오래 비어 있던 숲속 여관에 다시 불을 켜고, 세 여우 자매가 손님을 맞습니다. 낮에는 따뜻한 밥상과 온천으로 하루를 채우고, 밤이 오면 손님들 사이에 섞여 든 낯선 존재를 조용히 가려냅니다.',
        description: [
          '비 오는 산길 끝, 오래 꺼져 있던 여관에 다시 불이 켜집니다.\n따뜻한 환대와 작은 의심이 한 지붕 아래 나란히 머무는 이야기입니다.',
          '잊혀 가던 터를 끝내 놓지 못해, 세 자매는 무모한 약속을 걸고 여관을 엽니다.\n되돌릴 수 없는 첫걸음이었지만, 어쩐지 셋이 모이면 해낼 수 있을 것 같습니다.',
          '해가 뜨면 마당을 쓸고, 찾아온 손님들에게 따뜻한 차를 내어주며 하루를 엽니다.\n다정한 인사 뒤로, 누구의 말과 걸음이 조금 어긋나는지 조용히 눈여겨봅니다.',
          '직접 거둔 재료로 저녁상을 차리고, 김이 오르는 온천과 방을 손수 돌봅니다.\n손끝이 쉴 틈 없이 바쁜데도, 하루가 저물 때쯤이면 마음까지 느긋하게 데워집니다.',
          '손님들이 잠든 밤이면 등불 아래 모여 앉아, 오늘 본 이상한 흔적들을 하나씩 맞춥니다.\n내일 아침 문이 열리기 전에, 사람인 척 머물다 가려는 손님을 알아볼 수 있을까요.'
        ]
      },
      ja: {
        status: '近日公開',
        headline: '静かな森の旅館の物語',
        summary: '長く閉ざされていた森の宿に再び明かりを灯し、三人の狐の姉妹がお客さんを迎えます。昼は温かい食卓と温泉で一日を満たし、夜が来ると客に紛れ込んだ見知らぬ存在を静かに見分けていきます。',
        description: [
          '雨の山道の先、長く灯りの消えていた宿に再び明かりがともります。\n温かいもてなしと小さな疑いが、同じ屋根の下で並んで息づく物語です。',
          '忘れられかけていた居場所を手放せず、三姉妹は無謀な約束を背負って宿を開きます。\nもう引き返せない一歩だけれど、三人ならきっとやり遂げられそうな気がしています。',
          '朝が来れば庭を掃き、訪れたお客さんに温かいお茶を差し出して一日を始めます。\n穏やかな挨拶の奥で、誰の言葉や歩幅が少しずれているのかを静かに見つめています。',
          '自分たちで育てた食材で夕餉を整え、湯気の立つ温泉と客室を丁寧に手入れします。\n休む間もなく忙しいのに、日が暮れるころには心までふっと温まる毎日です。',
          'お客さんが寝静まった夜、行灯の下に集まって今日見かけた違和感を一つずつ照らし合わせます。\n明日の朝に戸が開く前に、人のふりをして泊まる客を見抜けるでしょうか。'
        ]
      },
      art: [0, 1, 2, 3, 4],
      panels: [
        { kind: 'video', fullBleed: true, activeOnly: true, ambient: true, src: 'assets/donguri-hero-B-20261217.mp4', poster: 'assets/donguri-hero-B-20261217.webp', altKo: '동구리 료칸 키 아트: 비 오는 저녁, 빨간 우산을 든 여우 소녀가 불 켜진 료칸 입구 앞에 서 있고 두 여우 자매가 뒤에서 지켜보는 모습', altJa: 'どんぐり旅館 のキーアート: 雨の夕暮れ、赤い傘を差した狐の少女が灯りのともる旅館の入口に立ち、二人の狐の姉妹が後ろで見守る', alt: 'Donguri Ryokan key art: on a rainy evening a fox girl with a red umbrella stands before the lit inn entrance while her two fox sisters look on', pos: '42% 45%', posM: '39% 40%' },
        { kind: 'art', src: 'assets/ryokan_loan.webp', altKo: '동구리 료칸 컨셉 아트: 산속 신사의 세 여우 신이 너구리 코가네 앞에서 차용증에 도장을 찍는 모습', altJa: 'どんぐり旅館 のコンセプトアート: 山の神社の三柱の狐神が、狸のコガネを前に借用書へ判を押す', alt: 'Donguri Ryokan concept art: three fox spirits stamping a loan contract across a low table from the tanuki Kogane', pos: '50% 35%', posM: '38% 50%' },
        { kind: 'art', src: 'assets/ryokan_salute.webp', altKo: '동구리 료칸 컨셉 아트: 햇살 드는 료칸 마당에서 세 여우 자매가 손님을 맞이하는 모습', altJa: 'どんぐり旅館 のコンセプトアート: 日の差す旅館の中庭で、狐の三姉妹がお茶とチェックリストを手にお客さんを出迎える', alt: 'Donguri Ryokan concept art: three fox sisters greeting guests in the sunny inn courtyard with tea and a checklist', pos: '50% 30%', posM: '50% 50%' },
        { kind: 'art', src: 'assets/ryokan_course.webp', altKo: '동구리 료칸 컨셉 아트: 주방에서 술을 따르고 저녁 코스 요리를 담아내는 여우 자매', altJa: 'どんぐり旅館 のコンセプトアート: 厨房で酒を注ぎ、夕食のコース料理を盛りつける狐の姉妹', alt: 'Donguri Ryokan concept art: fox sisters pouring sake and plating an evening course dish in the kitchen', pos: '50% 35%', posM: '48% 50%' },
        { kind: 'art', src: 'assets/ryokan_kv_B2.webp', altKo: '동구리 료칸 키 아트: 밤의 다다미방에서 종이 등불과 펼친 장부를 두고 낮은 상에 둘러앉은 여우 소녀와 너구리 소녀', altJa: 'どんぐり旅館 のキーアート: 夜の畳の間で、紙の行灯と開いた帳簿を前に、低い卓を囲む狐の少女と狸の少女', alt: 'Donguri Ryokan key art: fox and tanuki girls around a low table in a tatami room at night, with a paper lantern and an open ledger', pos: '50% 40%', posM: '56% 50%' }
      ],
      info: { kind: 'art', src: 'assets/donguri-hero-B-20261217.webp', pos: '42% 45%', posM: '39% 40%' }
    }
  ];

  /* Reorder PROJECTS: Games (seonjam, donguri-ryokan) first, Tools below (Mino 2026-11-26) */
  {
    const ORDER = ['seonjam', 'donguri-ryokan', 'scheherazade', '602', 'lunasia', 'art'];
    PROJECTS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  }

  /* Smooth curtain unfold + staggered row glide for dropdowns (Mino 2026-11-27) */
  const _reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function triggerDropReveal(panel, itemSel) {
    if (!panel) return;
    const items = [...panel.querySelectorAll(itemSel)].filter(el => !el.closest('[hidden]'));
    items.forEach((el, idx) => el.style.setProperty('--row-i', String(idx)));
    panel.classList.remove('drop-open');
    if (_reducedMotion.matches) return;
    void panel.offsetWidth;
    panel.classList.add('drop-open');
  }
  function clearDropReveal(panel) {
    if (!panel) return;
    panel.classList.remove('drop-open');
  }

  /* Bidirectional Works <-> Tech flywheel badges on all 6 detail pages */
  const FLYWHEEL = {
    'donguri-ryokan': {
      label: { en: 'Built with', ko: '쓰인 기술', ja: '使った技術' },
      links: [
        { href: 'pages/602', en: '602', ko: '602', ja: '602' },
        { href: 'pages/art', en: 'Art', ko: 'Art', ja: 'Art' },
        { href: 'pages/scheherazade', en: 'Scheherazade', ko: '세헤라자드', ja: 'Scheherazade' }
      ]
    },
    seonjam: {
      label: { en: 'Built with', ko: '쓰인 기술', ja: '使った技術' },
      links: [
        { href: 'pages/lunasia', en: 'Lunasia', ko: '루나시아', ja: 'Lunasia' },
        { href: 'pages/602', en: '602', ko: '602', ja: '602' },
        { href: 'pages/art', en: 'Art', ko: 'Art', ja: 'Art' }
      ]
    },
    scheherazade: {
      label: { en: 'Used in', ko: '쓰인 작품', ja: '使われた作品' },
      links: [
        { href: 'pages/donguri-ryokan', en: 'Donguri Ryokan', ko: '동구리 료칸', ja: 'どんぐり旅館' }
      ]
    },
    '602': {
      label: { en: 'Used in', ko: '쓰인 작품', ja: '使われた作品' },
      links: [
        { href: 'pages/donguri-ryokan', en: 'Donguri Ryokan', ko: '동구리 료칸', ja: 'どんぐり旅館' },
        { href: 'pages/seonjam', en: '선잠 DOZE', ko: '선잠 DOZE', ja: '선잠 DOZE' }
      ]
    },
    lunasia: {
      label: { en: 'Used in', ko: '쓰인 작품', ja: '使われた作品' },
      links: [
        { href: 'pages/seonjam', en: '선잠 DOZE', ko: '선잠 DOZE', ja: '선잠 DOZE' }
      ]
    }
  };

  const body = document.body;
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const only = body.dataset.project || '';                /* detail page: one project */
  const track = document.querySelector('[data-track]');   /* absent on download.html */
  const shown = track ? PROJECTS.filter(p => !only || p.id === only) : [];
  const numOf = p => pad(PROJECTS.indexOf(p) + 1);
  const pageOf = p => url(`pages/${p.id}`);

  /* ---------- clean URL: normalize /index(.html) -> / and strip .html extension ---------- */
  const cleanPathname = (p = location.pathname) => (p.replace(/\/index(?:\.html)?$/i, '/').replace(/\.html$/i, '') || '/');
  try {
    const keepHash = !only || (only === 'art' && location.hash === '#wall') || (only === 'seonjam' && location.hash === '#seonjam-archive') ? location.hash : '';
    const cleanPath = cleanPathname(location.pathname);
    if (cleanPath !== location.pathname) {
      history.replaceState(history.state, '', cleanPath + location.search + keepHash);
    } else if (only && location.hash !== keepHash) {
      history.replaceState(history.state, '', cleanPath + location.search + keepHash);
    }
  } catch (e) {}

  /* ---------- language (every page): a saved choice (localStorage 'choam-lang') always wins; with none saved, Korean or Japanese when the
     browser's first preferred language is one of them, otherwise English. The <head> of each page decides this before paint and
     sets <html lang> (the automatic pick is not saved); this keeps the copy, labels and the picker in step with it.
     Product names, CULTURE MUST FLOW and the copyright line stay as written in both languages. ---------- */
  const LANG_KEY = 'choam-lang';
  const html = document.documentElement;
  const HAS_ZHTW = body.classList.contains('dl-page');
  const LANGS = HAS_ZHTW ? ['ko', 'en', 'ja', 'zh-TW'] : ['ko', 'en', 'ja'];
  const norm = v => (LANGS.includes(v) ? v : 'en');
  let lang = norm(html.lang);
  const ko = () => lang === 'ko';
  /* L(en, ko, ja, zhTW): the current language's string; falls back to English where none is given */
  const L = (en, k, j, tw) => (lang === 'ko' ? k : lang === 'ja' && j != null ? j : lang === 'zh-TW' && tw != null ? tw : en);
  const tr = (p, f) => (lang !== 'en' && p[lang] && p[lang][f] != null ? p[lang][f] : p[f]);
  /* a field with Ko / Ja / ZhTw variants on the same object: alt / altKo / altJa / altZhTw ... */
  const pick = (o, f) => (lang === 'ko' && o[f + 'Ko']) || (lang === 'ja' && o[f + 'Ja']) || (lang === 'zh-TW' && o[f + 'ZhTw']) || o[f];
  /* names across languages: 선잠 DOZE stays unified everywhere; sub_ja renders どんぐり旅館 in Japanese */
  const nameOf = (p, base = p.title) => (lang === 'ja' && p.title_ja) || base;
  const subOf = p => (lang === 'ja' && p.sub_ja) || p.title_ko;
  const labelSub = (el, p) => { if (el) { el.textContent = subOf(p); el.lang = lang === 'ja' && p.sub_ja ? 'ja' : 'ko'; } };
  const setTitle = (el, p, T) => {
    if (!el) return;
    if (p.id === 'seonjam') {
      el.innerHTML = `<img class="wm-seonjam" src="${url('assets/seonjam-lobby/seonjam_logo_A_white.png')}" width="1774" height="726" alt="${esc(T)}" draggable="false">`;
      return;
    }
    if (p.id === 'donguri-ryokan') {
      el.innerHTML = `<img class="wm-donguri" src="${url('assets/logo-donguri-ryokan.webp')}" alt="${esc(T)}" draggable="false">`;
      return;
    }
    el.textContent = T;
  };
  const ACT_KO = { Get: '받기', Try: '체험하기', Play: '플레이', Contact: '문의하기', 'Docs & Install': '문서 및 설치' };
  const ACT_JA = { Get: '入手', Try: '体験する', Play: 'プレイ', Contact: 'お問い合わせ', 'Docs & Install': 'ドキュメント・導入' };
  const actLabel = a => L(a, ACT_KO[a] || a, ACT_JA[a] || a);
  const actAria = (T, l) => L(
    l === 'Docs & Install' ? `${T} ${l}` : `${l} ${T}`,
    `${T} ${l}`,
    l === 'お問い合わせ' ? `${T}について${l}` : l === 'ドキュメント・導入' ? `${T} の${l}` : `${T}を${l}`
  );
  /* static text and labels already in the HTML: [selector, attribute or '' for text, Korean, Japanese, Traditional Chinese] */
  const UI_KO = [
    ['.brand', 'aria-label', 'CHOAM 홈', 'CHOAM ホーム', 'CHOAM 首頁'],
    ['.intro-meta span:nth-child(1)', '', '스튜디오', 'スタジオ'],
    ['.intro-meta span:nth-child(2)', '', '서울', 'ソウル'],
    ['.intro-meta span:nth-child(3)', '', '2026년 설립', '2026年設立'],
    ['[data-next-label]', '', '다음', '次へ'],
    ['.intro-clock [data-city]', '', '서울', 'ソウル'],
    ['main.track[aria-label="Ours"]', 'aria-label', '프로젝트', 'プロジェクト'],
    ['[data-segments]', 'aria-label', '페이지', 'ページ'],
    ['[data-prev]', '', '이전', '前へ'],
    ['[data-next]', '', '다음', '次へ'],
    ['[data-details]', '', '자세히', '詳しく'],
    ['.foot a[href="mailto:mino@choam.studio"]', '', '문의', 'お問い合わせ', '聯絡'],
    ['.dl .sch-icon', 'alt', 'Scheherazade 앱 아이콘', 'Scheherazade のアプリアイコン', 'Scheherazade 應用程式圖示'],
    ['.dl .cap-line', '', '천하루밤도 거뜬한 에이전트', '千一夜も軽やかにこなすエージェント', '千零一夜也能從容應對的代理'],
    ['.dl .dl-sub', '', '내 컴퓨터에 기억을 두고 실제 작업까지 처리하는 로컬 AI 에이전트.', '自分のPCに記憶を残し、実際の作業までこなすローカルAIエージェント。', '把記憶留在你的電腦裡，幫你完成實際工作的本地端 AI 代理。'],
    ['.dl .dl-trust', '', '무료 · 가입 없음 · Apple 공증 및 Windows 서명 완료', '無料 · 登録不要 · Apple公証およびWindows署名済み', '免費 · 免註冊帳號 · Apple 公證與 Windows 數位簽章完成'],
    ['.dl .dl-more-label', '', '다른 플랫폼', 'その他の環境', '其他平台'],
    ['.dlbtn[data-os="mac"] small', '', 'Apple 실리콘', 'Apple シリコン', 'Apple 晶片'],
    ['.dlbtn[data-os="win"] small', '', '설치 파일', 'インストーラー', '安裝程式'],
    ['.dl-note [data-note]', '', '쓰던 ChatGPT, Claude, Gemini 구독이나 무료 모델을 바로 연결해 쓸 수 있습니다. 기억은 내 컴퓨터에만 남습니다.', 'お使いのChatGPT・Claude・Geminiや無料モデルをそのまま接続できます。記憶は自分のPCだけに保存されます。', '直接連上你原本的 ChatGPT、Claude、Gemini 訂閱或免費模型就能用。所有記憶都只留在你自己的電腦裡。'],
    ['[data-dl-guide]', '', '설치 방법', 'インストール方法', '安裝教學'],
    ['[data-dl-all]', '', '전체 릴리스', 'すべてのリリース', '所有版本']
  ].flatMap(([sel, attr, k, j, tw]) => [...document.querySelectorAll(sel)].map(el => ({ el, attr, k, j, tw, en: attr ? el.getAttribute(attr) : el.textContent })));

  /* Canonical <title> dictionaries for all 16 official routes + /404 */
  const TITLE_EN = {
    '/': 'CHOAM | Culture must flow',
    '/philosophy': 'Our Philosophy | CHOAM',
    '/us': 'Us | CHOAM',
    '/download': 'Get Scheherazade | CHOAM',
    '/install': 'How to install Scheherazade | CHOAM',
    '/602/docs': '602 Documentation | CHOAM',
    '/602/download': 'Download 602 | CHOAM',
    '/pages/scheherazade': 'Scheherazade | CHOAM',
    '/pages/602': '602 | CHOAM',
    '/pages/lunasia': 'Lunasia | CHOAM',
    '/pages/art': 'Art | CHOAM',
    '/pages/seonjam': '선잠 DOZE | CHOAM',
    '/pages/donguri-ryokan': 'Donguri Ryokan | CHOAM',
    '/people/mino': 'MINO | CHOAM',
    '/people/eunho': 'CAYDE | CHOAM',
    '/people/magi': 'MAGI | CHOAM',
    '/404': '404 Not Found | CHOAM'
  };
  const TITLE_KO = {
    '/': 'CHOAM | Culture must flow',
    '/philosophy': '초암의 철학 | CHOAM',
    '/us': '팀 | CHOAM',
    '/download': '세헤라자드 받기 | CHOAM',
    '/install': '세헤라자드 설치 방법 | CHOAM',
    '/602/docs': '602 문서 | CHOAM',
    '/602/download': '602 다운로드 | CHOAM',
    '/pages/scheherazade': '세헤라자드 | CHOAM',
    '/pages/602': '602 | CHOAM',
    '/pages/lunasia': '루나시아 | CHOAM',
    '/pages/art': '아트 | CHOAM',
    '/pages/seonjam': '선잠 DOZE | CHOAM',
    '/pages/donguri-ryokan': '동구리 료칸 | CHOAM',
    '/people/mino': 'MINO | CHOAM',
    '/people/eunho': 'CAYDE | CHOAM',
    '/people/magi': 'MAGI | CHOAM',
    '/404': '페이지를 찾을 수 없습니다 | CHOAM'
  };
  const TITLE_JA = {
    '/': 'CHOAM | Culture must flow',
    '/philosophy': 'CHOAMの哲学 | CHOAM',
    '/us': 'チーム | CHOAM',
    '/download': 'Scheherazade を入手 | CHOAM',
    '/install': 'Scheherazade のインストール方法 | CHOAM',
    '/602/docs': '602 ドキュメント | CHOAM',
    '/602/download': '602 ダウンロード | CHOAM',
    '/pages/scheherazade': 'Scheherazade | CHOAM',
    '/pages/602': '602 | CHOAM',
    '/pages/lunasia': 'Lunasia | CHOAM',
    '/pages/art': 'Art | CHOAM',
    '/pages/seonjam': '선잠 DOZE | CHOAM',
    '/pages/donguri-ryokan': 'どんぐり旅館 | CHOAM',
    '/people/mino': 'MINO | CHOAM',
    '/people/eunho': 'CAYDE | CHOAM',
    '/people/magi': 'MAGI | CHOAM',
    '/404': 'ページが見つかりません | CHOAM'
  };
  const TITLE_ZHTW = {
    '/download': '下載 Scheherazade | CHOAM'
  };
  const titleEn = document.title;
  const routeKey = (() => {
    if (body.dataset.page === '404' || body.classList.contains('notfound-page')) return '/404';
    if (only && TITLE_EN[`/pages/${only}`]) return `/pages/${only}`;
    const rootPath = ROOT.pathname.replace(/\/$/, '');
    let p = location.pathname;
    if (rootPath && p.startsWith(rootPath)) p = p.slice(rootPath.length);
    p = p.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    if (!p.startsWith('/')) p = '/' + p;
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
    if (TITLE_EN[p]) return p;
    if (document.querySelector('.notfound-shell, .notfound-page')) return '/404';
    return Object.keys(TITLE_EN).find(k => TITLE_EN[k] === titleEn) || '';
  })();
  const relabel = []; /* the gallery adds its own relabelling below */

  const mast = document.querySelector('.mast');
  const picker = document.createElement('div');
  picker.className = 'lang';
  picker.innerHTML = `<button class="lang-btn" type="button" data-lang-toggle aria-controls="lang-menu" aria-expanded="false"><span class="sr-only" data-lang-name></span><span data-lang-cur></span></button>
    <ul class="lang-menu" id="lang-menu">
      <li><button class="lang-opt" type="button" data-set-lang="ko" lang="ko">한국어<b>KR</b></button></li>
      <li><button class="lang-opt" type="button" data-set-lang="en" lang="en">English<b>ENG</b></button></li>
      <li><button class="lang-opt" type="button" data-set-lang="ja" lang="ja">日本語<b>JP</b></button></li>${HAS_ZHTW ? `
      <li><button class="lang-opt" type="button" data-set-lang="zh-TW" lang="zh-TW">繁中<b>TW</b></button></li>` : ''}
    </ul>`;
  if (mast) mast.appendChild(picker); /* added by script so a page without it never shows a switch that does nothing */
  const langBtn = picker.querySelector('[data-lang-toggle]');
  const opts = [...picker.querySelectorAll('[data-set-lang]')];

  const applyLang = (next, save) => {
    lang = norm(next);
    html.lang = lang;
    UI_KO.forEach(({ el, attr, k, j, tw, en }) => { const v = L(en, k, j, tw); if (attr) el.setAttribute(attr, v); else el.textContent = v; });
    document.title = routeKey ? L(TITLE_EN[routeKey] || titleEn, TITLE_KO[routeKey] || titleEn, TITLE_JA[routeKey] || titleEn, TITLE_ZHTW[routeKey] || titleEn) : titleEn;
    picker.querySelector('[data-lang-name]').textContent = L('Language ', '언어 ', '言語 ', '語言 ');
    picker.querySelector('[data-lang-cur]').textContent = L('ENG', 'KR', 'JP', 'TW');
    opts.forEach(o => { if (o.dataset.setLang === lang) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
    relabel.forEach(f => f());
    if (save) try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* storage blocked: this page still switches */ }
  };
  const langOpen = () => body.classList.contains('lang-open');
  const langMenuEl = picker.querySelector('.lang-menu');
  const setLangMenu = (open, focusBtn) => {
    body.classList.toggle('lang-open', open);
    langBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      triggerDropReveal(langMenuEl, '.lang-opt');
      (opts.find(o => o.dataset.setLang === lang) || opts[0]).focus();
    } else {
      clearDropReveal(langMenuEl);
      if (focusBtn) langBtn.focus();
    }
  };
  langBtn.addEventListener('click', () => { if (navOpen) setMenu(false); setLangMenu(!langOpen()); });
  opts.forEach(o => o.addEventListener('click', () => { applyLang(o.dataset.setLang, true); setLangMenu(false, true); }));
  picker.addEventListener('keydown', e => {
    if (!langOpen() || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault();
    const i = opts.indexOf(document.activeElement);
    opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus();
  });
  /* Touch browsers may blur the focused option with no next focus target before firing the tapped option's click. */
  picker.addEventListener('focusout', e => { if (langOpen() && e.relatedTarget && !picker.contains(e.relatedTarget)) setLangMenu(false); });
  document.addEventListener('click', e => {
    if (langOpen() && !picker.contains(e.target)) setLangMenu(false);
    if (navOpen && !siteNav.contains(e.target) && !picker.contains(e.target) && !e.target.closest('[data-nav-open]')) setMenu(false);
  });
  /* back/forward from a page where the language changed: the cached page catches up */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    let saved = null; try { saved = localStorage.getItem(LANG_KEY); } catch (err) { /* blocked */ }
    if (saved && norm(saved) !== lang) applyLang(saved, false);
  });

  /* ---------- shared Works / About disclosure (every page) ----------
     Menu membership is deliberately separate from PROJECTS: Art keeps its primary Works link and landing anchor.
     Each trigger opens only its own group on desktop and mobile. No focus trap or scroll lock. */
  if (mast) mast.querySelectorAll('[data-menu-toggle], [data-menu]').forEach(el => el.remove());
  const siteNav = document.createElement('nav');
  siteNav.className = 'site-nav';
  const workEntry = id => {
    const p = PROJECTS.find(p => p.id === id);
    return `<li><a class="nav-entry" href="${pageOf(p)}" data-nav-project="${id}"${only === id ? ' aria-current="page"' : ''}><span data-nav-name="${id}">${esc(p.title)}</span></a></li>`;
  };
  siteNav.innerHTML = `
    <div class="nav-controls">
      <button class="nav-toggle" type="button" data-nav-toggle="works" aria-controls="nav-works" aria-expanded="false">Works</button>
      <button class="nav-toggle" type="button" data-nav-toggle="about" aria-controls="nav-about" aria-expanded="false">About</button>
    </div>
    <div class="nav-panel" id="nav-panel" hidden>
      <section id="nav-works" aria-labelledby="nav-works-title" hidden>
        <h2 class="nav-group-title" id="nav-works-title">Works</h2>
        <ul class="nav-row nav-row-primary">${workEntry('seonjam')}${workEntry('donguri-ryokan')}</ul>
        <ul class="nav-row nav-row-tools">${workEntry('scheherazade')}${workEntry('602')}${workEntry('lunasia')}${workEntry('art')}</ul>
      </section>
      <section id="nav-about" aria-labelledby="nav-about-title" hidden>
        <h2 class="nav-group-title" id="nav-about-title">About</h2>
        <ul class="nav-row nav-row-primary"><li><a class="nav-entry" href="${url('philosophy')}"${body.dataset.page === 'philosophy' ? ' aria-current="page"' : ''} data-nav-philosophy></a></li><li><a class="nav-entry" href="${url('us')}"${body.dataset.page === 'us' ? ' aria-current="page"' : ''} data-nav-us></a></li></ul>
        <ul class="nav-row"><li><a class="nav-entry" href="https://github.com/CHOAM-CO" target="_blank" rel="noopener">GitHub</a></li><li><a class="nav-entry" href="mailto:mino@choam.studio" data-nav-contact></a></li></ul>
        <div class="nav-socials" aria-labelledby="nav-socials-title">
          <h3 class="nav-group-title nav-sub-title" id="nav-socials-title" data-nav-channels>Channels</h3>
          <ul class="nav-social-grid"><li><a class="nav-entry nav-social-link" href="https://x.com/microdurian" target="_blank" rel="noopener">X</a></li><li><a class="nav-entry nav-social-link" href="https://www.youtube.com/@choamstudio" target="_blank" rel="noopener">YouTube</a></li><li><a class="nav-entry nav-social-link" href="https://www.tiktok.com/@choamstudio" target="_blank" rel="noopener">TikTok</a></li><li><a class="nav-entry nav-social-link" href="https://www.instagram.com/microdurian/" target="_blank" rel="noopener">Instagram</a></li><li><a class="nav-entry nav-social-link" href="https://www.threads.com/@microdurian" target="_blank" rel="noopener">Threads</a></li><li><a class="nav-entry nav-social-link" href="https://www.pixiv.net/en/users/131647310" target="_blank" rel="noopener">pixiv</a></li></ul>
        </div>
      </section>
    </div>`;
  if (mast) mast.insertBefore(siteNav, picker);
  const navPanel = siteNav.querySelector('.nav-panel');
  const navToggles = [...siteNav.querySelectorAll('[data-nav-toggle]')];
  const mobileNav = matchMedia('(max-width: 767px)');
  let navOpen = '';
  /* Hero WORKS / ABOUT (Mino 2026-10-27): ABOUT opens the masthead's own About group, as its trigger does; a modified click
     or no script keeps the plain link to the first About page. WORKS stays a link to the first plate. */
  const navOpeners = [...document.querySelectorAll('[data-nav-open]')];
  navOpeners.forEach(a => {
    a.setAttribute('aria-controls', `nav-${a.dataset.navOpen}`);
    a.setAttribute('aria-expanded', 'false');
    a.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !mast) return;
      e.preventDefault();
      const g = a.dataset.navOpen;
      mast.classList.remove('chrome-hidden'); /* the group opens inside the masthead, so the masthead comes back with it */
      setMenu(navOpen === g ? false : g);
      if (navOpen && !e.detail) siteNav.querySelector(`#nav-${g} a`).focus(); /* keyboard: land in the opened group */
    });
  });
  const positionMenu = () => {
    navPanel.style.removeProperty('right'); /* mobile keeps its existing full-width layout */
    if (!navOpen || mobileNav.matches || !mast) return;
    const trigger = siteNav.querySelector(`[data-nav-toggle="${navOpen}"]`).getBoundingClientRect();
    const gutter = parseFloat(getComputedStyle(mast).paddingRight) || 0;
    const right = Math.max(gutter, Math.min(innerWidth - trigger.right, innerWidth - navPanel.offsetWidth - gutter));
    navPanel.style.right = `${right}px`; /* align to the active trigger, clamped inside the viewport */
  };
  if (mast) {
    const navSize = new ResizeObserver(positionMenu);
    navSize.observe(mast);
    navSize.observe(siteNav);
  }
  function setMenu(open, focusBtn = false) {
    const previous = navOpen;
    navOpen = open || '';
    if (navOpen && langOpen()) setLangMenu(false);
    navPanel.hidden = !navOpen;
    siteNav.querySelector('#nav-works').hidden = !navOpen || navOpen === 'about';
    siteNav.querySelector('#nav-about').hidden = !navOpen || navOpen === 'works';
    body.classList.toggle('menu-open', !!navOpen);
    navToggles.forEach(t => t.setAttribute('aria-expanded', String(navOpen === t.dataset.navToggle)));
    navOpeners.forEach(a => a.setAttribute('aria-expanded', String(navOpen === a.dataset.navOpen)));
    positionMenu();
    if (navOpen) triggerDropReveal(navPanel, `#nav-${navOpen} .nav-entry`);
    else clearDropReveal(navPanel);
    if (focusBtn && previous) siteNav.querySelector(`[data-nav-toggle="${previous}"]`).focus();
  }
  navToggles.forEach(t => t.addEventListener('click', () => setMenu(navOpen === t.dataset.navToggle ? false : t.dataset.navToggle)));
  siteNav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  /* Closing on keyboard departure does not steal focus; the adjacent language picker can relabel an open menu. */
  if (mast) mast.addEventListener('focusout', e => { if (navOpen && !mast.contains(e.relatedTarget)) setMenu(false); });
  mobileNav.addEventListener('change', () => {
    const hadFocus = siteNav.contains(document.activeElement);
    setMenu(false);
    if (hadFocus) siteNav.querySelector('[data-nav-toggle="works"]').focus();
  });
  addEventListener('pagehide', () => { setMenu(false); setLangMenu(false); });
  /* The Philosophy article's own language controls share the same saved setting. Never rebuild menu nodes on relabel. */
  const pageLangs = [...document.querySelectorAll('[data-page-lang]')];
  pageLangs.forEach(b => b.addEventListener('click', () => applyLang(b.dataset.pageLang, true)));
  relabel.push(() => {
    siteNav.setAttribute('aria-label', L('Main navigation', '주요 탐색', 'メインナビゲーション', '主要導覽'));
    siteNav.querySelector('[data-nav-philosophy]').textContent = L('Philosophy', '철학', '哲学', '理念');
    siteNav.querySelector('[data-nav-us]').textContent = L('Us', '팀', 'チーム', '團隊');
    siteNav.querySelector('[data-nav-contact]').textContent = L('Contact', '문의', 'お問い合わせ', '聯絡');
    siteNav.querySelector('[data-nav-channels]').textContent = L('Channels', '채널', 'チャンネル', '頻道');
    siteNav.querySelectorAll('[data-nav-name]').forEach(el => {
      const p = PROJECTS.find(p => p.id === el.dataset.navName);
      el.textContent = p.id === 'seonjam'
        ? '선잠 DOZE'
        : p.id === 'art'
          ? p.title
          : L(p.title, p.title_ko || p.title, p.sub_ja || p.title, p.title);
    });
    pageLangs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pageLang === lang)));
    document.querySelectorAll('[data-philo-langs]').forEach(g => g.setAttribute('aria-label', L('Language', '언어', '言語', '語言')));
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (langOpen()) setLangMenu(false, true);
    else if (navOpen) setMenu(false, true);
    else if (getOpen) setGet(getOpen, false, true);
  });

  /* ---------- Scheherazade installers (download page and the Get chooser) ----------
     Every link starts on the latest release page. The latest release is read once (release.json, then the public API), only when
     the chooser is first opened or the download page is shown, and a link moves to an installer only if that release holds a file of exactly that
     platform's name; otherwise (no answer, rate limit, renamed file) it stays on the release page. Version numbers are never
     written here: releases/latest/download/<file> needs the versioned name, so the name comes from the release itself.
     The browser's OS only marks one choice as recommended; nothing downloads until a person picks one. */
  const REL_REPO = 'https://github.com/CHOAM-CO/scheherazade-releases';
  const REL_PAGE = `${REL_REPO}/releases/latest`;
  const REL_API = 'https://api.github.com/repos/CHOAM-CO/scheherazade-releases/releases/latest';
  const OSES = [
    { os: 'mac', name: 'Mac', detail: 'Apple silicon', detailKo: 'Apple 실리콘', detailJa: 'Apple シリコン', detailZhTw: 'Apple 晶片', file: /^Scheherazade-[^/]+-arm64\.dmg$/ },
    { os: 'win', name: 'Windows', detail: 'Installer', detailKo: '설치 파일', detailJa: 'インストーラー', detailZhTw: '安裝程式', file: /^Scheherazade-Setup-[^/]+\.exe$/ },
    { os: 'linux', name: 'Linux', detail: 'x86_64 AppImage', detailKo: 'x86_64 AppImage', detailJa: 'x86_64 AppImage', detailZhTw: 'x86_64 AppImage', file: /^Scheherazade-[^/]+-x86_64\.AppImage$/ },
    { os: 'win-portable', name: 'Windows portable', nameKo: 'Windows 포터블', nameJa: 'Windows ポータブル', nameZhTw: 'Windows 免安裝版', detail: 'USB ZIP, NTFS', detailKo: 'USB용 ZIP, NTFS', detailJa: 'USB用 ZIP、NTFS', detailZhTw: 'USB ZIP, NTFS', optional: true, file: /^Scheherazade-Portable-[^/]+-win-x64\.zip$/ }
  ];
  /* phones, tablets and ChromeOS get no recommendation: none of these installers runs there */
  const myOS = (() => {
    const n = navigator, ua = (n.userAgent || '').toLowerCase();
    const pf = ((n.userAgentData && n.userAgentData.platform) || n.platform || '').toLowerCase();
    if (/android|iphone|ipad|ipod|cros/.test(ua) || /android|chrome os|ios/.test(pf) || (/mac/.test(pf) && n.maxTouchPoints > 1)) return '';
    if (/^win/.test(pf) || /windows nt/.test(ua)) return 'win';
    if (/mac/.test(pf) || /mac os x/.test(ua)) return 'mac';
    if (/linux/.test(pf) || /linux/.test(ua)) return 'linux';
    return '';
  })();
  const rel = { state: 'idle', tag: '', urls: {} }; /* idle -> loading -> ok | failed */
  const relViews = new Set();                         /* containers whose [data-rel-os] links follow the release */
  const labelRel = root => {
    root.querySelectorAll('[data-rel-os]').forEach(a => {
      const o = OSES.find(x => x.os === a.dataset.relOs), d = a.querySelector('[data-os-detail]'), rec = a.querySelector('[data-os-rec]');
      a.href = rel.urls[o.os] || REL_PAGE;
      if (o.optional) (a.closest('li') || a).hidden = !rel.urls[o.os]; /* chooser row, or the download page button itself */
      if (d) d.textContent = pick(o, 'detail');
      const nm = a.querySelector('[data-os-name]'); if (nm) nm.textContent = pick(o, 'name');
      a.classList.toggle('is-rec', o.os === myOS);
      if (rec) { rec.hidden = o.os !== myOS; rec.textContent = L('Recommended', '추천', 'おすすめ', '推薦'); }
    });
    root.querySelectorAll('[data-rel-ver]').forEach(el => { el.textContent = rel.tag; });
    root.querySelectorAll('[data-rel-note]').forEach(el => {
      el.hidden = rel.state !== 'failed';
      el.textContent = L('GitHub didn’t answer, so each choice opens the latest release page.', 'GitHub에 연결하지 못해 각 버튼이 릴리스 페이지로 이동합니다.', 'GitHub に接続できなかったため、各ボタンを押すと最新リリースのページが開きます。', '無法連線至 GitHub，每個按鈕將改開最新版本頁面。');
    });
  };
  /* release.json (same origin, refreshed by .github/workflows/release-json.yml) is read first. The GitHub API is only the
     second try: its unauthenticated limit is 60 calls an hour per IP, so one busy office network used to send everyone
     on it to the release page. Both answers go through the same checks. */
  const cmpSemver = (a, b) => {
    const pa = /^v?(\d+)\.(\d+)\.(\d+)/.exec(a || ''), pb = /^v?(\d+)\.(\d+)\.(\d+)/.exec(b || '');
    if (!pa && !pb) return 0;
    if (!pa) return -1;
    if (!pb) return 1;
    for (let i = 1; i <= 3; i++) { const d = Number(pa[i]) - Number(pb[i]); if (d) return d; }
    return 0;
  };
  const ASSET_SUFFIX_STOP = '(?:macos|mac|osx|windows|win|linux|headers|docs|Documentation|arm64|x86_64|x64|portable)';
  const VER_TOKEN_RE = new RegExp(`\\bv\\d+\\.\\d+\\.\\d+(?:-(?!${ASSET_SUFFIX_STOP}\\b)[0-9A-Za-z.]+)*\\b`, 'g');
  const VER_TOKEN_ONE_RE = new RegExp(`\\bv\\d+\\.\\d+\\.\\d+(?:-(?!${ASSET_SUFFIX_STOP}\\b)[0-9A-Za-z.]+)*\\b`);
  const replaceVerDeep = (val, tag) => {
    if (typeof val === 'string') return val.replace(VER_TOKEN_RE, tag);
    if (Array.isArray(val)) return val.map(v => replaceVerDeep(v, tag));
    if (val && typeof val === 'object') {
      Object.keys(val).forEach(k => {
        if (k !== 'id' && k !== 'field' && k !== 'kind' && k !== 'feat') val[k] = replaceVerDeep(val[k], tag);
      });
    }
    return val;
  };
  const REL_JSON = url('release.json');
  let relReady;
  const loadRel = () => {
    if (rel.state !== 'idle') return relReady;
    rel.state = 'loading';
    const ctl = 'AbortController' in window ? new AbortController() : null, stop = ctl && setTimeout(() => ctl.abort(), 10000);
    const get = u => fetch(u, ctl ? { signal: ctl.signal } : {}).then(r => { if (!r.ok) throw new Error(`${u} ${r.status}`); return r.json(); });
    const take = data => {
      const candTag = data && typeof data.tag_name === 'string' ? data.tag_name.trim() : '';
      if (rel.state === 'ok' && rel.tag && cmpSemver(candTag, rel.tag) <= 0) return true;
      const assets = data && Array.isArray(data.assets) ? data.assets : [], urls = {};
      OSES.forEach(o => {
        const a = assets.find(x => x && o.file.test(x.name) && (!x.state || x.state === 'uploaded') && typeof x.browser_download_url === 'string'
          && x.browser_download_url.startsWith(`${REL_REPO}/releases/download/`) && x.browser_download_url.endsWith(`/${x.name}`));
        if (a) urls[o.os] = a.browser_download_url;
      });
      if (!Object.keys(urls).length) throw new Error('no installers');
      rel.urls = urls;
      rel.tag = candTag;
      rel.state = 'ok';
      relViews.forEach(labelRel);
      return true;
    };
    const pJson = get(REL_JSON).then(take).catch(() => false);
    const pApi = get(REL_API).then(take).catch(() => false);
    return relReady = Promise.all([pJson, pApi])
      .then(([okJ, okA]) => { if (!okJ && !okA && rel.state !== 'ok') { rel.state = 'failed'; rel.urls = {}; } })
      .finally(() => { clearTimeout(stop); relViews.forEach(labelRel); });
  };
  relabel.push(() => relViews.forEach(labelRel));

  /* the download page is the chooser itself: its buttons follow the release as soon as it is shown (portable only when the release has it) */
  const dlBtns = document.querySelector('.dl-btns');
  if (dlBtns) {
    dlBtns.querySelectorAll('.dlbtn[data-os]').forEach(a => {
      a.dataset.relOs = a.dataset.os;
      (a.querySelector('small') || a).insertAdjacentHTML(a.querySelector('small') ? 'beforebegin' : 'beforeend', '<em class="os-rec" data-os-rec hidden></em>');
    });
    const dlMore = dlBtns.querySelector('.dl-more');
    if (dlMore && myOS === 'linux') dlMore.open = true;
    relViews.add(document.querySelector('.dl-body'));
    loadRel();
  }

  /* A plain OS click goes to the How to install guide for that platform, and the guide asks for the installer once
     (install.html). Starting the download here and then leaving the page could cancel it before it begins.
     A quick click waits for metadata, not the temporary release-page href. Modified clicks keep native navigation
     (the installer itself); an API failure or a missing file still follows the labelled release-page fallback. */
  const REL_DL = `${REL_REPO}/releases/download/`;
  const guideTo = (os, file) => `${url('install')}?os=${encodeURIComponent(os)}&get=${encodeURIComponent(file.slice(REL_DL.length))}`;
  document.addEventListener('click', async e => {
    const a = e.target.closest('a[data-rel-os]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rel.state !== 'loading' && !rel.urls[a.dataset.relOs]) return;
    e.preventDefault();
    await loadRel();
    const file = rel.urls[a.dataset.relOs];
    location.assign(file ? guideTo(a.dataset.relOs, file) : a.href);
  });

  /* The guide: ?os= picks the platform shown (otherwise this browser's, otherwise Mac); ?get=<tag>/<file> is the
     download asked for by that click. It is accepted only as an exact installer name of the public release repo, and
     removed from the address before the request, so reloading, Back and Forward never ask for the file again. */
  const guide = document.querySelector('[data-guide]');
  if (guide) {
    const q = new URLSearchParams(location.search);
    const asked = OSES.find(o => o.os === q.get('os'));
    const m = /^(v[0-9][0-9A-Za-z.+-]{0,40})\/([^/]+)$/.exec(q.get('get') || '');
    const file = asked && m && asked.file.test(m[2]) ? `${REL_DL}${m[1]}/${m[2]}` : '';
    if (q.has('get')) {
      q.delete('get');
      try { history.replaceState(history.state, '', location.pathname + (q.toString() ? `?${q}` : '') + location.hash); } catch (err) { /* keep going */ }
    }
    const picks = [...guide.querySelectorAll('[data-guide-pick]')];
    const status = guide.querySelector('[data-guide-status]');
    let shown = '';
    /* After a download request the box follows the platform on screen: the requested file keeps its "requested"
       sentence and its download-again link; another platform shows its own file from the release, or no box until
       the release answers. */
    const showStatus = () => {
      if (!file) return;
      const o = OSES.find(x => x.os === shown), own = o === asked, href = own ? file : (o && rel.urls[o.os]) || '';
      status.hidden = !href;
      if (!href) return;
      const name = pick(o, 'name'), tag = own ? m[1] : rel.tag, again = status.querySelector('[data-guide-again]');
      status.querySelector('[data-guide-name]').textContent = href.slice(href.lastIndexOf('/') + 1);
      again.href = href;
      status.querySelector('[data-guide-said]').textContent = own ? L(
        `Your Scheherazade ${tag} download for ${name} has started. Check your browser’s downloads, then follow the steps below.`,
        `${name}용 세헤라자드 ${tag} 다운로드를 시작했습니다. 브라우저의 다운로드 목록에서 파일을 확인한 뒤 아래 순서대로 설치하세요.`,
        `${name} 用 Scheherazade ${tag} のダウンロードを開始しました。ブラウザのダウンロード一覧で確認してから、下の手順に沿って進めてください。`) : L(
        `This is Scheherazade ${tag} for ${name}. Download it, then follow the steps below.`,
        `${name}용 세헤라자드 ${tag} 설치 파일입니다. 받은 뒤 아래 순서대로 진행하세요.`,
        `${name} 用 Scheherazade ${tag} のファイルです。ダウンロードしてから、下の手順に沿って進めてください。`);
      again.textContent = own ? L('Didn’t start? Download again', '시작되지 않았다면 다시 받기', '始まらない場合はもう一度ダウンロード') : L('Download', '받기', 'ダウンロード');
    };
    const showOs = os => {
      shown = os;
      picks.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.guidePick === os)));
      guide.querySelectorAll('[data-guide-os]').forEach(s => { s.hidden = s.dataset.guideOs !== os; });
      showStatus();
    };
    picks.forEach(b => b.addEventListener('click', () => showOs(b.dataset.guidePick)));
    guide.querySelector('[data-guide-switch]').hidden = false;
    showOs(asked ? asked.os : myOS || 'mac');
    relabel.push(() => {
      guide.querySelector('[data-guide-switch]').setAttribute('aria-label', L('Platform', '운영체제', 'OS'));
      showStatus();
    });
    if (file) {
      /* after load: a navigation started earlier would stop this page's own fonts and images. An installer response
         is a download, so the page stays. */
      const ask = () => setTimeout(() => location.assign(file), 0);
      if (document.readyState === 'complete') ask(); else addEventListener('load', ask, { once: true });
      loadRel().then(showStatus);
    }
  }

  /* Get chooser (a disclosure: Get, then ordinary links, including portable only when available). Plain clicks open it;
     a modified click or no script still follows Get's own link to the download page. Arrow keys move between visible
     choices, Escape closes and returns to Get. The panel stays in flow below the controls, never over the copy. */
  let getOpen = null; /* the open chooser's .get-wrap */
  const getOpts = wrap => [...wrap.querySelectorAll('.get-opt')].filter(a => !a.closest('li[hidden]'));
  function setGet(wrap, open, focusBtn) {
    const btn = wrap.querySelector('.prod-act'), menu = wrap.querySelector('.get-menu');
    if (open) {
      if (getOpen && getOpen !== wrap) setGet(getOpen, false);
      if (langOpen()) setLangMenu(false);
      if (body.classList.contains('menu-open')) setMenu(false);
      loadRel();
      labelRel(menu);
    }
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    getOpen = open ? wrap : getOpen === wrap ? null : getOpen;
    if (open) {
      triggerDropReveal(menu, '.get-opt');
      (getOpts(wrap).find(a => a.classList.contains('is-rec')) || getOpts(wrap)[0]).focus();
    } else {
      clearDropReveal(menu);
      if (focusBtn) btn.focus();
    }
  }
  const getMenuHTML = id => `<div class="get-menu" id="get-${id}" hidden>
      <p class="get-head"><span data-get-head></span><span data-rel-ver></span></p>
      <ul>${OSES.map(o => `<li${o.optional ? ' hidden' : ''}><a class="get-opt" data-rel-os="${o.os}" href="${REL_PAGE}"><span><span data-os-name>${o.name}</span><em class="os-rec" data-os-rec hidden></em></span><b data-os-detail></b></a></li>`).join('')}</ul>
      <p class="get-note" data-rel-note hidden></p>
    </div>`;
  const wireGet = wrap => {
    const btn = wrap.querySelector('.prod-act');
    relViews.add(wrap.querySelector('.get-menu'));
    btn.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; /* new tab / window: the download page */
      e.preventDefault();
      setGet(wrap, btn.getAttribute('aria-expanded') !== 'true');
    });
    wrap.addEventListener('keydown', e => {
      if (getOpen !== wrap) return;
      const opts = getOpts(wrap), i = opts.indexOf(document.activeElement);
      const to = e.key === 'ArrowDown' ? (i + 1) % opts.length : e.key === 'ArrowUp' ? (i < 0 ? opts.length - 1 : (i + opts.length - 1) % opts.length)
        : e.key === 'Home' ? 0 : e.key === 'End' ? opts.length - 1 : -1;
      if (to < 0) return;
      e.preventDefault(); e.stopPropagation();
      opts[to].focus();
    });
    wrap.querySelectorAll('.get-opt').forEach(a => a.addEventListener('click', () => setGet(wrap, false, true))); /* the link still navigates */
    wrap.addEventListener('focusout', e => { if (getOpen === wrap && e.relatedTarget && !wrap.contains(e.relatedTarget)) setGet(wrap, false); });
  };
  document.addEventListener('click', e => { if (getOpen && !getOpen.contains(e.target)) setGet(getOpen, false); });
  applyLang(lang, false);
  /* ---------- Snap-triggered motion graphics: inline traced emblems (Scheherazade, 602, Lunasia),
     background poster hairlines, 35mm optical viewfinder (Art), and reusable snap observer ---------- */
  const star4Path = (cx, cy, R, r) =>
    `M ${cx} ${cy - R} Q ${cx + r} ${cy - r} ${cx + R} ${cy} Q ${cx + r} ${cy + r} ${cx} ${cy + R} Q ${cx - r} ${cy + r} ${cx - R} ${cy} Q ${cx - r} ${cy - r} ${cx} ${cy - R} Z`;

  const emblemHTML = (kind, scope = 'h') => {
    if (kind === 'sch') {
      const gId = `em-sch-gold-${scope}`;
      const glId = `em-sch-glow-${scope}`;
      const mx = x => +(620 - x).toFixed(1);
      const wingPages = right => {
        const X = right ? mx : x => x;
        return `
          <g class="sch-layer sch-cover">
            <path d="M ${X(308)} 574 L ${X(10)} 574 C ${X(12)} 564, ${X(22)} 558, ${X(38)} 558 L ${X(282)} 564 L ${X(308)} 570 Z" fill="#050506" stroke="url(#${gId})" stroke-width="8" stroke-linejoin="round"/>
            <path d="M ${X(304)} 566 L ${X(18)} 566" stroke="url(#${gId})" stroke-width="3.2" stroke-linecap="round" opacity="0.62"/>
          </g>
          <g class="sch-layer sch-page-3">
            <path d="M ${X(308)} 558 C ${X(244)} 526, ${X(126)} 524, ${X(34)} 550 L ${X(48)} 504 C ${X(138)} 490, ${X(244)} 504, ${X(308)} 542 Z" fill="#050506" stroke="url(#${gId})" stroke-width="7.2" stroke-linejoin="round"/>
            <path d="M ${X(298)} 548 C ${X(236)} 514, ${X(132)} 508, ${X(46)} 528" fill="none" stroke="url(#${gId})" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
          </g>
          <g class="sch-layer sch-page-2">
            <path d="M ${X(308)} 534 C ${X(246)} 478, ${X(148)} 466, ${X(66)} 498 L ${X(84)} 434 C ${X(160)} 418, ${X(254)} 448, ${X(308)} 508 Z" fill="#050506" stroke="url(#${gId})" stroke-width="6.8" stroke-linejoin="round"/>
            <path d="M ${X(296)} 518 C ${X(238)} 468, ${X(152)} 452, ${X(78)} 472" fill="none" stroke="url(#${gId})" stroke-width="2.8" stroke-linecap="round" opacity="0.68"/>
          </g>
          <g class="sch-layer sch-page-1">
            <path d="M ${X(308)} 502 C ${X(292)} 438, ${X(248)} 364, ${X(186)} 340 C ${X(146)} 326, ${X(116)} 354, ${X(122)} 394 C ${X(128)} 432, ${X(116)} 456, ${X(102)} 474 C ${X(176)} 446, ${X(254)} 466, ${X(308)} 514 Z" fill="#050506" stroke="url(#${gId})" stroke-width="7.2" stroke-linejoin="round"/>
            <path d="M ${X(188)} 340 C ${X(152)} 330, ${X(122)} 356, ${X(128)} 388 C ${X(133)} 412, ${X(160)} 418, ${X(172)} 400 C ${X(181)} 386, ${X(168)} 372, ${X(154)} 378" fill="none" stroke="url(#${gId})" stroke-width="6.4" stroke-linecap="round"/>
            <path d="M ${X(292)} 482 C ${X(246)} 428, ${X(198)} 406, ${X(138)} 422" fill="none" stroke="url(#${gId})" stroke-width="2.6" stroke-linecap="round" opacity="0.62"/>
          </g>`;
      };
      const stars = [
        [337, 145, 19, 4.4, 1], [305, 16, 17, 4.0, 2], [172, 115, 16, 3.8, 2], [409, 276, 16, 3.8, 1],
        [408, 44, 13, 3.2, 3], [176, 256, 13, 3.2, 1], [439, 204, 13, 3.0, 2], [406, 99, 12, 2.8, 3],
        [290, 363, 12, 2.8, 1], [218, 54, 11, 2.6, 3], [496, 155, 11, 2.6, 4], [187, 211, 10, 2.4, 2],
        [436, 146, 10, 2.4, 3], [156, 183, 9, 2.2, 4]
      ];
      const dots = [
        [377, 69, 4.2, 2], [470, 173, 4.0, 4], [117, 184, 4.0, 4], [212, 94, 3.8, 2],
        [373, 262, 3.6, 1], [262, 298, 3.4, 1], [346, 47, 4.0, 3], [248, 22, 3.6, 3],
        [447, 254, 3.4, 3], [474, 95, 3.8, 4], [274, 49, 3.0, 2], [143, 237, 2.8, 3],
        [462, 128, 3.0, 4], [206, 286, 2.8, 2], [190, 162, 2.8, 2], [126, 125, 2.8, 4],
        [361, 17, 2.8, 3], [170, 62, 2.8, 3], [478, 219, 2.8, 4], [434, 83, 2.5, 4]
      ];
      return `<svg class="emblem-svg emblem-sch" viewBox="0 0 620 600" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="${glId}" cx="50%" cy="42%" r="48%">
            <stop offset="0%" stop-color="#d9a362" stop-opacity="0.16"/>
            <stop offset="65%" stop-color="#d9a362" stop-opacity="0.04"/>
            <stop offset="100%" stop-color="#050506" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${gId}" x1="310" y1="16" x2="310" y2="594" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f3ece0"/>
            <stop offset="36%" stop-color="#e3bf79"/>
            <stop offset="74%" stop-color="#d9a362"/>
            <stop offset="100%" stop-color="#a87638"/>
          </linearGradient>
        </defs>
        <circle class="sch-aura" cx="310" cy="285" r="245" fill="url(#${glId})"/>
        <g class="sch-book">
          <g class="sch-wing sch-wing-l">${wingPages(false)}</g>
          <g class="sch-wing sch-wing-r">${wingPages(true)}</g>
          <g class="sch-spine">
            <line x1="310" y1="436" x2="310" y2="566" stroke="url(#${gId})" stroke-width="7.5" stroke-linecap="round"/>
            <path d="M 284 568 Q 310 556 336 568 L 325 590 Q 310 598 295 590 Z" fill="#050506" stroke="url(#${gId})" stroke-width="6.5" stroke-linejoin="round"/>
            <circle cx="310" cy="577" r="4.5" fill="url(#${gId})"/>
          </g>
        </g>
        <g class="sch-wisps" stroke="url(#${gId})" stroke-linecap="round" fill="none">
          <path class="sch-wisp sch-wisp-1" pathLength="1" d="M 304 430 C 282 396, 246 370, 248 326 C 250 292, 286 280, 274 244 C 266 222, 248 214, 238 198" stroke-width="6.4"/>
          <path class="sch-wisp sch-wisp-2" pathLength="1" d="M 310 436 C 318 392, 344 364, 330 320 C 318 282, 280 272, 288 232" stroke-width="7.6"/>
          <path class="sch-wisp sch-wisp-3" pathLength="1" d="M 316 426 C 344 396, 384 368, 376 324 C 370 292, 342 278, 350 246" stroke-width="6.0"/>
        </g>
        <g class="sch-moon">
          <path d="M 326 80 C 264 84, 222 132, 224 190 C 226 242, 276 266, 332 246 C 356 237, 374 220, 384 198 C 350 218, 304 212, 282 184 C 262 158, 268 112, 326 80 Z" fill="url(#${gId})"/>
        </g>
        <g class="sch-stars">
          ${stars.map(([cx, cy, R, r, w], i) => `<path class="sch-star sch-w${w}" style="--si:${i}" d="${star4Path(cx, cy, R, r)}" fill="url(#${gId})"/>`).join('')}
          ${dots.map(([cx, cy, r, w], i) => `<circle class="sch-dot sch-w${w}" style="--si:${i}" cx="${cx}" cy="${cy}" r="${r}" fill="url(#${gId})"/>`).join('')}
        </g>
      </svg>`;
    }
    if (kind === '602') {
      const gId = `em-602-brass-${scope}`;
      return `<div class="emblem-602-cinema" data-emblem-602 aria-hidden="true">
        <img class="emblem-602-still" src="${url('assets/602-branch-poster-20261217.webp')}" alt="" decoding="async" draggable="false">
        <video class="emblem-602-vid" muted playsinline preload="metadata" poster="${url('assets/602-branch-poster-20261217.webp')}" aria-hidden="true">
          <source src="${url('assets/602-gold-branch-20261217.mp4')}" type="video/mp4">
        </video>
        <svg class="emblem-svg emblem-602-oct" viewBox="0 0 600 600" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="${gId}" x1="120" y1="14" x2="480" y2="586" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#f3ece0" stop-opacity="0.92"/>
              <stop offset="36%" stop-color="#e4c37d" stop-opacity="0.95"/>
              <stop offset="72%" stop-color="#d9a362" stop-opacity="0.88"/>
              <stop offset="100%" stop-color="#b58646" stop-opacity="0.80"/>
            </linearGradient>
          </defs>
          <g stroke="url(#${gId})" stroke-linecap="square" stroke-linejoin="miter">
            <path class="e602-oct-outer" pathLength="1" vector-effect="non-scaling-stroke" d="M 300 586 L 181.5 586 L 14 418.5 L 14 181.5 L 181.5 14 L 300 14" stroke-width="1.15"/>
            <path class="e602-oct-outer" pathLength="1" vector-effect="non-scaling-stroke" d="M 300 586 L 418.5 586 L 586 418.5 L 586 181.5 L 418.5 14 L 300 14" stroke-width="1.15"/>
            <path class="e602-oct-inner" pathLength="1" vector-effect="non-scaling-stroke" d="M 300 586 L 97.8 502.2 L 14 300 L 97.8 97.8 L 300 14" stroke-width="0.95"/>
            <path class="e602-oct-inner" pathLength="1" vector-effect="non-scaling-stroke" d="M 300 586 L 502.2 502.2 L 586 300 L 502.2 97.8 L 300 14" stroke-width="0.95"/>
          </g>
        </svg>
      </div>`;
    }
    if (kind === 'lun') {
      const glId = `em-lun-glow-${scope}`;
      const gdId = `em-lun-gold-${scope}`;
      const fnId = `em-lun-faint-${scope}`;
      const edges = [
        [272, 246, 388, 214], [258, 320, 424, 286], [272, 394, 412, 362],
        [388, 214, 424, 286], [424, 286, 412, 362], [340, 268, 412, 362],
        [340, 268, 388, 214], [340, 268, 352, 388]
      ];
      return `<svg class="emblem-svg emblem-lun" viewBox="0 0 640 640" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="${glId}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#d9a362" stop-opacity="0.22"/>
            <stop offset="55%" stop-color="#c47a8a" stop-opacity="0.08"/>
            <stop offset="100%" stop-color="#050506" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${gdId}" x1="140" y1="110" x2="500" y2="530" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f3ece0"/>
            <stop offset="48%" stop-color="#d9a362"/>
            <stop offset="100%" stop-color="#b8737c"/>
          </linearGradient>
          <linearGradient id="${fnId}" x1="160" y1="160" x2="480" y2="480" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ebe5da" stop-opacity="0.42"/>
            <stop offset="100%" stop-color="#d9a362" stop-opacity="0.14"/>
          </linearGradient>
        </defs>
        <circle class="lun-glow-bg" cx="320" cy="320" r="270" fill="url(#${glId})"/>
        <circle class="lun-orbit-outer" cx="320" cy="320" r="216" stroke="url(#${fnId})" stroke-width="1.2" stroke-dasharray="4 8"/>
        <circle class="lun-orbit-inner" pathLength="1" cx="320" cy="320" r="184" stroke="url(#${gdId})" stroke-opacity="0.38" stroke-width="1.5"/>
        <path class="lun-crescent" pathLength="1" d="M358 148C262 158 190 239 196 336C202 433 283 504 380 494C316 472 272 410 272 334C272 250 328 178 398 156C385 150 372 147 358 148Z" fill="url(#${gdId})" fill-opacity="0.14" stroke="url(#${gdId})" stroke-width="3"/>
        <g stroke="url(#${gdId})" stroke-opacity="0.55" stroke-width="1.6">
          ${edges.map(([x1, y1, x2, y2], i) => `<line class="lun-edge" style="--i:${i}" pathLength="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`).join('')}
        </g>
        <path class="lun-pulse" pathLength="1" d="M148 320H242L264 292L288 358L316 238L344 396L370 278L392 338L412 320H492" stroke="url(#${gdId})" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle class="lun-node lun-node-hi" cx="316" cy="238" r="7" fill="#050506" stroke="#f3ece0" stroke-width="3"/>
        <circle class="lun-node lun-node-lo" cx="344" cy="396" r="6.5" fill="#050506" stroke="#d9a362" stroke-width="2.8"/>
        <circle class="lun-node lun-node-side" style="--ni:0" cx="388" cy="214" r="5.5" fill="#d9a362"/>
        <circle class="lun-node lun-node-side" style="--ni:1" cx="424" cy="286" r="6.5" fill="#f3ece0"/>
        <circle class="lun-node lun-node-side" style="--ni:2" cx="412" cy="362" r="5.5" fill="#d9a362"/>
        <path class="lun-star" d="M438 176Q440 194 458 196Q440 198 438 216Q436 198 418 196Q436 194 438 176Z" fill="#f3ece0"/>
      </svg>`;
    }
    return '';
  };

  const posterSvgHTML = kind => {
    if (kind === '602') {
      const branches = Array.from({ length: 23 }, (_, i) => {
        const y = (160 + i * (740 / 22)).toFixed(1);
        const cy = (200 + i * (360 / 22)).toFixed(1);
        const hero = i === 11;
        const dist = Math.abs(i - 11);
        return `<path class="poster-602-fan${hero ? ' is-hero' : ''}" style="--d:${dist}" pathLength="1" d="M 1220 540 C 1420 ${cy}, 1600 ${y}, 1920 ${y}" fill="none" stroke="${hero ? 'rgba(217,163,98,0.42)' : 'rgba(235,229,218,0.08)'}" stroke-width="${hero ? '1.5' : '1'}"/>`;
      }).join('');
      return `<svg class="stage-poster-svg stage-poster-602" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
        ${branches}
        <line class="poster-602-stem" pathLength="1" x1="1024" y1="540" x2="1220" y2="540" stroke="rgba(217,163,98,0.55)" stroke-width="1.6"/>
        <circle class="poster-602-dot" cx="1024" cy="540" r="3" fill="#D9A362"/>
        <text class="poster-602-num" x="1848" y="430" text-anchor="end" font-family="CHOAM Sans, sans-serif" font-size="300" font-weight="870" letter-spacing="-12" fill="none" stroke="rgba(235,229,218,0.07)" stroke-width="1.5">602</text>
      </svg>`;
    }
    if (kind === 'sch') {
      return `<svg class="stage-poster-svg stage-poster-sch" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
        <line class="poster-sch-line" pathLength="1" x1="1120" y1="96" x2="1120" y2="984" stroke="rgba(235,229,218,0.07)" stroke-width="1"/>
        <path class="poster-sch-ticks" pathLength="1" d="M 1112 120 H 1128 M 1120 112 V 128 M 1112 960 H 1128 M 1120 952 V 968" stroke="rgba(217,163,98,0.65)" stroke-width="1.4"/>
        <text class="poster-sch-num" x="1848" y="430" text-anchor="end" font-family="CHOAM Sans, sans-serif" font-size="300" font-weight="870" letter-spacing="-15" fill="none" stroke="rgba(235,229,218,0.075)" stroke-width="1.5">1,001</text>
      </svg>`;
    }
    return '';
  };

  const artViewfinderHTML = () => `<div class="art-vf" aria-hidden="true">
    <div class="art-shutter"></div>
    <span class="vf-c vf-tl"></span><span class="vf-c vf-tr"></span><span class="vf-c vf-bl"></span><span class="vf-c vf-br"></span>
    <svg class="vf-reticle" viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="20" r="6.5" stroke="currentColor" stroke-width="0.9" stroke-dasharray="16 4.4"/>
      <line x1="20" y1="4" x2="20" y2="11" stroke="currentColor" stroke-width="0.9"/>
      <line x1="20" y1="29" x2="20" y2="36" stroke="currentColor" stroke-width="0.9"/>
      <line x1="4" y1="20" x2="11" y2="20" stroke="currentColor" stroke-width="0.9"/>
      <line x1="29" y1="20" x2="36" y2="20" stroke="currentColor" stroke-width="0.9"/>
    </svg>
    <span class="vf-index">35mm &middot; f/1.4</span>
  </div>`;

  const sync602Cinema = (target, snapped) => {
    const cinema = target && target.querySelector('[data-emblem-602]');
    if (!cinema) return;
    const vid = cinema.querySelector('.emblem-602-vid');
    const clearWatch = () => {
      if (cinema._octRaf) { cancelAnimationFrame(cinema._octRaf); cinema._octRaf = 0; }
      if (cinema._octTimer) { clearTimeout(cinema._octTimer); cinema._octTimer = 0; }
    };
    if (!vid) return;
    if (!cinema._wired602) {
      cinema._wired602 = true;
      const checkArm = () => {
        if (!target.classList.contains('is-snapped') || cinema.classList.contains('is-oct-armed')) return;
        if (vid.currentTime >= 2.55 || vid.ended) {
          cinema.classList.add('is-oct-armed');
          clearWatch();
        }
      };
      vid.addEventListener('timeupdate', checkArm);
      vid.addEventListener('ended', checkArm);
    }
    clearWatch();
    if (_reducedMotion.matches) {
      vid.pause();
      cinema.classList.add('is-oct-armed');
      return;
    }
    if (snapped) {
      cinema.classList.remove('is-oct-armed');
      void cinema.offsetWidth;
      vid.loop = false;
      try { vid.currentTime = 0; } catch (e) {}
      const p = vid.play();
      if (p && p.catch) p.catch(() => {});
      const tick = () => {
        if (!target.classList.contains('is-snapped') || cinema.classList.contains('is-oct-armed')) {
          cinema._octRaf = 0;
          return;
        }
        if (vid.currentTime >= 2.55 || vid.ended) {
          cinema.classList.add('is-oct-armed');
          clearWatch();
          return;
        }
        cinema._octRaf = requestAnimationFrame(tick);
      };
      cinema._octRaf = requestAnimationFrame(tick);
      cinema._octTimer = setTimeout(() => {
        if (target.classList.contains('is-snapped') && !cinema.classList.contains('is-oct-armed') && (vid.ended || (vid.paused && vid.currentTime < 0.05))) {
          cinema.classList.add('is-oct-armed');
        }
      }, 2700);
    } else {
      cinema.classList.remove('is-oct-armed');
      vid.pause();
      try { vid.currentTime = 0; } catch (e) {}
    }
  };

  const observeSnap = els => {
    const list = els.filter(Boolean);
    if (!list.length) return;
    if (_reducedMotion.matches) {
      list.forEach(el => {
        el.classList.add('is-on', 'is-snapped');
        sync602Cinema(el, true);
      });
      return;
    }
    const snapIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.intersectionRatio >= 0.45) {
          const wasSnapped = en.target.classList.contains('is-snapped');
          en.target.classList.add('is-on', 'is-snapped');
          if (!wasSnapped) sync602Cinema(en.target, true);
        } else if (!en.isIntersecting || en.intersectionRatio < 0.05) {
          const wasSnapped = en.target.classList.contains('is-snapped');
          en.target.classList.remove('is-snapped');
          if (wasSnapped) sync602Cinema(en.target, false);
        }
      });
    }, { threshold: [0, 0.04, 0.45] });
    list.forEach(el => snapIO.observe(el));
    _reducedMotion.addEventListener('change', () => {
      if (_reducedMotion.matches) {
        list.forEach(el => {
          el.classList.add('is-on', 'is-snapped');
          sync602Cinema(el, true);
        });
      }
    });
  };


  /* ---------- Concept Art Gallery (/pages/art): a cover plate, then an image-only masonry wall.
     Wall rule (Mino 2026-12-04): no bar, no count, no captions, no frames. Only the pictures. Data lives in
     assets/gallery/gallery-data.js (window.CHOAM_GALLERY); alt text is for assistive tech and is never drawn. ---------- */
  const archiveWall = only === 'seonjam' ? document.querySelector('#seonjam-archive') : null;
  const galleryWall = only === 'art' ? document.querySelector('[data-gallery-wall]') : archiveWall;
  if (galleryWall) {
    const DATA = window.CHOAM_GALLERY || {};
    const spreads = [
      ['left',
        ['W11_R4_rough55_yeji_cold_shore_wind_16x9', 'Wind sweeps her hair across her face on a rocky shore', '바위 해안에서 머리카락이 바람에 날리는 소녀', '岩場の海岸で髪を風になびかせる少女']],
      ['pair',
        ['W7_A1_opt25_yeji_rain_glass_fg_4x3', 'She rests her cheek on her hand behind rain-streaked glass', '빗방울 맺힌 유리 너머로 턱을 괸 소녀', '雨粒のついたガラス越しに頬杖をつく少女'],
        ['W11_R2_rough55_yeji_tunnel_turn_4x3', 'She glances back inside a tunnel', '터널 안에서 뒤를 돌아보는 소녀', 'トンネルの中で振り向く少女']],
      ['pair',
        ['W6_C2_opt25_yeji_chiaroscuro_corridor_16x9', 'She stands where sunlight reaches into a dark hall', '어두운 복도에서 햇빛을 받으며 서 있는 소녀', '暗い廊下で日差しを浴びて立つ少女'],
        ['W12_K3_k50_yeji_kinetic_shore_whipturn_16x9', 'She turns as a wave breaks behind her', '등 뒤에서 파도가 부서질 때 돌아보는 소녀', '背後で波が砕ける中、振り向く少女']],
      ['right',
        ['W12_K1_k50_yeji_kinetic_corridor_run_16x9', 'She runs past the hall windows', '복도 창문 옆을 달려가는 소녀', '廊下の窓のそばを駆ける少女']],
      ['pair',
        ['W6_C3_opt25_yeji_f12_camellia_macro_4x3', 'Her face appears between dark leaves', '어두운 잎 사이로 보이는 소녀의 얼굴', '暗い葉の間からのぞく少女の顔'],
        ['W12_K2_k50_yeji_kinetic_rain_dash_4x3', 'She runs down a wet lane between stone walls', '젖은 돌담길을 달리는 소녀', '濡れた石垣の路地を駆ける少女']],
      ['pair',
        ['W7_A2_opt25_yeji_fluorescent_stairwell_16x9', 'She stands below a fluorescent light by the stairs', '계단 옆 형광등 아래 서 있는 소녀', '階段脇の蛍光灯の下に立つ少女'],
        ['W7_A4_opt25_yeji_dappled_forest_16x9', 'Sunlight through the leaves lands on her face', '나뭇잎 사이로 비친 햇살을 얼굴에 받는 소녀', '木漏れ日が顔に差す少女']],
      ['pair',
        ['W11_R3_rough55_yeji_rainy_transit_4x3', 'She sits beside a rainy bus window', '빗물이 흐르는 버스 창가에 앉은 소녀', '雨が流れるバスの窓辺に座る少女'],
        ['W12_K4_k50_yeji_kinetic_car_wind_4x3', 'Wind tosses her hair at an open car window', '열린 차창 옆에서 머리카락이 날리는 소녀', '開いた車窓のそばで髪が風になびく少女']],
      ['pair',
        ['W7_A3_opt25_yeji_sunstar_silhouette_4x3', 'Her profile is silhouetted against the glittering sea', '반짝이는 바다를 등진 소녀의 옆모습', 'きらめく海を背にした少女の横顔'],
        ['W9_H2_opt25_yeji_sheer_curtain_4x3', 'A sheer curtain billows beside her', '얇은 커튼이 바람에 부푸는 창가의 소녀', '薄いカーテンが風にふくらむ窓辺の少女']],
      ['pair',
        ['W11_R1_rough55_yeji_dark_corridor_16x9', 'She looks back in a dark hall lined with windows', '창이 늘어선 어두운 복도에서 돌아보는 소녀', '窓が並ぶ暗い廊下で振り向く少女'],
        ['W4_R1A_film55_yeji_classroom_1row_16x9', 'She sits at a desk beside the classroom windows', '교실 창가의 책상에 앉은 소녀', '教室の窓際の机に座る少女']]
    ];
    const ITEMS = archiveWall ? spreads.flatMap(([, ...frames]) => frames.map(([file, alt, altKo, altJa]) => {
      const wide = file.endsWith('_16x9');
      return { src: `assets/seonjam-20261216/${file}.webp`, w: 1920, h: wide ? 1078 : 1440, ratio: wide ? '16 / 9' : '4 / 3', alt, altKo, altJa };
    })) : (Array.isArray(DATA.items) ? DATA.items : []);
    const COVER = DATA.cover || (ITEMS[0] ? { src: ITEMS[0].src, alt: ITEMS[0].alt } : null);
    const artProj = PROJECTS.find(p => p.id === 'art');
    let wallOn = null, builtCols = 0, lbIdx = -1, lbOpener = null;

    if (!archiveWall) galleryWall.innerHTML = `<article class="plate gw-cover is-on" data-gw-cover>
      <div class="stage"><img class="art" src="${COVER ? url(COVER.src) : ''}" alt="" style="--pos:${COVER && COVER.pos ? COVER.pos : '50% 42%'};--pos-m:${COVER && (COVER.posM || COVER.pos) ? (COVER.posM || COVER.pos) : '50% 42%'}" decoding="async"><div class="scrim" aria-hidden="true"></div>${artViewfinderHTML()}</div>
      <div class="caption"><h2 class="cap-title" data-gw-cover-title></h2><div class="cap-acts"><button class="plate-more art-view-btn" type="button" data-gw-view></button></div></div>
    </article>
    <div class="gw-masonry" data-gw-masonry hidden></div>`;
    const cover = galleryWall.querySelector('[data-gw-cover]');
    const coverImg = cover?.querySelector('img.art');
    const coverTitle = cover?.querySelector('[data-gw-cover-title]');
    const viewBtn = cover?.querySelector('[data-gw-view]');
    const plates = galleryWall.querySelector(archiveWall ? '[data-seonjam-photobook]' : '[data-gw-masonry]');

    const lb = document.createElement('div');
    lb.className = 'gw-lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.hidden = true;
    lb.innerHTML = `<button class="gw-lb-close" type="button" data-gw-close>&times;</button>
      <button class="gw-lb-nav gw-lb-prev" type="button" data-gw-step="-1"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M12.5 4L6.5 10L12.5 16" stroke="currentColor" stroke-width="1.25"/></svg></button>
      <div class="gw-lb-stage" data-gw-stage><img class="gw-lb-img" alt="" draggable="false"></div>
      <div class="gw-lb-shutter" aria-hidden="true"></div>
<button class="gw-lb-nav gw-lb-next" type="button" data-gw-step="1"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7.5 4L13.5 10L7.5 16" stroke="currentColor" stroke-width="1.25"/></svg></button>`;
    document.body.appendChild(lb);
    const lbImg = lb.querySelector('.gw-lb-img');
    const lbCloseBtn = lb.querySelector('[data-gw-close]');
    const lbPrevBtn = lb.querySelector('[data-gw-step="-1"]');
    const lbNextBtn = lb.querySelector('[data-gw-step="1"]');

    /* Four columns from 1280px, three from 860px, two below. Each tile goes to the shortest column, by known aspect ratio. */
    const colCount = () => (innerWidth >= 1280 ? 4 : innerWidth >= 860 ? 3 : 2);
    const tileHTML = (it, i) => `<button class="gw-tile" type="button" data-gw-idx="${i}"><img src="${url(it.src)}" width="${it.w}" height="${it.h}" style="aspect-ratio: ${it.ratio || `${it.w} / ${it.h}`}" alt="${esc(pick(it, 'alt') || '')}" loading="${archiveWall || i >= 8 ? 'lazy' : 'eager'}" decoding="async">${archiveWall ? `<span class="seonjam-frame-index" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>` : ''}</button>`;
    const buildPhotobook = () => {
      let i = 0;
      plates.innerHTML = spreads.map(([layout, ...frames]) => `<div class="seonjam-spread seonjam-spread--${layout}">${frames.map(() => tileHTML(ITEMS[i], i++)).join('')}</div>`).join('');
    };
    const buildWall = () => {
      const n = colCount();
      const gap = parseFloat(getComputedStyle(plates).columnGap) || 10;
      const cw = Math.max(1, (plates.clientWidth - parseFloat(getComputedStyle(plates).paddingLeft || 0) - parseFloat(getComputedStyle(plates).paddingRight || 0) - gap * (n - 1)) / n);
      const hs = new Array(n).fill(0);
      const html = new Array(n).fill('');
      ITEMS.forEach((it, i) => {
        let c = 0;
        for (let k = 1; k < n; k++) if (hs[k] < hs[c]) c = k;
        hs[c] += cw * it.h / it.w + gap;
        html[c] += tileHTML(it, i);
      });
      plates.innerHTML = html.map(h => `<div class="gw-col">${h}</div>`).join('');
      builtCols = n;
    };

    const syncLightbox = () => {
      const item = ITEMS[lbIdx];
      if (!item) return;
      lbImg.src = url(item.src);
      lbImg.alt = pick(item, 'alt') || '';
      const prevItem = ITEMS[(lbIdx - 1 + ITEMS.length) % ITEMS.length];
      const nextItem = ITEMS[(lbIdx + 1) % ITEMS.length];
      if (prevItem) { const im = new Image(); im.src = url(prevItem.src); }
      if (nextItem) { const im = new Image(); im.src = url(nextItem.src); }
    };
    let lbShutterTimer = 0;
    const triggerLbShutter = () => {
      if (_reducedMotion.matches) return;
      clearTimeout(lbShutterTimer);
      lb.classList.remove('is-shutter');
      void lb.offsetWidth;
      lb.classList.add('is-shutter');
      lbShutterTimer = setTimeout(() => lb.classList.remove('is-shutter'), 280);
    };
    const openLightbox = (idx, opener) => {
      if (!ITEMS.length) return;
      lbOpener = opener || document.activeElement;
      lbIdx = ((idx % ITEMS.length) + ITEMS.length) % ITEMS.length;
      syncLightbox();
      lb.hidden = false;
      body.classList.add('lb-open');
      triggerLbShutter();
      lbCloseBtn.focus({ preventScroll: true });
    };
    const closeLightbox = () => {
      if (lb.hidden) return;
      clearTimeout(lbShutterTimer);
      lb.classList.remove('is-shutter');
      lb.hidden = true;
      body.classList.remove('lb-open');
      lbIdx = -1;
      if (lbOpener && lbOpener.focus) lbOpener.focus({ preventScroll: true });
      lbOpener = null;
    };
    const stepLightbox = delta => {
      if (lb.hidden || !ITEMS.length) return;
      lbIdx = ((lbIdx + delta) % ITEMS.length + ITEMS.length) % ITEMS.length;
      syncLightbox();
      triggerLbShutter();
    };

    const pageH1 = document.querySelector('h1.sr-only');
    const labelGallery = () => {
      const T = artProj ? nameOf(artProj) : 'Art';
      if (archiveWall) {
        archiveWall.querySelector('h2').textContent = L('Concept Art & CG', '컨셉아트 · CG', 'コンセプトアート・CG');
        const cue = document.querySelector('.seonjam-archive-link');
        if (cue) cue.textContent = L('Archive ↓', '화보 ↓', '画集 ↓');
      } else {
        coverTitle.textContent = 'ART';
        viewBtn.textContent = L('View', '보기', '見る');
        viewBtn.setAttribute('aria-label', L('View the art wall', '아트 갤러리 보기', 'アートギャラリーを見る'));
        if (COVER) coverImg.alt = pick(COVER, 'alt') || '';
      }
      plates.querySelectorAll('.gw-tile').forEach(btn => {
        const item = ITEMS[Number(btn.dataset.gwIdx)];
        const img = btn.querySelector('img');
        if (item && img) img.alt = pick(item, 'alt') || '';
      });
      lb.setAttribute('aria-label', L('Artwork viewer', '작품 크게 보기', '作品ビューア'));
      lbCloseBtn.setAttribute('aria-label', L('Close', '닫기', '閉じる'));
      lbPrevBtn.setAttribute('aria-label', L('Previous artwork', '이전 작품', '前の作品'));
      lbNextBtn.setAttribute('aria-label', L('Next artwork', '다음 작품', '次の作品'));
      if (!lb.hidden && ITEMS[lbIdx]) lbImg.alt = pick(ITEMS[lbIdx], 'alt') || '';
      if (archiveWall) return;
      if (pageH1) pageH1.textContent = T;
      galleryWall.setAttribute('aria-label', T);
      if (artProj) {
        document.querySelectorAll('[data-current-num]').forEach(el => { el.textContent = numOf(artProj); });
        document.querySelectorAll('[data-current-title]').forEach(el => { el.textContent = T; });
        document.querySelectorAll('[data-current-sub]').forEach(el => { el.textContent = ''; });
      }
      const nextCh = document.querySelector('[data-next-chapter]');
      if (nextCh) nextCh.hidden = true;
    };

    /* Two modes on one page: no hash is the cover, #wall is the masonry wall. Back returns to the cover. */
    const setMode = wall => {
      if (wall === wallOn) return;
      const first = wallOn === null;
      wallOn = wall;
      body.classList.toggle('gw-wall', wall);
      body.classList.toggle('gw-cover-mode', !wall);
      cover.hidden = wall;
      plates.hidden = !wall;
      if (wall) {
        if (cover) cover.classList.remove('is-snapped');
        if (builtCols !== colCount() || !plates.firstChild) buildWall();
      } else {
        closeLightbox();
        if (cover) {
          if (_reducedMotion.matches) cover.classList.add('is-snapped');
          else {
            cover.classList.remove('is-snapped');
            requestAnimationFrame(() => requestAnimationFrame(() => cover.classList.add('is-snapped')));
          }
        }
      }
      if (!first) scrollTo(0, 0);
    };
    const fromHash = () => setMode(location.hash === '#wall');
    if (archiveWall) {
      buildPhotobook();
      new IntersectionObserver(([entry]) => body.classList.toggle('seonjam-archive-reading', entry.isIntersecting), {
        rootMargin: '0px 0px -64px 0px'
      }).observe(archiveWall);
    } else {
      viewBtn.addEventListener('click', () => {
        if (location.hash !== '#wall') location.hash = '#wall';
        setMode(true);
      });
      addEventListener('hashchange', fromHash);
      fromHash();
      let rz = 0;
      addEventListener('resize', () => {
        if (rz) return;
        rz = requestAnimationFrame(() => {
          rz = 0;
          if (wallOn && builtCols !== colCount()) buildWall();
        });
      });
    }

    plates.addEventListener('click', e => {
      const tile = e.target.closest('.gw-tile[data-gw-idx]');
      if (!tile) return;
      openLightbox(Number(tile.dataset.gwIdx), tile);
    });
    lbCloseBtn.addEventListener('click', closeLightbox);
    lbPrevBtn.addEventListener('click', () => stepLightbox(-1));
    lbNextBtn.addEventListener('click', () => stepLightbox(1));
    lb.addEventListener('click', e => {
      if (e.target === lb || e.target.matches('[data-gw-stage]')) closeLightbox();
    });
    let touchX = 0, touchY = 0;
    lb.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) return;
      touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
    }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchX;
      const dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    });
    relabel.push(labelGallery);
    labelGallery();
    if (!archiveWall) return;
  }

  if (!track) return;
  /* ---------- vertical product sections, each with a horizontal paragraph rail ---------- */
  body.classList.add('v');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => (reduce.matches ? 'instant' : 'smooth');
  const lobbyHTML = (spec, cls, attrs = '') => `<div class="seonjam-lobby ${cls}" data-lobby ${attrs}>
    <img class="lobby-still" src="${url(spec.src)}" alt="" decoding="async">
    <video class="lobby-video" muted playsinline loop preload="none" poster="${url(spec.src)}" aria-hidden="true">
      <source data-src="${url('assets/seonjam-lobby/w11r1_lobby_loop_kling4_1080_1x.webm')}" type="video/webm">
      <source data-src="${url('assets/seonjam-lobby/w11r1_lobby_loop_kling4_1080_1x.mp4')}" type="video/mp4">
    </video>
    <canvas class="lobby-canvas" hidden aria-hidden="true"></canvas>
  </div>`;
  const mountLobby = () => {
    const el = track.querySelector('[data-lobby]');
    if (el) import(url('lobby-optics.js?v=20261216r2')).then(({ mountLobbyOptics }) => mountLobbyOptics(el));
  };

  /* ---------- landing (2026-10-13, Mino): one plate per project and an index rail on the left, the format of the
     choam-landing.html mockup. The opening above is untouched. Copy is the first sentence (EN) or first line (KO) of each
     project's existing description; artwork is each project's current first picture. Project pages keep the stepped
     sections further down. ---------- */
  if (!only) {
    const intro = document.querySelector('.intro');
    const firstText = d => (typeof d === 'string' ? d : Array.isArray(d) ? firstText(d.find(x => typeof x === 'string') || '') : '');
    const lineOf = p => {
      const sum = tr(p, 'summary');
      if (sum) return sum;
      const s = firstText([].concat(tr(p, 'description'))[0]);
      return lang !== 'en' ? s.split('\n')[0] : (s.match(/^.*?[.!?](?=\s|$)/) || [s])[0];
    };
    const altOf = o => pick(o, 'alt');
    const stageHTML = p => {
      if (p.panels[0].optics) return `<div class="stage">${lobbyHTML(p.panels[0], 'art', 'aria-hidden="true"')}<div class="scrim" aria-hidden="true"></div></div>`;
      if (p.field === '602') return `<div class="stage"><div class="field sch-field six-field" aria-hidden="true">${posterSvgHTML('602')}</div>
          <figure class="figure figure-emblem" aria-hidden="true">${emblemHTML('602', 'home')}</figure></div>`;
      if (p.field === 'lun') return `<div class="stage"><div class="field sch-field lun-field" aria-hidden="true"></div>
          <figure class="figure figure-emblem" aria-hidden="true">${emblemHTML('lun', 'home')}</figure></div>`;
      if (p.field === 'sch') return `<div class="stage"><div class="field sch-field" aria-hidden="true">${posterSvgHTML('sch')}</div>
          <figure class="figure figure-emblem" aria-hidden="true">${emblemHTML('sch', 'home')}</figure></div>`;
      const a = p.bg || p.panels[p.art[0]];
      if (p.id === 'art') return `<div class="stage"><img class="art" src="${url(a.src)}" alt="" style="--pos:${a.pos};--pos-m:${a.posM || a.pos}" loading="lazy"><div class="scrim" aria-hidden="true"></div>${artViewfinderHTML()}</div>`;
      if (a.kind === 'video' && a.fullBleed) {
        return `<div class="stage"><div class="art-film" style="--pos:${a.pos || '42% 45%'};--pos-m:${a.posM || a.pos || '44% 40%'}"><img class="art art-film-still" src="${url(a.poster)}" alt="" loading="lazy" draggable="false"><video class="art art-film-video" data-stage-video muted playsinline loop preload="none" poster="${url(a.poster)}" aria-hidden="true"><source src="${url(a.src)}" type="video/mp4"></video></div><div class="scrim" aria-hidden="true"></div></div>`;
      }
return `<div class="stage"><img class="art" src="${url(a.src)}" alt="" style="--pos:${a.pos};--pos-m:${a.posM || a.pos}" loading="lazy" ><div class="scrim" aria-hidden="true"></div></div>`;
};
    track.classList.add('plates');
    track.removeAttribute('aria-roledescription');
    /* The landing is a document first: index.html writes each card's caption out in full, so a crawler and a
       reader without script see the caption this script draws. Add only what a document cannot hold (the
       artwork, the OS chooser); label() below fills every caption from PROJECTS in the current language. */
    PROJECTS.forEach(p => {
      const el = document.getElementById(p.id);
      if (!el) return;
      const cap = el.querySelector('.caption');
      if (!el.querySelector('.stage')) el.insertAdjacentHTML('afterbegin', stageHTML(p));
      const act = cap.querySelector('.prod-act');
      if (act && p.action && p.action.os && !act.closest('.get-wrap')) {
        const wrap = document.createElement('span');
        wrap.className = 'get-wrap';
        act.replaceWith(wrap);
        wrap.appendChild(act);
        act.setAttribute('aria-expanded', 'false');
        act.setAttribute('aria-controls', `get-${p.id}`);
        wrap.insertAdjacentHTML('beforeend', getMenuHTML(p.id));
      }
    });
    mountLobby();
    track.querySelectorAll('[data-stage-video]').forEach(vid => {
      const host = vid.closest('.plate') || vid;
      let visible = false;
      const syncStageVid = () => {
        if (visible && !document.hidden && !_reducedMotion.matches) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      };
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting && en.intersectionRatio >= 0.15;
        syncStageVid();
      }, { threshold: [0, 0.15] }).observe(host);
      document.addEventListener('visibilitychange', syncStageVid);
      _reducedMotion.addEventListener('change', syncStageVid);
    });
    const plates = PROJECTS.map(p => document.getElementById(p.id)).filter(Boolean);
    /* Seamless in-plate 60fps video cinema for Scheherazade, 602, Lunasia (Mino 2026-12-02) */
    const PLATE_VIDEOS = {
      scheherazade: 'assets/video/scheherazade-v4.mp4?v=20261202b',
      '602': 'assets/video/602-v8.mp4?v=20261202b',
      lunasia: 'assets/video/lunasia-v4.mp4?v=20261202b'
    };
    let activeCinema = null;
    const closeCinema = el => {
      const target = el || activeCinema;
      if (!target || !target.classList.contains('is-cinema')) return;
      target.classList.remove('is-cinema');
      const cin = target.querySelector('.plate-cinema');
      if (cin) cin.setAttribute('aria-hidden', 'true');
      const vid = target.querySelector('.cinema-vid');
      if (vid) vid.pause();
      if (target._cinemaRaf) { cancelAnimationFrame(target._cinemaRaf); target._cinemaRaf = 0; }
      if (activeCinema === target) { activeCinema = null; body.classList.remove('has-cinema'); }
    };
    const openCinema = el => {
      if (!el) return;
      if (activeCinema && activeCinema !== el) closeCinema(activeCinema);
      if (getOpen) setGet(getOpen, false);
      activeCinema = el;
      el.classList.add('is-cinema');
      body.classList.add('has-cinema');
      const cin = el.querySelector('.plate-cinema');
      if (cin) cin.setAttribute('aria-hidden', 'false');
      const vid = el.querySelector('.cinema-vid');
      const bar = el.querySelector('.cinema-prog i');
      const rep = el.querySelector('.cinema-replay');
      if (rep) rep.classList.remove('is-ended');
      if (bar) bar.style.width = '0%';
      if (vid) {
        vid.preload = 'auto';
        try { vid.currentTime = 0; } catch (e) {}
        const p = vid.play();
        if (p && p.catch) p.catch(() => {});
        const tick = () => {
          if (!el.classList.contains('is-cinema')) return;
          if (bar && vid.duration && Number.isFinite(vid.duration)) {
            bar.style.width = `${Math.min(100, (vid.currentTime / vid.duration) * 100).toFixed(2)}%`;
          }
          if (!vid.paused && !vid.ended) el._cinemaRaf = requestAnimationFrame(tick);
        };
        el._cinemaRaf = requestAnimationFrame(tick);
      }
    };
    PROJECTS.forEach(p => {
      const src = PLATE_VIDEOS[p.id];
      if (!src) return;
      const el = document.getElementById(p.id);
      if (!el || el.querySelector('.plate-cinema')) return;
      const act = p.action;
      const actExt = act && /^https?:/.test(act.href);
      const actHTML = act ? `<a class="cinema-btn cinema-act" href="${url(act.href)}"${actExt ? ' target="_blank" rel="noopener"' : ''}></a>` : '';
      el.insertAdjacentHTML('beforeend', `<div class="plate-cinema" aria-hidden="true">
        <div class="cinema-wrap">
          <video class="cinema-vid" playsinline muted preload="none"><source src="${url(src)}" type="video/mp4"></video>
          <div class="cinema-prog"><i></i></div>
          <div class="cinema-bar">
            <button type="button" class="cinema-btn cinema-back"></button>
            <div class="cinema-actions">
              <button type="button" class="cinema-btn cinema-replay"></button>
              ${actHTML}
              <a class="cinema-btn cinema-full" href="${pageOf(p)}"></a>
            </div>
          </div>
        </div>
      </div>`);
      const cin = el.querySelector('.plate-cinema');
      const vid = el.querySelector('.cinema-vid');
      const bar = el.querySelector('.cinema-prog i');
      const rep = el.querySelector('.cinema-replay');
      const more = el.querySelector('.plate-more');
      if (more) {
        more.addEventListener('click', e => {
          if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          openCinema(el);
        });
      }
      el.querySelector('.cinema-back').addEventListener('click', () => closeCinema(el));
      cin.addEventListener('click', e => { if (e.target === cin) closeCinema(el); });
      rep.addEventListener('click', () => openCinema(el));
      vid.addEventListener('ended', () => {
        if (bar) bar.style.width = '100%';
        if (rep) rep.classList.add('is-ended');
      });
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && activeCinema) { e.preventDefault(); closeCinema(activeCinema); }
    });
    track.querySelectorAll('.get-wrap').forEach(wireGet);
    /* Measure every plate caption offsetTop so mobile figures (.figure / .get-menu) stay strictly above copy */
    const copyPlates = plates.filter(el => el.querySelector('.caption'));
    const getCopyTop = new ResizeObserver(() => copyPlates.forEach(el => {
      el.style.setProperty('--copy-top', `${el.querySelector('.caption').offsetTop}px`);
    }));
    copyPlates.forEach(el => { getCopyTop.observe(el); getCopyTop.observe(el.querySelector('.caption')); });

    /* the index rail: 00 is the opening, then one line per project; shown once the opening has scrolled away */
    const rail = document.createElement('nav');
    rail.className = 'index-rail';
    rail.innerHTML = `<ol>${[{ id: 'top', n: '00' }, ...PROJECTS.map(p => ({ id: p.id, n: numOf(p), p }))].map(r =>
      `<li${r.id === 'scheherazade' ? ' class="rail-tools-start"' : ''}><a href="#${r.id}" data-index-link="${r.id}"><i aria-hidden="true"></i><b>${r.n}</b><span>${r.p ? esc(r.p.title) : ''}</span></a></li>`).join('')}</ol>`;
    track.before(rail);
    /* phones: the rail becomes a six-segment thread under the masthead (Home-Mobile.dc.html), always visible while a plate is up */
    const thread = document.createElement('nav');
    thread.className = 'thread';
    thread.innerHTML = PROJECTS.map(p => `<a href="#${p.id}" data-thread-link="${p.id}"><span class="thread-line" aria-hidden="true"></span></a>`).join('');
    document.body.appendChild(thread);
    const links = [...rail.querySelectorAll('[data-index-link]')];
    document.querySelectorAll('[data-go-project]').forEach(a => { a.href = `#${a.dataset.goProject}`; });

    /* artwork comes up over 1.1s as its plate reaches the screen (reduced motion: already there) */
const reveal = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-on'); reveal.unobserve(e.target); } }), { threshold: .22 });
    plates.forEach(el => reveal.observe(el));
    observeSnap(plates.filter(el => el.id === 'scheherazade' || el.id === '602' || el.id === 'lunasia' || el.id === 'art'));

    const label = () => {
      PROJECTS.forEach((p, i) => {
        const el = plates[i], T = nameOf(p, p.heading || p.title);
        setTitle(el.querySelector('.cap-title a'), p, T);
        labelSub(el.querySelector('.cap-ko'), p);
        links[i + 1].querySelector('span').textContent = nameOf(p);
        const st = el.querySelector('[data-status]'); if (st) st.textContent = tr(p, 'status');
        el.querySelector('.cap-line').innerHTML = esc(tr(p, 'headline')).replace(/(성깔|気性|\bATTITUDE\b)/g, '<u class="hl-em">$1</u>');
        el.querySelector('.cap-text').textContent = lineOf(p);
        const more = el.querySelector('.plate-more');
        if (p.id === 'art') {
          more.textContent = L('View', '보기', '見る');
          more.setAttribute('aria-label', L(`View ${T}`, `${T} 보기`, `${T}を見る`));
          more.setAttribute('href', 'pages/art#wall');
        } else {
          more.textContent = L('Explore', '자세히 보기', '詳しく見る');
          more.setAttribute('aria-label', L(`Explore ${T}`, `${T} 자세히 보기`, `${T}を詳しく見る`));
        }
        const a = el.querySelector('.prod-act');
        if (a) { const l = actLabel(p.action.label); a.textContent = l; a.setAttribute('aria-label', actAria(T, l)); if (p.action.hrefKo || p.action.hrefJa) a.href = pick(p.action, 'href'); }
        const gh = el.querySelector('[data-get-head]'); if (gh) gh.textContent = L('Choose your OS', '설치 파일 선택', 'OSを選択');
        const art = el.querySelector('img.art'); if (art) art.alt = altOf(p.panels[p.art[0]]);
        const cb = el.querySelector('.cinema-back'); if (cb) cb.textContent = L('← Back', '← 돌아가기', '← 戻る');
        const cr = el.querySelector('.cinema-replay'); if (cr) cr.textContent = L('Replay', '다시 보기', 'もう一度');
        const cf = el.querySelector('.cinema-full'); if (cf) cf.textContent = L('Details', '상세 페이지', '詳細ページ');
        const ca = el.querySelector('.cinema-act'); if (ca && p.action) { ca.textContent = actLabel(p.action.label); if (p.action.hrefKo || p.action.hrefJa) ca.href = pick(p.action, 'href'); }
      });
      rail.setAttribute('aria-label', L('Project index', '프로젝트 목록', 'プロジェクト一覧'));
      thread.setAttribute('aria-label', L('Project index', '프로젝트 목록', 'プロジェクト一覧'));
      [...thread.querySelectorAll('[data-thread-link]')].forEach(a => {
        const p = PROJECTS.find(x => x.id === a.dataset.threadLink);
        a.setAttribute('aria-label', `${numOf(p)} ${nameOf(p)}`);
      });
      links[0].querySelector('span').textContent = L('Home', '홈', 'ホーム');
      setCurrent(curId, false);
    };

    const clock = document.querySelector('[data-clock]');
    if (clock) {
      const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit' });
      const tick = () => { clock.textContent = f.format(new Date()); };
      tick(); setInterval(tick, 15000);
    }

    /* current plate: rail, menu and deck move together; the address follows as #id (as the live site's #id/k did) */
    const nextCh = document.querySelector('[data-next-chapter]');
    const setText = (sel, text) => document.querySelectorAll(sel).forEach(el => { el.textContent = text; });
    let curId = 'top';
    function setCurrent(id, writeHash) {
      curId = id;
      const i = PROJECTS.findIndex(p => p.id === id), p = PROJECTS[i];
      body.classList.toggle('at-top', !p);
      links.forEach(a => { const on = a.dataset.indexLink === id; a.classList.toggle('is-current', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      thread.querySelectorAll('[data-thread-link]').forEach(a => { if (a.dataset.threadLink === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      document.querySelectorAll('[data-go-project]').forEach(b => { const on = b.dataset.goProject === id; b.classList.toggle('is-current', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      setText('[data-current-num]', p ? numOf(p) : '');
      setText('[data-current-title]', p ? nameOf(p) : '');
      setText('[data-current-sub]', '');
      const q = PROJECTS[p ? i + 1 : 0];
      if (nextCh) {
        nextCh.hidden = !q;
        if (q) {
          nextCh.querySelector('[data-next-title]').textContent = nameOf(q);
          nextCh.href = `#${q.id}`;
          nextCh.setAttribute('aria-label', L(`Next project: ${q.title}`, `다음 프로젝트: ${q.title}`, `次のプロジェクト: ${nameOf(q)}`));
        }
      }
      if (writeHash && (p ? location.hash !== `#${id}` : location.hash)) history.replaceState(history.state, '', p ? `#${id}` : cleanPathname() + location.search);
    }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      setCurrent(e.target === intro ? 'top' : e.target.id, true);
      if (getOpen && !e.target.contains(getOpen)) setGet(getOpen, false);
      if (activeCinema && activeCinema !== e.target) closeCinema(activeCinema);
      const pv = e.target.querySelector && e.target.querySelector('.cinema-vid');
      if (pv && pv.preload !== 'auto') pv.preload = 'auto';
    }), { rootMargin: '-45% 0px -45% 0px' });
    const stops = [intro, ...plates].filter(Boolean);
    stops.forEach(el => io.observe(el));

    /* #id, the older #id/k, or #top */
    const parse = h => { const [id, sub] = decodeURIComponent(h.replace(/^#/, '')).split('/'); return [PROJECTS.some(p => p.id === id) ? id : 'top', parseInt(sub, 10) || 1]; };
    let landingFrame = 0;
    const go = (id, k, instant) => {
      const el = id === 'top' ? null : document.getElementById(id);
      const top = el ? el.offsetTop : 0;
      const motion = instant ? 'instant' : behavior();
      cancelAnimationFrame(landingFrame);
      scrollTo({ top, behavior: motion });
      const showBars = () => dispatchEvent(new Event('choam:chrome-show'));
      showBars();
      if (motion === 'smooth' && Math.abs(scrollY - top) > 1) {
        const until = performance.now() + 1200;
        const land = now => {
          if (Math.abs(scrollY - top) <= 1) showBars();
          else if (now < until) landingFrame = requestAnimationFrame(land);
        };
        landingFrame = requestAnimationFrame(land);
      }
    };
    /* CSS owns touch / keyboard snap. One desktop wheel gesture advances only one stop. */
    const wheelSnap = matchMedia('(min-height: 560px) and (hover: hover) and (pointer: fine)');
    let lastWheel = -Infinity, wheelGoal = null, wheelStarted = 0;
    addEventListener('wheel', e => {
      if (!wheelSnap.matches || e.defaultPrevented || !e.cancelable || e.ctrlKey || e.shiftKey ||
          !e.deltaY || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || body.classList.contains('menu-open') ||
          langOpen() || getOpen || activeCinema || document.querySelector('dialog[open], [role="dialog"]:not([hidden]):not([aria-hidden="true"])')) return;
      e.preventDefault();
      const now = performance.now();
      const sameGesture = now - lastWheel < 170;
      lastWheel = now;
      if (sameGesture || (wheelGoal != null && Math.abs(scrollY - wheelGoal) > 1 && now - wheelStarted < 1000)) return;
      const tops = stops.map(el => el.offsetTop);
      const nearest = tops.reduce((j, top, i) => Math.abs(top - scrollY) < Math.abs(tops[j] - scrollY) ? i : j, 0);
      const next = Math.max(0, Math.min(stops.length - 1, nearest + Math.sign(e.deltaY)));
      wheelGoal = tops[next];
      wheelStarted = now;
      go(stops[next] === intro ? 'top' : stops[next].id);
    }, { passive: false });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const [id, k] = parse(a.getAttribute('href'));
      if (body.classList.contains('menu-open')) setMenu(false);
      history.pushState(null, '', id === 'top' ? cleanPathname() + location.search : `#${id}`);
      go(id, k);
      const target = id !== 'top' && (a.closest('.index-rail') || a.matches('[data-go-project]')) && document.getElementById(id);
      if (target) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); } /* keyboard users land where they asked to go */
    });
    addEventListener('popstate', () => { const [id, k] = parse(location.hash); go(id, k); }); /* back / forward, or a typed #id */

    relabel.push(label);
    label();
    const [id0, k0] = parse(location.hash);
    if (id0 !== 'top') requestAnimationFrame(() => { go(id0, k0, true); setCurrent(id0, true); });
    else { setCurrent('top', !!location.hash); }
    return;
  }

  /* Add the voice step only to the Scheherazade detail page. */
  const voice = only === 'scheherazade' && window.CHOAMVoice;
  if (voice) voice.extend(shown[0]);
  const paras = p => [].concat(tr(p, 'description')); /* Korean keeps the same paragraph count, so the rail position carries over */
  const steps = p => (p.reel ? p.panels.length : paras(p).length);
  const artFor = (p, k) => {
    const art = tr(p, 'art'); /* Korean may order the same visuals to follow its own copy */
    if (!art) return p.panels[0];
    return p.panels[art[Math.min(k, art.length - 1)]];
  };
  /* a segment: a string ('\n' breaks a line) or an array of paragraphs, each a string or { display } */
  const blockEl = b => {
    const el = document.createElement('p');
    if (b && b.display != null) { el.className = 'display'; b = b.display; }
    else if (b && b.kicker != null) { el.className = 'kicker'; b = b.kicker; } /* 602 mockup: ENGINE / EDITOR line above a display */
    else if (b && b.aside != null) { el.className = 'aside'; b = b.aside; }   /* 602 mockup: the naming note, set small */
    else if (b && b.memo != null) { el.className = b.wip ? 'contact-memo seonjam-wip' : 'contact-memo'; b = b.memo; }
    String(b).split('\n').forEach((line, i) => { if (i) el.appendChild(document.createElement('br')); el.appendChild(document.createTextNode(line)); });
    return el;
  };
  /* a chat figure: a real exchange plus the one line the machine actually wrote or changed.
     Every string comes from spec.ko / spec.en, so it follows the language switch like the copy does. */
  const chatBlocks = rows => rows.map(r => {
    if (r.t === 'poster') {
      const box = document.createElement('div'); box.className = 'cv-poster';
      const h = document.createElement('p'); h.className = 'cv-ph';
      if (r.h1) {
        h.appendChild(document.createTextNode(r.h1));
        h.appendChild(document.createElement('br'));
        const em = document.createElement('em'); em.textContent = r.h2;
        h.appendChild(em);
      } else {
        String(r.h).split('\n').forEach((ln, idx) => { if (idx) h.appendChild(document.createElement('br')); h.appendChild(document.createTextNode(ln)); });
      }
      const n = document.createElement('span'); n.className = 'cv-pnum'; n.textContent = r.num;
      box.append(h, n); return box;
    }
    if (r.t === 'sys') {
      const box = document.createElement('div'); box.className = 'cv-sys';
      const k = document.createElement('span'); k.className = 'k'; k.textContent = r.k; box.appendChild(k);
      r.l.forEach(l => { const t = document.createElement('span');
        t.className = 'l' + (l.del ? ' del' : '') + (l.add ? ' add' : ''); t.textContent = l.s; box.appendChild(t); });
      return box;
    }
    if (r.t === 'sheet') {
      const box = document.createElement('div'); box.className = 'cv-sheet';
      const k = document.createElement('span'); k.className = 'k'; k.textContent = r.k; box.appendChild(k);
      r.rows.forEach(row => {
        const line = document.createElement('div'); line.className = 'r' + (row.on ? ' on' : '');
        const n = document.createElement('span'); n.className = 'n'; n.textContent = row.n;
        const b = document.createElement('span'); b.className = 'b'; b.style.width = row.w + '%';
        line.append(n, b); box.appendChild(line);
      });
      return box;
    }
    const line = document.createElement('div'); line.className = 'cv-row' + (r.side === 'in' ? ' r' : '');
    const p = document.createElement('p'); p.className = 'cv-b ' + (r.side === 'in' ? 'in' : 'out');
    r.p.forEach(seg => { if (seg.em) { const b = document.createElement('b'); b.textContent = seg.s; p.appendChild(b); }
      else p.appendChild(document.createTextNode(seg.s)); });
    if (r.time) { const e = document.createElement('em'); e.textContent = r.time; p.appendChild(e); }
    line.appendChild(p); return line;
  });
  const lunHTML = (d, mode, activeTab = 0) => {
    if (mode === 'ba') {
      const tabs = d.tabs.map((t, idx) => `<button type="button" class="lv-tab${idx === activeTab ? ' is-on' : ''}" data-lun-tab="${idx}">${esc(t)}</button>`).join('');
      const cases = d.cases.map((sc, idx) => `<div class="lv-case${idx === activeTab ? ' is-on' : ''}" data-lun-case="${idx}"><div class="lv-user"><b>${esc(sc.user)}</b><span>${esc(sc.q)}</span></div><div class="lv-pair"><div class="lv-card"><div class="lv-who"><b>${esc(sc.baseName)}</b><span class="lv-badge">${esc(sc.baseBadge)}</span></div><div class="lv-think"><i>THINK</i>${esc(sc.baseThink)}</div><div class="lv-reply">${esc(sc.baseReply)}</div></div><div class="lv-card on"><div class="lv-who"><b>${esc(sc.lunName)}</b><span class="lv-badge">${esc(sc.lunBadge)}</span></div><div class="lv-think"><i>THINK</i>${esc(sc.lunThink)}</div><div class="lv-reply">${esc(sc.lunReply)}</div></div></div></div>`).join('');
      return `<div class="lv-head"><span class="lv-title">${esc(d.title)}</span><div class="lv-tabs" role="tablist">${tabs}</div></div>${cases}`;
    }
    if (mode === 'arch') {
      const statsHTML = d.stats && d.stats.length ? `<div class="lv-metrics">${d.stats.map((s, idx) => `<div class="lv-stat${idx === 0 ? ' on' : ''}"><b>${esc(s.val)}</b><span>${esc(s.label)}</span><small>${esc(s.sub)}</small></div>`).join('')}</div>` : '';
      if (d.tabs && d.cases) {
        const tabs = d.tabs.map((t, idx) => `<button type="button" class="lv-tab${idx === activeTab ? ' is-on' : ''}" data-lun-tab="${idx}">${esc(t)}</button>`).join('');
        const cases = d.cases.map((sc, idx) => `<div class="lv-case${idx === activeTab ? ' is-on' : ''}" data-lun-case="${idx}"><div class="lv-user"><b>${esc(sc.user)}</b><span>${esc(sc.q)}</span></div><div class="lv-box"><div class="lv-who"><span class="lv-kicker">${esc(sc.thinkTag)}</span><span class="lv-badge">${esc(sc.thinkSub)}</span></div><div class="lv-think" style="border:0;padding:0;color:rgba(235,229,218,.62)">${esc(sc.thinkText)}</div></div><div class="lv-box on"><div class="lv-who"><span class="lv-kicker">${esc(sc.replyTag)}</span><span class="lv-badge">${esc(sc.replySub)}</span></div><div class="lv-reply" style="color:var(--bone);font-weight:500">${esc(sc.replyText)}</div></div></div>`).join('');
        return `<div class="lv-head"><span class="lv-title">${esc(d.title)}</span><div class="lv-tabs" role="tablist">${tabs}</div></div>${cases}${statsHTML}`;
      }
      return `<div class="lv-head"><span class="lv-title">${esc(d.title)}</span></div><div class="lv-user"><b>${esc(d.user)}</b><span>${esc(d.q)}</span></div><div class="lv-box"><div class="lv-who"><span class="lv-kicker">${esc(d.thinkTag)}</span><span class="lv-badge">${esc(d.thinkSub)}</span></div><div class="lv-think" style="border:0;padding:0;color:rgba(235,229,218,.62)">${esc(d.thinkText)}</div></div><div class="lv-box on"><div class="lv-who"><span class="lv-kicker">${esc(d.replyTag)}</span><span class="lv-badge">${esc(d.replySub)}</span></div><div class="lv-reply" style="color:var(--bone);font-weight:500">${esc(d.replyText)}</div></div>${statsHTML}`;
    }
    const stepsHTML = d.steps.map((st, idx) => `<div class="lv-box lv-step${idx === 2 ? ' on' : ''}"><div class="lv-who"><span class="lv-kicker">${esc(st.k)}</span>${st.m ? `<span class="lv-badge">${esc(st.m)}</span>` : ''}</div><div class="lv-h">${esc(st.h)}</div><p class="lv-p">${esc(st.p)}</p></div>`).join('');
    return `<div class="lv-head"><span class="lv-title">${esc(d.title)}</span></div>${stepsHTML}`;
  };
  /* one visual per paragraph: full-bleed art, or a framed in-game capture / feature graphic beside the copy */
  /* captions, alt text and copy are filled by labelSec, in the current language */
  const visual = (spec, j, i, reel) => {
    const on = j === 0 ? ' is-on' : '', cap = spec.cap ? '<figcaption></figcaption>' : '';
    if (spec.optics) return lobbyHTML(spec, `media${on}`, `data-art="${i}"`);
    if (spec.kind === 'voice') return voice.visual(on, i);
    /* gallery: real artwork, as large as the plate allows; cut-out standings stand unframed, a full image sits framed */
    if (spec.kind === 'gallery') { const multi = spec.items.length > 1;
      return `<figure class="media vis gal${multi ? '' : ' gal-one'}${spec.cut ? ' gal-cut' : ''}${spec.pair ? ' gal-pair' : ''}${on}" data-art="${i}"${multi ? ' role="group"' : ''} style="--sar:${spec.items.reduce((a, it) => a + it.ar, 0).toFixed(4)};--n:${spec.items.length}">
        <div class="gal-row">${spec.items.map(it => `<div class="gi" style="--ar:${it.ar}"><img src="${url(it.src)}" alt="" draggable="false" ${j ? ' loading="lazy"' : ''}>${it.name ? '<span class="gn"></span>' : ''}</div>`).join('')}</div>${cap}</figure>`; }
    if (spec.kind === 'feat') return `<figure class="media vis feat${spec.approve ? ' ai602' : ''}${on}" data-art="${i}"${spec.approve ? ' data-ai="ask"' : ''}><svg viewBox="0 0 720 540" role="${spec.approve ? 'group' : 'img'}" aria-label="">${FEAT[spec.feat](lang)}</svg>${cap}</figure>`;
    if (spec.kind === 'chat') return `<figure class="media vis feat chatviz${on}" data-art="${i}"><div class="cv"></div>${cap}</figure>`;
    if (spec.kind === 'lun') return `<figure class="media vis feat lunviz${on}" data-art="${i}"><div class="lv"></div>${cap}</figure>`;
    const img = `src="${url(spec.src)}" alt="" draggable="false" ${(reel || !j) ? '' : ' loading="lazy"'}`;
    if (spec.kind === 'fig') return `<figure class="media vis afig${on}" data-art="${i}" style="--ar:${spec.ar}"><img ${img}>${cap}</figure>`;
    if (spec.kind === 'raw') return `<figure class="media vis frame${on}" data-art="${i}" style="--ar:${spec.ar || 16 / 9}"><img ${img}>${cap}</figure>`;
    if (spec.kind === 'video') {
      const rm = _reducedMotion.matches;
      const attrs = spec.activeOnly ? `data-active-video${spec.ambient ? ' data-ambient-video' : ''} muted playsinline loop preload="none"` : rm ? 'muted playsinline preload="metadata" controls' : 'autoplay loop muted playsinline preload="metadata"';
      const poster = spec.poster ? ` poster="${url(spec.poster)}"` : '';
      const posStyle = spec.pos ? ` style="--pos:${spec.pos};--pos-m:${spec.posM || spec.pos}"` : '';
      const video = `<video ${attrs}${poster} aria-label=""><source src="${url(spec.src)}" type="video/mp4"></video>`;
      if (spec.fullBleed) {
        const still = spec.ambient && spec.poster ? `<img class="media-film-still" src="${url(spec.poster)}" alt="" draggable="false">` : '';
        return `<div class="media media-film${spec.ambient ? ' media-film-ambient' : ''}${on}" data-art="${i}"${posStyle}>${still}${video}</div>`;
      }
      return `<figure class="media vis frame vis-video${on}" data-art="${i}" style="--ar:${spec.ar || 16 / 9}">${video}${cap}</figure>`;
    }
    return `<img class="media${on}" data-art="${i}" ${img} style="--pos:${spec.pos};--pos-m:${spec.posM}">`;
  };
  const stage = p => {
    /* horizon field: the same atmosphere as the opening, lit cold (Scheherazade) or warm (DAT) */
    const field = p.field === 'sch' ? `<div class="field sch-field" aria-hidden="true">${posterSvgHTML('sch')}<div class="subpage-emblem">${emblemHTML('sch', 'sub')}</div></div>`
      : p.field === 'dat' ? '<div class="field dat-field" aria-hidden="true"><span class="dat-type">DAT</span></div>'
      : p.field === '602' ? `<div class="field sch-field six-field" aria-hidden="true">${posterSvgHTML('602')}<div class="subpage-emblem">${emblemHTML('602', 'sub')}</div></div>`
      : p.field === 'lun' ? `<div class="field sch-field lun-field" aria-hidden="true"><span class="dat-type lun-type">LUNASIA</span><div class="subpage-emblem">${emblemHTML('lun', 'sub')}</div></div>` : '';
    const used = p.reel ? p.panels : [...new Set(paras(p).map((_, k) => artFor(p, k)))];
    return field + used.map((spec, j) => visual(spec, j, p.panels.indexOf(spec), !!p.reel)).join('');
  };

  track.removeAttribute('aria-roledescription');
  track.innerHTML = shown.map(p => {
    const ps = paras(p), n = steps(p), act = p.action;
    const ext = act && /^https?:/.test(act.href);
    return `<section class="prod p-${p.id} k-${p.field || (p.panels[0].fullBleed ? 'art' : p.panels[0].kind)}" id="${p.id}" data-prod="${p.id}"${p.reel ? ' data-reel' : ''} aria-labelledby="t-${p.id}">
      <div class="stage">${stage(p)}</div>
      <div class="prod-veil" aria-hidden="true"></div>
      <div class="prod-copy">
        ${p.id === 'seonjam' ? '<div class="seonjam-film-dialogue" lang="ko"><p>비 냄새가 유리 안쪽까지 스며든다.</p><p class="seonjam-film-speaker">예지</p><p>창문 닫아. 비 들어오잖아.</p></div>' : ''}
        <p class="cap-meta"><span class="ch">${numOf(p)}</span><span aria-hidden="true">/ ${pad(PROJECTS.length)}</span>${p.status ? '<span data-status></span>' : ''}</p>
        <h2 class="cap-title" id="t-${p.id}">${only ? esc(p.heading || p.title) : `<a href="${pageOf(p)}">${esc(p.heading || p.title)}</a>`}</h2>
        ${p.title_ko ? `<p class="cap-ko" lang="ko">${esc(p.title_ko)}</p>` : ''}
        <p class="cap-line"></p>
        <div class="rail" data-rail tabindex="0" role="region" aria-roledescription="carousel">
          ${ps.map(() => '<div class="slide" role="group" aria-roledescription="slide"><p></p></div>').join('')}
        </div>
        ${p.plateIndex ? `<nav class="art-index" data-art-index aria-label="Gallery plates">${p.plateIndex.map((_, k) => `<button class="art-idx-btn" type="button" data-rail-go="${k}"></button>`).join('')}</nav>` : ''}
        <div class="rail-ctl">
          ${n > 1 ? `<button class="text-btn" type="button" data-rail-step="-1"></button>
          <span class="dots">${Array.from({ length: n }, (_, k) => `<button class="dot" type="button" data-rail-go="${k}"><i></i></button>`).join('')}</span>
          <button class="text-btn" type="button" data-rail-step="1"></button>
          <span class="count" aria-hidden="true"><b data-count>1</b> / ${n}</span>` : ''}
          ${act && act.os ? `<span class="get-wrap"><a class="prod-act" href="${url(act.href)}" aria-expanded="false" aria-controls="get-${p.id}"></a>${getMenuHTML(p.id)}</span>`
            : act ? `<a class="prod-act" href="${url(act.href)}"${ext ? ' target="_blank" rel="noopener"' : ''}></a>` : ''}
        </div>
        ${only && FLYWHEEL[p.id] ? '<div class="choam-flywheel" data-flywheel></div>' : ''}
      </div>
      ${p.id === 'seonjam' && archiveWall ? '<a class="seonjam-archive-link" href="#seonjam-archive"></a>' : ''}
    </section>`;
  }).join('');
  const secs = [...track.querySelectorAll('.prod')];
  mountLobby();
  track.querySelectorAll('[data-active-video]').forEach(footage => {
    const frame = footage.closest('.media');
    const isAmbient = footage.hasAttribute('data-ambient-video');
    let visible = false;
    const updateFootage = () => {
      const on = visible && frame.classList.contains('is-on') && !document.hidden;
      if (!isAmbient) footage.controls = on && reduce.matches;
      if (on && !reduce.matches) footage.play().catch(() => {});
      else footage.pause();
    };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
      updateFootage();
    }, { threshold: [0, 0.45] }).observe(footage.closest('.prod'));
    new MutationObserver(updateFootage).observe(frame, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', updateFootage);
    reduce.addEventListener('change', updateFootage);
  });
  track.querySelectorAll('.get-wrap').forEach(wireGet);
  /* 602 mockup v3: the approval drawing is clickable. A pick sets figure[data-ai] (ask | ok | no); CSS swaps the result in. */
  track.querySelectorAll('.ai602').forEach(fig => {
    const pickTo = b => {
      const v = b.dataset.aiPick; fig.dataset.ai = v;
      const nextFocus = fig.querySelector(v === 'ask' ? '[data-ai-pick="ok"]' : '[data-ai-pick="ask"]');
      if (nextFocus && document.activeElement === b) setTimeout(() => nextFocus.focus({ preventScroll: true }), 60);
    };
    fig.addEventListener('click', e => { const b = e.target.closest('[data-ai-pick]'); if (b) pickTo(b); });
    fig.addEventListener('keydown', e => { const b = e.target.closest('[data-ai-pick]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickTo(b); } });
  });
  track.querySelectorAll('.lunviz').forEach(fig => {
    fig.addEventListener('click', e => {
      const b = e.target.closest('[data-lun-tab]'); if (!b) return;
      const idx = b.dataset.lunTab;
      fig.querySelectorAll('[data-lun-tab]').forEach(t => t.classList.toggle('is-on', t.dataset.lunTab === idx));
      fig.querySelectorAll('[data-lun-case]').forEach(c => c.classList.toggle('is-on', c.dataset.lunCase === idx));
    });
  });


  /* every word in a section, in the current language; changes text in place so scroll and rail position stay put */
  const labelSec = (sec, p) => {
    const ps0 = paras(p), n = steps(p), T = nameOf(p, p.heading || p.title), set = (sel, attr, v) => { const el = sec.querySelector(sel); if (el) el.setAttribute(attr, v); };
    const ps = ps0;
    const st = sec.querySelector('[data-status]'); if (st) st.textContent = tr(p, 'status');
    const tt = sec.querySelector('.cap-title'); setTitle(tt.querySelector('a') || tt, p, T);
    labelSub(sec.querySelector('.cap-ko'), p);
    sec.querySelector('.cap-line').innerHTML = esc(tr(p, 'headline')).replace(/(성깔|気性|\bATTITUDE\b)/g, '<u class="hl-em">$1</u>');
    set('[data-rail]', 'aria-label', L(`${T}, ${ps.length} paragraph${ps.length > 1 ? 's' : ''}`, `${T}, 문단 ${ps.length}개`, `${T}、${ps.length}段落`));
    const unit = p.reel || p.plateIndex ? L('artwork', '작품', '作品') : L('paragraph', '문단', '段落');
    sec.querySelectorAll('.slide').forEach((s, k) => {
      if (k >= 0 && k < ps.length) s.setAttribute('aria-label', L(`${k + 1} of ${ps.length}`, `${ps.length}개 중 ${k + 1}번째`, `${ps.length}件中${k + 1}件目`));
      else s.removeAttribute('aria-label');
      if (voice && artFor(p, k).kind === 'voice') voice.labelSlide(s, sec, lang);
      else s.replaceChildren(...[].concat(ps0[k]).map(blockEl));
    });
    sec.querySelectorAll('[data-rail-step]').forEach(b => { b.textContent = Number(b.dataset.railStep) < 0 ? L('Prev', '이전', '前へ') : L('Next', '다음', '次へ'); });
    set('[data-rail-step="-1"]', 'aria-label', L(`Previous ${unit}, ${T}`, `${T} 이전 ${unit}`, `${T}の前の${unit}`));
    set('[data-rail-step="1"]', 'aria-label', L(`Next ${unit}, ${T}`, `${T} 다음 ${unit}`, `${T}の次の${unit}`));
    sec.querySelectorAll('.dot[data-rail-go]').forEach((d, k) => d.setAttribute('aria-label', L(`${T}, ${unit} ${k + 1} of ${n}`, `${T}, ${n}개 중 ${k + 1}번째 ${unit}`, `${T}、${n}件中${k + 1}件目の${unit}`)));
    if (p.plateIndex) {
      const idxNav = sec.querySelector('[data-art-index]');
      if (idxNav) idxNav.setAttribute('aria-label', L('Gallery plates', '갤러리 도판', 'ギャラリープレート'));
      sec.querySelectorAll('.art-idx-btn').forEach(b => {
        const k = Number(b.dataset.railGo);
        const item = p.plateIndex[k];
        if (item) b.textContent = item[lang] || item.en;
      });
    }
    const a = sec.querySelector('.prod-act');
    if (a) { const l = actLabel(p.action.label); a.textContent = l; a.setAttribute('aria-label', actAria(T, l)); if (p.action.hrefKo || p.action.hrefJa) a.href = pick(p.action, 'href'); }
    const gh = sec.querySelector('[data-get-head]'); if (gh) gh.textContent = L('Choose your OS', '설치 파일 선택', 'OSを選択');
    const fwEl = sec.querySelector('[data-flywheel]'), fw = FLYWHEEL[p.id];
    if (fwEl && fw) {
      fwEl.innerHTML = `<span class="choam-flywheel-label">${esc(fw.label[lang] || fw.label.en)}</span>` +
        fw.links.map(lk => `<a class="choam-flywheel-link" href="${url(lk.href)}">${esc(lk[lang] || lk.en)}</a>`).join('');
    }
    if (p.id === 'seonjam' && archiveWall) sec.querySelector('.seonjam-archive-link').textContent = L('Archive ↓', '화보 ↓', '画集 ↓');
    sec.querySelectorAll('[data-art]').forEach(m => {
      const spec = p.panels[m.dataset.art], alt = pick(spec, 'alt');
      if (spec.kind === 'voice') { voice.labelVisual(m, lang); return; }
      const svg = m.querySelector('svg'), img = m.matches('img') ? m : m.querySelector('img'), vid = m.querySelector('video'), cap = m.querySelector('figcaption');
      const cv = m.querySelector('.cv'), lv = m.querySelector('.lv');
      if (spec.kind === 'feat' && svg && FEAT[spec.feat]) svg.innerHTML = FEAT[spec.feat](lang);
      if (cv) { cv.replaceChildren(...chatBlocks(spec[lang] || spec.en)); if (alt) m.setAttribute('aria-label', alt); }
      if (lv) { const activeTab = Number(lv.querySelector('.lv-tab.is-on')?.dataset.lunTab || 0); lv.innerHTML = lunHTML(spec[lang] || spec.en, spec.mode, activeTab); if (alt) m.setAttribute('aria-label', alt); }
      if (spec.items) { if (alt) m.setAttribute('aria-label', alt); m.querySelectorAll('.gi').forEach((g, k) => { const it = spec.items[k]; g.querySelector('img').alt = pick(it, 'alt'); const n = g.querySelector('.gn'); if (n) n.textContent = pick(it, 'name'); }); }
      else if (spec.optics && img) img.alt = alt; else if (svg) svg.setAttribute('aria-label', alt); else if (vid) vid.setAttribute('aria-label', alt); else if (img) img.alt = alt;
      if (cap) cap.textContent = pick(spec, 'cap');
    });
  };
  /* a product page names itself in its sr-only h1 and the track label (seonjam.html: 선잠 DOZE); Japanese uses title_ja */
  const pageH1 = only && document.querySelector('h1.sr-only'), h1Base = pageH1 && pageH1.textContent, trackBase = track.getAttribute('aria-label');
  const labelAll = () => {
    secs.forEach((sec, i) => labelSec(sec, shown[i]));
    if (only && shown[0]) { if (pageH1) pageH1.textContent = nameOf(shown[0], h1Base); if (trackBase) track.setAttribute('aria-label', nameOf(shown[0], trackBase)); }
  };
  labelAll();

  /* Dynamically keep Scheherazade and 602 version strings synced to the latest release in release.json / 602-release.json / GitHub Releases API */
  [
    { id: 'scheherazade', jsonUrl: REL_JSON, apiUrl: REL_API },
    { id: '602', jsonUrl: url('602-release.json'), apiUrl: 'https://api.github.com/repos/CHOAM-CO/602-releases/releases/latest' }
  ].forEach(cfg => {
    const p = shown.find(x => x.id === cfg.id);
    if (!p) return;
    let bestTag = (p.status.match(VER_TOKEN_ONE_RE) || [''])[0];
    const applyTag = data => {
      const t = data && typeof data.tag_name === 'string' ? data.tag_name.trim() : '';
      if (!/^v\d+\.\d+\.\d+/.test(t) || cmpSemver(t, bestTag) <= 0) return;
      bestTag = t;
      replaceVerDeep(p, t);
      const sec = secs.find(s => s.dataset.prod === cfg.id);
      if (sec) labelSec(sec, p);
      if (only === cfg.id) {
        const bare = t.replace(/^v/, '');
        document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach(m => {
          const c = m.getAttribute('content') || '';
          m.setAttribute('content', c.replace(VER_TOKEN_RE, t));
        });
        document.querySelectorAll('script[type="application/ld+json"]').forEach(sc => {
          sc.textContent = (sc.textContent || '')
            .replace(VER_TOKEN_RE, t)
            .replace(/"softwareVersion"\s*:\s*"[^"]*"/g, `"softwareVersion": "${bare}"`);
        });
      }
    };
    [cfg.jsonUrl, cfg.apiUrl].forEach(u => {
      fetch(u).then(r => (r.ok ? r.json() : null)).then(applyTag).catch(() => {});
    });
  });

  /* ---------- opening (index only): no product is current while it fills the screen ---------- */
  const intro = only ? null : document.querySelector('.intro');
  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit' });
    const tick = () => { clock.textContent = f.format(new Date()); };
    tick(); setInterval(tick, 15000);
  }

  /* ---------- state ---------- */
  let cur = 0;
  let atIntro = !!intro && !location.hash;
  const fromHash = () => {
    const parts = decodeURIComponent(location.hash.slice(1)).split('/');
    const [id, sub] = only ? [only, parts[parts.length - 1]] : parts;
    const pi = Math.max(0, shown.findIndex(p => p.id === id));
    const k = sub === 'details' ? 0 : Math.max(1, parseInt(sub, 10) || 1) - 1;
    return [pi, k];
  };

  const slideOf = sec => { if (sec.dataset.reel != null) return sec._k || 0; const r = sec.querySelector('[data-rail]'); return Math.max(0, Math.round(r.scrollLeft / (r.clientWidth || 1))); };
  const setText = (sel, text) => document.querySelectorAll(sel).forEach(el => { el.textContent = text; });
  /* deck: the next chapter in PROJECTS order; on a project page it links to that project's page */
  const nextCh = document.querySelector('[data-next-chapter]');
  const setNext = from => {
    if (!nextCh) return;
    const i = from == null ? 0 : PROJECTS.indexOf(from) + 1, q = PROJECTS[i];
    nextCh.hidden = !q;
    if (!q) return;
    nextCh.querySelector('[data-next-title]').textContent = nameOf(q);
    nextCh.href = only ? pageOf(q) : `#${q.id}/1`;
    nextCh.setAttribute('aria-label', L(`Next project: ${q.title}`, `다음 프로젝트: ${q.title}`, `次のプロジェクト: ${nameOf(q)}`));
  };

  const sync = (sec, auto) => {
    const pi = secs.indexOf(sec), p = shown[pi], k = slideOf(sec), n = steps(p);
    sec.querySelectorAll('.dot').forEach((d, j) => {
      d.classList.toggle('is-current', j === k);
      if (j === k) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    sec.querySelectorAll('.art-idx-btn').forEach(b => {
      const on = Number(b.dataset.railGo) === k;
      b.classList.toggle('is-current', on);
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    sec.querySelectorAll('[data-rail-step]').forEach(b => { b.disabled = Number(b.dataset.railStep) < 0 ? k === 0 : k === n - 1; });
    sec.querySelectorAll('.slide').forEach((el, j) => { el.inert = p.reel ? false : j !== k; });
    const c = sec.querySelector('[data-count]'); if (c) c.textContent = k + 1;
    const art = p.reel ? p.panels[k] : artFor(p, k);
    sec.dataset.vis = art.fullBleed ? 'art' : art.kind;
    sec.querySelectorAll('.media[data-art]').forEach(m => {
      const on = Number(m.dataset.art) === p.panels.indexOf(art);
      m.classList.toggle('is-on', on);
      if (on) m.removeAttribute('aria-hidden'); else m.setAttribute('aria-hidden', 'true');
      const vid = m.querySelector('video:not(.lobby-video, [data-active-video])');
      if (vid) {
        if (on && !_reducedMotion.matches) { if (vid.paused) { vid.currentTime = 0; vid.play().catch(() => {}); } }
        else if (!on && !vid.paused) vid.pause();
      }
    });
    if (pi !== cur || atIntro) return;
    setText('[data-current-num]', numOf(p));
    setText('[data-current-title]', nameOf(p));
    setText('[data-current-sub]', `${k + 1} / ${n}`);
    setNext(p);
    document.querySelectorAll('[data-go-project]').forEach(b => {
      const on = b.dataset.goProject === p.id;
      b.classList.toggle('is-current', on);
      if (on) b.setAttribute('aria-current', only ? 'page' : 'true'); else b.removeAttribute('aria-current');
    });
    if (only) {
      const wantHash = '';
      if (location.hash !== wantHash && !(archiveWall && location.hash === '#seonjam-archive')) history.replaceState(null, '', cleanPathname() + location.search + wantHash);
    } else {
      const hash = `#${p.id}/${k + 1}`;
      if (location.hash !== hash) history.replaceState(null, '', hash);
    }
    const live = document.querySelector('[data-live]');
    if (live && !auto) live.textContent = p.reel ? L(`${p.title}, artwork ${k + 1} of ${n}`, `${p.title}, ${n}개 중 ${k + 1}번째 작품`, `${nameOf(p)}、${n}件中${k + 1}件目の作品`)
      : L(`${p.title}, paragraph ${k + 1} of ${n}`, `${p.title}, ${n}개 중 ${k + 1}번째 문단`, `${nameOf(p)}、${n}件中${k + 1}件目の段落`);
  };

  /* manual: a person stepped (buttons, dots, arrow keys); on a reel that ends its autoplay for this visit */
  const goSlide = (sec, k, instant, manual) => {
    if (sec.dataset.reel != null) {
      const n = steps(shown[secs.indexOf(sec)]);
      sec._k = Math.max(0, Math.min(n - 1, k));
      if (manual) sec._manual = true;
      sync(sec); if (sec._arm) sec._arm();
      return;
    }
    const r = sec.querySelector('[data-rail]'), n = r.children.length;
    k = Math.max(0, Math.min(n - 1, k));
    r.scrollTo({ left: k * r.clientWidth, behavior: instant ? 'instant' : behavior() });
  };
  const showIntro = () => {
    atIntro = true;
    ['[data-current-num]', '[data-current-title]', '[data-current-sub]'].forEach(sel => setText(sel, ''));
    setNext(null);
    document.querySelectorAll('[data-go-project]').forEach(b => { b.classList.remove('is-current'); b.removeAttribute('aria-current'); });
    if (location.hash) history.replaceState(null, '', cleanPathname() + location.search);
  };
  const goProd = (pi, k, instant) => {
    const sec = secs[pi]; if (!sec) return;
    cur = pi;
    atIntro = false;
    scrollTo({ top: sec.offsetTop, behavior: instant ? 'instant' : behavior() });
    if (k != null) goSlide(sec, k, true);
    sync(sec);
    dispatchEvent(new Event('choam:chrome-show')); /* a deep link lands with the bars up, not tucked away */
  };

  const [pi0, k0] = fromHash(); /* read before the first sync rewrites the hash */
  cur = pi0;
  secs.forEach(sec => {
    const r = sec.querySelector('[data-rail]');
    let raf = 0;
    r.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => sync(sec)); }, { passive: true });
    r.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); goSlide(sec, slideOf(sec) + (e.key === 'ArrowRight' ? 1 : -1), false, true); }
    });
    sync(sec);
  });

  /* current product = the section covering the middle of the viewport */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      if (en.target === intro) { showIntro(); if (getOpen) setGet(getOpen, false); return; }
      atIntro = false; cur = secs.indexOf(en.target); sync(en.target);
      if (getOpen && !en.target.contains(getOpen)) setGet(getOpen, false);
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  [intro, ...secs].forEach(el => el && io.observe(el));
  const subSnapTargets = secs.filter(el => el.id === 'scheherazade' || el.id === '602' || el.id === 'lunasia');
  if (subSnapTargets.length) {
    if (_reducedMotion.matches) subSnapTargets.forEach(el => { el.classList.add('is-on', 'is-snapped'); sync602Cinema(el, true); });
    else requestAnimationFrame(() => requestAnimationFrame(() => observeSnap(subSnapTargets)));
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a');
    if (!t) return;
    const sec = t.closest('.prod');
    if (t.matches('[data-rail-step]')) goSlide(sec, slideOf(sec) + Number(t.dataset.railStep), false, true);
    else if (t.matches('[data-rail-go]')) goSlide(sec, Number(t.dataset.railGo), false, true);
    else if (t.matches('[data-go-project]')) {
      const pi = shown.findIndex(p => p.id === t.dataset.goProject);
      if (pi < 0) return; /* another project's page: let the link navigate */
      e.preventDefault();
      setMenu(false);
      goProd(pi, 0);
    }
  });

  /* Left/Right anywhere else on the page step the current product's paragraphs; Up/Down stay native */
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || body.classList.contains('menu-open') || langOpen() || getOpen || e.defaultPrevented) return;
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !atIntro) {
      e.preventDefault();
      const sec = secs[cur];
      goSlide(sec, slideOf(sec) + (e.key === 'ArrowRight' ? 1 : -1), false, true);
    }
  });

  /* ---------- reel autoplay (DAT only): the next artwork every 6 s while the section fills most of the screen and the tab
     is visible. A manual step stops it for this visit, focus inside the section holds it, reduced motion never starts it. ---------- */
  const AUTO_MS = 6000;
  secs.forEach((sec, i) => {
    const p = shown[i]; if (!p.reel) return;
    let timer = 0, onscreen = false, held = false;
    const arm = () => {
      clearTimeout(timer); timer = 0;
      if (!reduce.matches && !document.hidden && onscreen && !held && !sec._manual)
        timer = setTimeout(() => { sec._k = ((sec._k || 0) + 1) % p.panels.length; sync(sec, true); arm(); }, AUTO_MS);
      sec.dataset.auto = timer ? 'on' : 'off';
    };
    sec._arm = arm;
    new IntersectionObserver(([en]) => { onscreen = en.intersectionRatio >= .6; arm(); }, { threshold: [0, .6] }).observe(sec);
    document.addEventListener('visibilitychange', arm);
    reduce.addEventListener('change', arm);
    sec.addEventListener('focusin', () => { held = true; arm(); });
    sec.addEventListener('focusout', e => { if (!sec.contains(e.relatedTarget)) { held = false; arm(); } });
  });

  /* ---------- size + deep link ---------- */
  new ResizeObserver(() => secs.forEach(sec => goSlide(sec, Number((sec.querySelector('[data-count]') || { textContent: 1 }).textContent) - 1, true))).observe(track);
  /* phones stack copy under the visual: framed visuals end where the copy begins */
  const copyTop = new ResizeObserver(() => secs.forEach(sec => sec.style.setProperty('--copy-top', `${sec.querySelector('.prod-copy').offsetTop}px`)));
  [track, ...secs.map(sec => sec.querySelector('.prod-copy'))].forEach(el => copyTop.observe(el));

  addEventListener('hashchange', () => {
    if (archiveWall && location.hash === '#seonjam-archive') return;
    const [pi, k] = fromHash();
    goProd(pi, k);
  });
  relabel.push(() => { labelAll(); if (!atIntro) sync(secs[cur]); else setNext(null); });
  if (archiveWall && location.hash === '#seonjam-archive') requestAnimationFrame(() => archiveWall.scrollIntoView({ behavior: 'instant' }));
  else if (location.hash) requestAnimationFrame(() => goProd(pi0, k0, true));
  else if (intro) showIntro(); else sync(secs[0]);
})();

/* ---------- letterbox chrome: the fixed bars return the screen on scroll down, come back on scroll up (Mino 2026-10-13 21:10:
   the top navigator and the bottom bar hide more of the screen than the few words they carry. Nothing to add: the same bars,
   present at the top of each read, hidden while the reader is moving down, back while moving up or at the two ends). ---------- */
(() => {
  const bars = [...document.querySelectorAll('.mast, .deck, .dl-foot')]
    .filter(el => getComputedStyle(el).position === 'fixed');
  if (!bars.length) return;
  const setHidden = hidden => hidden.forEach(h => bars.forEach(bar => bar.classList.toggle('chrome-hidden', h)));
  setHidden([false]);
  let lastY = scrollY, raf = 0;
  const settle = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const y = Math.max(0, Math.min(max, scrollY)), dy = y - lastY;
    lastY = y;
    if (Math.abs(dy) < 6) return;
    setHidden([y > 6 && dy > 0 && y < max - 6]); /* at the very top or the very bottom, or moving up, the bars are back */
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(settle); }, { passive: true });
  /* A scripted jump (deep link, rail, next chapter) is not the reader scrolling down: show the bars and
     take the landing position as the new reference, so the jump itself never reads as a hide. */
  addEventListener('choam:chrome-show', () => {
    setHidden([false]);
    lastY = scrollY;
    requestAnimationFrame(() => { lastY = scrollY; });
  });
})();
