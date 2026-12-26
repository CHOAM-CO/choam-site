/* CHOAM folio: Us and Philosophy. One WebGL2 canvas behind the page, one more inside the letter, no library.
     loom   two brass threads, then all the others. The others have work running down them, and do not stop
     year   2026 to scale: one tick is one day, so the page itself moves as fast as the year did
     third  the same two threads, and room for one more
     hark   Yeji, asleep. The second line is spoken and she looks up
     dune   culture, where the spice was
     gloss  one gorgeous reflection on a line of type, faked from scratch
     blade  a dawn as thin as an edge
     ship   Project MO, the departure
     call   a boat that has already left. Its lamp answers if you go to call it
     card   black ink on cotton, and a seal pressed by hand
   The pages underneath are ordinary HTML and stay complete without any of this (folio.css, html:not(.gl)). */
(() => {
  'use strict';
  const html = document.documentElement, FILM = window.CHOAM_FILM;
  const canvas = document.querySelector('[data-folio]');
  const plain = () => { html.classList.remove('gl', 'gl-live'); document.querySelectorAll('.card.is-live').forEach(c => c.classList.remove('is-live'));
    document.querySelectorAll('.year, .days li').forEach(e => { e.style.height = e.style.opacity = e.style.pointerEvents = ''; }); placeStill(); };
  const BASE = new URL('.', document.currentScript.src), at = p => new URL(p, BASE).href;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, k) => a + (b - a) * k;
  const ramp = (x, a, b) => clamp((x - a) / (b - a));
  const ease = (x, a, b) => { const k = ramp(x, a, b); return k * k * (3 - 2 * k); };
  const soft = (x, a, b) => { const k = ramp(x, a, b); return k * k * k * (k * (k * 6 - 15) + 10); };
  const damp = (a, b, rate, dt) => mix(a, b, 1 - Math.exp(-rate * dt));
  const glide = (o, to, w, dt) => { const d = o.x - to, e = Math.exp(-w * dt), k = (o.v + w * d) * dt; o.x = to + (d + k) * e; o.v = (o.v - w * k) * e; return o.x; };
  const coarse = matchMedia('(pointer: coarse)').matches, small = matchMedia('(max-width: 767px)');
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const shown = el => el.getClientRects().length > 0;

  /* the seal as a picture, where the canvas is not */
  function placeStill() {
    $$('[data-card]').forEach(card => { const m = $$('[data-seal]', card).find(shown), i = card.querySelector('.card-seal'); if (!m || !i) return;
      const c = card.getBoundingClientRect(), r = m.getBoundingClientRect(), s = sealSize(c.width); i.style.setProperty('--seal', `${s * 1.28}px`); const [x, y] = sealAt(c, r, s); i.style.left = `${x}px`; i.style.top = `${y}px`; });
  }
  /* over the end of the name, as a seal goes. Where the card is too narrow for that, just above it on the right */
  function sealAt(c, r, s) { const x = r.left - c.left + s * .56, y = r.top - c.top + r.height * .48 - s * .06, room = c.width - s * .62; return x <= room ? [x, y] : [room, r.top - c.top - s * .47]; }
  const sealSize = w => (w < 520 ? 78 : clamp(w * .114, 82, 134));
  placeStill(); addEventListener('load', placeStill); addEventListener('resize', placeStill); new MutationObserver(placeStill).observe(html, { attributes: true, attributeFilter: ['lang'] });

  /* changing the language keeps the reader's place. The passages line up one to one, so it is the same passage, as far down it as before,
     and whatever had already been lit stays lit */
  let moved = () => {};
  const passages = () => $$('.folio section > :not(.read), .folio .read > p, .folio .one').filter(shown), lines = () => $$('[data-lit]').filter(shown);
  document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('[data-set-lang], [data-page-lang]')) return;
    const was = html.lang, eye = innerHeight * .4, from = passages(), read = lines().map(l => l.classList.contains('in')); let n = -1, k = 0, past = 0;
    from.forEach((p, i) => { const r = p.getBoundingClientRect(); if (r.height && r.top <= eye) { n = i; k = Math.min(1, (eye - r.top) / r.height); past = Math.max(0, eye - r.bottom); } });
    const o = new MutationObserver(() => { o.disconnect(); if (html.lang === was) return;
      lines().forEach((l, i) => { if (read[i]) l.classList.add('in', 'done'); });
      const p = passages()[n]; if (!p || scrollY < 8) { moved(0); return; } const r = p.getBoundingClientRect(), d = Math.round(r.top + k * r.height + past - eye); if (d) scrollBy({ top: d, behavior: 'instant' }); moved(d); });
    o.observe(html, { attributes: true, attributeFilter: ['lang'] }); }, true);

  if (!html.classList.contains('gl') || !canvas) return;
  if (!FILM) { plain(); return; }
  const { COMMON, FULL, DAWN_F, plates } = FILM;

  /* ================================================================ type: lit once, when it is reached */
  const born = performance.now();
  const lit = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; lit.unobserve(el);
    setTimeout(() => { el.classList.add('in'); setTimeout(() => el.classList.add('done'), 1700 + (parseFloat(el.style.getPropertyValue('--d')) || 0) * 1000); }, Math.max(0, (+el.dataset.wait || 0) - (performance.now() - born))); }), { threshold: .3, rootMargin: '0px 0px -6% 0px' });
  $$('[data-lit]').forEach(el => lit.observe(el));

  /* ================================================================ kit */
  const kit = (cv, opt) => {
    const gl = cv.getContext('webgl2', opt); if (!gl) return null;
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const program = (v, f) => { const p = gl.createProgram(), vs = compile(gl.VERTEX_SHADER, v), fs = compile(gl.FRAGMENT_SHADER, f); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p); return { p, vs, fs, u: null }; };
    const kpar = gl.getExtension('KHR_parallel_shader_compile'), aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const linked = P => !!P && (!!P.u || !kpar || gl.getProgramParameter(P.p, kpar.COMPLETION_STATUS_KHR));
    const ready = P => { if (P.u) return P;
      if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) throw new Error('folio shader: ' + [gl.getShaderInfoLog(P.vs), gl.getShaderInfoLog(P.fs), gl.getProgramInfoLog(P.p)].filter(Boolean).join('\n'));
      P.u = {}; for (let i = 0, n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(P.p, i); P.u[a.name.replace('[0]', '')] = { at: gl.getUniformLocation(P.p, a.name), type: a.type, n: a.size }; } return P; };
    const mkTex = (min, px) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px || [0, 0, 0, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const dark = mkTex(gl.LINEAR), lab = plates(gl), print = c => { const t = mkTex(gl.LINEAR_MIPMAP_LINEAR); load(t, c); gl.generateMipmap(gl.TEXTURE_2D); return t; };
    const use = (P, vals) => { ready(P); gl.useProgram(P.p); let unit = 0; vals.uRes = [cv.width, cv.height];
      for (const k in vals) { const u = P.u[k], v = vals[k]; if (!u) continue;
        switch (u.type) {
          case gl.FLOAT: u.n > 1 ? gl.uniform1fv(u.at, v) : gl.uniform1f(u.at, v); break;
          case gl.FLOAT_VEC2: gl.uniform2fv(u.at, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(u.at, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(u.at, v); break;
          case gl.SAMPLER_2D: if (v && v.rough) v.seen = performance.now(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, (v && v.tex) || dark); gl.uniform1i(u.at, unit++); break;
        } } };
    const load = (t, src) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); };
    const still = (src, flat) => { const S = { tex: null, ok: false, w: 1, h: 1, asked: false };
      S.ask = () => { if (S.asked) return S; S.asked = true;
        lab.fetch(at(src), im => { const t = mkTex(flat ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); load(t, im); if (!flat) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); } if (S.tex) gl.deleteTexture(S.tex); S.tex = t; S.w = im.naturalWidth; S.h = im.naturalHeight; S.ok = true; lab.land(S); });
        return S; }; return flat ? S : lab.rough(S, src, print); };
    const film = (src, loop = true, spare) => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.loop = loop; v.preload = 'none'; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
      const F = { tex: null, ok: false, w: 16, h: 9, video: v, want: false, last: -1, asked: false };
      const put = (s, w, h) => { if (!F.tex) F.tex = mkTex(gl.LINEAR_MIPMAP_LINEAR); load(F.tex, s); gl.generateMipmap(gl.TEXTURE_2D); F.w = w; F.h = h; F.ok = true; lab.land(F); };
      let hung = false; F.poster = () => { if (hung || !spare) return; hung = true; lab.fetch(at(spare), im => { if (!F.ok) put(im, im.naturalWidth, im.naturalHeight); }); }; /* first the still: a phone that will not autoplay keeps it */
      F.ask = () => { if (F.asked) return F; F.asked = true; v.preload = 'auto'; v.src = at(src); v.load(); return F; };
      F.play = on => { if (on === F.want) return; F.want = on; if (on) { F.ask(); if (!loop) { try { v.currentTime = 0; } catch (e) { /* not loaded yet */ } } const p = v.play(); if (p) p.catch(() => { if (F.want) { F.want = false; F.poster(); } }); } else v.pause(); };
      F.tick = now => { if (v.readyState < 2 || v.seeking || now - F.last < 30 || (v.paused && F.ok)) return; F.last = now; try { put(v, v.videoWidth, v.videoHeight); } catch (e) { /* frame not ready */ } };
      return spare ? lab.rough(F, spare, print) : F; };
    const empty = gl.createVertexArray();
    const full = () => { gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const strips = (verts, n) => { gl.bindVertexArray(empty); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, verts, n); };
    return { gl, program, linked, use, still, film, full, strips, mkTex, tick: lab.tick };
  };

  /* ================================================================ GLSL */
  const SEG = 40;
  /* threads: no buffers, everything from the vertex and instance numbers */
  const LOOM_V = COMMON + `
  uniform float uN, uPx, uK, uIn, uTwo, uClip, uThird, uGo; uniform vec4 uBox[3]; uniform vec3 uHand; out float vA; out float vL; out vec4 vK; out float vS; out float vY;
  void main(){
    float i = float(gl_InstanceID), t = float(gl_VertexID>>1)/${SEG}.; float side = float(gl_VertexID&1)*2.-1.;
    vec2 R = uRes/uPx; vec4 h = vec4(hash(vec2(i,1.7)), hash(vec2(i,5.3)), hash(vec2(i,9.1)), hash(vec2(i,13.9)));
    float hm = i - (uN-3.); bool man = hm >= 0.; /* the last three: two people, and an empty place */
    float m = clamp(hm, 0., 2.); float near = man ? 0. : smoothstep(.88, 1., h.y);
    float gap = R.x > 767. ? max(R.x*.052, 44.) : R.x*.14, x0 = man ? R.x*(R.x > 767. ? .70 : .60) + m*gap : (i + .5 + (h.x-.5)*1.5)/(uN-3.)*R.x*1.08 - R.x*.04;
    vec4 b = man ? (m < .5 ? uBox[0] : uBox[1]) : uBox[2];
    float x1 = man ? b.x + .5 : mix(b.x, b.y, fract(h.x*7.13 + i*.61803));
    float k = clamp(uK*1.5 - (man ? .0 : h.z*.5), 0., 1.); k = k*k*(3.-2.*k);
    float ya = mix(-30., max(-30., uClip > .5 ? b.z : -30.), k), yb = mix(R.y+30., b.w - (man ? 0. : h.w*h.w*46.), k);
    float drop = man ? smoothstep(0.,1.,clamp(uTwo*1.35 - m*.35,0.,1.)) : smoothstep(0.,1.,clamp(uIn*2.1 - h.z*1.1, 0., 1.)); if(m > 1.5) drop = 1.;
    float yt = mix(ya, yb, t*drop), x = mix(x0, x1, k);
    float tt = (yt-ya)/max(yb-ya,1.), taut = sin(PI*clamp(tt,0.,1.));
    x += taut*(1.-k)*(sin(uT*(1.3+h.x*1.8)+h.y*40.)*(.5+near*3.) + (man ? 0. : sin(uT*9.+h.z*50.)*.35));
    x += k*tt*tt*(sin(uT*.55 + h.x*2.2 + m)*(man ? 1.6 : 5.) + sin(uT*1.1+h.y*9.)*(man ? .4 : 2.));
    /* fingers through the strings */
    float dx = x - uHand.x, dy = yt - uHand.y; x += uHand.z*sign(dx+.001)*exp(-dx*dx/5200.)*exp(-dy*dy/60000.)*(man ? 5. : 15.)*mix(taut, .3+tt, k);
    float w = man ? 11. : mix(1.6, 7., near); vA = side*w; vL = tt; vK = h; vS = man ? 1.+m : 0.; vY = yt; if(!man) vK.y = near;
    gl_Position = vec4((x + side*w)/R.x*2.-1., 1.-yt/R.y*2., 0., 1.); }`;
  const LOOM_F = COMMON + `
  uniform float uPx, uDim, uK, uIn, uThird, uGo, uMask; uniform vec2 uLamp; in float vA; in float vL; in vec4 vK; in float vS; in float vY; out vec4 o;
  void main(){
    vec2 R = uRes/uPx; float d = abs(vA), y = vY; vec2 s = vec2(gl_FragCoord.x/uPx, y); float lamp = exp(-pow((y-uLamp.y)/(R.y*.42),2.));
    if(vS > .5){ /* people: brass, steady */
      float third = step(2.5, vS), core = smoothstep(1.35,.35,d*.92), halo = exp(-d*.62)*.13; float breathe = .92+.08*sin(uT*.8+vS*2.), spec = .72+.55*lamp + .35*pow(.5+.5*sin(y*.021 - uT*.35 + vS*4.),24.);
      vec3 c = vec3(.90,.66,.39)*(core*spec + halo)*breathe;
      if(third > .5){ float p = fract(uT*.085)*1.5-.25, run = exp(-pow((vL-p)*7.,2.)); c = vec3(.90,.66,.39)*(core*(.05 + .85*run) + halo*run*.9)*uThird; }
      o = vec4(c*uDim, 0.); return; }
    float near = vK.y, core = mix(smoothstep(1.05,.12,d), exp(-d*d*.09)*.17, step(.01,near));
    float tw = vn(vec2(y*.013 + vK.x*90., vK.z*70. + uT*.05)), lum0 = (.055 + .20*vK.w*vK.w) * (.45 + 1.1*lamp) * (.55 + 1.5*tw*tw);
    /* work, running down the thread */
    float on = step(.34, vK.z), sp = mix(.05,.17, vK.x), p = fract(uT*sp + vK.w*7.3)*1.24-.12, dp = (vL-p)*R.y; float run = dp < 0. ? exp(dp/mix(46.,150.,vK.w)) : exp(-dp*dp*.05);
    float p2 = fract(uT*sp*1.37 + vK.x*3.1)*1.3-.15, dq = (vL-p2)*R.y; run += (dq < 0. ? exp(dq/38.) : exp(-dq*dq*.05))*step(.72, vK.x);
    vec3 c = vec3(.92,.90,.855)*core*(lum0 + on*run*mix(.55,1.05,vK.w)*uGo);
    c *= mix(1., R.x > 767. ? smoothstep(.0,.42,s.x/R.x)*.86+.14 : smoothstep(1.,.62,y/R.y)*.78+.22, uMask*(1.-uK)); /* where the type sits, the room stays quiet */
    o = vec4(c*uDim, 0.); }`;
  /* a film, a still, or a gold emblem shot on black */
  const SHOW_F = COMMON + `
  uniform sampler2D uTex; uniform float uTexA, uEx, uPx, uLens, uEdge, uZoom, uAdd; uniform vec4 uRect; uniform vec2 uFoc; uniform vec4 uShade; out vec4 o;
  void main(){ vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx, s = (px-uRect.xy)/uRect.zw; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) discard;
    vec2 wv = vec2(sin(uT*6.7)*.0003, sin(uT*5.1+2.)*.0004)*(1.-uAdd); vec2 uv = cover(s, uRect.z/uRect.w, uTexA, uFoc, uZoom)+wv; vec3 c = texture(uTex, uv).rgb;
    if(uAdd < .5){ vec3 wide = mipB(uTex, uv, 5.); c = halation(c, wide); c = mix(c, wide*1.25, smoothstep(.65,0.,uEx)*.8); /* the lamp warms up through the glass */ c *= lens(s, uLens); }
    else { vec2 e = min(s, 1.-s); c = max(c-.012,0.)*smoothstep(0.,.10,min(e.x,e.y)); }
    c *= uEx; vec2 q = px/(uRes/uPx); c *= 1. - uShade.x*(1.-smoothstep(uShade.y, uShade.z, length((q-vec2(0.,1.))*vec2(.92,1.)))); c *= 1.-uEdge*smoothstep(.70,1.,s.y); c *= mix(1., smoothstep(0.,.16,q.y)*.55+.45, 1.-uAdd);
    o = uAdd > .5 ? vec4(c, 0.) : vec4(stock(c, gl_FragCoord.xy, .058*min(uEx,1.)), 1.); }`;
  /* the mark, hot stamped. Only the gold is drawn: the paper is the page */
  const GILD_F = COMMON + `
  uniform sampler2D uFoil; uniform vec4 uE; uniform float uPx, uSt; uniform vec3 uLamp; out vec4 o;
  void main(){ vec2 p = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx, q = (p-uE.xy)/uE.z; if(max(abs(q.x),abs(q.y))>1.) discard;
    vec2 uv = q*.5+.5, d = vec2(1./768.,0.)*1.4; float f = texture(uFoil,uv).r, aa = fwidth(f)*.75+.004; vec2 g = vec2(texture(uFoil,uv+d.xy).r-texture(uFoil,uv-d.xy).r, texture(uFoil,uv+d.yx).r-texture(uFoil,uv-d.yx).r);
    float st = smoothstep(0.,1., uSt*1.7 - (q.x*.35 - q.y*.35 + .5)*.7), foil = smoothstep(.5-aa,.5+aa,f)*st; vec2 R = uRes/uPx;
    vec3 V = normalize(vec3((R*.5-p)/R.y*.55,1.)), Lp = vec3(uLamp.xy-p,uLamp.z); float dist = length(Lp); vec3 L = Lp/dist, H = normalize(L+V); float fall = 1./(1.+pow(dist/(R.y*.8),2.)*1.5);
    float cr = fbm(p*.055)*.9 + fbm(p*.23+9.)*.35; vec3 n = normalize(vec3(g*3.2 + (vec2(cr, fbm(p*.06+71.))-.55)*.20, 1.)); float nh = max(dot(n,H),0.), s1 = pow(nh,18.), s2 = pow(nh,220.);
    float env = mix(.34,.86,.5+.5*sin((n.x*2.1+n.y*1.4)*3.2 + p.x*.0042+p.y*.0061 + uLamp.x*.0016));
    vec3 c = mix(vec3(.20,.115,.045), vec3(.851,.639,.384), clamp(env*.62+s1*fall*1.25,0.,1.)) + vec3(1.,.90,.70)*(s2*1.5+s1*.22)*fall;
    float hot = exp(-pow((uSt*1.7 - (q.x*.35-q.y*.35+.5)*.7 - .55)*5.,2.)); o = vec4((c + vec3(1.,.75,.42)*hot*.9)*foil, 0.); }`;
  /* the tape: one tick is one day */
  const TAPE_F = COMMON + `
  uniform float uPx, uDay, uPitch, uX, uY, uA; uniform float uStops[6]; out vec4 o;
  void main(){ vec2 p = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx; float day = (p.x-uX)/uPitch + uDay, id = floor(day+.5), dx = abs(day-id)*uPitch*uPx, line = clamp(1.-abs(dx), 0., 1.), up = uY-p.y; if(up < -1. || up > 60. || id < 0.) discard;
    float a = 0.; vec3 c = vec3(.922,.898,.855); float e = 0.; for(int i=0;i<6;i++) e = max(e, step(abs(id-uStops[i]), .25)); float past = step(id, uDay+.01);
    /* first of each month stands a little taller. Day 0 is 1 March 2026 */
    float mo = 0.; float M[13] = float[13](0.,31.,61.,92.,122.,153.,184.,214.,245.,275.,306.,337.,365.); for(int i=0;i<13;i++) mo = max(mo, step(abs(id-M[i]),.25));
    float hgt = e > .5 ? 44. : mo > .5 ? 17. : 8.; a = line*step(0.,up)*step(up,hgt)*(e > .5 ? .95 : mix(.30,.62,past)); if(e > .5) c = vec3(.90,.66,.39);
    float nx = abs(p.x-uX)*uPx; float needle = clamp(1.4-nx,0.,1.)*step(-1.,up)*step(up,60.); c = mix(c, vec3(.922,.898,.855), needle); a = max(a, needle);
    a *= smoothstep(uRes.x/uPx, uRes.x/uPx*.80, p.x)*uA; o = vec4(c*a, a); }`;
  const DUNE_F = COMMON + `
  uniform vec4 uRect; uniform float uPx, uU; uniform vec2 uLamp; out vec4 o;
  float ridge(float x, float j){ float n = vn(vec2(x*.62 + j*7.3, j*3.1))*.62 + vn(vec2(x*1.7 - j*2.1, j*5.7))*.25 + vn(vec2(x*4.1 + j, j*1.3))*.055; return 1.-abs(n*2.-1.)*.92; }
  void main(){ vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx, s = (px-uRect.xy)/uRect.zw; float A = uRect.z/uRect.w; vec2 p = vec2(s.x*A, s.y); vec3 c = vec3(0.);
    float haze = exp(-pow((s.y-.30)/.20,2.)); c += vec3(.30,.175,.075)*haze*.34*(.55+.45*smoothstep(1.1,.2,abs(s.x-uLamp.x)));
    for(int i=0;i<7;i++){ float j = float(i), z = j/6.; float sc = mix(2.6,.72,z), sp = mix(.010,.034,z); float x = (p.x-A*.5)*sc + uT*sp + uU*mix(.10,.62,z);
      float base = mix(.30,1.02,pow(z,1.35)) , amp = mix(.075,.40,z); float r = ridge(x,j), y0 = base - r*amp - uU*mix(.0,.05,z); if(p.y < y0-.03) continue;
      float dpt = (p.y-y0)/amp, e = .014, xs = x + dpt*(.34+.30*vn(vec2(x*1.1+j*3., dpt*1.7))) + .05*sin(dpt*7.+j*2.)*dpt; /* the crest line wanders down the face */
      float sl = (ridge(xs+e,j)-ridge(xs-e,j))/(2.*e)*amp;
      /* the slip face drops into shade; the windward side is combed by the wind */
      float wob = vn(vec2(x*2.3, p.y*5.+j))*.9; float face = smoothstep(-.10,.16, sl*1.1 + (vn(vec2(x*3.+dpt*1.4, j*9.))-.5)*.30 - dpt*.10);
      float rip = sin((p.y-y0)*mix(420.,120.,z) + x*mix(26.,9.,z) + wob*9.)*.5+.5; rip = pow(rip, 2.2);
      float lit = face*exp(-dpt*mix(1.6,1.05,z)); float glow = exp(-pow((s.x-uLamp.x)*1.35,2.));
      vec3 sand = mix(vec3(.055,.031,.016), vec3(.72,.46,.22), lit*(.42+.58*glow)); sand *= .72 + .42*rip*face;
      float cr = exp(-pow((p.y-y0)*mix(620.,250.,z),2.)); sand += vec3(1.,.78,.46)*cr*(.20+.55*face)*(.25+.75*glow);
      float g = step(.9965, hash(floor(vec2(x*uRect.w*.55/sc, (p.y-y0)*uRect.w*.55)+j*31.))); sand += vec3(1.,.80,.50)*g*lit*(.5+.5*sin(uT*2.+x*90.))*1.1;
      sand *= mix(.42,1.,smoothstep(0.,.55,z)) * mix(1.,.50,z*z); float cov = smoothstep(y0-.0012, y0+.0012, p.y);
      c = mix(c, sand, cov);
      /* spice off the crest, always the same way */
      float st = vn(vec2(x*5. - uT*.9, (p.y-y0)*60.+j*3.))*vn(vec2(x*17.-uT*2.1, (p.y-y0)*160.)); c += vec3(.95,.62,.30)*st*exp(-pow((p.y-y0+.006)*80.,2.))*(1.-cov*.6)*.55*glow; }
    c *= smoothstep(0.,.18,s.y)*mix(1.,.0,smoothstep(.80,1.,s.y)); c *= 1. - .62*(1.-smoothstep(.10,.85,length((s-vec2(0.,1.))*vec2(1.,1.15))));
    o = vec4(stock(c, gl_FragCoord.xy, .045), 1.); }`;
  /* lacquered type. There is no scene to reflect: the light is drawn where a reflection would have been */
  const GLOSS_F = COMMON + `
  uniform sampler2D uMark; uniform vec4 uRect; uniform float uPx, uU, uIn; uniform vec2 uLamp; out vec4 o;
  void main(){ vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx, s = (px-uRect.xy)/uRect.zw; float A = uRect.z/uRect.w; vec3 c = vec3(0.);
    float m = texture(uMark, s).r; vec2 e = 1.5/uRect.zw; vec2 g1 = vec2(mipB(uMark,s+vec2(e.x,0.),1.).r-mipB(uMark,s-vec2(e.x,0.),1.).r, mipB(uMark,s+vec2(0.,e.y),1.).r-mipB(uMark,s-vec2(0.,e.y),1.).r);
    vec2 e3 = 5./uRect.zw; vec2 g3 = vec2(mipB(uMark,s+vec2(e3.x,0.),3.).r-mipB(uMark,s-vec2(e3.x,0.),3.).r, mipB(uMark,s+vec2(0.,e3.y),3.).r-mipB(uMark,s-vec2(0.,e3.y),3.).r);
    vec3 n = normalize(vec3(-(g1*.75+g3*.50), .80)); vec2 q = vec2((s.x-uLamp.x)*A, s.y-uLamp.y);
    /* one softbox, stretched: the whole trick */
    float diag = q.x*.86 + q.y*.50 + n.x*.26 + n.y*.15; float band = exp(-pow(diag/.150,2.)), wideB = exp(-pow(diag/.62,2.)), kick = exp(-pow((diag+.36)/.026,2.))*.8;
    float rim = pow(clamp(1.-n.z,0.,1.),1.25), top = clamp(-n.y*1.2+.1,0.,1.);
    vec3 body = vec3(.205,.196,.184) + vec3(.16,.15,.135)*top; vec3 l = body + vec3(.92,.86,.76)*(wideB*.26 + rim*.40*(.12+wideB)) + vec3(1.05,.97,.84)*(band*.92 + kick*.42);
    float show = smoothstep(0.,1., uIn*1.6 - s.x*.6); c = l*m*show;
    /* the floor it stands over */
    float bl = mipB(uMark, s, 5.).r; c += vec3(.95,.72,.42)*bl*band*.11*show + vec3(.07,.055,.04)*wideB*(1.-m)*.16*show;
    float wall = q.x*.86 + q.y*.50; c += (1.-m)*vec3(.95,.86,.72)*(exp(-pow(wall/.085,2.))*.050 + exp(-pow(wall/.50,2.))*.030 + exp(-pow((wall+.36)/.020,2.))*.030)*show*smoothstep(1.,.35,s.y)*(.82+.36*vn(vec2(s.x*A*3.,s.y*1.4)+7.)); c *= smoothstep(0.,.05,s.y)*smoothstep(1.,.95,s.y);
    o = vec4(stock(c, gl_FragCoord.xy, .030), 1.); }`;
  const BLADE_F = COMMON + `
  uniform vec4 uRect; uniform float uPx, uU, uIn; uniform vec2 uLamp; out vec4 o;
  void main(){ vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx, s = (px-uRect.xy)/uRect.zw; float A = uRect.z/uRect.w, y0 = .47, dy = (s.y-y0), dpx = dy*uRect.w; vec3 c = vec3(0.);
    float sun = mix(.86,.60,uLamp.x*.35+.3), k = smoothstep(0.,1.,uIn), len = mix(.02,1.35,k); float env = exp(-pow((s.x-sun)/len*1.55,2.)), hot = exp(-pow((s.x-sun)*mix(16.,3.4,k),2.));
    float w = mix(.30,1.15,hot); float edge = exp(-pow(dpx/w,2.)); c += mix(vec3(.95,.55,.26), vec3(1.25,1.12,.96), hot)*edge*(env*.75+hot*1.5)*k;
    float above = step(dy,0.); vec3 sky = mix(vec3(.90,.42,.16), vec3(.16,.22,.38), smoothstep(0.,.26,-dy)); c += above*sky*exp(dy*9.)*(.14+.62*hot)*env*k; c += above*vec3(.10,.14,.24)*exp(dy*3.2)*.42*k;
    float n = vn(vec2((s.x*A)*26./(dy*6.+.05), dy*240. - uT*.5)); c += (1.-above)*vec3(1.,.62,.32)*exp(-dy*8.5)*pow(n,2.4)*(.05+.95*hot)*env*k*.62;
    c += vec3(1.,.74,.46)*exp(-length(vec2((s.x-sun)*A, dy*1.6))*7.)*.30*k; float st = exp(-abs(dy)*210.)*exp(-pow((s.x-sun)*1.5,2.)); c += vec3(.95,.62,.34)*st*.35*k;
    float fl = vn(vec2(s.x*A*2.2+uT*.03, s.y*7.))*vn(vec2(s.x*A*5.-uT*.02, s.y*21.)); c *= .92+.35*fl; c *= smoothstep(0.,.10,s.y)*smoothstep(1.,.80,s.y);
    c *= 1. - .55*(1.-smoothstep(.12,.70,length((s-vec2(0.,1.))*vec2(.95,1.2))));
    o = vec4(stock(c, gl_FragCoord.xy, .040), 1.); }`;
  const SHIP_F = COMMON + `
  uniform sampler2D uTex; uniform vec4 uRect; uniform float uPx, uU, uTexA; uniform vec2 uFoc, uPar; out vec4 o;
  void main(){ vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx, s = (px-uRect.xy)/uRect.zw; float A = uRect.z/uRect.w; vec2 uv = cover(s, A, uTexA, uFoc, 1.015+uU*.07) + uPar + vec2(0.,sin(uT*.5)*.0016);
    float sea = smoothstep(.83,.87,uv.y)*smoothstep(.49,.54,uv.x)*(1.-smoothstep(.74,.82,uv.x))*(1.-smoothstep(.96,1.,uv.y)); uv.x += sea*(vn(vec2(uv.x*60., uv.y*420.-uT*1.1))-.5)*.006;
    vec3 c = texture(uTex, uv).rgb, wide = mipB(uTex, uv, 5.); vec2 sd = (uv-vec2(.6567,.1811))*vec2(uTexA,1.); c += vec3(1.,.93,.80)*(.16*exp(-dot(sd,sd)*55.)+.09*exp(-length(sd)*4.5))*(1.+.06*sin(uT*.9));
    vec2 ld = (uv-vec2(.5828,.6085))*vec2(uTexA,1.); c += vec3(1.,.64,.24)*(.32*exp(-dot(ld,ld)*180.)+.08*exp(-length(ld)*12.))*(.84+.16*sin(uT*7.+sin(uT*3.1)*2.));
    vec2 gq = vec2(uv.x*170., uv.y*300.), id = floor(gq), f = fract(gq)-.5; float h = hash(id); c += vec3(1.,.80,.50)*exp(-dot(f,f)*13.)*pow(.5+.5*sin(uT*(1.+h*2.)+h*60.),8.)*step(.6,h)*sea*.55;
    c = halation(c, wide); c = pow(max(c,0.), vec3(1.10)); c *= lens(s,.34); c *= smoothstep(0.,.13,s.y); c *= 1.-smoothstep(.70,1.,s.y); c *= 1. - .80*(1.-smoothstep(.05,.62,length((s-vec2(0.,1.))*vec2(.72,1.05))));
    o = vec4(stock(c, gl_FragCoord.xy, .055), 1.); }`;
  const CALL_F = COMMON + `
  uniform vec4 uRect; uniform float uPx, uU, uAns, uFar; uniform vec2 uLamp; out vec4 o;
  void main(){ vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx, s = (px-uRect.xy)/uRect.zw; float A = uRect.z/uRect.w, hz = .40, dy = s.y-hz; vec3 c = vec3(0.); vec2 q = vec2((s.x-.5)*A, dy);
    float bx = (uLamp.x-.5)*A, bob = sin(uT*.9)*.0016*(1.-uFar*.6), size = mix(1.,.34,uFar), by = -mix(.030,.0085,uFar)+bob; float glow = 1.+uAns*2.4;
    if(dy < 0.){ c += vec3(.030,.040,.062)*exp(dy*5.5) + vec3(.050,.046,.050)*exp(dy*26.); vec2 g = floor(gl_FragCoord.xy/uPx/2.2); float h = hash(g+7.); c += vec3(.75,.80,.95)*step(.9986,h)*(.10+.25*fract(h*7131.))*smoothstep(-.02,-.20,dy)*(.75+.25*sin(uT*1.4+h*500.)); }
    else { float z = 1./(dy+.0035), d = clamp(dy/.60,0.,1.); vec2 w = vec2(q.x*z*.62, z*.62);
      float n1 = vn(vec2(w.x*1.5+uT*.12, w.y*3.4+uT*.55)), n2 = vn(vec2(w.x*3.7-uT*.21, w.y*8.1+uT*.9)), n3 = vn(vec2(w.x*9.+uT*.3, w.y*19.+uT*1.6)); float sl = (n1-.5)*.62+(n2-.5)*.40+(n3-.5)*.24;
      float sky = exp(-abs(sl)*2.5); c += vec3(.024,.032,.048)*sky*(1.-d*.72) + vec3(.030,.034,.040)*pow(n2*n1*1.7,3.)*(1.-d);
      /* the lamp's road on the water: it still reaches the shore */
      float spread = mix(.004,.092,d)*mix(1.25,.72,uFar); float off = q.x-bx + sl*spread*2.6; float road = exp(-off*off/(spread*spread*.55)); float cut = smoothstep(.40,.72, n2*.55+n3*.62);
      c += vec3(1.,.60,.26)*road*cut*mix(1.35,.20,pow(d,.62))*glow*mix(1.,.62,uFar)*smoothstep(1.,.55,d); c += vec3(1.,.55,.22)*exp(-pow((q.x-bx)*6.,2.))*exp(-dy*16.)*.10*glow; }
    vec2 l = vec2(q.x-bx, dy-by); float r = length(l); float fl = .94+.06*sin(uT*8.3+sin(uT*3.7)*2.); c += vec3(1.,.84,.58)*smoothstep(.0052*size,.0018*size,r)*1.5*fl;
    c += vec3(1.,.60,.27)*(exp(-r*r/(size*size*.00045))*.75 + exp(-r/(size*.034))*.42 + exp(-r/(.16*glow))*.045)*fl*glow;
    /* hull and mast, a shape rather than a drawing */
    vec2 b = l/(size*.030); float hull = smoothstep(1.,.9, length(vec2(b.x*.42, (b.y-1.02)*2.6)))*step(.72,b.y), mast = smoothstep(.09,.03,abs(b.x+.55))*step(-1.7,b.y)*step(b.y,.9); c *= 1.-max(hull,mast*.85)*.93*step(dy, .012);
    c *= smoothstep(0.,.12,s.y)*smoothstep(1.,.90,s.y); o = vec4(stock(c, gl_FragCoord.xy, .038), 1.); }`;

  /* cotton, ink, and a square of carved stone */
  const CARD_F = COMMON + `
  uniform sampler2D uSeal, uDie; uniform float uPx, uSize, uAng, uInk, uWet, uZ, uOn; uniform vec2 uC, uDieC, uWay; uniform vec3 uLamp; uniform float uDieR; out vec4 o;
  float strand(vec2 p, float a, float f){ float c = cos(a), s = sin(a); vec2 q = mat2(c,s,-s,c)*p; q.y += (vn(q*vec2(.010,.03)*f)-.5)*46.; float n = vn(q*vec2(.012,.20)*f + a*31.); return pow(1.-abs(n*2.-1.), 26.); }
  float cloth(vec2 p){ return fbm(p*.42)*.62 + fbm(p*vec2(.07,.30)+9.)*.30 + (strand(p,.4,1.)+strand(p,2.1,.8))*.085; }
  float box(vec2 q, float h, float r){ vec2 d = abs(q)-h+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
  void main(){ vec2 R = uRes/uPx, p = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx; float e = .8;
    float h = cloth(p), hx = cloth(p+vec2(e,0.)), hy = cloth(p+vec2(0.,e)); vec2 g = vec2(h-hx, h-hy)*.92;
    /* the mark, pressed without ink */
    vec2 dq = (p-uDieC)/uDieR*.5+.5; if(all(greaterThan(dq,vec2(0.))) && all(lessThan(dq,vec2(1.)))){ float t = 1.6/768.; vec2 dg = vec2(texture(uDie,dq+vec2(t,0.)).r-texture(uDie,dq-vec2(t,0.)).r, texture(uDie,dq+vec2(0.,t)).r-texture(uDie,dq-vec2(0.,t)).r); float in0 = smoothstep(.45,.6,texture(uDie,dq).r); g += dg*2.0; g *= 1.-in0*.45; }
    /* the seal */
    float ca = cos(uAng), sa = sin(uAng); vec2 q = mat2(ca,sa,-sa,ca)*(p-uC)/uSize, uv = q*.79+.5; float f = 0., ink = 0., rim = 0., thick = 0.; vec2 ig = vec2(0.);
    bool on = max(abs(uv.x-.5),abs(uv.y-.5)) < .5;
    if(on){ float t = 1.2/512.; f = texture(uSeal,uv).r; vec2 fg = vec2(texture(uSeal,uv+vec2(t,0.)).r-texture(uSeal,uv-vec2(t,0.)).r, texture(uSeal,uv+vec2(0.,t)).r-texture(uSeal,uv-vec2(0.,t)).r);
      float ed = (vn(p*1.5)-.5)*.050 + (h-.5)*.09, inside = smoothstep(.485,.53, f+ed);
      float press = .80 + .30*vn(q*1.7+3.) - .34*smoothstep(.10,.75, q.x*.80 - q.y*.62) + .10*q.y; float grit = vn(p*.95)*.55 + vn(p*2.1+7.)*.45;
      float touch = smoothstep(.17,.43, press*.62 + (h-.46)*1.25 + (grit-.5)*.60); ink = inside*touch; rim = smoothstep(.47,.53,f)*(1.-smoothstep(.55,.70,f));
      thick = ink*(.42 + .42*vn(p*.16+5.) + .30*(grit-.4)) + ink*rim*.40; ig = fg*(1.6+1.2*rim) + vec2(vn(p*.8+vec2(e,0.))-vn(p*.8), vn(p*.8+vec2(0.,e))-vn(p*.8))*.55;
      g += uInk*(fg*.95*smoothstep(.30,.5,f)*(1.-ink) ); }
    vec3 n = normalize(vec3(g, 1.)), V = vec3(0.,0.,1.), Lp = vec3(uLamp.xy-p, uLamp.z); float dist = length(Lp); vec3 L = Lp/dist, H = normalize(L+V); float raw = dot(n,L)/max(L.z,.30), fall = 1./(1.+pow(dist/(max(R.x,R.y*1.25)*.78),2.)*.90);
    vec3 paper = vec3(.965,.935,.880)*(.955+.09*h); float li = mix(.40,1.20,fall)*mix(1.,raw,.80); vec3 c = paper*li;
    if(on && uInk > .001){ vec3 thin = vec3(.835,.345,.255), deep = vec3(.655,.140,.085); vec3 k = mix(thin, deep, clamp(thick*1.15,0.,1.)); float oil = smoothstep(.36,.49,f)*(1.-ink); c *= mix(vec3(1.), vec3(.985,.955,.905), oil*uInk*.8);
      vec3 ni = normalize(vec3(ig*(.6+uWet*1.2) + g*.35, 1.)); vec3 lit = k*li*mix(1., dot(ni,L)/max(L.z,.3), .45); float sp = pow(max(dot(ni,H),0.), mix(24.,130.,uWet))*ink*(.05+uWet*.62)*fall; c = mix(c, lit, ink*.965*uInk); c += vec3(1.,.90,.80)*sp*uInk;
      }
    /* stone coming down: first its shadow, then itself */
    if(uOn > .5){ vec2 ld = normalize(uC-uLamp.xy+vec2(.01)); float z = uZ, near = min(z*3.,1.), half0 = uSize*.655; vec2 way = uWay*z, so = p-uC-way-ld*(z*uSize*1.5); vec2 sq = mat2(ca,sa,-sa,ca)*so; float bl = 1.2+uSize*near*.42; float sh = 1.-smoothstep(-bl*.75, bl, box(sq, half0*(1.+near*.06), 5.)); c *= 1.-sh*mix(.90,.30,smoothstep(0.,1.,near));
      float an = uAng+z*.34, c2 = cos(an), s2 = sin(an); vec2 bq = mat2(c2,s2,-s2,c2)*(p-uC-way); float sc = half0*(1.+near*.16+z*.40), sd = box(bq, sc, 5.); float cov = 1.-smoothstep(-.7,.7+near*2.5,sd);
      vec2 u = bq/sc; float bev = smoothstep(-6.5,-1.,sd); vec3 st = vec3(.030,.027,.025) + vec3(.13,.115,.098)*pow(max(0.,1.-length(u-vec2(-.55,-.62))*.72),2.)*fall*2.2 + vec3(.022)*fbm(bq*.05+3.); st += vec3(.85,.62,.36)*bev*(.14+.80*max(0.,-u.y*.55-u.x*.55))*fall; c = mix(c, st, cov); }
    vec2 ed = min(p, R-p); c *= mix(.80,1.,smoothstep(0.,1.4,min(ed.x,ed.y))); c += vec3(.12,.11,.09)*smoothstep(1.4,.4,p.y);
    o = vec4(stock(c, gl_FragCoord.xy, .016), 1.); }`;

  /* ================================================================ stage */
  const main = kit(canvas, { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!main) { plain(); return; }
  const { gl, use, full } = main, P = {}, prog = (n, v, f) => (P[n] || (P[n] = main.program(v, f)));
  const scenes = $$('[data-scene]').map(el => ({ el, name: el.dataset.scene, t0: -1, m: {} }));
  const has = n => scenes.some(s => s.name === n);
  let T = 0, W = 1, H = 1, dpr = 1, scale = 1, prev = 0, raf = 0, alive = false, slow = 0, count = 0, crawl = 0, wasClear = false, ahead = false;
  const head = { x: scrollY, v: 0 }, hand = { x: .5, y: .42, sx: .5, sy: .42, seen: false, near: 0 }, lamp = { x: .5, y: .4 };
  const blend = on => { if (on) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND); };
  const cut = (x, y, w, h) => { gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(x * dpr), Math.round((H - y - h) * dpr), Math.ceil(w * dpr), Math.ceil(h * dpr)); };

  /* the same scene in another language is the same scene: nobody falls asleep again, no lamp starts over */
  moved = d => { head.x += d; const live = {}; scenes.forEach(s => { if (s.on || !live[s.name]) if (s.t0 >= 0) live[s.name] = s; }); scenes.forEach(s => { const o = live[s.name]; if (o && o !== s) { s.t0 = o.t0; s.lit = o.lit; s.seen = o.seen; } }); };

  /* ---------- hand ---------- */
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; hand.x = e.clientX / W; hand.y = e.clientY / H; hand.seen = true; }, { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; hand.x = t.clientX / W; hand.y = t.clientY / H; hand.seen = true; hand.near = 1; }, { passive: true });

  /* ---------- threads ---------- */
  const threads = () => (small.matches ? 150 : 330) + 3;
  const loom = (o) => { const n = threads(); blend(true); use(prog('loom', LOOM_V, LOOM_F), Object.assign({ uT: T, uN: n, uPx: dpr, uK: 0, uIn: 1, uTwo: 1, uClip: small.matches ? 1 : 0, uThird: 0, uGo: 1, uDim: 1, uMask: 1,
      uBox: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], uHand: [hand.sx * W, hand.sy * H, coarse ? 0 : hand.seen ? 1 : 0], uLamp: [hand.sx * W, hand.sy * H] }, o)); main.strips((SEG + 1) * 2, n); blend(false); };

  /* ---------- the year ---------- */
  const DAY0 = Date.UTC(2026, 2, 1), DAY = 864e5, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const tag = () => (html.lang === 'ko' || html.lang === 'ja' ? html.lang : 'en');
  const dayText = n => { const d = new Date(DAY0 + n * DAY), m = d.getUTCMonth(), k = d.getUTCDate(), l = tag(); return l === 'ko' ? `${m + 1}월 ${k}일` : l === 'ja' ? `${m + 1}月${k}日` : `${MON[m]} ${k}`; };
  let held = false; addEventListener('pointerdown', () => { held = true; }, { passive: true }); ['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, () => { held = false; }, { passive: true })); /* a press that has begun is allowed to finish */
  const year = (() => { const el = document.querySelector('.year'); if (!el) return null;
    const lis = $$('li[data-day]', el), stops = lis.map(li => Math.round((Date.parse(li.dataset.day + 'T00:00:00Z') - DAY0) / DAY));
    const STAY = [.62, .92, .72, .92, 1.55, 1.75], PER = .0086; /* screens per day: the same all the way */
    const marks = []; let at0 = 0; stops.forEach((d, i) => { if (i) at0 += (d - stops[i - 1]) * PER; marks.push({ d, a: at0, b: at0 + STAY[i] }); at0 += STAY[i]; });
    el.style.height = `calc(var(--lh) * ${(at0 + 1).toFixed(3)})`;
    const dayAt = u => { for (let i = 0; i < marks.length; i++) { if (u < marks[i].a) return marks[i].d - (marks[i].a - u) / PER; if (u <= marks[i].b) return marks[i].d; } return marks[marks.length - 1].d; };
    const size = small.matches ? 'mobile' : 'desktop', game = n => main.film(`assets/v2/${n}-${size}.mp4`, true, `assets/v2/${n}-${size}.webp`);
    return { el, lis, stops, marks, dayAt, end: at0, day: -1, y: el.querySelector('.run-y'), d: el.querySelector('.run-d'), last: '',
      book: main.film('assets/scheherazade-book-20261217.mp4', false, 'assets/scheherazade-book-poster-20261217.webp'), tree: main.film('assets/602-emblem-20261217.mp4', false, 'assets/602-emblem-poster-20261217.webp'), foil: main.still('assets/v2/foil-choam.webp', true),
      doze: game('doze'), inn: game('ryokan') }; })();
  const YEAR = (s, r, now) => {
    const Y = year, u = clamp((head.x - (r.top + scrollY)) / H, -1, Y.end + 1), n = Math.max(0, Math.round(Y.dayAt(Math.max(u, 0)))), last = Y.marks.length - 1;
    const label = Y.lis[last].querySelector('.when-d'), done = u >= Y.marks[last].a - .004, txt = done ? $$('span', label).find(shown)?.textContent || label.textContent : dayText(Math.min(n, Y.stops[last] - 1)), yr = done ? '2027' : '2026';
    if (txt + yr !== Y.last) { Y.last = txt + yr; Y.y.textContent = yr; Y.d.textContent = txt; }
    /* how brightly each stop is lit: up as its day comes, out as the days start running again */
    const on = Y.marks.map((m, i) => ease(u, m.a - .07, m.a + .10) * (i === last ? 1 : 1 - ease(u, m.b - .02, m.b + .20)));
    Y.lis.forEach((li, i) => { const m = Y.marks[i], from = i ? m.a - .02 : -.34, k = Math.round(ramp(u, from, from + .32) * 100) / 100, /* the first day comes in with the page, so its line is lit by the time the page stops */ o = Math.round((i === last ? 1 - ease(u, Y.end + .25, Y.end + .7) : 1 - ease(u, m.b - .04, m.b + .05)) * (u > from ? 1 : 0) * 100) / 100;
      if (li._o !== o || li._k !== k) { li._o = o; li._k = k; li.style.opacity = o; li.style.setProperty('--k', k); li.classList.toggle('is-lit', k >= 1); }
      const live = o > .05; if (live !== li._live && (live || !held)) { li._live = live; li.style.pointerEvents = live ? '' : 'none'; } });
    const wide = W > 767, sit = wide ? { x: W * .772, y: H * .46, r: Math.min(H * .56, W * .27) } : { x: W * .5, y: H * .32, r: W * .56 };
    if (u > -.9) { Y.book.ask(); Y.foil.ask(); Y.tree.ask(); } if (u > Y.marks[1].a) { Y.doze.poster(); Y.doze.ask(); } if (u > Y.marks[3].a - .5) { Y.inn.poster(); Y.inn.ask(); }
    Y.book.play(on[1] > .02); Y.tree.play(on[3] > .02); Y.doze.play(on[4] > .01 || on[5] > .01); Y.inn.play(on[5] > .01);
    if (on[0] > .003) loom({ uIn: ease(u, -.75, .25), uTwo: 1, uDim: on[0], uMask: .9 });
    const shade = wide ? [.93, .30, .92, 0] : [.94, .42, 1.06, 0];
    const show = (f, rect, ex, o) => { if (!f.tex || ex < .003) return; const add = o && o.add; if (add || ex < 1) blend(true); use(prog('show', FULL, SHOW_F), { uT: T, uTex: f, uTexA: f.w / f.h, uRect: rect, uEx: ex, uPx: dpr, uFoc: (o && o.foc) || [.5, .5], uLens: .34, uEdge: 0, uZoom: (o && o.zoom) || 1.02, uAdd: add ? 1 : 0, uShade: (o && o.shade) || [0, 0, 1, 0] }); full(); blend(false); };
    /* the two games, then the two together */
    if (on[4] > .003 || on[5] > .003) { Y.doze.tick(now); const k = soft(u, Y.marks[5].a - .10, Y.marks[5].a + .42), ex = Math.max(on[4], on[5]) * (1 + .5 * Math.exp(-Math.pow((u - Y.marks[4].a - .02) / .05, 2)));
      if (wide) { const w = mix(W, W / 2 - .5, k); show(Y.doze, [0, 0, w, H], ex, { shade, foc: [mix(.5, .56, k), .5], zoom: mix(1.10, 1.02, on[4]) }); if (k > .001) { Y.inn.tick(now); show(Y.inn, [w + 1, 0, W - w - 1, H], on[5], { foc: [.46, .5], zoom: mix(1.14, 1.02, k) }); } }
      else { const h = mix(H, H * .36, k); show(Y.doze, [0, 0, W, h], ex, { shade: k > .5 ? [0, 0, 1, 0] : shade, foc: [.5, mix(.5, .40, k)] }); if (k > .001) { Y.inn.tick(now); show(Y.inn, [0, h + 1, W, H - h - 1], on[5], { foc: [.5, .5], shade: [.95, .42, 1.05, 0] }); } } }
    const gold = (f, i) => { if (on[i] < .003) return; f.tick(now); const w = sit.r * 2 * 16 / 9 * .95, h = w * 9 / 16; show(f, [sit.x - w / 2, sit.y - h / 2, w, h], on[i] * 1.04, { add: true, zoom: 1 }); };
    gold(Y.book, 1); gold(Y.tree, 3);
    if (on[2] > .003 && Y.foil.ok) { blend(true); use(prog('gild', FULL, GILD_F), { uT: T, uFoil: Y.foil, uE: [sit.x, sit.y, sit.r * .56, 0], uPx: dpr, uSt: clamp(ramp(u, Y.marks[2].a - .06, Y.marks[2].a + .34)) * on[2], uLamp: [lamp.x * W, lamp.y * H, H * .34] }); full(); blend(false); }
    blend(true); use(prog('tape', FULL, TAPE_F), { uT: T, uPx: dpr, uDay: u < 0 ? u / .0086 * .12 : Y.dayAt(u), uPitch: wide ? 8.6 : 6, uX: parseFloat(getComputedStyle(Y.y.parentNode).left) + .5, uY: H - (wide ? 30 : 26) - Math.max(0, H - innerHeight), uA: ease(u, -.5, 0) * (1 - ease(u, Y.end + .1, Y.end + .6)), uStops: Y.stops }); full(); blend(false);
  };

  /* ---------- eyes ---------- */
  const eyes = { open: 0, next: 4, t: -1 }, tex = {};
  const HARK = (s, r) => {
    const t = s.t, wide = W / H > .9, up = soft(t, 1.9, 4.1), A = W / H;
    /* line one is said in the dark. Line two, and she has heard you */
    let o = t < 2.7 ? 0 : t < 3.08 ? .34 * soft(t, 2.7, 3.08) : t < 3.32 ? mix(.34, .22, soft(t, 3.08, 3.32)) : t < 3.95 ? mix(.22, 1, soft(t, 3.36, 3.92)) : 1;
    if (t > 4) { if (t > eyes.next) { const b = t - eyes.next; o = b < .09 ? 1 - ramp(b, 0, .09) : soft(b, .12, .34); if (b > .35) { eyes.next = t + 2.8 + Math.random() * 3.6; o = 1; } } else if (eyes.next > t + 7) eyes.next = t + 3; }
    const u = -r.top / H, fz = wide ? Math.min(.315, .52 / A) : .40, cx = wide ? .43 - .185 * fz * A / (1536 / 2736) : .43, cy = wide ? .520 : .548 + .02;
    const par = [(hand.sx - .5) * -.016, (hand.sy - .5) * -.010 + u * .012];
    use(prog('dawn', FULL, DAWN_F), { uT: T, uTex: tex.dawn, uEyes: tex.eyes, uMaps: tex.map, uF: [cx, cy + u * .03, fz * (1.05 - .05 * up)], uPar: par, uOpen: tex.eyes.ok ? o : 0, uBreath: Math.sin(T * 1.35) * .6 + Math.sin(T * 1.35 - .7) * .4, uFace: 1, uLid: 0, uP: 0, uTexA: 1536 / 2736, uDark: tex.dawn.tex ? 1 - mix(.10 * ease(t, .2, 1.6), 1, up) * (1 - .9 * ease(u, .25, .95)) : 1, uSide: wide ? [.17, .62, 0, 1] : [.16, .60, 1, 1] }); full();
  };

  /* ---------- a heading, traced where it sits ---------- */
  const trace = s => { const h2 = s.el.querySelector('.chap'), r0 = s.el.getBoundingClientRect(), k = Math.min(dpr, 2048 / r0.width), key = [r0.width, r0.height, k].join(); if (s.m.key === key || !document.fonts || document.fonts.status !== 'loaded') return; s.m.key = key;
    const c = document.createElement('canvas'), g = c.getContext('2d'), cs = getComputedStyle(h2); c.width = Math.round(r0.width * k); c.height = Math.round(r0.height * k); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.fillStyle = '#fff'; g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing;
    const node = h2.firstChild, tx = node.data, m = g.measureText('H'), re = /\S+/g; let w; while ((w = re.exec(tx))) { const a = document.createRange(); a.setStart(node, w.index); a.setEnd(node, w.index + w[0].length); const q = a.getBoundingClientRect(), as = m.fontBoundingBoxAscent, ds = m.fontBoundingBoxDescent; g.fillText(w[0], q.left - r0.left, q.top - r0.top + (q.height - as - ds) / 2 + as); }
    if (!s.m.tex) s.m.tex = main.mkTex(gl.LINEAR_MIPMAP_LINEAR); gl.bindTexture(gl.TEXTURE_2D, s.m.tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); };

  /* ---------- calling ---------- */
  let calling = 0, answer = 0; $$('[data-call]').forEach(a => { ['pointerenter', 'focus'].forEach(e => a.addEventListener(e, () => { calling = 1; })); ['pointerleave', 'blur'].forEach(e => a.addEventListener(e, () => { calling = 0; })); });

  const plate = (n, frag, more) => (s, r) => { use(prog(n, FULL, frag), Object.assign({ uT: T, uRect: [0, r.top, W, r.height], uPx: dpr, uU: clamp((H - r.top) / (H + r.height)), uIn: s.lit, uLamp: [mix(.62, hand.sx, hand.seen && !coarse ? .8 : 0) + (hand.seen && !coarse ? 0 : .16 * Math.sin(T * .42)), .42] }, more ? more(s, r) : {})); full(); };
  const DRAW = {
    loom: (s, r) => { const cr = s.m.crew || (s.m.crew = s.el.querySelector('.crew')), hs = s.m.h || (s.m.h = $$('.hang', s.el)), c = cr.getBoundingClientRect(), k = small.matches ? ramp(c.top, H * .92, H * .30) : ramp(c.top, H * .95, H * .06);
      const b = hs.map(h => { const q = h.getBoundingClientRect(); return [q.left, q.right, q.top, q.bottom]; });
      if (small.matches) b[0][0] = b[1][0] = b[0][0] + .5;
      loom({ uK: k, uTwo: soft(s.t, .15, 1.5), uIn: soft(s.t, 1.65, 4.4), uGo: ease(s.t, 3.0, 4.6), uBox: b.flat(), uDim: 1 - .75 * ease(-c.bottom + H * .55, 0, H * .5), uMask: 1 }); },
    year: YEAR,
    third: (s, r) => loom({ uIn: 0, uTwo: 1, uThird: s.lit, uDim: ease(r.top, H * .75, H * .10) * ease(r.bottom, H * .10, H * .7) }),
    hark: HARK,
    dune: plate('dune', DUNE_F), gloss: (s, r) => { trace(s); if (s.m.tex) plate('gloss', GLOSS_F, () => ({ uMark: { tex: s.m.tex } }))(s, r); }, blade: plate('blade', BLADE_F),
    ship: plate('ship', SHIP_F, () => ({ uTex: tex.ship.ask(), uTexA: 2048 / 1360, uFoc: [W / H > .9 ? .5 : .60, .16], uPar: [(hand.sx - .5) * -.008, (hand.sy - .5) * -.006] })),
    call: plate('call', CALL_F, (s, r) => ({ uAns: answer, uFar: ease(H - r.top, H * .35, H * 1.1) * .55 + .45 * (1 - Math.exp(-(s.seen || 0) / 26)), uLamp: [W / H > .9 ? .72 : .64, .4] }))
  };
  const reads = $$('.read p');
  if (has('hark')) { tex.dawn = main.still('assets/v2/dawn-asleep.webp').ask(); tex.eyes = main.still('assets/v2/dawn-eyes.webp', true).ask(); tex.map = main.still('assets/v2/dawn-maps.webp', true).ask(); tex.ship = main.still('assets/gallery/mo-departure.webp?v=20261224d'); }
  const first = has('hark') ? ['dawn', FULL, DAWN_F] : ['loom', LOOM_V, LOOM_F]; prog(...first);
  const rest = has('hark') ? [['dune', FULL, DUNE_F], ['gloss', FULL, GLOSS_F], ['blade', FULL, BLADE_F], ['ship', FULL, SHIP_F], ['call', FULL, CALL_F]] : [['show', FULL, SHOW_F], ['gild', FULL, GILD_F], ['tape', FULL, TAPE_F]];

  const measure = () => { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio || 1, coarse ? 2 : 1.75) * scale; dpr = Math.min(dpr, Math.sqrt((coarse ? 2.1e6 : 4.2e6) / (W * H))); const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } dpr = w / W; };
  const frame = now => {
    raf = requestAnimationFrame(step); const raw = (now - (prev || now)) / 1000, dt = Math.min(raw, .066); prev = now; T += dt;
    if (alive) { crawl = raw > .1 ? crawl + 1 : 0; if (crawl > 5) { cancelAnimationFrame(raf); plain(); return; } }
    if (count++ > 30) { slow = mix(slow, dt, .04); if (slow > .026 && scale > .55 && count > 90) { scale *= dt > .05 ? .62 : .82; count = 0; slow = .016; measure(); } }
    if (Math.abs(scrollY - head.x) > H * 1.6) { head.x = scrollY; head.v = 0; } else glide(head, scrollY, coarse ? 15 : 11, dt);
    hand.sx = damp(hand.sx, hand.x, 6, dt); hand.sy = damp(hand.sy, hand.y, 6, dt); lamp.x = damp(lamp.x, hand.seen && !coarse ? hand.x : .62 + .20 * Math.sin(T * .55), 5, dt); lamp.y = damp(lamp.y, hand.seen && !coarse ? hand.y : .34 + .14 * Math.sin(T * .8 + 1), 5, dt); answer = damp(answer, calling, calling ? 3 : 1.4, dt);
    const on = []; for (const s of scenes) { const r = s.el.getBoundingClientRect(); if (!r.width || r.bottom <= 0 || r.top >= H) { if (s.on) { s.on = false; if (s.name === 'year') [year.book, year.tree, year.doze, year.inn].forEach(f => f.play(false)); } continue; } if (s.t0 < 0) s.t0 = T; s.on = true; s.t = T - s.t0; const half = r.top < H * .62 && r.bottom > H * .25; s.seen = (s.seen || 0) + (half ? dt : 0); s.lit = clamp((s.lit || 0) + (half ? dt / 1.8 : 0)); on.push([s, r]); }
    reads.forEach(p => { const r = p.getBoundingClientRect(); if (!r.height || r.bottom < -80 || r.top > H + 80) return; const d = Math.max(0, r.top - H * .60, H * .26 - r.bottom) / (H * .30), a = Math.round((.92 - .36 * ease(d, 0, 1)) * 50) / 50; if (p._a !== a) { p._a = a; p.style.setProperty('--lamp', a); } });
    if (alive && rest.length && T > .8 && !(count % 14)) prog(...rest.shift());
    if (alive && T > 1.6 && !ahead) { ahead = true; if (tex.ship) tex.ship.ask(); if (year) [year.doze, year.inn].forEach(f => f.poster()); } /* once the first room is standing, the last ones are sent for */
    main.tick();
    if (!on.length) { if (!wasClear) { gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); wasClear = true; } return; }
    wasClear = false; gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); blend(false); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const [s, r] of on) { const a = Math.max(0, r.top), b = Math.min(H, r.bottom); cut(0, a, W, b - a); if (DRAW[s.name]) DRAW[s.name](s, r, now); }
    gl.disable(gl.SCISSOR_TEST);
    if (!alive && (!has('hark') || tex.dawn.tex)) { alive = true; html.classList.add('gl-live'); }
    state.t = T; state.ms = slow * 1000; state.scale = scale; state.head = head.x;
  };
  const state = window.CHOAM_FOLIO = {};
  const guard = f => (...a) => { try { return f(...a); } catch (e) { cancelAnimationFrame(raf); console.warn('CHOAM folio stepped aside:', e.message); plain(); } };
  const step = guard(frame);
  let rz = 0; const later = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { measure(); scenes.forEach(s => { s.m.key = ''; }); }); };
  let lw = innerWidth; addEventListener('resize', () => { if (coarse && innerWidth === lw) return; lw = innerWidth; later(); });
  new MutationObserver(later).observe(html, { attributes: true, attributeFilter: ['lang'] });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); plain(); });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && html.classList.contains('gl')) { prev = 0; raf = requestAnimationFrame(step); } });
  document.addEventListener('focusin', e => { const li = year && e.target.closest && e.target.closest('.days li'); if (li && +li.style.opacity < .5 && e.target.matches(':focus-visible')) { const m = year.marks[year.lis.indexOf(li)]; scrollTo({ top: year.el.getBoundingClientRect().top + scrollY + (m.a + .4) * H }); } });

  /* ================================================================ the letter */
  $$('[data-card]').forEach(card => {
    const cv = card.querySelector('.card-gl'); let K = null, C, seal, die, on = false, r2 = 0, last = 0, t = 0, ink = 0, wet = 0, idle = 0, struck = -1; const L = { x: .2, y: .1, tx: .22, ty: .10 };
    card.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = card.getBoundingClientRect(); L.tx = (e.clientX - r.left) / r.width; L.ty = (e.clientY - r.top) / r.height; idle = 0; wake(); }, { passive: true });
    const aside = () => { card.classList.remove('is-live'); card.classList.add('is-plain'); placeStill(); };
    const start = () => { K = kit(cv, { alpha: false, antialias: false, depth: false }); if (!K) return false; C = K.program(FULL, CARD_F); seal = K.still('assets/v2/seal-field.webp?v=20261224c', true).ask(); die = K.still('assets/v2/foil-choam.webp', true).ask(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(r2); aside(); }); return true; };
    const draw = now => {
      r2 = 0; if (!on || document.hidden) return; const dt = Math.min((now - (last || now)) / 1000, .05); last = now; t += dt; idle += dt;
      const q = card.getBoundingClientRect(), w = q.width, h = q.height, d = Math.min(devicePixelRatio || 1, 2), pw = Math.round(w * d), ph = Math.round(h * d); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      const m = $$('[data-seal]', card).find(shown); if (!m || !K.linked(C) || !seal.ok || !die.ok) { r2 = requestAnimationFrame(safe); return; }
      const mr = m.getBoundingClientRect(), S = sealSize(w), c = sealAt(q, mr, S);
      /* once two thirds of the card is on screen, and the ink of the type has had a moment: down, held, up */
      if (struck < 0 && q.top + h * .72 < innerHeight && q.bottom > h * .4) struck = t + .85;
      const a = struck < 0 ? -1 : t - struck; let z = 1, there = 0;
      if (a >= 0 && a < 2.02) { there = 1; /* carried in, a breath above the paper, down, held, and it comes away a little reluctantly */
        z = a < .62 ? mix(1, .075, soft(a, 0, .62)) : a < .76 ? .075 : a < .84 ? .075 * (1 - Math.pow((a - .76) / .08, 2)) : a < 1.14 ? 0 : a < 1.40 ? .06 * ease(a, 1.14, 1.40) : mix(.06, 1, soft(a, 1.34, 2.02));
        if (a > .84 && !ink) { ink = 1; wet = 1; card.dataset.sealed = ''; card.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 180, easing: 'cubic-bezier(.2,0,.2,1)' }); } }
      if (ink) wet = Math.max(.05, wet - dt / 9); L.x = damp(L.x, L.tx, 4, dt); L.y = damp(L.y, L.ty, 4, dt);
      const g = K.gl; g.viewport(0, 0, pw, ph); const dr = clamp(w * .052, 26, 48), pad = parseFloat(getComputedStyle(card.querySelector('.card-ink')).left);
      K.use(C, { uT: 0, uPx: d, uSeal: seal, uDie: die, uDieC: [pad + dr * .92, pad + dr * .86], uDieR: dr, uC: c, uSize: S, uAng: -.052, uInk: ink, uWet: wet, uZ: z, uOn: there, uWay: [(w - c[0]) + S * 1.1, -(c[1] + S * 1.1)], uLamp: [mix(w * .16, L.x * w, .62), mix(w < h ? h * .42 : -h * .18, L.y * h, w < h ? .3 : .55), Math.max(w, h) * .30] }); K.full();
      if (!card.classList.contains('is-live')) card.classList.add('is-live');
      const still = struck >= 0 && a > 2.1 && wet <= .051 && idle > 2 && Math.abs(L.x - L.tx) + Math.abs(L.y - L.ty) < .002; if (!still) r2 = requestAnimationFrame(safe); };
    const safe = now => { try { draw(now); } catch (e) { console.warn('CHOAM seal stepped aside:', e.message); aside(); } };
    const wake = () => { if (on && !r2 && K) { last = 0; r2 = requestAnimationFrame(safe); } };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !K && !start()) { on = false; aside(); return; } wake(); }, { rootMargin: '40% 0px' }).observe(card);
    new MutationObserver(() => { idle = 0; wake(); }).observe(html, { attributes: true, attributeFilter: ['lang'] }); addEventListener('resize', () => { idle = 0; wake(); }); document.addEventListener('visibilitychange', wake);
  });

  /* ================================================================ go */
  requestAnimationFrame(() => setTimeout(guard(() => { measure(); head.x = scrollY; const wait = guard(() => { if (!main.linked(P[first[0]])) { raf = requestAnimationFrame(wait); return; } prev = 0; step(performance.now()); }); wait(); }), 0));
})();
