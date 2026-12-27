import * as THREE from "three";
import { BAY, BOARD, ELEMENTS, LAMPS, FLOOR, PODIUM, TOP, buildPieces, shots, type Kind, type Piece } from "./model";
import { haloTexture, rooms, skyEnvironment, surface, weathered } from "./materials";
import { NIGHT_FROM } from "./stages";

export type Rect = { x: number; y: number; w: number; h: number };

type Options = {
  canvas: HTMLCanvasElement;
  /** Receives the sky colour, used as the page background behind the transparent canvas. */
  setSky: (css: string) => void;
  /** Construction progress wanted by the scroll position, in stages. */
  progress: () => number;
  /** Unobstructed part of the viewport, in CSS px. */
  freeRect: () => Rect;
  /** Called every rendered frame with the eased progress and a world-to-screen projector. */
  onFrame: (t: number, project: (p: readonly [number, number, number]) => [number, number]) => void;
  /** Pixels to lower the model by at the very end, so it clears the last card on phones. */
  endShift: () => number;
  videoSrc: string;
  signText: string;
  portraitSrc: string;
  /** Two headline lines, then smaller lines. */
  screenLines: readonly string[];
  boardLines: readonly string[];
  signFont: string;
  reducedMotion: boolean;
};

export type BuildEngine = { resize: () => void; dispose: () => void };

const FOV = 26;
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180);
const clamp = THREE.MathUtils.clamp;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Time of day along the build: hazy morning, clear midday, dusk, night. */
const skies: [number, string][] = [
  [0, "#d3e0e3"], [2, "#dbe7e8"], [4, "#cfe3ea"], [6, "#d6e4e4"],
  [6.86, "#d9dfdc"], [7.1, "#173039"], [9, "#11262f"], [12, "#0e2029"],
];

export function createBuild(o: Options): BuildEngine {
  const { canvas, reducedMotion } = o;
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 220);

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const env = skyEnvironment(renderer);
  scene.environment = env.texture;

  const sun = new THREE.DirectionalLight("#fff4e2", 1.95);
  sun.position.set(9, 17, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 15, bottom: -11, near: 1, far: 50 });
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sun);
  const porch = new THREE.PointLight("#ffc27a", 0, 9, 1.6);
  porch.position.set(0.4, 1.5, 4.6);
  scene.add(porch);
  const sunDay = new THREE.Color("#fff4e2");
  const sunNight = new THREE.Color("#9fc3e8");

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.3;
  ground.receiveShadow = true;
  scene.add(ground);

  /* ---------- instanced pieces ---------- */
  const geometries: Record<Kind, THREE.BufferGeometry> = {
    box: new THREE.BoxGeometry(1, 1, 1),
    room: new THREE.BoxGeometry(1, 1, 1),
    glass: new THREE.BoxGeometry(1, 1, 1),
    glow: new THREE.BoxGeometry(1, 1, 1),
    tube: new THREE.CylinderGeometry(0.5, 0.5, 1, 14),
    cone: new THREE.CylinderGeometry(0.16, 0.5, 1, 14),
    ball: new THREE.IcosahedronGeometry(0.5, 2),
  };
  const matte = weathered({ roughness: 0.92, metalness: 0 });
  const glass = new THREE.MeshStandardMaterial({
    roughness: 0.04, metalness: 0.92, envMapIntensity: 1.5, transparent: true, opacity: 0.74, depthWrite: false,
  });
  const glow = new THREE.MeshBasicMaterial();
  const lit = rooms();
  const materialOf = (k: Kind) => (k === "glass" ? glass : k === "glow" ? glow : k === "room" ? lit : matte);

  const byKind = new Map<Kind, Piece[]>();
  for (const p of buildPieces()) {
    const list = byKind.get(p.kind) ?? [];
    list.push(p);
    byKind.set(p.kind, list);
  }
  const batches = [...byKind].map(([kind, pieces]) => {
    const mesh = new THREE.InstancedMesh(geometries[kind], materialOf(kind), pieces.length);
    mesh.castShadow = kind !== "glass" && kind !== "glow" && kind !== "room";
    mesh.receiveShadow = kind !== "glow" && kind !== "room";
    mesh.frustumCulled = false;
    if (kind === "glass") mesh.renderOrder = 2;
    const color = new THREE.Color();
    pieces.forEach((p, i) => mesh.setColorAt(i, color.set(p.color)));
    scene.add(mesh);
    return { mesh, pieces, state: new Float32Array(pieces.length).fill(-1) };
  });

  const m4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();

  /** Place every piece whose visibility changed. Returns true if anything moved. */
  const install = (t: number) => {
    let moved = false;
    for (const b of batches) {
      let dirty = false;
      b.pieces.forEach((p, i) => {
        const inn = clamp((t - p.t) / p.dur, 0, 1);
        const gone = p.out === undefined ? 0 : clamp((t - p.out) / 0.14, 0, 1);
        const key = inn - gone * 2;
        if (b.state[i] === key) return;
        b.state[i] = key;
        dirty = true;
        const k = easeOut(inn) * (1 - gone * gone);
        const [x, y, z] = p.p;
        const [w, h, d] = p.s;
        pos.set(x, y, z);
        scl.set(w, h, d);
        if (k <= 0.0001) scl.setScalar(0);
        else if (gone > 0) {
          pos.y += (1 - k) * 1.6;
          scl.multiplyScalar(k);
        } else if (p.anim === "rise") {
          pos.y = y - (h / 2) * (1 - k);
          scl.y = h * k;
        } else if (p.anim === "drop") {
          pos.y = y + (1 - k) * 2.2;
          scl.multiplyScalar(Math.min(1, 0.3 + k));
        } else if (p.anim === "in" && p.from) {
          pos.x += p.from[0] * (1 - k);
          pos.y += p.from[1] * (1 - k);
          pos.z += p.from[2] * (1 - k);
          scl.multiplyScalar(Math.min(1, k * 2.5));
        } else if (p.anim === "pop") scl.multiplyScalar(k);
        quat.setFromEuler(euler.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0));
        b.mesh.setMatrixAt(i, m4.compose(pos, quat, scl));
      });
      if (dirty) {
        b.mesh.instanceMatrix.needsUpdate = true;
        moved = true;
      }
    }
    return moved;
  };

  /* ---------- the design: line drawing that the real building replaces ---------- */
  const ghost: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>[] = [];
  const floors = Array.from({ length: TOP }, (_, f) => f);
  for (const f of floors) {
    const n = f < PODIUM ? 5 : 3;
    const x0 = -3.75;
    const y0 = f * FLOOR;
    const y1 = y0 + FLOOR;
    const v: number[] = [];
    const line = (a: number[], b: number[]) => v.push(...a, ...b);
    const x1 = x0 + n * BAY;
    for (const y of f === 0 ? [y0, y1] : [y1]) {
      line([x0, y, -2.25], [x1, y, -2.25]);
      line([x0, y, 2.25], [x1, y, 2.25]);
      line([x0, y, -2.25], [x0, y, 2.25]);
      line([x1, y, -2.25], [x1, y, 2.25]);
    }
    for (let i = 0; i <= n * 3; i++) {
      const x = x0 + (i * BAY) / 3;
      line([x, y0, 2.25], [x, y1, 2.25]);
      if (i % 3 === 0) line([x, y0, -2.25], [x, y1, -2.25]);
    }
    for (let j = 1; j < 9; j++) {
      const z = -2.25 + (j * BAY) / 3;
      line([x1, y0, z], [x1, y1, z]);
      if (j % 3 === 0) line([x0, y0, z], [x0, y1, z]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#1c5d78", transparent: true }));
    ghost.push(l);
    scene.add(l);
  }

  /* ---------- crane jib ---------- */
  const craneMat = weathered({ color: "#e2a31b", roughness: 0.6, metalness: 0.2 });
  const jib = new THREE.Group();
  const bar = (x: number, y: number, z: number, w: number, h: number, d: number, rz = 0, mat = craneMat) => {
    const m = new THREE.Mesh(geometries.box, mat);
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.rotation.z = rz;
    m.castShadow = true;
    jib.add(m);
    return m;
  };
  const weightMat = weathered({ color: "#8d9494", roughness: 0.9 });
  bar(3.1, 0, 0.13, 7.4, 0.06, 0.06);
  bar(3.1, 0, -0.13, 7.4, 0.06, 0.06);
  bar(3.0, 0.34, 0, 6.9, 0.05, 0.05);
  for (let i = 0; i < 16; i++) bar(-0.35 + i * 0.44, 0.17, 0, 0.52, 0.035, 0.035, i % 2 ? 0.75 : -0.75);
  bar(-1.4, 0, 0, 2.2, 0.08, 0.3);
  bar(-2.2, -0.22, 0, 0.6, 0.5, 0.42, 0, weightMat);
  bar(0, 0.62, 0, 0.09, 1.2, 0.09);
  bar(0.32, -0.28, 0.22, 0.34, 0.4, 0.3, 0, weightMat);
  bar(-1.1, 0.72, 0, 2.4, 0.03, 0.03, 0.46);
  bar(1.7, 0.78, 0, 3.6, 0.03, 0.03, -0.24);
  const cable = bar(4.6, -1, 0, 0.025, 2, 0.025, 0, weightMat);
  const load = bar(4.6, -2, 0, 0.9, 0.1, 0.12);
  jib.position.set(-5.3, 14, -1.5);
  scene.add(jib);

  /* ---------- terrace crystals ---------- */
  const crystalGeo = new THREE.OctahedronGeometry(0.17);
  const crystals = ELEMENTS.map((c, i) => {
    const m = new THREE.Mesh(
      crystalGeo,
      new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.7, roughness: 0.25 }),
    );
    m.position.set(1.27 + i * 0.54, PODIUM * FLOOR + 0.72, -1.75);
    scene.add(m);
    return m;
  });

  /* ---------- screen: plays the cover video ---------- */
  const video = document.createElement("video");
  Object.assign(video, { muted: true, loop: true, playsInline: true, preload: "none" });
  const videoTex = new THREE.VideoTexture(video);
  videoTex.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshBasicMaterial({ color: "#1d3a46", toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.31), screenMat);
  screen.rotation.y = Math.PI / 2;
  screen.position.set(1.09, 7.9, 0);
  scene.add(screen);
  let videoReady = false;
  const onVideo = () => {
    videoReady = true;
    if (showingPortrait) return;
    screenMat.map = videoTex;
    screenMat.color.set("#ffffff");
    screenMat.needsUpdate = true;
    dirty = true;
  };
  video.addEventListener("loadeddata", onVideo);

  /* ---------- portrait: on the site board during the build, on the big screen at handover ---------- */
  let showingPortrait = false;
  const poster = (width: number, height: number) => {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { c, tex };
  };
  const bigPoster = poster(1280, 720);
  const boardPoster = poster(1024, 576);
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(BOARD.w, BOARD.h),
    new THREE.MeshStandardMaterial({ map: boardPoster.tex, roughness: 0.7, envMapIntensity: 0.4 }),
  );
  board.position.set(BOARD.x, BOARD.y, BOARD.z + 0.05);
  board.receiveShadow = true;
  scene.add(board);
  const portrait = new Image();
  const drawPosters = () => {
    if (!portrait.naturalWidth) return;
    for (const [{ c, tex }, lines] of [
      [bigPoster, o.screenLines],
      [boardPoster, o.boardLines],
    ] as const) {
      const g = c.getContext("2d");
      if (!g) continue;
      const { width: W, height: H } = c;
      g.fillStyle = "#14272e";
      g.fillRect(0, 0, W, H);
      // Upper body crop, keeping the photo's own proportions.
      const pw = W * 0.47;
      const sw = portrait.naturalWidth * 0.62;
      const sh = (sw * H) / pw;
      g.drawImage(portrait, portrait.naturalWidth * 0.21, 4, sw, Math.min(sh, portrait.naturalHeight - 4), 0, 0, pw, H);
      g.fillStyle = "#c93f17";
      g.fillRect(pw, 0, W * 0.008, H);
      g.textBaseline = "alphabetic";
      lines.forEach((line, i) => {
        g.fillStyle = i < 2 ? "#ffffff" : "#c5d6da";
        const size = i < 2 ? H * 0.17 : H * 0.068;
        g.font = `${i < 2 ? 700 : 500} ${size}px ${o.signFont}`;
        g.fillText(line, pw + W * 0.045, H * (i < 2 ? 0.3 + i * 0.18 : 0.62 + (i - 2) * 0.1), W * 0.46);
      });
      tex.needsUpdate = true;
    }
    dirty = true;
  };
  portrait.onload = drawPosters;
  portrait.src = o.portraitSrc;

  /* ---------- lamp glow ---------- */
  const haloTex = haloTexture();
  const halos = LAMPS.map(([x, y, z]) => {
    const h = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    );
    h.position.set(x, y, z);
    h.scale.setScalar(1.7);
    scene.add(h);
    return h;
  });

  /* ---------- roof sign, the last piece ---------- */
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 1024;
  signCanvas.height = 160;
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  signTex.anisotropy = 4;
  const drawSign = () => {
    const c = signCanvas.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 1024, 160);
    c.font = `700 132px ${o.signFont}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#ffe9c4";
    c.fillText(o.signText, 512, 86, 1000);
    signTex.needsUpdate = true;
    dirty = true;
  };
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 0.703),
    new THREE.MeshBasicMaterial({ toneMapped: false, map: signTex, transparent: true, side: THREE.DoubleSide }),
  );
  sign.position.set(-1.5, TOP * FLOOR + 1.06, 2.2);
  scene.add(sign);

  /* ---------- view ---------- */
  let cw = 1;
  let ch = 1;
  let rect: Rect = { x: 0, y: 0, w: 1, h: 1 };
  let shift = 0;
  let dirty = true;

  const resize = () => {
    cw = canvas.clientWidth || window.innerWidth;
    ch = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2));
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    rect = o.freeRect();
    shift = o.endShift();
    dirty = true;
  };

  const look = new THREE.Vector3();
  const place = (t: number, dAz: number, dEl: number) => {
    // Hold each shot through the middle of its stage, travel around the boundaries.
    const s = clamp(t - 0.5, 0, shots.length - 1);
    const i = Math.min(Math.floor(s), shots.length - 2);
    const k = smooth(0.18, 0.82, s - i);
    const a = shots[i];
    const b = shots[i + 1];
    const mix = (p: number, q: number) => p + (q - p) * k;
    look.set(mix(a.at[0], b.at[0]), mix(a.at[1], b.at[1]), mix(a.at[2], b.at[2]));
    const w = mix(a.w, b.w);
    const h = mix(a.h, b.h);
    const az = mix(a.az, b.az) + dAz;
    const el = clamp(mix(a.el, b.el) + dEl, 0.04, 1.2);
    const d = Math.max((h * ch) / rect.h, (w * ch) / rect.w) / (2 * TAN);
    camera.position.set(
      look.x + Math.sin(az) * Math.cos(el) * d,
      look.y + Math.sin(el) * d,
      look.z + Math.cos(az) * Math.cos(el) * d,
    );
    camera.far = d + 80;
    camera.lookAt(look);
    camera.setViewOffset(cw, ch, cw / 2 - (rect.x + rect.w / 2), ch / 2 - (rect.y + rect.h / 2) - shift * smooth(11.45, 11.95, t), cw, ch);
    camera.updateMatrixWorld();
  };

  const v = new THREE.Vector3();
  const project = (p: readonly [number, number, number]): [number, number] => {
    v.set(p[0], p[1], p[2]).project(camera);
    return [((v.x + 1) / 2) * cw, ((1 - v.y) / 2) * ch];
  };

  const c0 = new THREE.Color();
  const c1 = new THREE.Color();
  const atmosphere = (t: number) => {
    let i = 0;
    while (i < skies.length - 2 && t > skies[i + 1][0]) i++;
    const [ta, a] = skies[i];
    const [tb, b] = skies[i + 1];
    o.setSky(`#${c0.set(a).lerp(c1.set(b), clamp((t - ta) / (tb - ta), 0, 1)).getHexString()}`);
    const night = smooth(NIGHT_FROM - 0.14, NIGHT_FROM + 0.12, t);
    sun.intensity = 3.4 - night * 2.75;
    halos.forEach((h) => (h.material.opacity = night * smooth(10.6, 10.75, t)));
    porch.intensity = night * smooth(7.15, 7.4, t) * 26;
    sun.color.copy(sunDay).lerp(sunNight, night);
    scene.environmentIntensity = 0.62 - night * 0.47;
    ground.material.opacity = 0.2 + night * 0.12;
    glass.opacity = 0.74 - night * 0.52;
  };

  /* ---------- pointer: gentle parallax, drag to look around ---------- */
  let px = 0;
  let py = 0;
  let drag: { x: number; y: number; az: number; el: number } | null = null;
  let userAz = 0;
  let userEl = 0;
  const fine = matchMedia("(pointer: fine)").matches;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (drag) {
      userAz = clamp(drag.az - (e.clientX - drag.x) * 0.005, -1.6, 1.6);
      userEl = clamp(drag.el + (e.clientY - drag.y) * 0.003, -0.3, 0.6);
    } else if (!reducedMotion) {
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
    }
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (!(e.target instanceof Element) || !e.target.closest("[data-drag]") || e.target.closest("[data-copy]")) return;
    e.preventDefault();
    drag = { x: e.clientX, y: e.clientY, az: userAz, el: userEl };
    document.documentElement.toggleAttribute("data-dragging", true);
  };
  const onUp = () => {
    drag = null;
    document.documentElement.removeAttribute("data-dragging");
  };
  if (fine) {
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  /* ---------- frame loop: draws only when something changed ---------- */
  let raf = 0;
  let last = performance.now();
  let t = o.progress();
  let az = 0;
  let el = 0;
  let time = 0;
  let drawnT = -1;
  let scrollFrom = t;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;

    const goal = o.progress();
    // Scrolling on resets any manual look-around.
    if (!drag && Math.abs(goal - scrollFrom) > 0.05) {
      userAz = 0;
      userEl = 0;
      scrollFrom = goal;
    }
    const follow = reducedMotion ? 1 : 1 - Math.exp(-dt * 7);
    t += (goal - t) * follow;
    if (Math.abs(goal - t) < 0.0004) t = goal;
    const wantAz = userAz + px * 0.16;
    const wantEl = userEl + py * 0.05;
    const turn = reducedMotion ? 1 : 1 - Math.exp(-dt * 6);
    const dAz = (wantAz - az) * turn;
    const dEl = (wantEl - el) * turn;
    az += dAz;
    el += dEl;

    const playing = t > 9.1 && t < 10.75;
    if ((t >= 10.75) !== showingPortrait) {
      showingPortrait = t >= 10.75;
      screenMat.map = showingPortrait ? bigPoster.tex : videoReady ? videoTex : null;
      screenMat.color.set(screenMat.map ? "#ffffff" : "#1d3a46");
      screenMat.needsUpdate = true;
      dirty = true;
    }
    if (t > 8.2 && !video.src) {
      video.src = o.videoSrc;
      video.load();
    }
    if (video.src && !reducedMotion) {
      if (playing && video.paused) video.play().catch(() => {});
      else if (!playing && !video.paused) video.pause();
    }
    const alive = !reducedMotion && ((t > 8.3 && t < 10) || (playing && !video.paused));
    if (!dirty && t === drawnT && !alive && Math.abs(dAz) + Math.abs(dEl) < 0.00005) return;

    if (t !== drawnT || dirty) {
      surface.uBuilt.value = clamp((t - 3.05) / 0.078, 0, TOP) * FLOOR;
      const moved = install(t);
      atmosphere(t);

      ghost.forEach((l, f) => {
        const built = 3 + f * 0.078;
        l.material.opacity = 0.85 * (1 - smooth(built - 0.02, built + 0.1, t)) * (1 - smooth(1.7, 2.1, t) * 0.75);
        l.visible = l.material.opacity > 0.01;
      });

      const up = easeOut(clamp((t - 1.86) / 0.12, 0, 1)) * (1 - clamp((t - 10.04) / 0.1, 0, 1));
      jib.visible = up > 0.001;
      jib.scale.setScalar(Math.max(up, 0.001));
      jib.rotation.y = -0.15 + Math.sin(t * 5.2) * 0.55;
      const hang = 1.6 + (Math.sin(t * 11) + 1) * 1.9;
      cable.scale.y = hang;
      cable.position.y = -hang / 2;
      load.position.y = -hang;

      const bs = easeOut(clamp((t - 1.3) / 0.12, 0, 1)) * (1 - clamp((t - 10.04) / 0.1, 0, 1));
      board.visible = bs > 0.001;
      board.scale.setScalar(Math.max(bs, 0.001));

      const s = easeOut(clamp((t - 9.24) / 0.14, 0, 1));
      screen.visible = s > 0.001;
      screen.scale.set(1, Math.max(s, 0.001), 1);
      const g = easeOut(clamp((t - 11.12) / 0.22, 0, 1));
      sign.visible = g > 0.001;
      sign.position.y = TOP * FLOOR + 1.06 + (1 - g) * 2;
      sign.material.opacity = g;
      if (moved || jib.visible) renderer.shadowMap.needsUpdate = true;
    }
    crystals.forEach((c, i) => {
      const s = easeOut(clamp((t - 8.42 - i * 0.04) / 0.14, 0, 1));
      c.visible = s > 0.001;
      c.scale.setScalar(Math.max(s, 0.001));
      c.rotation.y = time * 0.9 + i;
      c.position.y = PODIUM * FLOOR + 0.72 + Math.sin(time * 1.4 + i) * 0.05;
    });

    place(t, az, el);
    renderer.render(scene, camera);
    o.onFrame(t, project);
    drawnT = t;
    dirty = false;
  };

  const sync = () => {
    cancelAnimationFrame(raf);
    if (document.hidden) video.pause();
    else {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  document.addEventListener("visibilitychange", sync);
  drawSign();
  document.fonts?.ready.then(() => {
    drawSign();
    drawPosters();
  });
  resize();
  sync();

  return {
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      video.removeEventListener("loadeddata", onVideo);
      video.pause();
      video.removeAttribute("src");
      video.load();
      env.dispose();
      videoTex.dispose();
      signTex.dispose();
      bigPoster.tex.dispose();
      boardPoster.tex.dispose();
      haloTex.dispose();
      portrait.onload = null;
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Sprite) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
        if (obj instanceof THREE.InstancedMesh) obj.dispose();
      });
      renderer.dispose();
    },
  };
}
