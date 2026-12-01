import * as THREE from 'three';

/** Stacked layers used to draw the fleece pile relief (see `FabricOptions.shell`). */
export const PILE_SHELL_LAYERS = 5;
/** How far the tallest pills stand off the cloth, in object units. */
export const PILE_SHELL_HEIGHT = 0.015;

export interface FeltMaterialLibrary {
  /** Vertex-coloured pilled fleece: head, neck, ears, lids, nose, lips. */
  skinMaterial: THREE.MeshPhysicalMaterial;
  /** Same fleece, drawn as `PILE_SHELL_LAYERS` instanced layers for the pile relief. */
  skinShellMaterial: THREE.MeshPhysicalMaterial;
  /** Vertex-coloured flat craft felt: eyebrows. */
  feltMaterial: THREE.MeshPhysicalMaterial;
  /** The same felt for the mouth lining and tongue, laid out by their UVs. */
  mouthMaterial: THREE.MeshPhysicalMaterial;
  /** Bundled yarn covering the thick under-locks of the hair. */
  hairCoreMaterial: THREE.MeshPhysicalMaterial;
  /** A single twisted yarn strand. */
  yarnMaterial: THREE.MeshPhysicalMaterial;
  scleraMaterial: THREE.MeshPhysicalMaterial;
  irisMaterial: THREE.MeshPhysicalMaterial;
  /** Fine-gauge jersey knit of the sweater body. */
  sweaterMaterial: THREE.MeshPhysicalMaterial;
  /** Rib knit of the crew collar. */
  ribMaterial: THREE.MeshPhysicalMaterial;
  /** Felt appliqué lettering stitched on the chest. */
  betoShirtMaterial: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Deterministic pseudo-random generator.
 */
function createSeededRandom(seed = 1337) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  return { canvas, ctx };
}

/**
 * Runs `draw` once, plus once per edge the stroke's bounding box crosses, so
 * everything painted through it tiles seamlessly.
 */
function drawTiled(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
  draw: () => void
) {
  const shiftsX = [0];
  const shiftsY = [0];
  if (minX < 0) shiftsX.push(width);
  if (maxX > width) shiftsX.push(-width);
  if (minY < 0) shiftsY.push(height);
  if (maxY > height) shiftsY.push(-height);
  for (const sx of shiftsX) {
    for (const sy of shiftsY) {
      if (sx === 0 && sy === 0) {
        draw();
      } else {
        ctx.save();
        ctx.translate(sx, sy);
        draw();
        ctx.restore();
      }
    }
  }
}

/**
 * Reads the red channel of a canvas as a [0, 1] height field.
 */
function readHeightField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): Float32Array {
  const data = ctx.getImageData(0, 0, width, height).data;
  const field = new Float32Array(width * height);
  for (let i = 0; i < field.length; i++) {
    field[i] = data[i * 4] / 255;
  }
  return field;
}

/**
 * One wrap-around 3x3 box blur pass: softens pixel stair-stepping so fibres
 * read as round threads instead of hard-edged scratches.
 */
function blurHeightField(src: Float32Array, w: number, h: number): Float32Array {
  const out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) {
    const y0 = ((y - 1 + h) % h) * w;
    const y1 = y * w;
    const y2 = ((y + 1) % h) * w;
    for (let x = 0; x < w; x++) {
      const x0 = (x - 1 + w) % w;
      const x2 = (x + 1) % w;
      out[y1 + x] =
        (src[y0 + x0] + src[y0 + x] + src[y0 + x2] +
          src[y1 + x0] + src[y1 + x] * 2 + src[y1 + x2] +
          src[y2 + x0] + src[y2 + x] + src[y2 + x2]) /
        10;
    }
  }
  return out;
}

/**
 * Packs a tileable height field into a single "detail" texture:
 * RG = tangent-space normal XY, B = height. Keeping all three in one texture
 * means a fabric fragment costs one fetch per projection.
 */
function packDetailTexture(
  field: Float32Array,
  w: number,
  h: number,
  slope: number,
  anisotropy: number
): THREE.DataTexture {
  const data = new Uint8Array(w * h * 4);

  for (let y = 0; y < h; y++) {
    const up = ((y - 1 + h) % h) * w;
    const row = y * w;
    const down = ((y + 1) % h) * w;
    for (let x = 0; x < w; x++) {
      const l = x === 0 ? w - 1 : x - 1;
      const r = x === w - 1 ? 0 : x + 1;

      // Wrap-around Sobel.
      const dX =
        field[up + r] + 2 * field[row + r] + field[down + r] -
        (field[up + l] + 2 * field[row + l] + field[down + l]);
      const dY =
        field[down + l] + 2 * field[down + x] + field[down + r] -
        (field[up + l] + 2 * field[up + x] + field[up + r]);

      let nx = -dX * slope;
      let ny = -dY * slope;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      nx *= inv;
      ny *= inv;

      const height = field[row + x];
      const i = (row + x) * 4;
      data[i] = (nx * 0.5 + 0.5) * 255 + 0.5;
      data[i + 1] = (ny * 0.5 + 0.5) * 255 + 0.5;
      data[i + 2] = (height < 0 ? 0 : height > 1 ? 1 : height) * 255 + 0.5;
      data[i + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(
    data,
    w,
    h,
    THREE.RGBAFormat,
    THREE.UnsignedByteType
  );
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Tileable smooth noise in [-1, 1] (zero mean, unit-ish deviation): white noise
 * at `cells` resolution, blurred, then bilinearly stretched to `size`.
 */
function createSoftNoise(
  size: number,
  cells: number,
  blurPasses: number,
  rand: () => number
): Float32Array {
  let coarse: Float32Array = new Float32Array(cells * cells);
  for (let i = 0; i < coarse.length; i++) coarse[i] = rand();
  for (let pass = 0; pass < blurPasses; pass++) {
    coarse = blurHeightField(coarse, cells, cells);
  }

  let mean = 0;
  for (let i = 0; i < coarse.length; i++) mean += coarse[i];
  mean /= coarse.length;
  let variance = 0;
  for (let i = 0; i < coarse.length; i++) {
    variance += (coarse[i] - mean) * (coarse[i] - mean);
  }
  const inv = 1 / Math.max(1e-6, Math.sqrt(variance / coarse.length) * 2.2);

  const out = new Float32Array(size * size);
  const step = cells / size;
  for (let y = 0; y < size; y++) {
    const fy = y * step;
    const y0 = Math.floor(fy) % cells;
    const y1 = (y0 + 1) % cells;
    const ty = fy - Math.floor(fy);
    for (let x = 0; x < size; x++) {
      const fx = x * step;
      const x0 = Math.floor(fx) % cells;
      const x1 = (x0 + 1) % cells;
      const tx = fx - Math.floor(fx);
      const top = coarse[y0 * cells + x0] * (1 - tx) + coarse[y0 * cells + x1] * tx;
      const bottom = coarse[y1 * cells + x0] * (1 - tx) + coarse[y1 * cells + x1] * tx;
      out[y * size + x] = Math.max(-1, Math.min(1, (top * (1 - ty) + bottom * ty - mean) * inv));
    }
  }
  return out;
}

/**
 * Stamps one generation of fleece pills into `field` (keeping the tallest):
 * one soft dome per jittered grid cell, wrapping at the edges so it tiles.
 * `warp` drags the lookup around so no pill is a perfect circle.
 */
function stampPills(
  field: Float32Array,
  size: number,
  cells: number,
  gain: number,
  warpX: Float32Array,
  warpY: Float32Array,
  warp: number,
  rand: () => number
) {
  const cell = size / cells;
  const count = cells * cells;
  const centerX = new Float32Array(count);
  const centerY = new Float32Array(count);
  const invRadiusSq = new Float32Array(count);
  const peak = new Float32Array(count);

  for (let cy = 0; cy < cells; cy++) {
    for (let cx = 0; cx < cells; cx++) {
      const k = cy * cells + cx;
      centerX[k] = (cx + 0.5 + (rand() - 0.5) * 0.7) * cell;
      centerY[k] = (cy + 0.5 + (rand() - 0.5) * 0.7) * cell;
      const radius = cell * (0.47 + rand() * 0.17);
      invRadiusSq[k] = 1 / (radius * radius);
      peak[k] = (0.7 + rand() * 0.3) * gain;
    }
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const wx = x + warpX[i] * warp;
      const wy = y + warpY[i] * warp;
      const gx = Math.floor(wx / cell);
      const gy = Math.floor(wy / cell);
      let best = field[i];

      for (let oy = -1; oy <= 1; oy++) {
        const cyi = gy + oy;
        const wrapY = ((cyi % cells) + cells) % cells;
        const shiftY = (cyi - wrapY) * cell;
        for (let ox = -1; ox <= 1; ox++) {
          const cxi = gx + ox;
          const wrapX = ((cxi % cells) + cells) % cells;
          const k = wrapY * cells + wrapX;
          const dx = wx - (centerX[k] + (cxi - wrapX) * cell);
          const dy = wy - (centerY[k] + shiftY);
          const t = 1 - (dx * dx + dy * dy) * invRadiusSq[k];
          if (t > 0) {
            // t^1.5: a full crown that eases into the cloth instead of
            // meeting it at a hard bead-like rim.
            const h = t * Math.sqrt(t) * peak[k];
            if (h > best) best = h;
          }
        }
      }
      field[i] = best;
    }
  }
}

/**
 * Pilled Antron-style fleece, the Muppet skin: a dense carpet of soft fibre
 * pills with a second generation of smaller ones packed between them. The
 * pills are what make the cloth read as fleece from across the room; smooth
 * noise or stray strokes cannot stand in for them.
 */
function createPilledFleeceTexture(anisotropy: number): THREE.DataTexture {
  const size = 512;
  const rand = createSeededRandom(4021);

  const warpX = createSoftNoise(size, 64, 1, rand);
  const warpY = createSoftNoise(size, 64, 1, rand);
  const grain = createSoftNoise(size, 512, 1, rand);

  const pills = new Float32Array(size * size);
  stampPills(pills, size, 26, 1.0, warpX, warpY, 3.0, rand);
  stampPills(pills, size, 58, 0.5, warpX, warpY, 1.4, rand);

  const field = new Float32Array(size * size);
  for (let i = 0; i < field.length; i++) {
    // The fibre grain rides on the pills, so their crowns are fuzzy rather
    // than polished.
    field[i] = 0.1 + 0.82 * pills[i] + 0.05 * grain[i] * (0.35 + pills[i]);
  }
  return packDetailTexture(field, size, size, 1.0, anisotropy);
}

/**
 * Flat craft felt (mouth plate, tongue, eyebrows): matted fibres with no pile,
 * so it sits visibly flatter than the fleece around it.
 */
function createFeltSheetTexture(anisotropy: number): THREE.DataTexture {
  const size = 256;
  const rand = createSeededRandom(6113);
  const grain = createSoftNoise(size, 256, 1, rand);
  const mottle = createSoftNoise(size, 48, 1, rand);

  const { canvas, ctx } = createCanvas(size, size);
  ctx.fillStyle = 'rgb(128,128,128)';
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = 'round';

  const layFibers = (
    count: number,
    minValue: number,
    maxValue: number,
    alpha: number
  ) => {
    for (let i = 0; i < count; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const heading = rand() * Math.PI * 2;
      const len = 5 + rand() * 13;
      const bow = (rand() - 0.5) * len * 0.9;
      const ex = x + Math.cos(heading) * len;
      const ey = y + Math.sin(heading) * len;
      const cx = (x + ex) / 2 - Math.sin(heading) * bow;
      const cy = (y + ey) / 2 + Math.cos(heading) * bow;
      const value = Math.round(minValue + rand() * (maxValue - minValue));
      const width = 0.8 + rand() * 0.4;
      const pad = width + 2;

      ctx.strokeStyle = `rgba(${value},${value},${value},${alpha})`;
      ctx.lineWidth = width;
      drawTiled(
        ctx,
        size,
        size,
        Math.min(x, ex, cx) - pad,
        Math.min(y, ey, cy) - pad,
        Math.max(x, ex, cx) + pad,
        Math.max(y, ey, cy) + pad,
        () => {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(cx, cy, ex, ey);
          ctx.stroke();
        }
      );
    }
  };

  layFibers(2400, 34, 82, 0.3);
  layFibers(3200, 196, 255, 0.34);

  const fibers = blurHeightField(readHeightField(ctx, size, size), size, size);
  canvas.width = 0;

  const field = new Float32Array(size * size);
  for (let i = 0; i < field.length; i++) {
    field[i] =
      0.5 + 0.07 * mottle[i] + 0.05 * grain[i] + 0.6 * (fibers[i] - 128 / 255);
  }
  return packDetailTexture(field, size, size, 1.2, anisotropy);
}

/**
 * One strand of two-ply yarn, unwrapped: U runs once around the strand, V one
 * full twist along it. The plies show up as diagonal ridges.
 */
function createYarnTwistTexture(anisotropy: number): THREE.DataTexture {
  const size = 64;
  const rand = createSeededRandom(8842);
  const grain = createSoftNoise(size, 64, 1, rand);

  const field = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const ply = Math.abs(Math.sin(Math.PI * (u * 2 + v)));
      field[y * size + x] =
        0.2 + 0.66 * Math.pow(ply, 0.7) + 0.07 * grain[y * size + x];
    }
  }
  return packDetailTexture(field, size, size, 0.8, anisotropy);
}

/**
 * A hank of yarn laid side by side: `YARNS_PER_TILE` round, twisted strands
 * across U, running along V. Covers the thick under-locks so the mass of the
 * hair reads as bundled yarn, not as a solid shape.
 */
const YARNS_PER_TILE = 8;
function createYarnBundleTexture(anisotropy: number): THREE.DataTexture {
  const size = 256;
  const rand = createSeededRandom(9907);
  const grain = createSoftNoise(size, 256, 1, rand);

  const phase: number[] = [];
  const girth: number[] = [];
  for (let k = 0; k < YARNS_PER_TILE; k++) {
    phase.push(rand());
    girth.push(0.82 + rand() * 0.18);
  }

  const field = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    // Each strand wanders a little along its length (whole sine periods, so
    // the tile still wraps).
    const sway =
      0.016 * Math.sin(v * Math.PI * 2) + 0.009 * Math.sin(v * Math.PI * 6 + 1.3);
    for (let x = 0; x < size; x++) {
      const across = (((x / size + sway) % 1) + 1) % 1 * YARNS_PER_TILE;
      const k = Math.floor(across) % YARNS_PER_TILE;
      const fx = (across - Math.floor(across)) * 2 - 1;
      const round = Math.sqrt(Math.max(0, 1 - fx * fx)) * girth[k];
      const twist = k % 2 === 0 ? 1 : -1;
      const ply = Math.abs(
        Math.sin(Math.PI * (v * 10 + twist * fx * 0.55 + phase[k]))
      );
      field[y * size + x] =
        0.05 + round * (0.5 + 0.38 * Math.pow(ply, 0.7)) + 0.05 * grain[y * size + x];
    }
  }
  return packDetailTexture(field, size, size, 0.9, anisotropy);
}

/**
 * Stockinette / rib knit: columns of interlocking "V" stitches. `ribEvery`
 * recesses every n-th column to turn the jersey into a rib knit.
 */
function createKnitTexture(
  anisotropy: number,
  columns: number,
  rows: number,
  ribEvery: number,
  seed: number
): THREE.DataTexture {
  const size = 256;
  const rand = createSeededRandom(seed);
  const { canvas, ctx } = createCanvas(size, size);

  ctx.fillStyle = 'rgb(44,44,44)';
  ctx.fillRect(0, 0, size, size);
  ctx.lineCap = 'round';

  const cellW = size / columns;
  const cellH = size / rows;
  const yarn = cellW * 0.46;

  for (let pass = 0; pass < 2; pass++) {
    for (let r = -1; r <= rows; r++) {
      for (let c = 0; c < columns; c++) {
        const recessed = ribEvery > 0 && c % ribEvery === ribEvery - 1;
        const cx = (c + 0.5) * cellW;
        const top = r * cellH;
        const jitter = (rand() - 0.5) * cellW * 0.06;
        // Each stitch is two yarn legs meeting at the bottom of the "V" and
        // overlapping the row below, which is what locks the rows together.
        const legs: Array<[number, number, number, number]> = [
          [cx - cellW * 0.4 + jitter, top - cellH * 0.1, cx - cellW * 0.03, top + cellH * 1.16],
          [cx + cellW * 0.4 + jitter, top - cellH * 0.1, cx + cellW * 0.03, top + cellH * 1.16],
        ];
        const lift = recessed ? 0.56 : 1;

        for (const [x0, y0, x1, y1] of legs) {
          if (pass === 0) {
            // Round yarn body.
            const base = Math.round((150 + rand() * 22) * lift);
            ctx.strokeStyle = `rgb(${base},${base},${base})`;
            ctx.lineWidth = yarn;
          } else {
            // Bright ridge along the crown of the yarn.
            const ridge = Math.round((232 + rand() * 20) * lift);
            ctx.strokeStyle = `rgba(${ridge},${ridge},${ridge},0.85)`;
            ctx.lineWidth = yarn * 0.4;
          }
          drawTiled(
            ctx,
            size,
            size,
            Math.min(x0, x1) - yarn,
            y0 - yarn,
            Math.max(x0, x1) + yarn,
            y1 + yarn,
            () => {
              ctx.beginPath();
              ctx.moveTo(x0, y0);
              ctx.lineTo(x1, y1);
              ctx.stroke();
            }
          );
        }
      }
    }
  }

  // Loose surface fluff so the knit does not look machine-perfect.
  for (let i = 0; i < 1500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const heading = rand() * Math.PI * 2;
    const len = 2 + rand() * 6;
    const value = Math.round(120 + rand() * 120);
    ctx.strokeStyle = `rgba(${value},${value},${value},0.2)`;
    ctx.lineWidth = 0.7 + rand() * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(heading) * len, y + Math.sin(heading) * len);
    ctx.stroke();
  }

  const field = blurHeightField(readHeightField(ctx, size, size), size, size);
  canvas.width = 0;
  return packDetailTexture(field, size, size, 0.85, anisotropy);
}

/**
 * Puppet pupil, drawn as a flat disc and projected straight onto the eye cap:
 * a matte black felt circle with a dark-brown rim and a small painted-on
 * highlight, the way a puppet builder finishes an eye.
 */
function createPuppetPupilTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size);
  const c = size / 2;
  const R = size * 0.5;

  ctx.fillStyle = '#0a0606';
  ctx.fillRect(0, 0, size, size);

  // Warm rim: reads as black from across the page, as brown up close.
  const rim = ctx.createRadialGradient(c, c, R * 0.62, c, c, R);
  rim.addColorStop(0, '#0a0606');
  rim.addColorStop(0.55, '#2c140a');
  rim.addColorStop(0.9, '#3f1d0d');
  rim.addColorStop(1, '#170a05');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(c, c, R, 0, Math.PI * 2);
  ctx.fill();

  // Painted highlight, up and to the key-light side.
  const dot = ctx.createRadialGradient(
    c - R * 0.36,
    c - R * 0.4,
    0,
    c - R * 0.36,
    c - R * 0.4,
    R * 0.2
  );
  dot.addColorStop(0, 'rgba(255, 252, 246, 1)');
  dot.addColorStop(0.72, 'rgba(255, 252, 246, 0.96)');
  dot.addColorStop(1, 'rgba(255, 252, 246, 0)');
  ctx.fillStyle = dot;
  ctx.beginPath();
  ctx.arc(c - R * 0.36, c - R * 0.4, R * 0.2, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

/**
 * Felt appliqué "BETO" lettering: cream felt letters with a stitched edge and
 * a soft contact shadow baked into the alpha so they sit on the sweater.
 */
function createBetoShirtTextures(anisotropy: number) {
  const width = 1024;
  const height = 512;
  const rand = createSeededRandom(2026);
  const fontSpec = '900 238px "Inter", "Arial Black", "Helvetica Neue", sans-serif';

  const { canvas: albedoCanvas, ctx: aCtx } = createCanvas(width, height);
  const { canvas: heightCanvas, ctx: hCtx } = createCanvas(width, height);

  const setup = (ctx: CanvasRenderingContext2D) => {
    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
  };

  aCtx.clearRect(0, 0, width, height);
  setup(aCtx);

  // Contact shadow the letters cast on the knit.
  aCtx.save();
  aCtx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  aCtx.shadowBlur = 22;
  aCtx.shadowOffsetY = 7;
  aCtx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  aCtx.fillText('BETO', width / 2, height * 0.5);
  aCtx.restore();

  // Felt letter body, slightly fattened so the edges are soft.
  aCtx.fillStyle = '#f3ede4';
  aCtx.strokeStyle = '#f3ede4';
  aCtx.lineWidth = 9;
  aCtx.strokeText('BETO', width / 2, height * 0.5);
  aCtx.fillText('BETO', width / 2, height * 0.5);

  // Felt fibre mottling, clipped to the letters.
  aCtx.save();
  aCtx.globalCompositeOperation = 'source-atop';
  aCtx.lineCap = 'round';
  for (let i = 0; i < 9000; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 6 + rand() * 18;
    const heading = rand() * Math.PI * 2;
    aCtx.strokeStyle =
      rand() > 0.5 ? 'rgba(255, 255, 255, 0.34)' : 'rgba(196, 184, 170, 0.3)';
    aCtx.lineWidth = 1 + rand() * 1.2;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x + Math.cos(heading) * len, y + Math.sin(heading) * len);
    aCtx.stroke();
  }
  // Shaded rim so the felt has visible thickness.
  aCtx.strokeStyle = 'rgba(120, 104, 92, 0.42)';
  aCtx.lineWidth = 7;
  aCtx.strokeText('BETO', width / 2, height * 0.5);
  aCtx.restore();

  // Running stitch just inside the edge.
  aCtx.save();
  aCtx.globalCompositeOperation = 'source-atop';
  aCtx.setLineDash([11, 9]);
  aCtx.strokeStyle = 'rgba(150, 132, 118, 0.6)';
  aCtx.lineWidth = 2.4;
  aCtx.strokeText('BETO', width / 2, height * 0.5);
  aCtx.restore();

  hCtx.fillStyle = 'rgb(110, 110, 110)';
  hCtx.fillRect(0, 0, width, height);
  setup(hCtx);
  hCtx.strokeStyle = 'rgb(176, 176, 176)';
  hCtx.lineWidth = 16;
  hCtx.strokeText('BETO', width / 2, height * 0.5);
  hCtx.fillStyle = 'rgb(238, 238, 238)';
  hCtx.fillText('BETO', width / 2, height * 0.5);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = anisotropy;

  let field = readHeightField(hCtx, width, height);
  field = blurHeightField(blurHeightField(field, width, height), width, height);

  // A regular tangent-space normal map so the built-in normalMap slot works.
  const data = new Uint8Array(width * height * 4);
  const at = (x: number, y: number) =>
    field[Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x))];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let nx = -(at(x + 1, y) - at(x - 1, y)) * 3.4;
      let ny = (at(x, y + 1) - at(x, y - 1)) * 3.4;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      nx *= inv;
      ny *= inv;
      const i = ((height - 1 - y) * width + x) * 4;
      data[i] = Math.round((nx * 0.5 + 0.5) * 255);
      data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[i + 2] = Math.round(inv * 127.5 + 127.5);
      data[i + 3] = 255;
    }
  }
  const normalMap = new THREE.DataTexture(
    data,
    width,
    height,
    THREE.RGBAFormat,
    THREE.UnsignedByteType
  );
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.generateMipmaps = true;
  normalMap.anisotropy = anisotropy;
  normalMap.needsUpdate = true;

  // Only the canvas is needed for the bake.
  heightCanvas.width = 0;

  return { albedoMap, normalMap };
}

export interface FabricOptions {
  /** `triplanar` projects in rest-pose object space; `uv` follows the mesh UVs. */
  mapping: 'triplanar' | 'uv';
  detailMap: THREE.Texture;
  /** Triplanar: detail tiles per object unit. */
  scale?: number;
  /** Triplanar: frequency multiplier of the second, finer octave. */
  microScale?: number;
  /** Triplanar: how much the finer octave contributes to height and to relief. */
  microHeight?: number;
  microRelief?: number;
  /** UV: detail tiles across U and V. */
  repeat?: THREE.Vector2;
  normalStrength: number;
  /** Albedo swing between fibre crowns and the gaps between them. */
  albedoContrast: number;
  /** Tint blended onto the most raised fibres (heathered yarn). */
  heatherTint?: THREE.Color;
  heatherAmount?: number;
  /** Lit-edge brightening from fibres standing off the surface. */
  rimStrength?: number;
  rimPower?: number;
  rimTint?: THREE.Color;
  /**
   * Diffuse wrap. Cloth scatters light through its pile, so its terminator is
   * soft; without this the fibre relief breaks into hard black speckles
   * wherever the light rakes across it.
   */
  wrap?: number;
  /**
   * Pile relief. The material is drawn as `layers` stacked copies of the
   * surface (an InstancedMesh), each pushed further out and kept only where
   * the pile is at least that tall, so the pills physically stand off the
   * cloth: they shift with the view and break up the silhouette. Geometry
   * needs a per-vertex `fuzz` attribute (0 = no relief).
   */
  shell?: { height: number; layers: number };
}

/** Height-field values the pile detail map uses for bare cloth and pill crowns. */
const PILE_GAP_LEVEL = 0.1;
const PILE_CROWN_LEVEL = 0.86;

const FABRIC_PARS_VERTEX = /* glsl */ `
varying vec3 vFabricPos;
varying vec3 vFabricNormal;
varying vec2 vFabricUv;
#ifdef FABRIC_SHELL
  uniform vec2 uFabricShell; // x: pile height, y: layer count
  attribute float fuzz;
  varying float vFabricShellT;
#endif
`;

const FABRIC_VERTEX = /* glsl */ `
// Rest-pose attributes: the weave must stay glued to the cloth while the
// morph targets move it, so neither the morphed position nor normal is used.
vFabricPos = position;
vFabricNormal = normal;
vFabricUv = uv;
`;

const FABRIC_SHELL_VERTEX = /* glsl */ `
#ifdef FABRIC_SHELL
  // Instance 0 is the outermost layer, so the layers under it are rejected by
  // the depth test before they are shaded.
  vFabricShellT = 1.0 - float( gl_InstanceID ) / uFabricShell.y;
  transformed += normalize( objectNormal ) * ( uFabricShell.x * vFabricShellT * fuzz );
#endif
`;

const FABRIC_PARS_FRAGMENT = /* glsl */ `
varying vec3 vFabricPos;
varying vec3 vFabricNormal;
varying vec2 vFabricUv;
uniform sampler2D uFabricMap;
uniform vec4 uFabricParams; // x: scale, y: micro multiplier, z: normal strength, w: albedo contrast
uniform vec2 uFabricMicro; // x: height mix, y: relief mix
uniform vec2 uFabricLevels; // x: bare cloth height, y: pile crown height
uniform vec2 uFabricRepeat;
uniform vec4 uFabricHeather; // rgb: tint, a: amount
uniform vec4 uFabricRim; // rgb: tint, a: strength
uniform float uFabricRimPower;
uniform float uFabricWrap;
#ifdef FABRIC_SHELL
  varying float vFabricShellT;
#endif

#ifdef FABRIC_TRIPLANAR

  uniform mat3 normalMatrix;

  // One fetch per axis; returns the blended height and the object-space
  // tangent-plane slope (UDN blend), which is all a shallow relief needs.
  void fabricSample( in vec3 p, in vec3 w, out float h, out vec3 d ) {
    vec3 sx = texture2D( uFabricMap, p.zy ).rgb;
    vec3 sy = texture2D( uFabricMap, p.xz ).rgb;
    vec3 sz = texture2D( uFabricMap, p.xy ).rgb;
    h = dot( w, vec3( sx.b, sy.b, sz.b ) );
    vec2 gx = sx.rg * 2.0 - 1.0;
    vec2 gy = sy.rg * 2.0 - 1.0;
    vec2 gz = sz.rg * 2.0 - 1.0;
    d = w.x * vec3( 0.0, gx.y, gx.x )
      + w.y * vec3( gy.x, 0.0, gy.y )
      + w.z * vec3( gz.x, gz.y, 0.0 );
  }

#else

  mat3 fabricTangentFrame( vec3 eyePos, vec3 surfNorm, vec2 uv ) {
    vec3 q0 = dFdx( eyePos );
    vec3 q1 = dFdy( eyePos );
    vec2 st0 = dFdx( uv );
    vec2 st1 = dFdy( uv );
    vec3 q1perp = cross( q1, surfNorm );
    vec3 q0perp = cross( surfNorm, q0 );
    vec3 T = q1perp * st0.x + q0perp * st1.x;
    vec3 B = q1perp * st0.y + q0perp * st1.y;
    float det = max( dot( T, T ), dot( B, B ) );
    float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
    return mat3( T * scale, B * scale, surfNorm );
  }

#endif
`;

const FABRIC_COLOR_FRAGMENT = /* glsl */ `
float fabricH = 0.5;
#ifdef FABRIC_TRIPLANAR

  // A tight blend zone: where two projections overlap, their pills ghost.
  vec3 fabricN = normalize( vFabricNormal );
  vec3 fabricW = pow( abs( fabricN ), vec3( 8.0 ) );
  fabricW /= max( fabricW.x + fabricW.y + fabricW.z, 1e-4 );
  float fabricH1;
  vec3 fabricD1;
  fabricSample( vFabricPos * uFabricParams.x, fabricW, fabricH1, fabricD1 );
  float fabricH2;
  vec3 fabricD2;
  fabricSample(
    vFabricPos * ( uFabricParams.x * uFabricParams.y ) + vec3( 0.37, 0.11, 0.73 ),
    fabricW, fabricH2, fabricD2
  );
  fabricH = mix( fabricH1, fabricH2, uFabricMicro.x );
  vec3 fabricD = fabricD1 + fabricD2 * uFabricMicro.y;

#else

  vec2 fabricUv = vFabricUv * uFabricRepeat;
  vec3 fabricS = texture2D( uFabricMap, fabricUv ).rgb;
  fabricH = fabricS.b;
  vec2 fabricG = fabricS.rg * 2.0 - 1.0;

#endif

#ifdef FABRIC_SHELL
  // A relief layer only exists where the pile is at least that tall. The cut
  // is handed to alpha-to-coverage, so pill edges get the same multisampling
  // as real geometry instead of a hard stair-stepped discard.
  float fabricElev = ( fabricH - uFabricLevels.x ) / ( uFabricLevels.y - uFabricLevels.x );
  float fabricCover = clamp( ( fabricElev - vFabricShellT ) / max( fwidth( fabricElev ), 1e-4 ) + 0.5, 0.0, 1.0 );
  if ( fabricCover <= 0.0 ) discard;
  diffuseColor.a = fabricCover;
#endif

// Fibre crowns catch light, the gaps between them sit in their own shadow.
diffuseColor.rgb *= max( 0.0, 1.0 + ( fabricH - 0.46 ) * uFabricParams.w );
diffuseColor.rgb = mix(
  diffuseColor.rgb,
  diffuseColor.rgb * uFabricHeather.rgb,
  smoothstep( 0.56, 0.84, fabricH ) * uFabricHeather.a
);
`;

const FABRIC_NORMAL_FRAGMENT = /* glsl */ `
#ifdef FABRIC_TRIPLANAR

  normal = normalize( normal + normalMatrix * fabricD * uFabricParams.z );

#else

  mat3 fabricTbn = fabricTangentFrame( - vViewPosition, normal, fabricUv );
  normal = normalize( fabricTbn * vec3( fabricG * uFabricParams.z, 1.0 ) );

#endif
`;

const FABRIC_LIGHTING_PARS_FRAGMENT = /* glsl */ `
// Physical lobes as usual, plus the light a fibre pile scatters around the
// terminator (wrapped diffuse minus the plain Lambert term already added).
void RE_Direct_Fabric( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  float fabricNdl = dot( geometryNormal, directLight.direction );
  float fabricWrapped = saturate( ( fabricNdl + uFabricWrap ) / ( 1.0 + uFabricWrap ) );
  float fabricScatter = max( 0.0, fabricWrapped - saturate( fabricNdl ) );
  reflectedLight.directDiffuse += directLight.color * fabricScatter * BRDF_Lambert( material.diffuseContribution );
}
#undef RE_Direct
#define RE_Direct RE_Direct_Fabric
`;

const FABRIC_RIM_FRAGMENT = /* glsl */ `
// Loose fibres standing off the cloth scatter light back toward the viewer at
// grazing angles. Scaled by the diffuse light already arriving, so shadowed
// cloth stays dark instead of glowing.
float fabricNdv = saturate( dot( normal, normalize( vViewPosition ) ) );
float fabricRim = pow( 1.0 - fabricNdv, uFabricRimPower ) * uFabricRim.a;
outgoingLight += totalDiffuse * uFabricRim.rgb * fabricRim;
`;

/**
 * Turns a physical material into cloth: relief and albedo detail from a
 * packed detail map, a soft scattered terminator, and a lit-edge fuzz term on
 * top of the physical sheen lobe.
 */
function applyFabricShader(
  material: THREE.MeshPhysicalMaterial,
  options: FabricOptions
) {
  const uniforms = {
    uFabricMap: { value: options.detailMap },
    uFabricParams: {
      value: new THREE.Vector4(
        options.scale ?? 1,
        options.microScale ?? 3,
        options.normalStrength,
        options.albedoContrast
      ),
    },
    uFabricMicro: {
      value: new THREE.Vector2(
        options.microHeight ?? 0.4,
        options.microRelief ?? 0.45
      ),
    },
    uFabricLevels: {
      value: new THREE.Vector2(PILE_GAP_LEVEL, PILE_CROWN_LEVEL),
    },
    uFabricShell: {
      value: new THREE.Vector2(
        options.shell?.height ?? 0,
        options.shell?.layers ?? 1
      ),
    },
    uFabricRepeat: { value: options.repeat ?? new THREE.Vector2(1, 1) },
    uFabricHeather: {
      value: new THREE.Vector4(
        options.heatherTint?.r ?? 1,
        options.heatherTint?.g ?? 1,
        options.heatherTint?.b ?? 1,
        options.heatherAmount ?? 0
      ),
    },
    uFabricRim: {
      value: new THREE.Vector4(
        options.rimTint?.r ?? 1,
        options.rimTint?.g ?? 1,
        options.rimTint?.b ?? 1,
        options.rimStrength ?? 0
      ),
    },
    uFabricRimPower: { value: options.rimPower ?? 3 },
    uFabricWrap: { value: options.wrap ?? 0.3 },
  };

  // Exposed so the look can be tuned live without recompiling the program.
  material.userData.fabricUniforms = uniforms;

  material.defines = { ...material.defines };
  if (options.mapping === 'triplanar') {
    material.defines.FABRIC_TRIPLANAR = '';
  }
  if (options.shell) {
    material.defines.FABRIC_SHELL = '';
    // Leaves fractional alpha in the buffer; `createAlphaSeal` repairs it.
    material.alphaToCoverage = true;
  }

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${FABRIC_PARS_VERTEX}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n${FABRIC_VERTEX}`
      )
      .replace(
        '#include <morphtarget_vertex>',
        `#include <morphtarget_vertex>\n${FABRIC_SHELL_VERTEX}`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FABRIC_PARS_FRAGMENT}`)
      .replace(
        '#include <lights_physical_pars_fragment>',
        `#include <lights_physical_pars_fragment>\n${FABRIC_LIGHTING_PARS_FRAGMENT}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\n${FABRIC_COLOR_FRAGMENT}`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>\n${FABRIC_NORMAL_FRAGMENT}`
      )
      .replace(
        '#include <opaque_fragment>',
        `${FABRIC_RIM_FRAGMENT}\n#include <opaque_fragment>`
      );
  };
  material.needsUpdate = true;
}

/**
 * The pile relief is antialiased with alpha-to-coverage, which leaves
 * fractional alpha in the drawing buffer along every pill edge. On a
 * transparent canvas that would let the page bleed through the puppet. This
 * full-screen pass runs last and sets alpha back to 1 on every sample that has
 * geometry behind it; colour, depth and empty background are left untouched,
 * so the multisample resolve still produces a correctly antialiased outline.
 */
export function createAlphaSeal(): { mesh: THREE.Mesh; dispose: () => void } {
  const geometry = new THREE.BufferGeometry();
  // One oversized triangle covering the viewport.
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)
  );

  const material = new THREE.ShaderMaterial({
    // Just in front of the far plane: the Greater depth test then passes
    // exactly where something was drawn.
    vertexShader: 'void main() { gl_Position = vec4( position.xy, 0.999999, 1.0 ); }',
    fragmentShader: 'void main() { gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 ); }',
    depthTest: true,
    depthWrite: false,
    depthFunc: THREE.GreaterDepth,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    // Keep the colour that is there, replace only alpha.
    blendSrc: THREE.ZeroFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.ZeroFactor,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1000;
  mesh.raycast = () => {};

  return {
    mesh,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

/**
 * Builds the puppet's material set: pilled fleece, craft felt, twisted yarn,
 * jersey knit and plastic eyes.
 */
export function createFeltMaterialLibrary(
  renderer: THREE.WebGLRenderer
): FeltMaterialLibrary {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const anisotropy = renderer.capabilities.getMaxAnisotropy();

  const pilledFleece = track(createPilledFleeceTexture(anisotropy));
  const feltSheet = track(createFeltSheetTexture(anisotropy));
  const yarnTwist = track(createYarnTwistTexture(anisotropy));
  const yarnBundle = track(createYarnBundleTexture(anisotropy));
  const jerseyKnit = track(createKnitTexture(anisotropy, 16, 12, 0, 9103));
  const ribKnit = track(createKnitTexture(anisotropy, 16, 12, 2, 5177));
  const pupilMap = track(createPuppetPupilTexture(anisotropy));
  const { albedoMap: betoAlbedoMap, normalMap: betoNormalMap } =
    createBetoShirtTextures(anisotropy);
  track(betoAlbedoMap);
  track(betoNormalMap);

  // 1. Pilled fleece. Albedo comes from vertex colours, so one material covers
  // skin, nose, lids, ears and lips. The shell variant draws the pile relief.
  const createFleece = (shell?: FabricOptions['shell']) => {
    const material = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness: 1.0,
        metalness: 0.0,
        specularIntensity: 0.1,
        sheen: 0.8,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color('#ffc9a0'),
        envMapIntensity: 0.06,
      })
    );
    applyFabricShader(material, {
      mapping: 'triplanar',
      detailMap: pilledFleece,
      scale: 1.35,
      microScale: 2.7,
      microHeight: 0.26,
      microRelief: 0.4,
      normalStrength: 0.9,
      albedoContrast: 1.25,
      wrap: 0.45,
      heatherTint: new THREE.Color('#fff2e0'),
      heatherAmount: 0.22,
      rimStrength: 0.6,
      rimPower: 2.6,
      rimTint: new THREE.Color('#ffd9c0'),
      shell,
    });
    return material;
  };
  const skinMaterial = createFleece();
  const skinShellMaterial = createFleece({
    height: PILE_SHELL_HEIGHT,
    layers: PILE_SHELL_LAYERS,
  });

  // 2. Flat craft felt: eyebrows.
  const feltMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 1.0,
      metalness: 0.0,
      specularIntensity: 0.08,
      sheen: 0.35,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#8a7068'),
      envMapIntensity: 0.06,
    })
  );
  applyFabricShader(feltMaterial, {
    mapping: 'triplanar',
    detailMap: feltSheet,
    scale: 2.4,
    microScale: 2.6,
    microHeight: 0.4,
    microRelief: 0.5,
    normalStrength: 0.5,
    albedoContrast: 0.7,
    wrap: 0.4,
    rimStrength: 0.35,
    rimPower: 3.0,
  });

  // The mouth's felt opens with the jaw, so its weave follows the mesh UVs:
  // projected from the rest pose it would smear as the plates swing apart.
  const mouthMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 1.0,
      metalness: 0.0,
      specularIntensity: 0.08,
      sheen: 0.3,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#9a5a5a'),
      envMapIntensity: 0.06,
    })
  );
  applyFabricShader(mouthMaterial, {
    mapping: 'uv',
    detailMap: feltSheet,
    repeat: new THREE.Vector2(4.2, 4.2),
    normalStrength: 0.55,
    albedoContrast: 0.7,
    wrap: 0.4,
    rimStrength: 0.2,
    rimPower: 3.0,
  });

  // 3. Yarn hair: bundled yarn for the under-locks, single twisted strands on
  // top of them.
  const createYarn = (detailMap: THREE.Texture) => {
    const material = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness: 0.72,
        metalness: 0.0,
        specularIntensity: 0.44,
        sheen: 0.45,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color('#57524f'),
        envMapIntensity: 0.1,
      })
    );
    applyFabricShader(material, {
      mapping: 'uv',
      detailMap,
      normalStrength: 1.35,
      albedoContrast: 1.25,
      wrap: 0.3,
      rimStrength: 0.45,
      rimPower: 3.2,
      rimTint: new THREE.Color('#d6cfcb'),
    });
    return material;
  };
  const hairCoreMaterial = createYarn(yarnBundle);
  const yarnMaterial = createYarn(yarnTwist);

  // 4. Eyes: satin plastic whites, matte felt pupils.
  const scleraMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f7f4ee'),
      roughness: 0.4,
      metalness: 0.0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.55,
    })
  );

  const irisMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: pupilMap,
      roughness: 0.72,
      metalness: 0.0,
      envMapIntensity: 0.2,
    })
  );

  // 5. Black sweater: jersey body and rib-knit collar.
  const knitSheen = new THREE.Color('#40383e');
  const sweaterMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.96,
      metalness: 0.0,
      specularIntensity: 0.2,
      sheen: 0.6,
      sheenRoughness: 0.55,
      sheenColor: knitSheen,
      envMapIntensity: 0.3,
    })
  );
  applyFabricShader(sweaterMaterial, {
    mapping: 'uv',
    detailMap: jerseyKnit,
    normalStrength: 1.5,
    albedoContrast: 2.3,
    wrap: 0.3,
    rimStrength: 0.9,
    rimPower: 3.0,
    rimTint: new THREE.Color('#cfc0c6'),
  });

  const ribMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.96,
      metalness: 0.0,
      specularIntensity: 0.2,
      sheen: 0.6,
      sheenRoughness: 0.55,
      sheenColor: knitSheen,
      envMapIntensity: 0.3,
    })
  );
  applyFabricShader(ribMaterial, {
    mapping: 'uv',
    detailMap: ribKnit,
    normalStrength: 1.7,
    albedoContrast: 2.3,
    wrap: 0.3,
    rimStrength: 0.9,
    rimPower: 3.0,
    rimTint: new THREE.Color('#cfc0c6'),
  });

  // 6. Felt appliqué lettering.
  const betoShirtMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: betoAlbedoMap,
      normalMap: betoNormalMap,
      normalScale: new THREE.Vector2(0.9, 0.9),
      transparent: true,
      alphaTest: 0.02,
      depthWrite: false,
      roughness: 1.0,
      metalness: 0.0,
      specularIntensity: 0.15,
      sheen: 0.5,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#fff4e6'),
      envMapIntensity: 0.3,
    })
  );

  return {
    skinMaterial,
    skinShellMaterial,
    feltMaterial,
    mouthMaterial,
    hairCoreMaterial,
    yarnMaterial,
    scleraMaterial,
    irisMaterial,
    sweaterMaterial,
    ribMaterial,
    betoShirtMaterial,
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
