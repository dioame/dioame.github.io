/**
 * The building as a list of pieces. Each piece knows the moment it is installed
 * (`t`, in stages) and, for temporary works, the moment it is taken away (`out`).
 * Timeline: stage i of stages.ts covers t = i .. i + 1.
 */
export type Anim = "rise" | "drop" | "in" | "pop" | "lift";
export type Kind = "box" | "tube" | "ball" | "cone" | "glass" | "glow" | "room";

export type Piece = {
  kind: Kind;
  /** Centre of the installed piece. */
  p: [number, number, number];
  s: [number, number, number];
  color: string;
  t: number;
  dur: number;
  anim: Anim;
  /** Direction a piece slides in from, for "in". */
  from?: [number, number, number];
  rx?: number;
  ry?: number;
  rz?: number;
  out?: number;
};

export const BAY = 1.5;
export const FLOOR = 1.05;
export const PODIUM = 4;
export const TOP = 10;
const X0 = -3.75;
const Z0 = -2.25;

const C = {
  plate: "#a9aea9",
  soil: "#8a6c4c",
  concrete: "#b4b5ae",
  pile: "#9b9d97",
  white: "#e3e4de",
  steel: "#59666c",
  core: "#a5a7a1",
  timber: "#b98a55",
  accent: "#d8481f",
  yellow: "#dca125",
  blue: "#2f7fa6",
  glass: "#7fa9b5",
  leaf: "#47683a",
  leaf2: "#5d7f45",
  lamp: "#ffd58c",
  dark: "#23363d",
};

/** Site board that carries the portrait during construction. */
export const BOARD = { x: -4.35, y: 1.42, z: 5.05, w: 3.5, h: 1.97 };
export const LAMPS = [-5.4, -2.2, 2.2, 5.4].map((x) => [x, 0.98, 4.2] as const);

export const ELEMENTS = ["#ff6a3d", "#3d9bff", "#8fbf4d", "#d5ecf5", "#9a6bff"];

const noise = (n: number) => {
  const s = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return s - Math.floor(s);
};

/** Right edge (in bays) of the plan at a given floor: podium is 5 bays wide, tower 3. */
const colsAt = (floor: number) => (floor < PODIUM ? 5 : 3);

export function buildPieces(): Piece[] {
  const out: Piece[] = [];
  const add = (
    kind: Kind,
    p: Piece["p"],
    s: Piece["s"],
    color: string,
    t: number,
    dur: number,
    anim: Anim,
    extra: Partial<Piece> = {},
  ) => out.push({ kind, p, s, color, t, dur, anim, ...extra });

  /* ---- base plate with a pit for the foundation (always there) ---- */
  const pw = 4.35;
  const pd = 2.85;
  const plate = (x: number, z: number, w: number, d: number) => {
    add("box", [x, -0.05, z], [w, 0.1, d], C.plate, -1, 0.1, "rise");
    add("box", [x, -0.34, z], [w - 0.02, 0.48, d - 0.02], "#75583c", -1, 0.1, "rise");
    add("box", [x, -0.94, z], [w - 0.04, 0.72, d - 0.04], "#5c4733", -1, 0.1, "rise");
  };
  plate(0, -(pd + 4.6) / 2, 14, 4.6 - pd);
  plate(0, (pd + 5.8) / 2, 14, 5.8 - pd);
  plate(-(pw + 7) / 2, 0, 7 - pw, pd * 2);
  plate((pw + 7) / 2, 0, 7 - pw, pd * 2);
  add("box", [0, -1.25, 0], [pw * 2, 0.1, pd * 2], C.soil, -1, 0.1, "rise");

  /* ---- 1 groundwork: excavation, fence, site office ---- */
  const nx = 9;
  const nz = 6;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const w = (pw * 2) / nx;
      const d = (pd * 2) / nz;
      add(
        "box",
        [-pw + w * (i + 0.5), -0.61, -pd + d * (j + 0.5)],
        [w, 1.18, d],
        noise(i * 7 + j) > 0.5 ? "#8f7352" : "#86694a",
        -1,
        0.1,
        "lift",
        { out: 1.1 + (i / nx) * 0.45 + noise(i * 3 + j * 11) * 0.12 },
      );
    }
  for (let i = 0; i < 14; i++) {
    const t = 1 + i * 0.025;
    const fence = { out: 10.12 + i * 0.015 };
    add("box", [-6.5 + i, 0.24, -3.9], [0.94, 0.48, 0.04], i % 2 ? "#3f6f86" : "#47788f", t, 0.12, "rise", fence);
    if (i < 5 || i > 8)
      add("box", [-6.5 + i, 0.24, 5], [0.94, 0.48, 0.04], i % 2 ? "#3f6f86" : "#47788f", t, 0.12, "rise", fence);
  }
  add("box", [5.7, 0.36, 3.4], [1.7, 0.7, 0.8], C.white, 1.35, 0.2, "drop", { out: 10.2 });
  add("box", [5.7, 0.4, 3.82], [0.9, 0.26, 0.04], C.blue, 1.5, 0.1, "pop", { out: 10.2 });
  for (let i = 0; i < 4; i++)
    add("box", [-5.6, 0.07 + i * 0.12, 3.6], [1.6, 0.08, 0.8], C.timber, 1.4 + i * 0.05, 0.15, "drop", { out: 6 + i * 0.05 });

  /* ---- street in front, always there ---- */
  add("box", [0, 0.012, 5.2], [14, 0.024, 1.2], "#4c5152", -1, 0.1, "rise");
  add("box", [0, 0.03, 4.58], [14, 0.06, 0.07], "#c4c5bf", -1, 0.1, "rise");
  for (let i = 0; i < 10; i++) add("box", [-6.3 + i * 1.4, 0.028, 5.2], [0.6, 0.012, 0.05], "#e6e5da", -1, 0.1, "rise");

  /* ---- site board with the portrait ---- */
  for (const dx of [-1.4, 1.4])
    add("box", [BOARD.x + dx, 0.6, BOARD.z - 0.06], [0.08, 1.2, 0.08], C.steel, 1.2, 0.12, "rise", { out: 10.04 });
  add("box", [BOARD.x, BOARD.y, BOARD.z - 0.01], [BOARD.w + 0.1, BOARD.h + 0.1, 0.06], C.dark, 1.28, 0.12, "drop", { out: 10.04 });

  /* ---- machines: excavator, then a concrete mixer ---- */
  const machine = (parts: [Kind, number, number, number, number, number, number, string, Partial<Piece>?][], x: number, z: number, t: number, gone: number) =>
    parts.forEach(([kind, px, py, pz, w, h, d, color, extra], i) =>
      add(kind, [x + px, py, z + pz], [w, h, d], color, t + i * 0.004, 0.14, "in", { from: [3, 0, 0], out: gone, ...extra }));
  machine(
    [
      ["box", 0, 0.12, -0.24, 0.95, 0.22, 0.17, "#2c2f30"], ["box", 0, 0.12, 0.24, 0.95, 0.22, 0.17, "#2c2f30"],
      ["box", 0.1, 0.38, 0, 0.8, 0.28, 0.56, "#e2a31b"], ["box", -0.12, 0.62, 0.12, 0.34, 0.36, 0.28, "#e2a31b"],
      ["glass", -0.12, 0.64, 0.27, 0.26, 0.22, 0.02, C.glass],
      ["box", -0.62, 0.82, -0.1, 0.95, 0.12, 0.12, "#e2a31b", { rz: -0.6 }],
      ["box", -1.15, 0.72, -0.1, 0.75, 0.1, 0.1, "#e2a31b", { rz: 1.05 }],
      ["box", -1.36, 0.36, -0.1, 0.26, 0.24, 0.32, "#4a4d4d", { rz: 0.4 }],
    ],
    5.6, 0.6, 1.08, 2.02,
  );
  machine(
    [
      ["box", 0, 0.24, 0, 1.75, 0.1, 0.5, "#33393b"], ["box", -0.72, 0.48, 0, 0.4, 0.5, 0.54, "#e3e4de"],
      ["glass", -0.93, 0.56, 0, 0.02, 0.22, 0.46, C.glass], ["cone", 0.22, 0.62, 0, 0.66, 1.05, 0.66, "#cfd2cc", { rz: -1.25 }],
      ["tube", -0.62, 0.13, 0.25, 0.26, 0.1, 0.26, "#1d2021", { rx: Math.PI / 2 }], ["tube", 0.3, 0.13, 0.25, 0.26, 0.1, 0.26, "#1d2021", { rx: Math.PI / 2 }],
      ["tube", 0.62, 0.13, 0.25, 0.26, 0.1, 0.26, "#1d2021", { rx: Math.PI / 2 }],
    ],
    2.4, 5.2, 2.04, 3.04,
  );

  /* ---- crew ---- */
  const person = (x: number, z: number, top: string, t: number, extra: Partial<Piece> = {}, helmet = false, base = 0) => {
    add("box", [x, base + 0.09, z], [0.09, 0.18, 0.07], "#2b3640", t, 0.1, "drop", extra);
    add("cone", [x, base + 0.26, z], [0.17, 0.2, 0.12], top, t + 0.01, 0.1, "drop", extra);
    add("ball", [x, base + 0.41, z], [0.1, 0.12, 0.1], "#a9764f", t + 0.02, 0.1, "drop", extra);
    if (helmet) add("ball", [x, base + 0.45, z], [0.13, 0.08, 0.13], "#f2c230", t + 0.03, 0.1, "drop", extra);
  };
  for (const [x, z, k] of [[4.8, 1.9, 0], [4.9, -0.8, 1], [-4.8, 1.4, 2], [1.2, 3.4, 3], [1.6, 3.6, 4], [-2.2, 3.7, 5]] as const)
    person(x, z, k % 2 ? "#e8622a" : "#d8e02f", 1.4 + k * 0.04, { out: 10.02 + k * 0.01 }, true);

  /* ---- crane mast (the slewing jib is a separate object in engine.ts) ---- */
  for (let i = 0; i < 17; i++) {
    const y = i * 0.82 + 0.41;
    const t = 1.5 + i * 0.02;
    const gone = { out: 10.32 - i * 0.012 };
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
      add("box", [-5.3 + dx * 0.17, y, -1.5 + dz * 0.17], [0.055, 0.82, 0.055], "#e2a31b", t, 0.1, "rise", gone);
    add("box", [-5.3, y + 0.38, -1.33], [0.36, 0.045, 0.045], "#e2a31b", t, 0.1, "pop", gone);
    add("box", [-5.3, y, -1.33], [0.88, 0.04, 0.04], "#e2a31b", t, 0.1, "pop", { ...gone, rz: i % 2 ? 1.18 : -1.18 });
    add("box", [-5.13, y, -1.5], [0.04, 0.88, 0.04], "#e2a31b", t, 0.1, "pop", gone);
  }

  /* ---- 2 foundation: piles, pads, ground beams, slab ---- */
  for (let i = 0; i <= 5; i++)
    for (let j = 0; j <= 3; j++) {
      const x = X0 + i * BAY;
      const z = Z0 + j * BAY;
      const t = 2.02 + (i + j) * 0.035;
      add("tube", [x, -0.85, z], [0.22, 0.75, 0.22], C.pile, t, 0.16, "drop");
      add("box", [x, -0.42, z], [0.72, 0.2, 0.72], C.concrete, t + 0.18, 0.12, "pop");
      if (i < 5) add("box", [x + BAY / 2, -0.26, z], [BAY, 0.16, 0.18], i % 2 ? C.timber : "#a87b49", t + 0.3, 0.12, "drop");
      if (j < 3) add("box", [x, -0.26, z + BAY / 2], [0.18, 0.16, BAY], i % 2 ? C.timber : "#a87b49", t + 0.3, 0.12, "drop");
    }
  for (let i = 0; i < 5; i++)
    add("box", [X0 + (i + 0.5) * BAY, -0.09, 0], [BAY * (i === 0 || i === 4 ? 1.13 : 1), 0.18, 5.1], C.concrete, 2.68 + i * 0.045, 0.14, "rise");

  /* ---- 3 frame ---- */
  for (let f = 0; f < TOP; f++) {
    const n = colsAt(f);
    const y = f * FLOOR;
    const t = 3 + f * 0.078;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= 3; j++) {
        const x = X0 + i * BAY;
        const z = Z0 + j * BAY;
        const tt = t + (i + j) * 0.007;
        add("box", [x, y + FLOOR / 2 - 0.05, z], [0.14, FLOOR - 0.1, 0.14], C.steel, tt, 0.07, "drop");
        if (i < n) add("box", [x + BAY / 2, y + FLOOR - 0.13, z], [BAY - 0.14, 0.12, 0.08], C.steel, tt + 0.05, 0.06, "drop");
        if (j < 3) add("box", [x, y + FLOOR - 0.13, z + BAY / 2], [0.08, 0.12, BAY - 0.14], C.steel, tt + 0.05, 0.06, "drop");
      }
    add("box", [X0 + (n * BAY) / 2, y + FLOOR - 0.035, 0], [n * BAY + 0.18, 0.07, 4.68], C.white, t + 0.11, 0.08, "drop");
  }

  /* ---- scaffold on the front of the podium and tower ---- */
  for (let f = 0; f < TOP; f++) {
    const n = colsAt(f);
    const gone = { out: 6.02 + (TOP - f) * 0.018 };
    for (let i = 0; i <= n; i++)
      add("box", [X0 + i * BAY, f * FLOOR + FLOOR / 2, 2.95], [0.035, FLOOR, 0.035], C.yellow, 3.12 + f * 0.078, 0.06, "rise", gone);
    add("box", [X0 + (n * BAY) / 2, f * FLOOR + 0.98, 2.95], [n * BAY, 0.03, 0.03], C.yellow, 3.14 + f * 0.078, 0.06, "pop", gone);
    if (f % 2 === 1)
      add("box", [X0 + (n * BAY) / 2, f * FLOOR + 0.02, 2.75], [n * BAY, 0.035, 0.34], C.timber, 3.15 + f * 0.078, 0.06, "pop", gone);
  }

  /* ---- 4 services: core, risers, branches, plant ---- */
  for (let f = 0; f < TOP + 1; f++) {
    const h = f === TOP ? 0.7 : FLOOR;
    const y = f * FLOOR + h / 2;
    const t = 4 + f * 0.035;
    add("box", [-1.5, y, -1.42], [1.7, h, 0.1], C.core, t, 0.08, "rise");
    add("box", [-1.5, y, -0.42], [1.7, h, 0.1], C.core, t + 0.01, 0.08, "rise");
    add("box", [-2.3, y, -0.92], [0.1, h, 1], C.core, t + 0.02, 0.08, "rise");
    add("box", [-0.7, y, -0.92], [0.1, h, 1], C.core, t + 0.02, 0.08, "rise");
  }
  add("box", [-1.5, TOP * FLOOR + 0.74, -0.92], [1.9, 0.08, 1.2], C.white, 4.42, 0.08, "drop");
  const risers = [C.accent, C.blue, C.yellow];
  risers.forEach((color, k) => {
    for (let f = 0; f < TOP; f++)
      add("tube", [0.12 + k * 0.17, f * FLOOR + FLOOR / 2, 1.85], [0.1, FLOOR, 0.1], color, 4.34 + f * 0.03 + k * 0.03, 0.06, "rise");
  });
  for (let f = 0; f < TOP; f++) {
    const color = risers[f % 3];
    const n = colsAt(f);
    const len = f < PODIUM ? 3.1 : 0.1;
    if (f < PODIUM)
      add("box", [0.5 + len / 2, f * FLOOR + 0.8, 1.85], [len, 0.09, 0.09], color, 4.62 + f * 0.03, 0.12, "in", { from: [1.5, 0, 0] });
    add("box", [-1.75, f * FLOOR + 0.8, 1.85], [3.6, 0.09, 0.09], color, 4.6 + f * 0.025, 0.12, "in", { from: [-1.5, 0, 0] });
    add("box", [X0 + (n * BAY) / 2, f * FLOOR + 0.78, 0.6], [n * BAY - 0.5, 0.14, 0.24], "#d3dcdc", 4.6 + f * 0.025, 0.12, "in", { from: [0, 0, 1.6] });
  }
  for (let i = 0; i < 3; i++) {
    add("box", [-0.05, TOP * FLOOR + 0.26, -1.55 + i * 0.75], [0.8, 0.5, 0.52], "#d3dcdc", 4.78 + i * 0.03, 0.12, "drop");
    add("tube", [-0.05, TOP * FLOOR + 0.54, -1.55 + i * 0.75], [0.36, 0.06, 0.36], C.steel, 4.84 + i * 0.03, 0.08, "drop");
  }

  /* ---- 5 entrance: canopy, doors, gates, card readers, pay desk ---- */
  add("box", [0, 0.03, 3.15], [2.6, 0.06, 1.7], C.white, 5.02, 0.12, "rise");
  add("box", [0, 1.24, 3.0], [2.3, 0.1, 1.5], C.accent, 5.12, 0.16, "in", { from: [0, 0, 2] });
  for (const x of [-1, 1]) add("tube", [x, 0.62, 3.6], [0.07, 1.16, 0.07], C.steel, 5.08, 0.12, "rise");
  for (const side of [-1, 1]) {
    add("glass", [side * 0.3, 0.55, 2.34], [0.54, 0.98, 0.04], C.glass, 5.28, 0.18, "in", { from: [side * 1.4, 0, 0] });
    add("box", [side * 0.06, 0.55, 2.38], [0.03, 0.4, 0.04], C.dark, 5.44, 0.08, "pop");
    add("box", [side * 0.66, 0.56, 2.34], [0.12, 1.06, 0.14], C.white, 5.22, 0.12, "drop");
  }
  for (let i = 0; i < 4; i++) {
    const x = -0.78 + i * 0.52;
    add("box", [x, 0.2, 3.35], [0.09, 0.3, 0.46], C.dark, 5.4 + i * 0.05, 0.12, "drop");
    add("glow", [x, 0.36, 3.5], [0.07, 0.02, 0.12], "#46d08a", 5.6 + i * 0.05, 0.08, "pop");
  }
  for (let i = 0; i < 3; i++)
    add("glass", [-0.52 + i * 0.52, 0.24, 3.35], [0.4, 0.24, 0.025], C.glass, 5.56 + i * 0.05, 0.1, "in", { from: [0, 0.8, 0] });
  for (const x of [2.25, 3]) {
    add("box", [x, 0.4, 2.85], [0.42, 0.76, 0.3], C.white, 5.62, 0.14, "drop");
    add("glow", [x, 0.58, 3.01], [0.28, 0.2, 0.02], "#5cc3e8", 5.74, 0.08, "pop");
    add("box", [x, 0.3, 3.01], [0.2, 0.03, 0.03], C.dark, 5.76, 0.06, "pop");
  }

  /* ---- 6 facade: glazing, fins, spandrels; warm rooms wait behind the glass for stage 7 ---- */
  const face = (f: number, axis: "x" | "z", sign: 1 | -1, k: number, order: number) => {
    const n = colsAt(f);
    const y = f * FLOOR + FLOOR / 2 - 0.03;
    const t = 6.12 + f * 0.05 + order * 0.012;
    const edge = axis === "z" ? 2.36 * sign : sign > 0 ? X0 + n * BAY + 0.11 : X0 - 0.11;
    const along = (axis === "z" ? X0 : Z0) + (k + 0.5) * BAY;
    const at = (o: number, a = along, yy = y): [number, number, number] =>
      axis === "z" ? [a, yy, edge + o * sign] : [edge + o * sign, yy, a];
    const size = (w: number, h: number, d: number): [number, number, number] =>
      axis === "z" ? [w, h, d] : [d, h, w];
    const from: [number, number, number] = axis === "z" ? [0, 0, 2.4 * sign] : [2.4 * sign, 0, 0];
    const isDoor = axis === "z" && sign > 0 && f === 0 && k === 2;
    if (!isDoor) add("glass", at(0), size(BAY - 0.07, FLOOR - 0.12, 0.04), C.glass, t, 0.14, "in", { from });
    add("box", at(0.02, along, f * FLOOR + FLOOR - 0.03), size(BAY, 0.12, 0.1), C.white, t + 0.03, 0.12, "in", { from });
    for (let m = 1; m < 3; m++)
      if (!isDoor) add("box", at(0.05, along - BAY / 2 + (m * BAY) / 3), size(0.035, FLOOR - 0.12, 0.09), C.white, t + 0.07, 0.1, "in", { from });
    const seed = noise(f * 17 + k * 5 + (axis === "z" ? 3 : 41) * (sign + 2));
    if (seed > 0.24)
      add("room", at(-0.2), size(BAY - 0.16, FLOOR - 0.24, 0.02), seed > 0.85 ? "#e9efe8" : seed > 0.5 ? C.lamp : "#ffc070", 7.18 + f * 0.055 + seed * 0.12, 0.05, "pop");
  };
  for (let f = 0; f < TOP; f++) {
    const n = colsAt(f);
    for (let k = 0; k < n; k++) {
      face(f, "z", 1, k, k);
      face(f, "z", -1, k, k);
    }
    for (let k = 0; k < 3; k++) {
      face(f, "x", 1, k, 3 + k);
      face(f, "x", -1, k, 3 + k);
    }
    const right = X0 + n * BAY + 0.11;
    for (const [x, z] of [[X0 - 0.11, -2.36], [X0 - 0.11, 2.36], [right, -2.36], [right, 2.36]])
      add("box", [x, f * FLOOR + FLOOR / 2, z], [0.16, FLOOR, 0.16], C.white, 6.2 + f * 0.05, 0.12, "drop");
  }
  const parapet = (cx: number, w: number, y: number, t: number) => {
    add("box", [cx, y + 0.13, 2.36], [w, 0.26, 0.1], C.white, t, 0.12, "drop");
    add("box", [cx, y + 0.13, -2.36], [w, 0.26, 0.1], C.white, t, 0.12, "drop");
  };
  parapet(-1.5, 4.8, TOP * FLOOR, 6.78);
  parapet(2.35, 3.05, PODIUM * FLOOR, 6.4);
  add("box", [0.86, TOP * FLOOR + 0.13, 0], [0.1, 0.26, 4.8], C.white, 6.78, 0.12, "drop");
  add("box", [-3.86, TOP * FLOOR + 0.13, 0], [0.1, 0.26, 4.8], C.white, 6.78, 0.12, "drop");
  add("box", [3.86, PODIUM * FLOOR + 0.13, 0], [0.1, 0.26, 4.8], C.white, 6.4, 0.12, "drop");

  /* ---- 8 terrace: five lanes, two teams (the crystals are in engine.ts) ---- */
  const ty = PODIUM * FLOOR;
  add("box", [2.35, ty + 0.05, 0], [2.86, 0.1, 4.55], C.dark, 8.02, 0.14, "drop");
  for (let l = 0; l < 5; l++) {
    const x = 1.27 + l * 0.54;
    for (let r = 0; r < 6; r++)
      add("glow", [x, ty + 0.115, -1.05 + r * 0.52], [0.46, 0.03, 0.44], r % 2 ? "#37535d" : "#45656f", 8.12 + l * 0.04 + r * 0.02, 0.1, "drop");
    add("glow", [x, ty + 0.14, 1.86], [0.46, 0.05, 0.12], ELEMENTS[l], 8.3 + l * 0.04, 0.1, "pop");
    add("tube", [x, ty + 0.22, -1.75], [0.26, 0.24, 0.26], C.white, 8.28 + l * 0.04, 0.1, "rise");
    for (const [row, color] of [[1 + (l % 2), C.white], [4 - ((l + 1) % 2), ELEMENTS[l]]] as const) {
      const z = -1.05 + row * 0.52;
      add("cone", [x, ty + 0.28, z], [0.2, 0.32, 0.2], color, 8.5 + l * 0.05, 0.12, "drop");
      add("ball", [x, ty + 0.48, z], [0.15, 0.15, 0.15], color, 8.52 + l * 0.05, 0.12, "drop");
    }
  }

  /* ---- 9 screen: bracket frame on the tower wall above the terrace ---- */
  add("box", [1.0, 7.9, 0], [0.14, 2.62, 4.3], C.dark, 9.05, 0.2, "in", { from: [3, 0, 0] });
  for (const z of [-1.6, 1.6]) add("box", [0.95, 6.5, z], [0.1, 0.5, 0.1], C.steel, 9.02, 0.1, "drop");

  /* ---- 10 sign-off: landscaping and people ---- */
  add("box", [0, 0.02, 4.2], [14, 0.04, 0.66], "#b9b9b1", 10.1, 0.2, "rise");
  const trees: [number, number, number][] = [
    [-6.1, 3.3, 1], [-4.9, 3.5, 0.8], [-3.2, 3.4, 1.05], [4.9, 3.3, 1.1], [6.2, 2.6, 0.85],
    [5.8, 0.6, 1.05], [6.1, -1.6, 0.9], [5.2, -3.4, 1], [-6.2, 0.9, 1], [-5.8, -2.6, 0.85], [-2.4, -3.6, 1], [1.4, -3.6, 0.9],
  ];
  add("box", [-5.55, 0.02, 0], [2.3, 0.04, 8.2], "#56713f", 10.1, 0.15, "rise");
  add("box", [5.55, 0.02, 0], [2.3, 0.04, 8.2], "#56713f", 10.1, 0.15, "rise");
  add("box", [0, 0.02, -3.6], [8.8, 0.04, 1.4], "#5c7843", 10.1, 0.15, "rise");
  trees.forEach(([x, z, k], i) => {
    const t = 10.32 + i * 0.03;
    add("tube", [x, 0.32 * k, z], [0.09, 0.64 * k, 0.09], "#5a4632", t, 0.1, "rise");
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4 + i;
      const reach = j ? 0.27 * k : 0;
      const size = (j ? 0.42 + noise(i * 9 + j) * 0.18 : 0.66) * k;
      add(
        "ball",
        [x + Math.cos(a) * reach, (0.86 + (j ? (noise(i + j * 5) - 0.35) * 0.5 : 0.08)) * k, z + Math.sin(a) * reach],
        [size, size * 0.92, size],
        ["#47683a", "#5d7f45", "#3d5a35"][(i + j) % 3], t + 0.04 + j * 0.006, 0.12, "pop",
      );
    }
  });
  for (let i = 0; i < 11; i++)
    person(
      -5 + i * 1.02 + noise(i) * 0.5,
      i % 4 === 1 ? 3.75 : 4.36 + noise(i + 5) * 0.1,
      ["#35617d", "#b4482a", "#d9d6cb", "#2f3d42", "#7d8f5b"][i % 5],
      10.62 + i * 0.02,
    );
  const car = (x: number, z: number, color: string, t: number, dir: number) => {
    const from = { from: [-5 * dir, 0, 0] as [number, number, number] };
    add("box", [x, 0.2, z], [1.15, 0.2, 0.46], color, t, 0.2, "in", from);
    add("glass", [x - 0.05 * dir, 0.37, z], [0.62, 0.18, 0.4], "#4b5f68", t, 0.2, "in", from);
    add("box", [x - 0.05 * dir, 0.47, z], [0.54, 0.03, 0.38], color, t, 0.2, "in", from);
    for (const wx of [-0.36, 0.36])
      for (const wz of [-0.21, 0.21])
        add("tube", [x + wx, 0.11, z + wz], [0.2, 0.07, 0.2], "#1b1e1f", t, 0.2, "in", { ...from, rx: Math.PI / 2 });
    for (const wz of [-0.15, 0.15]) {
      add("glow", [x + 0.58 * dir, 0.21, z + wz], [0.02, 0.06, 0.09], "#fff3cf", t, 0.2, "in", from);
      add("glow", [x - 0.58 * dir, 0.21, z + wz], [0.02, 0.05, 0.09], "#d8341c", t, 0.2, "in", from);
    }
  };
  car(-4.2, 5.5, "#8f2d20", 10.5, 1);
  car(1.7, 5.5, "#d5d8d6", 10.62, 1);
  car(4.6, 4.92, "#28465a", 10.56, -1);
  for (const x of [-3.3, -2.1, -0.9, 0.3])
    add("box", [x, TOP * FLOOR + 0.4, 2.2], [0.05, 0.8, 0.05], C.dark, 11.05, 0.1, "rise");
  for (const x of [-5.4, -2.2, 2.2, 5.4]) {
    add("box", [x, 0.4, 4.2], [0.04, 0.8, 0.04], C.dark, 10.5, 0.12, "rise");
    add("glow", [x, 0.84, 4.2], [0.13, 0.13, 0.13], "#ffe3ab", 10.62, 0.08, "pop");
  }
  return out;
}

/** Camera per stage: look-at point, size of the view to fit, azimuth and elevation (radians). */
export type Shot = { at: [number, number, number]; w: number; h: number; az: number; el: number };
export const shots: readonly Shot[] = [
  { at: [0, 5, 0], w: 13.5, h: 13.2, az: 0.62, el: 0.24 },
  { at: [-0.6, 1.6, 1], w: 13.5, h: 9.5, az: 0.3, el: 0.4 },
  { at: [0, 0, 0], w: 11.5, h: 7.5, az: 0.72, el: 0.62 },
  { at: [-0.3, 6.6, 0], w: 13, h: 17, az: 0.5, el: 0.2 },
  { at: [-0.4, 6.4, 0], w: 12, h: 16, az: 0.18, el: 0.26 },
  { at: [0.75, 0.95, 2.8], w: 6, h: 4.4, az: 0.34, el: 0.24 },
  { at: [0, 5, 0], w: 13, h: 13, az: 0.78, el: 0.18 },
  { at: [0, 5, 0], w: 13, h: 13, az: 0.6, el: 0.14 },
  { at: [2.2, 4.8, 0], w: 6.6, h: 5, az: 0.86, el: 0.6 },
  { at: [1, 7.1, 0], w: 8, h: 7.4, az: 1.02, el: 0.16 },
  { at: [0, 4.9, 0], w: 15, h: 13.4, az: 0.7, el: 0.3 },
  { at: [0, 5.5, 0.4], w: 13.4, h: 13.6, az: 0.8, el: 0.13 },
];
