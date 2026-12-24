/* CHOAM film stock: shader source shared by every room on the site (stage.js on the home page, folio.js on Us and Philosophy).
   COMMON  noise, lens cover, soft blur, 35mm halation and grain, eyelids, steam
   FULL    one triangle over the whole screen
   DAWN_F  Yeji at dawn, and the eyes: dawn-asleep.webp with the painted eyes of dawn-eyes.webp opened over it */
(() => {
  'use strict';
  const COMMON = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  uniform vec2 uRes; uniform float uT;
  const float PI = 3.14159265;
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; mat2 m = mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<5;i++){ s += a*vn(p); p = m*p + 3.1; a *= .5; } return s; }
  float lum(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
  vec2 cover(vec2 s, float scr, float tex, vec2 f, float z){
    vec2 k = scr > tex ? vec2(1., tex/scr) : vec2(scr/tex, 1.); k /= z;
    vec2 c = clamp(f, k*.5, 1.-k*.5); return c + (s-.5)*k; }
  /* smooth (B-spline) read of one mip: a real, unblocky defocus for almost nothing */
  vec3 mipB(sampler2D t, vec2 uv, float l){
    vec2 sz = vec2(textureSize(t, int(l))), p = uv*sz - .5, f = fract(p); p -= f;
    vec2 f2 = f*f, f3 = f2*f, g = 1.-f;
    vec2 w0 = g*g*g/6., w1 = (4.-6.*f2+3.*f3)/6., w2 = (1.+3.*f+3.*f2-3.*f3)/6., w3 = f3/6.;
    vec2 a = w0+w1, b = w2+w3, h0 = (p - .5 + w1/a)/sz, h1 = (p + 1.5 + w3/b)/sz;
    return (textureLod(t, vec2(h0.x,h0.y), l).rgb*a.x + textureLod(t, vec2(h1.x,h0.y), l).rgb*b.x)*a.y
         + (textureLod(t, vec2(h0.x,h1.y), l).rgb*a.x + textureLod(t, vec2(h1.x,h1.y), l).rgb*b.x)*b.y; }
  vec3 blur(sampler2D t, vec2 uv, float l){ float a = floor(l); return mix(mipB(t, uv, a), mipB(t, uv, a+1.), l-a); }
  /* 35mm: red-orange light bleeding back from the film base around hot highlights */
  vec3 halation(vec3 c, vec3 wide){ float h = smoothstep(.55, 1., max(wide.r, wide.g)); return c + h*vec3(.105,.034,.008)*(1.-c); }
  vec3 stock(vec3 c, vec2 px, float amt){
    float f = floor(uT*24.); vec2 o = vec2(hash(vec2(f,1.7)), hash(vec2(f,9.2)))*431.;
    float n = (vn(px*.62+o) + vn(px*1.05-o.yx) + hash(px+o) ) / 3. - .5;
    float l = lum(c); return c + n*amt*(.35 + 1.5*l*(1.-l)*2.); }
  float lens(vec2 s, float a){ vec2 q = (s-.5)*vec2(.92, 1.); return 1. - a*smoothstep(.12, .78, dot(q,q)*1.9); }
  float silkPart(float v, float p){ /* how far each half of the silk has drawn back from the centre, as a share of the screen width; the hem leads, the rail follows. Exactly 0 at rest */
    float lag = .30*pow(1.-clamp(v,0.,1.), 1.4) + .05*sin(v*5.+p*4.)*smoothstep(0., .3, p);
    float k = clamp(p*1.34 - lag, 0., 1.); return .385*k*k*(3.-2.*k) + .29*smoothstep(.72, 1., p); }
  /* the viewer's own eyelids. x: how much of the scene is left, y: glow through the skin */
  vec2 eyelids(vec2 s, float l){
    float h = mix(1.25, -.10, l), x = (s.x-.5)*2., bow = 1. - .42*x*x, w = mix(.16, .075, l);
    float lash = (vn(vec2(s.x*17. + x*x*6., 2.))*.7 + vn(vec2(s.x*41., 5.))*.3) * .055 * smoothstep(0.,.5,l);
    float up = .54 - h*bow*.62 + lash, lo = .54 + h*bow*.50;
    float open = smoothstep(up-w, up+w, s.y) * (1. - smoothstep(lo-w, lo+w, s.y));
    float rim = exp(-pow((s.y-up)/(w*1.7),2.)) + .6*exp(-pow((s.y-lo)/(w*1.7),2.));
    return vec2(open, rim*smoothstep(.05,.5,l)); }
  float steamFront(vec2 s, float k, float a){
    vec2 q = vec2(s.x*a*1.5, s.y*1.7); float t = uT*.12;
    float n = fbm(q + vec2(fbm(q*1.3 + vec2(0.,t*2.)), t*1.8 + fbm(q*.9 - t))*1.25);
    return smoothstep(0., .62, k*2.05 - (1.-s.y)*.72 - n*.72); }
  `;
  const FULL = `#version 300 es
  void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.-1., .999, 1.); }`;

  /* ---------------------------------------------------------------- dawn: the crane, and the eyes */
  const DAWN_F = COMMON + `
  uniform sampler2D uTex, uEyes, uMaps; uniform vec3 uF; uniform vec2 uPar; uniform float uOpen, uBreath, uFace, uLid, uP, uTexA, uDark; uniform vec4 uSide; out vec4 o;
  const vec2 IMG = vec2(1536., 2736.);
  /* cn: the inner corner where the lids meet (place along the eye, direction into it, length of the eyeball). Past either end there is only skin and hair, so nothing may darken there */
  vec4 eye(vec2 px, vec2 c0, vec2 ax, vec3 up, vec3 cl, float low, vec3 cn, float k){
    vec2 cd = vec2(-ax.y, ax.x), d = px-c0; float s = dot(d, ax), t = dot(d, cd), k0 = k;
    float tU = up.x+up.y*s+up.z*s*s, tC = cl.x+cl.y*s+cl.z*s*s, tL = low - .004*s*s; k = pow(k, 1. + 2.2*smoothstep(22., 82., abs(s))); /* corners part last */
    float a = (s-cn.x)*cn.y, lid = smoothstep(0., 16., a)*(1.-smoothstep(cn.z, cn.z+24., a)), lash = smoothstep(10., 26., a)*(1.-smoothstep(cn.z-18., cn.z-4., a)), ball = smoothstep(30., 54., a)*(1.-smoothstep(cn.z-22., cn.z, a));
    float L = mix(tU, mix(tC, tU, k), lid), Lo = mix(tL, mix(tC+7., tL, smoothstep(0.,.75,k)), lid), T0 = tU-46., q;
    if(t < L) q = t < T0 ? t : T0 + (t-T0)*(tU-T0)/max(L-T0, 1.);
    else q = t;
    float low1 = t + (tL-Lo)*(1.-smoothstep(0., 46., t-Lo)), under = t < L ? 0. : smoothstep(-.8, .8, t-Lo); /* the lower lid, met softly rather than cut */
    vec2 e = (c0 + ax*s + cd*q - vec2(420.,1160.))/vec2(464.,480.);
    vec4 r = textureLod(uEyes, clamp(e, 0., 1.), 0.);
    if(under > 0.) r = mix(r, textureLod(uEyes, clamp((c0 + ax*s + cd*low1 - vec2(420.,1160.))/vec2(464.,480.), 0., 1.), 0.), under);
    float fx = 1. - smoothstep(.72, .98, k0); /* settle smoothly into painted 02b eyes at full open */
    if(t >= L && fx > .001){ float sh = smoothstep(27., 6., t-L)*(1.-smoothstep(Lo-7., Lo, t))*smoothstep(4., 30., Lo-L)*ball*fx; r.rgb *= 1. - .46*sh; /* the lid's shadow, on the eyeball only */
      vec2 e2 = (c0 + ax*s + cd*(tU+(t-L)) - vec2(420.,1160.))/vec2(464.,480.); vec3 la = textureLod(uEyes, clamp(e2,0.,1.), 0.).rgb;
      float dk = (1.-smoothstep(.17,.33,lum(la)))*(1.-smoothstep(7.,13.,t-L))*(1.-smoothstep(Lo-3., Lo, t))*lash*fx; r.rgb = mix(r.rgb, la, dk); } /* lashes keep their own silhouette */
    return r; }
  void main(){
    vec2 s = gl_FragCoord.xy/uRes; s.y = 1.-s.y; float A = uRes.x/uRes.y;
    vec2 base = uF.xy + (s-.5)*vec2(uF.z*A/uTexA, uF.z), uv = base; vec3 mp = textureLod(uMaps, uv, 0.).rgb;
    for(int i=0;i<3;i++){ uv = base + (mp.r-.38)*uPar; mp = textureLod(uMaps, uv, 0.).rgb; }
    float near = smoothstep(.10,.30,mp.r);
    uv.y += uBreath*.0019*near*smoothstep(.30,.44,uv.y)*(1.-smoothstep(.70,.82,uv.y));
    float sea = mp.g; float w1 = vn(vec2(uv.x*46., uv.y*820. - uT*.9)), w2 = vn(vec2(uv.x*90.+uT*.5, uv.y*1500.));
    uv.x += sea*(w1-.5)*.0042;
    float lod = (1.-near)*uFace*1.6 + uLid*4.6;
    /* never texture() behind a condition: the GPU guesses the mip from its neighbours, and where the condition flips it guesses the smallest one, a grey 1px line along the depth contour.
       The frame's own scale is known, so say it; and let the soft read fade in, so the focus has no edge either */
    vec3 c = textureGrad(uTex, uv, vec2(uF.z*A/(uTexA*uRes.x), 0.), vec2(0., uF.z/uRes.y)).rgb;
    if(lod > .002) c = mix(c, blur(uTex, uv, lod), smoothstep(.0, .30, lod));
    if(uOpen > .001 && uLid < .9){
      vec2 px = uv*IMG, e = (px-vec2(420.,1160.))/vec2(464.,480.);
      if(e.x>0. && e.y>0. && e.x<1. && e.y<1.){
        vec4 r = (px.x-420.)*.75 + 1252. > px.y ? eye(px, vec2(740.,1310.), vec2(.54,-.8417), vec3(-38.7,0.,.00255), vec3(16.5,0.,-.00246), 34., vec3(-106.,1.,190.), uOpen)
                                                 : eye(px, vec2(585.,1537.), vec2(.64,-.7684), vec3(-35.3,.3555,.00558), vec3(10.9,.017,-.0017), 36., vec3(64.,-1.,132.), uOpen);
        vec4 rawEye = textureLod(uEyes, e, 0.);
        r.rgb = mix(r.rgb, rawEye.rgb, smoothstep(.82, 1., uOpen));
        float m = rawEye.a*smoothstep(.0,.22,uOpen); c = mix(c, r.rgb, m); } }
    vec3 wide = blur(uTex, uv, 5.);
    /* the sea keeps moving: glitter under the sun, nothing else in the frame announces itself */
    vec2 gq = vec2(uv.x*150., uv.y*430.); float gs = 0.; for(int i=0;i<2;i++){ vec2 q = gq*(1.+float(i)*.55) + float(i)*13.7, id = floor(q), f = fract(q)-.5; float h = hash(id);
      float tw = pow(.5+.5*sin(uT*(1.1+h*2.2)+h*60.), 9.); gs += exp(-dot(f*vec2(1.,1.25),f*vec2(1.,1.25))*13.)*tw*step(.55,h); }
    c += vec3(1.,.78,.50)*gs*sea*sea*(.02 + .95*exp(-pow((uv.x-.60)*6.5,2.)))*.62;
    vec2 sun = vec2(.575,.176); vec2 sd = (uv-sun)*vec2(uTexA,1.); float breathe = 1.+.07*sin(uT*.9)+.04*sin(uT*2.3);
    c += vec3(1.,.70,.36)*(.30*exp(-dot(sd,sd)*260.) + .13*exp(-length(sd)*7.))*breathe*(1.-near*.62);
    c += vec3(1.,.62,.30)*.10*exp(-abs(sd.y)*90.)*exp(-abs(sd.x)*3.2)*(1.-near*.8);
    float veil = smoothstep(.95,.0,s.y)*uFace; c += vec3(.95,.56,.28)*veil*.085*breathe; /* flare left on the glass once the sun is out of frame */
    float ex = 1.-uFace; c = mix(c, pow(max(c,0.), vec3(1.42,1.46,1.40))*vec3(.84,.79,.76), ex*(1.-near*.35));
    c = halation(c, wide);
    for(int i=0;i<3;i++){ float fi = float(i), sc = 3.2+fi*2.4; vec2 q = vec2(s.x*A, s.y)*sc + vec2(uT*.035*(1.+fi*.4), -uT*.022 + fi*5.3) + uPar*18.*(fi+1.);
      vec2 id = floor(q), f = fract(q)-.5; float h = hash(id+fi*17.); vec2 off = (vec2(hash(id+3.1), hash(id+7.7))-.5)*.7;
      off += .06*vec2(sin(uT*.5+h*40.), cos(uT*.4+h*31.)); float r = mix(.010,.040,h*h), d = length(f-off);
      c += vec3(1.,.82,.58)*smoothstep(r, r*.25, d)*step(.78,h)*(.07+.07*sin(uT*.8+h*50.))*smoothstep(.62,.05,s.y + near*.9); }
    c = mix(c, c*vec3(1.035,1.,.965), .6); c *= lens(s,.34)*mix(1.,.80,smoothstep(.66,1.02,s.y)*uFace);
    if(uP > .001 && uP < .999){ float ed = silkPart(s.y-.02, uP), pen = mix(.05, .17, smoothstep(0., .26, ed)); c *= 1.-.55*smoothstep(ed-pen, ed+.03, abs(s.x-.5)); } /* the two halves throw a shadow each */
    if(uLid > .001){ vec2 l = eyelids(s, uLid); vec3 skin = vec3(.036,.014,.009) + wide*vec3(.44,.145,.062)*.40;
      c = mix(skin + vec3(.72,.30,.13)*l.y*.15*(.4+lum(wide)), c, l.x); }
    /* the reading pages keep one side of the frame for type. Both are 0 at home */
    c *= (1.-uDark)*(1. - uSide.w*(1.-smoothstep(uSide.x, uSide.y, mix(s.x, 1.-s.y, uSide.z))));
    o = vec4(stock(c, gl_FragCoord.xy, .062), 1.); }`;

  window.CHOAM_FILM = Object.freeze({ COMMON, FULL, DAWN_F });
})();
