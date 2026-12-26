// SPDX-License-Identifier: AGPL-3.0-only
// On the phone the AI and Quantum collections are listed right after Library in the Reference
// panel: the desktop reaches them from the Library row's menu, which the phone does not have.
import { describe, it, expect } from 'vitest'
import { getForYouGroups, getUngatedGroupablePaths } from '@/components/Layout/railNav'
import { mobileGroupDisplayPaths, mobileGroupIdForPath } from './mobileNavGroups'

describe('phone Reference panel', () => {
  it('lists AI and Quantum right after Library', () => {
    const ungated = getUngatedGroupablePaths()
    const reference = getForYouGroups(ungated).find((g) => g.id === 'reference')
    expect(reference).toBeDefined()
    const paths = mobileGroupDisplayPaths(reference!, ungated)
    const at = paths.indexOf('/library')
    expect(at).toBeGreaterThanOrEqual(0)
    expect(paths.slice(at, at + 3)).toEqual(['/library', '/ai', '/quantum'])
  })

  it('places the AI and Quantum pages in the Reference group', () => {
    expect(mobileGroupIdForPath('/ai')).toBe('reference')
    expect(mobileGroupIdForPath('/quantum')).toBe('reference')
  })
})
