/**
 * Pure mathematical and state logic for A.R.I.A. 3D character animation,
 * cursor tracking, blinking, breathing, typewriter effect, and form validation.
 */

export interface TrackingTargets {
  headYaw: number;
  headPitch: number;
  headRoll: number;
  eyeYaw: number;
  eyePitch: number;
  neckYaw: number;
  neckPitch: number;
  shoulderRoll: number;
  shoulderPitch: number;
}

export interface BreathingOffsets {
  chestScaleY: number;
  chestScaleZ: number;
  shoulderY: number;
  headBobY: number;
  headSwayZ: number;
}

export interface BlinkState {
  blinkAmount: number; // 0 = open, 1 = closed
  nextBlinkTime: number;
}

export interface SubmissionPayload {
  type: 'pitch' | 'work' | 'hello';
  name: string;
  email: string;
  message: string;
  roleOrBudget?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Frame-rate independent exponential damping.
 */
export function dampValue(
  current: number,
  target: number,
  lambda: number,
  dt: number
): number {
  if (dt <= 0) return current;
  const factor = 1 - Math.exp(-lambda * Math.min(dt, 0.1));
  return current + (target - current) * factor;
}

/**
 * Compute natural human head, eye, neck, and shoulder rotation targets
 * from normalized cursor coordinates (-1 to 1).
 */
export function computeTrackingTargets(
  normX: number,
  normY: number,
  isHovered: boolean,
  isInactive: boolean,
  elapsedTime: number,
  reducedMotion = false
): TrackingTargets {
  const clampedX = clamp(normX, -1, 1);
  const clampedY = clamp(normY, -1, 1);

  if (reducedMotion) {
    return {
      headYaw: clampedX * 0.12,
      headPitch: -clampedY * 0.08,
      headRoll: isHovered ? 0.05 : 0,
      eyeYaw: clampedX * 0.18,
      eyePitch: -clampedY * 0.12,
      neckYaw: clampedX * 0.05,
      neckPitch: -clampedY * 0.03,
      shoulderRoll: 0,
      shoulderPitch: 0,
    };
  }

  // Subtle idle look-around when visitor is inactive
  const idleLookX = isInactive
    ? Math.sin(elapsedTime * 0.65) * 0.16 + Math.sin(elapsedTime * 1.4) * 0.06
    : Math.sin(elapsedTime * 0.45) * 0.025;
  const idleLookY = isInactive
    ? Math.cos(elapsedTime * 0.5) * 0.08 + Math.sin(elapsedTime * 0.9) * 0.04
    : Math.cos(elapsedTime * 0.35) * 0.018;

  const effectiveX = isInactive ? idleLookX : clampedX + idleLookX;
  const effectiveY = isInactive ? idleLookY : clampedY + idleLookY;

  // Natural human head rotation limits (in radians)
  const maxHeadYaw = 0.44; // ~25 deg
  const maxHeadPitch = 0.28; // ~16 deg

  const headYaw = clamp(effectiveX * 0.38, -maxHeadYaw, maxHeadYaw);
  const headPitch = clamp(-effectiveY * 0.24, -maxHeadPitch, maxHeadPitch);

  // Curious head tilt on hover + subtle organic tilt with horizontal gaze
  const hoverTilt = isHovered ? 0.095 : 0;
  const idleTilt = Math.sin(elapsedTime * 0.38) * 0.022;
  const gazeTilt = -effectiveX * 0.045;
  const headRoll = clamp(hoverTilt + idleTilt + gazeTilt, -0.22, 0.22);

  // Independent eye tracking (faster & slightly wider angular reach into eye corners)
  const eyeYaw = clamp(effectiveX * 0.32, -0.35, 0.35);
  const eyePitch = clamp(-effectiveY * 0.22, -0.24, 0.24);

  // Subtle neck and shoulder compensation
  const neckYaw = headYaw * 0.35;
  const neckPitch = headPitch * 0.3;
  const shoulderRoll = -effectiveX * 0.025;
  const shoulderPitch = -effectiveY * 0.018;

  return {
    headYaw,
    headPitch,
    headRoll,
    eyeYaw,
    eyePitch,
    neckYaw,
    neckPitch,
    shoulderRoll,
    shoulderPitch,
  };
}

/**
 * Compute natural intermittent blinking factor [0 = open, 1 = closed].
 */
export function computeBlinkState(
  elapsedTime: number,
  nextBlinkTime: number,
  blinkDuration = 0.17
): BlinkState {
  if (elapsedTime < nextBlinkTime) {
    return { blinkAmount: 0, nextBlinkTime };
  }

  const progress = (elapsedTime - nextBlinkTime) / blinkDuration;
  if (progress <= 1) {
    // Smooth sine-squared curve for fast close and slightly softer open
    const blinkAmount = Math.sin(progress * Math.PI);
    return { blinkAmount: clamp(blinkAmount, 0, 1), nextBlinkTime };
  }

  // Schedule next blink deterministically from elapsedTime
  const cycleSeed = Math.abs(Math.sin(nextBlinkTime * 12.9898) * 43758.5453) % 1;
  // Occasional double-blink (18% chance)
  const interval = cycleSeed < 0.18 ? 0.28 : 2.4 + cycleSeed * 3.2;
  return {
    blinkAmount: 0,
    nextBlinkTime: elapsedTime + interval,
  };
}

/**
 * Compute gentle breathing offsets for torso, shoulders, and head.
 */
export function computeBreathingOffsets(
  elapsedTime: number,
  reducedMotion = false
): BreathingOffsets {
  if (reducedMotion) {
    return {
      chestScaleY: 1,
      chestScaleZ: 1,
      shoulderY: 0,
      headBobY: 0,
      headSwayZ: 0,
    };
  }

  // ~14 breaths per minute (0.23 Hz -> angular freq ~1.45 rad/s)
  const breathWave = Math.sin(elapsedTime * 1.55);
  const secondaryWave = Math.cos(elapsedTime * 0.78);

  return {
    chestScaleY: 1 + breathWave * 0.008,
    chestScaleZ: 1 + breathWave * 0.012,
    shoulderY: breathWave * 0.009,
    headBobY: breathWave * 0.006,
    headSwayZ: secondaryWave * 0.005,
  };
}

/**
 * Compute typewriter text slice based on elapsed milliseconds.
 */
export function getTypewriterSlice(
  fullText: string,
  elapsedMs: number,
  charIntervalMs = 28
): { text: string; isComplete: boolean } {
  if (charIntervalMs <= 0 || elapsedMs >= fullText.length * charIntervalMs) {
    return { text: fullText, isComplete: true };
  }
  const count = Math.max(0, Math.floor(elapsedMs / charIntervalMs));
  return {
    text: fullText.slice(0, count),
    isComplete: count >= fullText.length,
  };
}

/**
 * Validate interactive inquiry/pitch submissions.
 */
export function validateSubmissionInput(payload: SubmissionPayload): ValidationResult {
  const name = payload.name.trim();
  const email = payload.email.trim();
  const message = payload.message.trim();

  if (name.length < 2) {
    return { valid: false, error: 'Please enter your name (at least 2 characters).' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }

  if (message.length < 8) {
    return { valid: false, error: 'Please share a brief note (at least 8 characters).' };
  }

  return { valid: true };
}
