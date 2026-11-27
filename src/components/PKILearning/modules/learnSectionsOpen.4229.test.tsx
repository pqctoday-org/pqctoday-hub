// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Lessons open with every section expanded, like all the other lessons (owner decision 124).
 * Covers the four certification lessons (shared intro) and PQC Algorithms, which used to open only
 * the first section. A closed section has no text (Find in page misses it) and no "Mark section as
 * read" tick, so both checks below count what is on the page without opening anything.
 */
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../embed/EmbedProvider'
import { LearnModuleContext } from '../common/useLearnPath'
import { CertIntroduction } from './CryptoProductCertification/components/CertIntroduction'
import { SECTION_COMPONENTS as FUNDAMENTALS_SECTIONS } from './CryptoProductCertification/components/sectionRegistry'
import { SECTION_COMPONENTS as FIPS_SECTIONS } from './Fips1403Certification/components/sectionRegistry'
import { SECTION_COMPONENTS as CC_SECTIONS } from './CcEuccCertification/components/sectionRegistry'
import { SECTION_COMPONENTS as PCI_SECTIONS } from './PciCertification/components/sectionRegistry'
import fundamentals from './CryptoProductCertification/manifest'
import fips from './Fips1403Certification/manifest'
import cc from './CcEuccCertification/manifest'
import pci from './PciCertification/manifest'
import algorithmsRaw from './PQCAlgorithms/manifest'
import { PQCAlgorithmsIntroduction } from './PQCAlgorithms/components/PQCAlgorithmsIntroduction'
import { resolveManifest } from '@/components/PKILearning/manifest/resolve'
import { requiredLearnSectionIdsFor } from '../manifest/learnPathScope'

const withShell = (moduleId: string, ui: React.ReactElement) =>
  render(
    <EmbedProvider>
      <MemoryRouter initialEntries={[`/learn/${moduleId}`]}>
        <LearnModuleContext.Provider value={moduleId}>{ui}</LearnModuleContext.Provider>
      </MemoryRouter>
    </EmbedProvider>
  )

/** The section headers are the buttons that carry aria-expanded and are named by a section. */
const expectEveryTickAndSectionOpen = (moduleId: string, sectionIds: string[]) => {
  const toggles = screen
    .getAllByRole('button')
    .filter((b) => b.hasAttribute('aria-expanded') && b.querySelector('h2'))
  expect(toggles.length).toBe(sectionIds.length)
  for (const t of toggles) expect(t).toHaveAttribute('aria-expanded', 'true')
  const required = requiredLearnSectionIdsFor(moduleId, undefined)
  const ticks = screen.queryAllByTestId('section-read-control')
  expect(ticks.length).toBe(sectionIds.filter((id) => required.includes(id)).length)
  expect(ticks.length).toBeGreaterThan(0)
}

const CERT_LESSONS = [
  ['crypto-product-certification', fundamentals, FUNDAMENTALS_SECTIONS],
  ['fips-140-3-certification', fips, FIPS_SECTIONS],
  ['cc-eucc-certification', cc, CC_SECTIONS],
  ['pci-certification', pci, PCI_SECTIONS],
] as const

describe('lessons open every section', () => {
  it.each(CERT_LESSONS)('%s: all sections expanded, each with its read tick', (id, m, sections) => {
    withShell(
      id,
      <CertIntroduction manifest={m} sections={sections} onNavigateToWorkshop={() => {}} />
    )
    const ids = (m.learnSections ?? []).map((s) => s.id).filter((s) => sections.has(s))
    expectEveryTickAndSectionOpen(id, ids)
  })

  it('pqc-algorithms: all sections expanded, each with its read tick', () => {
    const m = resolveManifest(algorithmsRaw)
    withShell('pqc-algorithms', <PQCAlgorithmsIntroduction onNavigateToWorkshop={() => {}} />)
    expectEveryTickAndSectionOpen(
      'pqc-algorithms',
      (m.learnSections ?? []).map((s) => s.id)
    )
  })
})
