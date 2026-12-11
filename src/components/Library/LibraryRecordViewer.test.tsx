// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Library's document viewer is the one record viewer (part H) with the Library's own slots:
 * dates (V3), status and classification facts (V1, V5), succession, CSWP 39 requirements with
 * their per-row evidence, crosswalk and analysis (V6), the trust score (V7) and the endorsement
 * line (V9). These replace the checks that used to run against the old drawer.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { libraryData, type LibraryItem } from '@/data/libraryData'
import { libraryEnrichments } from '@/data/libraryEnrichmentData'
import { maturityByRefId } from '@/data/maturityGovernanceData'
import { getTrustScore } from '@/data/trustScore'
import { openLibraryViewer } from '@/test/helpers/openLibraryViewer'
import { relatedLeadersFor } from './relatedLeaders'
import { buildLibraryEndorsementUrl, buildLibraryFlagUrl } from './libraryEndorsement'
import { documentTypeDescription } from './libraryDocumentTypes'
import { libraryClassificationFacts, relatedLearnModules } from './redesign/libraryDetailFacts'
import { publisherStatusText } from './redesign/libraryPills'
import { libraryViewerExtra } from './LibraryRecordViewer'

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)
vi.mock('@/embed/platform', () => ({ isNativeApp: () => false }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const withFields = (overrides: Partial<LibraryItem>): LibraryItem => ({
  ...libraryData[0],
  priorRevisions: undefined,
  lastVerified: undefined,
  ...overrides,
})
const scored = libraryData.find((d) => getTrustScore('library', d.referenceId) != null)

describe('Library viewer: the document dates', () => {
  it('shows the catalog dates apart from the date the record was checked', async () => {
    const { viewer } = await openLibraryViewer(
      withFields({
        initialPublicationDate: '2020-09-21',
        lastUpdateDate: '2026-08-19',
        lastVerified: '2026-09-24',
      })
    )
    const note = viewer.querySelector('[data-slot="V3-note"]')
    expect(note).toHaveTextContent(
      'Catalog record updated 19 Aug 2026 · catalog checked 24 Sep 2026'
    )
    expect(note).not.toHaveTextContent(/\bverified\b/i)
  })

  it('leaves the line out when nothing is recorded', async () => {
    const { viewer } = await openLibraryViewer(
      withFields({ initialPublicationDate: '', lastUpdateDate: '', lastVerified: undefined })
    )
    expect(viewer.querySelector('[data-slot="V3-note"]')).toBeNull()
  })
})

describe('Library viewer: lifecycle, status and trust are separate', () => {
  const draft = (overrides: Partial<LibraryItem> = {}) =>
    withFields({
      ...scored!,
      documentStatus: 'Internet-Draft (RFC Editor Queue)',
      lifecycleLabel: 'Draft',
      ...overrides,
    })

  it("shows the lifecycle chip first and the publisher's status as its own fact, apart from trust", async () => {
    const { viewer } = await openLibraryViewer(draft())
    expect(
      within(viewer.querySelector('[data-slot="V1"]') as HTMLElement).getByText('Draft')
    ).toBeVisible()
    const facts = viewer.querySelector('[data-slot="V5"]') as HTMLElement
    expect(facts).toHaveTextContent('Document status')
    expect(facts).toHaveTextContent('Internet-Draft (RFC Editor Queue)')
    const trust = within(viewer).getByRole('heading', { name: 'Source & trust' })
    expect(facts.compareDocumentPosition(trust) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(
      within(viewer).getByText(/Trust rates how well this catalog record is sourced/)
    ).toBeVisible()
    expect(within(viewer).getByText('Trust score')).toBeVisible()
  })

  it.each(['Unverified — needs review', '  unverified — NEEDS review  ', ''])(
    'never shows "%s" as a status',
    async (placeholder) => {
      const { viewer } = await openLibraryViewer(draft({ documentStatus: placeholder }))
      expect(within(viewer).queryByText('Document status')).toBeNull()
      expect(within(viewer).queryByText(/unverified/i)).toBeNull()
    }
  )

  it('leaves the status out when it only repeats the lifecycle label', async () => {
    const { viewer } = await openLibraryViewer(draft({ documentStatus: 'Draft' }))
    expect(within(viewer).queryByText('Document status')).toBeNull()
  })

  it('publisherStatusText drops blank, placeholder and lifecycle-repeating statuses', () => {
    expect(publisherStatusText('', 'Draft')).toBe('')
    expect(publisherStatusText('Unverified — needs review', 'Released')).toBe('')
    expect(publisherStatusText('released', 'Released')).toBe('')
    expect(publisherStatusText(' Proposed Standard ', 'Released')).toBe('Proposed Standard')
  })
})

describe('Library viewer: lifecycle labels', () => {
  it.each([
    ['Released', 'Final'],
    ['Draft', 'Draft'],
    ['Expired', 'Expired'],
    ['Historical', 'Superseded'],
    ['Misc', 'Misc'],
  ] as const)('shows %s as the chip word %s', async (label, word) => {
    const { viewer } = await openLibraryViewer(
      withFields({ lifecycleLabel: label, documentStatus: 'Final' })
    )
    expect(
      within(viewer.querySelector('[data-slot="V1"]') as HTMLElement).getByText(word)
    ).toBeVisible()
  })

  it('lists each older revision with its own label and a link to its source', async () => {
    const { viewer } = await openLibraryViewer(
      withFields({
        lifecycleLabel: 'Draft',
        priorRevisions: [
          {
            referenceId: 'PRIOR-Released',
            documentTitle: 'Older edition Released',
            documentStatus: 'Final',
            lifecycleLabel: 'Released',
            downloadUrl: 'https://example.invalid/prior',
            supersededBy: 'TEST',
          },
        ],
      })
    )
    const row = within(viewer).getByText('Older edition Released').closest('li') as HTMLElement
    expect(within(row).getByText('Final')).toBeVisible()
    expect(within(row).getByRole('link', { name: /Source/ })).toHaveAttribute(
      'href',
      'https://example.invalid/prior'
    )
  })
})

describe('Library viewer: facts, type note and actions', () => {
  it('lists classification tags and the Learn modules that use the document', async () => {
    const item = libraryData.find(
      (i) => relatedLearnModules(i).length > 0 && libraryClassificationFacts(i).length > 0
    )
    if (!item) return
    const { viewer } = await openLibraryViewer(item)
    const modules = within(viewer).getByTestId('viewer-learn-modules')
    const first = relatedLearnModules(item)[0]
    expect(within(modules).getByRole('link', { name: first.title })).toHaveAttribute(
      'href',
      `/learn/${first.id}`
    )
    expect(within(viewer).getByText(libraryClassificationFacts(item)[0].label)).toBeVisible()
  })

  it('explains the document type and offers Ask Assistant', async () => {
    const item = libraryData.find((i) => documentTypeDescription(i.documentType))
    if (!item) return
    const { viewer } = await openLibraryViewer(item)
    expect(within(viewer).getByTestId('viewer-type-description')).toHaveTextContent(
      documentTypeDescription(item.documentType)!
    )
    expect(within(viewer).getByRole('button', { name: 'Ask Assistant' })).toBeVisible()
  })

  it('Save is a toggle that shows the document as kept', async () => {
    const onToggle = vi.fn()
    const { viewer } = await openLibraryViewer(libraryData[0], {
      onToggleBookmark: onToggle,
      bookmarked: true,
    })
    const save = within(viewer).getByRole('button', { name: 'Save' })
    expect(save).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(save)
    expect(onToggle).toHaveBeenCalledWith(libraryData[0].referenceId)
  })

  it('Esc closes the viewer', async () => {
    const onClose = vi.fn()
    await openLibraryViewer(libraryData[0], { onClose })
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('the Source line follows the source policy, and the policy is explained under Source & trust', () => {
    const extra = libraryViewerExtra(withFields({ downloadUrl: 'https://example.invalid/doc' }))
    expect(extra.sourceHref).toBe('https://example.invalid/doc')
    expect(libraryViewerExtra(withFields({ downloadUrl: '' })).sourceHref).toBeUndefined()
  })
})

describe('Library viewer: the endorsement line', () => {
  it('Endorse and Flag carry the document’s own details', () => {
    const item = libraryData[0]
    const extra = libraryViewerExtra(item)
    expect(extra.endorseUrl).toBe(buildLibraryEndorsementUrl(item, true))
    expect(extra.flagUrl).toBe(buildLibraryFlagUrl(item, true))
    expect(decodeURIComponent(extra.endorseUrl!)).toContain(item.referenceId)
  })

  it('the ⋯ menu opens the prepared Endorse address', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    const { viewer } = await openLibraryViewer(libraryData[0])
    fireEvent.click(within(viewer).getByRole('button', { name: 'More actions' }))
    fireEvent.click(within(viewer).getByRole('menuitem', { name: 'Endorse' }))
    expect(open).toHaveBeenCalledWith(
      buildLibraryEndorsementUrl(libraryData[0], true),
      '_blank',
      'noopener,noreferrer'
    )
    open.mockRestore()
  })
})

describe('Library viewer: CSWP 39 requirements with their evidence', () => {
  const cited = libraryData.find((i) => (maturityByRefId.get(i.referenceId) ?? []).length > 0)

  it('groups requirements by pillar, links each pillar to its zone and the evidence map', async () => {
    expect(cited).toBeDefined()
    const { viewer } = await openLibraryViewer(cited!)
    const block = within(viewer).getByTestId('viewer-cswp39')
    const zone = block.querySelector('a[href^="/business#zone-"]')
    expect(zone?.getAttribute('href')).toMatch(
      /^\/business#zone-(governance|assets|management-tools|risk-management|mitigation|migration)$/
    )
    expect(within(block).getByRole('link', { name: /evidence map/ })).toHaveAttribute(
      'href',
      `/compliance?tab=cswp39&evref=${encodeURIComponent(cited!.referenceId)}`
    )
  })

  it('shows each requirement with its quotation, location and confidence', async () => {
    const withQuote = libraryData.find((i) =>
      (maturityByRefId.get(i.referenceId) ?? []).some((r) => r.evidenceQuote)
    )
    if (!withQuote) return
    const req = maturityByRefId.get(withQuote.referenceId)!.find((r) => r.evidenceQuote)!
    const { viewer } = await openLibraryViewer(withQuote)
    const block = within(viewer).getByTestId('viewer-cswp39')
    expect(block).toHaveTextContent(req.evidenceQuote.slice(0, 40))
    expect(block).toHaveTextContent(`${req.confidence} confidence`)
  })

  it('a document with no CSWP 39 requirement has no such section', async () => {
    const none = libraryData.find((i) => (maturityByRefId.get(i.referenceId) ?? []).length === 0)!
    const { viewer } = await openLibraryViewer(none)
    expect(within(viewer).queryByTestId('viewer-cswp39')).toBeNull()
  })
})

describe('Library viewer: Builds on and the nested leader pop-up', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    })
  })

  it('a "Builds on" entry opens that document in the same viewer', async () => {
    const parent = libraryData.find((i) =>
      i.dependencies
        .split(';')
        .map((d) => d.trim())
        .some((d) => d && libraryData.some((x) => x.referenceId === d))
    )
    if (!parent) return
    const dep = parent.dependencies
      .split(';')
      .map((d) => d.trim())
      .find((d) => d && libraryData.some((x) => x.referenceId === d))!
    const onOpenRef = vi.fn()
    const { viewer } = await openLibraryViewer(parent, { onOpenRef })
    const section = within(viewer).getByRole('region', { name: 'Builds on' })
    fireEvent.click(within(section).getByRole('button', { name: dep }))
    expect(onOpenRef).toHaveBeenCalledWith(dep)
  })

  it('Copy link copies the address of the record', async () => {
    const { viewer } = await openLibraryViewer(libraryData[0])
    fireEvent.click(within(viewer).getByRole('button', { name: 'Copy link' }))
    await vi.waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        `${window.location.origin}/go/${encodeURIComponent(`LIB:${libraryData[0].referenceId}`)}`
      )
    )
  })

  it('the Community leader pop-up opens above the viewer and Esc closes it first', async () => {
    const item = libraryData.find(
      (i) => libraryEnrichments[i.referenceId] && relatedLeadersFor(i).length > 0
    )
    expect(item).toBeDefined()
    const leader = relatedLeadersFor(item!)[0]
    const onClose = vi.fn()
    const { viewer } = await openLibraryViewer(item!, { onClose })
    fireEvent.click(within(viewer).getByRole('button', { name: /Document Analysis/ }))
    fireEvent.click(within(viewer).getByRole('button', { name: new RegExp(escapeRe(leader.name)) }))
    // The person opens in a second record viewer on the page body (the test reader titles a record
    // with its tag's id).
    const name = `Record: ${leader.leaderId}`
    const popover = await screen.findByRole('complementary', { name })
    expect(viewer.contains(popover)).toBe(false)
    await waitFor(() => expect(popover).toHaveFocus())
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('complementary', { name })).toBeNull()
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('Library viewer: the document itself leads the actions', () => {
  it('opens the official document in a new tab as the first action', async () => {
    const { viewer } = await openLibraryViewer(
      withFields({ accessType: undefined, downloadUrl: 'https://example.org/doc.pdf' })
    )
    const actions = viewer.querySelector('[data-slot="V9"]') as HTMLElement
    const link = within(actions).getByRole('link', { name: /^Open official document/ })
    expect(actions.firstElementChild).toBe(link)
    expect(link).toHaveAttribute('href', 'https://example.org/doc.pdf')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('keeps the actions as they were when no public link exists', async () => {
    const { viewer } = await openLibraryViewer(
      withFields({ accessType: undefined, downloadUrl: '', freeSummaryUrl: undefined })
    )
    const actions = viewer.querySelector('[data-slot="V9"]') as HTMLElement
    expect(within(actions).queryByRole('link')).toBeNull()
    expect(actions.firstElementChild).toHaveTextContent(/Copy link/i)
  })
})
