export const VERTEX = `
precision highp float;
attribute vec2 aPosition;
attribute vec2 aUv;
attribute vec4 aData;
uniform vec4 uArea;
uniform float uFlip;
varying vec2 vWorld;
varying vec2 vUv;
varying vec4 vData;
void main() {
  vec2 clip = (aPosition - uArea.xy) / uArea.zw * 2.0 - 1.0;
  vWorld = aPosition;
  vUv = aUv;
  vData = aData;
  gl_Position = vec4(clip.x, clip.y * uFlip, 0.0, 1.0);
}`;

const HEAD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vWorld;
varying vec2 vUv;
varying vec4 vData;
`;

const SHADE = `
uniform sampler2D uShade;
uniform sampler2D uGlow;
uniform vec4 uView;
uniform vec3 uTint;
uniform float uDirect;
vec2 toView(vec2 place) { return (place - uView.xy) / uView.zw; }
vec3 warm(vec3 sky, vec3 glow) {
  float power = max(glow.r, max(glow.g, glow.b));
  return sky * (1.0 - 0.65 * power) + glow * 1.25;
}
`;

export const SILHOUETTE = `${HEAD}
uniform sampler2D uSprite;
void main() {
  float solid = step(0.6, texture2D(uSprite, vUv).a) * vData.x;
  gl_FragColor = vec4(solid);
}`;

export const FAN = `${HEAD}
void main() {
  float reach = min(dot(vUv, vUv), 1.0);
  float fade = (1.0 - reach) * (1.0 - reach);
  gl_FragColor = vec4(vData.rgb * fade * vData.a, 1.0);
}`;

export const GROUND = `${HEAD}${SHADE}
uniform sampler2D uOcclusion;
uniform vec2 uWorld;
uniform float uDepth;
uniform float uBlur;
float shadeAt(vec2 place) {
  float sum = texture2D(uShade, toView(place)).r * 2.0;
  sum += texture2D(uShade, toView(place + vec2(uBlur, 0.0))).r;
  sum += texture2D(uShade, toView(place - vec2(uBlur, 0.0))).r;
  sum += texture2D(uShade, toView(place + vec2(0.0, uBlur))).r;
  sum += texture2D(uShade, toView(place - vec2(0.0, uBlur))).r;
  return sum / 6.0;
}
void main() {
  float nearness = 1.0 - texture2D(uOcclusion, vWorld / uWorld).r;
  float open = 1.0 - nearness * uDepth;
  vec3 sky = uTint * ((1.0 - uDirect) * open + uDirect * (1.0 - shadeAt(vWorld)));
  vec3 glow = texture2D(uGlow, toView(vWorld)).rgb * mix(1.0, open, 0.6);
  gl_FragColor = vec4(warm(sky, glow) * 0.5, 1.0);
}`;

export const STANDING = `${HEAD}${SHADE}
uniform sampler2D uSprite;
void main() {
  if (texture2D(uSprite, vUv).a < 0.6) discard;
  float base = vData.x;
  float shade = texture2D(uShade, toView(vec2(vData.w - 6.0, base - 3.0))).r;
  shade += texture2D(uShade, toView(vec2(vData.w, base - 3.0))).r;
  shade += texture2D(uShade, toView(vec2(vData.w + 6.0, base - 3.0))).r;
  shade *= vData.z / 3.0;
  vec3 glow = texture2D(uGlow, toView(vec2(vWorld.x, base + 2.0))).rgb;
  float height = clamp((base - vWorld.y) / 96.0, 0.0, 1.0);
  vec3 light = warm(uTint * (1.0 - uDirect * shade), glow * (1.0 - height * 0.8));
  gl_FragColor = vec4(light * 0.5 * vData.y, vData.y);
}`;

export const RIM = `${HEAD}
uniform sampler2D uSprite;
uniform vec4 uFrame;
uniform vec2 uStep;
uniform vec3 uLeft;
uniform vec3 uRight;
uniform vec3 uTop;
float solidAt(vec2 place) {
  vec2 inside = step(uFrame.xy, place) * step(place, uFrame.zw);
  return step(0.6, texture2D(uSprite, place).a) * inside.x * inside.y;
}
float edge(vec2 side) {
  return solidAt(vUv + side) * (1.0 - solidAt(vUv + side * 2.0));
}
void main() {
  vec4 color = texture2D(uSprite, vUv);
  if (color.a < 0.6) discard;
  vec3 light = uLeft * edge(vec2(-uStep.x, 0.0));
  light = max(light, uRight * edge(vec2(uStep.x, 0.0)));
  light = max(light, uTop * edge(vec2(0.0, -uStep.y)));
  float bright = step(0.3, max(color.r, max(color.g, color.b)));
  float power = max(light.r, max(light.g, light.b));
  float cold = max(0.0, light.b - light.r);
  light.rg *= 1.0 - cold * vec2(0.8, 0.45);
  vec3 glow = light * (0.32 + color.rgb * 0.38 + cold * 0.5);
  gl_FragColor = vec4(glow, power * 0.35 + cold * 0.6) * bright;
}`;

export const COPY = `${HEAD}
uniform sampler2D uSprite;
void main() {
  gl_FragColor = texture2D(uSprite, vUv);
}`;

export const VEIL = `${HEAD}
uniform sampler2D uSprite;
void main() {
  gl_FragColor = vec4(min(texture2D(uSprite, vUv).rgb, vec3(0.62)), 1.0);
}`;

export const MIRROR = `${HEAD}
uniform sampler2D uSprite;
void main() {
  vec4 color = texture2D(uSprite, vUv);
  if (color.a < 0.6) discard;
  gl_FragColor = vec4(color.rgb, 1.0) * vData.x;
}`;

export const WATER = `${HEAD}
uniform sampler2D uSprite;
uniform sampler2D uWater;
uniform vec4 uView;
uniform vec2 uWorld;
uniform vec3 uSky;
uniform vec3 uShine;
uniform float uSkyShare;
uniform float uWave;
uniform float uGlint;
uniform float uShineX;
uniform float uTime;
float noise(vec2 cell) { return fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 place = floor(vWorld) + 0.5;
  vec2 inside = step(vec2(0.0), place) * step(place, uWorld);
  if (texture2D(uWater, place / uWorld).r * inside.x * inside.y < 0.5) discard;
  float ripple = sin(place.y * 0.9 + uTime * 2.1 + sin(place.x * 0.17) * 2.0) * uWave;
  ripple += sin(place.y * 0.37 - uTime * 1.3) * uWave * 0.6;
  vec4 image = texture2D(uSprite, (place + vec2(floor(ripple + 0.5), 0.0) - uView.xy) / uView.zw);
  float swell = 0.5 + 0.5 * sin(place.y * 0.55 + sin(place.x * 0.06 + uTime * 0.6) * 1.7 - uTime * 0.8);
  float share = uSkyShare * (0.45 + 0.55 * floor(swell * 3.0) / 2.0);
  vec3 color = image.rgb + uSky * share * (1.0 - image.a);
  float alpha = image.a + share * (1.0 - image.a);
  float away = (place.x - uShineX) / 46.0;
  float chance = uGlint * exp(-away * away) + uGlint * 0.04;
  float spark = step(1.0 - chance, noise(vec2(floor(place.x / 3.0), place.y) + floor(uTime * 1.5) * 0.37));
  gl_FragColor = vec4(mix(color, uShine, spark * 0.7), mix(alpha, 1.0, spark * 0.7));
}`;

export const CAUSTICS = `${HEAD}
uniform sampler2D uSprite;
uniform sampler2D uShade;
uniform sampler2D uOcclusion;
uniform vec4 uView;
uniform vec2 uWorld;
uniform vec3 uShine;
uniform float uHaze;
uniform float uTime;
float webAt(vec2 place) { return texture2D(uSprite, fract(place / 128.0)).a; }
void main() {
  vec2 place = floor(vWorld) + 0.5;
  vec2 bend = vec2(sin(place.y * 0.05 + uTime * 0.7), cos(place.x * 0.045 + uTime * 0.6)) * 2.5;
  float first = webAt(floor(place + bend + uTime * vec2(5.0, 3.0)));
  float second = webAt(floor(place * 0.72 - bend + uTime * vec2(-4.0, 5.0)));
  float bright = min(first, second) * 1.3 + (first + second) * 0.2;
  float patches = 0.6 + 0.4 * sin(place.x * 0.021 + uTime * 0.2) * sin(place.y * 0.027 - uTime * 0.16);
  float open = 1.0 - (1.0 - texture2D(uOcclusion, place / uWorld).r) * 0.6;
  float shade = texture2D(uShade, (place - uView.xy) / uView.zw).r;
  gl_FragColor = vec4(uShine * (bright * patches * open * (1.0 - shade * 0.85) + uHaze) * 0.42, 1.0);
}`;
