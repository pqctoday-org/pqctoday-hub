// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { parseMtcSupport, mtcSupportBadges } from './mtcSupport'

const item = (over: Partial<SoftwareItem>) => ({ productId: 'x', ...over }) as SoftwareItem

describe('parseMtcSupport', () => {
  it('treats a blank or missing cell as not assessed', () => {
    expect(parseMtcSupport(undefined)).toBeUndefined()
    expect(parseMtcSupport('')).toBeUndefined()
    expect(parseMtcSupport('   ')).toBeUndefined()
  })

  it('parses single and +-joined tokens into display order, case- and space-tolerant', () => {
    expect(parseMtcSupport('none')).toEqual(['none'])
    expect(parseMtcSupport('verify-experimental')).toEqual(['verify-experimental'])
    expect(parseMtcSupport('issue+verify')).toEqual(['verify', 'issue'])
    expect(parseMtcSupport(' Verify + Issue-Experimental ')).toEqual([
      'verify',
      'issue-experimental',
    ])
  })

  it('keeps the full form over its experimental form, and drops none beside a capability', () => {
    expect(parseMtcSupport('verify+verify-experimental')).toEqual(['verify'])
    expect(parseMtcSupport('none+issue')).toEqual(['issue'])
  })

  it('ignores unknown tokens; only unknown tokens reads as not assessed', () => {
    expect(parseMtcSupport('verify+planned')).toEqual(['verify'])
    expect(parseMtcSupport('planned')).toBeUndefined()
    expect(parseMtcSupport('yes')).toBeUndefined()
  })
})

describe('mtcSupportBadges', () => {
  it('labels each assessed token and shows nothing when not assessed', () => {
    expect(
      mtcSupportBadges(item({ mtcSupport: ['verify-experimental', 'issue'] })).map((b) => b.label)
    ).toEqual(['Accepts MTCs (experimental)', 'Issues MTCs'])
    expect(mtcSupportBadges(item({ mtcSupport: ['none'] })).map((b) => b.label)).toEqual([
      'No MTC support',
    ])
    expect(mtcSupportBadges(item({}))).toEqual([])
  })
})
