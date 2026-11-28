// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { TimelineView, storedRegionDefault } from './TimelineView'
import { timelineData, eventLinkKey } from '../../data/timelineData'
import { usePersonaStore } from '@/store/usePersonaStore'

vi.mock('@/services/search/useSemanticSearch', () => ({
  useSemanticSearch: vi.fn(() => ({ hits: [], mode: 'idle' as const, loading: false })),
}))
vi.mock('@/services/knowledge/knowledgeReader', () => ({
  loadKnowledgeReader: () => new Promise(() => {}),
}))

function Probe() {
  const loc = useLocation()
  return <div data-testid="location-search">{loc.search}</div>
}
const renderAt = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/timeline${search}`]}>
      <TimelineView />
      <Probe />
    </MemoryRouter>
  )
const params = () => new URLSearchParams(screen.getByTestId('location-search').textContent ?? '')

const ALL = timelineData.flatMap((c) => c.bodies.flatMap((b) => b.events))
const GOV = ALL.find((e) => e.entityType === 'government' && e.eventId)!
const OTHER_COUNTRY = timelineData.find((c) => c.countryName !== GOV.countryName)!.countryName

describe('TimelineView ?open= deep link', () => {
  beforeEach(() => {
    usePersonaStore.getState().setRegion(null)
    usePersonaStore.setState({ selectedPersona: null })
  })

  it('an unknown event gives a not-found notice and the param is dropped', () => {
    renderAt('?open=no-such-event-xyz')
    expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent('no-such-event-xyz')
    expect(params().has('open')).toBe(false)
  })

  it('an older ?event= link is rewritten to ?open= and canonicalised to the tag', () => {
    renderAt(`?event=${encodeURIComponent(GOV.title)}`)
    expect(params().has('event')).toBe(false)
    expect(params().get('open')).toBe(`TL:${eventLinkKey(GOV)}`)
  })

  it('an event hidden by ?cat and another country widens and says so', () => {
    renderAt(
      `?cat=standards&country=${encodeURIComponent(OTHER_COUNTRY)}&open=${encodeURIComponent(`TL:${GOV.eventId}`)}`
    )
    expect(screen.getByTestId('deeplink-notice-widened')).toBeInTheDocument()
    const p = params()
    expect(p.getAll('cat')).toEqual(expect.arrayContaining(['standards', 'government']))
    expect(p.get('country')).toBe(GOV.countryName)
    expect(p.get('open')).toBe(`TL:${GOV.eventId}`)
  })

  it('Undo restores the previous filters and drops the record', () => {
    renderAt(
      `?cat=standards&country=${encodeURIComponent(OTHER_COUNTRY)}&open=${encodeURIComponent(`TL:${GOV.eventId}`)}`
    )
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    const p = params()
    expect(p.getAll('cat')).toEqual(['standards'])
    expect(p.get('country')).toBe(OTHER_COUNTRY)
    expect(p.has('open')).toBe(false)
  })

  it('an event hidden by the kind facet clears it, with a notice', () => {
    const other = GOV.type === 'Phase' ? 'milestone' : 'phase'
    renderAt(`?kind=${other}&open=${encodeURIComponent(`TL:${GOV.eventId}`)}`)
    expect(screen.getByTestId('deeplink-notice-widened')).toHaveTextContent(
      'cleared the phase/type filter'
    )
    expect(params().has('kind')).toBe(false)
  })

  it('a stored region that hides the event switches to its country', () => {
    const outside = ALL.find((e) => e.countryName === 'France' && e.eventId)!
    usePersonaStore.getState().setRegion('apac')
    renderAt(`?open=${encodeURIComponent(`TL:${outside.eventId}`)}`)
    expect(screen.getByTestId('deeplink-notice-widened')).toBeInTheDocument()
    expect(params().get('country')).toBe(outside.countryName)
  })

  it('a visible event needs no notice', () => {
    renderAt(`?open=${encodeURIComponent(`TL:${GOV.eventId}`)}`)
    expect(screen.queryByTestId('deeplink-notice-widened')).toBeNull()
    expect(screen.queryByTestId('deeplink-notice-not-found')).toBeNull()
    expect(params().get('open')).toBe(`TL:${GOV.eventId}`)
  })

  it('?country= stays a filter and is not rewritten to ?open=', () => {
    renderAt(`?country=${encodeURIComponent(OTHER_COUNTRY)}`)
    expect(params().get('country')).toBe(OTHER_COUNTRY)
    expect(params().has('open')).toBe(false)
  })
})

describe('storedRegionDefault', () => {
  it("a stored 'global' region does not hide a country event", () => {
    expect(storedRegionDefault('global')).toBeNull()
    expect(storedRegionDefault('apac')).toBe('apac')
    expect(storedRegionDefault(null)).toBeNull()
  })
})
