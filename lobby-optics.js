/**
 * Optical Living Lobby Engine (WebGL2) for DOZE: Seonjam W11_R1 dark corridor.
 *
 * - Calibrated optical rack-focus DoF (48-tap Golden-Angle Vogel disk Poisson bokeh
 *   with mip-filtered gather + 2-layer foreground/background occlusion compositing so
 *   defocused foreground Yeji melts smoothly over sharp corridor with zero cutout halo).
 * - Cursor-driven interactive rack-focus DoF across the full depth range [0.04, 0.96]:
 *     1. Right copy and site chrome lock focus at 0.06 without blocking the artwork.
 *     2. Wide 17-tap Gaussian CPU depth & face-mask neighborhood + critically damped cinema follow-focus (tau 0.45s).
 *     3. Dynamic shallow-DoF aperture deepening when hovering Yeji's face/near silhouette (tau 0.38s),
 *        full-depth window/corridor autofocus with foreground Yeji bokeh, plus 3.5s idle / pointerleave return.
 * - Zero per-frame GPU readback: W11_R1_depth.png is rasterized once onto a 256x144 offscreen canvas.
 * - Signature entry rack-focus pull (0.65 -> 0.06 over 1.15s) onto Yeji's eyes.
 * - 24fps fine 35mm monochrome silver-halide film grain (luminance bell-weighted).
 * - Slow ~17s overcast coastal cloud-drift light breathing strictly on corridor windows & floor reflection.
 * - Video-ready `setSource(imgOrVideo)` interface for seamless Kling 4.0 loop playback.
 * - Pauses RAF, pointer listeners and source video outside the active plate.
 */

export const LOBBY_OPTICS_CONFIG = Object.freeze({
  focusYeji: 0.06,
  focusEntryStart: 0.65,
  focusCorridorDrift: 0.56,
  focusInteractiveMin: 0.04,
  focusInteractiveMax: 0.96,
  entryPullSec: 1.15,
  firstLingerSec: 5.5,
  cycleSec: 14.0,
  cycleHoldYejiSec: 7.0,
  cycleDriftOutSec: 3.0,
  cyclePullBackSec: 4.0,
  followFocusTauSec: 0.45,
  apertureTauSec: 0.38,
  idleReturnSec: 3.5,
  sampleRadiusPx: 28,
  depthBufferWidth: 256,
  depthBufferHeight: 144,
  maxCoC: 0.019,
  faceHoverMaxCoC: 0.027,
  fgCoCScale: 0.95,
  cocDeadzone: 0.11,
  faceHoverDeadzone: 0.08,
  cocRange: 0.625,
  faceHoverCocRange: 0.525,
  faceHoverNearDepthMax: 0.22,
  faceSharpen: 0.26,
  grainAmount: 0.036,
  grainFps: 24.0,
  cloudStrength: 0.075,
  dustEnabled: false,
  desktopFocal: Object.freeze([0.60, 0.38]),
  portraitFocal: Object.freeze([0.405, 0.30]),
  depthMapUrl: new URL('./assets/seonjam-lobby/W11_R1_depth.png?v=20261216r2', import.meta.url).href
});

const LOCK_SELECTOR = '.caption, .prod-copy, .mast, .deck, .index-rail, .thread';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

// Precomputed 17-tap Gaussian disk (center + 6 inner + 10 outer) for hair/shoulder-edge jitter suppression.
const DEPTH_SAMPLE_TAPS = (() => {
  const raw = [{ dx: 0, dy: 0, w: 1.0 }];
  const wInner = Math.exp(-0.5 * Math.pow(0.5 / 0.55, 2));
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3;
    raw.push({ dx: 0.5 * Math.cos(a), dy: 0.5 * Math.sin(a), w: wInner });
  }
  const wOuter = Math.exp(-0.5 * Math.pow(1.0 / 0.55, 2));
  for (let k = 0; k < 10; k += 1) {
    const a = ((k + 0.5) * Math.PI) / 5;
    raw.push({ dx: Math.cos(a), dy: Math.sin(a), w: wOuter });
  }
  const sumW = raw.reduce((acc, t) => acc + t.w, 0);
  return Object.freeze(raw.map((t) => Object.freeze({ dx: t.dx, dy: t.dy, w: t.w / sumW })));
})();

/**
 * Exact JS mirror of GLSL `computeCoverUV(vec2 screenUV)`.
 */
export function computeCoverUV(
  screenU,
  screenV,
  viewW,
  viewH,
  texW,
  texH,
  focal = LOBBY_OPTICS_CONFIG.desktopFocal
) {
  const viewAspect = viewW / Math.max(viewH, 1);
  const texAspect = texW / Math.max(texH, 1);
  let visX = 1;
  let visY = 1;
  if (viewAspect < texAspect) {
    visX = viewAspect / texAspect;
  } else {
    visY = texAspect / viewAspect;
  }
  const fx = Array.isArray(focal) ? focal[0] : LOBBY_OPTICS_CONFIG.desktopFocal[0];
  const fy = Array.isArray(focal) ? focal[1] : LOBBY_OPTICS_CONFIG.desktopFocal[1];
  const originX = fx * (1 - visX);
  const originY = fy * (1 - visY);
  return [
    clamp(originX + screenU * visX, 0.0005, 0.9995),
    clamp(originY + screenV * visY, 0.0005, 0.9995)
  ];
}

function analyticFallbackDepth(u, v) {
  const fgX = (u - 0.435) / 0.11;
  const fgY = (v - 0.54) / 0.34;
  const fgMask = 1 - smoothstep(0.75, 1.15, Math.hypot(fgX, fgY));
  const vp = Math.hypot((u - 0.574) / 0.46, (v - 0.33) / 0.52);
  const bgD = clamp(0.94 - 0.54 * vp, 0.38, 0.96);
  return lerp(bgD, 0.07, fgMask);
}

function analyticFallbackFaceMask(u, v) {
  const fgX = (u - 0.435) / 0.11;
  const fgY = (v - 0.54) / 0.34;
  const fgMask = 1 - smoothstep(0.75, 1.15, Math.hypot(fgX, fgY));
  return Math.exp(-0.5 * (Math.pow((u - 0.429) / 0.055, 2) + Math.pow((v - 0.362) / 0.085, 2))) * fgMask;
}

function sampleChannelNeighborhood(channel, width, height, uvX, uvY, radiusPx) {
  const C = LOBBY_OPTICS_CONFIG;
  const rx = (Number(radiusPx) || C.sampleRadiusPx) / 1920;
  const ry = (Number(radiusPx) || C.sampleRadiusPx) / 1080;
  const maxX = width - 1;
  const maxY = height - 1;
  let acc = 0;

  for (let i = 0; i < DEPTH_SAMPLE_TAPS.length; i += 1) {
    const tap = DEPTH_SAMPLE_TAPS[i];
    const su = clamp(uvX + tap.dx * rx, 0.0005, 0.9995);
    const sv = clamp(uvY + tap.dy * ry, 0.0005, 0.9995);
    const fx = su * maxX;
    const fy = sv * maxY;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = x0 < maxX ? x0 + 1 : maxX;
    const y1 = y0 < maxY ? y0 + 1 : maxY;
    const tx = fx - x0;
    const ty = fy - y0;
    const row0 = y0 * width;
    const row1 = y1 * width;
    const v00 = channel[row0 + x0];
    const v10 = channel[row0 + x1];
    const v01 = channel[row1 + x0];
    const v11 = channel[row1 + x1];
    const v = (v00 + (v10 - v00) * tx) * (1 - ty) + (v01 + (v11 - v01) * tx) * ty;
    acc += v * tap.w;
  }
  return acc;
}

/**
 * Sample a wide 17-tap Gaussian disk around (uvX, uvY) from the cached CPU depth buffer
 * (with bilinear interpolation) and clamp to [focusInteractiveMin (0.04), focusInteractiveMax (0.96)].
 */
export function sampleDepthNeighborhood(
  depthBuffer,
  uvX,
  uvY,
  radiusPx = LOBBY_OPTICS_CONFIG.sampleRadiusPx
) {
  const C = LOBBY_OPTICS_CONFIG;
  let acc = 0;

  if (depthBuffer && depthBuffer.data && depthBuffer.width > 0 && depthBuffer.height > 0) {
    acc = sampleChannelNeighborhood(depthBuffer.data, depthBuffer.width, depthBuffer.height, uvX, uvY, radiusPx);
  } else {
    const rx = (Number(radiusPx) || C.sampleRadiusPx) / 1920;
    const ry = (Number(radiusPx) || C.sampleRadiusPx) / 1080;
    for (let i = 0; i < DEPTH_SAMPLE_TAPS.length; i += 1) {
      const tap = DEPTH_SAMPLE_TAPS[i];
      const su = clamp(uvX + tap.dx * rx, 0.0005, 0.9995);
      const sv = clamp(uvY + tap.dy * ry, 0.0005, 0.9995);
      acc += analyticFallbackDepth(su, sv) * tap.w;
    }
  }

  return clamp(acc, C.focusInteractiveMin, C.focusInteractiveMax);
}

/**
 * Sample Yeji's face mask (B channel of W11_R1_depth.png) across the same 17-tap Gaussian disk.
 */
export function sampleFaceMaskNeighborhood(
  depthBuffer,
  uvX,
  uvY,
  radiusPx = LOBBY_OPTICS_CONFIG.sampleRadiusPx
) {
  const C = LOBBY_OPTICS_CONFIG;
  if (depthBuffer && depthBuffer.faceData && depthBuffer.width > 0 && depthBuffer.height > 0) {
    return clamp(
      sampleChannelNeighborhood(depthBuffer.faceData, depthBuffer.width, depthBuffer.height, uvX, uvY, radiusPx),
      0,
      1
    );
  }
  const rx = (Number(radiusPx) || C.sampleRadiusPx) / 1920;
  const ry = (Number(radiusPx) || C.sampleRadiusPx) / 1080;
  let acc = 0;
  for (let i = 0; i < DEPTH_SAMPLE_TAPS.length; i += 1) {
    const tap = DEPTH_SAMPLE_TAPS[i];
    const su = clamp(uvX + tap.dx * rx, 0.0005, 0.9995);
    const sv = clamp(uvY + tap.dy * ry, 0.0005, 0.9995);
    acc += analyticFallbackFaceMask(su, sv) * tap.w;
  }
  return clamp(acc, 0, 1);
}

/**
 * Dynamic shallow-DoF aperture boost [0..1] when hovering Yeji's face or near silhouette.
 * Always 0 over site controls or the corridor/window.
 */
export function computeFaceApertureBoost(sampledDepth, faceMask = 0, menuLocked = false) {
  if (menuLocked) return 0;
  const C = LOBBY_OPTICS_CONFIG;
  const faceDrive = smoothstep(0.12, 0.45, Number(faceMask) || 0);
  const nearDrive = (1 - smoothstep(0.11, C.faceHoverNearDepthMax, Number(sampledDepth) || 1)) * 0.85;
  return clamp(Math.max(faceDrive, nearDrive), 0, 1);
}

function isCopyZone(clientX, clientY, target, container, canvasRect) {
  if (target instanceof Element && target.closest(LOCK_SELECTOR)) return true;
  const copy = container?.querySelector('.prod-copy, .caption');
  if (!copy || canvasRect.width < 861) return false;
  const copyTop = copy.querySelector('.cap-meta').getBoundingClientRect().top;
  const lockTop = Math.min(copyTop, canvasRect.top + canvasRect.height * 0.48);
  return clientX >= copy.getBoundingClientRect().left && clientY >= lockTop;
}

/**
 * Rail #2: Exact frame-rate-independent critically damped cinema follow-focus integrator.
 * Zero overshoot, smooth brass-gear acceleration/deceleration, dt clamped to <= 0.1s.
 */
export function stepFollowFocus(
  current,
  velocity,
  target,
  dtSec,
  smoothTimeSec = LOBBY_OPTICS_CONFIG.followFocusTauSec
) {
  const dt = clamp(Number(dtSec) || 0, 0, 0.1);
  const tau = Math.max(0.05, Number(smoothTimeSec) || LOBBY_OPTICS_CONFIG.followFocusTauSec);
  if (dt <= 0) return { value: current, velocity };
  const omega = 2 / tau;
  const exp = Math.exp(-omega * dt);
  const change = current - target;
  const temp = (velocity + omega * change) * dt;
  const nextVelocity = (velocity - omega * temp) * exp;
  const nextValue = target + (change + temp) * exp;
  return { value: nextValue, velocity: nextVelocity };
}

/**
 * Pure deterministic baseline focal-depth schedule (initial entry pull + Yeji idle hold).
 *
 * - Entry (0.00s -> 1.15s): pulls softly from corridor depth (0.65) onto Yeji's eyes (0.06).
 * - Idle / mobile settle (>= 1.15s): holds razor-sharp on Yeji's eyes (0.06) with subtle breathing.
 */
export function computeLobbyFocusDepth(elapsedSec) {
  const C = LOBBY_OPTICS_CONFIG;
  const t = Math.max(0, Number(elapsedSec) || 0);
  if (t < C.entryPullSec) {
    const p = clamp(t / C.entryPullSec, 0, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    return {
      focusDepth: clamp(lerp(C.focusEntryStart, C.focusYeji, eased), 0.02, 0.98),
      phase: 'entry_pull'
    };
  }
  const breath = Math.sin(((t - C.entryPullSec) / C.cycleHoldYejiSec) * Math.PI * 2) * 0.004;
  return {
    focusDepth: clamp(C.focusYeji + breath, 0.02, 0.98),
    phase: 'yeji_hold'
  };
}

const VERT_SRC = `#version 300 es
precision highp float;
out vec2 vScreenUV;
void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  vScreenUV = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5);
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vScreenUV;
out vec4 outColor;

uniform sampler2D uColorTex;
uniform sampler2D uDepthTex;
uniform vec2 uViewSize;
uniform vec2 uTexSize;
uniform vec2 uFocal;
uniform float uFocusDepth;
uniform float uMaxCoC;
uniform float uFgCoCScale;
uniform float uCocDeadzone;
uniform float uCocRange;
uniform float uApertureBoost;
uniform float uFaceSharpen;
uniform float uTime;
uniform float uGrainAmount;
uniform float uCloudStrength;
uniform float uHasDepthMap;

const int TAPS = 48;
const float GOLDEN_ANGLE = 2.399963229728653;

vec2 computeCoverUV(vec2 screenUV) {
  float viewAspect = uViewSize.x / max(uViewSize.y, 1.0);
  float texAspect = uTexSize.x / max(uTexSize.y, 1.0);
  vec2 vis = vec2(1.0);
  if (viewAspect < texAspect) {
    vis.x = viewAspect / texAspect;
  } else {
    vis.y = texAspect / viewAspect;
  }
  vec2 origin = uFocal * (vec2(1.0) - vis);
  return clamp(origin + screenUV * vis, vec2(0.0005), vec2(0.9995));
}

float calcCoC(float depth) {
  float diff = abs(depth - uFocusDepth);
  float base = clamp((diff - uCocDeadzone) / max(uCocRange, 0.05), 0.0, 1.0);
  float fgWeight = mix(uFgCoCScale, 1.0, smoothstep(-0.08, 0.08, depth - uFocusDepth));
  return base * fgWeight;
}

vec3 sampleAux(vec2 uv) {
  if (uHasDepthMap > 0.5) {
    return texture(uDepthTex, uv).rgb;
  }
  // Smooth analytic fallback if depth texture has not decoded yet
  vec2 fg = vec2((uv.x - 0.435) / 0.11, (uv.y - 0.54) / 0.34);
  float fgMask = 1.0 - smoothstep(0.75, 1.15, length(fg));
  float vp = length(vec2((uv.x - 0.574) / 0.46, (uv.y - 0.33) / 0.52));
  float bgD = clamp(0.94 - 0.54 * vp, 0.38, 0.96);
  float depth = mix(bgD, 0.07, fgMask);
  float winM = smoothstep(0.64, 0.70, uv.x) * (1.0 - smoothstep(0.84, 0.88, uv.x)) * (1.0 - fgMask) * 0.5;
  float faceM = exp(-0.5 * (pow((uv.x - 0.429) / 0.055, 2.0) + pow((uv.y - 0.362) / 0.085, 2.0))) * fgMask;
  return vec3(depth, winM, faceM);
}

float interleavedGradientNoise(vec2 pixelCoord) {
  return fract(52.9829189 * fract(dot(pixelCoord, vec2(0.06711056, 0.00583715))));
}

float silverHalideNoise(vec2 pixelCoord, float frameIdx) {
  vec3 p3 = fract(vec3(pixelCoord.xyx) * 0.1031 + frameIdx * 0.0731);
  p3 += dot(p3, p3.yzx + 33.33);
  float n1 = fract((p3.x + p3.y) * p3.z);

  vec3 p4 = fract(vec3((pixelCoord + vec2(17.0, 31.0)).xyx) * 0.1031 + frameIdx * 0.1193);
  p4 += dot(p4, p4.yzx + 33.33);
  float n2 = fract((p4.x + p4.y) * p4.z);
  return (n1 + n2 - 1.0);
}

void main() {
  vec2 uv = computeCoverUV(vScreenUV);
  vec3 aux = sampleAux(uv);
  float centerDepth = aux.r;
  float centerWinMask = aux.g;
  float faceMask = aux.b;
  float centerCoC = calcCoC(centerDepth);

  float texAspect = uTexSize.x / max(uTexSize.y, 1.0);
  vec2 aspectScale = vec2(1.0 / texAspect, 1.0);

  // 16-tap 2-ring foreground scatter probe: detects defocused foreground (Yeji) reaching
  // across adjacent in-focus corridor pixels for smooth translucent bokeh bleed with zero cutout seam.
  float fgProbeCoC = 0.0;
  if (uFocusDepth > 0.18 && centerDepth > 0.18) {
    float maxFgCoC = uFgCoCScale;
    vec2 maxFgRad = aspectScale * (uMaxCoC * maxFgCoC);
    for (int p = 0; p < 16; p++) {
      float fp = float(p);
      float ringFrac = (p < 8) ? 0.48 : 0.96;
      float ang = (p < 8) ? (fp * 0.78539816) : ((fp - 7.5) * 0.78539816);
      vec2 pUV = clamp(uv + vec2(cos(ang), sin(ang)) * (ringFrac * maxFgRad), vec2(0.001), vec2(0.999));
      float pDepth = sampleAux(pUV).r;
      float pCoC = calcCoC(pDepth);
      float reach = ringFrac * maxFgCoC * 0.75;
      float nearLayer = smoothstep(0.10, 0.20, centerDepth - pDepth) * smoothstep(0.06, 0.16, uFocusDepth - pDepth);
      fgProbeCoC = max(fgProbeCoC, pCoC * nearLayer * smoothstep(reach - 0.10, reach + 0.10, pCoC));
    }
  }

  float gatherCoC = max(centerCoC, fgProbeCoC);
  vec3 color = textureLod(uColorTex, uv, 0.0).rgb;
  float winMask = centerWinMask;

  if (gatherCoC > 0.015) {
    vec2 radiusUV = aspectScale * (uMaxCoC * gatherCoC);
    float radiusPx = uMaxCoC * gatherCoC * max(uTexSize.y, 1.0);
    float bgTapLod = clamp(log2(max(radiusPx * 0.15, 1.0)), 0.0, 2.2);
    float fgTapLod = min(bgTapLod, 1.9);
    float jitterAngle = interleavedGradientNoise(gl_FragCoord.xy) * 0.45;

    float centerFgMask =
      smoothstep(uFocusDepth - 0.04, uFocusDepth - 0.16, centerDepth) *
      smoothstep(0.05, 0.22, centerCoC);

    // Smoothly soften stray depth-ramp hair pixels sitting directly inside Yeji's foreground bokeh fringe
    float fringeSoftCoC = max(centerCoC, fgProbeCoC * 0.42 * smoothstep(0.08, 0.42, fgProbeCoC));
    vec3 bgAccColor = color * (1.0 - centerFgMask);
    float bgAccWin = centerWinMask * (1.0 - centerFgMask);
    float bgAccWeight = 1.0 - centerFgMask;

    vec3 fgAccColor = color * centerFgMask * 0.85;
    float fgAccWin = centerWinMask * centerFgMask * 0.85;
    float fgAccWeight = centerFgMask * 0.85;
    float fgCovSum = centerFgMask * 0.85;

    for (int i = 0; i < TAPS; i++) {
      float fi = float(i);
      float r = sqrt((fi + 0.5) / float(TAPS));
      float theta = fi * GOLDEN_ANGLE + 0.37 + jitterAngle;
      vec2 sUV = clamp(uv + vec2(cos(theta), sin(theta)) * (r * radiusUV), vec2(0.0005), vec2(0.9995));

      vec3 sAux = sampleAux(sUV);
      float sDepth = sAux.r;
      float sCoC = calcCoC(sDepth);
      float tapDist = r * gatherCoC;

      // Foreground defocused bokeh layer (objects closer than focal plane)
      float tapFgMask =
        smoothstep(uFocusDepth - 0.04, uFocusDepth - 0.16, sDepth) *
        smoothstep(0.05, 0.22, sCoC);
      float fgReach = smoothstep(sCoC + 0.06, max(sCoC - 0.04, 0.0), tapDist);
      float fgW = tapFgMask * fgReach;

      // Background & focal-plane layer
      float bgW = 1.0 - tapFgMask;
      // Guard 1: Sharp foreground (Yeji) must NEVER bleed dark halo outward onto blurred corridor bokeh
      bgW *= mix(1.0, smoothstep(0.08, 0.36, sCoC), smoothstep(0.08, 0.19, centerDepth - sDepth));
      // Blurred background stays out of the in-focus portrait.
      bgW *= mix(1.0, smoothstep(0.06, 0.28, centerCoC), smoothstep(0.08, 0.19, sDepth - centerDepth));
      // Keep corridor outside foreground fringe razor-sharp while melting depth-ramp hair seam cleanly
      float bgReach = (fringeSoftCoC > 0.02)
        ? smoothstep(fringeSoftCoC + 0.06, max(fringeSoftCoC - 0.04, 0.0), tapDist)
        : 0.0;
      bgW *= bgReach;

      if (fgW > 0.001) {
        vec3 fgColor = textureLod(uColorTex, sUV, fgTapLod).rgb;
        float fgLum = dot(fgColor, vec3(0.2126, 0.7152, 0.0722));
        float fgHighlight = 1.0 + pow(max(fgLum - 0.46, 0.0), 2.0) * 1.10 * gatherCoC;
        float wF = fgW * fgHighlight;
        fgAccColor += fgColor * wF;
        fgAccWin += sAux.g * fgW;
        fgAccWeight += wF;
        fgCovSum += fgW;
      }

      if (bgW > 0.001) {
        vec3 bgColor = textureLod(uColorTex, sUV, bgTapLod).rgb;
        float bgLum = dot(bgColor, vec3(0.2126, 0.7152, 0.0722));
        // Circular cinema bokeh highlight bloom on corridor windows (deepens softly on face-hover shallow DoF)
        float bloomGain = 2.15 + 0.90 * uApertureBoost;
        float bgHighlight = 1.0 + pow(max(bgLum - 0.36, 0.0), 2.0) * bloomGain * gatherCoC;
        float wB = bgW * bgHighlight;
        bgAccColor += bgColor * wB;
        bgAccWin += sAux.g * bgW;
        bgAccWeight += wB;
      }
    }

    vec3 fgFinal = (fgAccWeight > 0.0001) ? (fgAccColor / fgAccWeight) : color;
    float fgWinFinal = (fgAccWeight > 0.0001) ? clamp(fgAccWin / max(fgCovSum, 0.0001), 0.0, 1.0) : centerWinMask;
    vec3 bgFinal = (bgAccWeight > 0.0001) ? (bgAccColor / bgAccWeight) : fgFinal;
    float bgWinFinal = (bgAccWeight > 0.0001) ? clamp(bgAccWin / max(bgAccWeight, 0.0001), 0.0, 1.0) : centerWinMask;

    float fgAlpha = clamp(fgCovSum / (float(TAPS) + 0.85), 0.0, 1.0);
    // A soft fringe pass keeps stray hairs from snapping sharp as the focus crosses the depth ramp.
    float centerMix = smoothstep(0.015, 0.13, max(centerCoC, fgProbeCoC * 0.62));
    float scatterMix = fgAlpha * smoothstep(0.015, 0.11, gatherCoC);
    color = mix(mix(color, bgFinal, centerMix), fgFinal, scatterMix);
    winMask = mix(mix(centerWinMask, bgWinFinal, centerMix), fgWinFinal, scatterMix);
  }

  // Subtle 4-tap clamped luminance unsharp micro-contrast on Yeji's face ONLY when focus is locked on her
  float faceFocusLock = 1.0 - smoothstep(0.08, 0.28, abs(centerDepth - uFocusDepth));
  float faceSharpWeight = faceMask * faceFocusLock * (1.0 - smoothstep(0.02, 0.14, gatherCoC));
  if (uFaceSharpen > 0.0001 && faceSharpWeight > 0.001) {
    vec2 px = 1.0 / max(uTexSize, vec2(1.0));
    vec3 cL = textureLod(uColorTex, clamp(uv - vec2(px.x, 0.0), vec2(0.0005), vec2(0.9995)), 0.0).rgb;
    vec3 cR = textureLod(uColorTex, clamp(uv + vec2(px.x, 0.0), vec2(0.0005), vec2(0.9995)), 0.0).rgb;
    vec3 cU = textureLod(uColorTex, clamp(uv - vec2(0.0, px.y), vec2(0.0005), vec2(0.9995)), 0.0).rgb;
    vec3 cD = textureLod(uColorTex, clamp(uv + vec2(0.0, px.y), vec2(0.0005), vec2(0.9995)), 0.0).rgb;
    vec3 avg4 = 0.25 * (cL + cR + cU + cD);
    float lumC = dot(color, vec3(0.2126, 0.7152, 0.0722));
    float lumAvg = dot(avg4, vec3(0.2126, 0.7152, 0.0722));
    float detail = clamp(lumC - lumAvg, -0.055, 0.055);
    float sharpGain = uFaceSharpen * (1.0 + 0.18 * uApertureBoost);
    color = max(color + vec3(detail * sharpGain * faceSharpWeight), vec3(0.0));
  }

  // Effect B1: Slow ~17s overcast coastal cloud-drift light breathing strictly on corridor windows + floor reflection
  if (uCloudStrength > 0.0001 && winMask > 0.001) {
    float cloudWave =
      0.55 * sin(uTime * 0.36959914 + 0.40) +
      0.30 * sin(uTime * 0.23015331 + 1.90) +
      0.15 * sin(uTime * 0.56605273 + 4.10);
    color *= (1.0 + cloudWave * uCloudStrength * winMask);
    color += vec3(0.008, 0.011, 0.016) * max(cloudWave, 0.0) * winMask;
  }

  // Tone preservation: exact CSS brightness(1.10) contrast(1.03) + gentle facial catchlight falloff
  color *= 1.10;
  color = (color - 0.5) * 1.03 + 0.5;
  color *= (1.0 + faceMask * 0.055);

  // Effect B2: 24fps fine 35mm monochrome silver-halide film grain (luminance bell-weighted)
  if (uGrainAmount > 0.0001) {
    float grainFrame = floor(uTime * 24.0);
    float grain = silverHalideNoise(floor(gl_FragCoord.xy), grainFrame);
    float lum = dot(clamp(color, 0.0, 1.0), vec3(0.2126, 0.7152, 0.0722));
    float bell = 0.34 + 0.66 * clamp(4.0 * lum * (1.0 - lum), 0.0, 1.0);
    color += vec3(grain * uGrainAmount * bell);
  }

  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl, type, src) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createTexture(gl, { mipmaps = false } = {}) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // 1x1 black placeholder so texture is always complete before media decode
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

function extractCpuDepthBuffer(img) {
  if (typeof document === 'undefined' || !img) return null;
  const natW = img.naturalWidth || img.width || 0;
  const natH = img.naturalHeight || img.height || 0;
  if (natW <= 0 || natH <= 0) return null;
  const targetW = LOBBY_OPTICS_CONFIG.depthBufferWidth;
  const targetH = LOBBY_OPTICS_CONFIG.depthBufferHeight;
  try {
    const off = document.createElement('canvas');
    off.width = targetW;
    off.height = targetH;
    const ctx = off.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, targetW, targetH);
    const imgData = ctx.getImageData(0, 0, targetW, targetH).data;
    const data = new Float32Array(targetW * targetH);
    const faceData = new Float32Array(targetW * targetH);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = imgData[i * 4] / 255;
      faceData[i] = imgData[i * 4 + 2] / 255;
    }
    return { width: targetW, height: targetH, data, faceData };
  } catch {
    return null;
  }
}

function detectSourceType(el) {
  if (!el) return 'none';
  if (typeof HTMLVideoElement !== 'undefined' && el instanceof HTMLVideoElement) return 'video';
  if (typeof HTMLImageElement !== 'undefined' && el instanceof HTMLImageElement) return 'image';
  if (typeof HTMLCanvasElement !== 'undefined' && el instanceof HTMLCanvasElement) return 'canvas';
  if (typeof ImageBitmap !== 'undefined' && el instanceof ImageBitmap) return 'bitmap';
  return 'image';
}

function getSourceDims(el, type) {
  if (!el) return [0, 0];
  if (type === 'video') return [el.videoWidth || 0, el.videoHeight || 0];
  if (type === 'image') return [el.naturalWidth || el.width || 0, el.naturalHeight || el.height || 0];
  return [el.width || 0, el.height || 0];
}

function isSourceReady(el, type) {
  if (!el) return false;
  if (type === 'video') return el.readyState >= 2 && el.videoWidth > 0 && el.videoHeight > 0;
  if (type === 'image') return Boolean(el.complete && (el.naturalWidth || 0) > 0);
  const [w, h] = getSourceDims(el, type);
  return w > 0 && h > 0;
}

export function createLobbyOptics({
  canvas,
  source = null,
  container = canvas?.closest('.prod, .plate'),
  onContextLost = () => {},
  depthUrl = LOBBY_OPTICS_CONFIG.depthMapUrl,
  getIsPortrait = () => false,
  getReducedMotion = () => false
} = {}) {
  const state = {
    webgl: false,
    ready: false,
    active: false,
    isRunning: false,
    sourceType: 'none',
    sourceKind: 'none',
    videoTime: null,
    focusDepth: LOBBY_OPTICS_CONFIG.focusYeji,
    targetFocusDepth: LOBBY_OPTICS_CONFIG.focusYeji,
    apertureBoost: 0,
    targetApertureBoost: 0,
    effectiveMaxCoC: LOBBY_OPTICS_CONFIG.maxCoC,
    interactiveActive: false,
    menuLocked: false,
    faceHoverActive: false,
    dustEnabled: false,
    cyclePhase: 'idle',
    elapsedSec: 0,
    frameCount: 0,
    portrait: false,
    focal: [...LOBBY_OPTICS_CONFIG.desktopFocal],
    hasDepthMap: false,
    hasCpuDepthBuffer: false,
    focusOverride: null
  };

  if (!canvas || typeof canvas.getContext !== 'function') {
    return {
      start() {},
      pause() {},
      stop() {},
      setSource() {},
      pulseMenuFocus() {},
      setFocusOverride() {},
      renderOnce() {},
      getState: () => ({ ...state, focal: [...state.focal] })
    };
  }

  let gl = null;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    });
  } catch {
    gl = null;
  }

  const program = gl ? createProgram(gl, VERT_SRC, FRAG_SRC) : null;
  if (!gl || !program) {
    canvas.hidden = true;
    canvas.classList.remove('is-ready');
    return {
      start() {},
      pause() {},
      stop() {},
      setSource() {},
      pulseMenuFocus() {},
      setFocusOverride() {},
      renderOnce() {},
      getState: () => ({ ...state, focal: [...state.focal] })
    };
  }

  state.webgl = true;
  const vao = gl.createVertexArray();
  const colorTex = createTexture(gl, { mipmaps: true });
  const depthTex = createTexture(gl, { mipmaps: false });
  const loc = {
    uColorTex: gl.getUniformLocation(program, 'uColorTex'),
    uDepthTex: gl.getUniformLocation(program, 'uDepthTex'),
    uViewSize: gl.getUniformLocation(program, 'uViewSize'),
    uTexSize: gl.getUniformLocation(program, 'uTexSize'),
    uFocal: gl.getUniformLocation(program, 'uFocal'),
    uFocusDepth: gl.getUniformLocation(program, 'uFocusDepth'),
    uMaxCoC: gl.getUniformLocation(program, 'uMaxCoC'),
    uFgCoCScale: gl.getUniformLocation(program, 'uFgCoCScale'),
    uCocDeadzone: gl.getUniformLocation(program, 'uCocDeadzone'),
    uCocRange: gl.getUniformLocation(program, 'uCocRange'),
    uApertureBoost: gl.getUniformLocation(program, 'uApertureBoost'),
    uFaceSharpen: gl.getUniformLocation(program, 'uFaceSharpen'),
    uTime: gl.getUniformLocation(program, 'uTime'),
    uGrainAmount: gl.getUniformLocation(program, 'uGrainAmount'),
    uCloudStrength: gl.getUniformLocation(program, 'uCloudStrength'),
    uHasDepthMap: gl.getUniformLocation(program, 'uHasDepthMap')
  };

  let mediaSource = null;
  let sourceUploaded = false;
  let lastVideoTime = -1;
  let texW = 1920;
  let texH = 1077;
  let rafId = 0;
  let startMs = 0;
  let lastFrameMs = 0;
  let contextLost = false;

  // Interactive cursor rack-focus & dynamic aperture state
  let cpuDepthBuffer = null;
  let currentFocusDepth = LOBBY_OPTICS_CONFIG.focusYeji;
  let targetFocusDepth = LOBBY_OPTICS_CONFIG.focusYeji;
  let focusVelocity = 0;
  let currentApertureBoost = 0;
  let targetApertureBoost = 0;
  let apertureVelocity = 0;
  let entryPullActive = false;
  let interactiveActive = false;
  let menuLocked = false;
  let lastPointerMoveMs = -1e9;
  let lastPointerScreenUV = null;
  let pointerBound = false;
  function uploadSourceTexture(force = false) {
    if (contextLost || !mediaSource) return false;
    const ready = isSourceReady(mediaSource, state.sourceType);
    if (!ready) return false;

    const [w, h] = getSourceDims(mediaSource, state.sourceType);
    if (w > 0 && h > 0) {
      texW = w;
      texH = h;
    }

    if (state.sourceType === 'video') {
      const vt = mediaSource.currentTime;
      state.videoTime = Number.isFinite(vt) ? Number(vt.toFixed(3)) : 0;
      if (!force && sourceUploaded && vt === lastVideoTime) return true;
      lastVideoTime = vt;
    } else {
      state.videoTime = null;
      if (!force && sourceUploaded) return true;
    }

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, colorTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mediaSource);
    gl.generateMipmap(gl.TEXTURE_2D);
    sourceUploaded = true;
    state.ready = true;
    canvas.hidden = false;
    canvas.classList.add('is-ready');
    return true;
  }

  function applyPointerSample(screenX, screenY, locked) {
    const C = LOBBY_OPTICS_CONFIG;
    if (locked) {
      targetFocusDepth = C.focusYeji;
      targetApertureBoost = 0;
    } else {
      const [uvX, uvY] = computeCoverUV(
        screenX,
        screenY,
        canvas.width || 1920,
        canvas.height || 1080,
        texW,
        texH,
        state.focal
      );
      const rawDepth = sampleDepthNeighborhood(cpuDepthBuffer, uvX, uvY);
      const faceVal = sampleFaceMaskNeighborhood(cpuDepthBuffer, uvX, uvY);
      // Eye-AF lock: hovering anywhere on Yeji's face snaps razor-sharp onto her eyes (0.06)
      const eyeBias = smoothstep(0.30, 0.65, faceVal);
      targetFocusDepth = clamp(lerp(rawDepth, C.focusYeji, eyeBias), C.focusInteractiveMin, C.focusInteractiveMax);
      targetApertureBoost = computeFaceApertureBoost(rawDepth, faceVal, false);
    }
    state.targetFocusDepth = Number(targetFocusDepth.toFixed(4));
    state.targetApertureBoost = Number(targetApertureBoost.toFixed(4));
    state.faceHoverActive = targetApertureBoost > 0.25;
  }

  function refreshTargetFromLastPointer() {
    if (!interactiveActive || !lastPointerScreenUV) return;
    const [screenX, screenY] = lastPointerScreenUV;
    applyPointerSample(screenX, screenY, menuLocked);
  }
  let depthImage;
  function uploadDepthMap() {
    if (!depthImage || state.hasDepthMap) return;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, depthTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, depthImage);
    state.hasDepthMap = true;
    depthImage = null;
  }
  function loadDepthMap(url) {
    if (!url || typeof Image === 'undefined') return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (contextLost) return;
      depthImage = img;
      cpuDepthBuffer = extractCpuDepthBuffer(img);
      state.hasCpuDepthBuffer = Boolean(cpuDepthBuffer);
      refreshTargetFromLastPointer();
      if (state.active && !state.isRunning) renderFrame(performance.now());
    };
    img.src = url;
  }

  function syncCanvasSize() {
    const isPortrait = Boolean(getIsPortrait());
    state.portrait = isPortrait;
    const focal = isPortrait ? LOBBY_OPTICS_CONFIG.portraitFocal : LOBBY_OPTICS_CONFIG.desktopFocal;
    state.focal[0] = focal[0];
    state.focal[1] = focal[1];

    const cw = canvas.clientWidth || window.innerWidth;
    const ch = canvas.clientHeight || window.innerHeight;
    const scale = Math.min(1920 / cw, 1080 / ch, Math.min(window.devicePixelRatio || 1, 2));
    const targetW = Math.max(1, Math.round(cw * scale));
    const targetH = Math.max(1, Math.round(ch * scale));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
  }

  function resetInteractiveToYeji() {
    interactiveActive = false;
    menuLocked = false;
    lastPointerScreenUV = null;
    targetFocusDepth = LOBBY_OPTICS_CONFIG.focusYeji;
    targetApertureBoost = 0;
    state.interactiveActive = false;
    state.menuLocked = false;
    state.faceHoverActive = false;
    state.targetFocusDepth = Number(targetFocusDepth.toFixed(4));
    state.targetApertureBoost = 0;
  }

  function onPointerMove(ev) {
    if (!state.active || contextLost || Boolean(getReducedMotion())) return;
    if (ev.pointerType === 'touch' || Boolean(getIsPortrait())) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const screenX = (ev.clientX - rect.left) / rect.width;
    const screenY = (ev.clientY - rect.top) / rect.height;
    if (screenX < 0 || screenX > 1 || screenY < 0 || screenY > 1) {
      resetInteractiveToYeji();
      return;
    }

    const locked = isCopyZone(ev.clientX, ev.clientY, ev.target, container, rect);
    interactiveActive = true;
    entryPullActive = false;
    menuLocked = locked;
    lastPointerMoveMs = performance.now();
    lastPointerScreenUV = [screenX, screenY];

    applyPointerSample(screenX, screenY, locked);

    state.interactiveActive = interactiveActive;
    state.menuLocked = menuLocked;
  }
  function onPointerLeave() {
    if (!state.active) return;
    resetInteractiveToYeji();
  }

  function bindPointerEvents() {
    if (pointerBound || typeof window === 'undefined') return;
    pointerBound = true;
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave, { passive: true });
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }
  }

  function unbindPointerEvents() {
    if (!pointerBound || typeof window === 'undefined') return;
    pointerBound = false;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('blur', onPointerLeave);
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    }
  }

  function renderFrame(nowMs) {
    if (contextLost) return;
    if (!uploadSourceTexture(false)) return;
    uploadDepthMap();

    syncCanvasSize();

    const reduced = Boolean(getReducedMotion());
    if (startMs === 0) {
      startMs = nowMs;
      lastFrameMs = nowMs;
    }
    const elapsedSec = startMs > 0 ? Math.max(0, (nowMs - startMs) / 1000) : 0;
    const dtSec = lastFrameMs > 0 ? clamp((nowMs - lastFrameMs) / 1000, 0, 0.1) : 0;
    lastFrameMs = nowMs;
    state.elapsedSec = Number(elapsedSec.toFixed(3));

    const C = LOBBY_OPTICS_CONFIG;
    let focusDepth = C.focusYeji;
    let phase = 'reduced_static';

    if (typeof state.focusOverride === 'number' && Number.isFinite(state.focusOverride)) {
      focusDepth = clamp(state.focusOverride, 0.0, 1.0);
      currentFocusDepth = focusDepth;
      targetFocusDepth = focusDepth;
      focusVelocity = 0;
      currentApertureBoost = 0;
      targetApertureBoost = 0;
      apertureVelocity = 0;
      phase = 'override';
    } else if (reduced) {
      focusDepth = C.focusYeji;
      currentFocusDepth = focusDepth;
      targetFocusDepth = focusDepth;
      focusVelocity = 0;
      currentApertureBoost = 0;
      targetApertureBoost = 0;
      apertureVelocity = 0;
      phase = 'reduced_static';
    } else if (entryPullActive && elapsedSec < C.entryPullSec) {
      const p = clamp(elapsedSec / C.entryPullSec, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      currentFocusDepth = lerp(C.focusEntryStart, C.focusYeji, eased);
      targetFocusDepth = C.focusYeji;
      focusVelocity = 0;
      currentApertureBoost = 0;
      targetApertureBoost = 0;
      apertureVelocity = 0;
      focusDepth = currentFocusDepth;
      phase = 'entry_pull';
    } else {
      if (entryPullActive) {
        entryPullActive = false;
        currentFocusDepth = C.focusYeji;
        focusVelocity = 0;
      }

      // Rail #3: After 3.5s without pointer motion, smoothly ease back to Yeji's eyes at calm baseline DoF.
      if (interactiveActive && !menuLocked && lastPointerMoveMs > 0 && (nowMs - lastPointerMoveMs) / 1000 >= C.idleReturnSec) {
        interactiveActive = false;
        menuLocked = false;
        lastPointerScreenUV = null;
        targetFocusDepth = C.focusYeji;
        targetApertureBoost = 0;
      }

      let desiredTarget = targetFocusDepth;
      let desiredAperture = targetApertureBoost;
      if (interactiveActive) {
        phase = menuLocked ? 'menu_lock' : (desiredAperture > 0.25 ? 'face_shallow_dof' : 'interactive_cursor');
      } else {
        targetFocusDepth = C.focusYeji;
        targetApertureBoost = 0;
        desiredAperture = 0;
        const settled = Math.abs(currentFocusDepth - C.focusYeji) <= 0.012;
        const breath = settled ? Math.sin(elapsedSec * ((Math.PI * 2) / C.cycleHoldYejiSec)) * 0.004 : 0;
        desiredTarget = C.focusYeji + breath;
        phase = settled ? 'yeji_hold' : 'idle_return';
      }

      const stepped = stepFollowFocus(currentFocusDepth, focusVelocity, desiredTarget, dtSec, C.followFocusTauSec);
      currentFocusDepth = clamp(stepped.value, 0.02, 0.98);
      focusVelocity = stepped.velocity;
      focusDepth = currentFocusDepth;

      const steppedAp = stepFollowFocus(currentApertureBoost, apertureVelocity, desiredAperture, dtSec, C.apertureTauSec);
      currentApertureBoost = clamp(steppedAp.value, 0, 1);
      apertureVelocity = steppedAp.velocity;
    }

    const effectiveMaxCoC = lerp(C.maxCoC, C.faceHoverMaxCoC, currentApertureBoost);
    const effectiveDeadzone = lerp(C.cocDeadzone, C.faceHoverDeadzone, currentApertureBoost);
    const effectiveCocRange = lerp(C.cocRange, C.faceHoverCocRange, currentApertureBoost);

    state.focusDepth = Number(focusDepth.toFixed(4));
    state.targetFocusDepth = Number(targetFocusDepth.toFixed(4));
    state.apertureBoost = Number(currentApertureBoost.toFixed(4));
    state.targetApertureBoost = Number(targetApertureBoost.toFixed(4));
    state.effectiveMaxCoC = Number(effectiveMaxCoC.toFixed(5));
    state.interactiveActive = interactiveActive;
    state.menuLocked = menuLocked;
    state.faceHoverActive = interactiveActive && !menuLocked && currentApertureBoost > 0.25;
    state.dustEnabled = false;
    state.cyclePhase = phase;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.bindVertexArray(vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, colorTex);
    gl.uniform1i(loc.uColorTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, depthTex);
    gl.uniform1i(loc.uDepthTex, 1);

    gl.uniform2f(loc.uViewSize, canvas.width, canvas.height);
    gl.uniform2f(loc.uTexSize, texW, texH);
    gl.uniform2f(loc.uFocal, state.focal[0], state.focal[1]);
    gl.uniform1f(loc.uFocusDepth, focusDepth);
    gl.uniform1f(loc.uMaxCoC, effectiveMaxCoC);
    gl.uniform1f(loc.uFgCoCScale, C.fgCoCScale);
    gl.uniform1f(loc.uCocDeadzone, effectiveDeadzone);
    gl.uniform1f(loc.uCocRange, effectiveCocRange);
    gl.uniform1f(loc.uApertureBoost, currentApertureBoost);
    gl.uniform1f(loc.uFaceSharpen, C.faceSharpen);
    gl.uniform1f(loc.uTime, reduced ? 0.0 : elapsedSec);
    gl.uniform1f(loc.uGrainAmount, reduced ? 0.0 : C.grainAmount);
    gl.uniform1f(loc.uCloudStrength, reduced ? 0.0 : C.cloudStrength);
    gl.uniform1f(loc.uHasDepthMap, state.hasDepthMap ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    state.frameCount += 1;
  }

  function tick(nowMs) {
    if (!state.active || !state.isRunning || contextLost) {
      rafId = 0;
      state.isRunning = false;
      return;
    }
    renderFrame(nowMs);
    if (Boolean(getReducedMotion()) && state.ready && state.hasDepthMap) {
      rafId = 0;
      state.isRunning = false;
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function setSource(nextSource) {
    mediaSource = nextSource || null;
    const nextType = detectSourceType(mediaSource);
    state.sourceType = nextType;
    state.sourceKind = nextType === 'video' ? 'video' : nextType === 'none' ? 'none' : 'image';
    state.videoTime = state.sourceKind === 'video' && mediaSource && Number.isFinite(mediaSource.currentTime)
      ? Number(mediaSource.currentTime.toFixed(3))
      : null;
    sourceUploaded = false;
    lastVideoTime = -1;
    if (mediaSource) {
      if (isSourceReady(mediaSource, state.sourceType)) {
        uploadSourceTexture(true);
        if (state.active && !state.isRunning) renderFrame(performance.now());
      } else if (state.sourceType === 'image' && typeof mediaSource.addEventListener === 'function') {
        mediaSource.addEventListener('load', () => {
          uploadSourceTexture(true);
          if (state.active && !state.isRunning) renderFrame(performance.now());
        }, { once: true });
      }
    }
  }

  function start({ entryPull = false } = {}) {
    if (contextLost) return;
    const wasActive = state.active;
    state.active = true;
    const now = performance.now();
    lastFrameMs = now;
    const reduced = Boolean(getReducedMotion());

    if (entryPull && !reduced) {
      startMs = 0; // Time the pull from the first decoded frame, not the network request.
      entryPullActive = true;
      currentFocusDepth = LOBBY_OPTICS_CONFIG.focusEntryStart;
      targetFocusDepth = LOBBY_OPTICS_CONFIG.focusYeji;
      focusVelocity = 0;
      currentApertureBoost = 0;
      targetApertureBoost = 0;
      apertureVelocity = 0;
      interactiveActive = false;
      menuLocked = false;
      lastPointerMoveMs = -1e9;
      lastPointerScreenUV = null;
    } else if (!wasActive || startMs === 0) {
      if (startMs === 0) startMs = now;
      entryPullActive = false;
      currentFocusDepth = LOBBY_OPTICS_CONFIG.focusYeji;
      targetFocusDepth = LOBBY_OPTICS_CONFIG.focusYeji;
      focusVelocity = 0;
      currentApertureBoost = 0;
      targetApertureBoost = 0;
      apertureVelocity = 0;
      interactiveActive = false;
      menuLocked = false;
      lastPointerMoveMs = -1e9;
      lastPointerScreenUV = null;
    }

    bindPointerEvents();
    if (mediaSource) uploadSourceTexture(false);
    renderFrame(now);
    if (reduced && state.ready && state.hasDepthMap) {
      pauseLoopOnly();
      return;
    }
    if (!state.isRunning && !document.hidden) {
      state.isRunning = true;
      rafId = requestAnimationFrame(tick);
    }
  }

  function pauseLoopOnly() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    state.isRunning = false;
  }

  function pause() {
    state.active = false;
    pauseLoopOnly();
    unbindPointerEvents();
    resetInteractiveToYeji();
    focusVelocity = 0;
    currentApertureBoost = 0;
    apertureVelocity = 0;
    lastFrameMs = 0;
  }

  function stop() {
    pause();
    startMs = 0;
    entryPullActive = false;
    currentFocusDepth = LOBBY_OPTICS_CONFIG.focusYeji;
    currentApertureBoost = 0;
  }

  // Keyboard focus on the copy or site chrome also holds the foreground sharp.
  function pulseMenuFocus() {
    if (!state.active || Boolean(getReducedMotion())) return;
    interactiveActive = true;
    entryPullActive = false;
    menuLocked = true;
    targetFocusDepth = LOBBY_OPTICS_CONFIG.focusYeji;
    targetApertureBoost = 0;
    state.menuLocked = true;
    state.faceHoverActive = false;
    state.targetFocusDepth = Number(targetFocusDepth.toFixed(4));
    state.targetApertureBoost = 0;
  }

  function setFocusOverride(depthOrNull) {
    state.focusOverride = (typeof depthOrNull === 'number' && Number.isFinite(depthOrNull))
      ? clamp(depthOrNull, 0.0, 1.0)
      : null;
    if (state.active) renderFrame(performance.now());
  }

  function renderOnce() {
    if (contextLost) return;
    renderFrame(performance.now());
  }

  canvas.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    contextLost = true;
    pause();
    canvas.hidden = true;
    canvas.classList.remove('is-ready');
    onContextLost();
  });

  window.addEventListener('resize', () => {
    if (state.active && !state.isRunning && !contextLost) {
      renderFrame(performance.now());
    }
  }, { passive: true });

  loadDepthMap(depthUrl);
  if (source) setSource(source);

  function getState() {
    const videoTime = state.sourceKind === 'video' && mediaSource && Number.isFinite(mediaSource.currentTime)
      ? Number(mediaSource.currentTime.toFixed(3))
      : null;
    state.videoTime = videoTime;
    return { ...state, videoTime, focal: [...state.focal] };
  }

  return {
    start,
    pause,
    stop,
    setSource,
    pulseMenuFocus,
    setFocusOverride,
    renderOnce,
    getState
  };
}

const opticsByElement = new WeakMap();
export const getLobbyOpticsState = el => opticsByElement.get(el)?.getState() ?? null;

export function mountLobbyOptics(el) {
  const canvas = el.querySelector('canvas');
  const video = el.querySelector('video');
  const sources = [...video.querySelectorAll('source[data-src]')];
  const plate = el.closest('.plate, .prod');
  const detail = plate.classList.contains('prod');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  let visible = false, active = false, failed = false, optics, first = true, loaded = false;

  function sync() {
    const eligible = visible && !document.hidden && (!detail || el.classList.contains('is-on'));
    const next = eligible && !reduce.matches;
    const mode = reduce.matches ? 'still' : coarse.matches || failed ? 'video' : 'optics';
    const priorMode = el.dataset.lobbyMode;
    el.dataset.lobbyMode = mode;
    if (!next) {
      if (active) {
        active = false;
        optics?.pause();
        video.autoplay = false;
        video.pause();
      }
      return;
    }
    if (active && mode === priorMode) return;
    active = true;
    if (mode === 'optics') {
      if (!optics) {
        optics = createLobbyOptics({ canvas, source: video, container: plate, onContextLost: () => { failed = true; sync(); } });
        if (!optics.getState().webgl) { failed = true; sync(); return; }
        opticsByElement.set(el, optics);
      }
      optics.start({ entryPull: first });
      first = false;
    } else {
      optics?.pause();
    }
    if (!loaded) {
      sources.forEach(source => { source.src = source.dataset.src; });
      video.load();
      loaded = true;
    }
    video.autoplay = true;
    video.play().catch(() => {}); // The poster still works if playback is unavailable.
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
    sync();
  }, { threshold: [0, 0.45] }).observe(plate);
  if (detail) new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
  coarse.addEventListener('change', sync);
  document.addEventListener('focusin', event => {
    if (active && event.target.closest(LOCK_SELECTOR)) optics?.pulseMenuFocus();
  });
  sync();
}
