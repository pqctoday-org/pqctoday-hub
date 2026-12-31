// SPDX-License-Identifier: AGPL-3.0-only
// One aircraft that uses the airport's runway: it waits, takes off to the east over the sea, and after a
// while comes in from the west and rolls to where it began.
import { RUNWAY } from './cityScenery'

export interface Flight {
  x: number
  y: number
  turn: number
  /** Nose up, radians. */
  pitch: number
}

const START = RUNWAY.from + 8
const LIFT_OFF = 38
const TOUCH_DOWN = -14
/** Out of sight in the haze. */
const GONE = 520
const WAIT = 9
const ROLL = 9
const CLIMB = 17
const AWAY = 12
const DESCEND = 20
const BRAKE = 9
const BACK = 13
export const FLIGHT_TIME = WAIT + ROLL + CLIMB + AWAY + DESCEND + BRAKE + BACK

const climb = (d: number) => 0.0011 * d * d

/** Where the aircraft is, `t` seconds in. */
export function flightAt(t: number): Flight {
  let u = ((t % FLIGHT_TIME) + FLIGHT_TIME) % FLIGHT_TIME
  const on = { y: RUNWAY.y, turn: 0, pitch: 0 }
  if (u < WAIT) return { x: START, ...on }
  u -= WAIT
  // Steady acceleration to lift-off, which the climb carries on with.
  const speed = (2 * (LIFT_OFF - START)) / ROLL
  if (u < ROLL) {
    const pitch = 0.12 * Math.max(0, (u - ROLL + 1.2) / 1.2)
    return { x: START + (speed / 2 / ROLL) * u * u, ...on, pitch }
  }
  u -= ROLL
  const faster = (2 * (GONE - LIFT_OFF - speed * CLIMB)) / CLIMB ** 2
  if (u < CLIMB) {
    const d = speed * u + (faster / 2) * u * u
    const slope = Math.atan(0.0022 * d)
    return { x: LIFT_OFF + d, y: RUNWAY.y + climb(d), turn: 0, pitch: Math.min(0.3, 0.12 + slope) }
  }
  u -= CLIMB
  if (u < AWAY) return { x: GONE, y: -60, turn: 0, pitch: 0 }
  u -= AWAY
  // Down a gentle slope from the west, slowing all the way, nose a little up before it touches.
  const land = (2 * 58) / BRAKE
  if (u < DESCEND) {
    const left = DESCEND - u
    const d = land * left + 0.35 * left * left
    return { x: TOUCH_DOWN - d, y: RUNWAY.y + 0.09 * d * Math.min(1, d / 40), turn: 0, pitch: 0.06 }
  }
  u -= DESCEND
  if (u < BRAKE)
    return {
      x: TOUCH_DOWN + land * u - (land / 2 / BRAKE) * u * u,
      ...on,
      pitch: 0.06 * Math.max(0, 1 - u),
    }
  u -= BRAKE
  // Turn round, taxi back, turn round again.
  const stop = TOUCH_DOWN + 58
  const spin = 2.2
  const ease = (v: number) => v * v * (3 - 2 * v)
  if (u < spin) return { x: stop, ...on, turn: Math.PI * ease(u / spin) }
  if (u > BACK - spin)
    return { x: START, ...on, turn: Math.PI + Math.PI * ease((u - BACK + spin) / spin) }
  return { x: stop + (START - stop) * ease((u - spin) / (BACK - 2 * spin)), ...on, turn: Math.PI }
}
