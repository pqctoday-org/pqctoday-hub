// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LEG, LIMB_SWING, TURN_TIME, WALK_SPEED, walkPose } from './robotWalk'

const REACH = 4.5
const SCALE = 1.4
const WALK_TIME = (2 * REACH) / WALK_SPEED
const LAP = 2 * (WALK_TIME + TURN_TIME)

describe('robot walk', () => {
  it('keeps the foot that is down in one place', () => {
    const dt = 0.01
    let slid = 0
    for (let t = dt; t < WALK_TIME; t += dt) {
      const a = walkPose(t - dt, REACH, SCALE)
      const b = walkPose(t, REACH, SCALE)
      const move = b.x - a.x
      const swing = LEG * SCALE * (Math.sin(b.swing) - Math.sin(a.swing))
      // One leg swings back exactly as fast as the body goes forward.
      slid += Math.min(Math.abs(move + swing), Math.abs(move - swing))
    }
    expect(slid).toBeLessThan(0.3)
  })

  it('stays within its beat, and turns round without jumping', () => {
    const dt = 1 / 60
    for (let t = 0; t < LAP * 1.5; t += dt) {
      const a = walkPose(t, REACH, SCALE)
      const b = walkPose(t + dt, REACH, SCALE)
      expect(Math.abs(a.x)).toBeLessThanOrEqual(REACH + 1e-9)
      expect(Math.abs(b.x - a.x)).toBeLessThan(0.02)
      const turned = Math.abs(b.turn - a.turn) % (2 * Math.PI)
      expect(Math.min(turned, 2 * Math.PI - turned)).toBeLessThan(0.1)
      expect(Math.abs(b.swing - a.swing)).toBeLessThan(0.12)
      expect(Math.abs(b.lift - a.lift)).toBeLessThan(0.02)
    }
  })

  it('faces the way it walks', () => {
    expect(walkPose(2, REACH, SCALE).turn).toBe(0)
    expect(walkPose(WALK_TIME + TURN_TIME + 2, REACH, SCALE).turn).toBe(Math.PI)
  })

  it('finds every limb it swings in the model', () => {
    const file = readFileSync(join(process.cwd(), 'public/models/world/city/robot.glb'))
    const json = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString('utf8')) as {
      nodes: { name: string; translation?: number[] }[]
    }
    for (const limb of Object.keys(LIMB_SWING)) {
      const node = json.nodes.find((n) => n.name === limb)
      expect(node?.translation?.[1], limb).toBeGreaterThan(0.3)
    }
  })
})
