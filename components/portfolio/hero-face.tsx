'use client';

import { useEffect, useId, useRef, useState } from 'react';
import * as THREE from 'three';
import { c } from '@/lib/projects';
import { createFaceAudio, type FaceReaction } from '@/lib/hero-face-audio';
import { usePreferences } from './preferences';
import { buildCharacterModel, type CharacterRig } from './mainframe/CharacterModel';
import { CharacterAnimator } from './mainframe/CharacterAnimator';
import { setupStudioLighting } from './mainframe/Lighting';
import { dampValue } from './mainframe/animationMath';
import type { MouseTrackingState } from './mainframe/useMouseTracking';

const expressions = ['wink', 'surprised', 'happy'] as const;
type Expression = 'rest' | (typeof expressions)[number];

function canCreateWebGL(): { available: boolean; isSoftwareGl: boolean } {
  try {
    if (typeof document === 'undefined') {
      return { available: false, isSoftwareGl: true };
    }
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      return { available: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return {
      available: true,
      isSoftwareGl: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
        gpu,
      ),
    };
  } catch {
    return { available: false, isSoftwareGl: true };
  }
}

export interface HeroFaceProps {
  reactionTrigger?: number;
}

export default function HeroFace({ reactionTrigger = 0 }: HeroFaceProps) {
  const { t, paused } = usePreferences();
  const id = useId().replace(/:/g, '');
  const face = useRef<HTMLButtonElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const animatorRef = useRef<CharacterAnimator | null>(null);
  const mouseStateRef = useRef<MouseTrackingState>({
    normX: -0.15,
    normY: 0.05,
    clientX: 600,
    clientY: 450,
    lastMoveTime: 0,
    isInactive: false,
    reducedMotion: false,
  });
  const reaction = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audio = useRef<ReturnType<typeof createFaceAudio> | null>(null);
  const count = useRef(0);
  const [expression, setExpression] = useState<Expression>('rest');
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const playing = !paused && visible && foreground;
  const playingRef = useRef(playing);

  useEffect(() => {
    playingRef.current = playing;
    mouseStateRef.current.reducedMotion = paused;
  }, [playing, paused]);

  useEffect(() => {
    if (reactionTrigger > 0 && animatorRef.current) {
      animatorRef.current.triggerPlayfulReaction(2.0);
    }
  }, [reactionTrigger]);

  // Expression expiry is independent of the continuous motion lifecycle.
  useEffect(() => {
    return () => {
      if (reaction.current) clearTimeout(reaction.current);
      audio.current?.dispose();
      audio.current = null;
    };
  }, []);

  useEffect(() => {
    const element = face.current;
    if (!element) return;
    const resetReaction = () => {
      if (reaction.current) clearTimeout(reaction.current);
      setExpression('rest');
      audio.current?.stop();
    };
    const onContentVisibilityChange = (event: Event) => {
      const cvEvent = event as Event & { skipped?: boolean };
      if (typeof cvEvent.skipped === 'boolean') {
        const isCurrentlyVisible = !cvEvent.skipped;
        setVisible(isCurrentlyVisible);
        if (!isCurrentlyVisible) resetReaction();
      }
    };
    element.addEventListener(
      'contentvisibilityautostatechange',
      onContentVisibilityChange,
    );
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (!entry.isIntersecting) resetReaction();
    });
    const visibility = () => {
      setForeground(!document.hidden);
      if (document.hidden) resetReaction();
    };
    observer.observe(element);
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      element.removeEventListener(
        'contentvisibilityautostatechange',
        onContentVisibilityChange,
      );
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  // Real-time 3D Mainframe Character ("BETO" Muppet-fleece rig)
  useEffect(() => {
    const container = canvasContainerRef.current;
    const figureEl = figureRef.current;
    if (!container) return;

    const { available, isSoftwareGl } = canCreateWebGL();
    if (!available) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 520;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Neutral keeps the felt dyes at their painted hue; ACES bleaches the
    // warm skin tones toward a chalky pastel.
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const canvas = renderer.domElement;
    canvas.setAttribute('data-testid', 'character-webgl-canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      31,
      width / Math.max(height, 1),
      0.1,
      50,
    );
    camera.position.set(0, 0.0, 5.85);
    camera.lookAt(0, 0.0, 0);

    const studioLights = setupStudioLighting(
      scene,
      renderer,
      isSoftwareGl,
      0.0,
      false,
    );

    const characterRig: CharacterRig = buildCharacterModel(
      renderer,
      isSoftwareGl,
    );
    scene.add(characterRig.root);

    const animator = new CharacterAnimator(characterRig);
    animatorRef.current = animator;

    const targetRootPos = new THREE.Vector3(0.0, 0.46, 0);
    const targetScale = { value: 0.82 };

    const updateResponsiveLayout = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;

      if (w < 460) {
        camera.fov = 33;
        camera.position.set(0, 0.0, 6.1);
        targetScale.value = 0.82;
        targetRootPos.set(0.0, 0.46, 0);
      } else {
        camera.fov = 31;
        camera.position.set(0, 0.0, 5.85);
        targetScale.value = 0.82;
        targetRootPos.set(0.02, 0.46, 0);
      }

      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    updateResponsiveLayout(width, height);
    characterRig.root.position.copy(targetRootPos);
    characterRig.root.scale.setScalar(targetScale.value);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let lastRaycastTime = 0;
    let hoveredState = false;

    const handlePointerMove3D = (e: PointerEvent) => {
      if (!playingRef.current) return;
      const now = performance.now();
      if (now - lastRaycastTime < 45) return;
      lastRaycastTime = now;

      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(characterRig.hitProxy, false);
      const isHit = hits.length > 0;

      if (isHit !== hoveredState) {
        hoveredState = isHit;
        animator.setHovered(isHit);
      }
    };

    window.addEventListener('pointermove', handlePointerMove3D, {
      passive: true,
    });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 520;
      updateResponsiveLayout(w, h);
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    let frameId = 0;
    let isDisposed = false;
    let lastTime = performance.now() * 0.001;
    const startTime = lastTime;

    // If this device cannot hold a frame rate with the fibre halo and pile
    // relief on, drop them: the puppet keeps its look, just with a plainer edge.
    let sampledFrames = 0;
    let slowFrames = 0;
    let liteDetail = isSoftwareGl;

    // Render initial frame immediately so the character is visible even when motion is paused
    mouseStateRef.current.lastMoveTime = performance.now();
    animator.update(0.016, 0, mouseStateRef.current);
    renderer.render(scene, camera);
    figureEl?.classList.add('face-webgl-active');

    function tick() {
      if (isDisposed) return;

      if (document.visibilityState === 'hidden' || !playingRef.current) {
        frameId = window.setTimeout(tick, 220);
        return;
      }

      const now = performance.now() * 0.001;
      const frameTime = now - lastTime;
      const dt = Math.min(frameTime, 0.1);
      lastTime = now;
      const elapsed = now - startTime;

      // Judged over 90-frame windows, once start-up work has settled and
      // ignoring the gaps left by a hidden tab.
      if (!liteDetail && elapsed > 2.5 && frameTime < 0.25) {
        sampledFrames += 1;
        if (frameTime > 1 / 38) slowFrames += 1;
        if (sampledFrames >= 90) {
          if (slowFrames > 60) {
            liteDetail = true;
            characterRig.setDetail('lite');
          }
          sampledFrames = 0;
          slowFrames = 0;
        }
      }

      characterRig.root.position.x = dampValue(
        characterRig.root.position.x,
        targetRootPos.x,
        6.0,
        dt,
      );
      characterRig.root.position.y = dampValue(
        characterRig.root.position.y,
        targetRootPos.y,
        6.0,
        dt,
      );
      const currentScale = characterRig.root.scale.x;
      const nextScale = dampValue(currentScale, targetScale.value, 6.0, dt);
      characterRig.root.scale.setScalar(nextScale);

      animator.update(dt, elapsed, mouseStateRef.current);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        frameId = window.setTimeout(tick, 80);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (playingRef.current) {
      tick();
    } else {
      frameId = window.setTimeout(tick, 220);
    }

    return () => {
      isDisposed = true;
      animatorRef.current = null;
      figureEl?.classList.remove('face-webgl-active');
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove3D);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      studioLights.dispose();
      characterRig.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const element = face.current;
    if (!element) return;
    let frame = 0;
    let last = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    const paint = () => {
      element.style.setProperty('--look-x', `${x * 13}px`);
      element.style.setProperty('--look-y', `${y * 10}px`);
      element.style.setProperty('--head-turn', `${x * 5}deg`);
      element.style.setProperty('--head-nod', `${-y * 4}deg`);
    };
    const tick = (now: number) => {
      const ease = 1 - Math.exp(-Math.min(now - (last || now - 16), 64) / 65);
      last = now;
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      paint();
      frame =
        Math.abs(x - targetX) + Math.abs(y - targetY) > 0.002
          ? requestAnimationFrame(tick)
          : 0;
    };
    const animate = () => {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const track = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const bounds = element.getBoundingClientRect();
      targetX = Math.max(
        -1,
        Math.min(
          1,
          (event.clientX - bounds.left - bounds.width / 2) /
            Math.max(bounds.width * 0.7, 1),
        ),
      );
      targetY = Math.max(
        -1,
        Math.min(
          1,
          (event.clientY - bounds.top - bounds.height / 2) /
            Math.max(bounds.height * 0.7, 1),
        ),
      );
      mouseStateRef.current.normX = targetX;
      mouseStateRef.current.normY = -targetY;
      mouseStateRef.current.clientX = event.clientX;
      mouseStateRef.current.clientY = event.clientY;
      mouseStateRef.current.lastMoveTime = performance.now();
      mouseStateRef.current.isInactive = false;
      animate();
    };
    const reset = () => {
      targetX = 0;
      targetY = 0;
      mouseStateRef.current.normX = -0.15;
      mouseStateRef.current.normY = 0.05;
      animate();
    };
    if (playing) {
      window.addEventListener('pointermove', track, { passive: true });
      document.documentElement.addEventListener('pointerleave', reset);
      window.addEventListener('blur', reset);
    } else paint();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', track);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      x = 0;
      y = 0;
      paint();
    };
  }, [playing]);

  const sound = (next: FaceReaction) => {
    audio.current ??= createFaceAudio();
    void audio.current.play(next);
  };

  const greet = () => {
    if (reaction.current) clearTimeout(reaction.current);
    const next = expressions[count.current++ % expressions.length];
    setExpression(next);
    animatorRef.current?.triggerPlayfulReaction(
      next === 'wink' ? 1.4 : next === 'surprised' ? 1.8 : 2.2,
    );
    reaction.current = setTimeout(
      () => setExpression('rest'),
      next === 'wink' ? 950 : next === 'surprised' ? 1400 : 1900,
    );
    sound(next);
  };

  return (
    <figure
      ref={figureRef}
      className="hero-face"
      data-playing={playing}
      data-expression={expression}
    >
      <button
        ref={face}
        type="button"
        className="face-stage"
        onClick={greet}
        aria-label={t(
          c(
            'Rostro interactivo: cambiar el gesto',
            'Interactive face: change expression',
          ),
        )}
      >
        <div
          ref={canvasContainerRef}
          className="face-webgl-mount"
          aria-hidden="true"
        />
        <svg
          className="face-art"
          viewBox="0 0 480 440"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`${id}-body`} cx="0.3" cy="0.2" r="0.9">
              <stop stopColor="#f5c6a8" />
              <stop offset="0.5" stopColor="#e39f78" />
              <stop offset="0.85" stopColor="#c67852" />
              <stop offset="1" stopColor="#8b3a22" />
            </radialGradient>
            <linearGradient id={`${id}-edge`} x2="0.8" y2="1">
              <stop stopColor="#351923" />
              <stop offset="0.5" stopColor="#1b0c12" />
              <stop offset="1" stopColor="#0d0508" />
            </linearGradient>
            <radialGradient id={`${id}-eye`} cx="0.4" cy="0.35" r="0.7">
              <stop stopColor="#fffaf4" />
              <stop offset="0.65" stopColor="#f5ebe1" />
              <stop offset="1" stopColor="#d9c3b0" />
            </radialGradient>
            <radialGradient id={`${id}-shadow`}>
              <stop stopColor="#260008" stopOpacity="0.45" />
              <stop offset="1" stopColor="#260008" stopOpacity="0" />
            </radialGradient>
            {[174, 306].map((cx, index) => (
              <clipPath
                key={cx}
                id={`${id}-lid-${index}`}
                clipPathUnits="userSpaceOnUse"
              >
                <ellipse
                  className={`face-aperture face-aperture-${index}`}
                  cx={cx}
                  cy="211"
                  rx="48"
                  ry="56"
                  style={{ transformOrigin: `${cx}px 211px` }}
                />
              </clipPath>
            ))}
          </defs>
          <ellipse
            cx="240"
            cy="397"
            rx="156"
            ry="24"
            fill={`url(#${id}-shadow)`}
          />
          <g className="face-gesture">
            <g className="face-head">
              <rect
                x="63"
                y="180"
                width="44"
                height="83"
                rx="22"
                fill={`url(#${id}-edge)`}
              />
              <rect
                x="373"
                y="180"
                width="44"
                height="83"
                rx="22"
                fill={`url(#${id}-edge)`}
              />
              <rect
                x="83"
                y="57"
                width="314"
                height="318"
                rx="133"
                fill={`url(#${id}-body)`}
                stroke={`url(#${id}-edge)`}
                strokeWidth="2"
              />
              <g className="face-features">
                <g className="face-brow face-brow-left">
                  <path
                    d="M145 151Q167 137 189 147"
                    stroke="#1c0d13"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </g>
                <g className="face-brow face-brow-right">
                  <path
                    d="M291 147Q313 137 335 151"
                    stroke="#1c0d13"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </g>
                {[174, 306].map((cx, index) => (
                  <g className={`face-eye face-eye-${index}`} key={cx}>
                    <g clipPath={`url(#${id}-lid-${index})`}>
                      <ellipse
                        cx={cx}
                        cy="208"
                        rx="44"
                        ry="51"
                        fill={`url(#${id}-eye)`}
                      />
                      <g className="face-pupil">
                        <ellipse
                          cx={cx}
                          cy="211"
                          rx="21"
                          ry="28"
                          fill="#21100c"
                        />
                        <ellipse
                          cx={cx - 6}
                          cy="201"
                          rx="7"
                          ry="9"
                          fill="white"
                        />
                      </g>
                    </g>
                    <path
                      className={`face-lid face-lid-${index}`}
                      d={`M${cx - 39} 209Q${cx} 232 ${cx + 39} 209`}
                      stroke="#1c0d13"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                  </g>
                ))}
                <path
                  className="face-smile"
                  d="M204 292Q240 324 276 292"
                  stroke="#4a0e1c"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <g className="face-grin">
                  <path
                    d="M203 286H277C271 328 209 328 203 286Z"
                    fill="#4a0e1c"
                  />
                  <path d="M212 290H268L263 299H217Z" fill="#ff7c6b" />
                </g>
                <ellipse
                  className="face-gasp"
                  cx="240"
                  cy="299"
                  rx="16"
                  ry="22"
                  fill="#4a0e1c"
                />
              </g>
            </g>
          </g>
        </svg>
      </button>
    </figure>
  );
}
