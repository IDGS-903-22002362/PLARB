import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface StudioLights {
  keyLight: THREE.DirectionalLight;
  fillLight: THREE.DirectionalLight;
  coralRimLight: THREE.SpotLight;
  hairRimLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  backdropMesh: THREE.Mesh;
  dispose: () => void;
}

/**
 * Crimson stop-motion studio: one dominant warm key that models the face and
 * casts the contact shadows, a weak red bounce fill so the shadow side keeps
 * its shape, and two rim lights that pick out the wool and the sweater edge.
 */
export function setupStudioLighting(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  targetX = 0.0,
  showBackdrop = false
): StudioLights {
  // 1. Subtle Studio Environment Map
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  pmremGenerator.dispose();

  // 2. Hemisphere Light: warm peach-amber top + deep burgundy-crimson ground bounce
  const hemiLight = new THREE.HemisphereLight(0xffd2bd, 0x4a0c14, 0.36);
  hemiLight.position.set(0, 8, 0);
  scene.add(hemiLight);

  // 3. Studio key light from the upper-left front
  const keyLight = new THREE.DirectionalLight(0xfff0e2, 2.5);
  keyLight.position.set(targetX - 4.0, 3.2, 4.0);
  keyLight.target.position.set(targetX, 0.1, 0);
  scene.add(keyLight.target);

  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    // Fitted tightly around the bust so the map resolves the nose, lids and
    // hair locks instead of spending texels on empty studio.
    keyLight.shadow.camera.left = -1.9;
    keyLight.shadow.camera.right = 1.9;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 14.0;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.03;
    keyLight.shadow.radius = 5;
  }
  scene.add(keyLight);

  // 4. Warm Red-Coral Studio Fill from Right
  const fillLight = new THREE.DirectionalLight(0xff7f80, 0.4);
  fillLight.position.set(targetX + 3.4, 0.3, 2.8);
  fillLight.target.position.set(targetX, 0.0, 0);
  scene.add(fillLight.target);
  scene.add(fillLight);

  // 5. Warm Coral Grazing Rim Light from Behind-Right
  const coralRimLight = new THREE.SpotLight(0xff6870, 5.0, 16, Math.PI / 2.2, 0.85, 1.1);
  coralRimLight.position.set(targetX + 2.25, 2.1, -2.6);
  coralRimLight.target.position.set(targetX, 0.1, 0);
  scene.add(coralRimLight.target);
  scene.add(coralRimLight);

  // 6. Soft Top-Back Rim Kicker
  const hairRimLight = new THREE.DirectionalLight(0xffdae0, 1.8);
  hairRimLight.position.set(targetX - 2.55, 4.6, -2.4);
  hairRimLight.target.position.set(targetX, 0.7, 0);
  scene.add(hairRimLight.target);
  scene.add(hairRimLight);

  // 7. Full-screen Studio Cyclorama Backdrop Shader Plane
  const backdropGeo = new THREE.PlaneGeometry(36, 22, 1, 1);
  const backdropMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uColorDeep: { value: new THREE.Color('#7A0016') },
      uColorIntense: { value: new THREE.Color('#D40032') },
      uColorVibrant: { value: new THREE.Color('#F01845') },
      uColorCoral: { value: new THREE.Color('#FF5961') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 uColorDeep;
      uniform vec3 uColorIntense;
      uniform vec3 uColorVibrant;
      uniform vec3 uColorCoral;

      void main() {
        float horiz = smoothstep(0.05, 0.85, vUv.x);
        vec3 base = mix(uColorDeep, uColorIntense, horiz);

        vec2 charCenter = vec2(0.54, 0.50);
        float distToChar = distance(vUv, charCenter);
        float studioGlow = smoothstep(0.60, 0.0, distToChar);
        base = mix(base, uColorVibrant, studioGlow * 0.82);

        vec2 coralCenter = vec2(0.86, 0.14);
        float distToCoral = distance(vUv, coralCenter);
        float coralGlow = smoothstep(0.55, 0.0, distToCoral);
        base = mix(base, uColorCoral, coralGlow * 0.72);

        float leftShade = smoothstep(0.0, 0.55, vUv.x);
        base = mix(uColorDeep * 0.86, base, leftShade);

        gl_FragColor = vec4(base, 1.0);
      }
    `,
  });

  const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
  backdropMesh.position.set(0, 0, -4.5);
  backdropMesh.renderOrder = -10;
  backdropMesh.visible = showBackdrop;
  scene.add(backdropMesh);

  return {
    keyLight,
    fillLight,
    coralRimLight,
    hairRimLight,
    hemiLight,
    backdropMesh,
    dispose: () => {
      envTexture.dispose();
      backdropGeo.dispose();
      backdropMat.dispose();
    },
  };
}
