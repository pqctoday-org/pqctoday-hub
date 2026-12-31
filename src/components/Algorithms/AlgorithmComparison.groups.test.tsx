// SPDX-License-Identifier: AGPL-3.0-only
/** Decision 64: one row per classical algorithm; its successors are its paths, shown when it opens. */
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { AlgorithmComparison } from './AlgorithmComparison'
import { algorithmsData } from '@/data/algorithmsData'
import { transitionGroupKey } from './transitionGroups'

const renderRows = (rows = algorithmsData) =>
  render(
    <MemoryRouter>
      <AlgorithmComparison
        filteredData={rows}
        compareSet={new Set()}
        compareType={null}
        maxCompareReached={false}
        onToggleTransitionRow={() => {}}
      />
    </MemoryRouter>
  )

describe('Transition Guide — one row per classical algorithm', () => {
  const rsa = algorithmsData.filter(
    (t) =>
      t.classical === 'RSA' &&
      t.keySize === '2048-bit' &&
      t.function === 'Encryption/KEM' &&
      t.region === 'NIST'
  )

  it('the fixture has an algorithm with several paths in one region', () => {
    expect(new Set(rsa.map(transitionGroupKey)).size).toBeLessThan(rsa.length)
  })

  it('lists the paths of one algorithm in one row, and opens them on request', async () => {
    renderRows(rsa)
    const names = Array.from(
      new Set(rsa.map((t) => t.pqc.split(/\s*\(/)[0].trim()).filter(Boolean))
    )
    // The closed row names every successor and shows no path of its own.
    const closed = document.querySelector('table')?.textContent ?? ''
    for (const name of names) expect(closed).toContain(name)
    expect(screen.queryByText(/Public key size:/)).not.toBeInTheDocument()
    fireEvent.click(
      screen.getAllByRole('button', { name: /^Show the \d+ paths of RSA 2048-bit/ })[0]
    )
    // Opened, each path is a row of its own with its level and key size.
    expect((await screen.findAllByText(/Public key size:/)).length).toBeGreaterThanOrEqual(
      names.length
    )
  })

  it('counts rows by classical algorithm, not by path', () => {
    const groups = new Set(algorithmsData.map(transitionGroupKey))
    expect(groups.size).toBeLessThan(algorithmsData.length)
  })
})
