/**
 * GLSL (WebGL2 / GLSL ES 3.00) for the hero canvas. Written for this site.
 *
 * Simulation (low resolution, ping-ponged):
 *   ADVECT      move velocity + wake along the flow, decay them, add the pointer splat
 *   DIVERGENCE  ∇·v
 *   JACOBI      a few iterations of the pressure Poisson solve
 *   GRADIENT    subtract ∇p so the flow swirls instead of spreading (stable fluids, Stam 1999)
 * Composite (full resolution, to the screen):
 *   topographic iso-lines of a slowly drifting noise terrain, and the portrait. The wake and
 *   the alter-ego sweep reveal an alternate portrait with the same framing, blended in
 *   premultiplied space. Until it has loaded, they reveal a "blueprint" of the main portrait
 *   instead (Sobel edges + elevation lines of the photo's own brightness).
 *
 * State texture: xy = velocity in isotropic units (screen heights per second), z = wake.
 * When the device cannot render to half-float textures, state is stored in RGBA8 with the
 * velocity packed into 0…1 (`uPacked`) and the projection passes are skipped.
 */

export const VERTEX = /* glsl */ `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEADER = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outColor;
`;

/** Max stored speed; also the packing range in RGBA8 mode. */
const PACKING = /* glsl */ `
const float VMAX = 2.0;
uniform bool uPacked;

vec4 load(sampler2D tex, vec2 uv) {
  vec4 s = texture(tex, uv);
  if (uPacked) {
    s.xy = (s.xy * 2.0 - 1.0) * VMAX;
    // 8-bit rounding never lands exactly on zero; treat near-zero as still.
    s.xy *= step(vec2(0.04), abs(s.xy));
  }
  return s;
}

vec4 store(vec4 s) {
  if (uPacked) s.xy = clamp(s.xy / VMAX, -1.0, 1.0) * 0.5 + 0.5;
  return s;
}
`;

export const ADVECT = /* glsl */ `${HEADER}${PACKING}
uniform sampler2D uState;
uniform float uAspect;     // sim width / height
uniform float uDt;
uniform float uVelDecay;
uniform float uWakeDecay;
// Splat: a capsule from uFrom to uTo (uv), so fast strokes leave no gaps.
uniform vec2 uFrom;
uniform vec2 uTo;
uniform vec2 uForce;       // velocity added at the centre line
uniform float uBurst;      // outward velocity (tap ripples)
uniform float uRadius;     // in screen heights
uniform float uAmount;     // wake added at the centre line; 0 = no splat

void main() {
  vec2 velocity = load(uState, vUv).xy;
  vec2 from = vUv - vec2(velocity.x / uAspect, velocity.y) * uDt;
  vec4 s = load(uState, from);
  s.xy *= uVelDecay;
  s.z *= uWakeDecay;

  if (uAmount > 0.0) {
    vec2 iso = vec2(uAspect, 1.0);
    vec2 p = vUv * iso;
    vec2 a = uFrom * iso;
    vec2 ab = uTo * iso - a;
    float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
    vec2 d = p - (a + ab * h);
    float q = dot(d, d) / (uRadius * uRadius);
    float w = q < 1.0 ? (1.0 - q) * (1.0 - q) : 0.0;
    vec2 outward = dot(d, d) > 1e-10 ? normalize(d) : vec2(0.0);
    // Pull the flow toward the stroke's own velocity (never past it), plus any burst.
    s.xy = mix(s.xy, uForce, w * 0.6) + outward * uBurst * w;
    s.z += uAmount * w;
  }

  float speed = length(s.xy);
  if (speed > 1.5) s.xy *= 1.5 / speed;
  s.z = clamp(s.z, 0.0, 1.0);
  outColor = store(s);
}`;

export const DIVERGENCE = /* glsl */ `${HEADER}
uniform sampler2D uState;
uniform vec2 uTexel;

void main() {
  float l = texture(uState, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uState, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uState, vUv - vec2(0.0, uTexel.y)).y;
  float t = texture(uState, vUv + vec2(0.0, uTexel.y)).y;
  outColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}`;

export const JACOBI = /* glsl */ `${HEADER}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
uniform float uKeep;       // < 1 on the first iteration: relax last frame's pressure

void main() {
  float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float divergence = texture(uDivergence, vUv).x;
  outColor = vec4((uKeep * (l + r + b + t) - divergence) * 0.25, 0.0, 0.0, 1.0);
}`;

export const GRADIENT = /* glsl */ `${HEADER}
uniform sampler2D uState;
uniform sampler2D uPressure;
uniform vec2 uTexel;

void main() {
  float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec4 s = texture(uState, vUv);
  s.xy -= 0.5 * vec2(r - l, t - b);
  outColor = s;
}`;

export const COMPOSITE = /* glsl */ `${HEADER}
uniform sampler2D uState;
uniform sampler2D uPortrait;   // straight alpha, flipped so v = 0 is the bottom
uniform sampler2D uPortraitAlt; // the alternate portrait, same framing and format
uniform float uHasAlt;          // 0…1: the alternate portrait has loaded (fades in)
uniform vec2 uResolution;     // drawing-buffer pixels
uniform float uDpr;
uniform float uTime;
uniform float uReveal;         // 0…1: terrain lines open out from the portrait (intro)
uniform vec4 uRect;            // portrait slot in uv: left, bottom, width, height
uniform vec2 uPortraitTexel;
uniform float uPortraitMix;    // 0 = the <img> underneath shows, 1 = this canvas draws it
uniform float uWave;           // 0…1: the alter-ego sweep
uniform float uHalftone;       // 1 in Sakuga mode

const vec3 PAPER = vec3(0.875, 0.890, 0.855); // #dfe3da (D-29)
const vec3 SIGNAL = vec3(0.784, 0.961, 0.231);
const vec3 DEEP = vec3(0.122, 0.431, 0.322);
const vec3 NIGHT = vec3(0.043, 0.086, 0.063);
const vec3 LUMA = vec3(0.299, 0.587, 0.114);
const float PI = 3.14159265;

// PCG3D integer hash (Jarzynski & Olano, "Hash Functions for GPU Rendering", JCGT 2020).
uvec3 pcg3d(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}

vec3 slope(vec3 cell) {
  uvec3 h = pcg3d(uvec3(cell + 32768.0));
  return vec3(h & 0xFFFFu) / 32767.5 - 1.0;
}

// Gradient noise with quintic fade, roughly -1…1.
float gnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = p - i;
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n000 = dot(slope(i), f);
  float n100 = dot(slope(i + vec3(1.0, 0.0, 0.0)), f - vec3(1.0, 0.0, 0.0));
  float n010 = dot(slope(i + vec3(0.0, 1.0, 0.0)), f - vec3(0.0, 1.0, 0.0));
  float n110 = dot(slope(i + vec3(1.0, 1.0, 0.0)), f - vec3(1.0, 1.0, 0.0));
  float n001 = dot(slope(i + vec3(0.0, 0.0, 1.0)), f - vec3(0.0, 0.0, 1.0));
  float n101 = dot(slope(i + vec3(1.0, 0.0, 1.0)), f - vec3(1.0, 0.0, 1.0));
  float n011 = dot(slope(i + vec3(0.0, 1.0, 1.0)), f - vec3(0.0, 1.0, 1.0));
  float n111 = dot(slope(i + vec3(1.0, 1.0, 1.0)), f - vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
}

// Terrain height: noise looked up through a second, slower noise (domain warp).
float terrain(vec2 p, float t) {
  vec2 warp = vec2(gnoise(vec3(p * 0.55, t)), gnoise(vec3(p * 0.55 + 17.3, t + 4.1)));
  return gnoise(vec3(p + warp * 0.6, t * 0.6));
}

// Anti-aliased line wherever v crosses a whole number, widthPx wide on screen.
float isoLine(float v, float widthPx) {
  float d = abs(fract(v - 0.5) - 0.5);
  float w = max(fwidth(v), 1e-5);
  return 1.0 - smoothstep(widthPx * 0.5 * w, (widthPx * 0.5 + 1.0) * w, d);
}

float lumaAt(vec2 uv) {
  vec4 c = texture(uPortrait, uv);
  return dot(c.rgb, LUMA) * c.a;
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  float wake = texture(uState, vUv).z;

  // Portrait coverage. Lines never draw over the figure, even before the hand-off.
  vec2 pUv = (vUv - uRect.xy) / uRect.zw;
  vec2 pc = clamp(pUv, 0.0, 1.0);
  float inside = step(0.0, pUv.x) * step(pUv.x, 1.0) * step(0.0, pUv.y) * step(pUv.y, 1.0);
  vec4 photo = texture(uPortrait, pc);
  float fade = clamp(pUv.y / 0.22, 0.0, 1.0);   // same bottom fade as the <img> mask

  // Where the other self shows: the wake, and the sweep (D-31): an arch rising up the figure
  // with a feathered edge and a slow ripple along it. The front starts below the portrait
  // and ends above it (with room for the feather), so the sweep is all-or-nothing at 0 and 1.
  float wakeMask = smoothstep(0.11, 0.15, wake);
  float travel = sin(uWave * PI);
  float arch = sin(pUv.x * PI) * 0.2 * travel;
  float ripple = gnoise(vec3(pUv.x * 3.0, pUv.y * 2.0, uTime * 0.35)) * 0.022 * travel;
  float front = mix(-0.12, 1.32, uWave) - (pUv.y + arch + ripple);
  float frontW = max(fwidth(front), 1e-5);
  float waveMask = smoothstep(-0.045, 0.045, front);
  float revealed = max(wakeMask, waveMask);

  // A thin line along the wake's edge (where it crosses the reveal threshold).
  float wakeRim = 1.0 - smoothstep(0.6 * uDpr, 1.8 * uDpr, abs(wake - 0.13) / max(fwidth(wake), 1e-5));
  // The sweep's crest: a soft glow with a fine bright line through it, fading in as the
  // sweep starts and out as it ends (smoothstep needs edge0 < edge1, hence the 1 - ...).
  float crestGlow = exp(-abs(front) * 26.0);
  float crestLine = 1.0 - smoothstep(0.0, 1.6 * uDpr, abs(front) / frontW);
  float crestFade = smoothstep(0.0, 0.12, uWave) * (1.0 - smoothstep(0.88, 1.0, uWave));
  float waveRim = clamp(crestGlow * 0.4 + crestLine * 0.75, 0.0, 1.0) * crestFade;
  float rim = max(wakeRim, waveRim);

  // The other self: the alternate portrait once it has loaded. Until then (or if it never
  // loads) a blueprint of the main portrait: Sobel edges and elevation lines of its brightness.
  // Both branches depend only on a uniform, so the derivatives inside them stay defined.
  vec3 otherRgb = vec3(0.0);
  float otherA = photo.a;
  if (uHasAlt < 0.999) {
    vec2 o = uPortraitTexel * 1.5;
    float tl = lumaAt(pc + vec2(-o.x, o.y));
    float tc = lumaAt(pc + vec2(0.0, o.y));
    float tr = lumaAt(pc + vec2(o.x, o.y));
    float ml = lumaAt(pc + vec2(-o.x, 0.0));
    float mr = lumaAt(pc + vec2(o.x, 0.0));
    float bl = lumaAt(pc + vec2(-o.x, -o.y));
    float bc = lumaAt(pc + vec2(0.0, -o.y));
    float br = lumaAt(pc + vec2(o.x, -o.y));
    float gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
    float gy = (tl + 2.0 * tc + tr) - (bl + 2.0 * bc + br);
    float edge = smoothstep(0.22, 0.75, length(vec2(gx, gy))) * 0.9;
    float soft = dot(texture(uPortrait, pc, 2.5).rgb, LUMA);
    float elevation = isoLine(soft * 6.5, 0.8 * uDpr) * 0.45;
    float scanPhase = fract(pUv.y * 2.0 - uTime * 0.18);
    float scan = 1.0 - smoothstep(0.0, 0.03, abs(scanPhase - 0.5));

    float luma = dot(photo.rgb, LUMA);
    vec3 blueprint = mix(NIGHT, DEEP, smoothstep(0.02, 0.55, luma));
    if (uHalftone > 0.5) {
      vec2 cell = fract(gl_FragCoord.xy / (5.0 * uDpr)) - 0.5;
      blueprint = mix(NIGHT, blueprint, step(length(cell), 0.2 + sqrt(luma) * 0.45));
    }
    blueprint = mix(blueprint, SIGNAL, clamp(max(edge, elevation), 0.0, 1.0));
    otherRgb = blueprint + SIGNAL * scan * 0.12;
  }
  if (uHasAlt > 0.001) {
    vec4 alt = texture(uPortraitAlt, pc);
    vec3 altRgb = alt.rgb;
    if (uHalftone > 0.5) {
      // Sakuga mode: a light comic screen over the other self, not a wash.
      vec2 cell = fract(gl_FragCoord.xy / (5.0 * uDpr)) - 0.5;
      float dotOn = step(length(cell), 0.25 + sqrt(dot(altRgb, LUMA)) * 0.45);
      altRgb *= mix(0.72, 1.0, dotOn);
    }
    otherRgb = mix(otherRgb, altRgb, uHasAlt);
    otherA = mix(photo.a, alt.a, uHasAlt);
  }

  // Blend the two selves in premultiplied space: the other one may cover pixels the photo
  // leaves clear (hair above the hairline) and the reverse, with no dark fringe either way.
  float mixA = mix(photo.a, otherA, revealed);
  vec3 figure = mix(photo.rgb * photo.a, otherRgb * otherA, revealed) / max(mixA, 1e-4);
  figure = mix(figure, SIGNAL, rim * 0.85);
  float body = mixA * fade * inside;

  // Terrain lines; the wake pushes them aside as it passes.
  vec2 tp = vec2(vUv.x * aspect, vUv.y) * 2.4;
  float h = terrain(tp, uTime * 0.05) + wake * 0.2;
  float minor = isoLine(h * 9.0, uDpr);
  float major = isoLine(h * 2.25, 1.6 * uDpr);
  float line = max(minor * 0.55, major);

  vec2 centre = uRect.xy + uRect.zw * vec2(0.5, 0.62);
  float reach = length((vUv - centre) * vec2(aspect, 1.0));
  float reveal = 1.0 - smoothstep(uReveal * 1.9 - 0.3, uReveal * 1.9, reach);

  float glow = smoothstep(0.03, 0.35, wake);
  float lineA = line * mix(0.065, 0.6, glow) * reveal * (1.0 - body);
  float wash = smoothstep(0.12, 0.6, wake) * 0.05 * (1.0 - body);
  vec3 bg = mix(PAPER, SIGNAL, glow) * lineA + SIGNAL * wash;
  float bgA = clamp(lineA + wash, 0.0, 1.0);

  float figureA = body * uPortraitMix;

  outColor = vec4(figure * figureA + bg * (1.0 - figureA), figureA + bgA * (1.0 - figureA));
}`;
