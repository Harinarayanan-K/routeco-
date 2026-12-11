// Reference-matched liquid motion, recolored in Routeco’s neutral steel-gray palette.
// The field is evaluated in document coordinates while only the viewport is rendered.
export const liquidSettings = {
  seed: 648,
  pageHeight: 13000,
  speed: 0.08,
  scale: 2,
  turbulence: 1.8,
  iterations: 8,
  waveFrequency: 3.8,
  exposure: 1.1,
  contrast: 1.1,
} as const;

export const vertexSource = `#version 300 es
in vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

export const fragmentSource = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 u_resolution;
uniform vec2 u_viewport;
uniform float u_scroll;
uniform float u_time;
uniform float u_speed;
uniform float u_seed;
uniform float u_turbFreq;
uniform sampler2D u_palette;
out vec4 outputColor;

// PCG3D integer mixing (Jarzynski and Olano, JCGT 2020).
uvec3 randomBits(uvec3 n) {
  n = n * 1664525u + 1013904223u;
  n.x += n.y * n.z;
  n.y += n.z * n.x;
  n.z += n.x * n.y;
  n ^= n >> 16u;
  n.x += n.y * n.z;
  n.y += n.z * n.x;
  n.z += n.x * n.y;
  return n;
}
vec3 seeded(float value) {
  return vec3(randomBits(uvec3(
    floatBitsToUint(value),
    floatBitsToUint(value * 1.5 + 7.31),
    floatBitsToUint(value * 2.7 + 13.37)
  ))) / 4294967295.0;
}
void main() {
  vec2 screen = gl_FragCoord.xy / u_resolution;
  vec2 documentPixel = vec2(screen.x * u_viewport.x,
    u_scroll + (1.0 - screen.y) * u_viewport.y);
  vec2 point = vec2(documentPixel.x * 2.0 - u_viewport.x,
    13000.0 - documentPixel.y * 2.0) / 13000.0;
  vec3 first = seeded(u_seed);
  vec3 second = seeded(u_seed + 100.0);
  float angle = u_seed * 2.3999632;
  float c = cos(angle), s = sin(angle);
  vec2 flow = vec2(c * point.x + s * point.y, c * point.y - s * point.x) * 2.0;
  vec2 state = (second.xy - 0.5) * 6.28318530;
  float clock = (u_time * 0.3) * u_speed;
  for (int step = 2; step < 8; step++) {
    float n = float(step);
    flow += sin(flow.yx / (1.0 / u_turbFreq) * n + clock + state + first.xy * n) / n;
    state.x += cos(n + state.y * 1.2 + flow.x * 2.0 - clock + second.z);
    state.y += sin(n * flow.y + state.x + first.z + clock + second.y);
  }
  float phase = length(flow.yx + state * 0.2) * 3.8 + first.x;
  float field = 0.5 + 0.125 * sin(phase + 1.0)
    + 0.25 * sin(phase + 4.0) + 0.125 * sin(phase + 9.0);
  float value = clamp((field - 0.3) * 2.5, 0.0, 1.0);
  outputColor = texture(u_palette, vec2((value * 1023.0 + 0.5) / 1024.0, 0.5));
}
`;

type Color = [number, number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

// Standard OKLab transforms; baking the fixed color ramp avoids per-pixel color conversion.
function toLab([r, g, b]: Color): Color {
  const l = Math.cbrt(
    Math.max(0, 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
  );
  const m = Math.cbrt(
    Math.max(0, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
  );
  const s = Math.cbrt(
    Math.max(0, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b),
  );
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function fromLab([light, a, b]: Color): Color {
  const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
function blendLab(a: Color, b: Color, t: number): Color {
  const ca = Math.hypot(a[1], a[2]),
    cb = Math.hypot(b[1], b[2]);
  let ha = Math.atan2(a[2], a[1]),
    hb = Math.atan2(b[2], b[1]);
  if (ca < 0.05) ha = hb;
  if (cb < 0.05) hb = ha;
  let delta = hb - ha;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  const chroma = mix(ca, cb, t),
    hue = ha + delta * t;
  return [mix(a[0], b[0], t), chroma * Math.cos(hue), chroma * Math.sin(hue)];
}
export function createLiquidPalette(
  theme: "gray" | "black" = "gray",
): Uint8Array {
  const colors: Color[] =
    theme === "black"
      ? [
          [4, 4, 5],
          [52, 52, 58],
          [4, 4, 5],
        ]
      : [
          [78, 78, 78],
          [108, 108, 108],
          [78, 78, 78],
        ];
  const labs = colors.map((color) =>
    toLab(color.map((channel) => (channel / 255) ** 2.2) as Color),
  );
  const pixels = new Uint8Array(1024 * 4);
  for (let i = 0; i < 1024; i++) {
    const position = (i / 1023) * 2,
      segment = Math.min(1, Math.floor(position));
    const linear = fromLab(
      blendLab(labs[segment], labs[segment + 1], position - segment),
    );
    const lab = toLab(
      linear.map((channel) => channel * liquidSettings.exposure) as Color,
    );
    lab[0] = clamp((lab[0] - 0.5) * liquidSettings.contrast + 0.5);
    const rgb = fromLab(lab);
    rgb.forEach((value, channel) => {
      pixels[i * 4 + channel] = Math.round(clamp(value) ** 0.4545 * 255);
    });
    pixels[i * 4 + 3] = 255;
  }
  return pixels;
}
