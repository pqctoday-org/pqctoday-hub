// SPDX-License-Identifier: AGPL-3.0-only
// The Library page (the same page a phone shows) orders its list by a shared ?sort, and ignores an
// unknown one. Isolated from the other Library fixtures so the render trees do not accumulate.
import { describe, it, expect, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { usePersonaStore } from '@/store/usePersonaStore'
import { findLibraryItemByRef } from '@/data/libraryData'
import { LibraryViewRedesign } from './LibraryViewRedesign'

beforeEach(() => usePersonaStore.getState().setPersona(null))

describe('Library page honours ?sort', () => {
  it('orders the list by ?sort=name, and ignores an unknown one', () => {
    const tags = (initial: string) => {
      const { container, unmount } = render(
        <MemoryRouter initialEntries={[initial]}>
          <LibraryViewRedesign />
        </MemoryRouter>
      )
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- row order via the record tags
      const out = Array.from(container.querySelectorAll('[data-record-tag]')).map(
        (el) => el.getAttribute('data-record-tag') ?? ''
      )
      unmount()
      return out
    }
    const byName = tags('/library?sort=name')
      .map((tag) => findLibraryItemByRef(tag.replace(/^LIB:/, ''))?.documentTitle)
      .filter((t): t is string => Boolean(t))
    expect(byName.length).toBeGreaterThan(2)
    expect(byName).toEqual([...byName].sort((a, b) => a.localeCompare(b)))
    expect(tags('/library?sort=bogus')).toEqual(tags('/library'))
  })
})
