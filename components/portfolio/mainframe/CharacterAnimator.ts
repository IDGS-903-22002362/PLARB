import {
  BROW_REST_Y,
  CharacterRig,
  LID_OPEN_LOWER,
  LID_OPEN_UPPER,
} from './CharacterModel';
import {
  clamp,
  computeBlinkState,
  computeBreathingOffsets,
  computeTrackingTargets,
  dampValue,
} from './animationMath';
import { MouseTrackingState } from './useMouseTracking';

export type CharacterExpression = 'neutral' | 'curious' | 'playful' | 'excited';

export class CharacterAnimator {
  private rig: CharacterRig;

  // Damped kinematic states
  private headYaw = 0.18;
  private headPitch = 0;
  private headRoll = 0;
  private eyeYaw = -0.05;
  private eyePitch = 0;
  private neckYaw = 0;
  private neckPitch = 0;
  private shoulderRoll = 0;
  private shoulderPitch = 0;

  // Hair secondary spring velocities & offsets
  private prevHeadYaw = 0.18;
  private prevHeadPitch = 0;
  private hairSwingX = 0;
  private hairSwingZ = 0;
  private hairVelX = 0;
  private hairVelZ = 0;

  // Blinking state
  private nextBlinkTime = 1.8;
  private currentBlink = 0;

  // Expression & Muppet Puppeteer Mouth state
  private isHovered = false;
  private smileFactor = 0; // 0 = default friendly closed Muppet smile, 1 = playful open Muppet grin/laugh
  private curiousFactor = 0; // 0 = normal, 1 = curious brow/tilt
  private jawOpen = 0; // 0 = closed Muppet mouth (Image 3), 1 = wide open hinged Muppet jaw (Images 1 & 2)
  private smileWide = 0.12; // 0 = relaxed Muppet seam width, 1 = wide Muppet cheek-to-cheek grin
  private clickSmileTimer = 0;
  private clickReactionTotal = 2.1;
  private nodTimer = 0;

  // Arms: his left one waves, and both swing loosely while they hang
  private waveTimer = 0;
  private armRaise = 0; // 0 = hanging at his side, 1 = hand up beside the head
  private greeted = false;
  private armSwing = 0;
  private armSwingVel = 0;

  constructor(rig: CharacterRig) {
    this.rig = rig;
    if (
      typeof window !== 'undefined' &&
      window.location.search.includes('mouth=open')
    ) {
      this.clickReactionTotal = 20.0;
      this.clickSmileTimer = 10.0;
      this.jawOpen = 0.92;
      this.smileWide = 0.90;
    }
  }

  public setHovered(hovered: boolean) {
    this.isHovered = hovered;
  }

  public triggerPlayfulReaction(durationSec = 2.1) {
    this.clickReactionTotal = durationSec;
    this.clickSmileTimer = durationSec;
    this.nodTimer = 0.95;
    this.triggerWave(durationSec + 0.5);
  }

  /** Brings the hand up and waves for `durationSec`, then lets the arm drop. */
  public triggerWave(durationSec = 2.4) {
    this.waveTimer = Math.max(this.waveTimer, durationSec);
  }

  public update(
    dt: number,
    elapsedTime: number,
    mouseState: MouseTrackingState
  ) {
    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);

    const nowMs = typeof performance !== 'undefined' ? performance.now() : 0;
    const isInactive = nowMs - mouseState.lastMoveTime > 3200;
    mouseState.isInactive = isInactive;

    // 1. Compute target rotations for head, eyes, neck, and shoulders
    const targets = computeTrackingTargets(
      mouseState.normX,
      mouseState.normY,
      this.isHovered,
      isInactive,
      elapsedTime,
      mouseState.reducedMotion
    );

    if (this.clickSmileTimer > 0) {
      this.clickSmileTimer = Math.max(0, this.clickSmileTimer - safeDt);
    }
    if (this.nodTimer > 0) {
      this.nodTimer = Math.max(0, this.nodTimer - safeDt);
    }

    // A wave hello shortly after the puppet first appears. This runs off the
    // animation clock, so it never plays while motion is paused.
    if (!this.greeted && elapsedTime > 0.8) {
      this.greeted = true;
      this.triggerWave(2.8);
    }
    if (this.waveTimer > 0) {
      this.waveTimer = Math.max(0, this.waveTimer - safeDt);
    }
    // The last stretch of the timer is spent lowering the arm.
    const waving = this.waveTimer > 0.55;
    this.armRaise = dampValue(
      this.armRaise,
      waving ? 1 : 0,
      waving ? 6.5 : 5.0,
      safeDt
    );
    const waveReach = clamp((this.armRaise - 0.55) / 0.45, 0, 1);
    // Biased toward the head so the fingertips stay inside the frame.
    const waveSwing = (0.04 + Math.sin(elapsedTime * 10.5) * 0.26) * waveReach;

    const nodOffset =
      this.nodTimer > 0 ? Math.sin(this.nodTimer * Math.PI * 4) * 0.065 : 0;

    // 2. Smooth exponential damping
    this.headYaw = dampValue(this.headYaw, 0.18 + targets.headYaw, 6.5, safeDt);
    this.headPitch = dampValue(
      this.headPitch,
      targets.headPitch + nodOffset,
      6.5,
      safeDt
    );
    this.headRoll = dampValue(this.headRoll, targets.headRoll, 5.5, safeDt);

    this.eyeYaw = dampValue(this.eyeYaw, targets.eyeYaw, 14.0, safeDt);
    this.eyePitch = dampValue(this.eyePitch, targets.eyePitch, 14.0, safeDt);

    this.neckYaw = dampValue(this.neckYaw, targets.neckYaw, 4.5, safeDt);
    this.neckPitch = dampValue(this.neckPitch, targets.neckPitch, 4.5, safeDt);
    this.shoulderRoll = dampValue(
      this.shoulderRoll,
      targets.shoulderRoll,
      3.8,
      safeDt
    );
    this.shoulderPitch = dampValue(
      this.shoulderPitch,
      targets.shoulderPitch,
      3.8,
      safeDt
    );

    // 3. Breathing controller
    const breath = computeBreathingOffsets(elapsedTime, mouseState.reducedMotion);

    this.rig.torsoGroup.scale.set(1, breath.chestScaleY, breath.chestScaleZ);
    this.rig.torsoGroup.position.y = -1.52 + breath.shoulderY;
    this.rig.torsoGroup.rotation.z = this.shoulderRoll;
    this.rig.torsoGroup.rotation.x = this.shoulderPitch;

    this.rig.neckGroup.rotation.y = this.neckYaw;
    this.rig.neckGroup.rotation.x = this.neckPitch;

    this.rig.headGroup.position.y = 0.89 + breath.headBobY;
    this.rig.headGroup.rotation.y = this.headYaw;
    this.rig.headGroup.rotation.x = this.headPitch;
    this.rig.headGroup.rotation.z = this.headRoll + breath.headSwayZ;

    // Apply independent eye tracking
    this.rig.eyeLeftPivot.rotation.y = this.eyeYaw;
    this.rig.eyeLeftPivot.rotation.x = this.eyePitch;
    this.rig.eyeRightPivot.rotation.y = this.eyeYaw;
    this.rig.eyeRightPivot.rotation.x = this.eyePitch;

    // 4. Blinking & Eyelid controller
    const blinkState = computeBlinkState(elapsedTime, this.nextBlinkTime);
    this.nextBlinkTime = blinkState.nextBlinkTime;
    this.currentBlink = dampValue(
      this.currentBlink,
      blinkState.blinkAmount,
      32.0,
      safeDt
    );

    const targetSmile = this.clickSmileTimer > 0 ? 1.0 : this.isHovered ? 0.42 : 0.0;
    const targetCurious = this.isHovered ? 1.0 : 0.0;
    this.smileFactor = dampValue(this.smileFactor, targetSmile, 8.0, safeDt);
    this.curiousFactor = dampValue(this.curiousFactor, targetCurious, 7.0, safeDt);

    const upperOpenRot = LID_OPEN_UPPER + this.smileFactor * 0.08;
    const upperClosedRot = 0.88;
    const upperRot =
      upperOpenRot + (upperClosedRot - upperOpenRot) * this.currentBlink;

    const lowerOpenRot = LID_OPEN_LOWER - this.smileFactor * 0.14;
    const lowerClosedRot = -0.18;
    const lowerRot =
      lowerOpenRot + (lowerClosedRot - lowerOpenRot) * this.currentBlink;

    this.rig.upperLidLeft.rotation.x = upperRot;
    this.rig.upperLidRight.rotation.x = upperRot;
    this.rig.lowerLidLeft.rotation.x = lowerRot;
    this.rig.lowerLidRight.rotation.x = lowerRot;

    // 5. Eyebrow & Muppet Mouth Articulation Controller
    const idleBrowWave = Math.sin(elapsedTime * 0.75) * 0.012;
    this.rig.browLeft.position.y =
      BROW_REST_Y +
      idleBrowWave +
      this.curiousFactor * 0.022 +
      this.smileFactor * 0.028 -
      this.eyePitch * 0.05;
    this.rig.browRight.position.y =
      BROW_REST_Y -
      idleBrowWave * 0.5 +
      this.curiousFactor * 0.045 +
      this.smileFactor * 0.036 -
      this.eyePitch * 0.05;

    this.rig.browLeft.rotation.z =
      -0.03 + this.curiousFactor * 0.05 - this.smileFactor * 0.04;
    this.rig.browRight.rotation.z =
      0.04 + this.curiousFactor * 0.10 + this.smileFactor * 0.07;

    // Muppet Puppeteer Jaw & Smile Morph Target Articulation:
    // Default at rest: jawOpen = 0.0 (closed Muppet mouth with overbite & deep felt seam, like Image 3).
    // Hover / Click: Smoothly hinges lower jaw & chin open via GPU morph targets (Images 1 & 2).
    let targetJawOpen = 0.0;
    let targetSmileWide =
      0.14 +
      (mouseState.reducedMotion ? 0 : Math.sin(elapsedTime * 1.15) * 0.035) +
      Math.min(0.16, Math.abs(this.headYaw - 0.18) * 0.35);

    if (this.clickSmileTimer > 0) {
      const progress = 1.0 - this.clickSmileTimer / Math.max(0.1, this.clickReactionTotal);
      // Multi-syllable Muppet puppeteer cadence ("Ha-ha! Ohhh!")
      let cadence = 0.0;
      if (progress < 0.22) {
        // First upbeat syllable
        cadence = Math.sin((progress / 0.22) * Math.PI) * 0.78;
      } else if (progress < 0.32) {
        // Quick puppeteer dip between syllables
        const tDip = (progress - 0.22) / 0.10;
        cadence = 0.22 + 0.68 * (tDip * tDip);
      } else if (progress < 0.78) {
        // Main expressive open Muppet grin & laugh hold
        const tHold = (progress - 0.32) / 0.46;
        const microSyllable = mouseState.reducedMotion
          ? 0
          : Math.sin(tHold * Math.PI * 3.0) * 0.06;
        cadence = 0.92 + microSyllable;
      } else {
        // Cushioned return to closed Muppet smile
        const tClose = (progress - 0.78) / 0.22;
        cadence = 0.92 * Math.pow(1.0 - Math.min(1.0, tClose), 1.8);
      }
      targetJawOpen = Math.max(0.0, Math.min(1.0, cadence));
      targetSmileWide = 0.90;
    } else if (this.isHovered) {
      // Friendly Muppet smirk / slight lip part on hover
      const hoverPulse = mouseState.reducedMotion
        ? 0
        : Math.max(0, Math.sin(elapsedTime * 2.8)) * 0.06;
      targetJawOpen = 0.12 + hoverPulse;
      targetSmileWide = 0.56;
    }

    // Mouthing a hello while the hand is up (a laugh or a click takes over).
    if (waving && this.clickSmileTimer <= 0) {
      const syllable = Math.max(0, Math.sin(elapsedTime * 8.0));
      targetJawOpen = Math.max(
        targetJawOpen,
        (0.14 + 0.22 * syllable) * this.armRaise
      );
      targetSmileWide = Math.max(targetSmileWide, 0.5 * this.armRaise);
    }

    // Snappy yet plush Muppet hand-puppet damping (faster opening, cushioned closing)
    const jawLambda = targetJawOpen > this.jawOpen ? 16.0 : 11.5;
    this.jawOpen = dampValue(this.jawOpen, targetJawOpen, jawLambda, safeDt);
    this.smileWide = dampValue(this.smileWide, targetSmileWide, 9.5, safeDt);

    // The head, the lips, the mouth lining and the tongue all follow these two.
    this.rig.setMouthPose(this.jawOpen, this.smileWide);

    // 6. Hair secondary motion
    if (!mouseState.reducedMotion) {
      const headVelYaw = (this.headYaw - this.prevHeadYaw) / safeDt;
      const headVelPitch = (this.headPitch - this.prevHeadPitch) / safeDt;
      this.prevHeadYaw = this.headYaw;
      this.prevHeadPitch = this.headPitch;

      const stiffness = 68.0;
      const damping = 9.5;
      const impulseZ = -headVelYaw * 0.065;
      const impulseX = -headVelPitch * 0.065;

      this.hairVelZ +=
        (impulseZ - stiffness * this.hairSwingZ - damping * this.hairVelZ) * safeDt;
      this.hairVelX +=
        (impulseX - stiffness * this.hairSwingX - damping * this.hairVelX) * safeDt;

      this.hairSwingZ = Math.max(
        -0.08,
        Math.min(0.08, this.hairSwingZ + this.hairVelZ * safeDt)
      );
      this.hairSwingX = Math.max(
        -0.08,
        Math.min(0.08, this.hairSwingX + this.hairVelX * safeDt)
      );

      // Scaled by how loose the hairstyle is: long hair swings, a short
      // groomed cut only gives a little.
      const sway = this.rig.hairSway;
      const swingZ = this.hairSwingZ * sway;
      const swingX = this.hairSwingX * sway;
      const breezeWave = Math.sin(elapsedTime * 1.85) * 0.008 * sway;

      this.rig.hairBangsGroup.rotation.z = swingZ * 1.15 + breezeWave;
      this.rig.hairBangsGroup.rotation.x = swingX * 0.9 + Math.abs(breezeWave) * 0.5;

      this.rig.hairSideLeftGroup.rotation.z = swingZ * 0.95 - breezeWave * 0.7;
      this.rig.hairSideRightGroup.rotation.z = swingZ * 0.95 + breezeWave * 0.7;

      this.rig.hairNapeGroup.rotation.z = swingZ * 1.25 + breezeWave * 0.9;
      this.rig.hairNapeGroup.rotation.x = swingX * 1.1;

      this.rig.hairCrownGroup.rotation.z = swingZ * 0.55;

      // Hanging arms trail the body as it turns, like loose pendulums.
      this.armSwingVel +=
        (-headVelYaw * 0.9 - 42.0 * this.armSwing - 6.0 * this.armSwingVel) * safeDt;
      this.armSwing = clamp(this.armSwing + this.armSwingVel * safeDt, -0.16, 0.16);
    } else {
      this.armSwing = 0;
      this.armSwingVel = 0;
    }

    // 7. Arms: the swing above, a slight parting with each breath, and the wave.
    this.rig.setArmPose(
      this.armRaise,
      waveSwing,
      this.armSwing,
      (breath.chestScaleZ - 1) * 1.5
    );
  }
}
