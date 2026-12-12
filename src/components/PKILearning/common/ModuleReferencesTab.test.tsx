// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, it, expect, afterEach } from 'vitest'
import { ModuleReferencesTab } from './ModuleReferencesTab'
import { MODULE_CITED_STANDARDS } from '@/data/moduleContentRegistry'
import { findLibraryItemByRef, getLibraryItemsForModule } from '@/data/libraryData'
import { resolveLibrarySourceAction } from '@/components/Library/librarySourceAction'
import { findCollectionReference } from '@/data/referenceCollections'
import { useModuleStore } from '@/store/useModuleStore'
import { MANIFEST_BY_ID } from '../manifest/registry'
import manifest from '../modules/CcEuccCertification/manifest'

/**
 * Guards the seam added 2026-08-21.
 *
 * Before it, this tab rendered only `getLibraryItemsForModule()` — the LIBRARY's
 * view of which documents belong to a module, via its `module_ids` column. What
 * the module's own content.ts cited was shown nowhere. Measured across the
 * corpus at the time, 47 of 64 modules cited at least one standard that never
 * appeared in their References tab: 152 documents in total.
 *
 * These assert the module's half is rendered, linked into the Library, and not
 * duplicated by the library half.
 */
function renderTab(moduleId: string) {
  return render(
    <MemoryRouter>
      <ModuleReferencesTab moduleId={moduleId} />
    </MemoryRouter>
  )
}

describe('ModuleReferencesTab — cited standards', () => {
  it('renders every standard the module cites, linked by reference id', () => {
    const cited = MODULE_CITED_STANDARDS['quantum-threats']
    expect(cited?.length ?? 0).toBeGreaterThan(0)
    renderTab('quantum-threats')

    expect(screen.getByText('Cited in this module')).toBeInTheDocument()
    for (const std of cited) {
      const link = screen.getByRole('link', { name: std.title || std.id })
      // A document moved to the AI or Quantum references opens there.
      const moved = findCollectionReference(std.id)?.pageLink
      expect(link).toHaveAttribute('href', moved ?? `/library?ref=${encodeURIComponent(std.id)}`)
    }
  })

  it('does not repeat a cited standard in the library-derived list below it', () => {
    const moduleId = 'quantum-threats'
    const citedIds = new Set((MODULE_CITED_STANDARDS[moduleId] ?? []).map((s) => s.id))
    const overlap = getLibraryItemsForModule(moduleId).filter((i) => citedIds.has(i.referenceId))
    // The fixture is only meaningful if the two sets actually overlap.
    expect(overlap.length).toBeGreaterThan(0)

    renderTab(moduleId)
    for (const item of overlap) {
      // Once as a cited standard, never a second time as a "further" reference.
      expect(screen.getAllByText(item.documentTitle)).toHaveLength(1)
    }
  })

  it('lists the references as a list with a type chip on each row, never a nested tab bar', () => {
    renderTab('quantum-threats')
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    // eslint-disable-next-line testing-library/no-node-access
    const rows = document.querySelectorAll('[data-related-tab] > li')
    expect(rows.length).toBeGreaterThan(0)
    for (const row of Array.from(rows)) {
      // eslint-disable-next-line testing-library/no-node-access
      expect(row.querySelector('[data-chip-family="category"]')).not.toBeNull()
    }
  })

  it('de-dupes a module citing the same standard twice', () => {
    const moduleId = 'soc-implementation-pqc'
    const original = MODULE_CITED_STANDARDS[moduleId] ?? []
    expect(original.length).toBeGreaterThan(0)
    const duplicate = original[0]
    MODULE_CITED_STANDARDS[moduleId] = [...original, duplicate]
    try {
      renderTab(moduleId)
      expect(screen.getAllByRole('link', { name: duplicate.title || duplicate.id })).toHaveLength(1)
    } finally {
      MODULE_CITED_STANDARDS[moduleId] = original
    }
  })

  it('still renders for a module with no cited standards', () => {
    const unknown = 'not-a-real-module-id'
    expect(MODULE_CITED_STANDARDS[unknown]).toBeUndefined()
    renderTab(unknown)
    expect(screen.getByText('No references yet.')).toBeInTheDocument()
  })
})

/**
 * Path scoping (2026-09-25). The four certification schemes are alternative
 * curricula, so a PCI learner had been shown 21 CMVP documents and 8 Common
 * Criteria ones alongside their own.
 *
 * The rule is PathScoped's: a reference the manifest does not map is shared
 * and shows on every path. The no-path case therefore has to stay byte-for-byte
 * what it was, which is what the first test here pins — a filter that dropped
 * untagged references would still satisfy every test above, since neither
 * module those use declares learnPaths at all.
 */
describe('ModuleReferencesTab — learn-path scoping', () => {
  // LM-065's scheme paths moved to the deep dives on 2026-09-27. LM-067
  // (FIPS/PCI) was split again the same day into single-route modules, so
  // LM-068 (cc / eucc-eidas paths) is the certification module that still
  // carries learn paths and referencePaths.
  const CERT = 'cc-eucc-certification'
  const titleOf = (id: string) => MODULE_CITED_STANDARDS[CERT]?.find((s) => s.id === id)?.title

  afterEach(() => {
    useModuleStore.getState().setActiveLearnPath(CERT, '')
  })

  it('shows every cited standard when no path is chosen', () => {
    useModuleStore.getState().setActiveLearnPath(CERT, '')
    renderTab(CERT)
    for (const id of ['COMMON-CRITERIA', 'eIDAS-2-Regulation']) {
      expect(screen.getAllByRole('link', { name: titleOf(id) || id }).length).toBeGreaterThan(0)
    }
  })

  it('hides the other schemes when a path is chosen', () => {
    useModuleStore.getState().setActiveLearnPath(CERT, 'eucc-eidas')
    renderTab(CERT)
    expect(
      screen.getAllByRole('link', {
        name: titleOf('eIDAS-2-Regulation') || 'eIDAS-2-Regulation',
      }).length
    ).toBeGreaterThan(0)
    for (const id of ['COMMON-CRITERIA', 'CC-2022-PART3']) {
      expect(screen.queryByRole('link', { name: titleOf(id) || id })).not.toBeInTheDocument()
    }
  })

  it('scopes every LM-068 reference to a path (no untagged row to fall through)', () => {
    // Since the 2026-09-27 split every document LM-068 cites belongs to one
    // or both of its paths, so all of them are path-tagged. The rule that an UNTAGGED
    // reference stays visible on every path is pinned with a fixture in
    // manifest/learnPathScope.test.ts ("path B … does see the shared one").
    const cited = MODULE_CITED_STANDARDS[CERT] ?? []
    expect(cited.length).toBeGreaterThan(0)
    for (const std of cited) {
      expect(manifest.referencePaths?.[std.id], std.id).toBeDefined()
    }
  })

  it('leaves a module that declares no referencePaths unfiltered', () => {
    // The scoping must be inert for the other 64 modules.
    expect(MANIFEST_BY_ID['quantum-threats']?.referencePaths).toBeUndefined()
    renderTab('quantum-threats')
    const cited = MODULE_CITED_STANDARDS['quantum-threats'] ?? []
    expect(cited.length).toBeGreaterThan(0)
    for (const std of cited) {
      expect(screen.getAllByRole('link', { name: std.title }).length).toBeGreaterThan(0)
    }
  })
})

describe('ModuleReferencesTab — official document links', () => {
  it('renders a new-tab official document link using the shared Library wording for references with a public URL', () => {
    const moduleId = 'quantum-threats'
    const cited = MODULE_CITED_STANDARDS[moduleId] ?? []
    const withSource = cited
      .map((std) => {
        const libItem = findLibraryItemByRef(std.id)
        const colRef = libItem ? undefined : findCollectionReference(std.id)
        const source = libItem
          ? resolveLibrarySourceAction(libItem)
          : colRef
            ? resolveLibrarySourceAction({ downloadUrl: colRef.url })
            : undefined
        return source?.href ? { std, source } : null
      })
      .find((entry): entry is NonNullable<typeof entry> => entry !== null)
    expect(withSource).toBeDefined()

    renderTab(moduleId)
    const openLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('[data-slot="open-source"]')
    )
    const matching = openLinks.find((a) => a.getAttribute('href') === withSource!.source.href)
    expect(matching).toBeDefined()
    expect(matching).toHaveAttribute('target', '_blank')
    expect(matching).toHaveAttribute('rel', 'noopener noreferrer')
    expect(matching).toHaveTextContent(withSource!.source.label)
    // OpenSourceLink is rendered as a sibling in RelatedPanel, never nested inside another anchor.
    for (const link of openLinks) {
      expect(link.parentElement?.closest('a')).toBeNull()
    }
    // Each further-reading row links its title internally to the Hub and exposes at most one
    // external link per official URL (no duplicate links for keyboard/screen-reader users).
    const rows = Array.from(document.querySelectorAll<HTMLLIElement>('[data-related-tab] > li'))
    for (const row of rows) {
      const openLink = row.querySelector<HTMLAnchorElement>('[data-slot="open-source"]')
      if (!openLink) continue
      const sameHrefLinks = Array.from(row.querySelectorAll<HTMLAnchorElement>('a')).filter(
        (a) => a.getAttribute('href') === openLink.getAttribute('href')
      )
      expect(sameHrefLinks).toHaveLength(1)
    }
  })
})
