/* CHOAM opening: Seoa holds and blows out a match (Lawrence of Arabia homage),
   snaps to pure #000000 at frame n=69 (2.875s), then CHOAM resolves out of the dark.
   One-shot per page load; synced strictly to video.currentTime (never drifts ahead).
   prefers-reduced-motion: dimmed static poster with resting CHOAM title.
   location.hash present: skips directly to #000000 resting title. */
(() => {
  const root = document.documentElement;
  const intro = document.querySelector('.intro');
  const stage = intro && intro.querySelector('.scene-stage');
  const video = intro && intro.querySelector('.scene-video');
  const title = intro && intro.querySelector('.intro-title');
  const wm = intro && intro.querySelector('.intro-wm');
  const motto = intro && intro.querySelector('.intro-motto');
  const credits = intro && intro.querySelector('.intro-foot');
  const textReveal = window.CHOAMTextReveal;
  if (!intro || !stage || !video || !title || !wm || !motto || !credits || !textReveal) {
    root.classList.remove('hero-pending');
    return;
  }

  const letters = [...wm.querySelectorAll('span')];
  const grain = document.querySelector('.grain');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const startAtIntro = !location.hash;
  const isMobile = () => matchMedia('(max-width: 760px)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = x => 1 - Math.pow(1 - clamp(x), 3);

  /* Exact Seoa v3 1080p master timeline constants (24fps, 99 frames, 4.125s):
     - n=69 (2.875s): forced IDR pure #000000 blackout frame (frames 69..98 all pure #000000)
     - HIDE_VIDEO_AT (2.95s): >= 2 full #000000 frames rendered before hiding <video>
     - BEAT (0.08s): razor-crisp pure #000000 beat -> 'C' emerges at ~2.955s
     - text-reveal.js thresholds: 'C' starts at T=1.50, 'M' starts at T=2.06, tracking settles at T=4.50 */
  const CUT_TIME = 2.875;
  const HIDE_VIDEO_AT = 2.95;
  const BEAT = 0.08;
  const T_START = 1.5;
  const T_END = 4.5;
  const T_RATE = 1.12;
  const STALL_MS = 2500;

  let baseLs = textReveal.baseSpacing(wm);
  const refreshBaseLs = () => {
    const prevLs = wm.style.letterSpacing;
    const prevMr = wm.style.marginRight;
    wm.style.letterSpacing = '';
    wm.style.marginRight = '';
    baseLs = textReveal.baseSpacing(wm);
    wm.style.letterSpacing = prevLs;
    wm.style.marginRight = prevMr;
  };

  let mode = 'video';
  let t = 0;
  let cutDone = false;
  let cutElapsed = 0;
  let videoHidden = false;
  let creditsShown = false;
  let done = false;
  let failed = false;
  let onScreen = true;
  let raf = 0;
  let last = 0;
  let grainT = 0;
  let playAttempted = false;
  let lastVideoTime = 0;
  let lastProgressAt = 0;

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const hideText = () => {
    textReveal.apply(letters, wm, 0, baseLs, isMobile());
    motto.style.opacity = '0';
    credits.style.opacity = '0';
    title.style.opacity = '1';
  };

  const textAt = T => {
    textReveal.apply(letters, wm, T, baseLs, isMobile());
    motto.style.opacity = ease((T - 2.4) / 1.1).toFixed(3);
    if (!creditsShown) {
      const cp = ease((T - 3.0) / 1.1);
      credits.style.opacity = cp.toFixed(3);
      if (cp >= 1) creditsShown = true;
    }
    title.style.opacity = '1';
  };

  const clearText = () => {
    textReveal.clear(letters, wm);
    motto.style.opacity = '';
    credits.style.opacity = '';
    title.style.opacity = '';
    creditsShown = true;
  };

  const hideVideo = () => {
    if (videoHidden) return;
    videoHidden = true;
    stage.classList.add('is-black');
    try { video.pause(); } catch (_) {}
  };

  const stop = () => {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    last = 0;
  };

  const enterCut = () => {
    if (cutDone) return;
    cutDone = true;
    cutElapsed = 0;
    t = CUT_TIME;
    if (video.ended || (video.currentTime || 0) >= HIDE_VIDEO_AT) {
      hideVideo();
    }
  };

  const onFail = () => {
    if (failed || done) return;
    failed = true;
    mode = 'fallback';
    done = true;
    cutDone = true;
    stop();
    hideVideo();
    clearText();
    root.classList.remove('hero-pending');
  };

  const startPlayback = () => {
    if (done || failed || cutDone || reduce || !startAtIntro) return;
    video.muted = true;
    video.playsInline = true;
    video.loop = false;
    lastProgressAt = performance.now();
    playAttempted = true;
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (!done && !cutDone && onScreen && !document.hidden) onFail();
      });
    }
  };

  const frame = now => {
    if (done || failed) { raf = 0; return; }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;

    if (!cutDone) {
      const vt = video.currentTime || 0;
      t = vt;
      if (vt > lastVideoTime + 0.001) {
        lastVideoTime = vt;
        lastProgressAt = now;
      }
      if (vt >= CUT_TIME || video.ended) {
        enterCut();
      } else if (playAttempted && lastProgressAt && (now - lastProgressAt) > STALL_MS) {
        onFail();
        return;
      }
    } else {
      cutElapsed += dt;
      t = CUT_TIME + cutElapsed;
      if (!videoHidden && (video.ended || (video.currentTime || 0) >= HIDE_VIDEO_AT || cutElapsed >= 0.12)) {
        hideVideo();
      }
      if (cutElapsed >= BEAT) {
        const T = T_START + (cutElapsed - BEAT) * T_RATE;
        if (T >= T_END) {
          clearText();
          hideVideo();
          done = true;
          raf = 0;
          return;
        }
        textAt(T);
      }
    }

    if (grain && now - grainT > 90) {
      grainT = now;
      grain.style.transform = `translate(${Math.round(rnd() * 60 - 30)}px,${Math.round(rnd() * 60 - 30)}px)`;
    }

    raf = requestAnimationFrame(frame);
  };

  const run = () => {
    if (raf || done || reduce || failed) return;
    last = 0;
    lastProgressAt = performance.now();
    if (!cutDone && video.paused) startPlayback();
    raf = requestAnimationFrame(frame);
  };

  const update = () => {
    if (done || reduce || failed) return;
    if (onScreen && !document.hidden) {
      run();
    } else {
      stop();
      if (!cutDone && !video.paused) {
        try { video.pause(); } catch (_) {}
      }
    }
  };

  if (reduce) {
    mode = 'reduced';
    done = true;
    intro.classList.add('is-reduced');
    try { video.pause(); } catch (_) {}
    clearText();
    root.classList.remove('hero-pending');
  } else if (!startAtIntro) {
    mode = 'hash-skip';
    done = true;
    cutDone = true;
    hideVideo();
    clearText();
    root.classList.remove('hero-pending');
  } else {
    mode = 'video';
    video.muted = true;
    video.playsInline = true;
    video.loop = false;
    hideText();
    root.classList.remove('hero-pending');

    video.addEventListener('error', onFail, { once: true });
    const src = video.querySelector('source');
    if (src) src.addEventListener('error', onFail, { once: true });
    video.addEventListener('ended', () => {
      if (!done && !failed) enterCut();
    });

    new ResizeObserver(() => {
      refreshBaseLs();
    }).observe(intro);

    new IntersectionObserver(es => {
      onScreen = es[0].isIntersecting;
      if (!onScreen && !creditsShown) {
        creditsShown = true;
        credits.style.opacity = '';
      }
      update();
    }).observe(intro);

    document.addEventListener('visibilitychange', update);
    update();
  }

  window.__scene = () => ({
    mode,
    t: +t.toFixed(3),
    videoTime: +(video.currentTime || 0).toFixed(3),
    cutDone,
    running: !!raf,
    done,
    reduce,
    failed,
  });
})();
