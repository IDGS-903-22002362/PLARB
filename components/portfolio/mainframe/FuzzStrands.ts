import * as THREE from 'three';

export interface FuzzOptions {
  /** Number of loose fibres scattered over the source surface. */
  count: number;
  lengthMin: number;
  lengthMax: number;
  /** Fibre thickness at the root, in object units. */
  width: number;
  /** Sideways bow as a fraction of the fibre length. */
  curl?: number;
  /** Gravity sag as a fraction of the fibre length. */
  droop?: number;
  /** 0..1: how strongly fibres lean along the geometry's `flow` attribute. */
  flow?: number;
  /** Visibility ramp over `1 - |n.v|`: fibres only show toward the silhouette. */
  rimStart?: number;
  rimEnd?: number;
  tint?: THREE.Color;
  /** Fibre colour. Defaults to the source mesh vertex colours. */
  color?: THREE.Color;
  /** 0..1: how far the fibre colour moves from the vertex colour to `color`. */
  colorMix?: number;
  /** Diffuse wrap: 0 is a hard Lambert terminator, 1 lights the whole fibre. */
  wrap?: number;
  brightness?: number;
  opacity?: number;
  /** Extra glow when a light sits behind the fibre (thin fibres transmit). */
  backlight?: number;
  /** Flat ambient standing in for the environment map the fibres do not sample. */
  ambient?: number;
  seed?: number;
  /** Per-vertex [0, 1] attribute masking where fibres may grow. */
  densityAttribute?: string;
}

export interface FuzzLayer {
  mesh: THREE.Mesh;
  dispose: () => void;
}

const STRIP_SEGMENTS = 3;

const FUZZ_VERTEX = /* glsl */ `
#include <common>
#include <lights_pars_begin>

attribute vec3 iRoot;
attribute vec3 iNormal;
attribute vec3 iColor;
attribute vec4 iRand;
attribute vec3 iFlow;
#ifdef FUZZ_MORPH
  attribute vec3 iMorph0;
  attribute vec3 iMorph1;
  uniform vec2 uMorph;
#endif

uniform vec2 uLength;
uniform float uWidth;
uniform float uCurl;
uniform float uDroop;
uniform float uFlow;
uniform vec2 uRim;
uniform vec3 uTint;
uniform float uBrightness;
uniform float uOpacity;
uniform float uBacklight;
uniform float uAmbient;
uniform float uWrap;
uniform vec4 uColor;
uniform float uPixel;

varying vec3 vFuzzColor;
varying float vFuzzAlpha;
varying float vFuzzSide;

void main() {
  float side = position.x;
  float t = position.y;

  vec3 root = iRoot;
  #ifdef FUZZ_MORPH
    root += iMorph0 * uMorph.x + iMorph1 * uMorph.y;
  #endif

  vec3 n = normalize( iNormal );
  vec3 helper = abs( n.y ) < 0.92 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
  vec3 tx = normalize( cross( helper, n ) );
  vec3 ty = cross( n, tx );
  float heading = iRand.x * 6.2831853;
  vec3 bend = tx * cos( heading ) + ty * sin( heading );
  bend = normalize( mix( bend, iFlow, uFlow ) + n * 0.0001 );

  // Most fibres are short; a few strays run long.
  float len = mix( uLength.x, uLength.y, iRand.y * iRand.y );
  float curl = uCurl * ( 0.45 + iRand.z );
  vec3 sag = vec3( 0.0, - uDroop, 0.0 );

  // Quadratic curve: straight off the surface, then bowing sideways and down.
  vec3 p = root + n * ( len * t ) + ( bend * curl + sag ) * ( len * t * t );
  vec3 dp = n * len + ( bend * curl + sag ) * ( 2.0 * len * t );

  vec4 mv = modelViewMatrix * vec4( p, 1.0 );
  vec3 tangentV = normalize( ( modelViewMatrix * vec4( dp, 0.0 ) ).xyz );
  vec3 toEye = normalize( - mv.xyz );
  vec3 sideV = cross( tangentV, toEye );
  float sideLen = length( sideV );
  sideV = sideLen > 1e-4 ? sideV / sideLen : vec3( 1.0, 0.0, 0.0 );

  // Never let a fibre go thinner than about a pixel: hold the width and fade
  // the alpha instead, which keeps the fuzz stable instead of shimmering.
  float modelScale = length( modelViewMatrix[ 0 ].xyz );
  float trueWidth = uWidth * modelScale * ( 0.6 + 0.8 * iRand.w ) * ( 1.0 - 0.78 * t );
  float minWidth = 1.15 * uPixel * max( - mv.z, 0.001 );
  float width = max( trueWidth, minWidth );
  float coverage = clamp( trueWidth / width, 0.0, 1.0 );
  mv.xyz += sideV * ( side * width * 0.5 );

  vec3 nV = normalize( normalMatrix * n );
  vec3 rootV = ( modelViewMatrix * vec4( root, 1.0 ) ).xyz;
  vec3 eyeV = normalize( - rootV );
  float ndv = abs( dot( nV, eyeV ) );
  float rim = smoothstep( uRim.x, uRim.y, 1.0 - ndv );

  // Fibres are lit like the cloth they grow from, but wrapped: a loose thread
  // has no hard terminator.
  vec3 irradiance = ambientLightColor + vec3( uAmbient );
  vec3 glow = vec3( 0.0 );
  IncidentLight light;

  #if NUM_HEMI_LIGHTS > 0
    for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
      irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], nV );
    }
  #endif

  #if NUM_DIR_LIGHTS > 0
    for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
      getDirectionalLightInfo( directionalLights[ i ], light );
      irradiance += light.color * clamp( ( dot( nV, light.direction ) + uWrap ) / ( 1.0 + uWrap ), 0.0, 1.0 );
      glow += light.color * pow( clamp( dot( - eyeV, light.direction ), 0.0, 1.0 ), 3.0 );
    }
  #endif

  #if NUM_SPOT_LIGHTS > 0
    for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
      getSpotLightInfo( spotLights[ i ], rootV, light );
      irradiance += light.color * clamp( ( dot( nV, light.direction ) + uWrap ) / ( 1.0 + uWrap ), 0.0, 1.0 );
      glow += light.color * pow( clamp( dot( - eyeV, light.direction ), 0.0, 1.0 ), 3.0 );
    }
  #endif

  vec3 albedo = mix( iColor, uColor.rgb, uColor.a ) * uTint;
  vFuzzColor = albedo * ( irradiance + glow * uBacklight ) * RECIPROCAL_PI
    * uBrightness * mix( 0.82, 1.12, t );

  // Roots melt into the cloth, tips feather out.
  float along = smoothstep( 0.0, 0.14, t ) * ( 1.0 - smoothstep( 0.55, 1.0, t ) );
  vFuzzAlpha = rim * coverage * along * uOpacity;
  vFuzzSide = side;

  // Fibres facing the camera contribute nothing: collapse them so they cost
  // no fill.
  if ( rim <= 0.001 ) {
    mv.xyz = vec3( 0.0, 0.0, 1.0 );
  }

  gl_Position = projectionMatrix * mv;
}
`;

const FUZZ_FRAGMENT = /* glsl */ `
varying vec3 vFuzzColor;
varying float vFuzzAlpha;
varying float vFuzzSide;

void main() {
  float edge = 1.0 - smoothstep( 0.3, 1.0, abs( vFuzzSide ) );
  float alpha = vFuzzAlpha * edge;
  if ( alpha < 0.004 ) discard;

  gl_FragColor = vec4( vFuzzColor, alpha );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <premultiplied_alpha_fragment>
}
`;

function createSeededRandom(seed: number) {
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Grows a halo of loose fibres over a mesh: each one is a camera-facing ribbon
 * a pixel or so wide. This is what stops fleece and wool from having a hard
 * CG edge - real felt is only ever seen through a fringe of stray threads.
 *
 * The layer is parented to `source`, shares its morph influences, and renders
 * in one instanced draw call.
 */
export function createFuzzStrands(
  source: THREE.Mesh,
  options: FuzzOptions
): FuzzLayer | null {
  const geometry = source.geometry;
  const posAttr = geometry.getAttribute('position');
  const normalAttr = geometry.getAttribute('normal');
  if (!posAttr || !normalAttr || options.count <= 0) return null;

  const colorAttr = geometry.getAttribute('color');
  const flowAttr = geometry.getAttribute('flow');
  const densityAttr = options.densityAttribute
    ? geometry.getAttribute(options.densityAttribute)
    : undefined;
  const morphs = geometry.morphAttributes.position;
  const hasMorph = !!morphs && morphs.length >= 2;
  const index = geometry.getIndex();
  const triCount = index ? index.count / 3 : posAttr.count / 3;
  const corner = (tri: number, k: number) =>
    index ? index.getX(tri * 3 + k) : tri * 3 + k;

  // Area-weighted (and density-weighted) cumulative distribution.
  const cdf = new Float64Array(triCount);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  let total = 0;
  for (let tri = 0; tri < triCount; tri++) {
    const ia = corner(tri, 0);
    const ib = corner(tri, 1);
    const ic = corner(tri, 2);
    a.fromBufferAttribute(posAttr, ia);
    b.fromBufferAttribute(posAttr, ib);
    c.fromBufferAttribute(posAttr, ic);
    let area = ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() * 0.5;
    if (densityAttr) {
      area *=
        (densityAttr.getX(ia) + densityAttr.getX(ib) + densityAttr.getX(ic)) / 3;
    }
    total += area;
    cdf[tri] = total;
  }
  if (total <= 0) return null;

  const count = options.count;
  const rand = createSeededRandom(options.seed ?? 1);
  const roots = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rands = new Float32Array(count * 4);
  const flows = new Float32Array(count * 3);
  const morph0 = hasMorph ? new Float32Array(count * 3) : null;
  const morph1 = hasMorph ? new Float32Array(count * 3) : null;

  const blend = (
    attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
    ia: number,
    ib: number,
    ic: number,
    wa: number,
    wb: number,
    wc: number,
    out: THREE.Vector3
  ) =>
    out.set(
      attr.getX(ia) * wa + attr.getX(ib) * wb + attr.getX(ic) * wc,
      attr.getY(ia) * wa + attr.getY(ib) * wb + attr.getY(ic) * wc,
      attr.getZ(ia) * wa + attr.getZ(ib) * wb + attr.getZ(ic) * wc
    );

  const rootPos = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const target = rand() * total;
    let lo = 0;
    let hi = triCount - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const ia = corner(lo, 0);
    const ib = corner(lo, 1);
    const ic = corner(lo, 2);
    const r1 = Math.sqrt(rand());
    const r2 = rand();
    const wa = 1 - r1;
    const wb = r1 * (1 - r2);
    const wc = r1 * r2;

    blend(posAttr, ia, ib, ic, wa, wb, wc, rootPos);
    rootPos.toArray(roots, i * 3);
    blend(normalAttr, ia, ib, ic, wa, wb, wc, tmp).normalize().toArray(normals, i * 3);

    if (colorAttr) blend(colorAttr, ia, ib, ic, wa, wb, wc, tmp);
    else tmp.set(1, 1, 1);
    tmp.toArray(colors, i * 3);

    if (flowAttr) blend(flowAttr, ia, ib, ic, wa, wb, wc, tmp).normalize();
    else tmp.set(0, -1, 0);
    tmp.toArray(flows, i * 3);

    rands[i * 4] = rand();
    rands[i * 4 + 1] = rand();
    rands[i * 4 + 2] = rand();
    rands[i * 4 + 3] = rand();

    if (hasMorph && morph0 && morph1) {
      // Morph attributes hold absolute positions; fibres need the offset.
      blend(morphs[0], ia, ib, ic, wa, wb, wc, tmp).sub(rootPos).toArray(morph0, i * 3);
      blend(morphs[1], ia, ib, ic, wa, wb, wc, tmp).sub(rootPos).toArray(morph1, i * 3);
    }
  }

  // One ribbon: `position.x` is the side (-1 / +1), `position.y` runs root to tip.
  const stripPositions: number[] = [];
  const stripIndices: number[] = [];
  for (let k = 0; k <= STRIP_SEGMENTS; k++) {
    const t = k / STRIP_SEGMENTS;
    stripPositions.push(-1, t, 0, 1, t, 0);
    if (k < STRIP_SEGMENTS) {
      const base = k * 2;
      stripIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const fuzzGeometry = new THREE.InstancedBufferGeometry();
  fuzzGeometry.setIndex(stripIndices);
  fuzzGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(stripPositions, 3)
  );
  fuzzGeometry.setAttribute('iRoot', new THREE.InstancedBufferAttribute(roots, 3));
  fuzzGeometry.setAttribute('iNormal', new THREE.InstancedBufferAttribute(normals, 3));
  fuzzGeometry.setAttribute('iColor', new THREE.InstancedBufferAttribute(colors, 3));
  fuzzGeometry.setAttribute('iRand', new THREE.InstancedBufferAttribute(rands, 4));
  fuzzGeometry.setAttribute('iFlow', new THREE.InstancedBufferAttribute(flows, 3));
  if (morph0 && morph1) {
    fuzzGeometry.setAttribute('iMorph0', new THREE.InstancedBufferAttribute(morph0, 3));
    fuzzGeometry.setAttribute('iMorph1', new THREE.InstancedBufferAttribute(morph1, 3));
  }
  fuzzGeometry.instanceCount = count;

  const tint = options.tint ?? new THREE.Color(1, 1, 1);
  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.lights,
    {
      uLength: { value: new THREE.Vector2(options.lengthMin, options.lengthMax) },
      uWidth: { value: options.width },
      uCurl: { value: options.curl ?? 0.35 },
      uDroop: { value: options.droop ?? 0.12 },
      uFlow: { value: options.flow ?? 0 },
      uRim: {
        value: new THREE.Vector2(options.rimStart ?? 0.34, options.rimEnd ?? 0.72),
      },
      uTint: { value: new THREE.Vector3(tint.r, tint.g, tint.b) },
      uBrightness: { value: options.brightness ?? 1 },
      uOpacity: { value: options.opacity ?? 0.85 },
      uBacklight: { value: options.backlight ?? 0.35 },
      uAmbient: { value: options.ambient ?? 0.06 },
      uWrap: { value: options.wrap ?? 0.6 },
      uColor: {
        value: new THREE.Vector4(
          options.color?.r ?? 1,
          options.color?.g ?? 1,
          options.color?.b ?? 1,
          options.color ? (options.colorMix ?? 1) : 0
        ),
      },
      uMorph: { value: new THREE.Vector2(0, 0) },
      uPixel: { value: 0.002 },
    },
  ]);

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: FUZZ_VERTEX,
    fragmentShader: FUZZ_FRAGMENT,
    defines: hasMorph ? { FUZZ_MORPH: '' } : {},
    lights: true,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(fuzzGeometry, material);
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = 2;
  mesh.raycast = () => {};

  const viewport = new THREE.Vector4();
  mesh.onBeforeRender = (renderer, _scene, camera) => {
    renderer.getCurrentViewport(viewport);
    // View-space size of one device pixel at unit distance.
    uniforms.uPixel.value =
      2 / (camera.projectionMatrix.elements[5] * Math.max(1, viewport.w));
    const influences = source.morphTargetInfluences;
    if (hasMorph && influences) {
      uniforms.uMorph.value.set(influences[0] ?? 0, influences[1] ?? 0);
    }
    material.uniformsNeedUpdate = true;
  };

  source.add(mesh);

  return {
    mesh,
    dispose: () => {
      fuzzGeometry.dispose();
      material.dispose();
    },
  };
}
