import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  createAlphaSeal,
  createFeltMaterialLibrary,
  PILE_SHELL_LAYERS,
} from './FeltMaterials';
import { createFuzzStrands, type FuzzOptions } from './FuzzStrands';

export interface CharacterRig {
  root: THREE.Group;
  torsoGroup: THREE.Group;
  neckGroup: THREE.Group;
  headGroup: THREE.Group;
  headMesh: THREE.Mesh;
  // Eyes
  eyeLeftPivot: THREE.Group;
  eyeRightPivot: THREE.Group;
  upperLidLeft: THREE.Group;
  upperLidRight: THREE.Group;
  lowerLidLeft: THREE.Group;
  lowerLidRight: THREE.Group;
  // Brows
  browLeft: THREE.Group;
  browRight: THREE.Group;
  // Hair secondary motion groups
  hairGroup: THREE.Group;
  hairBangsGroup: THREE.Group;
  hairCrownGroup: THREE.Group;
  hairSideLeftGroup: THREE.Group;
  hairSideRightGroup: THREE.Group;
  hairNapeGroup: THREE.Group;
  /** How much the hair groups follow the head's motion: 1 is loose long hair. */
  hairSway: number;
  // Raycast hit proxy
  hitProxy: THREE.Mesh;
  /**
   * Drives the mouth: `jawOpen` 0..1 drops the jaw, `smileWide` 0..1 pulls the
   * corners of the smile out.
   */
  setMouthPose: (jawOpen: number, smileWide: number) => void;
  /**
   * Poses the arms. `raise` 0 leaves his left arm hanging, 1 brings its hand up
   * beside the head, where `wave` swings the forearm (radians). `swing` rocks
   * both hanging arms the same way and `spread` moves them apart (radians).
   */
  setArmPose: (raise: number, wave: number, swing?: number, spread?: number) => void;
  /** `lite` drops the fibre halo and the pile relief for devices that struggle. */
  setDetail: (level: 'full' | 'lite') => void;
  dispose: () => void;
}

/**
 * Fabric colours. Every cloth surface is vertex-painted from these, so skin,
 * nose, lids and tongue can share a single fleece material.
 */
const PALETTE = {
  skin: new THREE.Color('#e89e5e'),
  skinLight: new THREE.Color('#f2b074'),
  skinShade: new THREE.Color('#bf6f3c'),
  skinDeep: new THREE.Color('#873f1e'),
  blush: new THREE.Color('#de6444'),
  socket: new THREE.Color('#c46d44'),
  lid: new THREE.Color('#df9156'),
  lidEdge: new THREE.Color('#b0613a'),
  nose: new THREE.Color('#e4603c'),
  noseLight: new THREE.Color('#f17f52'),
  noseShade: new THREE.Color('#b24426'),
  earInner: new THREE.Color('#bb5c3a'),
  blackFelt: new THREE.Color('#16131a'),
  hair: new THREE.Color('#141315'),
  sweater: new THREE.Color('#1d1b20'),
  sweaterShade: new THREE.Color('#0b0a0c'),
};

function createSeededRandom(seed: number) {
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Vertex-paints a geometry. `paint` receives each vertex position and writes
 * the (linear) colour for it.
 */
function paintGeometry(
  geometry: THREE.BufferGeometry,
  paint: (x: number, y: number, z: number, out: THREE.Color) => void
): THREE.BufferGeometry {
  const pos = geometry.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const out = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    paint(pos.getX(i), pos.getY(i), pos.getZ(i), out);
    colors[i * 3] = out.r;
    colors[i * 3 + 1] = out.g;
    colors[i * 3 + 2] = out.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function paintSolid(
  geometry: THREE.BufferGeometry,
  color: THREE.Color
): THREE.BufferGeometry {
  return paintGeometry(geometry, (_x, _y, _z, out) => out.copy(color));
}

/**
 * Bare head shape, before any facial feature is sculpted into it: maps a unit
 * direction to head space. The head mesh starts from this and the haircut is
 * laid over it, so the two always agree on where the scalp is.
 */
function craniumPoint(
  nx: number,
  ny: number,
  nz: number,
  out: THREE.Vector3
): THREE.Vector3 {
  // Friendly pear-oval cranium: narrower at the temples, fuller at the cheeks.
  let x = 0.76 * nx * 0.89;
  let y = 0.76 * ny * 1.15;
  let z = 0.76 * nz * 0.94;

  if (ny > 0.1) {
    x *= 1.0 - 0.12 * Math.pow((ny - 0.1) / 0.9, 1.15);
  }

  const cheekPuff =
    Math.exp(-Math.pow((ny + 0.18) / 0.36, 2)) *
    Math.exp(-Math.pow((nz - 0.3) / 0.62, 2));
  const cheekSide = Math.exp(-Math.pow((Math.abs(nx) - 0.5) / 0.42, 2));
  x *= 1.0 + 0.145 * cheekPuff;
  z += 0.084 * cheekPuff * (0.45 + 0.55 * cheekSide);

  // Compact puppet jaw: the lower lip bolster is the jaw, with no long chin.
  if (ny < -0.28) {
    y += 0.215 * Math.pow((-ny - 0.28) / 0.72, 1.12);
  }
  const chinPuff =
    Math.exp(-Math.pow(nx / 0.54, 2)) *
    Math.exp(-Math.pow((ny + 0.64) / 0.24, 2)) *
    (nz > -0.1 ? 1 : 0);
  z += 0.044 * chinPuff;

  return out.set(x, y, z);
}

/** Outward direction of the cranium at a unit direction (ellipsoid normal). */
function craniumNormal(
  nx: number,
  ny: number,
  nz: number,
  out: THREE.Vector3
): THREE.Vector3 {
  return out.set(nx / 0.89, ny / 1.15, nz / 0.94).normalize();
}

/**
 * Hairline of the short cut: its height in head space around the head, by
 * azimuth (0 = forehead, PI = nape). It runs across the forehead, dips into a
 * short sideburn, lifts over the ear and drops to the nape.
 */
const HAIRLINE: Array<[number, number]> = [
  [0.0, 0.635],
  [0.45, 0.65],
  [0.8, 0.6],
  [0.98, 0.36],
  [1.1, 0.1],
  [1.22, 0.07],
  [1.33, 0.22],
  [1.6, 0.25],
  [1.93, 0.2],
  [2.06, -0.12],
  [2.22, -0.36],
  [2.55, -0.46],
  [2.9, -0.5],
  [Math.PI, -0.5],
];

function hairlineHeight(azimuth: number): number {
  const a = Math.abs(azimuth);
  for (let i = 1; i < HAIRLINE.length; i++) {
    if (a <= HAIRLINE[i][0]) {
      const [a0, h0] = HAIRLINE[i - 1];
      const [a1, h1] = HAIRLINE[i];
      return h0 + (h1 - h0) * smoothstep(a0, a1, a);
    }
  }
  return HAIRLINE[HAIRLINE.length - 1][1];
}

/** How far a head-space point sits above the hairline (> 0 is under the hair). */
function hairCover(x: number, y: number, z: number): number {
  return y - hairlineHeight(Math.atan2(Math.abs(x), z));
}

/** Side part, as a unit-sphere X (the character's left, the camera's right). */
const HAIR_PART_X = 0.36;

/**
 * Thickness of the hair mass over the scalp: close-cropped at the sides and
 * back, fuller on top, with a soft quiff at the front and a groove at the part.
 */
function hairThickness(nx: number, ny: number, nz: number): number {
  const top = smoothstep(0.42, 0.82, ny);
  const front = smoothstep(0.05, 0.5, nz);
  const quiff =
    top *
    front *
    smoothstep(-0.66, 0.0, nx) *
    (1 - smoothstep(HAIR_PART_X - 0.06, HAIR_PART_X + 0.08, nx));
  const part = top * Math.exp(-Math.pow((nx - HAIR_PART_X) / 0.045, 2));
  const partSide = top * smoothstep(HAIR_PART_X, HAIR_PART_X + 0.12, nx);
  return 0.034 + 0.042 * top + 0.064 * quiff + 0.016 * partSide - 0.024 * part;
}

/**
 * The solid under-layer of the haircut: the scalp pushed out by the hair
 * thickness inside the hairline and tucked under the skin just outside it.
 */
function createHairCapGeometry(): THREE.BufferGeometry {
  const sphere = new THREE.SphereGeometry(1, 128, 96);
  const dirs = sphere.attributes.position;
  const sphereUv = sphere.attributes.uv;
  const sphereIndex = sphere.getIndex()!;
  const count = dirs.count;

  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const colors = new Float32Array(count * 3);
  const cover = new Float32Array(count);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const shade = PALETTE.hair.clone().multiplyScalar(0.62);

  for (let i = 0; i < count; i++) {
    const nx = dirs.getX(i);
    const ny = dirs.getY(i);
    const nz = dirs.getZ(i);
    craniumPoint(nx, ny, nz, p);
    craniumNormal(nx, ny, nz, n);
    cover[i] = hairCover(p.x, p.y, p.z);
    const inside = smoothstep(-0.03, 0.07, cover[i]);
    p.addScaledVector(n, hairThickness(nx, ny, nz) * inside - 0.022 * (1 - inside));
    positions[i * 3] = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = p.z;
    // Bundled-yarn texture: strands run down from the crown.
    uvs[i * 2] = sphereUv.getX(i) * 12;
    uvs[i * 2 + 1] = sphereUv.getY(i) * 4;
    colors[i * 3] = shade.r;
    colors[i * 3 + 1] = shade.g;
    colors[i * 3 + 2] = shade.b;
  }

  // Only the part at or near the hair: further down, the sculpted face no
  // longer matches the bare cranium this is built on.
  const indices: number[] = [];
  for (let t = 0; t < sphereIndex.count; t += 3) {
    const a = sphereIndex.getX(t);
    const b = sphereIndex.getX(t + 1);
    const c = sphereIndex.getX(t + 2);
    if (Math.max(cover[a], cover[b], cover[c]) > -0.08) indices.push(a, b, c);
  }
  sphere.dispose();

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

type HairFlow = (dir: THREE.Vector3, t: number, out: THREE.Vector3) => void;

interface HairStrandSpec {
  /** Unit direction of the strand's root on the scalp. */
  start: THREE.Vector3;
  /** Combing direction in head space, at `dir` and progress `t` (0..1). */
  flow: HairFlow;
  length: number;
  /** Peak height the strand rises above the hair mass. */
  lift: number;
  radius: number;
  seed: number;
}

/**
 * Combs one strand over the scalp: it follows `flow` across the cranium,
 * riding on the hair mass, and is cut where it reaches the hairline, which is
 * what keeps the edge of the haircut clean.
 */
function traceHairStrand(spec: HairStrandSpec): THREE.BufferGeometry | null {
  const step = 0.045;
  const steps = Math.max(3, Math.round(spec.length / step));
  const dir = spec.start.clone().normalize();
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const flow = new THREE.Vector3();
  const points: THREE.Vector3[] = [];

  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    craniumPoint(dir.x, dir.y, dir.z, p);
    craniumNormal(dir.x, dir.y, dir.z, n);
    const cover = hairCover(p.x, p.y, p.z);
    if (k > 1 && cover < 0.012) break;

    const inside = smoothstep(-0.03, 0.07, cover);
    const rise = spec.lift * Math.sqrt(t) * (1 - 0.8 * Math.pow(t, 1.5));
    // Roots start sunk into the hair mass so no cut end shows at the scalp.
    const rootDip = spec.radius * 1.7 * (1 - smoothstep(0, 0.14, t));
    points.push(
      p
        .clone()
        .addScaledVector(
          n,
          hairThickness(dir.x, dir.y, dir.z) * inside + rise + spec.radius * 0.75 - rootDip
        )
    );

    spec.flow(dir, t, flow);
    flow.addScaledVector(dir, -flow.dot(dir));
    if (flow.lengthSq() < 1e-8) break;
    dir.addScaledVector(flow.normalize(), step / 0.8).normalize();
  }

  if (points.length < 3) return null;
  return createYarnStrandGeometry(points, { radius: spec.radius, seed: spec.seed });
}

/** Unit direction at `azimuth` whose cranium point sits `above` the hairline. */
function directionAboveHairline(azimuth: number, above: number): THREE.Vector3 {
  const dir = new THREE.Vector3();
  const p = new THREE.Vector3();
  let lo = -0.6;
  let hi = 1.45;
  for (let i = 0; i < 22; i++) {
    const elevation = (lo + hi) / 2;
    dir.set(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation)
    );
    craniumPoint(dir.x, dir.y, dir.z, p);
    if (hairCover(p.x, p.y, p.z) < above) lo = elevation;
    else hi = elevation;
  }
  return dir;
}

interface ShortHaircut {
  quiff: THREE.BufferGeometry[];
  top: THREE.BufferGeometry[];
  partSide: THREE.BufferGeometry[];
  farSide: THREE.BufferGeometry[];
  back: THREE.BufferGeometry[];
}

/**
 * A short, groomed side-part: a soft quiff swept up and across from the
 * forehead, the top combed over from the part, and the sides and back combed
 * down close to the head.
 */
function createShortHaircutStrands(): ShortHaircut {
  const rand = createSeededRandom(5231);
  const haircut: ShortHaircut = { quiff: [], top: [], partSide: [], farSide: [], back: [] };
  let seed = 3000;

  const comb = (
    bucket: THREE.BufferGeometry[],
    start: THREE.Vector3,
    flow: HairFlow,
    length: number,
    lift: number
  ) => {
    seed += 1;
    const strand = traceHairStrand({
      start,
      flow,
      length: length * (0.9 + rand() * 0.2),
      lift: lift * (0.75 + rand() * 0.5),
      radius: 0.0112 + rand() * 0.003,
      seed,
    });
    if (strand) bucket.push(strand);
  };

  // Point on the vertical circle x = `nx` of the unit sphere; `gamma` runs from
  // the front (0) over the top (PI / 2) to the back (PI).
  const onMeridian = (nx: number, gamma: number) => {
    const r = Math.sqrt(1 - nx * nx);
    return new THREE.Vector3(nx, r * Math.sin(gamma), r * Math.cos(gamma));
  };
  const p = new THREE.Vector3();
  const covered = (dir: THREE.Vector3, margin: number) => {
    craniumPoint(dir.x, dir.y, dir.z, p);
    return hairCover(p.x, p.y, p.z) > margin;
  };

  // 1. Quiff: rooted along the front hairline, rising, then laid back and
  // across toward the far side.
  const quiffFlow: HairFlow = (_dir, t, out) => {
    const lay = smoothstep(0.12, 0.6, t);
    out.set(-0.4 - 0.22 * lay, 0.78 - 0.82 * lay, -0.46 - 0.4 * lay);
  };
  for (let row = 0; row < 2; row++) {
    const seeds = 30;
    for (let i = 0; i < seeds; i++) {
      const azimuth = -0.78 + ((i + (row ? 0.5 : 0) + (rand() - 0.5) * 0.3) / seeds) * 1.22;
      comb(
        haircut.quiff,
        directionAboveHairline(azimuth, 0.03 + row * 0.075),
        quiffFlow,
        0.62 - row * 0.08,
        0.085 - row * 0.02
      );
    }
  }

  // 2. Top: combed over from the part, the ends turning down the far side.
  const topFlow: HairFlow = (_dir, t, out) => {
    const fall = smoothstep(0.55, 1, t);
    out.set(-1 + 0.5 * fall, 0.1 * (1 - t) - 0.95 * fall, -0.26);
  };
  for (let row = 0; row < 2; row++) {
    const nx = HAIR_PART_X - 0.035 - row * 0.24;
    for (let gamma = 0.7; gamma < 2.3; gamma += 0.037) {
      const start = onMeridian(nx, gamma + (row ? 0.018 : 0) + (rand() - 0.5) * 0.012);
      if (!covered(start, 0.1)) continue;
      comb(haircut.top, start, topFlow, 0.92 - row * 0.22, 0.04);
    }
  }

  // 3. Part side: combed down and back from the part to the ear.
  let sideDrift = 0;
  const partSideFlow: HairFlow = (_dir, t, out) => {
    out.set(0.34, -0.86, -0.4 + sideDrift * (1 - 0.5 * t));
  };
  for (let row = 0; row < 2; row++) {
    const nx = HAIR_PART_X + 0.04 + row * 0.27;
    for (let gamma = 0.45; gamma < 2.45; gamma += 0.038) {
      const start = onMeridian(nx, gamma + (row ? 0.019 : 0) + (rand() - 0.5) * 0.012);
      if (!covered(start, 0.06)) continue;
      sideDrift = (rand() - 0.5) * 0.12;
      comb(haircut.partSide, start, partSideFlow, 0.7 - row * 0.2, 0.012);
    }
  }

  // 4. Far side: the short hair under the ends of the top.
  const farSideFlow: HairFlow = (_dir, t, out) => {
    out.set(-0.3, -0.86, -0.42 + sideDrift * (1 - 0.5 * t));
  };
  for (let row = 0; row < 2; row++) {
    const nx = -0.64 - row * 0.17;
    for (let gamma = 0.35; gamma < 2.45; gamma += 0.04) {
      const start = onMeridian(nx, gamma + (row ? 0.02 : 0) + (rand() - 0.5) * 0.012);
      if (!covered(start, 0.06)) continue;
      sideDrift = (rand() - 0.5) * 0.12;
      comb(haircut.farSide, start, farSideFlow, 0.55 - row * 0.12, 0.012);
    }
  }

  // 5. Back: combed straight down to the nape.
  let backDrift = 0;
  const backFlow: HairFlow = (dir, t, out) => {
    out.set(-dir.x * 0.18 + backDrift * (1 - t), -1, -0.12);
  };
  for (let row = 0; row < 3; row++) {
    const elevation = 0.78 - row * 0.36;
    const ring = Math.cos(elevation);
    const spacing = 0.04 / Math.max(0.25, ring);
    for (let azimuth = 1.95; azimuth < Math.PI * 2 - 1.95; azimuth += spacing) {
      const a = azimuth + (row % 2 ? spacing * 0.5 : 0) + (rand() - 0.5) * 0.012;
      const start = new THREE.Vector3(
        Math.sin(a) * ring,
        Math.sin(elevation),
        Math.cos(a) * ring
      );
      if (!covered(start, 0.06)) continue;
      backDrift = -0.1 + (rand() - 0.5) * 0.12;
      comb(haircut.back, start, backFlow, 0.66, 0.012);
    }
  }

  return haircut;
}

/** Eye placement in head space; the head carves its sockets to match. */
const EYE_OFFSET_X = 0.19;
const EYE_OFFSET_Y = 0.17;
/** Rest height of the eyebrow pivots (the animator offsets from this). */
export const BROW_REST_Y = 0.45;
/** Lid rotations with the eyes open (the animator blends these toward closed). */
export const LID_OPEN_UPPER = -0.95;
export const LID_OPEN_LOWER = 0.95;

/**
 * Writes the per-vertex `fuzz` attribute: where the fleece pile relief and the
 * loose fibres may grow (0 = bare).
 */
function setFuzzMask(
  geometry: THREE.BufferGeometry,
  mask: (x: number, y: number, z: number) => number
): THREE.BufferGeometry {
  const pos = geometry.attributes.position;
  const fuzz = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    fuzz[i] = mask(pos.getX(i), pos.getY(i), pos.getZ(i));
  }
  geometry.setAttribute('fuzz', new THREE.BufferAttribute(fuzz, 1));
  return geometry;
}

/**
 * Fleece tone of the face at a head-space point: skin, the lighter front of
 * the muzzle, and the cheek / nose-bridge blush.
 */
function faceSkinTone(
  x: number,
  y: number,
  z: number,
  out: THREE.Color
): THREE.Color {
  out.copy(PALETTE.skin);

  const front = smoothstep(0.02, 0.3, z);
  out.lerp(
    PALETTE.skinLight,
    0.24 * smoothstep(0.2, 0.62, z) * smoothstep(-0.42, 0.0, y)
  );

  const leftBlush = Math.hypot((x + 0.38) / 0.21, (y + 0.05) / 0.18);
  const rightBlush = Math.hypot((x - 0.38) / 0.21, (y + 0.05) / 0.18);
  const bridgeBlush = Math.hypot(x / 0.17, (y + 0.03) / 0.11);
  const blush = Math.min(
    0.5,
    Math.exp(-leftBlush * leftBlush * 1.45) * 0.44 +
      Math.exp(-rightBlush * rightBlush * 1.45) * 0.44 +
      Math.exp(-bridgeBlush * bridgeBlush * 1.8) * 0.16
  );
  return out.lerp(PALETTE.blush, blush * front);
}

/**
 * Mouth layout in head space. The mouth is a real slit in the head's fleece:
 * two rows of head vertices are laid along the lip lines below and the
 * triangles between them are left out, so the jaw morph opens an actual hole
 * onto the mouth lining (see `createMouthInteriorGeometries`).
 */
const MOUTH_HALF_WIDTH = 0.415;
const MOUTH_Y = -0.285;

/** Head mesh resolution. The face is straight ahead at a quarter turn. */
const HEAD_COLUMNS = 128;
const HEAD_ROWS = 128;
const HEAD_FRONT_COLUMN = HEAD_COLUMNS / 4;
/** Head columns from the middle of the mouth to either corner. */
const MOUTH_HALF_COLUMNS = 16;
/** Head row laid along the upper lip; the next row down is the lower lip. */
const UPPER_LIP_ROW = 75;

/** The smile: height of the line the lips meet on, t = -1 .. 1 corner to corner. */
function mouthSeamY(t: number): number {
  const c = Math.max(-1, Math.min(1, t));
  const a = Math.abs(c);
  return (
    MOUTH_Y - 0.01 + 0.022 * Math.pow(a, 1.5) + 0.102 * Math.pow(a, 3.2) + 0.006 * c
  );
}

/** Resting edge of a lip: parted in the middle, pinched shut at the corners. */
function lipLineY(t: number, upper: boolean): number {
  const c = Math.max(-1, Math.min(1, t));
  const a = Math.abs(c);
  const parting =
    Math.pow(Math.max(0, 1 - 0.84 * a * a), 0.48) * (1 - Math.pow(a, 6));
  return (
    mouthSeamY(c) +
    (upper ? 0.014 * (1 - 0.22 * c) : -0.015 * (1 - 0.26 * c)) * parting
  );
}

/**
 * Helper to compute vertex normals for a morphed position array using the geometry's index buffer.
 */
function computeMorphNormals(
  baseGeo: THREE.BufferGeometry,
  morphedPositions: Float32Array
): THREE.Float32BufferAttribute {
  const tempGeo = new THREE.BufferGeometry();
  tempGeo.setIndex(baseGeo.getIndex());
  tempGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(morphedPositions, 3)
  );
  tempGeo.computeVertexNormals();
  return tempGeo.attributes.normal as THREE.Float32BufferAttribute;
}

/** Gives every group of vertices that share a position one shared normal. */
function weldNormals(
  normals: THREE.BufferAttribute,
  groups: number[][]
): void {
  const sum = new THREE.Vector3();
  for (const group of groups) {
    sum.set(0, 0, 0);
    for (const index of group) {
      sum.x += normals.getX(index);
      sum.y += normals.getY(index);
      sum.z += normals.getZ(index);
    }
    if (sum.lengthSq() < 1e-12) continue;
    sum.normalize();
    for (const index of group) normals.setXYZ(index, sum.x, sum.y, sum.z);
  }
  normals.needsUpdate = true;
}

interface PuppetHead {
  geometry: THREE.BufferGeometry;
  /** Head vertices along each lip, from his right corner to his left. */
  upperLip: number[];
  lowerLip: number[];
}

/**
 * Fleece puppet head with GPU morph targets:
 * - Base state: closed Muppet mouth with an overhanging upper snout, a rounded
 *   lower-lip bolster and soft cheek dimples, the lips just parted.
 * - Morph target 0 (`jawOpen`): drops the lower lip, jaw and chin.
 * - Morph target 1 (`smileWide`): widens the smile corners and puffs the cheeks.
 *
 * The surface itself is kept smooth: all fibre detail comes from the fleece
 * shader and the loose-fibre halo, never from jittered vertices. Also writes
 * vertex `color` (blush, creases, hair shadow) and `fuzz` (where the halo grows).
 */
function createPlushPuppetHeadGeometry(): PuppetHead {
  const stride = HEAD_COLUMNS + 1;
  const count = stride * (HEAD_ROWS + 1);
  const columnAngle = (Math.PI * 2) / HEAD_COLUMNS;
  const rowAngle = Math.PI / HEAD_ROWS;
  const cranium = new THREE.Vector3();

  // Bare cranium `q` columns round from straight ahead, at polar angle `theta`.
  const craniumAt = (q: number, theta: number) => {
    const ring = Math.sin(theta);
    return craniumPoint(
      Math.sin(q * columnAngle) * ring,
      Math.cos(theta),
      Math.cos(q * columnAngle) * ring,
      cranium
    );
  };

  // Polar angle at which that meridian crosses a line drawn across the mouth.
  const crossing = (q: number, lineY: (t: number) => number) => {
    let lo = rowAngle * 56;
    let hi = rowAngle * 100;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      const p = craniumAt(q, mid);
      if (p.y > lineY(p.x / MOUTH_HALF_WIDTH)) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };

  // The meridian that runs through the corner of the mouth.
  const cornerY = (mouthSeamY(1) + mouthSeamY(-1)) / 2;
  let cornerLo = 2;
  let cornerHi = HEAD_FRONT_COLUMN - 2;
  for (let i = 0; i < 40; i++) {
    const mid = (cornerLo + cornerHi) / 2;
    const theta = crossing(mid, () => cornerY);
    if (craniumAt(mid, theta).x < MOUTH_HALF_WIDTH) cornerLo = mid;
    else cornerHi = mid;
  }
  const cornerQ = (cornerLo + cornerHi) / 2;

  // Column spacing: a fixed number of columns across the mouth, so each corner
  // lands exactly on one and the lips get a finer edge, easing back to even
  // spacing round the sides of the head.
  const COLUMN_BLEND_END = 30;
  const columnTurn = new Float32Array(stride);
  for (let ix = 0; ix < stride; ix++) {
    const m = ix - HEAD_FRONT_COLUMN;
    const a = Math.abs(m);
    const inner = cornerQ / MOUTH_HALF_COLUMNS;
    let q = m;
    if (a <= MOUTH_HALF_COLUMNS) {
      q = m * inner;
    } else if (a < COLUMN_BLEND_END) {
      const span = COLUMN_BLEND_END - MOUTH_HALF_COLUMNS;
      const s = (a - MOUTH_HALF_COLUMNS) / span;
      const s2 = s * s;
      const s3 = s2 * s;
      q =
        Math.sign(m) *
        ((2 * s3 - 3 * s2 + 1) * cornerQ +
          (s3 - 2 * s2 + s) * inner * span +
          (-2 * s3 + 3 * s2) * COLUMN_BLEND_END +
          (s3 - s2) * span);
    }
    columnTurn[ix] = q;
  }

  // Row spacing: the two lip rows are bent onto the lip lines, carrying their
  // neighbours along so the rows above and below stay evenly graded. At the
  // corners both rows meet on the smile line, and they part again beyond it.
  const ROW_BLEND = 16;
  const firstMouthColumn = HEAD_FRONT_COLUMN - MOUTH_HALF_COLUMNS;
  const lastMouthColumn = HEAD_FRONT_COLUMN + MOUTH_HALF_COLUMNS;
  const upperShift = new Float32Array(stride);
  const lowerShift = new Float32Array(stride);
  for (let ix = firstMouthColumn; ix <= lastMouthColumn; ix++) {
    const q = columnTurn[ix];
    const isCorner = ix === firstMouthColumn || ix === lastMouthColumn;
    const upperTheta = crossing(q, isCorner ? mouthSeamY : (t) => lipLineY(t, true));
    const lowerTheta = isCorner ? upperTheta : crossing(q, (t) => lipLineY(t, false));
    upperShift[ix] = upperTheta - rowAngle * UPPER_LIP_ROW;
    lowerShift[ix] = lowerTheta - rowAngle * (UPPER_LIP_ROW + 1);
  }
  for (let ix = 0; ix < stride; ix++) {
    if (ix >= firstMouthColumn && ix <= lastMouthColumn) continue;
    const corner = ix < firstMouthColumn ? firstMouthColumn : lastMouthColumn;
    const fade = 1 - smoothstep(0, 14, Math.abs(ix - corner));
    upperShift[ix] = upperShift[corner] * fade;
    lowerShift[ix] = lowerShift[corner] * fade;
  }
  const rowTheta = (ix: number, iy: number) =>
    iy <= UPPER_LIP_ROW
      ? rowAngle * iy +
        upperShift[ix] * (1 - smoothstep(0, ROW_BLEND, UPPER_LIP_ROW - iy))
      : rowAngle * iy +
        lowerShift[ix] * (1 - smoothstep(0, ROW_BLEND, iy - UPPER_LIP_ROW - 1));

  const basePositions = new Float32Array(count * 3);
  const jawOpenPositions = new Float32Array(count * 3);
  const smileWidePositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const fuzz = new Float32Array(count);

  const warmShadow = PALETTE.skinShade;
  const socketShade = PALETTE.socket;
  const dimpleShade = PALETTE.skinShade;
  const deepShade = PALETTE.skinDeep;
  const tempColor = new THREE.Color();
  // How far the lip edge loses its shade and its pile, by rows from the edge.
  const LIP_EDGE_SHADE = [0.3, 0.14, 0.05];
  const LIP_EDGE_PILE = [0, 0.4, 0.8];

  for (let iy = 0; iy <= HEAD_ROWS; iy++) {
    for (let ix = 0; ix <= HEAD_COLUMNS; ix++) {
      const i = iy * stride + ix;
      const turn = columnTurn[ix] * columnAngle;
      const theta = rowTheta(ix, iy);
      const ring = Math.sin(theta);
      const nx = Math.sin(turn) * ring;
      const ny = Math.cos(theta);
      const nz = Math.cos(turn) * ring;

      // 1-4. Bare cranium, shared with the haircut: proportions, temple taper,
      // cheeks and the compact puppet jaw.
      craniumPoint(nx, ny, nz, cranium);
      let x = cranium.x;
      const y = cranium.y;
      let z = cranium.z;

      // 5. Shallow seats for the eye domes + soft brow ridge above
      let eyeSocketFactor = 0;
      if (nz > 0.2) {
        const leftEyeDist = Math.hypot((x + EYE_OFFSET_X) / 0.185, (y - EYE_OFFSET_Y) / 0.195);
        const rightEyeDist = Math.hypot((x - EYE_OFFSET_X) / 0.185, (y - EYE_OFFSET_Y) / 0.195);
        eyeSocketFactor =
          Math.exp(-leftEyeDist * leftEyeDist * 2.2) +
          Math.exp(-rightEyeDist * rightEyeDist * 2.2);
        z -= 0.052 * eyeSocketFactor;

        const browDist = Math.abs(y - 0.42) / 0.11;
        const browSpan = Math.exp(-Math.pow(x / 0.42, 2));
        z += 0.032 * Math.exp(-browDist * browDist) * browSpan;

        const tearTroughDist = Math.abs(y + 0.04) / 0.08;
        z += 0.018 * Math.exp(-tearTroughDist * tearTroughDist) * browSpan;
      }

      // 6. Snout overhang, lower-lip bolster, chin crease and cheek dimples,
      // all measured from the lip lines the mouth rows sit on.
      let dimpleCreaseFactor = 0;
      let subJawCreaseShade = 0;
      const t = x / MOUTH_HALF_WIDTH;
      const topY = lipLineY(t, true);
      const botY = lipLineY(t, false);
      const seamY = 0.5 * (topY + botY);
      const inMouthSpan = ix >= firstMouthColumn && ix <= lastMouthColumn;
      // Rows from the lip edge, for vertices above or below the mouth itself.
      const lipDistance = inMouthSpan
        ? iy <= UPPER_LIP_ROW
          ? UPPER_LIP_ROW - iy
          : iy - UPPER_LIP_ROW - 1
        : 99;

      if (nz > 0.08) {
        const snoutSpan = Math.exp(-Math.pow(x / 0.44, 2));
        const jawSpan = Math.exp(-Math.pow(x / 0.40, 2));
        const dyFromTop = y - topY;
        const dyFromBot = y - botY;

        // How far the upper lip's edge stands out past the lower one. Kept in
        // the middle of the mouth (the classic overbite) and taken out toward
        // the corners, where the lips come level so the smile ends in a clean
        // point instead of a ledge.
        const overbite =
          0.068 * Math.exp(-Math.pow(0.036 / 0.052, 2)) * snoutSpan -
          0.052 * Math.exp(-Math.pow(0.038 / 0.034, 2)) * jawSpan;
        const level = 0.5 * overbite * smoothstep(0.5, 1.0, Math.abs(t));

        if (iy <= UPPER_LIP_ROW) {
          // A. Plump upper snout overhanging the mouth.
          if (dyFromTop < 0.18) {
            const snoutBell = Math.exp(-Math.pow((dyFromTop - 0.036) / 0.052, 2));
            const philtrumIndent =
              Math.exp(-Math.pow(x / 0.055, 2)) *
              Math.exp(-Math.pow((dyFromTop - 0.088) / 0.045, 2));
            z += (0.068 * snoutBell - 0.008 * philtrumIndent) * snoutSpan;
            z -= level * Math.exp(-Math.pow(dyFromTop / 0.024, 2));
          }
        } else if (dyFromBot > -0.26) {
          // B. Rounded lower-lip bolster tucked under it, with the crease below.
          const lowerLipBell = Math.exp(-Math.pow((dyFromBot + 0.038) / 0.034, 2));
          const subLabialCrease = Math.exp(-Math.pow((dyFromBot + 0.096) / 0.032, 2));
          z += (0.052 * lowerLipBell - 0.036 * subLabialCrease) * jawSpan;
          z += level * Math.exp(-Math.pow(dyFromBot / 0.024, 2));
          subJawCreaseShade = subLabialCrease * jawSpan;
        }

        // C. Dimple pockets at the corners (x ~ ±0.415) and the cheek fold
        // that wraps around each of them.
        const distCornerL = Math.hypot((x + 0.415) / 0.058, (y - topY) / 0.058);
        const distCornerR = Math.hypot((x - 0.415) / 0.058, (y - topY) / 0.058);
        const cornerPocket =
          Math.exp(-distCornerL * distCornerL * 1.9) +
          Math.exp(-distCornerR * distCornerR * 1.9);
        z -= 0.032 * cornerPocket;
        dimpleCreaseFactor = cornerPocket;

        const bolsterL = Math.hypot((x + 0.455) / 0.095, (y - topY) / 0.115);
        const bolsterR = Math.hypot((x - 0.455) / 0.095, (y - topY) / 0.115);
        const cheekFold =
          Math.exp(-bolsterL * bolsterL * 1.8) +
          Math.exp(-bolsterR * bolsterR * 1.8);
        z += 0.048 * cheekFold;
        x += Math.sign(x) * 0.020 * cheekFold;
      }

      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;

      // MORPH TARGET 0: `jawOpen`. Everything from the lower lip row down drops
      // with the jaw, most in the middle and not at all at the corners; the
      // upper lip lifts a little.
      let openY = y;
      let openZ = z;
      if (nz > -0.25) {
        const scoopProfile = Math.pow(Math.max(0, 1.0 - Math.min(1.0, t * t)), 0.68);
        const frontMask = Math.max(0, Math.min(1.0, (nz + 0.20) / 0.55));

        if (iy > UPPER_LIP_ROW) {
          const chinFade = Math.max(0, Math.min(1.0, (y + 0.92) / 0.42));
          const jawMoveWeight = scoopProfile * frontMask * (0.35 + 0.65 * chinFade);
          openY -= 0.255 * jawMoveWeight;
          openZ -= 0.022 * jawMoveWeight;
        } else if (y - seamY < 0.16 && Math.abs(t) < 1.0) {
          openY +=
            0.038 *
            scoopProfile *
            frontMask *
            Math.exp(-Math.pow((y - seamY) / 0.09, 2));
        }
      }

      jawOpenPositions[i * 3] = x;
      jawOpenPositions[i * 3 + 1] = openY;
      jawOpenPositions[i * 3 + 2] = openZ;

      // MORPH TARGET 1: `smileWide`. Cheek puff and wider smile corners.
      let wideX = x;
      let wideY = y;
      let wideZ = z;
      if (nz > 0.05) {
        const cornerZone =
          Math.exp(-Math.pow((Math.abs(x) - 0.36) / 0.18, 2)) *
          Math.exp(-Math.pow((y + 0.18) / 0.18, 2));
        wideX += Math.sign(x) * 0.028 * cornerZone;
        wideY += 0.026 * cornerZone;
        wideZ += 0.018 * cornerZone;
      }

      smileWidePositions[i * 3] = wideX;
      smileWidePositions[i * 3 + 1] = wideY;
      smileWidePositions[i * 3 + 2] = wideZ;

      // 7. Vertex colour: fleece skin, cheek blush, creases and the hair's shadow
      faceSkinTone(x, y, z, tempColor);

      if (eyeSocketFactor > 0.05) {
        tempColor.lerp(socketShade, Math.min(0.42, eyeSocketFactor * 0.35));
      }

      if (dimpleCreaseFactor > 0.05) {
        tempColor.lerp(dimpleShade, Math.min(0.55, dimpleCreaseFactor * 0.50));
      }

      if (subJawCreaseShade > 0.03) {
        tempColor.lerp(warmShadow, Math.min(0.62, subJawCreaseShade * 0.65));
      }

      if (ny < -0.52) {
        tempColor.lerp(warmShadow, Math.min(0.45, (-ny - 0.52) * 0.75));
      }

      // Contact shadow where the nose ball is sewn on, strongest underneath it.
      let noseFootprint = 0;
      if (nz > 0.3) {
        const noseDist = Math.hypot(x / 0.24, (y + 0.005) / 0.26);
        noseFootprint = 1 - smoothstep(0.7, 1.3, noseDist);
        const underNose = smoothstep(0.06, -0.12, y);
        tempColor.lerp(deepShade, noseFootprint * (0.22 + 0.3 * underNose));
      }

      // Skin right under the hairline sits in the hair's shadow.
      const cover = hairCover(x, y, z);
      const hairShadow = 1 - smoothstep(0.0, 0.085, -cover);
      tempColor.lerp(deepShade, hairShadow * 0.42);

      // The lip edge darkens where it turns under into the mouth.
      if (lipDistance < LIP_EDGE_SHADE.length) {
        tempColor.lerp(warmShadow, LIP_EDGE_SHADE[lipDistance] * (1 - Math.pow(Math.min(1, Math.abs(t)), 4)));
      }

      colors[i * 3] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;

      uvs[i * 2] = ix / HEAD_COLUMNS;
      uvs[i * 2 + 1] = 1 - iy / HEAD_ROWS;

      // Pile relief and loose fibres only grow on visible fleece: not under the
      // hair, not under the brow pads, not on the very edge of the lips (they
      // would hang into the mouth), and thinned out around the eyes so nothing
      // crosses them.
      const underBrow =
        nz > 0.2
          ? 1 - smoothstep(0.75, 1.15, Math.hypot((Math.abs(x) - 0.2) / 0.21, (y - BROW_REST_Y) / 0.085))
          : 0;
      fuzz[i] =
        (1 - smoothstep(-0.04, -0.005, cover)) *
        (1 - underBrow) *
        (lipDistance < LIP_EDGE_PILE.length ? LIP_EDGE_PILE[lipDistance] : 1) *
        (1 - 0.85 * Math.min(1, eyeSocketFactor * 1.3)) *
        (1 - 0.8 * noseFootprint);
    }
  }

  // Faces, leaving the mouth open between the two lip rows.
  const indices: number[] = [];
  for (let iy = 0; iy < HEAD_ROWS; iy++) {
    for (let ix = 0; ix < HEAD_COLUMNS; ix++) {
      if (iy === UPPER_LIP_ROW && ix >= firstMouthColumn && ix < lastMouthColumn) {
        continue;
      }
      const a = iy * stride + ix + 1;
      const b = iy * stride + ix;
      const c = (iy + 1) * stride + ix;
      const d = (iy + 1) * stride + ix + 1;
      if (iy !== 0) indices.push(a, b, d);
      if (iy !== HEAD_ROWS - 1) indices.push(b, c, d);
    }
  }

  const upperLip: number[] = [];
  const lowerLip: number[] = [];
  for (let ix = firstMouthColumn; ix <= lastMouthColumn; ix++) {
    upperLip.push(UPPER_LIP_ROW * stride + ix);
    lowerLip.push((UPPER_LIP_ROW + 1) * stride + ix);
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(basePositions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('fuzz', new THREE.BufferAttribute(fuzz, 1));
  geo.computeVertexNormals();

  const openNormals = computeMorphNormals(geo, jawOpenPositions);
  const wideNormals = computeMorphNormals(geo, smileWidePositions);

  // Vertices that share a position but not their faces: the wrap-around seam,
  // the two poles and the pinched corners of the mouth.
  const welds: number[][] = [];
  for (let iy = 1; iy < HEAD_ROWS; iy++) {
    welds.push([iy * stride, iy * stride + HEAD_COLUMNS]);
  }
  const topPole: number[] = [];
  const bottomPole: number[] = [];
  for (let ix = 0; ix < stride; ix++) {
    topPole.push(ix);
    bottomPole.push(HEAD_ROWS * stride + ix);
  }
  welds.push(topPole, bottomPole);
  welds.push([upperLip[0], lowerLip[0]]);
  welds.push([upperLip[upperLip.length - 1], lowerLip[lowerLip.length - 1]]);
  weldNormals(geo.attributes.normal as THREE.BufferAttribute, welds);
  weldNormals(openNormals, welds);
  weldNormals(wideNormals, welds);

  geo.morphAttributes.position = [
    new THREE.Float32BufferAttribute(jawOpenPositions, 3),
    new THREE.Float32BufferAttribute(smileWidePositions, 3),
  ];
  geo.morphAttributes.normal = [openNormals, wideNormals];

  return { geometry: geo, upperLip, lowerLip };
}

interface WoolLockOptions {
  radius: number;
  seed: number;
  /** Thickness / width of the lock's cross-section. */
  flatten?: number;
  /** Sideways sway of the centreline, as a fraction of the radius. */
  wave?: number;
  /** Where along the lock (0..1) it starts tapering toward the tip. */
  taperStart?: number;
  /** Radius left at the tip, as a fraction of the full radius. */
  tipRadius?: number;
  tubular?: number;
  radial?: number;
  /** Fixed "away from the surface" direction; defaults to radial from the head. */
  outward?: THREE.Vector3;
  shade?: number;
  /** A smooth pad with no sub-strand lobes, twist or shade variation. */
  plain?: boolean;
}

/** Above this height hair fans out from a point; below it, from the head's vertical axis. */
const HAIR_AXIS_TOP = 0.35;

/**
 * Direction pointing away from the head at `p`, perpendicular to the lock's
 * tangent. Locks use it to lie flat against the skull like combed wool instead
 * of twisting arbitrarily the way a Frenet frame makes them.
 */
function hairOutward(
  p: THREE.Vector3,
  tangent: THREE.Vector3,
  fixed: THREE.Vector3 | undefined,
  previous: THREE.Vector3,
  out: THREE.Vector3
): THREE.Vector3 {
  if (fixed) out.copy(fixed);
  else out.set(p.x, p.y - Math.min(p.y, HAIR_AXIS_TOP), p.z + 0.05);
  out.addScaledVector(tangent, -out.dot(tangent));
  if (out.lengthSq() < 1e-8) out.copy(previous);
  return out.normalize();
}

/**
 * One lock of combed wool roving: a flattened ribbon of fibre that lies along
 * the head, is made of a few visible sub-strands, sways slightly and tapers to
 * a soft wispy point. Writes `uv` (around, along) for the strand map, vertex
 * `color` (occlusion in the grooves and at the roots) and `flow` (the strand
 * direction, which the loose flyaway fibres follow).
 */
function createWoolLockGeometry(
  points: THREE.Vector3[],
  options: WoolLockOptions
): THREE.BufferGeometry {
  const tubular = options.tubular ?? 26;
  const radial = options.radial ?? 16;
  const flatten = options.flatten ?? 0.5;
  const taperStart = options.taperStart ?? 0.5;
  const tipRadius = options.tipRadius ?? 0.3;
  const radius = options.radius;
  const rand = createSeededRandom(options.seed * 7919 + 13);

  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
  const length = curve.getLength();

  const phaseA = rand() * Math.PI * 2;
  const phaseB = rand() * Math.PI * 2;
  const wavePhase = rand() * Math.PI * 2;
  const waveFreq = 1.1 + rand() * 1.3;
  const waveAmp = (options.wave ?? 0.16) * radius;
  const plain = options.plain === true;
  const twistTotal = plain ? 0 : (rand() - 0.5) * 0.8;
  const shade = plain ? 1 : (options.shade ?? 1) * (0.86 + rand() * 0.3);

  // Keep the strand texture at a constant physical size on every lock.
  const circumference = Math.PI * radius * (1 + flatten);
  const aroundRepeat = Math.max(1, Math.round(circumference / 0.34));
  const alongScale = 1 / 0.8;
  const vOffset = rand();

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const flows: number[] = [];
  const indices: number[] = [];

  const p = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const outward = new THREE.Vector3();
  const previousOutward = new THREE.Vector3(0, 0, 1);
  const across = new THREE.Vector3();
  const base = PALETTE.hair;

  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular;
    curve.getPointAt(u, p);
    curve.getTangentAt(u, tangent).normalize();
    hairOutward(p, tangent, options.outward, previousOutward, outward);
    previousOutward.copy(outward);
    across.crossVectors(tangent, outward).normalize();

    // Sway grows in from the root so every lock still starts where it was placed.
    const settle = Math.sin(Math.min(1, u / 0.3) * Math.PI * 0.5);
    p.addScaledVector(
      across,
      waveAmp * Math.sin(u * waveFreq * Math.PI * 2 + wavePhase) * settle
    );

    const rootRamp = Math.pow(Math.sin(Math.min(1, u / 0.14) * Math.PI * 0.5), 0.6);
    const taper = 1 - (1 - tipRadius) * Math.pow(smoothstep(taperStart, 1, u), 1.2);
    const closing = Math.max(0, (u - 0.86) / 0.14);
    const tipClose = Math.sqrt(Math.max(0, 1 - closing * closing));
    const r = Math.max(0.0004, radius * rootRamp * taper * tipClose);

    // Sub-strand lobes melt together toward the tip.
    const clump = plain ? 0 : 1 - smoothstep(0.7, 1, u);
    const twist = twistTotal * u;
    const cosTwist = Math.cos(twist);
    const sinTwist = Math.sin(twist);
    const rootShade = 0.68 + 0.32 * smoothstep(0, 0.3, u);

    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2;
      const lobeRaw =
        0.1 * Math.cos(3 * v + phaseA + u * 2.2) +
        0.055 * Math.cos(5 * v + phaseB - u * 3.1);
      const lobe = 1 + lobeRaw * clump;
      const cx = Math.cos(v) * r * lobe;
      const cy = Math.sin(v) * r * flatten * lobe;
      const rx = cx * cosTwist - cy * sinTwist;
      const ry = cx * sinTwist + cy * cosTwist;

      positions.push(
        p.x + across.x * rx + outward.x * ry,
        p.y + across.y * rx + outward.y * ry,
        p.z + across.z * rx + outward.z * ry
      );
      uvs.push((j / radial) * aroundRepeat, u * length * alongScale + vOffset);

      // Grooves between sub-strands and the side lying against the head sit
      // in their own shadow.
      const groove = 1 + lobeRaw * 2.2 * clump;
      const underside = 1 - 0.3 * Math.max(0, -Math.sin(v));
      const k = shade * rootShade * groove * underside;
      colors.push(base.r * k, base.g * k, base.b * k);
      flows.push(tangent.x, tangent.y, tangent.z);
    }
  }

  for (let i = 1; i <= tubular; i++) {
    for (let j = 1; j <= radial; j++) {
      const a = (radial + 1) * (i - 1) + (j - 1);
      const b = (radial + 1) * i + (j - 1);
      const c = (radial + 1) * i + j;
      const d = (radial + 1) * (i - 1) + j;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('flow', new THREE.Float32BufferAttribute(flows, 3));
  geo.computeVertexNormals();

  // The first and last column of each ring are the same point: weld their
  // normals so no seam runs down the lock.
  const normals = geo.attributes.normal as THREE.BufferAttribute;
  const n = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const first = (radial + 1) * i;
    const last = first + radial;
    n.set(
      normals.getX(first) + normals.getX(last),
      normals.getY(first) + normals.getY(last),
      normals.getZ(first) + normals.getZ(last)
    ).normalize();
    normals.setXYZ(first, n.x, n.y, n.z);
    normals.setXYZ(last, n.x, n.y, n.z);
  }

  return geo;
}

/**
 * One strand of twisted yarn: a thin round tube whose UVs wrap the two-ply
 * twist map once around and once per twist along. Writes vertex `color` and
 * `flow` like the locks, so both can share fibres and fuzz.
 */
function createYarnStrandGeometry(
  points: THREE.Vector3[],
  options: { radius: number; seed: number; shade?: number; outward?: THREE.Vector3 }
): THREE.BufferGeometry {
  const radial = 5;
  const radius = options.radius;
  const rand = createSeededRandom(options.seed * 6151 + 29);
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
  // Hundreds of these are built; a coarse arc-length table is plenty.
  curve.arcLengthDivisions = 48;
  const length = curve.getLength();
  const tubular = Math.max(5, Math.round(length / 0.05));
  // Ply ridges land roughly 1.6 strand widths apart.
  const twistPitch = radius * 3.2;
  const vOffset = rand();
  const shade = (options.shade ?? 1) * (0.8 + rand() * 0.55);
  const base = PALETTE.hair;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const flows: number[] = [];
  const indices: number[] = [];

  const p = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const outward = new THREE.Vector3();
  const previousOutward = new THREE.Vector3(0, 0, 1);
  const across = new THREE.Vector3();

  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular;
    curve.getPointAt(u, p);
    curve.getTangentAt(u, tangent).normalize();
    hairOutward(p, tangent, options.outward, previousOutward, outward);
    previousOutward.copy(outward);
    across.crossVectors(tangent, outward).normalize();

    // Blunt, slightly frayed ends, like yarn cut with scissors.
    const rootRound = Math.sin(Math.min(1, u / 0.05) * Math.PI * 0.5);
    const tipRound = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.93) / 0.07), 2)));
    const r = Math.max(0.0005, radius * rootRound * tipRound);
    const k = shade * (0.66 + 0.34 * smoothstep(0, 0.25, u));

    for (let j = 0; j <= radial; j++) {
      const angle = (j / radial) * Math.PI * 2;
      const cx = Math.cos(angle) * r;
      const cy = Math.sin(angle) * r;
      positions.push(
        p.x + across.x * cx + outward.x * cy,
        p.y + across.y * cx + outward.y * cy,
        p.z + across.z * cx + outward.z * cy
      );
      uvs.push(j / radial, (u * length) / twistPitch + vOffset);
      colors.push(base.r * k, base.g * k, base.b * k);
      flows.push(tangent.x, tangent.y, tangent.z);
    }
  }

  for (let i = 1; i <= tubular; i++) {
    for (let j = 1; j <= radial; j++) {
      const a = (radial + 1) * (i - 1) + (j - 1);
      const b = (radial + 1) * i + (j - 1);
      const c = (radial + 1) * i + j;
      const d = (radial + 1) * (i - 1) + j;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('flow', new THREE.Float32BufferAttribute(flows, 3));
  geo.computeVertexNormals();

  const normals = geo.attributes.normal as THREE.BufferAttribute;
  const n = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const first = (radial + 1) * i;
    const last = first + radial;
    n.set(
      normals.getX(first) + normals.getX(last),
      normals.getY(first) + normals.getY(last),
      normals.getZ(first) + normals.getZ(last)
    ).normalize();
    normals.setXYZ(first, n.x, n.y, n.z);
    normals.setXYZ(last, n.x, n.y, n.z);
  }

  return geo;
}

/** A mesh in the making that follows the mouth: rest, jaw-open and wide-smile poses. */
interface MorphMeshData {
  /** Positions per pose: [rest, jaw open, wide smile]. */
  poses: [number[], number[], number[]];
  colors: number[];
  uvs: number[];
  indices: number[];
}

function createMorphMeshData(): MorphMeshData {
  return { poses: [[], [], []], colors: [], uvs: [], indices: [] };
}

/**
 * Adds a `columns` x `rows` sheet of vertices. `facing` is roughly where its
 * visible side should look with the jaw open; the triangles are wound to suit.
 * Returns the index of its first vertex.
 */
function addMorphSheet(
  data: MorphMeshData,
  columns: number,
  rows: number,
  sample: (column: number, row: number, pose: number, out: THREE.Vector3) => void,
  paint: (column: number, row: number, out: THREE.Color) => void,
  facing: THREE.Vector3,
  uv?: (column: number, row: number, out: THREE.Vector2) => void
): number {
  const first = data.poses[0].length / 3;
  const point = new THREE.Vector3();
  const color = new THREE.Color();
  const coord = new THREE.Vector2();

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      for (let pose = 0; pose < 3; pose++) {
        sample(column, row, pose, point);
        data.poses[pose].push(point.x, point.y, point.z);
      }
      paint(column, row, color);
      data.colors.push(color.r, color.g, color.b);
      if (uv) uv(column, row, coord);
      else coord.set(0, 0);
      data.uvs.push(coord.x, coord.y);
    }
  }

  // Wind the sheet from its middle quad, in the open pose.
  const at = (column: number, row: number) => first + row * columns + column;
  const open = data.poses[1];
  const read = (index: number, out: THREE.Vector3) =>
    out.set(open[index * 3], open[index * 3 + 1], open[index * 3 + 2]);
  const midColumn = Math.floor((columns - 1) / 2);
  const midRow = Math.floor((rows - 1) / 2);
  const p0 = read(at(midColumn, midRow), new THREE.Vector3());
  const across = read(at(midColumn + 1, midRow), new THREE.Vector3()).sub(p0);
  const along = read(at(midColumn, midRow + 1), new THREE.Vector3()).sub(p0);
  const flip = across.cross(along).dot(facing) < 0;

  for (let row = 0; row < rows - 1; row++) {
    for (let column = 0; column < columns - 1; column++) {
      const a = at(column, row);
      const b = at(column + 1, row);
      const c = at(column + 1, row + 1);
      const d = at(column, row + 1);
      if (flip) data.indices.push(a, d, b, b, d, c);
      else data.indices.push(a, b, d, b, c, d);
    }
  }
  return first;
}

function finishMorphMesh(data: MorphMeshData): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setIndex(data.indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(data.poses[0], 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(data.colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(data.uvs, 2));
  geo.computeVertexNormals();

  const open = new Float32Array(data.poses[1]);
  const wide = new Float32Array(data.poses[2]);
  geo.morphAttributes.position = [
    new THREE.Float32BufferAttribute(open, 3),
    new THREE.Float32BufferAttribute(wide, 3),
  ];
  geo.morphAttributes.normal = [
    computeMorphNormals(geo, open),
    computeMorphNormals(geo, wide),
  ];
  return geo;
}

/**
 * An attribute of a geometry in each mouth pose: at rest, then with the jaw
 * open and with the smile wide (its two morph targets).
 */
function mouthPoses(
  geometry: THREE.BufferGeometry,
  name: 'position' | 'normal'
): THREE.BufferAttribute[] {
  const morphs = geometry.morphAttributes[name];
  if (!morphs || morphs.length < 2) {
    throw new Error(`Geometry has no mouth morph targets for ${name}`);
  }
  return [geometry.attributes[name], morphs[0], morphs[1]] as THREE.BufferAttribute[];
}

interface MouthInterior {
  /** Fleece: the lips rolling over into the mouth. */
  lips: THREE.BufferGeometry;
  /** Red felt: the palate, the jaw plate and the fold where they hinge. */
  lining: THREE.BufferGeometry;
  /** Pink felt tongue sewn onto the jaw plate. */
  tongue: THREE.BufferGeometry;
}

/** How thick the lips are where they roll into the mouth, mid-mouth. */
const LIP_ROLL_RADIUS = 0.021;
const LIP_ROLL_STEPS = 6;
/** Straight run of fleece behind the roll, down to where the felt is sewn on. */
const LIP_INNER_WALL = 0.012;
/** How far back the hinge of the mouth plates sits, and how far below the smile. */
const MOUTH_DEPTH = 0.25;
const MOUTH_HINGE_DROP = 0.075;
const MOUTH_LINING_STEPS = 12;
/** The tongue on the jaw plate: 0 = behind the lower lip, 1 = the hinge. */
const TONGUE_TIP = 0.11;
const TONGUE_ROOT = 0.93;
const TONGUE_HALF_WIDTH = 0.47;
const TONGUE_THICKNESS = 0.04;

/**
 * Inside of the mouth, built from the head's own lip vertices so it stays
 * sewn to the head through both morphs:
 *
 * - the lips roll over into the mouth as a short strip of fleece;
 * - behind them sit two red felt plates, the palate and the jaw plate, that
 *   run back to a shared hinge and open like a real puppet's mouth plate;
 * - the tongue lies on the jaw plate and rides with it.
 *
 * Everything follows the head's morph targets ([0] jawOpen, [1] smileWide).
 */
function createMouthInteriorGeometries(head: PuppetHead): MouthInterior {
  const { geometry, upperLip, lowerLip } = head;
  const segments = upperLip.length - 1;
  const stride = HEAD_COLUMNS + 1;
  const posePositions = mouthPoses(geometry, 'position');
  const poseNormals = mouthPoses(geometry, 'normal');
  const headColors = geometry.attributes.color as THREE.BufferAttribute;

  interface Column {
    /** -1 .. 1 across the mouth, and how open the mouth is here (0 at a corner). */
    tau: number;
    ease: number;
    /** Level direction into the mouth, square to the lip line. */
    inward: THREE.Vector3;
    /** Lip vertices and the hinge behind them, per pose. */
    upper: THREE.Vector3[];
    lower: THREE.Vector3[];
    hinge: THREE.Vector3[];
    /** The roll of each lip as (inward, up) offsets from its vertex. */
    upperRoll: Array<[number, number]>;
    lowerRoll: Array<[number, number]>;
  }

  const readPose = (pose: number, index: number) =>
    new THREE.Vector3().fromBufferAttribute(posePositions[pose], index);

  // Roll of a lip edge: an arc that picks up the direction the outer lip
  // arrives in and turns it until it runs straight up (upper lip) or down
  // (lower lip) inside the mouth, then a short straight wall.
  const rollOffsets = (
    headingIn: number,
    headingUp: number,
    radius: number,
    wall: number,
    turn: 1 | -1
  ): Array<[number, number]> => {
    const centreIn = -headingUp * turn * radius;
    const centreUp = headingIn * turn * radius;
    const start = Math.atan2(-centreUp, -centreIn);
    const sweep = turn * (Math.PI / 2) - Math.atan2(headingUp, headingIn);
    const offsets: Array<[number, number]> = [];
    for (let j = 0; j <= LIP_ROLL_STEPS; j++) {
      const angle = start + (sweep * j) / LIP_ROLL_STEPS;
      offsets.push([
        centreIn + Math.cos(angle) * radius,
        centreUp + Math.sin(angle) * radius,
      ]);
    }
    const end = offsets[offsets.length - 1];
    offsets.push([end[0], end[1] + turn * wall]);
    return offsets;
  };

  const columns: Column[] = [];
  for (let i = 0; i <= segments; i++) {
    const tau = (i / segments) * 2 - 1;
    const ease = Math.sqrt(Math.max(0, 1 - tau * tau));

    const before = readPose(0, upperLip[Math.max(0, i - 1)]);
    const after = readPose(0, upperLip[Math.min(segments, i + 1)]);
    const inward = new THREE.Vector3(after.z - before.z, 0, before.x - after.x).normalize();

    const upper = [0, 1, 2].map((pose) => readPose(pose, upperLip[i]));
    const lower = [0, 1, 2].map((pose) => readPose(pose, lowerLip[i]));

    // The hinge belongs to the skull: the jaw does not carry it, the smile does.
    const depth = MOUTH_DEPTH * Math.pow(ease, 1.1);
    const drop = MOUTH_HINGE_DROP * ease * ease;
    const hinge = [0, 0, 2].map((pose) =>
      upper[pose]
        .clone()
        .add(lower[pose])
        .multiplyScalar(0.5)
        .addScaledVector(inward, depth)
        .add(new THREE.Vector3(0, -drop, 0))
    );

    // Direction the outer lip surface runs in as it reaches its edge.
    const heading = (lip: THREE.Vector3, neighbour: THREE.Vector3, fallbackUp: number) => {
      const along = lip.clone().sub(neighbour);
      let headingIn = along.dot(inward);
      let headingUp = along.y;
      const length = Math.hypot(headingIn, headingUp);
      if (length < 1e-5 || headingIn / length < 0.25) {
        headingIn = 0.72;
        headingUp = fallbackUp;
      }
      const scale = 1 / Math.hypot(headingIn, headingUp);
      return [headingIn * scale, headingUp * scale];
    };
    const upperHeading = heading(upper[0], readPose(0, upperLip[i] - stride), -0.69);
    const lowerHeading = heading(lower[0], readPose(0, lowerLip[i] + stride), 0.69);

    const radius = LIP_ROLL_RADIUS * Math.pow(ease, 0.6);
    const wall = LIP_INNER_WALL * ease;
    columns.push({
      tau,
      ease,
      inward,
      upper,
      lower,
      hinge,
      upperRoll: rollOffsets(upperHeading[0], upperHeading[1], radius, wall, 1),
      lowerRoll: rollOffsets(lowerHeading[0], lowerHeading[1], radius, wall, -1),
    });
  }

  const rollRows = LIP_ROLL_STEPS + 2;
  const rollPoint = (
    column: Column,
    isUpper: boolean,
    row: number,
    pose: number,
    out: THREE.Vector3
  ) => {
    const offset = (isUpper ? column.upperRoll : column.lowerRoll)[row];
    out
      .copy((isUpper ? column.upper : column.lower)[pose])
      .addScaledVector(column.inward, offset[0]);
    out.y += offset[1];
    return out;
  };

  // --- Lips: fleece strips from each lip edge to where the felt is sewn on.
  const lipsData = createMorphMeshData();
  const lipColor = new THREE.Color();
  const paintLip = (lipVertices: number[]) => (column: number, row: number, out: THREE.Color) => {
    lipColor.fromBufferAttribute(headColors, lipVertices[column]);
    out.copy(lipColor).lerp(PALETTE.skinDeep, smoothstep(0.1, 1.0, row / (rollRows - 1)) * 0.6);
  };
  const upperLipFirst = addMorphSheet(
    lipsData,
    segments + 1,
    rollRows,
    (column, row, pose, out) => rollPoint(columns[column], true, row, pose, out),
    paintLip(upperLip),
    new THREE.Vector3(0, -1, 0.4)
  );
  const lowerLipFirst = addMorphSheet(
    lipsData,
    segments + 1,
    rollRows,
    (column, row, pose, out) => rollPoint(columns[column], false, row, pose, out),
    paintLip(lowerLip),
    new THREE.Vector3(0, 1, 0.4)
  );
  const lips = finishMorphMesh(lipsData);
  {
    // The strips start on the head's lip vertices: take their normals too, so
    // the fleece shades as one surface across the lip edge.
    const targets = mouthPoses(lips, 'normal');
    const n = new THREE.Vector3();
    for (let pose = 0; pose < 3; pose++) {
      for (let i = 0; i <= segments; i++) {
        n.fromBufferAttribute(poseNormals[pose], upperLip[i]);
        targets[pose].setXYZ(upperLipFirst + i, n.x, n.y, n.z);
        n.fromBufferAttribute(poseNormals[pose], lowerLip[i]);
        targets[pose].setXYZ(lowerLipFirst + i, n.x, n.y, n.z);
      }
      targets[pose].needsUpdate = true;
    }
  }

  // --- Lining: palate from the upper lip back to the hinge, then the jaw
  // plate from the hinge forward to the lower lip, as one folded sheet.
  const PALATE_VAULT = 0.022;
  const PLATE_SAG = 0.012;
  const gum = new THREE.Vector3();
  const palatePoint = (column: Column, s: number, pose: number, out: THREE.Vector3) => {
    rollPoint(column, true, rollRows - 1, pose, gum);
    out.lerpVectors(gum, column.hinge[pose], s);
    out.y += PALATE_VAULT * column.ease * Math.sin(Math.PI * s);
    return out;
  };
  const platePoint = (column: Column, s: number, pose: number, out: THREE.Vector3) => {
    rollPoint(column, false, rollRows - 1, pose, gum);
    out.lerpVectors(gum, column.hinge[pose], s);
    out.y -= PLATE_SAG * column.ease * Math.sin(Math.PI * s);
    return out;
  };

  // Jaw plate anywhere between the columns, for the tongue to sit on.
  const plateA = new THREE.Vector3();
  const plateB = new THREE.Vector3();
  const plateAt = (tau: number, s: number, pose: number, out: THREE.Vector3) => {
    const f = Math.min(segments - 1e-6, Math.max(0, ((tau + 1) / 2) * segments));
    const i = Math.floor(f);
    platePoint(columns[i], s, pose, plateA);
    platePoint(columns[i + 1], s, pose, plateB);
    return out.lerpVectors(plateA, plateB, f - i);
  };

  // Tongue outline on the plate: a rounded tip, then a slight waist to the root.
  const tongueHalfWidth = (b: number) =>
    TONGUE_HALF_WIDTH *
    (b < 0.42
      ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - b / 0.42, 2)))
      : 1 - 0.2 * Math.pow((b - 0.42) / 0.58, 2));

  // Cloth lengths for the weave, measured with the jaw part open so the felt
  // is neither bunched nor stretched in the poses where it is seen.
  const REFERENCE_OPEN = 0.6;
  const liningRows = MOUTH_LINING_STEPS * 2 + 1;
  const liningPoint = (column: number, row: number, pose: number, out: THREE.Vector3) =>
    row <= MOUTH_LINING_STEPS
      ? palatePoint(columns[column], row / MOUTH_LINING_STEPS, pose, out)
      : platePoint(columns[column], (liningRows - 1 - row) / MOUTH_LINING_STEPS, pose, out);
  const referencePoint = (column: number, row: number, out: THREE.Vector3) => {
    liningPoint(column, row, 0, plateA);
    liningPoint(column, row, 1, plateB);
    return out.lerpVectors(plateA, plateB, REFERENCE_OPEN);
  };
  const liningU = new Float32Array(segments + 1);
  const liningV = new Float32Array((segments + 1) * liningRows);
  {
    const previous = new THREE.Vector3();
    const current = new THREE.Vector3();
    for (let column = 0; column <= segments; column++) {
      // Across: measured along the hinge, the one line that never moves.
      if (column > 0) {
        liningU[column] =
          liningU[column - 1] +
          columns[column].hinge[0].distanceTo(columns[column - 1].hinge[0]);
      }
      let run = 0;
      referencePoint(column, 0, previous);
      for (let row = 1; row < liningRows; row++) {
        referencePoint(column, row, current);
        run += current.distanceTo(previous);
        liningV[column * liningRows + row] = run;
        previous.copy(current);
      }
    }
  }

  const feltLit = new THREE.Color('#c8222f');
  const feltMid = new THREE.Color('#981521');
  const feltDeep = new THREE.Color('#470810');
  const feltThroat = new THREE.Color('#1a0306');

  const liningData = createMorphMeshData();
  addMorphSheet(
    liningData,
    segments + 1,
    liningRows,
    liningPoint,
    (column, row, out) => {
      const { tau } = columns[column];
      const isPalate = row <= MOUTH_LINING_STEPS;
      // 0 at the lip, 1 at the hinge.
      const s = isPalate
        ? row / MOUTH_LINING_STEPS
        : (liningRows - 1 - row) / MOUTH_LINING_STEPS;

      if (isPalate) {
        out.copy(feltLit).lerp(feltDeep, 0.15 + 0.55 * Math.pow(s, 0.9));
      } else {
        out.copy(feltLit).lerp(feltMid, smoothstep(0.25, 0.75, s));
        out.lerp(feltDeep, smoothstep(0.55, 1.0, s) * 0.85);
        // Contact shadow around the tongue.
        const b = (s - TONGUE_TIP) / (TONGUE_ROOT - TONGUE_TIP);
        if (b > -0.12 && b < 1) {
          const reach = tongueHalfWidth(Math.max(0.02, b)) * 1.22 + 0.03;
          out.lerp(feltDeep, (1 - smoothstep(0.75, 1.0, Math.abs(tau) / reach)) * 0.5);
        }
      }
      // Under the lips, into the corners, and down the throat.
      out.lerp(feltDeep, (1 - smoothstep(0.0, 0.14, s)) * 0.55);
      out.lerp(feltDeep, Math.pow(Math.abs(tau), 2.4) * 0.85);
      out.lerp(
        feltThroat,
        Math.exp(-Math.pow(tau / 0.5, 2)) * smoothstep(0.66, 0.98, s) * 0.85
      );
    },
    // The sheet is wound from its middle, which is the first row of the plate.
    new THREE.Vector3(0, 1, 0.3),
    (column, row, out) => out.set(liningU[column], liningV[column * liningRows + row])
  );
  const lining = finishMorphMesh(liningData);

  // --- Tongue: a soft pad standing off the jaw plate.
  const TONGUE_ACROSS = 20;
  const TONGUE_ALONG = 26;
  const tongueLength =
    (TONGUE_ROOT - TONGUE_TIP) *
    liningV[(segments / 2) * liningRows + liningRows - 1] *
    0.5;
  const tonguePink = new THREE.Color('#ee8496');
  const tongueLight = new THREE.Color('#f8afb9');
  const tongueGroove = new THREE.Color('#c9566f');
  const tongueRoot = new THREE.Color('#8f2a41');

  const tongueShape = (column: number, row: number) => {
    const a = (column / TONGUE_ACROSS) * 2 - 1;
    const b = row / TONGUE_ALONG;
    // Quick rise behind the tip, then thinning toward the root.
    const along =
      Math.pow(smoothstep(0, 0.2, b), 0.7) * (1 - 0.7 * smoothstep(0.5, 1.0, b));
    const dome = Math.pow(Math.max(0, 1 - a * a), 0.42);
    const groove =
      Math.exp(-Math.pow(a / 0.16, 2)) * smoothstep(0.12, 0.42, b) * along;
    return { a, b, along, dome, groove };
  };

  const tangentS = new THREE.Vector3();
  const tangentTau = new THREE.Vector3();
  const plateNormal = new THREE.Vector3();
  const tongueData = createMorphMeshData();
  addMorphSheet(
    tongueData,
    TONGUE_ACROSS + 1,
    TONGUE_ALONG + 1,
    (column, row, pose, out) => {
      const { a, b, along, dome, groove } = tongueShape(column, row);
      const s = TONGUE_TIP + (TONGUE_ROOT - TONGUE_TIP) * b;
      const tau = a * tongueHalfWidth(b);

      plateAt(tau, s, pose, out);
      plateAt(tau, Math.min(1, s + 0.02), pose, tangentS).sub(
        plateAt(tau, Math.max(0, s - 0.02), pose, plateNormal)
      );
      plateAt(tau + 0.02, s, pose, tangentTau).sub(
        plateAt(tau - 0.02, s, pose, plateNormal)
      );
      plateNormal.crossVectors(tangentS, tangentTau).normalize();
      if (plateNormal.y < 0) plateNormal.negate();

      // Pressed flat while the mouth is shut; its rim tucks under the plate.
      const rise = pose === 1 ? 1 : 0.45;
      const height =
        TONGUE_THICKNESS * rise * (dome * along - 0.26 * groove) - 0.004;
      out.addScaledVector(plateNormal, height);
    },
    (column, row, out) => {
      const { a, b, along, dome, groove } = tongueShape(column, row);
      out.copy(tonguePink);
      out.lerp(tongueLight, dome * along * (1 - smoothstep(0.35, 0.9, b)) * 0.55);
      out.lerp(tongueGroove, Math.min(1, groove * 1.1) * 0.7);
      // Down the sides and back into the throat.
      out.lerp(tongueGroove, (1 - dome) * 0.5);
      out.lerp(tongueRoot, smoothstep(0.62, 1.0, b) * 0.8);
      out.lerp(tongueRoot, Math.pow(Math.abs(a), 6) * 0.3);
    },
    new THREE.Vector3(0, 1, 0.3),
    (column, row, out) => {
      const { a, b } = tongueShape(column, row);
      out.set(a * TONGUE_HALF_WIDTH * MOUTH_HALF_WIDTH, b * tongueLength);
    }
  );
  const tongue = finishMorphMesh(tongueData);

  return { lips, lining, tongue };
}

/**
 * Shadow-only stand-in for the skin around the mouth. Shadow maps draw the
 * head's far side, so on its own the head lets the key light straight through
 * its face and into the mouth; this patch is the face again, set just under
 * the fleece, and is what keeps the inside of the mouth dark until the jaw
 * opens and lets the light in through the gap between the lips.
 */
function createMouthShadeGeometry(head: PuppetHead): THREE.BufferGeometry {
  const INSET = 0.02;
  const { geometry } = head;
  const stride = HEAD_COLUMNS + 1;
  const firstRow = UPPER_LIP_ROW - 15;
  const lastRow = UPPER_LIP_ROW + 17;
  const firstColumn = HEAD_FRONT_COLUMN - MOUTH_HALF_COLUMNS - 10;
  const lastColumn = HEAD_FRONT_COLUMN + MOUTH_HALF_COLUMNS + 10;
  const patchStride = lastColumn - firstColumn + 1;

  const inset = (
    positions: THREE.BufferAttribute,
    normals: THREE.BufferAttribute
  ) => {
    const out: number[] = [];
    for (let iy = firstRow; iy <= lastRow; iy++) {
      for (let ix = firstColumn; ix <= lastColumn; ix++) {
        const index = iy * stride + ix;
        out.push(
          positions.getX(index) - normals.getX(index) * INSET,
          positions.getY(index) - normals.getY(index) * INSET,
          positions.getZ(index) - normals.getZ(index) * INSET
        );
      }
    }
    return new THREE.Float32BufferAttribute(out, 3);
  };

  const indices: number[] = [];
  const firstMouthColumn = HEAD_FRONT_COLUMN - MOUTH_HALF_COLUMNS;
  const lastMouthColumn = HEAD_FRONT_COLUMN + MOUTH_HALF_COLUMNS;
  for (let iy = firstRow; iy < lastRow; iy++) {
    for (let ix = firstColumn; ix < lastColumn; ix++) {
      if (iy === UPPER_LIP_ROW && ix >= firstMouthColumn && ix < lastMouthColumn) {
        continue;
      }
      const a = (iy - firstRow) * patchStride + (ix - firstColumn);
      const b = a + 1;
      const c = a + patchStride;
      const d = c + 1;
      indices.push(b, a, d, a, c, d);
    }
  }

  const positions = mouthPoses(geometry, 'position');
  const normals = mouthPoses(geometry, 'normal');
  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', inset(positions[0], normals[0]));
  geo.morphAttributes.position = [
    inset(positions[1], normals[1]),
    inset(positions[2], normals[2]),
  ];
  return geo;
}

/**
 * Half-silhouette of the sweater, hem to neck opening: x = half width,
 * y = height, z = half depth (torsoGroup space). The body is cut narrow
 * enough for the arms to hang beside it.
 */
const SWEATER_PROFILE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0.64, -0.6, 0.43),
    new THREE.Vector3(0.675, -0.42, 0.455),
    new THREE.Vector3(0.695, -0.2, 0.47),
    new THREE.Vector3(0.705, 0.0, 0.47),
    new THREE.Vector3(0.715, 0.17, 0.455),
    new THREE.Vector3(0.715, 0.3, 0.425),
    new THREE.Vector3(0.63, 0.425, 0.36),
    new THREE.Vector3(0.42, 0.515, 0.28),
    new THREE.Vector3(0.222, 0.56, 0.214),
  ],
  false,
  'centripetal',
  0.5
);
const SWEATER_PROFILE_LENGTH = SWEATER_PROFILE.getLength();
const SWEATER_HEM_DROP = 0.13;
/** < 1 squares the cross-section off, so the chest is flatter than the shoulders. */
const SWEATER_SQUARENESS = 0.8;

interface SweaterRing {
  rx: number;
  y: number;
  rz: number;
  /** 0..1 along the visible body, 0 on the tucked-under hem. */
  v: number;
  /** Distance along the cloth, for the knit texture. */
  arc: number;
  /** Whether loose fibres may grow here. */
  fuzz: number;
}

function sampleSweaterRings(
  vStart: number,
  vEnd: number,
  segments: number,
  undersideSegments = 0
): SweaterRing[] {
  const rings: SweaterRing[] = [];
  const point = new THREE.Vector3();

  if (undersideSegments > 0) {
    SWEATER_PROFILE.getPointAt(0, point);
    for (let k = 0; k < undersideSegments; k++) {
      const s = k / undersideSegments;
      const angle = s * Math.PI * 0.5;
      rings.push({
        rx: point.x * Math.sin(angle),
        y: point.y - SWEATER_HEM_DROP * Math.cos(angle),
        rz: point.z * Math.sin(angle),
        v: 0,
        arc: -(1 - s) * 0.9,
        fuzz: 0,
      });
    }
  }

  for (let i = 0; i <= segments; i++) {
    const v = vStart + (vEnd - vStart) * (i / segments);
    SWEATER_PROFILE.getPointAt(v, point);
    rings.push({
      rx: point.x,
      y: point.y,
      rz: point.z,
      v,
      arc: v * SWEATER_PROFILE_LENGTH,
      fuzz: 1,
    });
  }
  return rings;
}

/** Profile parameter at a given height (the profile rises monotonically). */
function sweaterParamAtHeight(y: number): number {
  const point = new THREE.Vector3();
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (SWEATER_PROFILE.getPointAt(mid, point).y < y) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function buildSweaterSurface(
  rings: SweaterRing[],
  thetaStart: number,
  thetaEnd: number,
  thetaSegments: number,
  options: {
    /** Push the surface off the body, per ring (0..1 along the rings). */
    offset?: (t: number) => number;
    /** Knit tiles around the full span, or 'panel' for a 0..1 decal mapping. */
    uv: { around: number; alongScale: number } | 'panel';
    paint?: (ring: SweaterRing, theta: number, out: THREE.Color) => void;
  }
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const fuzz: number[] = [];
  const indices: number[] = [];
  const color = new THREE.Color();
  const closed = Math.abs(thetaEnd - thetaStart - Math.PI * 2) < 1e-4;
  const lastRing = rings.length - 1;

  rings.forEach((ring, ir) => {
    const off = options.offset ? options.offset(ir / lastRing) : 0;
    const fullness = 0.032 * Math.sin(Math.min(1, Math.max(0, ring.v)) * Math.PI);

    for (let it = 0; it <= thetaSegments; it++) {
      const uNorm = it / thetaSegments;
      const theta = thetaStart + uNorm * (thetaEnd - thetaStart);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const sx = Math.sign(sinT) * Math.pow(Math.abs(sinT), SWEATER_SQUARENESS);
      const sz = Math.sign(cosT) * Math.pow(Math.abs(cosT), SWEATER_SQUARENESS);

      positions.push(
        (ring.rx + off) * sx,
        ring.y,
        (ring.rz + off) * sz + Math.max(0, cosT) * fullness
      );

      if (options.uv === 'panel') {
        uvs.push(uNorm, ir / lastRing);
      } else {
        uvs.push(uNorm * options.uv.around, ring.arc * options.uv.alongScale);
      }

      if (options.paint) options.paint(ring, theta, color);
      else color.copy(PALETTE.sweater);
      colors.push(color.r, color.g, color.b);
      fuzz.push(ring.fuzz);
    }
  });

  for (let ir = 1; ir <= lastRing; ir++) {
    for (let it = 1; it <= thetaSegments; it++) {
      const a = (thetaSegments + 1) * (ir - 1) + (it - 1);
      const b = (thetaSegments + 1) * ir + (it - 1);
      const c = (thetaSegments + 1) * ir + it;
      const d = (thetaSegments + 1) * (ir - 1) + it;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('fuzz', new THREE.Float32BufferAttribute(fuzz, 1));
  geo.computeVertexNormals();

  if (closed) {
    // Weld the normals across the back seam.
    const normals = geo.attributes.normal as THREE.BufferAttribute;
    const n = new THREE.Vector3();
    for (let ir = 0; ir <= lastRing; ir++) {
      const first = (thetaSegments + 1) * ir;
      const last = first + thetaSegments;
      n.set(
        normals.getX(first) + normals.getX(last),
        normals.getY(first) + normals.getY(last),
        normals.getZ(first) + normals.getZ(last)
      ).normalize();
      normals.setXYZ(first, n.x, n.y, n.z);
      normals.setXYZ(last, n.x, n.y, n.z);
    }
  }

  return geo;
}

/**
 * A knitted sleeve segment hanging along -Y from its pivot. Either end can be
 * closed with a rounded cap: the shoulder and both sides of the elbow are such
 * caps, so the arm bends like a stuffed tube with no separate joint pieces.
 * UVs follow the sweater's jersey so the stitches keep the body's gauge.
 */
function createSleeveGeometry(
  length: number,
  startRadius: number,
  endRadius: number,
  capStart: boolean,
  capEnd: boolean
): THREE.BufferGeometry {
  const radial = 20;
  const CAP_RINGS = 6;
  const BODY_RINGS = 10;

  // Rings from the pivot end to the far end: [height, radius, cloth length].
  const rings: Array<[number, number, number]> = [];
  if (capStart) {
    for (let k = 0; k < CAP_RINGS; k++) {
      const a = (k / CAP_RINGS) * (Math.PI / 2);
      rings.push([
        startRadius * Math.cos(a),
        startRadius * Math.sin(a),
        -startRadius * (Math.PI / 2 - a),
      ]);
    }
  }
  for (let i = 0; i <= BODY_RINGS; i++) {
    const t = i / BODY_RINGS;
    // A little slack in the middle of the sleeve.
    const r =
      (startRadius + (endRadius - startRadius) * t) * (1 + 0.07 * Math.sin(t * Math.PI));
    rings.push([-length * t, r, length * t]);
  }
  if (capEnd) {
    for (let k = 1; k <= CAP_RINGS; k++) {
      const a = (k / CAP_RINGS) * (Math.PI / 2);
      rings.push([
        -length - endRadius * Math.sin(a),
        endRadius * Math.cos(a),
        length + endRadius * a,
      ]);
    }
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const around = Math.max(2, Math.round((Math.PI * (startRadius + endRadius)) / 0.5));

  for (const [y, r, cloth] of rings) {
    for (let j = 0; j <= radial; j++) {
      const angle = (j / radial) * Math.PI * 2;
      positions.push(Math.cos(angle) * r, y, Math.sin(angle) * r);
      uvs.push((j / radial) * around, cloth * 2.6);
      colors.push(PALETTE.sweater.r, PALETTE.sweater.g, PALETTE.sweater.b);
    }
  }

  for (let i = 1; i < rings.length; i++) {
    for (let j = 1; j <= radial; j++) {
      const a = (radial + 1) * (i - 1) + (j - 1);
      const b = (radial + 1) * i + (j - 1);
      const c = (radial + 1) * i + j;
      const d = (radial + 1) * (i - 1) + j;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  // One normal across the knit's seam, and one for each cap's pole.
  const welds: number[][] = [];
  rings.forEach(([, r], i) => {
    const first = (radial + 1) * i;
    if (r < 1e-6) {
      const pole: number[] = [];
      for (let j = 0; j <= radial; j++) pole.push(first + j);
      welds.push(pole);
    } else {
      welds.push([first, first + radial]);
    }
  });
  weldNormals(geo.attributes.normal as THREE.BufferAttribute, welds);
  return geo;
}

/**
 * Four-fingered fleece mitten hand, the classic puppet hand. Built hanging
 * along -Y from the wrist with the palm facing +Z; `thumbSide` puts the thumb
 * on +X (his left hand) or -X (his right).
 */
function createMittenHandGeometry(thumbSide: 1 | -1): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  const palm = new THREE.SphereGeometry(0.135, 30, 24);
  palm.scale(1.0, 1.14, 0.6);
  palm.translate(0, -0.165, 0);
  parts.push(palm);

  const addFinger = (
    x: number,
    y: number,
    splay: number,
    length: number,
    radius: number
  ) => {
    const finger = new THREE.CapsuleGeometry(radius, length, 6, 14);
    finger.scale(1, 1, 0.84);
    finger.translate(0, -length / 2, 0);
    finger.rotateZ(splay);
    finger.translate(x, y, 0);
    parts.push(finger);
  };
  addFinger(-0.092, -0.255, -0.2, 0.15, 0.047);
  addFinger(0.0, -0.275, 0.0, 0.175, 0.05);
  addFinger(0.092, -0.255, 0.2, 0.15, 0.047);
  // Thumb.
  addFinger(0.112 * thumbSide, -0.105, 1.02 * thumbSide, 0.115, 0.05);

  const hand = mergeGeometries(parts, false);
  parts.forEach((g) => g.dispose());
  if (!hand) throw new Error('Failed to merge hand geometry');

  paintGeometry(hand, (_x, y, z, out) => {
    out.copy(PALETTE.skin);
    out.lerp(PALETTE.skinLight, smoothstep(0.0, 0.07, z) * 0.35);
    // Deeper where the hand goes into the cuff.
    out.lerp(PALETTE.skinShade, smoothstep(-0.1, 0.0, y) * 0.6);
  });
  setFuzzMask(hand, (_x, y) => smoothstep(-0.01, -0.07, y));
  return hand;
}

/**
 * Builds the complete interactive BETO puppet: pilled-fleece head and
 * features, a short side-parted yarn haircut, a knitted crew-neck sweater and
 * two arms, one of which waves.
 */
export function buildCharacterModel(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): CharacterRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const materials = createFeltMaterialLibrary(renderer);
  disposables.push(materials);

  const castShadows = !isSoftwareGl;

  // Everything `setDetail('lite')` switches off.
  const detailLayers: THREE.Object3D[] = [];

  // Loose-fibre halo. Skipped on software GL, where the fill is not affordable.
  const addFuzz = (mesh: THREE.Mesh, options: FuzzOptions) => {
    if (isSoftwareGl) return;
    const layer = createFuzzStrands(mesh, options);
    if (layer) {
      disposables.push(layer);
      detailLayers.push(layer.mesh);
    }
  };

  // Pile relief: the fleece drawn again as stacked layers, so its pills stand
  // off the cloth and break up the silhouette (see `FabricOptions.shell`). The
  // geometry needs a `fuzz` attribute. Skipped on software GL.
  const identity = new THREE.Matrix4();
  const addPile = (mesh: THREE.Mesh) => {
    if (isSoftwareGl) return;
    const shells = new THREE.InstancedMesh(
      mesh.geometry,
      materials.skinShellMaterial,
      PILE_SHELL_LAYERS
    );
    for (let i = 0; i < PILE_SHELL_LAYERS; i++) shells.setMatrixAt(i, identity);
    shells.instanceMatrix.needsUpdate = true;
    if (mesh.morphTargetInfluences) {
      // Shared, not copied: the layers follow the jaw and smile morphs.
      shells.morphTargetInfluences = mesh.morphTargetInfluences;
      shells.morphTargetDictionary = mesh.morphTargetDictionary;
    }
    shells.castShadow = false;
    shells.receiveShadow = castShadows;
    shells.frustumCulled = false;
    shells.raycast = () => {};
    mesh.add(shells);
    disposables.push(shells);
    detailLayers.push(shells);
  };

  // Skin fuzz is pulled toward one light fleece tone: a fibre standing off the
  // cloth does not inherit the crease shading painted underneath it.
  const skinFuzz = {
    color: PALETTE.skinLight,
    colorMix: 0.8,
    wrap: 1.0,
    brightness: 1.7,
    curl: 1.2,
    rimStart: 0.08,
    rimEnd: 0.5,
  };
  const darkFuzzTint = new THREE.Color(2.2, 2.0, 2.2);

  // ============================================================================
  // HIERARCHY & PROPORTIONS
  // ============================================================================
  const root = new THREE.Group();
  root.position.set(1.12, 0.05, 0);
  root.rotation.y = -0.34;

  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, -1.52, 0);
  root.add(torsoGroup);

  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.58, 0.0);
  torsoGroup.add(neckGroup);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.89, 0.04);
  headGroup.rotation.y = 0.18;
  neckGroup.add(headGroup);

  // ============================================================================
  // 1. FLEECE HEAD, NECK, NOSE, EARS, EYES, BROWS
  // ============================================================================
  const head = createPlushPuppetHeadGeometry();
  const headGeo = track(head.geometry);
  const headMesh = new THREE.Mesh(headGeo, materials.skinMaterial);
  headMesh.castShadow = castShadows;
  headMesh.receiveShadow = castShadows;
  headGroup.add(headMesh);
  addPile(headMesh);
  addFuzz(headMesh, {
    ...skinFuzz,
    count: 6500,
    lengthMin: 0.007,
    lengthMax: 0.03,
    width: 0.002,
    droop: 0.1,
    opacity: 0.55,
    densityAttribute: 'fuzz',
    seed: 11,
  });

  // Neck: plain fleece tube, shaded where the jaw and the collar close over it.
  const neckGeo = track(new THREE.CylinderGeometry(0.228, 0.256, 0.72, 48, 12, true));
  paintGeometry(neckGeo, (_x, y, _z, out) => {
    out.copy(PALETTE.skin);
    out.lerp(PALETTE.skinShade, smoothstep(-0.02, 0.36, y) * 0.62);
    out.lerp(PALETTE.skinDeep, smoothstep(0.2, 0.36, y) * 0.35);
    out.lerp(PALETTE.skinShade, smoothstep(-0.16, -0.36, y) * 0.5);
  });
  // No relief where the tube disappears into the jaw and the collar.
  setFuzzMask(neckGeo, (_x, y) => smoothstep(-0.34, -0.2, y) * smoothstep(0.34, 0.16, y));
  const neckMesh = new THREE.Mesh(neckGeo, materials.skinMaterial);
  neckMesh.position.set(0, 0.26, -0.02);
  neckMesh.castShadow = castShadows;
  neckMesh.receiveShadow = castShadows;
  neckGroup.add(neckMesh);
  addPile(neckMesh);
  addFuzz(neckMesh, {
    ...skinFuzz,
    count: 800,
    lengthMin: 0.007,
    lengthMax: 0.028,
    width: 0.002,
    opacity: 0.5,
    seed: 23,
  });

  // Nose: a fleece-covered foam egg hanging between the eyes.
  const noseGeo = track(new THREE.SphereGeometry(0.19, 56, 44));
  const nosePos = noseGeo.attributes.position;
  for (let i = 0; i < nosePos.count; i++) {
    const ny = nosePos.getY(i) / 0.19;
    // Egg: fuller at the bottom, narrowing toward the bridge.
    const girth = 0.95 - 0.13 * ny;
    nosePos.setXYZ(
      i,
      nosePos.getX(i) * girth,
      nosePos.getY(i) * 1.1,
      nosePos.getZ(i) * (0.98 - 0.06 * ny)
    );
  }
  noseGeo.computeVertexNormals();
  paintGeometry(noseGeo, (_x, y, z, out) => {
    out.copy(PALETTE.nose);
    out.lerp(PALETTE.noseLight, smoothstep(0.0, 0.16, y) * smoothstep(0.02, 0.18, z) * 0.5);
    out.lerp(PALETTE.noseShade, smoothstep(-0.02, -0.19, y) * 0.55);
    // Where the egg is sewn onto the face.
    out.lerp(PALETTE.noseShade, smoothstep(-0.04, -0.17, z) * 0.7);
  });
  setFuzzMask(noseGeo, (_x, _y, z) => smoothstep(-0.1, 0.02, z));
  const noseMesh = new THREE.Mesh(noseGeo, materials.skinMaterial);
  noseMesh.position.set(0, -0.005, 0.752);
  noseMesh.rotation.x = -0.08;
  noseMesh.castShadow = castShadows;
  noseMesh.receiveShadow = castShadows;
  headGroup.add(noseMesh);
  addPile(noseMesh);
  addFuzz(noseMesh, {
    ...skinFuzz,
    color: PALETTE.noseLight,
    count: 2000,
    lengthMin: 0.006,
    lengthMax: 0.024,
    width: 0.002,
    droop: 0.1,
    opacity: 0.55,
    seed: 37,
  });

  // Ears: round fleece ears standing out from the sides of the head, swept a
  // little back. Built with +X pointing out of the head and the ear lying in
  // the XY plane, so both faces are the broad ones.
  const shadeEarRoot = (x: number, _y: number, _z: number, out: THREE.Color) => {
    out.copy(PALETTE.skin);
    // Deeper where the ear is sewn into the head.
    out.lerp(PALETTE.skinShade, smoothstep(0.07, -0.05, x) * 0.6);
  };
  const earOuterGeo = track(new THREE.SphereGeometry(1, 32, 24));
  earOuterGeo.scale(0.15, 0.2, 0.06);
  earOuterGeo.translate(0.07, 0, 0);
  paintGeometry(earOuterGeo, shadeEarRoot);
  setFuzzMask(earOuterGeo, (x) => smoothstep(0.0, 0.07, x));

  // Rolled edge around the ear.
  const earRimGeo = track(new THREE.TorusGeometry(0.15, 0.04, 12, 30));
  earRimGeo.scale(0.88, 1.2, 0.95);
  earRimGeo.translate(0.07, 0, 0);
  paintGeometry(earRimGeo, shadeEarRoot);

  const earInnerGeo = track(new THREE.SphereGeometry(1, 24, 18));
  earInnerGeo.scale(0.082, 0.122, 0.03);
  paintSolid(earInnerGeo, PALETTE.earInner);

  const buildPlushEar = (side: -1 | 1): THREE.Group => {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.7, 0.03, -0.04);
    // Local +X out of the head and slightly back, for either side.
    earGroup.rotation.y = side === 1 ? 0.42 : Math.PI - 0.42;

    const outerMesh = new THREE.Mesh(earOuterGeo, materials.skinMaterial);
    outerMesh.castShadow = castShadows;
    outerMesh.receiveShadow = castShadows;
    earGroup.add(outerMesh);
    addPile(outerMesh);
    addFuzz(outerMesh, {
      ...skinFuzz,
      count: 450,
      lengthMin: 0.006,
      lengthMax: 0.024,
      width: 0.002,
      opacity: 0.55,
      densityAttribute: 'fuzz',
      seed: 41 + side,
    });

    const rimMesh = new THREE.Mesh(earRimGeo, materials.skinMaterial);
    rimMesh.castShadow = castShadows;
    rimMesh.receiveShadow = castShadows;
    earGroup.add(rimMesh);

    // The darker hollow sits on whichever face ends up toward the front.
    const innerMesh = new THREE.Mesh(earInnerGeo, materials.skinMaterial);
    innerMesh.position.set(0.075, -0.005, side * 0.048);
    innerMesh.receiveShadow = castShadows;
    earGroup.add(innerMesh);

    return earGroup;
  };
  headGroup.add(buildPlushEar(-1));
  headGroup.add(buildPlushEar(1));

  // Classic puppet eyes: satin white domes sitting on the face, matte felt
  // pupils with a painted highlight, and a fleece lid edged with a black felt
  // lash line.
  const EYE_RADIUS = 0.17;
  const eyeballGeo = track(new THREE.SphereGeometry(EYE_RADIUS, 48, 36));

  // Pupil cap, projected flat so the pupil artwork maps 1:1.
  const PUPIL_ANGLE = 0.43;
  const pupilGeo = track(
    new THREE.SphereGeometry(EYE_RADIUS + 0.0016, 40, 10, 0, Math.PI * 2, 0, PUPIL_ANGLE)
  );
  pupilGeo.rotateX(Math.PI / 2);
  {
    const pupilPos = pupilGeo.attributes.position;
    const pupilUv = pupilGeo.attributes.uv as THREE.BufferAttribute;
    const capRadius = (EYE_RADIUS + 0.0016) * Math.sin(PUPIL_ANGLE);
    for (let i = 0; i < pupilPos.count; i++) {
      pupilUv.setXY(
        i,
        0.5 + pupilPos.getX(i) / (2 * capRadius),
        0.5 + pupilPos.getY(i) / (2 * capRadius)
      );
    }
    pupilUv.needsUpdate = true;
  }

  const LID_RADIUS = 0.181;
  const upperLidGeo = track(
    new THREE.SphereGeometry(LID_RADIUS, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.52)
  );
  paintGeometry(upperLidGeo, (_x, y, _z, out) => {
    out.copy(PALETTE.lid);
    out.lerp(PALETTE.lidEdge, smoothstep(0.08, -0.01, y) * 0.5);
  });

  // Lash line: a crescent of black felt along the front of the lid's edge,
  // thinning out to a point at both ends.
  const LASH_ARC = Math.PI * 0.56;
  const LASH_TUBE = 0.0135;
  const lashGeo = track(new THREE.TorusGeometry(LID_RADIUS - 0.001, LASH_TUBE, 10, 44, LASH_ARC));
  {
    const lashPos = lashGeo.attributes.position;
    const ringRadius = LID_RADIUS - 0.001;
    for (let i = 0; i < lashPos.count; i++) {
      const x = lashPos.getX(i);
      const y = lashPos.getY(i);
      const z = lashPos.getZ(i);
      const along = Math.atan2(y, x) / LASH_ARC;
      const taper = Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, along)))), 0.55);
      const radial = Math.hypot(x, y) || 1;
      const cx = (x / radial) * ringRadius;
      const cy = (y / radial) * ringRadius;
      lashPos.setXYZ(i, cx + (x - cx) * taper, cy + (y - cy) * taper, z * taper);
    }
    // Centre the arc on the front of the eye, then lay it into the lid's rim plane.
    lashGeo.rotateZ((Math.PI - LASH_ARC) / 2);
    lashGeo.rotateX(Math.PI / 2);
    lashGeo.computeVertexNormals();
  }
  paintSolid(lashGeo, PALETTE.blackFelt);

  const lowerLidGeo = track(
    new THREE.SphereGeometry(LID_RADIUS - 0.002, 40, 20, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5)
  );
  paintGeometry(lowerLidGeo, (_x, y, _z, out) => {
    out.copy(PALETTE.skin);
    out.lerp(PALETTE.socket, smoothstep(-0.07, 0.0, y) * 0.45);
  });

  const buildEyeAssembly = (side: -1 | 1) => {
    const eyeSocketGroup = new THREE.Group();
    eyeSocketGroup.position.set(side * EYE_OFFSET_X, EYE_OFFSET_Y, 0.602);
    eyeSocketGroup.rotation.y = side * 0.1;
    eyeSocketGroup.scale.set(1.0, 1.1, 0.94);
    headGroup.add(eyeSocketGroup);

    const eyeballMesh = new THREE.Mesh(eyeballGeo, materials.scleraMaterial);
    eyeballMesh.castShadow = castShadows;
    eyeballMesh.receiveShadow = castShadows;
    eyeSocketGroup.add(eyeballMesh);

    const eyePivot = new THREE.Group();
    eyeSocketGroup.add(eyePivot);

    // The pupils toe in slightly: that small convergence is what makes a
    // puppet look at you instead of through you.
    const pupilMesh = new THREE.Mesh(pupilGeo, materials.irisMaterial);
    pupilMesh.rotation.y = side * -0.1;
    pupilMesh.rotation.x = 0.03;
    pupilMesh.receiveShadow = castShadows;
    eyePivot.add(pupilMesh);

    const upperLidGroup = new THREE.Group();
    upperLidGroup.rotation.x = LID_OPEN_UPPER;
    eyeSocketGroup.add(upperLidGroup);

    const upperLidMesh = new THREE.Mesh(upperLidGeo, materials.skinMaterial);
    upperLidMesh.castShadow = castShadows;
    upperLidMesh.receiveShadow = castShadows;
    upperLidGroup.add(upperLidMesh);

    const lashMesh = new THREE.Mesh(lashGeo, materials.feltMaterial);
    lashMesh.castShadow = castShadows;
    upperLidGroup.add(lashMesh);

    const lowerLidGroup = new THREE.Group();
    lowerLidGroup.rotation.x = LID_OPEN_LOWER;
    eyeSocketGroup.add(lowerLidGroup);

    const lowerLidMesh = new THREE.Mesh(lowerLidGeo, materials.skinMaterial);
    lowerLidMesh.receiveShadow = castShadows;
    lowerLidGroup.add(lowerLidMesh);

    return {
      eyePivot,
      upperLidGroup,
      lowerLidGroup,
    };
  };

  const leftEye = buildEyeAssembly(-1);
  const rightEye = buildEyeAssembly(1);

  // Eyebrows: thick pads cut from black craft felt, floating above the eyes.
  const browOutward = new THREE.Vector3(0, 0, 1);
  const buildFeltEyebrow = (side: -1 | 1): THREE.Group => {
    const browPivot = new THREE.Group();
    browPivot.position.set(side * 0.2, BROW_REST_Y, 0.582);

    const v3 = (x: number, y: number, z: number) => new THREE.Vector3(side * x, y, z);
    const browGeo = track(
      createWoolLockGeometry(
        [
          v3(-0.128, -0.02, 0.058),
          v3(-0.044, 0.022, 0.06),
          v3(0.066, 0.028, 0.034),
          v3(0.166, -0.016, -0.022),
        ],
        {
          radius: 0.043,
          seed: 901 + side,
          flatten: 0.4,
          wave: 0,
          taperStart: 0.5,
          tipRadius: 0.62,
          tubular: 30,
          radial: 16,
          outward: browOutward,
          plain: true,
        }
      )
    );
    paintSolid(browGeo, PALETTE.blackFelt);
    const browMesh = new THREE.Mesh(browGeo, materials.feltMaterial);
    browMesh.castShadow = castShadows;
    browMesh.receiveShadow = castShadows;
    browPivot.add(browMesh);
    addFuzz(browMesh, {
      count: 420,
      lengthMin: 0.005,
      lengthMax: 0.018,
      width: 0.002,
      curl: 1.2,
      droop: 0.0,
      tint: darkFuzzTint,
      opacity: 0.7,
      rimStart: 0.25,
      rimEnd: 0.7,
      seed: 61 + side,
    });

    return browPivot;
  };

  const browLeft = buildFeltEyebrow(-1);
  const browRight = buildFeltEyebrow(1);
  headGroup.add(browLeft);
  headGroup.add(browRight);

  // ============================================================================
  // MOUTH (closed smile at rest, a real opening when the jaw drops)
  // Every mesh here shares the head's morph targets ([0] jawOpen, [1] smileWide).
  // ============================================================================
  const mouthInterior = createMouthInteriorGeometries(head);
  const mouthMeshes: THREE.Mesh[] = [headMesh];

  // 1. The lips rolling over into the mouth
  const lipsMesh = new THREE.Mesh(track(mouthInterior.lips), materials.skinMaterial);
  lipsMesh.receiveShadow = castShadows;

  // 2. Red felt lining: palate and jaw plate
  const liningMesh = new THREE.Mesh(track(mouthInterior.lining), materials.mouthMaterial);
  liningMesh.receiveShadow = castShadows;

  // 3. Felt tongue on the jaw plate
  const tongueMesh = new THREE.Mesh(track(mouthInterior.tongue), materials.mouthMaterial);
  tongueMesh.receiveShadow = castShadows;

  for (const mesh of [lipsMesh, liningMesh, tongueMesh]) {
    headGroup.add(mesh);
    mouthMeshes.push(mesh);
  }

  // 4. What keeps the key light out of the mouth until it opens
  if (castShadows) {
    const shadeMaterial = track(
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
    );
    shadeMaterial.shadowSide = THREE.DoubleSide;
    const shadeMesh = new THREE.Mesh(track(createMouthShadeGeometry(head)), shadeMaterial);
    shadeMesh.castShadow = true;
    shadeMesh.raycast = () => {};
    headGroup.add(shadeMesh);
    mouthMeshes.push(shadeMesh);
  }

  const setMouthPose = (jawOpen: number, smileWide: number) => {
    for (const mesh of mouthMeshes) {
      const influences = mesh.morphTargetInfluences;
      if (influences && influences.length >= 2) {
        influences[0] = jawOpen;
        influences[1] = smileWide;
      }
    }
  };

  // ============================================================================
  // 2. HAIRSTYLE - SHORT SIDE-PART IN YARN
  // ============================================================================
  const hairGroup = new THREE.Group();
  headGroup.add(hairGroup);

  const hairCrownGroup = new THREE.Group();
  const hairBangsGroup = new THREE.Group();
  const hairSideLeftGroup = new THREE.Group();
  const hairSideRightGroup = new THREE.Group();
  const hairNapeGroup = new THREE.Group();

  hairGroup.add(hairCrownGroup);
  hairGroup.add(hairBangsGroup);
  hairGroup.add(hairSideLeftGroup);
  hairGroup.add(hairSideRightGroup);
  hairGroup.add(hairNapeGroup);

  // Solid under-layer: gives the cut its shape and keeps the scalp from
  // showing between strands.
  const hairCapGeo = track(createHairCapGeometry());
  const hairCapMesh = new THREE.Mesh(hairCapGeo, materials.hairCoreMaterial);
  hairCapMesh.castShadow = castShadows;
  hairCapMesh.receiveShadow = castShadows;
  hairGroup.add(hairCapMesh);

  // Combed yarn strands, merged per motion group: five draw calls.
  const haircut = createShortHaircutStrands();
  const hairLayers: Array<[THREE.Group, THREE.BufferGeometry[], number]> = [
    [hairBangsGroup, haircut.quiff, 700],
    [hairCrownGroup, haircut.top, 800],
    [hairSideRightGroup, haircut.partSide, 700],
    [hairSideLeftGroup, haircut.farSide, 600],
    [hairNapeGroup, haircut.back, 900],
  ];
  let hairSeed = 71;
  for (const [group, strands, fuzzCount] of hairLayers) {
    if (strands.length === 0) continue;
    const merged = mergeGeometries(strands, false);
    strands.forEach((g) => g.dispose());
    if (!merged) throw new Error('Failed to merge hair geometry');
    const mesh = new THREE.Mesh(track(merged), materials.yarnMaterial);
    // The cap under the strands already casts the hair's shadow.
    mesh.castShadow = false;
    mesh.receiveShadow = castShadows;
    group.add(mesh);
    hairSeed += 13;
    // The wool halo around each strand of yarn.
    addFuzz(mesh, {
      count: fuzzCount,
      lengthMin: 0.006,
      lengthMax: 0.026,
      width: 0.002,
      curl: 1.1,
      droop: 0.1,
      flow: 0.7,
      tint: darkFuzzTint,
      opacity: 0.45,
      rimStart: 0.25,
      rimEnd: 0.7,
      backlight: 0.5,
      seed: hairSeed,
    });
  }

  // ============================================================================
  // 3. CLOTHING - BLACK KNITTED CREW-NECK SWEATER WITH FELT "BETO" LETTERING
  // ============================================================================
  const sweaterGeo = track(
    buildSweaterSurface(sampleSweaterRings(0, 1, 64, 8), -Math.PI, Math.PI, 84, {
      uv: { around: 8, alongScale: 2.6 },
      paint: (ring, _theta, out) => {
        out.copy(PALETTE.sweater);
        // Tucked-under hem and the cloth right under the collar sit in shadow.
        out.lerp(PALETTE.sweaterShade, (1 - ring.fuzz) * 0.9);
        out.lerp(PALETTE.sweaterShade, smoothstep(0.9, 1.0, ring.v) * 0.7);
      },
    })
  );
  const sweaterMesh = new THREE.Mesh(sweaterGeo, materials.sweaterMaterial);
  sweaterMesh.castShadow = castShadows;
  sweaterMesh.receiveShadow = castShadows;
  torsoGroup.add(sweaterMesh);
  addFuzz(sweaterMesh, {
    count: 5200,
    lengthMin: 0.008,
    lengthMax: 0.034,
    width: 0.003,
    curl: 0.6,
    droop: 0.2,
    tint: darkFuzzTint,
    opacity: 0.75,
    rimStart: 0.3,
    rimEnd: 0.7,
    backlight: 0.5,
    densityAttribute: 'fuzz',
    seed: 131,
  });

  // Rib-knit hem band: a slightly thicker cuff around the bottom edge.
  const hemBandGeo = track(
    buildSweaterSurface(sampleSweaterRings(0, 0.12, 8), -Math.PI, Math.PI, 84, {
      offset: (t) => 0.009 * (1 - smoothstep(0.72, 1, t)),
      uv: { around: 10, alongScale: 2.6 },
    })
  );
  const hemBandMesh = new THREE.Mesh(hemBandGeo, materials.ribMaterial);
  hemBandMesh.receiveShadow = castShadows;
  torsoGroup.add(hemBandMesh);

  // Felt lettering, laid just proud of the chest.
  const betoPanelGeo = track(
    buildSweaterSurface(
      sampleSweaterRings(sweaterParamAtHeight(-0.13), sweaterParamAtHeight(0.27), 24),
      -0.69,
      0.69,
      48,
      { offset: () => 0.007, uv: 'panel' }
    )
  );
  betoPanelGeo.deleteAttribute('color');
  const betoPanelMesh = new THREE.Mesh(betoPanelGeo, materials.betoShirtMaterial);
  betoPanelMesh.receiveShadow = castShadows;
  torsoGroup.add(betoPanelMesh);

  // Ribbed crew collar.
  const crewCollarGeo = track(new THREE.TorusGeometry(0.226, 0.047, 18, 72));
  {
    const collarUv = crewCollarGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < collarUv.count; i++) {
      collarUv.setXY(i, collarUv.getX(i) * 6, collarUv.getY(i));
    }
    collarUv.needsUpdate = true;
  }
  paintSolid(crewCollarGeo, PALETTE.sweater);
  const crewCollarMesh = new THREE.Mesh(crewCollarGeo, materials.ribMaterial);
  crewCollarMesh.position.set(0, 0.555, 0.005);
  crewCollarMesh.rotation.x = Math.PI / 2 + 0.06;
  crewCollarMesh.castShadow = castShadows;
  crewCollarMesh.receiveShadow = castShadows;
  torsoGroup.add(crewCollarMesh);

  // ============================================================================
  // 4. ARMS
  // Two stuffed sleeves hang from the shoulders, each ending in a fleece
  // mitten. His left arm, the one nearer the camera, is the one that waves.
  // ============================================================================
  const UPPER_ARM = 0.36;
  const FOREARM = 0.32;
  const SHOULDER_X = 0.775;
  const HAND_SCALE = 0.9;

  const upperArmGeo = track(createSleeveGeometry(UPPER_ARM, 0.14, 0.118, true, true));
  const forearmGeo = track(createSleeveGeometry(FOREARM, 0.118, 0.098, true, false));

  const cuffGeo = track(new THREE.TorusGeometry(0.098, 0.033, 10, 30));
  {
    const cuffUv = cuffGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < cuffUv.count; i++) {
      cuffUv.setXY(i, cuffUv.getX(i) * 3, cuffUv.getY(i));
    }
    cuffUv.needsUpdate = true;
  }
  paintSolid(cuffGeo, PALETTE.sweater);

  // Same loose wool as the body, so the sleeves keep its soft outline.
  const sleeveFuzz: FuzzOptions = {
    count: 800,
    lengthMin: 0.008,
    lengthMax: 0.032,
    width: 0.003,
    curl: 0.6,
    droop: 0.2,
    tint: darkFuzzTint,
    opacity: 0.75,
    rimStart: 0.3,
    rimEnd: 0.7,
    backlight: 0.5,
  };

  // Orientation whose local -Y runs along `down`, with local +Z (the side the
  // palm is on) turned as far toward `palm` as it can be.
  const armFrame = (down: THREE.Vector3, palm: THREE.Vector3) => {
    const y = down.clone().normalize().negate();
    const z = palm.clone();
    z.addScaledVector(y, -z.dot(y)).normalize();
    const x = new THREE.Vector3().crossVectors(y, z);
    return new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(x, y, z)
    );
  };

  /** Torso-space orientation of each part of an arm. */
  interface ArmPose {
    upper: THREE.Quaternion;
    fore: THREE.Quaternion;
    hand: THREE.Quaternion;
  }
  interface Arm {
    shoulder: THREE.Group;
    elbow: THREE.Group;
    wrist: THREE.Group;
    rest: ArmPose;
    /** Passed on the way up, so the hand rises in front of him. */
    via: ArmPose;
    raised: ArmPose;
  }

  const buildArm = (side: -1 | 1): Arm => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * SHOULDER_X, 0.275, -0.015);
    torsoGroup.add(shoulder);

    const upperArmMesh = new THREE.Mesh(upperArmGeo, materials.sweaterMaterial);
    upperArmMesh.castShadow = castShadows;
    upperArmMesh.receiveShadow = castShadows;
    shoulder.add(upperArmMesh);
    addFuzz(upperArmMesh, { ...sleeveFuzz, seed: 301 + side });

    const elbow = new THREE.Group();
    elbow.position.set(0, -UPPER_ARM, 0);
    shoulder.add(elbow);

    const forearmMesh = new THREE.Mesh(forearmGeo, materials.sweaterMaterial);
    forearmMesh.castShadow = castShadows;
    forearmMesh.receiveShadow = castShadows;
    elbow.add(forearmMesh);
    addFuzz(forearmMesh, { ...sleeveFuzz, count: 650, seed: 311 + side });

    const cuffMesh = new THREE.Mesh(cuffGeo, materials.ribMaterial);
    cuffMesh.position.set(0, -FOREARM + 0.012, 0);
    cuffMesh.rotation.x = Math.PI / 2;
    cuffMesh.castShadow = castShadows;
    elbow.add(cuffMesh);

    const wrist = new THREE.Group();
    wrist.position.set(0, -FOREARM + 0.03, 0);
    elbow.add(wrist);

    const handMesh = new THREE.Mesh(
      track(createMittenHandGeometry(side)),
      materials.skinMaterial
    );
    handMesh.scale.setScalar(HAND_SCALE);
    handMesh.castShadow = castShadows;
    handMesh.receiveShadow = castShadows;
    wrist.add(handMesh);
    addPile(handMesh);
    addFuzz(handMesh, {
      ...skinFuzz,
      count: 1200,
      lengthMin: 0.006,
      lengthMax: 0.024,
      width: 0.002,
      opacity: 0.55,
      densityAttribute: 'fuzz',
      seed: 211 + side,
    });

    // Directions are written for his left arm and mirrored for the right.
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x * side, y, z);
    const front = v(0, 0, 1);
    // Hanging: elbow a little out and back, forearm coming forward, the back
    // of the hand turned to the camera with the thumb toward the body.
    const restPalm = v(-0.45, 0, -0.9);
    const rest: ArmPose = {
      upper: armFrame(v(0.2, -1, -0.08), front),
      fore: armFrame(v(0.06, -1, 0.26), restPalm),
      hand: armFrame(v(0.0, -1, 0.36), restPalm),
    };
    // Half-way: the elbow has bent and the forearm points out ahead of him.
    const viaPalm = v(-0.9, -0.4, 0);
    const via: ArmPose = {
      upper: armFrame(v(0.34, -0.9, 0.22), front),
      fore: armFrame(v(0.18, 0.12, 1), viaPalm),
      hand: armFrame(v(0.1, 0.3, 1), viaPalm),
    };
    // Waving: upper arm out to the side, forearm upright, palm to the camera.
    const raised: ArmPose = {
      upper: armFrame(v(0.72, 0.5, 0.3), front),
      fore: armFrame(v(0.03, 1, 0.12), front),
      hand: armFrame(v(0.03, 1, 0.1), front),
    };
    return { shoulder, elbow, wrist, rest, via, raised };
  };

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  const frontAxis = new THREE.Vector3(0, 0, 1);
  const turn = new THREE.Quaternion();
  const leg = new THREE.Quaternion();
  const upperTurn = new THREE.Quaternion();
  const foreTurn = new THREE.Quaternion();
  const handTurn = new THREE.Quaternion();

  // Rest to raised by way of the half-way pose, as one smooth arc.
  const arc = (
    out: THREE.Quaternion,
    rest: THREE.Quaternion,
    via: THREE.Quaternion,
    raised: THREE.Quaternion,
    t: number
  ) => {
    out.slerpQuaternions(rest, via, t);
    leg.slerpQuaternions(via, raised, t);
    return out.slerp(leg, t);
  };

  const poseArm = (arm: Arm, raise: number, wave: number, swing: number) => {
    const lift = raise * raise * (3 - 2 * raise);
    arc(upperTurn, arm.rest.upper, arm.via.upper, arm.raised.upper, lift);
    arc(foreTurn, arm.rest.fore, arm.via.fore, arm.raised.fore, lift);
    arc(handTurn, arm.rest.hand, arm.via.hand, arm.raised.hand, lift);

    // A hanging arm swings loosely from the shoulder, forearm and hand
    // trailing a little further; a raised one is held, and waves from the
    // elbow with the hand waggling past the forearm.
    const loose = swing * (1 - lift);
    upperTurn.premultiply(turn.setFromAxisAngle(frontAxis, loose));
    foreTurn.premultiply(turn.setFromAxisAngle(frontAxis, loose * 1.5 + wave * lift));
    handTurn.premultiply(
      turn.setFromAxisAngle(frontAxis, loose * 1.9 + wave * 1.6 * lift)
    );

    // Each joint is the turn from its parent's frame to its own.
    arm.shoulder.quaternion.copy(upperTurn);
    arm.elbow.quaternion.copy(upperTurn).invert().multiply(foreTurn);
    arm.wrist.quaternion.copy(foreTurn).invert().multiply(handTurn);
  };

  const setArmPose = (raise: number, wave: number, swing = 0, spread = 0) => {
    poseArm(leftArm, Math.min(1, Math.max(0, raise)), wave, swing + spread);
    poseArm(rightArm, 0, 0, swing - spread);
  };
  setArmPose(0, 0);

  const hitProxyGeo = track(new THREE.CapsuleGeometry(0.95, 2.1, 8, 16));
  const hitProxyMat = track(
    new THREE.MeshBasicMaterial({
      visible: false,
    })
  );
  const hitProxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
  hitProxy.position.set(0, -0.45, 0.2);
  root.add(hitProxy);

  if (!isSoftwareGl) {
    const alphaSeal = createAlphaSeal();
    disposables.push(alphaSeal);
    root.add(alphaSeal.mesh);
  }

  return {
    root,
    torsoGroup,
    neckGroup,
    headGroup,
    headMesh,
    eyeLeftPivot: leftEye.eyePivot,
    eyeRightPivot: rightEye.eyePivot,
    upperLidLeft: leftEye.upperLidGroup,
    upperLidRight: rightEye.upperLidGroup,
    lowerLidLeft: leftEye.lowerLidGroup,
    lowerLidRight: rightEye.lowerLidGroup,
    browLeft,
    browRight,
    hairGroup,
    hairBangsGroup,
    hairCrownGroup,
    hairSideLeftGroup,
    hairSideRightGroup,
    hairNapeGroup,
    // A short groomed cut barely moves.
    hairSway: 0.08,
    hitProxy,
    setMouthPose,
    setArmPose,
    setDetail: (level) => {
      for (const layer of detailLayers) layer.visible = level === 'full';
    },
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
