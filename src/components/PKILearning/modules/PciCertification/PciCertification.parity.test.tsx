// SPDX-License-Identifier: AGPL-3.0-only
// OWNER: Scaffold
/**
 * Render parity + scaffold contract (build spec §4) for PCI Certification. Four authors fill owner files in parallel;
 * these assertions keep their parts wired to the fixed manifest ids.
 */
import { moduleHasReferences } from '../../common/ModuleReferencesTab'
import { moduleToolItems } from '../../common/ModuleMigrateTab'
import { afterEach, describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { STEP_EXERCISES } from '@/data/stepExercises'
import { useModuleStore } from '@/store/useModuleStore'
import { PciCertificationModule } from './index'
import { STEP_COMPONENTS } from './workshop/stepRegistry'
import rawManifest from './manifest'
import rawFundamentalsManifest from '../CryptoProductCertification/manifest'
import rawFips140Manifest from '../Fips1403Certification/manifest'
import { NOT_LAB_REVIEWED } from '@/components/PKILearning/common/moduleReviewStatus'
import { PRACTITIONER_DISCLAIMER } from '@/components/PKILearning/modules/CryptoProductCertification/components/sectionRegistry'
import { SECTION_COMPONENTS } from './components/sectionRegistry'
import { ALL_EXERCISES } from './data/allExercises'
import * as PciSections from './components/sections/PciSections'
import * as pciData from './data/pciData'
import { resolveManifest } from '@/components/PKILearning/manifest/resolve'

const manifest = resolveManifest(rawManifest)
const fundamentalsManifest = resolveManifest(rawFundamentalsManifest)
const fips140Manifest = resolveManifest(rawFips140Manifest)

const pascal = (id: string) =>
  id
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('')

const sectionIds = (manifest.learnSections ?? []).map((s) => s.id)
const stepIds = (manifest.workshopSteps ?? []).map((s) => s.id)
const pathIds = (manifest.learnPaths ?? []).map((p) => p.id)

const renderModule = (search = '') => {
  const view = render(
    <EmbedProvider>
      <MemoryRouter initialEntries={[`/learn/pci-certification${search}`]}>
        <PciCertificationModule />
      </MemoryRouter>
    </EmbedProvider>
  )
  fireEvent.click(screen.getByRole('tab', { name: 'Learn' }))
  return view
}

describe('PciCertification render parity', () => {
  afterEach(() => useModuleStore.getState().setActiveLearnPath(manifest.id, ''))

  it('renders the gradient header, the in-page description, and all six tabs', () => {
    renderModule()
    expect(screen.getByRole('heading', { name: 'PCI Certification' })).toBeInTheDocument()
    expect(document.querySelector('[data-page-part="decision"]')).toHaveTextContent(/\w{4}/)
    for (const name of [
      'Learn',
      'Visual',
      'Workshop',
      'Exercises',
      ...(moduleHasReferences('pci-certification', undefined) ? ['References'] : []),
      ...(moduleToolItems('pci-certification').length > 0 ? ['Tools & Products'] : []),
    ]) {
      expect(screen.getByRole('tab', { name })).toBeInTheDocument()
    }
  })

  it('points to the other lessons by their titles, not by internal lesson codes', () => {
    renderModule()
    const takeaway = screen.getByText(/PCI PTS HSM approval is about one device model/)
    expect(takeaway).toHaveTextContent(
      `Start with ${fundamentalsManifest.title} for what every scheme shares; FIPS 140-3 is covered in ${fips140Manifest.title}.`
    )
    expect(takeaway).not.toHaveTextContent(/LM-\d/)
  })

  it('shows the practitioner-orientation disclaimer exactly once, at the top of the Learn tab', () => {
    renderModule()
    const notes = screen.getAllByTestId('cert-practitioner-disclaimer')
    expect(notes).toHaveLength(1)
    expect(notes[0]).toHaveTextContent(PRACTITIONER_DISCLAIMER)
    expect(notes[0].parentElement?.firstElementChild).toBe(notes[0])
    // Preserve the historical owner review while qualifying later content changes.
    // The notice must not present the earlier review as approval of the changed content.
    expect(notes[0]).toHaveTextContent('Owner review recorded on 1 November 2026.')
    expect(notes[0]).toHaveTextContent(
      'Content updated 24 December 2026 since that review; these changes are not covered by that recorded review.'
    )
    expect(notes[0]).not.toHaveTextContent('Reviewed and signed off by the PQC Today owner')
    expect(notes[0]).toHaveTextContent(NOT_LAB_REVIEWED)
  })

  it('renders only its own scheme’s sections (the other scheme moved to its own module)', () => {
    renderModule()
    const heading = (name: string) => screen.queryByRole('heading', { level: 2, name })
    expect(heading('PTS HSM device approval')).toBeInTheDocument()
    expect(heading('FIPS 140-3 and the CMVP')).not.toBeInTheDocument()
  })

  it('ships no draft placeholder — every owner file has real content', () => {
    renderModule()
    expect(screen.queryByTestId('draft-pending')).not.toBeInTheDocument()
    expect(screen.queryByText(/content pending/i)).not.toBeInTheDocument()
  })
})

describe('PciCertification scaffold contract (build spec §4)', () => {
  it('every Learn section id has exactly one owner component, and nothing else does', () => {
    expect([...SECTION_COMPONENTS.keys()].sort()).toEqual([...sectionIds].sort())
  })

  it('section files export one component per section id, named in PascalCase from the id', () => {
    const exported = new Map<string, unknown>([PciSections].flatMap((m) => Object.entries(m)))
    for (const id of sectionIds) {
      expect(exported.has(pascal(id)), `${id} → ${pascal(id)}`).toBe(true)
      expect(SECTION_COMPONENTS.get(id)?.Component, id).toBe(exported.get(pascal(id)))
    }
  })

  it('every workshop step id has a component, and nothing else does', () => {
    expect([...STEP_COMPONENTS.keys()].sort()).toEqual([...stepIds].sort())
  })

  it('every learn path lists only real sections, and path-tagged steps name real paths', () => {
    for (const p of manifest.learnPaths ?? []) {
      expect(
        p.sections.filter((s) => !sectionIds.includes(s)),
        p.id
      ).toEqual([])
      expect(sectionIds, p.id).toContain(p.entrySection)
    }
    for (const s of manifest.workshopSteps ?? []) {
      expect(
        (s.paths ?? []).filter((p) => !pathIds.includes(p)),
        s.id
      ).toEqual([])
    }
  })

  it('exercises have unique ids, open a real step, and are tagged only with real paths', () => {
    const ids = ALL_EXERCISES.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const e of ALL_EXERCISES) {
      expect(stepIds, e.id).toContain(e.stepId)
      expect(
        (e.paths ?? []).filter((p) => !pathIds.includes(p)),
        e.id
      ).toEqual([])
    }
  })

  it('owner stepExercises are keyed to this module’s steps and match src/data/stepExercises.ts', () => {
    const owned = {
      ...pciData.stepExercises,
    }
    const shared = new Map(Object.entries(STEP_EXERCISES))
    for (const [key, exercise] of Object.entries(owned)) {
      const [moduleId, stepId] = key.split('/')
      expect(moduleId, key).toBe(manifest.id)
      expect(stepIds, key).toContain(stepId)
      expect(shared.get(key), `${key} must also be appended to stepExercises.ts`).toEqual(exercise)
    }
  })
})
