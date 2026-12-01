import { useEffect, useRef } from 'react';

export interface MouseTrackingState {
  normX: number; // -1 (left) to +1 (right)
  normY: number; // -1 (bottom) to +1 (top)
  clientX: number;
  clientY: number;
  lastMoveTime: number;
  isInactive: boolean;
  reducedMotion: boolean;
}

/**
 * Tracks cursor and touch coordinates normalized to [-1, 1] without causing
 * React re-renders on every pointer move.
 */
export function useMouseTracking() {
  const stateRef = useRef<MouseTrackingState>({
    normX: -0.15, // Initially looking slightly toward the left text / visitor
    normY: 0.05,
    clientX: 600,
    clientY: 450,
    lastMoveTime: 0,
    isInactive: false,
    reducedMotion: false,
  });

  useEffect(() => {
    stateRef.current.clientX = window.innerWidth * 0.42;
    stateRef.current.clientY = window.innerHeight * 0.48;
    stateRef.current.lastMoveTime = performance.now();
    stateRef.current.reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    );

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e: MediaQueryListEvent) => {
      stateRef.current.reducedMotion = e.matches;
    };
    mediaQuery?.addEventListener?.('change', handleMotionChange);

    const updateCoordinates = (clientX: number, clientY: number) => {
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;
      const isMobile = width < 768;
      const anchorX = isMobile ? 0.5 : 0.62;
      const anchorY = isMobile ? 0.38 : 0.48;

      const rawX = (clientX / width - anchorX) / 0.55;
      const rawY = -(clientY / height - anchorY) / 0.5;

      stateRef.current.normX = Math.max(-1.2, Math.min(1.2, rawX));
      stateRef.current.normY = Math.max(-1.2, Math.min(1.2, rawY));
      stateRef.current.clientX = clientX;
      stateRef.current.clientY = clientY;
      stateRef.current.lastMoveTime = performance.now();
      stateRef.current.isInactive = false;
    };

    const handlePointerMove = (e: PointerEvent) => {
      updateCoordinates(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        updateCoordinates(touch.clientX, touch.clientY);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      mediaQuery?.removeEventListener?.('change', handleMotionChange);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  return stateRef;
}
