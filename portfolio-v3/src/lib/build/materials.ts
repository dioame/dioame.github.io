import * as THREE from "three";

/** Values shared by every surface shader. */
export const surface = {
  /** Height up to which floors exist, so the inside of the building reads as shaded. */
  uBuilt: { value: 0 },
};

const NOISE = /* glsl */ `
  float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { return n3(p) * 0.55 + n3(p * 2.1 + 7.0) * 0.28 + n3(p * 4.3 + 3.0) * 0.17; }
`;

const WORLD_VERT = /* glsl */ `
  #include <begin_vertex>
  vec4 wp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp;
  #endif
  vW = (modelMatrix * wp).xyz;
`;

/** Weathering, grain, and cheap ambient occlusion inside the floor plates. */
export function weathered(params: THREE.MeshStandardMaterialParameters) {
  const m = new THREE.MeshStandardMaterial(params);
  m.onBeforeCompile = (s) => {
    s.uniforms.uBuilt = surface.uBuilt;
    s.vertexShader = `varying vec3 vW;\n${s.vertexShader}`.replace("#include <begin_vertex>", WORLD_VERT);
    s.fragmentShader = `varying vec3 vW;\nuniform float uBuilt;\n${NOISE}\n${s.fragmentShader}`
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        float broad = fbm(vW * 1.3);
        float grain = n3(vW * 42.0);
        float streak = n3(vec3(vW.x * 9.0, vW.y * 0.7, vW.z * 9.0));
        diffuseColor.rgb *= 0.80 + broad * 0.26 + (grain - 0.5) * 0.10 + (streak - 0.5) * 0.10;
        float right = vW.y < 4.12 ? 3.8 : 0.8;
        float depth = min(min(2.3 - abs(vW.z), right - vW.x), vW.x + 3.8);
        float covered = step(0.0, vW.y) * step(vW.y, min(uBuilt, 10.4));
        diffuseColor.rgb *= 1.0 - 0.62 * covered * smoothstep(0.0, 1.5, depth);
        float underside = smoothstep(0.75, 1.0, fract(vW.y / 1.05));
        diffuseColor.rgb *= 1.0 - 0.22 * covered * underside * step(0.02, depth);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor - 0.22 * broad + 0.1 * grain, 0.05, 1.0);`,
      );
  };
  m.customProgramCacheKey = () => "weathered";
  return m;
}

/** Lit rooms: ceiling light, furniture outlines and blinds, different in every bay. */
export function rooms() {
  const m = new THREE.MeshBasicMaterial();
  m.onBeforeCompile = (s) => {
    s.vertexShader = `varying vec2 vRoom;\nvarying float vSeed;\n${s.vertexShader}`.replace(
      "#include <begin_vertex>",
      /* glsl */ `#include <begin_vertex>
      vRoom = uv;
      vSeed = fract(sin(dot(floor(instanceMatrix[3].xyz * 4.0), vec3(12.9, 78.2, 37.7))) * 43758.5);`,
    );
    s.fragmentShader = `varying vec2 vRoom;\nvarying float vSeed;\n${s.fragmentShader}`.replace(
      "#include <color_fragment>",
      /* glsl */ `#include <color_fragment>
      vec2 u = vRoom;
      float s1 = fract(vSeed * 7.3), s2 = fract(vSeed * 13.7), s3 = fract(vSeed * 29.1);
      float lampRow = exp(-pow((u.y - 0.93) * 14.0, 2.0)) * smoothstep(0.0, 0.05, abs(sin(u.x * 9.42)) - 0.35);
      vec3 room = diffuseColor.rgb * (0.38 + 0.62 * pow(u.y, 0.8));
      room *= 0.9 + 0.1 * cos((u.x - 0.5) * 3.0);
      float desk = step(u.y, 0.3) * step(0.08 + s1 * 0.2, u.x) * step(u.x, 0.62 + s2 * 0.3);
      float shelf = step(u.y, 0.72) * step(0.8 + s3 * 0.08, u.x) * step(0.5, s1);
      float monitor = step(0.3, u.y) * step(u.y, 0.44) * step(abs(u.x - 0.3 - s2 * 0.25), 0.07);
      vec2 q = vec2((u.x - 0.25 - s3 * 0.5) * 1.45, u.y);
      float person = step(0.62, s2) * max(step(length((q - vec2(0.0, 0.52)) * vec2(1.0, 0.9)), 0.055), step(abs(q.x), 0.075) * step(q.y, 0.46));
      room *= 1.0 - 0.62 * max(max(desk, shelf), max(monitor, person));
      float blind = step(0.72, s3) * step(1.0 - s1 * 0.6, u.y);
      room = mix(room, diffuseColor.rgb * (0.5 + 0.12 * step(0.5, fract(u.y * 26.0))), blind);
      diffuseColor.rgb = room * 1.25 + vec3(1.0, 0.92, 0.76) * lampRow * (1.0 - blind) * 0.8;`,
    );
  };
  m.customProgramCacheKey = () => "rooms";
  return m;
}

/** Sky, clouds and a low skyline: what the glass reflects. */
export function skyEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 48, 32);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: `varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec3 vD;
      ${NOISE}
      void main() {
        vec3 d = normalize(vD);
        vec3 sky = mix(vec3(0.86, 0.90, 0.92), vec3(0.16, 0.36, 0.62), pow(max(d.y, 0.0), 0.55));
        float cloud = smoothstep(0.48, 0.72, fbm(vec3(d.xz / (abs(d.y) + 0.22) * 1.7, 2.0)));
        sky = mix(sky, vec3(1.15), cloud * 0.8 * smoothstep(0.02, 0.25, d.y));
        float a = atan(d.x, d.z) * 9.0;
        float roof = 0.05 + 0.13 * h3(vec3(floor(a), 3.0, 1.0));
        vec3 city = mix(vec3(0.24, 0.28, 0.30), vec3(0.42, 0.45, 0.46), h3(vec3(floor(a), 9.0, 4.0)));
        sky = mix(sky, city, step(d.y, roof));
        sky = mix(sky, vec3(0.23, 0.24, 0.23), step(d.y, -0.01));
        gl_FragColor = vec4(sky, 1.0);
      }`,
  });
  scene.add(new THREE.Mesh(geo, mat));
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0, 0.1, 100);
  pmrem.dispose();
  geo.dispose();
  mat.dispose();
  return target;
}

/** Soft round glow for lamps. */
export function haloTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,214,150,0.85)");
  r.addColorStop(0.25, "rgba(255,190,110,0.28)");
  r.addColorStop(1, "rgba(255,170,90,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
