// SPDX-License-Identifier: AGPL-3.0-only
// The changelog as a dated list (handoff 5.2 row 15): 25 dates at a time with the true total, a
// #v<version> address that always shows its date, and the release kinds as one facet (?type=).
import { beforeAll, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ChangelogView } from './ChangelogView'
import { ALL_CHANGELOG_VERSIONS } from '../../utils/changelogParser'

const open = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <ChangelogView />
    </MemoryRouter>
  )
const cards = () => document.querySelectorAll('ol > li > section')

beforeAll(() => {
  Element.prototype.scrollIntoView = () => undefined
})

describe('Changelog as a dated list', () => {
  it('shows 25 dates, then 25 more, with the true total', () => {
    open('/changelog')
    expect(cards()).toHaveLength(25)
    expect(screen.getByText(/^Showing 1–25 of /)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show 25 more' }))
    expect(cards()).toHaveLength(50)
  })

  it('shows the date that holds a #v<version> address, however old', () => {
    const old = ALL_CHANGELOG_VERSIONS[ALL_CHANGELOG_VERSIONS.length - 1].version
    open(`/changelog#v${old}`)
    expect(document.getElementById(`v${old}`)).not.toBeNull()
  })

  it('has one H1 in the page title style and the kinds as pressed facets', () => {
    open('/changelog?type=fixed')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(
      screen.getByRole('button', { name: /^Bug Fixes\s*\d+$/, pressed: true })
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('button', { name: /^New Features\s*\d+$/, pressed: false })
    ).toHaveAttribute('aria-pressed', 'false')
  })

  it('says so and offers Clear filters when nothing matches', () => {
    open('/changelog?q=deliberately-absent-release-fixture')
    expect(screen.getByText('No releases match these filters.')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])
    expect(cards()).toHaveLength(25)
  })
})
