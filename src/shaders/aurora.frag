precision highp float;

// Core uniforms:
// u_time       = elapsed animation time in seconds.
// u_resolution = current drawing-buffer size in pixels.
// u_mouse      = normalized pointer position (0.0 - 1.0).
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

#define PI 3.14159265359

// A small hash gives deterministic pseudo-random values for the grain layer.
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth layered waves create the aurora-like ribbons.
float auroraWave(vec2 p, float speed, float scale, float phase) {
  float wave = sin(p.x * scale + u_time * speed + phase);
  wave += 0.5 * sin(p.x * scale * 1.9 - u_time * speed * 0.65);
  wave += 0.25 * sin(p.x * scale * 3.7 + u_time * speed * 0.35);
  return wave / 1.75;
}

void main() {
  // Convert the fragment coordinate into centered, aspect-correct UV space.
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 p = uv - 0.5;
  p.x *= u_resolution.x / u_resolution.y;

  // Mouse gently bends the flow instead of making it jump.
  vec2 mouse = u_mouse - 0.5;
  p += mouse * 0.10;

  // Base deep-space background.
  vec3 color = vec3(0.015, 0.008, 0.045);

  // Three personalized aurora bands.
  float w1 = auroraWave(p, 0.42, 3.0, 0.0);
  float w2 = auroraWave(p + vec2(0.0, 0.35), -0.27, 4.3, 2.2);
  float w3 = auroraWave(p + vec2(0.0, -0.28), 0.20, 5.8, 4.1);

  float band1 = exp(-abs(p.y - w1 * 0.18) * 8.0);
  float band2 = exp(-abs(p.y + 0.12 - w2 * 0.13) * 10.0);
  float band3 = exp(-abs(p.y - 0.20 - w3 * 0.08) * 14.0);

  // Purple, blue and cyan palette.
  color += band1 * vec3(0.38, 0.08, 0.95);
  color += band2 * vec3(0.05, 0.35, 0.95);
  color += band3 * vec3(0.05, 0.82, 0.78);

  // Soft center glow keeps the hero visually focused.
  float glow = 1.0 - smoothstep(0.05, 0.95, length(p * vec2(0.75, 1.0)));
  color += glow * vec3(0.035, 0.02, 0.08);

  // Subtle grain adds texture without distracting from the text.
  float grain = (hash(gl_FragCoord.xy + u_time * 17.0) - 0.5) * 0.025;
  color += grain;

  // Gentle vignette improves headline readability.
  float vignette = smoothstep(1.05, 0.25, length(p));
  color *= 0.72 + vignette * 0.28;

  // Tone mapping keeps bright aurora areas controlled.
  color = 1.0 - exp(-color * 1.25);

  gl_FragColor = vec4(color, 1.0);
}