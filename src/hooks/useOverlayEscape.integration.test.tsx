// SPDX-License-Identifier: AGPL-3.0-only
/**
 * One Escape closes only the TOPMOST overlay — proved on the real
 * stacked pairs that used to close together on a single press:
 *   RevisionDrilldownPanel over the framework record viewer,
 *   FrameworkConceptGraphModal over the framework record viewer,
 *   a person's record viewer over the Library record viewer,
 *   and a global modal (the ⌘K CommandPalette) over the framework record viewer.
 * Each nested overlay is opened through its parent's own UI.
 */
import { useState } from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Button } from '@/components/ui/button'
import '@testing-library/jest-dom'
import { complianceFrameworks, conceptIdForFramework } from '@/data/complianceData'
import { hasGraphEdges } from '@/utils/conceptXwalkGraph'
import { libraryData } from '@/data/libraryData'
import { libraryEnrichments } from '@/data/libraryEnrichmentData'
import { relatedLeadersFor } from '@/components/Library/relatedLeaders'
import { FrameworkViewerHost } from '@/components/Compliance/redesign/FrameworkViewerHost'
import { LibraryRecordViewer } from '@/components/Library/LibraryRecordViewer'
import { CommandPalette } from '@/components/Search/CommandPalette'
import type { RevisionEntry } from '@/hooks/useRevisions'
import { overlayStackDepth } from './useOverlayEscape'
import { bodyScrollLockCount } from './useBodyScrollLock'

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)
vi.mock('@/embed/platform', () => ({ isNativeApp: () => false }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn() } }))
vi.mock('@/components/ui/AskAssistantButton', () => ({ AskAssistantButton: () => null }))
vi.mock('@/components/Compliance/FrameworkConceptGraph', () => ({
  FrameworkConceptGraph: () => null,
}))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

const drawerFw = complianceFrameworks[0]!
const REVISION = {
  pr_number: 42,
  merge_sha: '0123456789abcdef',
  merge_timestamp: '2026-05-08T00:00:00Z',
  change_type: 'manual_data_correction',
  domain: 'compliance',
  scope_summary: 'Update refs',
  rows_affected: 1,
  module_id: null,
  tool_id: null,
  record_ids: [drawerFw.id],
  reviewer_id: 'alice',
  reviewer_display: 'Alice',
  approval_method: 'github',
  approved_via: null,
  proxy_github_handle: null,
  authored_by_llm: false,
  confidence_delta: null,
} as unknown as RevisionEntry

// Hoisted: the mock factory runs at import time, before REVISION exists.
const revs = vi.hoisted(() => ({ list: [] as RevisionEntry[] }))
vi.mock('@/hooks/useRevisions', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/useRevisions')>()
  return {
    ...actual,
    useRevisions: () => ({
      revisions: revs.list,
      isLoading: false,
      byDomain: (d: string) => actual.byDomain(revs.list, d),
      byRecord: (d: string, id: string) => actual.byRecord(revs.list, d, id),
    }),
  }
})

const esc = () => fireEvent.keyDown(document, { key: 'Escape' })
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

describe('Stacked overlays — one Escape closes only the top one', () => {
  beforeEach(() => {
    revs.list = [REVISION]
    expect(overlayStackDepth()).toBe(0)
  })

  it('RevisionDrilldownPanel over the framework record viewer', () => {
    function Host() {
      const [open, setOpen] = useState(true)
      return (
        <FrameworkViewerHost
          framework={open ? drawerFw : null}
          pillar="comply"
          onClose={() => setOpen(false)}
        />
      )
    }
    render(
      <MemoryRouter>
        <Host />
      </MemoryRouter>
    )
    const viewer = screen.getByRole('complementary', { name: /^Record:/ })
    fireEvent.click(within(viewer).getByRole('button', { name: /Reviewed/ }))
    // The history opens in a second record viewer, beside the page like the first: nothing locks it.
    // Both viewers carry the framework's name; the history is the one that says so.
    const history = screen
      .getAllByRole('complementary', { name: `Record: ${drawerFw.label}` })
      .find((el) => el.textContent?.includes('Revision history'))!
    expect(history).toBeDefined()
    expect(viewer.contains(history)).toBe(false)
    expect(bodyScrollLockCount()).toBe(0)

    esc()
    expect(screen.queryByText('Revision history')).toBeNull()
    expect(screen.getByRole('complementary', { name: /^Record:/ })).toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')

    esc()
    expect(screen.queryByRole('complementary', { name: /^Record:/ })).toBeNull()
    expect(document.body.style.overflow).toBe('')
  })

  it('FrameworkConceptGraphModal inside the framework record viewer', () => {
    const fw = complianceFrameworks.find((f) => {
      const id = conceptIdForFramework(f)
      return id !== undefined && hasGraphEdges(id)
    })
    expect(fw).toBeDefined()
    function Host() {
      const [open, setOpen] = useState(true)
      return (
        <FrameworkViewerHost
          framework={open ? fw! : null}
          pillar="comply"
          onClose={() => setOpen(false)}
        />
      )
    }
    render(
      <MemoryRouter>
        <Host />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open concept graph' }))
    // The graph opens inside the record viewer, not over it: it is not an overlay, so Esc closes the viewer.
    expect(
      screen.getByRole('button', { name: /Concept Graph \(IR 8477 xwalk\)/ })
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).toBe('')

    esc()
    expect(screen.queryByRole('complementary', { name: /^Record:/ })).toBeNull()
    expect(document.body.style.overflow).toBe('')
  })

  it('LeaderDetailPopover over the Library record viewer', async () => {
    const item = libraryData.find(
      (i) => libraryEnrichments[i.referenceId] && relatedLeadersFor(i).length > 0
    )
    expect(item).toBeDefined()
    const leader = relatedLeadersFor(item!)[0]!
    function Host() {
      const [open, setOpen] = useState(true)
      return <LibraryRecordViewer item={open ? item! : null} onClose={() => setOpen(false)} />
    }
    render(
      <MemoryRouter>
        <Host />
      </MemoryRouter>
    )
    const viewer = await screen.findByRole('complementary', { name: /^Record:/ })
    fireEvent.click(within(viewer).getByRole('button', { name: /Document Analysis/ }))
    fireEvent.click(within(viewer).getByRole('button', { name: new RegExp(escapeRe(leader.name)) }))
    // The person opens in a second record viewer over the Library's (the test reader titles a
    // record with its tag's id).
    const leaderViewer = await screen.findByRole('complementary', {
      name: `Record: ${leader.leaderId}`,
    })
    expect(leaderViewer).toBeInTheDocument()

    esc()
    expect(screen.queryByRole('complementary', { name: `Record: ${leader.leaderId}` })).toBeNull()
    expect(screen.getByRole('complementary', { name: /^Record:/ })).toBeInTheDocument()

    esc()
    expect(screen.queryByRole('complementary', { name: /^Record:/ })).toBeNull()
  })

  it('CommandPalette (⌘K) over the framework record viewer', async () => {
    function Host() {
      const [drawer, setDrawer] = useState(true)
      const [palette, setPalette] = useState(false)
      return (
        <>
          <FrameworkViewerHost
            framework={drawer ? drawerFw : null}
            pillar="comply"
            onClose={() => setDrawer(false)}
          />
          <Button type="button" onClick={() => setPalette(true)}>
            open palette
          </Button>
          <CommandPalette isOpen={palette} onClose={() => setPalette(false)} />
        </>
      )
    }
    render(
      <MemoryRouter>
        <Host />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: 'open palette', hidden: true }))
    const input = screen.getByRole('combobox', { name: 'Search' })
    input.focus()

    fireEvent.keyDown(input, { key: 'Escape' })
    // The palette animates out (AnimatePresence); the drawer must stay.
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Search PQC Today' })).toBeNull()
    )
    expect(screen.getByRole('complementary', { name: /^Record:/ })).toBeInTheDocument()

    esc()
    expect(screen.queryByRole('complementary', { name: /^Record:/ })).toBeNull()
  })
})
