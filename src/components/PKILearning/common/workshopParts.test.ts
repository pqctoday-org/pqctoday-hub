// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { Play, Table } from 'lucide-react'
import { workshopPartsFromManifest } from './workshopParts'

describe('workshopPartsFromManifest', () => {
  it('makes one part per manifest step, named and ordered as the manifest has them', () => {
    const parts = workshopPartsFromManifest(
      {
        workshopSteps: [
          { id: 'a', label: 'Alpha' },
          { id: 'b', label: 'Beta' },
        ],
      },
      { b: Table },
      Play
    )
    expect(parts.map((p) => [p.id, p.title])).toEqual([
      ['a', 'Alpha'],
      ['b', 'Beta'],
    ])
    expect(parts[0].icon).toBe(Play)
    expect(parts[1].icon).toBe(Table)
    expect(parts.every((p) => p.description === '')).toBe(true)
  })

  it('makes no parts for a module with no workshop steps', () => {
    expect(workshopPartsFromManifest({}, {}, Play)).toEqual([])
  })
})
