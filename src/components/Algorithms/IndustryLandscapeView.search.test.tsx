// SPDX-License-Identifier: AGPL-3.0-only
/** The Industry Landscape's search box (`?landscapeQ=`) and quantum-risk chips. Real landscape data. */
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import {
  useCaseHasDecryptLaterRisk as decryptLater,
  useCaseHasForgeLaterRisk as forgeLater,
} from '../World/worldCrypto'
import { IndustryLandscapeView } from './IndustryLandscapeView'
import { searchUseCases } from './landscapeSearch'

const { useCases } = loadIndustryLandscape()
const byId = new Map(useCases.map((u) => [u.useCaseId, u]))

function Probe() {
  return <span data-testid="url">{useLocation().search}</span>
}
const url = () => new URLSearchParams(screen.getByTestId('url').textContent ?? '')
const renderAt = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/algorithms?tab=landscape${search}`]}>
      <IndustryLandscapeView />
      <Probe />
    </MemoryRouter>
  )
const cards = () => [...document.querySelectorAll<HTMLElement>('[data-use-case]')]
const box = () => screen.getByRole('searchbox', { name: 'Search use cases' })

describe('searchUseCases', () => {
  const ids = (q: string) => searchUseCases(useCases, q).map((u) => u.useCaseId)

  it('finds a use case by name, protocol and algorithm, whatever the case', () => {
    expect(ids('passport')).toContain('id-emrtd-passport')
    expect(ids('DNSSEC')).toContain('cross-dnssec')
    expect(ids('lms')).toEqual(expect.arrayContaining(['hlth-devices', 'iot-firmware']))
  })

  it('needs every word, and an empty search keeps the whole list', () => {
    expect(ids('passport lms').length).toBeLessThan(ids('lms').length)
    expect(ids('  ')).toHaveLength(useCases.length)
    expect(ids('zzzz')).toEqual([])
  })
})

describe('the search box', () => {
  it('lists matches from every industry, keeps fast typing and writes the address', async () => {
    renderAt('')
    for (const typed of ['p', 'pas', 'passport'])
      fireEvent.change(box(), { target: { value: typed } })
    await waitFor(() => expect(url().get('landscapeQ')).toBe('passport'))
    expect(box()).toHaveValue('passport')
    expect(cards().map((c) => c.dataset.useCase)).toEqual(
      searchUseCases(useCases, 'passport').map((u) => u.useCaseId)
    )
  })

  it('opens from a shared address, and says so when nothing matches', async () => {
    renderAt('&landscapeQ=zzzz')
    expect(box()).toHaveValue('zzzz')
    expect(screen.getByText('No use case matches “zzzz”.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /clear/i }))
    await waitFor(() => expect(url().has('landscapeQ')).toBe(false))
    expect(box()).toHaveValue('')
  })

  it('narrows the open industry', () => {
    const { industry } = byId.get('hlth-devices')!
    renderAt(`&industry=${encodeURIComponent(industry)}&landscapeQ=LMS`)
    const expected = searchUseCases(useCases, 'LMS').filter((u) => u.industry === industry)
    expect(cards()).toHaveLength(expected.length)
  })
})

describe('the quantum-risk chips', () => {
  it('say in words what the World says about the same use case', () => {
    renderAt('&industry=Cross-Industry')
    expect(screen.getByTestId('quantum-risk-legend')).toBeInTheDocument()
    expect(cards().length).toBeGreaterThan(5)
    for (const card of cards()) {
      const uc = byId.get(card.dataset.useCase!)!
      const has = (label: RegExp) => within(card).queryByText(label) !== null
      expect(has(/^Decrypt later$/), uc.useCaseId).toBe(decryptLater(uc))
      expect(has(/^Forge later$/), uc.useCaseId).toBe(forgeLater(uc))
      expect(has(/^(Already|Partly) post-quantum/), uc.useCaseId).toBe(
        uc.migrationStatus === 'production'
      )
    }
  })

  it('says which part has moved when signatures are still classical', () => {
    renderAt(`&industry=${encodeURIComponent(byId.get('it-ssh')!.industry)}`)
    expect(screen.getAllByText('Partly post-quantum: key exchange only').length).toBeGreaterThan(0)
  })
})
