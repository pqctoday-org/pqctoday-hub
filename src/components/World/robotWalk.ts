// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The walk of the City's humanoid robots. Sizes are in the robot model's own units (it is 1 unit tall);
 * `scale` turns them into City units.
 */

/** Hip to sole. */
export const LEG = 0.36
/** Hip to the tip of the toe, forwards. */
const TOE = 0.19
/** City units a second. */
export const WALK_SPEED = 0.9
/** Furthest swing of a leg, radians. */
const STRIDE = 0.42
/** Seconds to turn round at each end. */
export const TURN_TIME = 1.2
/** Swing of the legs while it turns on the spot. */
const TURN_STRIDE = 0.16

export interface WalkPose {
  /** Distance from the middle of its beat. */
  x: number
  /** Heading, radians: 0 faces +x. */
  turn: number
  /** Angle of leg a, radians, forwards positive; leg b mirrors it. */
  swing: number
  /** Height of the body above standing, so the lowest foot always touches the ground. */
  lift: number
}

/** A triangle wave from -1 to 1 with period 2, starting at -1. */
const zigzag = (v: number) => {
  const u = ((v % 2) + 2) % 2
  return u < 1 ? 2 * u - 1 : 3 - 2 * u
}

/** Where a robot is and how its legs stand, `t` seconds in, pacing `reach` each way from its place. */
export function walkPose(t: number, reach: number, scale: number): WalkPose {
  const leg = 2 * reach
  const walkTime = leg / WALK_SPEED
  const half = walkTime + TURN_TIME
  const lap = ((t % (2 * half)) + 2 * half) % (2 * half)
  const back = lap >= half
  const u = back ? lap - half : lap
  const walking = u < walkTime
  let sine: number
  let turn = back ? Math.PI : 0
  let along = leg
  if (walking) {
    along = u * WALK_SPEED
    // One step covers the ground between the two feet, so the foot that is down does not slide.
    const steps = Math.max(1, Math.round(leg / (2 * LEG * scale * Math.sin(STRIDE))))
    const reachOfStep = leg / steps / (2 * LEG * scale)
    sine = reachOfStep * zigzag((along / leg) * steps + 0.5)
  } else {
    const k = (u - walkTime) / TURN_TIME
    turn += Math.PI * k * k * (3 - 2 * k)
    sine = Math.sin(TURN_STRIDE) * Math.sin(k * Math.PI * 4)
  }
  const cosine = Math.sqrt(1 - sine * sine)
  return {
    x: back ? reach - along : along - reach,
    turn,
    swing: Math.asin(sine),
    lift: scale * (TOE * Math.abs(sine) - LEG * (1 - cosine)),
  }
}

/** How far each part of the model swings with leg a; anything not named here stays with the body. */
export const LIMB_SWING: Record<string, number> = {
  'leg-a': 1,
  'leg-b': -1,
  'arm-a': -0.7,
  'arm-b': 0.7,
}
