// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ALL_JURISDICTION_ENTRIES } from '@/data/jurisdictionsData'
import { JurisdictionLabel } from './JurisdictionFlags'

describe('JurisdictionLabel', () => {
  it('shows each recorded affiliation with the official local flag and an accessible place label', () => {
    render(<JurisdictionLabel label="Netherlands/USA" />)
    expect(screen.getByText('Netherlands/USA')).toBeVisible()
    expect(screen.getAllByAltText('').map((image) => image.getAttribute('src'))).toEqual([
      '/flags/nl.svg',
      '/flags/us.svg',
    ])
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('keeps regional and global labels separate from national flags', () => {
    render(
      <>
        <JurisdictionLabel label="European Union" />
        <JurisdictionLabel label="Global" />
      </>
    )
    expect(screen.getByText('European Union')).toBeVisible()
    expect(screen.getByText('Global')).toBeVisible()
    expect(screen.queryAllByAltText('')).toEqual([])
  })

  it('ships an SVG for every active jurisdiction with a national flag', () => {
    const files = new Set(readdirSync('public/flags'))
    const missing = ALL_JURISDICTION_ENTRIES.filter(
      ({ code, flagCode }) => code !== 'EU' && !files.has(`${flagCode}.svg`)
    ).map(({ name }) => name)
    expect(missing).toEqual([])
  })
})
