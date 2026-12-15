// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Learn sections fold in the shared LearnReader: only the first section starts open, closed
 * sections stay in the DOM with `hidden="until-found"` so Find in page and read controls remain
 * reachable, and "Open all" expands every section.
 */
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../embed/EmbedProvider'
import { LearnReader } from '../common/LearnReader'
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
        <LearnModuleContext.Provider value={moduleId}>
          <LearnReader moduleId={moduleId}>{ui}</LearnReader>
        </LearnModuleContext.Provider>
      </MemoryRouter>
    </EmbedProvider>
  )

/** Checks that sections fold with only the first open, Open all expands all, and every read tick is present. */
const expectFoldedFirstOpenWithTicks = (moduleId: string, sectionIds: string[]) => {
  const toggles = screen
    .getAllByRole('button')
    .filter((b) => b.hasAttribute('aria-expanded') && (b.closest('h2') || b.querySelector('h2')))
  expect(toggles.length).toBe(sectionIds.length)
  expect(toggles[0]).toHaveAttribute('aria-expanded', 'true')
  for (const t of toggles.slice(1)) expect(t).toHaveAttribute('aria-expanded', 'false')

  fireEvent.click(screen.getByRole('button', { name: 'Open all' }))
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

describe('lessons fold sections with first open', () => {
  it.each(CERT_LESSONS)(
    '%s: first section open, rest folded, Open all shows every tick',
    (id, m, sections) => {
      withShell(
        id,
        <CertIntroduction manifest={m} sections={sections} onNavigateToWorkshop={() => {}} />
      )
      const ids = (m.learnSections ?? []).map((s) => s.id).filter((s) => sections.has(s))
      expectFoldedFirstOpenWithTicks(id, ids)
    }
  )

  it('pqc-algorithms: first section open, rest folded, Open all shows every tick', () => {
    const m = resolveManifest(algorithmsRaw)
    withShell('pqc-algorithms', <PQCAlgorithmsIntroduction onNavigateToWorkshop={() => {}} />)
    expectFoldedFirstOpenWithTicks(
      'pqc-algorithms',
      (m.learnSections ?? []).map((s) => s.id)
    )
  })
})
