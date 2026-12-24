/* CHOAM film stock: shader source shared by every room on the site (stage.js on the home page, folio.js on Us and Philosophy).
   COMMON  noise, lens cover, soft blur, 35mm halation and grain, eyelids, steam
   FULL    one triangle over the whole screen
   DAWN_F  Yeji at dawn, and the eyes: dawn-asleep.webp with the painted eyes of dawn-eyes.webp opened over it
   plates  what a picture does before it arrives, and how it arrives */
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

  /* ---------------------------------------------------------------- plates
     Someone who drags the scrollbar gets to a room before its painting does, and the lamps in the shaders would hang there over nothing.
     So every painting has a sketch in this file, the same picture a thumbnail long: the room is there at once, out of focus.
     When the painting itself lands in front of the reader, the lens pulls focus from one to the other. */
  const SKETCH = {
    'dawn-asleep': [1536, 2736, 'UklGRsQBAABXRUJQVlA4ILgBAABQCACdASoiADwAPrVQoUunJKMhqrQMAOAWiWMAvvQ2r9B4VByrsFnfCvkXcJIWSBTJzI5DZana5euC+GGPQuCFNSnez44a/jcBZAAA/pwStk73qLftMB36hpvgMFfnbwHnQ0T7e0NaK9gMoE+o/ST2sm6YzFa4xCJ7Da2FcAekw6WBYnBshIlrwwMiqgyHPtpQwV3vLQd7y/Yv6UuOrfkVyzOZ7OyQrNR5DH4PmzRxr8swRHUcruX3gzP2ENKormS5qflUosCpV3v329HTS+Cuky2yxoGgaj8h1pWVs78Cifp+4dW9T1epruSaGnSGq5e/JToLGvw2PgZupRohSWt9OTvimxOZTlMv1pqzC+6AzMmPYkH10p0ftoOiVR2IynTzarOxIavwrJdiiCCS3Jpqd+LWr37llNj7u2h5d55KKNPCV6KU9lYgV4ETmx0mivWlxucdgxsQyrHC0w1+Hr3Ib0QVvkOAQWc5DVvIxJxhkobt5aflP6vQtA6e2N/ICqadQDMy5uWqQLb8fYJVKb39n9IbmjAB4fBYtHcmdHYnQL8MaUKRUnyjrx1gTX5hrk99MEKRJ0wAAA=='],
    'mo-departure': [2048, 1360, 'UklGRjwFAABXRUJQVlA4IDAFAACwGgCdASpoAEUAPrVOoU0nI6MiKFObsOAWiWcAzMi6qaHTGMHWzQLnSq1jwFZP6SDi7CN9hNAYhnC68JNY1KyLRlJeNyuVvZHmG0Emif/beudEkWtMj8nrb6FI49NPsL6zvRi57SWTLwgy6ZWQ+A08Sk5OVdvT1OmbYmCFFMO9g5n8fPiEM2iIyQx5+hS8hBRpCdwEvftiQTsQdqaMJhNzRB3iBDHSZjr0qk/e8g0QUH2yKqZ1fX+t8i1KlG7VaBLykr9vpJ91yTHQZS0wYGMTPOalKuP8wb4kss8YxMAA/R91rtmLt4+MkIN+y1lkqsqS+gXncoYgUEo2bfi/Zh0+uBjBvDx/IvWyFRyidIYgeq/Ad6B12xewIBpEuTcmTszE9ve9evLJJ+Lf/VuB01m2XTQm81ScRVdOuRti2nQOE08pd+qVwPjhXnVQEXaoH+I+/IZJ7+crXerIi38+DGMQt5G2ZD3AIXgjP80x2HvldZFmIc5oAhDoUuSsLVq58sHCLZ1ftLuPJ2rBcRn7lpDBOcBbBSVmYuIeCE54TaWEOglUN4Won3E3qLVFXRIN8gVmUgjQsFI+3PpSFp/5KGMsWDqJ1Jd0Td7Lgh3Xzt9LdApQNW7a2br+RMjaZ1V78o8ZeNp7v+9f4DiuPS/bjSdyybs5sqfx9lYkRPzGS7a2Kf+xDkHPCGbfNbxDF7zXMG9ho1tMatRLYJzraokt+bjfsFByS2twg3MC09+NlEEXH6fGqrddQR5lfdpefRYO7cPVniduYtPAq0miuO9e5lMOyOZH0SBRkofr+cE6XUAuvBGPTiaZNXoXpVUiNx5CLIxmDZ5gkj2tqcy6czyv4aXzlBoccYaujkwbk9KJJH3IfaU+F8YNcHNks2zVphZaDYUEHSo6dTWGj2Kg8/qpvzpIwbUF0CiNvW5eRfxBTRaiE9p3jaVTp2vKpWDAQkChBniVIpnwTGBmqXFuc93fE9Sy5io8aDOONABSLQUsZplNcquTl94cZqLwmYo0cicW7aMZeRj31tTGDHbo0iIIeG/K10xG+jRBkF6fDtnMFb9CcQrTgi2dCAEFAePCmfxvFBXC+HYCmQLkJFpbFitPiWSRvPSjUu8XIHLKynIboilp5Of8rBR3CMdim+pKqk++pwaciW2yR2+Zcmbcn15+LrvBvGhWlCZADRY0z+XBOUDUM9AEnm3pxVMrUmysLvu/c/13S5FtBBtnB4PiH8PJdMATaCnqgKN8SAoPN+S30J847i7QduyQ/Vj982h7oybrjlOCAdGdaY+LM0o+5iJ8H1F6jV+yOF/cYMtNK9Jo9InkeZN7tu1qeRDW5KYE/NK+QVRO6eGY48+HgXkEmy64ekp0eD2QgkFTv7RAXOkD5IManYNzNKitdpdy8qfqwq1oUIR/MHHiCgZIhfJZoZMhJvE3rWlwhcZ2nPmRxxDXyNsXTYoDhWhKjlcnMUAS2If70dDSy9r0US+Cvh8d6akPGwDdIzAfXUu/T7Kl9HSRLv6y8w5RX03/7ckiDWWiYYsDNmpZZspdURVHBMJLjTRrVGQ9wMpLl1oldkQL/vhbCKEO32xr35M3+diShAyolxsmyXBu33R6QFHOTwlFap81wXmU2FpuXrStT/3X21a4I2PzZdFd1d4P3Qx1AE8SHDtn02EtDXPZe4KHatusU2ijZgaoozYX4MNtjxy+BmDqGHj/4ftLCtYx9jwwTo4j3J7Sk2X2jBXnHPywLN83OByPqj5KeV9IIJzlnhE/NG/64sgAAA=='],
    'doze-desktop': [1440, 810, 'UklGRqYCAABXRUJQVlA4IJoCAABQDgCdASo8ACIAPrVMoUunJCMhqrgLAOAWiWIAtkfMRnhs8DItZ0xFVGT1ogaxsEPjh0Qab6SyWJ9LcclonAXlQMPAkfWem8QUvEUk1a5bjvLssui8IrYyUlMg9lB6gK0AUZGbaqO0P2o3iQGiDs6kjI1wDioPEKa/RuAA/vZihx1yOSQJyryNVonfmewRTr6qoOl140B1WzPQvm7b80zxLP9SR6c/8sVhzlz1Dvh+YnBHhH2HP33kq6Xff7XAqLaN8NoFKpwzHh+QEQbZghrzWOx7nfFrVedFo/HWfnLonnEQW5lVySXczGEad/SrP7LccWBQojYpsP6fx9a5zW0iy6ARkBFXJCL2rgQ7BdMNUwEN8Tc0w0OaKX6bUvtnI8FE256oqV9EBIiMknN9vdvD9oozN06ZChPbLhcPV85FAGC2Cyuqit4JnHVbCKBlPlOwGxiTX0kZXxbKOWs5Rniizxnhxumu+w0xxGyTutJuEkgkYiCCaJ/BSsDmWMhh5g/6X/cZ4xbC5oDSHBaU867fmvDylX+mRyBrF8lruDCkKcm43ps4UpvZc5Kh0Xz5LQpPhsw3WvBzEepYXuIruEB3ecksknQdpIlH6Di99vfXjyADe2npXhGsCciIjJS4T4HfbTQ0f2b6gp7h8+kom9nxRBTcmYKdMJ0IUfezgmtAb5XsihhzbmibiYEyrRzNW3k1UmnzBDUTQcDevAx/0n0r4qh8HQoAujy65kxu6fOf57PTn+GR4g/IBBx0fuaZRqbatweofvrzaIJP8Jxi4fp2jpro3sBQMI3PSEPkelIjFUM6gghB4tL+zH7vaYGVdmgsNtvN7uzcg4DnJHdI6GttJVwvmMRRaxZg7q7aKb2gJoXjFyOOZ1+oIAA='],
    'doze-mobile': [720, 1280, 'UklGRh4CAABXRUJQVlA4IBICAAAwDACdASoiADwAPrVQnkonJSKhrVZskOAWiWIAtdANhsjY5BX38zuzOXaQnHEYZLESjVDvQh3MVphD7zZ0NvMWXmLLIVoRH+baJ42Lm9XCcIOFMogu51TYsXTcupvtfNIznO4sl+FERrQAAP78Mw2dJ2cFetwOKdYdvrq8fJt/WraY356h7J8D5UNsNPbD8ulrC3N54ZvVyAU5PuptadIAxM4iD552fIcibrj4RzVJQo0hsm+okV+fH6htx1mbmtqWrVUgYaEMRrzx1QNIUDMvTeq/aRCmKed1mDhU1j1yVr17chwNvZjiIOfaLw2nI98zVcgc7MPsUNO076lkwRJL/wqugsBXhqdMVd0lqvKNKd5L2mQBk23k7TOJ8VV3nLEPbfIUGqtaslfksVfobcRMXd+DyoAWEcVzIG/oU69jQXxFeoJMdjaARayYwTqN135Jwpc+MWCbZOwZiCtWiz0M0vlWoWhnU8zQzH5HZIIgoPZBE8W3jRFNRyZkEc/iRAycJXCZfQxCflhR3PZBAsehB/aVhFcuE4o1OEmUFxUJ00zcsAnXiWL7sZnBX2ckb4TrV16voZjcvaaHl/IF1T+DbNEVoXMZ3uG2L8NAeAULoeHk8ahG3r8JFzNmlInsRF8COPo3mfzxAJ8OOp4CkMxMWaudade25Gtzpxi03dQJ4lZ+nuewz2AA3orFHYzBvG6AAA=='],
    'ryokan-desktop': [1440, 810, 'UklGRuwCAABXRUJQVlA4IOACAABQDQCdASo8ACIAPq1EnUmmI6MhMAqowBWJaAC7M3FXDz3viiz/3hqCymnpzixXf3YlbFu7XiSqugnxKf5KU75y0jXvruOnGZpAmNuP7C6L6hfajNGnOmGEJsh0U5Wmy6lvfN63Tanhjf29a8toRaWcDGAAAPZnMqgqvqQYlAT/qKNTleNQxyO5J08Y4kGw+zypKopo3hpRz+JTFDmu46zJlAQlL56+DTIv+VDJ0db4g5UvFDHiLmB/pmCJm0ff0ro0GiF6mKoVsR9vbeOEiOonzO46ote5bbV4+OPXPh8Q6sE9za1Se/m+7TJKg8N8rU61KzdzuxYMf8KXyskIBlJFxMPRvs6OzxG5uJioAMrJekKsVNW7zLvVjACuH27DC+XstJ+5aq4dZNFCp3pnLrR0pOjfPUZRaem+rZLkpmUa/Z4mLmN4kMVj77AABPFMRs9CQAQ4pC2ZcVecBSJexShuBi6pTfge5AJaRCczkps1PKUJjAB5ozQzxQIHq2i/M4vrxrGvxfpoPU3tpo5DixkoN/h2AAKyRCB/7HfYV+mMeMf0r/4omi3aEARWZpSy78DpLRwzFpUrA+n4YG3Jb6pfXxaeeQag5lcsUOEba4OLFe8FWOZL/wcHVY/FmzEyFRVvtK04hu+WsrRHuSpXJN57EYhdlzwK4tC5DCCZO55X7hWSKcnGsAoikuZP2w0Cj9ZeejvXmY6T1sdCUp9BMQRccemhZoUR2FWBWUmqzhnglMnaftEDqH09eRbBpcx7efohQnsseDezO8nxDrj3bQf23sxshDh0OrSzk12S2T/tE8zTWyQ8kuSrVhQlGd2qaGUW/dqKgjuFGNRQ+ht+wCR59W7oS5ik7qdSZXnbvr+vSFLnJLDUTCiuEfliB1CwkatR7V9MlndCAQ3UHqmMPXq2d6i3XF7aE1+PG0AcBFxRYMlKOw0uHdPIiokSAaHLycjlIlNumZ0gyBU31Cb5wAAA'],
    'ryokan-mobile': [720, 1280, 'UklGRt4CAABXRUJQVlA4INICAABQDQCdASoiADwAPrFKnEmnJKKhMB1aqOAWCWQAp0dyCi9+6QW/czXXC8ZgcDLj0yTO4hOt0NRtl/F1lMXx6F1aT+7bSqHMCBt0v44dYqZuXSdFDeNSAYZBkp2mNTMTOg0oEhWmv79K9dXQZIgDgXHNuoAAAP1Imo2zP/YUMBi3m9bTbBusiyQeQrcDOgt3uP+asF78IDAcnde0lcF5VpEjB7g8Myso5TGl1GRI8Kn7QOxiIwTYViK+X+5cF6/T/G5/usQXaYm10Cywl3fwsPwwmsGIsnMtWMTixPo23a/bkV7mXG2bP0argTsrtZEzhOzjouhd6ga6DUwxe5iIpEc3kDTyZT4NtisxtjTD6sXFbNWKLcw6ihP3vFQzyF34FEGihPoxOikZUY0iVQjnQEV/AUxkb4Oiw4K2Br2ivno97KK1qOTd23sKHfxKcv6R6vLEx5HKf1J8g1zDgwKsdXD/jba/smXR481ewpJhCROomxUqc6DAaQGEWuUqooshXnpmUB4EilZima82j0mtmkfcRjpCWsApVIpFC9ElhV8ztbtYqUWNSusElXvXgXGtrcGkEdj0fYflzlQlhpZGwjZzug8Zaa61kKcI293GeKDDOKh1Yx10z1UpHZhqroUlciMQectHp2qpgObfGmQ4k0NZhrf6OQDw/lHHl8rjginT5VZvaKIG6dOeVa18WxFRfMomrdkjSOjzKLGh2JgeiH1mGCWjFdPlt4KavgLhyjhqajX837fm22q1qRelBtPOhMMMO2QdpreDr7FWdWPLnTLPY41kAhxc6T6vrwh0GpqjpznB99DuFsanP7ZvZqUryd1lNalZJ4DMNtKzrugUurZGVwWaWkExFTzO4wIn9/3AaXnLwD4Fakr+Ro84RqbydrTKFAZyf/9p93h+WM3AguZPCaKqu5Tz/TcPDKgdE3G4cAqXP6ne5w5/LsS/Ch6Sbc8AAA=='],
    'ryokan-day': [2560, 1440, 'UklGRgIDAABXRUJQVlA4IPYCAACwDQCdASo8ACIAPq1EoEmmI6OhMrtpmMAViWQArDOYBBundUTOFiUa9lRzopxqreb1atM9AtfhdwG8mJDFgRjbNqdXJc03trYzPN/nCiZ9AWyzze9MZPhyvYiOFc+KEDtWl2/xDT8tN4IoL9PvxeJ8qY/yBmnAAP71tO9qXnvTuu4W8InG5g4Eht+cRLrYn21+ryYbXt/OciPq43p9WX/aEbsuVz2IOS27Qqj3j/rfSHNEd2tcCWuhzCc+rvWm77fUG6SjQ0EjLorHHnMqOzDXe+n6i5vhaV3/pHOuZB8T9nAn3aUy2Dz0lsDsXwPCOGbtJzbelZXRBIxBkIzC28Dpctdi0UfjdFRt0IZZF3EeFqLH+zZ/GoMyvPwT92UFUtAMsDbkCCm1lsxlfbKGKE5ubWDLRhICEIDhkQHM8KIaube+sZgNKqCwD6KYVYVaq21UjIeRRZyfohaX//hqK7nZ8wc9g5z11lsIuG44galcPaK5zgdKKo+spU23/6viE/TBJI4tpnssoGP5lWalZfZ7hTUB7g32aa9o0Q12qVVTVwNDkURVyWt9qAQ8cEehPjTtXA5vIDvVaor9Ov3/puU1r51ANBVPgsYp9+oDMX1K00q0cqKJP+nW13ZktezQV5gE/dbYsKrpe5jhZu2ROT6BknTaXIXKdHsQH1nQFEJ4Ct/HbpciBqOwN5KhgjzLY/sB+HbnegYzO2P32I995rKDYxM5wtBtR/WLPW4kfoVGegLfxHgDtcgDf4SdKGqltdWMlLfYI7TZam3ndjocktiH5cCIfmQCkajCJfy0CS7H5DTuow0BhiS9ySRJh4UwQWmA6HaK7II0WbpFe21HzaSjAEHfNq9V1vTkThNeTV5T2c7/V+rtf9+wu7QdWEQn7j0c1G2c8ASURKwXktRLOFJMFOHfudy6a8ajWP1J1ssGSzQn5ZF/4aKtwR0B+ewDG4xv4tdWygYV6gyGaI1KJzNoo2MsbXwfiEU5KJjC+LexwOIRLUAAAA=='],
    'silk-haesol': [900, 1600, 'UklGRp4CAABXRUJQVlA4IJICAACQDQCdASoiADwAPrVWoE0nJKMiJXgMyOAWiWQAqS1BVR6UjP3n9ZD1Zf6oakumzaAKLHv5ELF4sNvwpVYtEcfs823o9Odfh7gNvAwt5PrutxNeH36fH8Fclf9K8uPWK1mby0xDUs+eHqtdAKmn1yvsja4oxoAA/u/RfmzIoJJCmcaqBvYsYPeEVNYovd0T4qUKzBSYoA1M0sJcFQ7sC3FxbUh8zgeUMzrtgRI6k5j4VSTI5ZJSiu7XZffJDjQM16ea90OIM+IrXYtp75uqlrUItoKnK9w+Md6zGpFSJcbd3JXR9K3oCX5FDms0uEk26ytqH/BORflghPDcjy+2TxSZbmdtx3m7FQEliFvPcIB1drOVEfqcJ0Fc8lrqNk/EYfIJOCgwQHFXgdCLxoX0MbvzEwDMuGlVIcGFVi5m83oyJUfKTWv306kKuRdFeUeKROz+3yU6QS4qRQqOZppR7kwUBJMg+7GgZPAd4VD6njKqsObKs7WBT+ae53NaYweIxArUwmMN+KUg/DIFBoHlIv2p1c14RLEeSSRp5pRJHCfC82cw7W5eEZ5Md/gB+mvThtPE4xPvOjQW0KNYKYcUv7QCZN3wSXijpSHV1KiQbowUcvaVouRbPTk2AwStGfuFAWWDVzKzFYZp/a9Q2lWalZ0NnJVnwLPGzDXJW6BsXS4qbEGAeFfAMD5DqObfduu6H9V0Y7p50mRgdgceWFQuQyPYqlrtT7V0//UoLgQa/6hG8zLoU0eoDgxCnPRobO9dawmQLipYE1RKcmlCvSWnSyZ/pnsfJqJesyj0ZwGKsVhjDzd+8OnNnWJc/L+cPu9qQYn5dxvg9PDYIrZMZVDo7BPnacAw1Rd2+PjsLNAt3wCxYAAA'],
    'silk-seoa': [900, 1600, 'UklGRhACAABXRUJQVlA4IAQCAAAQDACdASoiADwAPrVMn0ynI6KiKrgKAOAWiWUAxBt/CoY9hd9g1pRGkUo8L1dcxFsnNl/wgNxTLdi/z2pku+CwUMop5agr+n6T4vzU/VxTunjYjRQyS3+eGmECil1u87bOXD30nWDPiAAA/v5uY476/fIS7bw2fNwo0S3Oc+CkJlIepR5fzNIhgxbM9U4CX9/9ZYFX8YP43jcilRC+VHExOHtOg5N1HQrHZsktihyj8BDiRRPs1ACqBGXxbKDzqcAqgKdf5Y9/1dbzXuXjU041r+Blvo4ZcLz7iGnxHYCOIMr0i5JvjDpIPZNZ/twOAKVgPSWfSSNK+8Z+begLZeDK+R5SF8R/iPMoDbhfpT1seWgj8aq8Tc/T3LnbswRf08xWoFm4mN8qBrVg0JzSWpKQb9y29lwlzt5SgBHF2ISLYMafqEq+MnpYp5A5d1IsdNbmSXs+wnCcXpVpeTaCs2KsDM4u8Snk//Ddbd2WQn68oEkToLqmd5Sbeupy17M8z8v/aQ0yQ9qDuSOkLx8dKfxF+2u4x4JSQoGSJI5WwXAPOgcMv4wn1rs2FRXBQJFFR2QNngm5CQzd0gDrSltwFpo7NX13KaK/Lqr9c9mPDHONQ4pncPG4DqDKKzvEB00DMibPOaE/VKs365t4l4kwIjKMA7lRCLA01p2EsF9DdZk21J9gAAA='],
    'silk-snow': [900, 1600, 'UklGRiYCAABXRUJQVlA4IBoCAACwCwCdASoiADwAPqlCm0mmI6KhMrkuYMAVCUAYg4z3wFmhg3pL2jitfUgUoPGnM+o7eydgzdB6TqKCos0Ak5u64hgsGTvJ+PcrtOoBHgNfTgNKkJs5Dhvd4qj06hHabJRzvDpAwNAA/Rx2RWtmdQH0MDMoBxwgY10cLI3TCwvYhhj/E8/4Sx+r+eFfzGkv3TEVr52pZ+Zeg5QmhIrBbI/dsLeFNwu+9By9dEmNkBCbScswrUERvHYzlevfM09wyC48i+Z2hc0IWvC0JIvNV0FCkHULhzNqVME+X3Jg2L6bEHCG7uHrScpD2hA4aNPfd23Qmg49o3KpeVYzNMgGd5pvF32D8WfN4P0sGimO3jrv0JOK3BSPN8O1GRP+pCyijT6U174PBTFWWZEbD7M1KXFXtqhVZ5Xr560+sV542glIuxbws+exc1+IaCNjXjHBbHOESVPo8FavN9bt+TCo+siK7n77XeILQ2oSKY1+TR9zNnZCliUVEiaf4MN8uPFctNRQI2DxHJ2WhJKFauOhBox9MA2FrNxU6wO0wKJIXdYvhRZTYPBu0FYD5yHG4bn3EVmk4C4+8iz4ZhFE7KxLo7mM1VsSb904xPHeR4nyNEdBDi3Lxac3kvT4wTbCW7/jQG8lpqEUm74uVryg9G3jLlZUlRnkLbM+hdW+VEWEBI7RmRaarvKNZxuIxV0YNdkT6WjyrTEsHlu/AAAA'],
    'silk-yubin': [900, 1600, 'UklGRv4CAABXRUJQVlA4IPICAAAQDgCdASoiADwAPrFGmkmnI6IhMBquqOAWCWUAzi/8qUfO/7NldUkVn8tH6263oZy0A6hJXeGxchxdJSl+/Rl/JlM1/THoWNZfHoZangap4XKBcYGhv45QvlDTm4uZzECppwUrz27nrUtfBvo5b7xWzgbOUKpg+QAAAP75FFLmuSLq+11xXfdxcB1Tv8x//+B2uQnyfmgrus2ZKUJxWl+GjGusncp4LuX+nAv/4/OY/s8EcnlX7N4RT2Cfo5aYgSaQJ5Z9usXsYpuWRzUvyT7v2QNWl+h/uzsdSRJTYKMCrBebSkjIRQwCFPKeZfHj3AzHQoc16sOMJVglj0zfSVhYr/e7cC/0oo0rnXEki7wMm6Hx3I8iXmkS7Nod0QpKMIjLl5XXUZyHX/5ntkrwdlTh2POP0bKOKRvuyzxwHdUgTfaGiafTcXCP+RztTKeER8B8dpqgznsa3KH0MfjcylOvi96st54dBVzp9+hD34vh4gFRTZdCq0bFxfWOOmKjuhkVLMUv/OHRsXrHSaINZqRLXYiSoV4XZcH107srcdm2FUXwGM6fjf+N4zedmXIqmxhD4pcvR3tzeKktBQaPvyzD/sTeOam3mYtFxa4G2N+P1Xog9RdLOAdGHDHqgc/h2C0jpNRzM43FTjJUCwkdEjyS+ls+q4NMuNeUVmd7nEWxIBK2ANDSXsMs5XrKk6MrRgVObSQ0G42USdIZ3UCBYWdG5Hb+tqXczQh+hGop6p0kZtNVMKyoeLy7XusWKQ8dv7LBfAEgDKb1lv4GczJq2xYrSe8mPMUti6aQEtsZLMUNehWXxt2skOjSXz9mLm+LaeEKxz5lbjQI2TmMvTrkapZUQufEijkKbk70dgV9vFTXocgdx3+5TzEgsytgSgZdea/lXoYmQWWiXf7ZoEHK1b018lF9msNhhEhys+hteO7toz7ZkWUJFXZu7Gnf6RuuV+afQY/F86Oph8yb1DfCaoBAzNmbAGgxntqxToEV4EsHAAAA'],
    'silk-ryokan': [900, 1600, 'UklGRgYDAABXRUJQVlA4IPoCAABQDwCdASoiADwAPrFEnEmnI6KhMB1aqOAWCWIAnTMqzCfktOb1uh25/+5APf/r7nEdzRht8vOTg7ldMK1u9J9wbCWXRG4hVADtQ/JDQev6WsOTwIsM8LxgvWrkO7bnPJdqCl36OuiFo53vi99L9ko6Y+/X1KqH74rqlvLRl7Rou51AAAD+8YDKxHESkuY1MPrAFiMegM3wjvMuAz0k2p5O9GvHd0A9pLQs2pNHmUCvbSVPmjPeVwjPniv6EYjqgkTGZisEoR++v9vj/kBWhLWHF3mY7lkK5GnmlUL7zI7FQhoiqjMG/0Kzu6GpqxHyEJb3OFCScet3EvmsQUs0OZrM5Ewxo3+sEAjiOPrieBIrj68IhuwqAdCAPZf9nrQHpFeUwm41QhoeJS0uWUW27iqm+bRz1yd3qD3FqUHb4EjEVAaogNV1cwjyn9qXBAt5akD8OArrCTGxSdxqhfony1kwjPhGsFr/g7F5X3VKHMkvNyT/GqeUTddaYMhATSL3moMmLV3cJfMHTFzTjrv/uLYbJ1F4iMnI5mq3FaBHw4oULfgCYeZg63ySRdKja7IVrwnJD/uns6tLKpVI+/5gzjhaS3MAXWx4yXfwKtrDZFXG1D5S1QWN3xqJZBPazdd+zukPTw56CdmAIDN6Qqs/G5es2HI+AwWfJeWEJtm7C8PmD9iro8/VxMJL0IUdckMFo8ngMgOtTXofMcwmmjswySc70UsK4/V9nFAQCvA3TuyANpFP7AA5BNbmpNjkg0TzVNcY57XcYZxmdBGGkiqbA5ZQVtOYqBbILtfPgL1+EeOtkxvRg6PeKvHNOdj6mYyR6Gq4wr4HRL9e/pjoI0PN1KdJQCGzlO9HH5ub2X1mJu9C49oxYLYEYKjTvVXAWXKTA0+H35Al9gTxxLLx+d5bAjuIkQy6xVNd+j2BWyQQrb73Bg/5kU2vxvE9uBfwulMfIoTXIBGMsdDTjH09WJFz2zS5wHyCA22FljWCOEagEd443y3P+behlCrAGgA='],
  };
  const plates = gl => { const pulls = new Map(), clock = () => performance.now();
    return {
      /* S: { tex, ok, w, h }. put(canvas) hands back a mipmapped texture */
      rough(S, src, put) { const k = SKETCH[src.split('/').pop().replace(/\.\w+(\?.*)?$/, '')]; if (!k) return S; const im = new Image();
        im.onload = () => { if (S.ok) return; let c = im, w = im.naturalWidth, h = im.naturalHeight;
          for (let i = 0; i < 3; i++) { const d = document.createElement('canvas'); d.width = w *= 2; d.height = h *= 2; const g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); c = d; }
          S.tex = put(c); S.w = k[0]; S.h = k[1]; S.rough = true; };
        im.src = 'data:image/webp;base64,' + k[2]; return S; },
      /* the real picture is in S.tex. Only somebody who was looking at the sketch sees the focus move */
      land(S) { if (!S.rough) return; S.rough = false; if (clock() - (S.seen || -1e4) < 400) { const from = Math.log2(Math.max(S.w, S.h) / 72); pulls.set(S.tex, { t: clock(), from }); gl.bindTexture(gl.TEXTURE_2D, S.tex); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MIN_LOD, from); } },
      tick() { if (!pulls.size) return; pulls.forEach((p, t) => { const k = Math.min(1, (clock() - p.t) / 900), e = 1 - (1 - k) ** 3; gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MIN_LOD, k < 1 ? p.from * (1 - e) : -1000); if (k >= 1) pulls.delete(t); }); },
      /* load an image, and again if the network drops it. decode() may wait for a frame the browser never schedules, so it gets a second and no more */
      fetch(src, done, low) { let n = 0; const go = () => { const im = new Image(); im.decoding = 'async'; if (low) im.fetchPriority = 'low';
        im.onload = () => Promise.race([im.decode ? im.decode().catch(() => {}) : 0, new Promise(r => setTimeout(r, 1000))]).then(() => done(im));
        im.onerror = () => { if (n++ < 3) setTimeout(go, 1500 * n); }; im.src = src; }; go(); }
    }; };

  window.CHOAM_FILM = Object.freeze({ COMMON, FULL, DAWN_F, plates });
})();
