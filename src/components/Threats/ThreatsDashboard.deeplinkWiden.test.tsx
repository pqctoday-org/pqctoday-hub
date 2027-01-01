// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Deep-link remediation PR 1: ?id= for a draft/unknown threat says so; a
 * threat hidden by the page's scoping (persona default, "My threats only",
 * link filters) widens exactly those filters with Undo; removing ?id closes
 * the dialog; and the row is scrolled to once the dialog closes. Real data.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useEffect } from 'react'
import { render, screen, act, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import '@testing-library/jest-dom'
import { draftThreatIndustries, threatsData } from '@/data/threatsData'
import {
  THREAT_RECORD_TYPE_LABELS,
  isImplementationAttack,
  isThreatScenario,
} from '@/data/threatRecordTypes'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { PERSONA_THREATS_DEFAULT_INDUSTRIES, INDUSTRY_TO_THREATS_MAP } from '@/data/personaConfig'
import { ThreatsDashboard } from './ThreatsDashboard'
import { Button } from '@/components/ui/button'

// No persona carries default industries any more (owner decisions, 15 Oct 2026),
// but the persona-default scope mechanism remains; give executive a fixture
// default here so these tests keep covering it.
vi.mock('@/data/personaConfig', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/data/personaConfig')>()
  return {
    ...actual,
    PERSONA_THREATS_DEFAULT_INDUSTRIES: {
      ...actual.PERSONA_THREATS_DEFAULT_INDUSTRIES,
      executive: ['Finance & Banking', 'Government & Defense', 'Cross-cutting & Other'],
    },
  }
})

vi.mock('./ThreatViewerHost', () => ({
  ThreatViewerHost: ({
    threat,
    onClose,
  }: {
    threat: { threatId: string }
    onClose: () => void
  }) => (
    <div role="dialog">
      {threat.threatId}
      <Button onClick={onClose}>close dialog</Button>
    </div>
  ),
}))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))
vi.mock('@/services/search/useSemanticSearch', () => ({
  useSemanticSearch: vi.fn(() => ({ hits: [], mode: 'idle' as const, loading: false })),
}))

const probe = { search: '', navigate: null as ReturnType<typeof useNavigate> | null }
function Probe() {
  const { search } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    probe.search = search
    probe.navigate = navigate
  }, [search, navigate])
  return null
}
const renderAt = (qs: string) =>
  render(
    <MemoryRouter initialEntries={[`/threats${qs}`]}>
      <ThreatsDashboard />
      <Probe />
    </MemoryRouter>
  )
const param = (k: string) => new URLSearchParams(probe.search).get(k)

describe('ThreatsDashboard ?id= deep links', () => {
  const scrollIntoView = vi.fn()
  beforeEach(() => {
    scrollIntoView.mockReset()
    Element.prototype.scrollIntoView = scrollIntoView
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([
      {} as DOMRect,
    ] as unknown as DOMRectList)
  })
  afterEach(() => {
    vi.restoreAllMocks()
    act(() => {
      usePersonaStore.getState().setPersona(null)
      useBookmarkStore.setState({ showOnlyThreats: false, myThreats: [] })
    })
  })

  it('a draft id shows a not-found notice that says it is unpublished', async () => {
    const draftId = [...draftThreatIndustries.keys()][0]
    expect(draftId, 'fixture: no drafted threat in the CSV').toBeDefined()
    renderAt(`?id=${encodeURIComponent(draftId)}`)
    expect(await screen.findByTestId('deeplink-notice-not-found')).toHaveTextContent(
      /isn't published yet/
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('an unknown id shows a not-found notice', async () => {
    renderAt('?id=NOPE-999')
    expect(await screen.findByTestId('deeplink-notice-not-found')).toHaveTextContent('NOPE-999')
  })

  it('widens link filters that exclude the threat, and Undo restores them', async () => {
    const t = threatsData[0]
    const other = threatsData.find((x) => x.criticality !== t.criticality)!
    renderAt(`?id=${t.threatId}&criticality=${encodeURIComponent(other.criticality)}&q=zzzzzz`)
    expect(await screen.findByTestId('deeplink-notice-widened')).toHaveTextContent(t.threatId)
    await waitFor(() => expect(param('q')).toBeNull())
    expect(param('criticality')).toBeNull()
    expect(param('open')).toBe(t.threatId)
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(param('q')).toBe('zzzzzz'))
    expect(param('open')).toBeNull()
  })

  // The override is per-visit (same model as Timeline's "My countries only"):
  // the saved setting in the pqc-bookmarks store is never rewritten by a link.
  it('turns off a saved "My threats only" for this visit only, keeping the saved setting', async () => {
    const other = threatsData[1]
    useBookmarkStore.setState({ showOnlyThreats: true, myThreats: [other.threatId] })
    const t = threatsData[0]
    renderAt(`?id=${t.threatId}`)
    expect(await screen.findByTestId('deeplink-notice-widened')).toHaveTextContent(
      /My threats only” for this visit/
    )
    expect(useBookmarkStore.getState().showOnlyThreats).toBe(true)
    // The page itself shows the filter as off while the link is honoured.
    expect(screen.getByRole('button', { name: /My \(1\)/ })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
  })

  it('Undo turns "My threats only" back on for the visit', async () => {
    const other = threatsData[1]
    useBookmarkStore.setState({ showOnlyThreats: true, myThreats: [other.threatId] })
    const t = threatsData[0]
    renderAt(`?id=${t.threatId}`)
    await screen.findByTestId('deeplink-notice-widened')
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(param('open')).toBeNull())
    expect(screen.getByRole('button', { name: /My \(1\)/ })).toHaveAttribute('aria-pressed', 'true')
    expect(useBookmarkStore.getState().showOnlyThreats).toBe(true)
  })

  it("adds the threat's industry to the persona-default scope", async () => {
    usePersonaStore.getState().setPersona('executive')
    usePersonaStore.setState({ selectedIndustries: [] })
    const scope = (PERSONA_THREATS_DEFAULT_INDUSTRIES.executive ?? []).flatMap(
      (k) => INDUSTRY_TO_THREATS_MAP[k] ?? []
    )
    const outside = threatsData.find((t) => !scope.includes(t.industry))!
    renderAt(`?id=${outside.threatId}`)
    expect(await screen.findByTestId('deeplink-notice-widened')).toHaveTextContent(/default scope/)
  })

  it('removing ?id on the same route closes the dialog', async () => {
    const t = threatsData[0]
    renderAt(`?id=${t.threatId}`)
    expect(await screen.findByRole('dialog', {}, { timeout: 15_000 })).toHaveTextContent(t.threatId)
    await act(async () => {
      probe.navigate?.('/threats', { replace: true })
    })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('scrolls to the linked row once the dialog closes', async () => {
    // The list is sorted by criticality and shows 25 rows at first; a row that is not shown cannot be scrolled to.
    const t = threatsData.find((x) => x.criticality === 'Critical' && isThreatScenario(x))!
    renderAt(`?id=${t.threatId}`)
    fireEvent.click(
      await screen.findByRole('button', { name: 'close dialog' }, { timeout: 15_000 })
    )
    await waitFor(() =>
      expect(
        (scrollIntoView.mock.contexts as HTMLElement[]).some(
          (el) => el.getAttribute('data-record-tag') === t.threatId
        )
      ).toBe(true)
    )
  })

  const attack = threatsData.find(isImplementationAttack)
  it.runIf(attack)(
    'opens an implementation attack among the scenarios, labelled, without leaving the list',
    async () => {
      renderAt(`?open=${attack!.threatId}`)
      const dialog = await screen.findByRole('dialog', {}, { timeout: 15_000 })
      expect(dialog).toHaveTextContent(attack!.threatId)
      expect(param('type')).toBeNull()
      expect(screen.getAllByText('Implementation attack').length).toBeGreaterThan(0)
      expect(THREAT_RECORD_TYPE_LABELS[attack!.recordType!]).toBe('Implementation attack')
    }
  )

  // Skipped once no background record is published any more.
  const nonScenario = threatsData.find((x) => !isThreatScenario(x))
  it.runIf(nonScenario)(
    'shows the background records when deep-linking to a non-scenario record, and Undo restores threat scenarios',
    async () => {
      renderAt(`?id=${nonScenario!.threatId}`)
      expect(await screen.findByTestId('deeplink-notice-widened')).toHaveTextContent(
        /switched to the list it belongs to/
      )
      await waitFor(() => expect(param('type')).toBe('background'))
      fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
      await waitFor(() => expect(param('type')).toBeNull())
      expect(param('open')).toBeNull()
    }
  )
})
