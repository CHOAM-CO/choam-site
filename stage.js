/* CHOAM home stage. One WebGL2 canvas, no library.
   Every room is one physical thing standing in for the work it introduces:
     top      the studio reel, projected on silk. The silk parts down the middle with the scroll.
     seonjam  a crane shot down to someone asleep. Hold still and she looks at you. Move and she is asleep again.
              Then your own eyelids close, and the film plays through a swirling 35mm lens: only the spot you look at is sharp.
     ryokan   the inn at noon through a bath window. The glass fogs, a hand wipes it, and the fog behind it is cloud:
              it parts over the real game, running.
     tech     three marks, hot stamped in gold on black paper. The pointer carries the lamp.
     art      five lengths of silk hanging in a dark hall. Scrolling is the draught.
   The page underneath is ordinary HTML with real <video> and <img>. If WebGL2 is missing, lost, or motion is reduced,
   the canvas steps away and that page is what remains. */
(() => {
  'use strict';
  const html = document.documentElement;
  const canvas = document.querySelector('[data-stage]');
  if (!canvas || !html.classList.contains('gl')) return;
  const leave = () => { /* hand the page back to its own <video> and <img>, in the room the reader is standing in */
    const here = [...document.querySelectorAll('.room, .end')].filter(r => r.getBoundingClientRect().top <= innerHeight * .4).pop();
    html.classList.remove('gl', 'gl-live'); document.querySelectorAll('[data-act], .lw').forEach(a => { a.style.opacity = ''; a.style.pointerEvents = ''; a.style.removeProperty('--k'); });
    dispatchEvent(new Event('choam:stage-off')); if (here && scrollY > 4) here.scrollIntoView({ behavior: 'instant' });
  };
  const BASE = new URL('.', document.currentScript.src);
  /* the page paints first, with its own <video>. Only then does the stage ask for the GPU */
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(stage, 0)));

  function stage() {
  if (!window.CHOAM_FILM) { leave(); return; }
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: true, powerPreference: 'high-performance' });
  if (!gl) { leave(); return; }

  const at = p => new URL(p, BASE).href;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, k) => a + (b - a) * k;
  const ramp = (x, a, b) => clamp((x - a) / (b - a));
  const ease = (x, a, b) => { const k = ramp(x, a, b); return k * k * (3 - 2 * k); };
  const soft = (x, a, b) => { const k = ramp(x, a, b); return k * k * k * (k * (k * 6 - 15) + 10); };
  const damp = (a, b, rate, dt) => mix(a, b, 1 - Math.exp(-rate * dt));
  /* critically damped: starts from rest, never overshoots, no corner in the velocity. A camera on a fluid head */
  const glide = (o, to, w, dt) => { const d = o.x - to, e = Math.exp(-w * dt), k = (o.v + w * d) * dt; o.x = to + (d + k) * e; o.v = (o.v - w * k) * e; return o.x; };
  const coarse = matchMedia('(pointer: coarse)').matches;

  /* ================================================================ GLSL */
  const { COMMON, FULL, DAWN_F, plates } = window.CHOAM_FILM; /* film.js: the stock every page is shot on, the eyes, and how a plate arrives */

  /* ---------------------------------------------------------------- silk: the reel, on cloth */
  const SILK_V = COMMON + `
  uniform float uA, uP, uSettle, uHalf; uniform vec4 uG[3]; uniform sampler2D uRip;
  layout(location=0) in vec2 a;
  out vec3 vN; out vec2 vQ; out vec2 vS; out float vF; out float vR; out vec2 vL;
  const float LAP = .004, HALF = .55 + LAP; /* two lengths of one cloth, hung with a hair of overlap: at rest both carry the same surface, so there is no seam to see */
  float rest(vec2 q){
    float h = sin(q.x*4.7 + .9*sin(q.y*2.1 + uT*.21) + uT*.29)*.0135
            + sin(q.x*10.9 - 1.2*sin(q.y*1.6 - uT*.17) - uT*.21)*.0058
            + sin((q.x*.8+q.y)*7.3 - uT*.62)*.0026;
    for(int i=0;i<3;i++){ vec4 g = uG[i]; if(g.z <= 0.) continue;
      vec2 d = vec2(cos(g.w), sin(g.w)); float along = dot(q, d), across = dot(q, vec2(-d.y, d.x));
      float x = along + .10*sin(across*3.1 + g.w*7.) - (uT-g.x)*g.y;
      float env = exp(-x*x*5.5) * g.z * exp(-max(uT-g.x,0.)*.42);
      h += env*(sin(x*15. + across*1.4)*.026 + sin(x*31. - across*3.)*.0055); }
    /* just hung: the whole length is still swinging */
    float sw = q.x*6.1 - uT*3.1 + .9*sin(q.y*2.6 - uT*1.3); h += uSettle*(sin(sw)*.030 + sin(sw*2.1 + q.y*3.)*.008);
    h *= mix(.22, 1., smoothstep(-.06, .55, q.y));
    vec2 r = vec2(q.x/uA, q.y); if(r.x>0. && r.x<1. && r.y>0. && r.y<1.) h += texture(uRip, r).r;
    return h; }
  float along(float x){ return uHalf > 0. ? x : 1.-x; } /* 0 at the parting, 1 at the wings */
  float weft(float t){ return .5 + uHalf*(t*HALF - LAP)/1.10; } /* where on the uncut cloth this thread was: folds run on across the parting until it opens */
  vec4 silk(vec2 s){
    float t = along(s.x), m = weft(t);
    vec2 q = vec2((.5 + uHalf*(t*HALF - LAP))*uA, mix(-.07,1.07,s.y));
    float XL = (silkPart(s.y, uP) - LAP)*uA, XR = uA*(.55 + .33*smoothstep(.66,1.,uP));
    float w0 = HALF*uA, w = max(XR-XL, .085*uA), sl = clamp(-.05*sin(s.y*5.) - .30*pow(1.-clamp(s.y,0.,1.),1.4), 0., 1.), c = clamp(w/w0 - 2.6*sl*sl*(1.-smoothstep(0.,.25,uP)), .05, 1.), R = 1./c; /* a little slack at the hem while it hangs closed */
    float N = 8.5, ph = 2.*PI*(N*m + .30*sin(m*9.4+1.) + .16*sin(m*23.)) + s.y*.9 + .5*sin(s.y*3.+uT*.5) + 1.5*sin(m*7.3+s.y*3.4)*s.y + .7*sin(m*17.+s.y*6.1);
    float q1 = min(sqrt(max(2.*(R*R-1.),0.)), 7.2), A = q1*w/(2.*PI*N*HALF/1.10)*mix(.72,1.12,s.y)*(.70 + .62*vn(vec2(m*7., s.y*1.9+3.)));
    float f = sin(ph), z = A*(f + .24*sin(ph*2.3+s.y*4.6) + .10*sin(ph*4.1-s.y*9.)), x = .5*uA + uHalf*(XL + t*w - A*.42*sin(2.*ph)*smoothstep(1.5,3.2,R));
    float g = smoothstep(1.,1.7,R), k = clamp(uP*1.3,0.,1.);
    float hem = (1.-t)*s.y*s.y; /* both free corners lift as they are drawn */
    float y = q.y - .17*sin(PI*clamp(uP*1.05,0.,1.))*hem;
    z += rest(q)*mix(1., 1.6, sin(PI*k)*step(uP,.99)) + .10*sin(PI*k)*hem;
    return vec4(x, y, z, f); }
  void main(){
    float e = .0022; vec4 p = silk(a), px = silk(a+vec2(e,0.)), py = silk(a+vec2(0.,e*1.6));
    vec3 dx = px.xyz-p.xyz, dy = py.xyz-p.xyz; vN = normalize(cross(dx, dy)); float t = along(a.x);
    vQ = vec2(.5 + uHalf*(t*HALF - LAP), mix(-.07,1.07,a.y)); vS = vec2(weft(t), a.y); vF = p.w;
    vL = vec2(t*HALF, smoothstep(.004, .05, silkPart(a.y, uP))); /* distance from the leading edge, and whether this row has parted yet */
    vR = clamp(length(dx)>0. ? (HALF*uA*e)/max(abs(dx.x),1e-5) : 1., 1., 8.);
    float D = 1.9, w = (D-p.z)/D;
    gl_Position = vec4((p.x/uA-.5)*2., -(p.y-.5)*2., -p.z*.4*w, w); }`;
  const SILK_F = COMMON + `
  uniform float uA, uP, uTexA; uniform vec2 uFoc; uniform sampler2D uFilm, uMark, uBack; uniform vec2 uBackUV[2]; uniform float uCut;
  in vec3 vN; in vec2 vQ; in vec2 vS; in float vF; in float vR; in vec2 vL; out vec4 o;
  void main(){
    vec3 N = normalize(vN); if(N.z < 0.) N = -N; float back = gl_FrontFacing ? 0. : 1.;
    vec2 s = gl_FragCoord.xy/uRes; s.y = 1.-s.y; vec2 sl = N.xy/max(N.z,.12);
    float g = smoothstep(.02, .22, uP), G = smoothstep(1.15, 2.6, vR);
    float cr1 = vn(vec2(vS.x*120.+vS.y*14., vS.y*13.)), cr2 = vn(vec2(vS.x*52.-vS.y*9., vS.y*21.+4.)); sl += vec2((cr1+cr2-1.)*.62, (cr2-.5)*.66)*G; /* the small creases of drawn silk */
    vec2 wv = vec2(sin(uT*7.1)*.00028, sin(uT*5.3+1.)*.00036); /* gate weave */
    vec2 fuv = cover(clamp(vQ,-.04,1.04), uA, uTexA, uFoc, 1.012) + wv - sl*.010*(1.-G);
    vec3 film = texture(uFilm, fuv).rgb, wide = mipB(uFilm, fuv, 4.);
    film = halation(film, wide);
    /* satin: warp threads run down the cloth, so light pulls into long streaks along each fold */
    vec2 key = vec2(-.34,-.20);
    float a1 = exp(-pow((sl.x-key.x)/mix(.19,.50,G),2.) - pow((sl.y-key.y)/mix(.40,.75,G),2.));
    float a2 = exp(-pow((sl.x-key.x)/.55,2.) - pow((sl.y-key.y)/.75,2.));
    float a3 = exp(-pow((sl.x-.62)/.26,2.) - pow((sl.y-.05)/.6,2.));
    vec3 L = normalize(vec3(-.52,-.34,.78)); float raw = dot(normalize(vec3(sl,1.)),L), dif = mix(max(raw,0.)/L.z, (raw+.95)/(L.z+.95), .35+.65*G);
    vec2 th = vec2(vQ.x*uA, vQ.y)*uRes.y; float slub = vn(vec2(th.x*.80, th.y*.012))-.5, grainy = vn(th*vec2(.9,.32)+31.)-.5;
    float weave = slub*.62*(1.-.75*G) + grainy*.55*(1.+.5*G);
    float body = mix(1., dif, mix(.86,.66,G)) * (1.-.14*smoothstep(.2,.9,length(sl)));
    vec3 c = film*body*(1. + weave*.050*(1.+a2*1.4));
    float hot = mix(.52,.15,G)*a1 + mix(.17,.09,G)*(a2-.52*(1.-g)) + .10*a3*(1.-G); hot = max(hot, -.06);
    vec3 sheen = mix(film*1.25 + .10, vec3(1.,.93,.82), mix(.46,.30,G));
    c += sheen*hot*(.80 + weave*.5)*(1.-min(c,1.)*mix(.86,.5,G));
    c *= mix(1., .50, smoothstep(.58, 1.02, s.y)*(1.-g*.6)); /* the projector falls off toward the hem, so the name reads */
    /* the name is woven in, weft over warp: the same light finds it at a different angle */
    vec2 mu = vQ; float m = texture(uMark, mu).r, ms = texture(uMark, mu - vec2(1.3,1.5)/uRes).r;
    float b1 = exp(-pow((sl.x+.02)/.26,2.) - pow((sl.y-.16)/.20,2.));
    c *= 1. - .34*max(ms-m,0.);
    float weft = vn(vec2(th.x*.05, th.y*.85))-.5; vec3 thread = vec3(.975,.945,.89)*mix(1., dif, .42)*(.97 + weft*.16) + vec3(.13,.115,.085)*(b1+a1);
    c = mix(c, thread, m*.955);
    /* gathered: folds swallow their own light, and the dawn behind comes through the single layers */
    float ao = mix(1., .46 + .58*smoothstep(-1.25,.95,vF), G); c = pow(max(c,0.), vec3(1.+(1.-ao)*vec3(.38,.55,.60)))*mix(1.,ao,.62); /* colour deepens in a fold before it darkens */
    c += film*film*vec3(1.05,.88,.66)*G*.16*smoothstep(.3,-.9,vF); /* and glows a little where one layer carries the light */
    vec2 bu = mix(uBackUV[0], uBackUV[1], s); vec3 dawn = mipB(uBack, clamp(bu,0.,1.), 5.);
    float thin = (1.-G*.45)*g; c += dawn*dawn*vec3(1.05,.86,.62)*thin*(.10 + .34*pow(1.-abs(N.z),1.5));
    float hem = 1.-smoothstep(.0,.0045,vL.x); c = mix(c, c*.55 + vec3(.34,.25,.14)*(a2+.25), hem*g*vL.y);
    c += vec3(.95,.72,.42)*.42*exp(-vL.x*70.)*g*vL.y*(.35+a2); /* rim of morning along both leading edges */
    c *= mix(1., .72, back);
    /* pelmet above, lens below */
    c *= mix(.40, 1., smoothstep(-.02, .15, s.y)); c *= lens(s, .24);
    c = c/(1.+max(c-.86,0.)*.6);
    o = vec4(stock(c, gl_FragCoord.xy, .060), 1.); }`;

  /* ---------------------------------------------------------------- dream: 35mm through a swirling old lens */
  const DREAM_F = COMMON + `
  uniform sampler2D uFilm; uniform float uTexA, uLid, uSteam, uWake; uniform vec2 uLook, uFoc; out vec4 o;
  void main(){
    vec2 s = gl_FragCoord.xy/uRes; s.y = 1.-s.y; float A = uRes.x/uRes.y;
    vec2 d = (s-uLook)*vec2(A,1.); float r = length(d), b = smoothstep(.24, .98, r)*mix(1., .35, uWake);
    vec2 wv = vec2(sin(uT*6.7)*.0003, sin(uT*5.1+2.)*.0004);
    vec3 acc = vec3(0.); float wt = 0.; float j = hash(gl_FragCoord.xy + floor(uT*24.)*7.)-.5;
    if(b < .012 && uLid < .02){ acc = textureLod(uFilm, cover(s, A, uTexA, uFoc, 1.03)+wv, 0.).rgb; wt = 1.; }
    else for(int i=0;i<16;i++){ float k = (float(i)+.5+j)/16.*2.-1., an = k*b*.155, rad = 1.+ .018*b*sin(k*9.);
      float cs = cos(an), sn = sin(an); vec2 q = uLook + mat2(cs,sn,-sn,cs)*d*rad/vec2(A,1.);
      float l = b*2.1 + uLid*4.2; vec2 fu = cover(q, A, uTexA, uFoc, 1.03)+wv;
      vec3 t = textureLod(uFilm, fu, l).rgb; t.r = textureLod(uFilm, fu + (fu-.5)*.0035*b, l).r; t.b = textureLod(uFilm, fu - (fu-.5)*.0035*b, l).b;
      float w = .25 + 3.2*pow(lum(t), 3.); acc += t*w; wt += w; }
    vec3 c = acc/wt; vec2 cu = cover(s, A, uTexA, uFoc, 1.03); vec3 wide = mipB(uFilm, cu, 5.);
    c = halation(c, wide); c = mix(c, wide, .06);
    c *= lens(s, .52); c *= mix(1., .62, smoothstep(.62, 1.04, s.y));
    float leak = smoothstep(.35,1.,fbm(vec2(s.y*1.3 - uT*.05, uT*.09)))*smoothstep(.45,0.,s.x); c += vec3(.95,.38,.12)*leak*.16;
    if(uLid > .001){ vec2 l = eyelids(s, uLid); vec3 skin = vec3(.036,.014,.009) + wide*vec3(.44,.145,.062)*.40;
      c = mix(skin + vec3(.72,.30,.13)*l.y*.15*(.4+lum(wide)), c, l.x); }
    if(uSteam > .001){ float m = steamFront(s, uSteam, A); float bd = fbm(vec2(s.x*A*1.7 - uT*.03, s.y*2.1 + uT*.13) + fbm(s*3. - uT*.06)*1.1); vec3 st = mix(vec3(.70,.60,.50), vec3(1.02,.955,.85), smoothstep(.18,.82,bd + (s.x-.5)*.22 + (.5-s.y)*.30)); st = mix(st, st*(.45+wide*1.05), .42); c = mix(c, st, m*.965); }
    o = vec4(stock(c, gl_FragCoord.xy, .066), 1.); }`;

  /* ---------------------------------------------------------------- ryokan: bath glass */
  const RYOKAN_F = COMMON + `
  uniform sampler2D uDay, uMaps, uNight, uWipe, uDrops; uniform float uDayA, uNightA, uFog, uN, uSteam, uDolly, uDim; uniform vec2 uPar, uFoc; out vec4 o;
  float A;
  vec2 dayUV(vec2 s){ vec2 b = cover(s, A, uDayA, uFoc, 1.045 + uDolly*.10), uv = b; float d = texture(uMaps, uv).r;
    for(int i=0;i<3;i++){ uv = b + (d-.42)*(uPar + (s-.5)*uDolly*.030); d = texture(uMaps, uv).r; } return clamp(uv,.001,.999); }
  float turn(vec3 n){ return smoothstep(0., 1., clamp(uN*1.75 - (1.-smoothstep(.10,.62,lum(n)))*.75, 0., 1.)); } /* the light comes through first */
  vec3 sharp(vec2 s){
    vec3 c = vec3(0.);
    if(uN < .999){ vec2 u = dayUV(s); c = texture(uDay, u).rgb; float lamp = texture(uMaps, u).g; c += vec3(1.,.62,.25)*lamp*.11*(.6+.4*sin(uT*3.1+sin(uT*1.7)*2.)); }
    if(uN > .001){ vec3 n = texture(uNight, cover(s, A, uNightA, vec2(.5), 1.03 - uDim*.02)).rgb; c = mix(c, n, turn(n)); }
    return c; }
  vec3 hazy(vec2 s, float l){
    vec3 c = vec3(0.);
    if(uN < .999) c = blur(uDay, cover(s, A, uDayA, uFoc, 1.045+uDolly*.10), l+.8);
    if(uN > .001){ vec3 n = blur(uNight, cover(s, A, uNightA, vec2(.5), 1.03 - uDim*.02), l); c = mix(c, n, turn(n)); }
    return c; }
  void main(){
    vec2 s = gl_FragCoord.xy/uRes; s.y = 1.-s.y; A = uRes.x/uRes.y; vec3 c;
    vec3 wide = hazy(s, 4.6);
    if(uFog > .002){
      vec2 e = vec2(1.5,0.)/vec2(textureSize(uWipe,0)); float w = texture(uWipe, s).r;
      vec2 gw = vec2(texture(uWipe,s+e.xy).r - texture(uWipe,s-e.xy).r, texture(uWipe,s+vec2(0.,e.x*A)).r - texture(uWipe,s-vec2(0.,e.x*A)).r);
      float clear = smoothstep(.22,.62,w), bead = smoothstep(.12,.36,w)*(1.-smoothstep(.42,.72,w));
      float front = smoothstep(0., .55, uFog*1.75 - (1.-s.y)*.42 - fbm(vec2(s.x*A,s.y)*2.4 + vec2(0.,uT*.05))*.58);
      float fog = front*(1.-clear);
      vec4 d = texture(uDrops, s); float da = smoothstep(.42,.62,d.a); vec2 dn = (d.xy/max(d.a,.05)-.5)*2.;
      vec2 n = dn*da*.085 + gw*bead*.16; n.x /= A;
      vec3 through = sharp(clamp(s - n, .002, .998));
      /* condensation: scattered light, plus ten thousand beads too small to name */
      vec2 mp = gl_FragCoord.xy*(1./max(uRes.y/900.,.6)); float m1 = vn(mp*.42), m2 = vn(mp*.19+7.), mic = m1*.55+m2*.45;
      vec3 mist = mix(wide*(1.+.06*uN), mix(vec3(.93,.87,.78), vec3(.80,.84,.85), uN)*(.30+.95*lum(wide)), mix(.34,.42,uN)) + mix(vec3(.035), vec3(.040,.043,.045), uN);
      mist *= .98 + .12*(mic-.5); mist += smoothstep(.88,.97,m1*m2*1.7)*.07*lum(wide);
      c = mix(through, mist, clamp(fog - da, 0., 1.)*.965);
      float sp = pow(clamp(dot(normalize(vec3(dn*1.2,.55)), normalize(vec3(-.45,-.62,.62))),0.,1.), 26.)*da;
      c = mix(c, c*(.62+.55*smoothstep(.8,-.7,dn.y*-1.)), da*.75); c += sp*vec3(1.,.95,.86)*.75;
      c += (max(-gw.y,0.)*.9+max(-gw.x,0.)*.4)*bead*wide*1.4*front;
    } else c = sharp(s);
    c = halation(c, wide);
    /* warm air off the water, always a little */
    vec2 q = vec2(s.x*A*1.4, s.y*1.9 + uT*.075); float air = fbm(q + fbm(q*1.6+uT*.05)*1.3);
    c += mix(vec3(.95,.84,.70), vec3(.78,.82,.84), uN)*smoothstep(.52,.95,air)*mix(.11,.05,uN)*smoothstep(.05,.9,s.y)*(.5+lum(wide));
    float cor = length((s-vec2(.02,1.02))*vec2(min(A,1.25),1.)); c *= lens(s,.34)*mix(mix(.34,.20,uN), 1., smoothstep(.08,mix(.66,.74,uN),cor));
    c *= 1. - .68*uDim; /* the room goes down as the paper comes up over it */
    if(uSteam > .001){ float m = steamFront(s, uSteam, A); float bd = fbm(vec2(s.x*A*1.7 - uT*.03, s.y*2.1 + uT*.13) + fbm(s*3. - uT*.06)*1.1); vec3 st = mix(vec3(.70,.60,.50), vec3(1.02,.955,.85), smoothstep(.18,.82,bd + (s.x-.5)*.22 + (.5-s.y)*.30)); st = mix(st, st*(.45+wide*1.05), .42); c = mix(c, st, m*.965); }
    o = vec4(stock(c, gl_FragCoord.xy, .046), 1.); }`;
  const QUAD_V = `#version 300 es
  layout(location=0) in vec4 aP; layout(location=1) in vec4 aK; uniform float uA; out vec2 vC; out vec4 vK;
  void main(){ vec2 c = vec2(gl_VertexID&1, gl_VertexID>>1)*2.-1.; vC = c; vK = aK; vec2 p = aP.xy + c*vec2(aP.z/uA, aP.w); gl_Position = vec4(p*2.-1., 0., 1.); }`;
  const STAMP_F = `#version 300 es
  precision highp float; in vec2 vC; in vec4 vK; out vec4 o; void main(){ float r = length(vC); o = vec4(smoothstep(1., vK.y, r)*vK.x); }`;
  const DROP_F = `#version 300 es
  precision highp float; in vec2 vC; in vec4 vK; out vec4 o;
  void main(){ vec2 c = vC; c.x *= 1. + .28*smoothstep(-.2,-1.,c.y)*vK.x*-1. + .22*smoothstep(0.,-1.,c.y)*vK.x; float r = length(c); float a = smoothstep(1., .30, r);
    vec2 n = c*sqrt(clamp(r,0.,1.)); o = vec4((n*.5+.5)*a, 0., a); }`;
  const FLAT_F = `#version 300 es
  precision highp float; uniform vec4 uC; out vec4 o; void main(){ o = uC; }`;

  /* ---------------------------------------------------------------- paper: gold foil on black stock */
  const PAPER_F = COMMON + `
  uniform sampler2D uFoil; uniform vec4 uE[3]; uniform float uStamp[3]; uniform vec3 uLamp; uniform float uTop, uBot, uPx; out vec4 o;
  void main(){
    vec2 p = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uPx; /* css px */ vec2 pp = vec2(p.x, p.y-uTop);
    float fib = fbm(pp*vec2(.09,.30))*.5 + fbm(pp*.55+40.)*.5, e = .9;
    float fx = fbm((pp+vec2(e,0.))*vec2(.09,.30))*.5 + fbm((pp+vec2(e,0.))*.55+40.)*.5, fy = fbm((pp+vec2(0.,e))*vec2(.09,.30))*.5 + fbm((pp+vec2(0.,e))*.55+40.)*.5;
    vec3 n = normalize(vec3((fib-fx)*1.15, (fib-fy)*1.15, 1.)); float foil = 0., rim = 0.; vec2 fg = vec2(0.); float edge = 0.;
    for(int i=0;i<3;i++){ vec2 q = (p-uE[i].xy)/uE[i].z; if(abs(q.x)>1. || abs(q.y)>1.) continue;
      vec2 uv = q*.5+.5, d = vec2(1./640.,0.); vec3 ch = vec3(i==0,i==1,i==2);
      float f = dot(texture(uFoil,uv).rgb,ch), gx = dot(texture(uFoil,uv+d.xy).rgb-texture(uFoil,uv-d.xy).rgb,ch), gy = dot(texture(uFoil,uv+d.yx).rgb-texture(uFoil,uv-d.yx).rgb,ch);
      float aa = fwidth(f)*.75+.004; float st = smoothstep(0.,1., uStamp[i]*1.5 - length(q)*.5);
      foil = max(foil, smoothstep(.5-aa,.5+aa,f)*st); fg += vec2(gx,gy)*st; edge = max(edge, smoothstep(.12,.5,f)*st); }
    vec3 V = normalize(vec3((uRes.xy/uPx*.5-p)/ (uRes.y/uPx)*.55, 1.)), Lp = vec3(uLamp.xy-p, uLamp.z); float dist = length(Lp); vec3 L = Lp/dist;
    float fall = 1./(1.+pow(dist/(uRes.y/uPx*.80),2.)*1.7);
    vec3 H = normalize(L+V); vec3 np = normalize(n + vec3(-fg*1.9*(1.-foil),0.)*edge);
    float dif = max(dot(np,L),0.), sh = pow(max(dot(np,H),0.), 22.);
    vec3 c = vec3(.064,.057,.051)*(.42+3.4*dif*fall) + vec3(.34,.265,.185)*sh*fall*.40;
    /* foil: an embossed mirror with the small creases real foil keeps */
    float cr = fbm(pp*.055)*.9 + fbm(pp*.23+9.)*.35; vec3 nf = normalize(vec3(fg*2.6 + (vec2(cr, fbm(pp*.06+71.))-.55)*.20, 1.));
    vec3 Hf = normalize(L+V); float nh = max(dot(nf,Hf),0.); float s1 = pow(nh, 18.), s2 = pow(nh, 220.);
    float env = .5+.5*sin((nf.x*2.1+nf.y*1.4)*3.2 + (p.x*.0022+pp.y*.0031) + uLamp.x*.0016); env = mix(.34,.86,env);
    vec3 gold = mix(vec3(.20,.115,.045), vec3(.851,.639,.384), clamp(env*.62 + s1*fall*1.25,0.,1.)) + vec3(1.,.90,.70)*(s2*1.5+s1*.22)*fall;
    c = mix(c, gold, foil);
    float up = smoothstep(0.,1.6,p.y-uTop); c += vec3(.62,.52,.40)*(1.-smoothstep(.4,1.9,abs(p.y-uTop-1.)))*.55*(.4+fall); /* the cut edge of the sheet */
    c *= 1. - .85*smoothstep(uBot-120., uBot, p.y);
    o = vec4(stock(c, gl_FragCoord.xy, .020), 1.); }`;

  /* ---------------------------------------------------------------- hall: five lengths of silk */
  const HANG_V = COMMON + `
  uniform float uA, uCam, uWind, uSeed, uFloor, uMir; uniform vec4 uB; uniform vec2 uZ; uniform vec3 uHand;
  layout(location=0) in vec2 a; out vec3 vN; out vec2 vS; out float vD; out vec3 vP;
  vec3 hang(vec2 s){ float v = s.y, x = (s.x-.5)*uB.z, t = uT, free = v*v;
    float ph = s.x*7.4 + uSeed*3.; float z = (sin(ph*1.35 + .5*sin(v*3.+t*.5))*.015 + sin(ph*2.9+1.+v)*.0048)*(.45+.85*v);
    z += sin(s.x*3.1 - t*.95 + v*4.2 + uSeed*5.)*.016*free*(1.+abs(uWind)*1.7) + sin(v*7.5 - t*1.6 + s.x*2.+uSeed)*.007*free*(1.+abs(uWind)*2.4);
    float hx = (uB.x + x) - uHand.x, hy = (uB.y+v*uB.w)-uHand.y; z += uHand.z*exp(-(hx*hx+hy*hy)*22.)*.055*(.3+v);
    z += abs(uWind)*.10*free; x += uWind*.055*free + sin(t*.4+uSeed*2.)*.004*free; x *= 1.-.022*sin(v*PI)*(1.+.5*sin(t*.7+uSeed));
    float c = cos(uZ.y), q = sin(uZ.y); return vec3(uB.x + x*c + z*q, uB.y + v*uB.w - .010*free*abs(uWind), uZ.x + z*c - x*q); }
  void main(){ float e = .004; vec3 p = hang(a), dx = hang(a+vec2(e,0.))-p, dy = hang(a+vec2(0.,e))-p; vN = normalize(cross(dx,dy)); vS = a; vD = 0.;
    if(uMir > .5){ vD = uFloor - p.y; p.y = 2.*uFloor - p.y; } vP = p;
    float D = 1.9, w = (D-p.z)/D; gl_Position = vec4((p.x-uCam)/(uA*.5), -(p.y-.5)*2., -p.z*.4*w, w); }`;
  const HANG_F = COMMON + `
  uniform sampler2D uTex; uniform float uMir, uLit, uA; in vec3 vN; in vec2 vS; in float vD; in vec3 vP; out vec4 o;
  void main(){
    vec3 N = normalize(vN); if(N.z<0.) N = -N; vec2 sl = N.xy/max(N.z,.15); vec2 uv = clamp(vS,.002,.998);
    vec3 im = uMir > .5 ? blur(uTex, uv, 2.6 + vD*5.) : texture(uTex, uv).rgb; vec3 wide = mipB(uTex, uv, 4.); im = halation(im, wide);
    float a1 = exp(-pow((sl.x+.24)/.150,2.) - pow((sl.y+.04)/.30,2.)), a2 = exp(-pow((sl.x+.20)/.30,2.) - pow((sl.y+.04)/.55,2.));
    vec3 L = normalize(vec3(-.42,-.50,.76)); float dif = max(dot(N,L),0.)/L.z; vec2 th = gl_FragCoord.xy; float slub = vn(vec2(vS.x*620., vS.y*46.))-.5;
    vec3 c = im*mix(1.,dif,.95)*(1.+slub*.07); c += mix(im*1.2+.08, vec3(.98,.93,.84), .4)*(.19*a1+.13*a2)*(1.+slub*.6)*(1.-min(c,1.)*.88);
    float spot = exp(-pow((vS.x-.5)*1.15,2.) - pow((vS.y-.40)*1.05,2.)); c *= mix(.30,1.06,spot)*uLit;
    float hem = smoothstep(.0,.006,vS.x)*smoothstep(1.,.994,vS.x)*smoothstep(1.,.9965,vS.y); c *= mix(.6,1.,hem);
    float al = 1.; if(uMir > .5){ al = .52*exp(-vD*6.5); c *= .9; }
    o = vec4(stock(c, gl_FragCoord.xy, .050)*al, al); }`;
  const ROOM_F = COMMON + `
  uniform float uFloor, uCam, uA, uGap, uLights[5]; out vec4 o;
  void main(){ vec2 s = gl_FragCoord.xy/uRes; s.y = 1.-s.y; float x = (s.x-.5)*uA; vec3 c = vec3(0.);
    float wx = (x*1.32 + uCam)/uGap, near = abs(fract(wx+.5)-.5), on = uLights[int(clamp(floor(wx+.5),0.,4.))], pool = exp(-near*near*11.)*exp(-pow((s.y-.30)/.44,2.))*on; /* one lamp per length, on the wall behind */
    c += vec3(.330,.268,.205)*pool*step(s.y,uFloor)*(.85+.3*vn(vec2(x*3.+uCam*2.,s.y*4.)));
    if(s.y > uFloor){ float d = (s.y-uFloor)/(1.-uFloor); c += on*vec3(.085,.070,.055)*exp(-d*2.4)*(.6+.4*vn(vec2((x*(1.4-d)+uCam)*9., d*3.))); }
    c += on*vec3(.20,.155,.105)*exp(-pow((s.y-uFloor)*620.,2.))*.35;
    o = vec4(stock(c, gl_FragCoord.xy, .022), 1.); }`;
  const ROD_F = `#version 300 es
  precision highp float; in vec2 vC; in vec4 vK; out vec4 o; void main(){ float h = 1.-abs(vC.y); o = vec4(mix(vec3(.30,.20,.10), vec3(.98,.80,.55), pow(h,2.)*(.5+.5*vK.y))*vK.x, 1.); }`;

  /* ================================================================ plumbing */
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = (v, f) => {
    const p = gl.createProgram(), vs = compile(gl.VERTEX_SHADER, v), fs = compile(gl.FRAGMENT_SHADER, f);
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
    return { p, vs, fs, u: null };
  };
  const kpar = gl.getExtension('KHR_parallel_shader_compile');
  const linked = P => !!P && (!!P.u || !kpar || gl.getProgramParameter(P.p, kpar.COMPLETION_STATUS_KHR));
  const ready = P => { /* first use: read locations, surface errors once */
    if (P.u) return P;
    if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) {
      const log = [gl.getShaderInfoLog(P.vs), gl.getShaderInfoLog(P.fs), gl.getProgramInfoLog(P.p)].filter(Boolean).join('\n');
      throw new Error('stage shader: ' + log);
    }
    P.u = {};
    for (let i = 0, n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const a = gl.getActiveUniform(P.p, i), name = a.name.replace('[0]', '');
      P.u[name] = { at: gl.getUniformLocation(P.p, a.name), type: a.type, n: a.size };
    }
    return P;
  };
  let unit = 0;
  const use = (P, vals) => {
    ready(P); gl.useProgram(P.p); unit = 0;
    vals.uRes = [canvas.width, canvas.height]; vals.uT = T;
    for (const k in vals) {
      const u = P.u[k], v = vals[k]; if (!u) continue;
      switch (u.type) {
        case gl.FLOAT: u.n > 1 ? gl.uniform1fv(u.at, v) : gl.uniform1f(u.at, v); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(u.at, v); break;
        case gl.FLOAT_VEC3: gl.uniform3fv(u.at, v); break;
        case gl.FLOAT_VEC4: gl.uniform4fv(u.at, v); break;
        case gl.SAMPLER_2D: if (v && v.rough) v.seen = performance.now(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, (v && v.tex) || dark); gl.uniform1i(u.at, unit++); break;
      }
    }
  };
  const mkTex = (min, mag, px) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px || [10, 8, 6, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag || gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const dark = mkTex(gl.LINEAR);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic'), lab = plates(gl);
  const load = (t, src) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  const print = c => { const t = mkTex(gl.LINEAR_MIPMAP_LINEAR); load(t, c); gl.generateMipmap(gl.TEXTURE_2D); return t; };
  const still = (src, opt = {}) => { /* an <img> that becomes a texture when it is needed */
    const S = { tex: null, ok: false, w: 1, h: 1, asked: false };
    S.ask = near => { /* near: the reader is already in the room */
      if (S.asked) return S; S.asked = true;
      lab.fetch(at(src), im => {
        const t = mkTex(opt.flat ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); load(t, im);
        if (!opt.flat) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
        if (S.tex) gl.deleteTexture(S.tex); S.tex = t; S.w = im.naturalWidth; S.h = im.naturalHeight; S.ok = true; lab.land(S);
      }, opt.low && !near); return S;
    };
    return opt.flat ? S : lab.rough(S, src, print);
  };
  const film = (video, poster) => { /* a <video> in the page, read as film. Its poster stands in until the first frame is there */
    const F = { tex: null, ok: false, w: 16, h: 9, video, last: -1, want: false, moving: false, blocked: 0 };
    const put = (src, w, h) => {
      if (!F.tex) F.tex = mkTex(gl.LINEAR_MIPMAP_LINEAR);
      load(F.tex, src); gl.generateMipmap(gl.TEXTURE_2D);
      F.w = w; F.h = h; F.ok = true; lab.land(F);
    };
    F.poster = () => {
      if (F.asked) return F; F.asked = true;
      lab.fetch(poster(), im => { if (!F.moving) put(im, im.naturalWidth, im.naturalHeight); if (F.onready) F.onready(); });
      return F;
    };
    F.play = on => {
      if (on === F.want) return;
      if (on && F.blocked && performance.now() < F.blocked) return;
      F.want = on;
      if (on) { if (video.preload !== 'auto') video.preload = 'auto'; const p = video.play(); if (p) p.then(() => { F.blocked = 0; }).catch(() => { F.want = false; F.blocked = performance.now() + 2000; }); } else video.pause();
    };
    F.cue = t => { /* hold one frame, ready, until the room lets it go */
      if (video.preload !== 'auto') video.preload = 'auto';
      if (F.want) F.play(false);
      if (video.readyState > 0 && !video.seeking && Math.abs(video.currentTime - t) > .05) video.currentTime = t;
    };
    video.addEventListener('seeked', () => { if (video.paused && video.readyState > 1) try { put(video, video.videoWidth, video.videoHeight); F.moving = true; } catch (e) { /* not decodable yet */ } });
    F.tick = now => {
      if (video.readyState < 2 || video.paused || video.seeking) return;
      if (now - F.last < 30) return; F.last = now;
      try { put(video, video.videoWidth, video.videoHeight); F.moving = true; } catch (e) { /* frame not ready */ }
    };
    return lab.rough(F, poster(), print);
  };
  const grid = (nx, ny) => {
    const v = new Float32Array((nx + 1) * (ny + 1) * 2), ix = new Uint32Array(nx * ny * 6); let k = 0;
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { v[k++] = x / nx; v[k++] = y / ny; }
    k = 0; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x, b = a + nx + 1; ix[k++] = a; ix[k++] = b; ix[k++] = a + 1; ix[k++] = a + 1; ix[k++] = b; ix[k++] = b + 1; }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    return { draw() { gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null); } };
  };
  const empty = gl.createVertexArray();
  const full = () => { gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); };
  const sprites = max => {
    const data = new Float32Array(max * 8), vao = gl.createVertexArray(), vb = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); }
    gl.bindVertexArray(null); let n = 0;
    return {
      add(x, y, rx, ry, a = 1, b = 0, c = 0, d = 0) { if (n < max) data.set([x, y, rx, ry, a, b, c, d], n++ * 8); },
      draw() { if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 8)); gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.bindVertexArray(null); n = 0; }
    };
  };
  const target = (w, h) => {
    const tex = mkTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { tex, fb, w, h };
  };

  /* ================================================================ page hooks */
  const $ = s => document.querySelector(s);
  const rooms = { top: $('#top'), doze: $('#seonjam'), ryokan: $('#donguri-ryokan-room'), tech: $('#tech'), art: $('#art'), end: $('#end') };
  const vid = n => document.querySelector(`video[data-film="${n}"]`);
  const small = matchMedia('(max-width: 767px)');
  const posterOf = n => { const v = vid(n); return at((small.matches ? v.dataset.m : v.dataset.d) + '.webp'); };
  const reel = film(vid('reel'), () => posterOf('reel')), op = film(vid('doze'), () => posterOf('doze')), night = film(vid('ryokan'), () => posterOf('ryokan'));
  const dawn = still('assets/v2/dawn-asleep.webp'), eyes = still('assets/v2/dawn-eyes.webp', { flat: 1 }), dawnMap = still('assets/v2/dawn-maps.webp', { flat: 1 });
  const day = still('assets/v2/ryokan-day.webp', { low: 1 }), dayMap = still('assets/v2/ryokan-maps.webp', { flat: 1, low: 1 }), foil = still('assets/v2/foil.webp', { flat: 1, low: 1 });
  const HANG = [['silk-haesol', 0, .10], ['silk-seoa', -.20, -.10], ['silk-snow', .10, .06], ['silk-yubin', -.16, -.12], ['silk-ryokan', .02, .08]]
    .map(([f, z, r], i) => ({ s: still(`assets/v2/${f}.webp`, { low: 1 }), z, r, i }));

  const ahead = [dawn, eyes, dawnMap, op, foil, day, dayMap, night, ...HANG.map(h => h.s)], saver = navigator.connection && navigator.connection.saveData;

  const P = { silk: program(SILK_V, SILK_F) }; /* the first room compiles first, alone */
  const later = () => { P.dawn = program(FULL, DAWN_F); P.dream = program(FULL, DREAM_F); P.ryokan = program(FULL, RYOKAN_F); P.stamp = program(QUAD_V, STAMP_F); P.drop = program(QUAD_V, DROP_F);
    P.flat = program(FULL, FLAT_F); P.paper = program(FULL, PAPER_F); P.hang = program(HANG_V, HANG_F); P.room = program(FULL, ROOM_F); P.rod = program(QUAD_V, ROD_F); };
  /* touch each finished program once with a single pixel, a little apart, so no room hitches on the way in */
  const warmList = ['dawn', 'dream', 'ryokan', 'flat', 'stamp', 'drop', 'paper', 'room', 'hang', 'rod']; let warmAt = 0;
  const warm = () => { const n = warmList[0]; if (!n || !linked(P[n]) || T < warmAt) return; warmList.shift(); if (P[n].hot) return; P[n].hot = true; warmAt = T + .28;
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); if (n === 'hang' || n === 'rod') { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    use(P[n], { uA: 1 }); if (n === 'hang') length.draw(); else if (n === 'stamp' || n === 'drop' || n === 'rod') { spr.add(0, 0, .01, .01); spr.draw(); } else full(); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); };
  const cloth = grid(coarse ? 140 : 250, coarse ? 80 : 130), length = grid(48, 96), spr = sprites(700);

  let T = 0, W = 1, H = 1, dpr = 1, scale = 1, tops = {}, y = scrollY, vy = 0;
  const sizeOf = () => canvas.clientHeight || innerHeight;
  const mark = { tex: null, key: '' };
  const drawMark = () => { /* the DOM wordmark, traced where it sits, so the weave and the page never disagree */
    const h1 = $('.wm'); if (!h1) return; const r0 = rooms.top.getBoundingClientRect(), c = document.createElement('canvas'), k = Math.min(canvas.width, 2048) / W;
    c.width = Math.round(W * k); c.height = Math.round(H * k); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff';
    h1.querySelectorAll('svg').forEach(s => { const r = s.getBoundingClientRect(), vb = s.viewBox.baseVal; g.setTransform(r.width / vb.width * k, 0, 0, r.height / vb.height * k, r.left * k, (r.top - r0.top) * k); g.fill(new Path2D(s.querySelector('path').getAttribute('d'))); });
    if (!mark.tex) mark.tex = mkTex(gl.LINEAR_MIPMAP_LINEAR); gl.bindTexture(gl.TEXTURE_2D, mark.tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
  };
  let wipe = null, drops = null;
  const measure = () => {
    W = canvas.clientWidth || innerWidth; H = sizeOf();
    const cap = coarse ? 2 : 1.75; dpr = Math.min(devicePixelRatio || 1, cap) * scale; dpr = Math.min(dpr, Math.sqrt((coarse ? 2.1e6 : 4.2e6) / (W * H)));
    const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    for (const k in rooms) if (rooms[k]) { const r = rooms[k].getBoundingClientRect(); tops[k] = { y: r.top + scrollY, h: r.height }; }
    drawMark();
    const a = W / H, fw = a > 1 ? 960 : 480, fh = Math.round(fw / a);
    if (!wipe || Math.abs(wipe.w / wipe.h - a) > .02) { wipe = target(fw, fh); drops = target(fw, fh); }
  };

  /* ---------- hand ---------- */
  const hand = { x: .5, y: .5, sx: .5, sy: .42, vx: 0, vy: 0, on: false, still: 0, seen: false, last: performance.now() };
  const touch = (cx, cy) => {
    const nx = cx / W, ny = cy / H, dx = nx - hand.x, dy = ny - hand.y; hand.x = nx; hand.y = ny;
    if (hand.seen) { hand.vx += dx; hand.vy += dy; if (Math.hypot(dx * W, dy * H) > 2) hand.last = performance.now(); strokes.push([nx - dx, ny - dy, nx, ny]); if (strokes.length > 24) strokes.shift(); }
    hand.seen = true; hand.on = true;
  };
  const strokes = [];
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') touch(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchstart', e => { if (!e.touches || !e.touches.length) return; hand.seen = false; const t = e.touches[0]; touch(t.clientX, t.clientY); hand.last = performance.now(); }, { passive: true });
  addEventListener('touchmove', e => { if (!e.touches || !e.touches.length) return; const t = e.touches[0]; touch(t.clientX, t.clientY); }, { passive: true });
  addEventListener('touchend', () => { hand.on = false; hand.seen = false; }, { passive: true });
  document.addEventListener('pointerleave', () => { hand.on = false; });
  addEventListener('scroll', () => { hand.last = performance.now(); }, { passive: true });

  /* ---------- the silk remembers being touched: a small wave tank on the CPU ---------- */
  const RW = 144, RH = 90, rA = new Float32Array(RW * RH), rB = new Float32Array(RW * RH), rip = { tex: gl.createTexture() };
  gl.bindTexture(gl.TEXTURE_2D, rip.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, RW, RH, 0, gl.RED, gl.FLOAT, rA);
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  let cur = rA, prv = rB, busy = 0, acc = 0;
  const press = (x, yy, f) => { const cx = x * RW, cy = yy * RH, R = 9; for (let j = Math.max(1, cy - R | 0); j < Math.min(RH - 1, cy + R); j++) for (let i = Math.max(1, cx - R | 0); i < Math.min(RW - 1, cx + R); i++) { const d2 = (i - cx) ** 2 + (j - cy) ** 2; cur[j * RW + i] += f * Math.exp(-d2 / 14); } busy = 6; };
  const ripple = dt => {
    if (busy <= 0) return; busy -= dt; acc = Math.min(acc + dt, .05);
    while (acc > 1 / 90) { acc -= 1 / 90;
      for (let j = 1; j < RH - 1; j++) for (let i = 1, k = j * RW + 1; i < RW - 1; i++, k++) { const n = (cur[k - 1] + cur[k + 1] + cur[k - RW] + cur[k + RW]) * .5 - prv[k]; prv[k] = mix(n, cur[k], .18) * .981; }
      const t = cur; cur = prv; prv = t; }
    gl.bindTexture(gl.TEXTURE_2D, rip.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, RW, RH, gl.RED, gl.FLOAT, cur);
  };
  const gusts = [[0, .8, 0, .3], [0, .8, 0, .3], [0, .8, 0, .3]]; let gi = 0;
  const gust = (str, ang = .32, speed = .92, delay = 0) => { gusts[gi++ % 3] = [T + delay + .45 / speed, speed, str, ang]; };
  const CLOUD = 5.85; /* ryokan-*.mp4: the first frame of the clouds over the ruined shrine */
  const CUTS = [1.633, 2.4, 3.4, 4.65, 6.533, 7.367, 8.867, 10.4, 13, 14.4]; let lastV = 0; /* every cut in the reel is felt by the cloth */

  /* ---------- eyes ---------- */
  const lids = { open: 0, vel: 0, state: 'asleep', t: 0, next: 4 };
  const watch = (now, dt, facing) => {
    const idle = (now - hand.last) / 1000; lids.t += dt;
    const go = s => { lids.state = s; lids.t = 0; };
    if (!facing) { if (lids.state !== 'asleep') go('asleep'); lids.open = damp(lids.open, 0, 14, dt); return; }
    if (idle < .25 && lids.state !== 'asleep' && lids.state !== 'caught') go('caught');
    switch (lids.state) {
      case 'asleep': lids.open = damp(lids.open, 0, 20, dt); if (idle > .80) go('stir'); break;
      case 'stir': lids.open = lids.t < .38 ? .34 * soft(lids.t, 0, .38) : lids.t < .62 ? mix(.34, .22, soft(lids.t, .38, .62)) : mix(.22, 1, soft(lids.t, .64, 1.20)); if (lids.t > 1.22) { go('awake'); lids.next = 2.6 + Math.random() * 2; } break;
      case 'awake': lids.open = 1; if (lids.t > lids.next) go('blink'); break;
      case 'blink': lids.open = lids.t < .09 ? 1 - ramp(lids.t, 0, .09) : soft(lids.t, .12, .34); if (lids.t > .35) { go('awake'); lids.next = 2.4 + Math.random() * 3.4; } break;
      case 'caught': lids.open = damp(lids.open, 0, 30, dt); if (lids.t > .5) go('asleep'); break;
    }
  };

  /* ---------- glass ---------- */
  const beads = []; let evap = 0, wrote = false, autoK = 0;
  const ARC = (() => { /* two slow passes of a palm across the pane */
    const pts = []; for (let i = 0; i <= 90; i++) { const k = i / 90; pts.push([.12 + .78 * k, .40 + .20 * Math.sin(k * 3.6 - .5) - .07 * k, .155]); }
    for (let i = 0; i <= 90; i++) { const k = i / 90; pts.push([.92 - .84 * k, .74 + .11 * Math.sin(k * 4.1 + .8), .165]); }
    for (let i = 0; i <= 60; i++) { const k = i / 60; pts.push([.06 + .9 * k, .13 + .06 * Math.sin(k * 5), .15]); } return pts; })();
  const bead = (x, yy, r) => { if (beads.length < 190) beads.push({ x, y: yy, r, v: 0, go: false, sx: 0 }); };
  const rub = (x0, y0, x1, y1, r) => { const a = W / H, L = Math.hypot((x1 - x0) * a, y1 - y0), n = Math.min(24, Math.ceil(L / (r * .3)) + 1);
    for (let i = 0; i < n; i++) { const k = i / n, x = mix(x0, x1, k), yy = mix(y0, y1, k); spr.add(x, yy, r, r * 1.12, .95, .42); if (Math.random() < .10) bead(x + (Math.random() - .5) * r * 1.4 / a, yy + r * (.82 + Math.random() * .2), .004 + Math.random() * .0085); }
    for (let i = beads.length - 1; i >= 0; i--) { const b = beads[i]; if (Math.hypot((b.x - x1) * a, b.y - y1) < r * .72) beads.splice(i, 1); } };
  const glass = (dt, fog, auto) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, wipe.fb); gl.viewport(0, 0, wipe.w, wipe.h); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
    evap += dt; if (evap > 1 / 14) { evap = 0; gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT); gl.blendFunc(gl.ONE, gl.ONE); use(P.flat, { uC: [1 / 255, 1 / 255, 1 / 255, 1 / 255] }); full(); }
    if (fog > .2) strokes.forEach(s => rub(s[0], s[1], s[2], s[3], coarse ? .085 : .072));
    const want = Math.floor(auto * ARC.length); for (let i = autoK; i < want; i++) if (i > 0 && Math.abs(ARC[i][0] - ARC[i - 1][0]) < .2) rub(ARC[i - 1][0], ARC[i - 1][1], ARC[i][0], ARC[i][1], ARC[i][2]);
    if (want < autoK && auto <= 0) autoK = 0; else autoK = Math.max(autoK, want);
    if (fog > .3 && Math.random() < dt * 7) bead(Math.random(), Math.random() * .9, .003 + Math.random() * .005);
    for (let i = beads.length - 1; i >= 0; i--) { const b = beads[i];
      if (!b.go) { b.r += dt * .00035; if (b.r > .0086 && Math.random() < dt * (b.r - .0078) * 420) b.go = true; }
      else { b.v = damp(b.v, (.10 + b.r * 26) * (.35 + .65 * Math.abs(Math.sin(T * 1.7 + b.x * 60))), 3.2, dt); b.y += b.v * dt; b.sx = damp(b.sx, (Math.random() - .5) * .22, 5, dt); b.x += b.sx * dt; b.r -= dt * .0011 * (b.v * 4);
        spr.add(b.x + Math.sin(b.y * 90 + b.x * 40) * b.r * .22, b.y - b.r * .6, b.r * .72, b.r * 1.5, .60, .05); if (Math.random() < dt * 9) bead(b.x + (Math.random() - .5) * .002, b.y - b.r * 1.6, b.r * (.18 + Math.random() * .22)); }
      if (b.y > 1.05 || b.r < .0016 || fog < .02) beads.splice(i, 1); }
    gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); use(P.stamp, { uA: W / H }); spr.draw();
    gl.blendEquation(gl.FUNC_ADD);
    gl.bindFramebuffer(gl.FRAMEBUFFER, drops.fb); gl.viewport(0, 0, drops.w, drops.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    beads.forEach(b => { const st = 1 + Math.min(b.v * 2.2, .8); spr.add(b.x, b.y, b.r * 1.9, b.r * 2.0 * st, b.go ? 1 : .25); }); use(P.drop, { uA: W / H }); spr.draw();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND);
  };

  /* ---------- type that belongs to a moment ---------- */
  const acts = [...document.querySelectorAll('[data-act]')].map(el => ({ el, room: el.dataset.act.split(' ')[0], r: el.dataset.act.split(' ').slice(1).map(Number), o: -1, k: -1,
    lines: (l => (l.length ? l : [el]))([...el.querySelectorAll('.lw')]).map(l => ({ el: l, d: +l.style.getPropertyValue('--d') || 0, live: null })) }));
  let held = false; addEventListener('pointerdown', () => { held = true; }, { passive: true }); ['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, () => { held = false; }, { passive: true })); /* a press that has begun is allowed to finish */
  /* the light crosses each line once on its way in (home.css .lw reads --k); the way out is a plain fade */
  const type = () => acts.forEach(a => { const u = (y - tops[a.room].y) / H, [i0, i1, o0, o1] = a.r, i = ramp(u, i0, i1); const o = Math.min(Math.min(1, i * 5), 1 - ease(u, o0, o1)), q = Math.round(o * 100) / 100, k = Math.round(i * 250) / 250;
    if (k !== a.k) { a.k = k; a.el.style.setProperty('--k', k); a.el.classList.toggle('is-lit', k >= 1); }
    if (q !== a.o) { a.o = q; a.el.style.opacity = q; }
    /* what can be seen can be pressed: each line answers from the moment the light reaches it until it has faded. Checked on its own, not only when the opacity moves */
    a.lines.forEach(l => { const live = q > .05 && k > l.d * .55; if (live !== l.live && (live || !held)) { l.live = live; l.el.style.pointerEvents = live ? '' : 'none'; } }); });

  /* ---------- lamp, hall ---------- */
  const lamp = { x: 0, y: 0 }; let cam = 0, wind = 0; const stamp = [0, 0, 0], struck = [-1, -1, -1], late = [0, 0, 0];
  const order0 = HANG.map(h => h.i);
  const emblems = [...document.querySelectorAll('[data-foil]')];

  /* ================================================================ frame */
  const head = { x: scrollY, v: 0 }, own = { x: 0, v: 0 }; let scrolled = -1e4;
  addEventListener('scroll', () => { scrolled = performance.now(); }, { passive: true });
  const breath = () => { const d = (head.x - tops.doze.y) / H, r = (head.x - tops.ryokan.y) / H, to = (t, k) => t.y + k * H;
    if (d > 2.15 && d < 3.26) return to(tops.doze, d < 2.62 ? 2.13 : 3.27);           /* eyelids: open again, or go under */
    if (d > 4.03 && r < .54) return d < 4.32 ? to(tops.doze, 4.01) : to(tops.ryokan, .56); /* steam: clears one way or the other */
    if (r > 1.22 && r < 3.2) return to(tops.ryokan, 3.24);                            /* fogged glass: somebody wipes it */
    return own.x ? head.x + own.x : null; };
  let prev = 0, raf = 0, alive = false, slow = 0, count = 0, born = 0, crawl = 0;
  const cut = (x0, y0, w, h) => { gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(x0 * dpr), Math.round((H - y0 - h) * dpr), Math.ceil(w * dpr), Math.ceil(h * dpr) + 1); };
  const frame = now => {
    raf = requestAnimationFrame(step);
    const raw = (now - (prev || now)) / 1000, dt = Math.min(raw, .066); prev = now; T += dt;
    if (alive) { crawl = raw > .1 ? crawl + 1 : 0; if (crawl > 5) { cancelAnimationFrame(raf); leave(); return; } } /* software rendering: the plain page is the better film */
    if (count++ > 30) { slow = mix(slow, dt, .04); if (slow > .026 && scale > .55 && count > 90) { scale *= dt > .05 ? .62 : .82; count = 0; slow = .016; measure(); } }
    const oy = head.x; if (Math.abs(scrollY - head.x) > H * 1.6) { head.x = scrollY; head.v = 0; own.x = own.v = 0; } else glide(head, scrollY, coarse ? 15 : 11, dt);
    const dy = head.x - oy; vy = mix(vy, dy / H / Math.max(dt, .004), .2);
    /* left alone halfway through a change, the scene finishes its own breath; the page itself does not move */
    const lone = (now - scrolled) / 1000 > .75, rest = lone ? breath() : null;
    if (rest != null) glide(own, rest - head.x, 1.25, dt); else if (!lone && own.x) { own.v = 0; own.x = own.x * dy > 0 ? Math.sign(own.x) * Math.max(0, Math.abs(own.x) - Math.abs(dy) * .7) : own.x * Math.exp(-dt * (dy ? 4 : 0)); }
    y = head.x + own.x;
    const k = 1 - Math.exp(-dt * 6); hand.sx = mix(hand.sx, hand.on || !coarse ? hand.x : .5, k); hand.sy = mix(hand.sy, hand.on || !coarse ? hand.y : .42, k);
    const mx = hand.sx - .5, my = hand.sy - .5, u = { top: y / H, doze: (y - tops.doze.y) / H, ry: (y - tops.ryokan.y) / H, art: (y - tops.art.y) / H };
    /* sheets that carry page text follow the page exactly; pictures may breathe a little behind it */
    const techTop = tops.tech.y - scrollY, techBot = techTop + tops.tech.h, endTop = tops.end.y - scrollY;
    type();
    /* what is on, and what should be getting ready */
    const inTop = u.top < 1, inDawn = u.doze < 2.74, inDream = u.doze >= 2.74 && u.ry < 0, inRy = u.ry >= 0 && techTop > 0, inTech = techTop < H && techBot > 0, inArt = techBot < H && endTop > 0;
    reel.play(inTop); op.play(u.doze > 1.9 && u.ry < .05);
    if (u.ry < 1.9) { if (u.doze > 2.8) night.cue(CLOUD); else night.play(false); } else night.play(techTop > -2); /* held on the cloud until the hand reaches the glass */
    if (alive) { if (inArt) HANG.forEach(h => h.s.ask(1)); if (inTech) foil.ask(1); if (inRy) { day.ask(1); dayMap.ask(1); night.poster(); } if (inDream) op.poster(); } /* the room being stood in goes first */
    if (u.top > .02 || T > 1.2) { dawn.ask(); eyes.ask(); dawnMap.ask(); } if (u.doze > .2) op.poster(); if (u.doze > 1) { day.ask(); dayMap.ask(); night.poster(); } if (u.ry > 1) foil.ask(); if (u.ry > 2) HANG.forEach(h => h.s.ask());
    if (alive && T - born > 3 && ahead.length && !saver) { const n = ahead[0]; if (n.ok) ahead.shift(); else (n.ask || n.poster)(); } /* then the rest, one at a time and out of the way, so a dragged scrollbar finds the lights on */
    lab.tick();
    if (!P.dawn && alive && (T - born > .5 || u.top > .001)) later(); if (P.dawn && T - born > 2.4) warm();
    if (inTop) reel.tick(now); if (inDream) op.tick(now); if (inRy || inTech) night.tick(now);

    gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    const A = W / H;
    if (inRy && P.ryokan) { P.ryokan.hot = P.stamp.hot = P.drop.hot = P.flat.hot = true; const fog = fogAt(u.ry); if (fog > .001) { glass(dt, fog, ramp(u.ry, 1.94, 2.66)); wrote = true; } else if (wrote) { wrote = false; beads.length = 0; autoK = 0; [wipe, drops].forEach(t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); } }
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (!(inTop && u.top < .001)) { gl.clearColor(0, 0, 0, 1); } gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const wideScreen = A > .9, p = clamp(u.top / .98);
    const crane = soft(u.doze, wideScreen ? .26 : .18, 1.60), push = ease(u.doze, 1.3, 2.7);
    const zEnd = wideScreen ? .955 : .60, fz0 = wideScreen ? Math.min(.965 * (1536 / 2736) / A, .62) : .87, fz1 = wideScreen ? Math.min(zEnd * (1536 / 2736) / A, .60) : .60;
    const sunup = u.top < 1 ? 1 - ease(p, .24, .98) : 0; /* the first sliver between the two halves is the sun itself, not the window post; the camera settles as they open */
    const fz = mix(fz0, fz1, crane) * (1 - push * .035) * (1 - sunup * (wideScreen ? .13 : 0)), half = fz * .5;
    const fr = [mix(wideScreen ? .5 : mix(.52, .44, crane), Math.min(.575, .997 - half * A / (1536 / 2736)), sunup), clamp(mix(half + .012, wideScreen ? .507 : .515, crane), half + .006, .994 - half), fz];
    if (inDawn && u.top > .001 && P.dawn) {
      const facing = crane > .93 && u.doze < 2.26; watch(now, dt, facing);
      use(P.dawn, { uTex: dawn, uEyes: eyes, uMaps: dawnMap, uF: fr, uPar: [mx * -.020, mix(.030, -.012, crane) + my * -.012], uOpen: eyes.ok ? lids.open : 0, uBreath: Math.sin(T * 1.35) * .6 + Math.sin(T * 1.35 - .7) * .4, uFace: crane, uLid: sleepy(ramp(u.doze, 2.14, 2.72)), uP: p, uTexA: 1536 / 2736, uSide: [0, 1, 0, 0] }); full();
    }
    if (inTop && reel.ok && p < 1) {
      const v = reel.video.currentTime; if (reel.moving) { for (const c of CUTS) if (lastV < c && v >= c) gust(.62 + (c * 7 % 1) * .3, .20 + (c * 3 % 1) * .5); if (v < lastV - 1) gust(.9, .3); lastV = v; }
      strokes.forEach(s => { const sp = Math.hypot((s[2] - s[0]) * A, s[3] - s[1]); press(s[2], s[3], -Math.min(sp * .20, .013)); }); ripple(dt);
      const bw = fr[2] * A / (1536 / 2736);
      gl.enable(gl.DEPTH_TEST);
      for (const half of [-1, 1]) { use(P.silk, { uHalf: half, uA: A, uP: p, uSettle: alive ? ease(T - born, 0, .30) * Math.exp(-Math.max(T - born - .30, 0) * 1.05) : 0, uG: gusts.flat(), uRip: rip, uFilm: reel, uMark: mark, uBack: dawn, uTexA: reel.w / reel.h, uFoc: [.5, .5], uBackUV: [fr[0] - bw / 2, fr[1] - fr[2] / 2, fr[0] + bw / 2, fr[1] + fr[2] / 2] }); cloth.draw(); }
      gl.disable(gl.DEPTH_TEST);
    }
    if (inDream && P.dream) {
      const look = coarse ? [.5, .40] : [mix(.5, hand.sx, .75), mix(.42, hand.sy, .75)];
      use(P.dream, { uFilm: op, uTexA: op.w / op.h, uFoc: [.5, .5], uLook: look, uLid: 1 - ease(u.doze, 2.76, 3.26), uSteam: ramp(u.doze, 4.02, 4.68), uWake: 0 }); full();
    }
    if ((inRy || (inTech && techTop > 0)) && P.ryokan) {
      if (techTop < H) cut(0, 0, W, techTop + 1);
      const fog = fogAt(u.ry), pan = ramp(u.ry, .1, 1.7);
      use(P.ryokan, { uDay: day, uMaps: dayMap, uNight: night, uWipe: wipe, uDrops: drops, uDayA: 16 / 9, uNightA: night.w / night.h, uFog: fog, uN: ease(u.ry, 1.48, 1.84), uSteam: 1 - ramp(u.ry, -.02, .55), uDolly: ease(u.ry, 0, 1.8), uDim: soft(1 - techTop / H, 0, 1), uPar: [mx * -.018, my * -.010], uFoc: [wideScreen ? .5 : mix(.40, .66, soft(pan, 0, 1)), .5] }); full();
      gl.disable(gl.SCISSOR_TEST);
    }
    if (inArt && P.hang) {
      cut(0, Math.max(techBot, 0), W, Math.min(H, endTop) - Math.max(techBot, 0));
      const floor = wideScreen ? .925 : .86, h = wideScreen ? .845 : Math.min(.70, A * .84 * 16 / 9), top = wideScreen ? .035 : floor - .045 - h, w = h * 9 / 16, gap = w * (wideScreen ? 1.25 : 1.26);
      const reach = gap * (HANG.length - 1), run = soft(u.art, -.35, tops.art.h / H - 1.15), want = wideScreen ? mix(gap * .55, reach - gap * .55, run) : mix(0, reach, run);
      cam = Math.abs(want - cam) > 3 ? want : damp(cam, want, 7, dt); wind = damp(wind, clamp(vy * -.55, -1.6, 1.6), 3, dt);
      /* the hall is dark until the paper has lifted; then one lamp per length, left to right; and down again as the page ends */
      const last = 1 - .82 * ease(1 - endTop / H, 0, .9), light = i => ease(u.art, -.62 + i * .13, -.10 + i * .13) * last;
      use(P.room, { uFloor: floor, uCam: cam, uA: A, uGap: gap, uLights: order0.map(light) }); full();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const order = [...HANG].sort((a, b) => a.z - b.z);
      for (const mir of [1, 0]) { gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); for (const b of order) { const x = b.i * gap; if (Math.abs(x - cam) > A * .5 + w * 1.4 + .3) continue;
        use(P.hang, { uA: A, uCam: cam, uWind: wind, uSeed: b.i * 1.7 + .3, uFloor: floor, uMir: mir, uB: [x, top + b.z * .02, w, h], uZ: [b.z, b.r], uHand: [cam + (hand.sx - .5) * A, hand.sy, coarse ? 0 : -1], uTex: b.s, uLit: b.s.tex ? .04 + .96 * light(b.i) : 0 }); length.draw(); } }
      gl.disable(gl.DEPTH_TEST);
      for (const b of order) { const D = 1.9, wz = (D - b.z) / D, x = ((b.i * gap - cam) / A) / wz + .5, yy = .5 + (top + b.z * .02 - .5) / wz; spr.add(x, 1 - yy, w * .53 / wz, 1.6 / H, b.s.tex ? .12 + .88 * light(b.i) : 0, .6); [-.42, .42].forEach(o => spr.add(x + o * w / A / wz, 1 - yy / 2, .55 / H, yy / 2, .5 * light(b.i), 0)); }
      use(P.rod, { uA: A }); spr.draw(); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
    }
    if (inTech && P.paper) {
      cut(0, Math.max(techTop, 0), W, Math.min(techBot, H) - Math.max(techTop, 0));
      const lx = coarse || !hand.seen ? W * (.5 + .42 * Math.sin(T * .55)) : hand.sx * W, ly = coarse || !hand.seen ? H * (.42 + .16 * Math.sin(T * .8 + 1)) : hand.sy * H; lamp.x = damp(lamp.x, lx, 5, dt); lamp.y = damp(lamp.y, ly, 5, dt);
      const E = []; emblems.slice(0, 3).forEach((el, i) => { const r = el.getBoundingClientRect(); E.push(r.left + r.width / 2, r.top + r.height / 2, r.width / 2, 0); const here = r.top + r.height * .55 < H, seen = here && foil.ok && (!i || stamp[i - 1] > .42 || !wideScreen); late[i] = here ? late[i] + (foil.ok ? 0 : dt) : 0; /* the words do not wait for the gold */ stamp[i] = damp(stamp[i], seen ? 1 : 0, seen ? 2.0 : 1, dt); const q = Math.round(Math.max(ramp(stamp[i], .30, .97), ramp(late[i], .8 + i * .16, 1.9 + i * .16)) * 100) / 100; if (q !== struck[i]) { struck[i] = q; el.parentNode.style.setProperty('--k', q); el.parentNode.classList.toggle('is-lit', q >= 1); } });
      use(P.paper, { uFoil: foil, uE: E, uStamp: stamp, uLamp: [lamp.x, lamp.y, H * .30], uTop: techTop, uBot: techBot, uPx: dpr }); full(); gl.disable(gl.SCISSOR_TEST);
    }
    strokes.length = 0;
    if (!alive && reel.ok) { alive = true; html.classList.add('gl-live'); born = T; gust(1.9, .30, 1.35, -.30); gust(.8, .12, .8, .55); }
    stageState.t = T; stageState.u = u; stageState.eyes = lids.state; stageState.scale = scale; stageState.ms = slow * 1000;
  };
  const fogAt = r => ease(r, 1.12, 1.72) * (1 - ease(r, 2.62, 3.2));
  const sleepy = k => k < .34 ? .52 * soft(k, 0, .34) : k < .54 ? mix(.52, .26, soft(k, .34, .54)) : mix(.26, 1, soft(k, .54, 1)); /* drifts, catches itself, goes under */
  const stageState = window.CHOAM_STAGE = {};

  /* ================================================================ go */
  let rz = 0; const later2 = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(measure); };
  let lw = innerWidth; addEventListener('resize', () => { if (coarse && innerWidth === lw) return; lw = innerWidth; later2(); });
  new ResizeObserver(later2).observe(document.querySelector('main'));
  small.addEventListener && small.addEventListener('change', later2);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); leave(); });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) { prev = 0; raf = requestAnimationFrame(step); } });
  document.addEventListener('focusin', e => { const a = e.target.closest && e.target.closest('[data-act]'); if (a && a.style.opacity < .5 && e.target.matches(':focus-visible')) { /* keyboard only: a press must not move the page under the finger */ const c = acts.find(x => x.el === a); scrollTo({ top: tops[c.room].y + (c.r[1] + .05) * H }); } });
  const guard = f => (...a) => { try { return f(...a); } catch (e) { cancelAnimationFrame(raf); console.warn('CHOAM stage stepped aside:', e.message); leave(); } };
  const start = guard(() => { measure(); y = scrollY; const wait = guard(() => { if (!linked(P.silk)) { raf = requestAnimationFrame(wait); return; } prev = 0; step(performance.now()); });
    reel.onready = guard(() => { cancelAnimationFrame(raf); wait(); }); reel.poster();
    const late = () => setTimeout(() => { if (alive) return; if (document.hidden) { late(); return; } cancelAnimationFrame(raf); leave(); }, 12000); late(); }); /* nothing on the canvas by now: the plain page has waited long enough */
  const step = guard(frame);
  start();
  }
})();
