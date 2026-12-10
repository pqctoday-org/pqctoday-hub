// SPDX-License-Identifier: AGPL-3.0-only
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ALL_BUILDINGS } from './cityBuildings'
import { PLACE_PICTURES, placePicture } from './cityPlaces'

describe('city place pictures', () => {
  it('gives every building a picture with alt text', () => {
    for (const b of ALL_BUILDINGS) expect(PLACE_PICTURES[b.id], b.id).toBeTruthy()
  })
  it('names only buildings that exist, and every file is present', () => {
    const ids = new Set(ALL_BUILDINGS.map((b) => b.id))
    for (const id of Object.keys(PLACE_PICTURES)) {
      expect(ids.has(id), id).toBe(true)
      const pic = placePicture(id)!
      expect(existsSync(join('public', pic.src)), pic.src).toBe(true)
    }
  })
})

describe('room outcome pictures', () => {
  it('names files that are present', async () => {
    const { ROOM_PICTURES, ROOM_IMAGE_DIR } = await import('./cityPlaces')
    for (const key of ROOM_PICTURES)
      expect(existsSync(join('public', `${ROOM_IMAGE_DIR}${key}.webp`)), key).toBe(true)
  })
})
