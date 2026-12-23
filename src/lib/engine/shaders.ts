/**
 * Unified GLSL shaders supporting all 9 chapters of Dheeraj — The World That Forgot Itself.
 */

export const SKY_DOME_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const UNIVERSE_SKY_FRAG = /* glsl */ `
  varying vec3 vWorldDir;
  uniform float uTime;
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uGlow;
  uniform vec3 uCloudTint;
  uniform float uStarIntensity;
  uniform float uGlowPower;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float yPos = max(dir.y, 0.0);
    float az = atan(dir.z, dir.x);

    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.24, yPos));
    col = mix(col, uZenith, smoothstep(0.20, 0.86, yPos));

    float backDot = max(dot(normalize(vec3(dir.x, dir.y * 0.85, dir.z)), normalize(vec3(0.14, 0.09, -1.0))), 0.0);
    col += uGlow * pow(backDot, 7.0) * uGlowPower;

    float mistBand = exp(-abs(dir.y) * 14.0);
    vec3 lower = mix(uHorizon * 0.45, uZenith * 0.45, smoothstep(-0.02, -0.34, dir.y));
    col = mix(col, lower, smoothstep(0.02, -0.10, dir.y));
    col = mix(col, mix(uHorizon, uGlow, 0.25), mistBand * 0.28);

    vec2 cuv = vec2(az * 1.8 + uTime * 0.015, yPos * 6.2 - uTime * 0.008);
    float c1 = fbm(cuv * 1.6);
    float cBand = smoothstep(0.03, 0.20, yPos) * (1.0 - smoothstep(0.38, 0.82, yPos));
    col += uCloudTint * smoothstep(0.46, 0.82, c1) * cBand * 0.26;

    vec2 suv = floor(dir.xz / (abs(dir.y) + 0.25) * 190.0);
    float s = hash(suv);
    float starMask = smoothstep(0.9962, 1.0, s) * smoothstep(0.14, 0.62, yPos);
    float twinkle = 0.65 + 0.35 * sin(uTime * 2.2 + s * 90.0);
    col += vec3(0.92, 0.96, 1.0) * starMask * twinkle * uStarIntensity;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const OCEAN_CEILING_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uCrest;
  uniform float uOpacity;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  void main() {
    vec2 p = vUv * 12.0;
    float w1 = noise(p + vec2(uTime * 0.22, uTime * 0.14));
    float w2 = noise(p * 1.8 - vec2(uTime * 0.16, -uTime * 0.20));
    float caustic = pow(w1 * 0.55 + w2 * 0.45, 1.5);
    float edgeFade = 1.0 - smoothstep(0.32, 0.50, length(vUv - 0.5));
    vec3 col = mix(uDeep, uCrest, smoothstep(0.28, 0.72, caustic));
    col += vec3(0.65, 0.98, 1.0) * smoothstep(0.64, 0.85, caustic) * 0.45;
    gl_FragColor = vec4(col, edgeFade * uOpacity);
  }
`;

export const WINDOW_DISTORT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const WINDOW_DISTORT_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uDistortion;
  uniform float uGlitch;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p);
    float wave = sin(r * 28.0 - uTime * 4.2) * 0.5 + 0.5;
    float rim = smoothstep(0.26, 0.52, r);
    float scan = sin(vUv.y * 160.0 + uTime * 24.0) * 0.5 + 0.5;
    vec3 tint = mix(vec3(0.32, 0.78, 0.92), vec3(0.95, 0.60, 0.34), wave * 0.45);
    float glitchLine = step(0.92 - uGlitch * 0.35, fract(sin(floor(vUv.y * 36.0) * 19.3 + uTime * 11.0) * 43758.5));
    float alpha = uDistortion * (rim * 0.28 + wave * 0.09) + uGlitch * glitchLine * 0.35;
    vec3 col = mix(tint, vec3(1.0, 0.86, 0.62), glitchLine * uGlitch);
    alpha += uGlitch * scan * 0.04;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.75));
  }
`;

export const LIQUID_PORTAL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const LIQUID_PORTAL_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uLiquid;
  uniform float uSilhouette;
  uniform float uMouseX;
  uniform float uOceanReveal;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;
    float rip = sin(r * 22.0 - uTime * 2.6 + noise(p * 3.0 + uTime * 0.4) * 3.5) * 0.5 + 0.5;
    float n = noise(p * 4.5 + vec2(uTime * 0.25, -uTime * 0.2));
    vec3 skyMirror = mix(vec3(0.95, 0.48, 0.30), vec3(0.14, 0.72, 0.76), smoothstep(-0.6, 0.25, p.y));
    skyMirror = mix(skyMirror, vec3(0.45, 0.26, 0.76), smoothstep(0.15, 0.85, p.y));
    vec3 col = mix(vec3(0.05, 0.07, 0.14), skyMirror * 0.85, 0.42 + 0.28 * n);
    col += vec3(0.70, 0.88, 1.0) * smoothstep(0.84, 0.99, r) * 0.55;
    col += vec3(0.42, 0.90, 0.94) * rip * uLiquid * 0.22;

    if (uSilhouette > 0.01) {
      float sway = sin(uTime * 1.15) * 0.10 - uMouseX * 0.16;
      vec2 sp = p - vec2(sway, -0.06);
      float head = 1.0 - smoothstep(0.095, 0.115, length((sp - vec2(0.0, 0.30)) * vec2(1.22, 0.96)));
      float collar = (1.0 - smoothstep(0.04, 0.055, abs(sp.x))) * step(0.14, sp.y) * step(sp.y, 0.23);
      float torsoW = 0.25 * (1.0 - smoothstep(-0.36, 0.16, sp.y) * 0.15) * smoothstep(-0.62, -0.28, sp.y + 0.34);
      float shoulders = (1.0 - smoothstep(torsoW - 0.025, torsoW + 0.015, abs(sp.x))) * step(-0.62, sp.y) * step(sp.y, 0.17);
      float sil = clamp(max(max(head, collar), shoulders), 0.0, 1.0);
      float rimEdge = smoothstep(0.12, 0.10, length((sp - vec2(0.0, 0.30)) * vec2(1.22, 0.96))) - head;
      float iris = smoothstep(0.022, 0.005, abs(sp.x + sway * 0.65)) * smoothstep(0.06, 0.02, abs(sp.y - 0.30));
      col = mix(col, vec3(0.025, 0.03, 0.075), sil * uSilhouette * 0.88);
      col += vec3(0.55, 0.82, 1.0) * max(rimEdge, 0.0) * uSilhouette * 0.9;
      col += vec3(0.84, 0.66, 1.0) * iris * uSilhouette * (1.1 + 0.35 * sin(uTime * 3.8));
    }

    if (uOceanReveal > 0.01) {
      float waveY = 0.14 + sin(p.x * 5.8 + uTime * 1.4) * 0.045 + noise(vec2(p.x * 4.5, uTime * 0.55)) * 0.055;
      float isOcean = smoothstep(waveY - 0.05, waveY + 0.06, p.y);
      vec3 c2Sky = mix(vec3(0.92, 0.56, 0.34), vec3(0.08, 0.24, 0.52), smoothstep(-0.85, waveY, p.y));
      float caustics = noise(vec2(p.x * 9.0 + uTime * 0.6, (p.y - waveY) * 12.0));
      vec3 c2Ocean = mix(vec3(0.03, 0.30, 0.48), vec3(0.12, 0.78, 0.86), caustics);
      float island = (1.0 - smoothstep(0.16, 0.18, abs(p.x + 0.12))) * step(-0.34, p.y) * step(p.y, -0.06 - abs(p.x + 0.12) * 0.95);
      float island2 = (1.0 - smoothstep(0.11, 0.13, abs(p.x - 0.36))) * step(-0.22, p.y) * step(p.y, -0.03 - abs(p.x - 0.36) * 1.0);
      float waterfall = smoothstep(0.028, 0.008, abs(p.x + 0.12)) * step(-0.08, p.y) * step(p.y, waveY + 0.04);
      vec3 portalScene = mix(c2Sky, c2Ocean, isOcean);
      portalScene = mix(portalScene, vec3(0.07, 0.11, 0.19), clamp(island + island2, 0.0, 1.0) * 0.92);
      portalScene += vec3(0.62, 0.96, 1.0) * waterfall * (0.65 + 0.25 * sin(p.y * 32.0 - uTime * 6.0));
      float foam = exp(-abs(p.y - waveY) * 28.0);
      portalScene += vec3(0.72, 1.0, 1.0) * foam * 0.85;
      col = mix(col, portalScene, uOceanReveal);
      col += vec3(0.55, 0.38, 0.95) * smoothstep(0.84, 1.0, r) * 0.55 * uOceanReveal;
    }

    float edgeAlpha = 1.0 - smoothstep(0.96, 1.0, r);
    gl_FragColor = vec4(col, edgeAlpha * mix(0.96, 0.92, uOceanReveal));
  }
`;

export const SHARD_PORTAL_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uAccent;
  uniform float uHovered;
  uniform float uVisited;
  void main() {
    vec2 p = vUv - 0.5;
    float edge = max(abs(p.x), abs(p.y));
    float border = smoothstep(0.41, 0.49, edge);
    float scan = sin((vUv.y + uTime * 0.08) * 28.0) * 0.5 + 0.5;
    vec3 base = mix(vec3(0.04, 0.06, 0.12), uAccent * 0.35, 0.28 + uHovered * 0.45 + uVisited * 0.18);
    base += uAccent * scan * 0.08 * (1.0 + uHovered * 1.4);
    base += mix(uAccent, vec3(1.0), 0.35) * border * (0.55 + uHovered * 0.9 + uVisited * 0.35);
    gl_FragColor = vec4(base, 0.72 + border * 0.26);
  }
`;

export const GOD_RAY_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalV = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const GOD_RAY_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    vec3 V = normalize(vViewPos);
    float fresnel = pow(abs(dot(vNormalV, V)), 2.2);
    float lengthFade = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.52, vUv.y);
    gl_FragColor = vec4(uColor, fresnel * lengthFade * uOpacity);
  }
`;
