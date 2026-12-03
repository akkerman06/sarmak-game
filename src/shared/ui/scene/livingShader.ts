/**
 * Шейдер живой иллюстрации. Из одной картинки делает движение:
 * растительность качается от ветра и от указателя, вода течёт, облака плывут,
 * сквозь кадр идут лучи света. Маски берутся из самой картинки по цвету
 * её размытой копии (мип-уровень), отдельные файлы масок не нужны.
 */
export const MAX_ZONES = 4

export const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform float uTime;
uniform vec2 uPointer;
uniform vec2 uCover;
uniform vec4 uWind;
uniform vec4 uZoneRect[${MAX_ZONES}];
uniform vec4 uZoneFlow[${MAX_ZONES}];
uniform vec4 uZoneExtra[${MAX_ZONES}];
uniform vec4 uRays;
uniform vec3 uRayColor;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

// Насколько точка подходит зоне по цвету: 0 всё, 1 светлое и блёклое (водопад, облака),
// 2 синее и светлое (река), 3 просто светлое, 4 небо (светлое или синее).
float keyOf(vec3 c, float key, float threshold) {
  float lum = dot(c, vec3(0.3, 0.59, 0.11));
  float top = max(c.r, max(c.g, c.b));
  float sat = (top - min(c.r, min(c.g, c.b))) / (top + 0.0001);
  float bright = smoothstep(threshold, threshold + 0.25, lum) * smoothstep(0.5, 0.25, sat);
  float blue = smoothstep(0.02, 0.14, c.b - c.r);
  if (key < 0.5) return 1.0;
  if (key < 1.5) return bright;
  if (key < 2.5) return blue * smoothstep(threshold, threshold + 0.15, lum);
  if (key < 3.5) return smoothstep(threshold, threshold + 0.2, lum);
  return max(bright, blue);
}

void main() {
  vec2 uv = (vUv - 0.5) * uCover + 0.5;
  vec3 soft = textureLod(uImage, uv, 3.5).rgb;

  // Ветер: зелень качается волнами, которые бегут через кадр. Рядом с указателем сильнее.
  float vegetation = smoothstep(uWind.y, uWind.y + 0.14, soft.g - soft.b)
                   * smoothstep(-0.10, 0.02, soft.g - soft.r);
  float depth = uWind.w > uWind.z ? smoothstep(uWind.z, uWind.w, vUv.y) : 1.0;
  float gust = 0.55 + 0.45 * sin(vUv.x * 4.0 - uTime * 0.7 + noise(vUv * 3.0 + uTime * 0.1) * 4.0);
  float n = noise(vUv * vec2(9.0, 7.0) + vec2(uTime * 0.35, 0.0));
  vec2 sway = vec2(sin(uTime * 1.7 + n * 6.283 + vUv.y * 12.0),
                   0.35 * cos(uTime * 1.3 + n * 5.0 + vUv.x * 10.0));
  vec2 toPointer = (vUv - uPointer) * vec2(1.4, 1.0);
  float near = uPointer.x < 0.0 ? 0.0 : exp(-dot(toPointer, toPointer) / 0.012);
  vec2 offset = sway * uWind.x * vegetation * depth * (gust + near * 2.2);
  vec3 color = texture(uImage, uv + offset).rgb;

  for (int i = 0; i < ${MAX_ZONES}; i++) {
    vec4 rect = uZoneRect[i];
    if (rect.z <= rect.x) continue;
    float feather = uZoneExtra[i].x;
    float inside = smoothstep(rect.x, rect.x + feather, vUv.x) * smoothstep(rect.z, rect.z - feather, vUv.x)
                 * smoothstep(rect.y, rect.y + feather, vUv.y) * smoothstep(rect.w, rect.w - feather, vUv.y);
    float amount = inside * keyOf(soft, uZoneFlow[i].w, uZoneExtra[i].y);
    if (amount <= 0.003) continue;
    if (uZoneExtra[i].z < 0.5) {
      // Течение: картинка съезжает вдоль потока в двух фазах, фазы плавно сменяют друг друга.
      float t = uTime * uZoneFlow[i].z;
      float phase = fract(t);
      vec3 first = texture(uImage, uv - uZoneFlow[i].xy * (phase - 0.5)).rgb;
      vec3 second = texture(uImage, uv - uZoneFlow[i].xy * (fract(t + 0.5) - 0.5)).rgb;
      vec3 flow = mix(first, second, abs(2.0 * phase - 1.0));
      // Блики бегут по воде вместе с течением.
      float sparkle = pow(noise(vUv * vec2(160.0, 60.0) + uZoneFlow[i].xy * t * 220.0), 6.0);
      color = mix(color, flow + sparkle * uZoneExtra[i].w, amount);
    } else {
      // Рябь: отражения на мокрой мостовой и стоячей воде дрожат.
      float wave = sin(vUv.y * 90.0 + uTime * 2.0) + sin(vUv.y * 37.0 - uTime * 1.3 + vUv.x * 9.0);
      color = mix(color, texture(uImage, uv + vec2(wave * uZoneExtra[i].w, 0.0)).rgb, amount);
    }
  }

  // Лучи: полосы света расходятся от источника и медленно переливаются.
  if (uRays.z > 0.0) {
    vec2 fromLight = vUv - uRays.xy;
    float angle = atan(fromLight.y, fromLight.x);
    float beam = noise(vec2(angle * uRays.w, uTime * 0.11)) * noise(vec2(angle * uRays.w * 2.3 + 7.0, uTime * 0.07));
    float reach = smoothstep(1.25, 0.0, length(fromLight));
    color += uRayColor * pow(beam, 1.6) * reach * uRays.z;
  }

  outColor = vec4(color, 1.0);
}`
