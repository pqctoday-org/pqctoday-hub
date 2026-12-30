// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '@/embed/EmbedProvider'
import { useModuleStore } from '@/store/useModuleStore'
import { TelecomPqcModule } from './index'
import manifest from './manifest'
import { content } from './content'
import { READING_SECTIONS } from './data/readingSections'
import { EXTERNAL_SOURCES, SOURCE_CLAIMS } from './data/sourceClaims'
import { PLANNER_OPTIONS, ROAMING_PARTNERS } from './data/roamingPartners'
import { TEST_FIGURES, TEST_STATEMENTS } from './data/testResult'
import { BOARD_SYSTEMS, CRITERIA } from './data/priorityBoard'
import { CHECKLIST_ITEMS } from './data/vendorChecklist'
import { TELECOM_EXERCISES } from './data/exercises'
import { lessonQaFor } from '@/data/lessonQa'
import { findLibraryItemByRef } from '@/data/libraryData'
import { exposureLabel, RoamingPartnerPlanner } from './workshop/RoamingPartnerPlanner'
import { ReadTestResult } from './workshop/ReadTestResult'
import { PriorityBoard } from './workshop/PriorityBoard'
import { openItems, VendorEvidenceChecklist } from './workshop/VendorEvidenceChecklist'

const claimIds = new Set(SOURCE_CLAIMS.map((c) => c.id))

describe('Telecom lesson: text and sources', () => {
  it('the reading sections are the manifest sections, in order', () => {
    expect(READING_SECTIONS.map((s) => ({ id: s.id, label: s.title }))).toEqual(
      manifest.learnSections?.map(({ id, label }) => ({ id, label }))
    )
  })

  it('every sentence and every activity item rests on a known claim', () => {
    const used = [
      ...READING_SECTIONS.flatMap((s) => s.blocks.flatMap((b) => b.sentences)),
      ...ROAMING_PARTNERS,
      ...TEST_FIGURES,
      ...TEST_STATEMENTS,
      ...CRITERIA,
      ...BOARD_SYSTEMS,
      ...CHECKLIST_ITEMS,
      ...TELECOM_EXERCISES,
    ]
    expect(used.filter((x) => x.claims.length === 0)).toEqual([])
    expect(used.flatMap((x) => x.claims).filter((id) => !claimIds.has(id))).toEqual([])
  })

  it('every claim has a cited Library record or a linked publisher source', () => {
    const cited = new Set(content.standards.map((s) => s.id))
    expect(
      SOURCE_CLAIMS.filter((c) => c.sources.length === 0 && !c.external).map((c) => c.id)
    ).toEqual([])
    expect(SOURCE_CLAIMS.flatMap((c) => c.sources).filter((s) => !cited.has(s))).toEqual([])
    for (const source of Object.values(EXTERNAL_SOURCES)) expect(source.url).toMatch(/^https:/)
  })

  it('leaves subscriber identity, authentication and SIM keys to the 5G lesson', () => {
    const text = JSON.stringify([
      READING_SECTIONS,
      ROAMING_PARTNERS,
      TEST_STATEMENTS,
      lessonQaFor('telecom-pqc'),
      BOARD_SYSTEMS,
      CHECKLIST_ITEMS,
      TELECOM_EXERCISES,
    ])
    expect(text).not.toMatch(/\b(SUCI|SUPI|SIDF|MILENAGE|TUAK|OPc|5G-AKA)\b/)
  })
})

describe('Telecom activities', () => {
  beforeEach(() => {
    useModuleStore.getState().resetProgress()
    // The lesson page starts the module when it opens; the activities alone do not.
    useModuleStore.getState().resetModuleProgress('telecom-pqc')
  })

  it('partner answers exist, and a refused session or a fallback is never called safe', () => {
    for (const p of ROAMING_PARTNERS) {
      for (const q of ['mode', 'data', 'protection'] as const)
        expect(PLANNER_OPTIONS[q].map((o) => o.id)).toContain(p.answers[q])
      expect(p.results.classical.exposed).toBe('yes')
      expect(p.results.prefer.exposed).not.toBe('no')
      expect(['partly', 'depends']).toContain(p.results.tunnel.exposed)
      if (p.results.require.connects === 'no')
        expect(exposureLabel(p.results.require)).toBe('No new traffic to record')
    }
  })

  it('the planner shows a result only after the three questions are answered', () => {
    render(<RoamingPartnerPlanner />)
    const finish = screen.getByRole('button', { name: /Mark step complete/ })
    expect(finish).toBeDisabled()
    for (const p of ROAMING_PARTNERS) {
      fireEvent.click(screen.getByRole('radio', { name: new RegExp(`^${p.name}`) }))
      expect(screen.queryByRole('radio', { name: 'Require quantum-safe' })).toBeNull()
      const check = screen.getByRole('button', { name: 'Check my answers' })
      expect(check).toBeDisabled()
      for (const q of ['mode', 'data', 'protection'] as const) {
        const label = PLANNER_OPTIONS[q].find((o) => o.id === p.answers[q])!.label
        fireEvent.click(screen.getByRole('radio', { name: label }))
      }
      fireEvent.click(check)
      expect(screen.getAllByText('Correct.')).toHaveLength(3)
      fireEvent.click(screen.getByRole('radio', { name: 'Require quantum-safe' }))
      expect(screen.getByText(p.results.require.text)).toBeInTheDocument()
    }
    expect(finish).toBeEnabled()
    fireEvent.click(finish)
    expect(screen.getByText(/Step 1 is marked complete/)).toBeInTheDocument()
    expect(useModuleStore.getState().modules['telecom-pqc']?.completedSteps).toContain(
      'roaming-partner-planner'
    )
  })

  it('the test result activity explains a wrong answer and then lists what to test', () => {
    render(<ReadTestResult />)
    const first = screen.getByRole('radiogroup', { name: 'Judge statement 1' })
    fireEvent.click(within(first).getByRole('radio', { name: 'The figures show it' }))
    expect(screen.getByText(/Better answer: They do not show it\./)).toBeInTheDocument()
    for (let i = 2; i <= TEST_STATEMENTS.length; i++)
      fireEvent.click(
        within(screen.getByRole('radiogroup', { name: `Judge statement ${i}` })).getByRole(
          'radio',
          { name: 'Needs your own test' }
        )
      )
    expect(screen.getByText(/What to test before rollout/)).toBeInTheDocument()
  })

  it('the priority board gives feedback for each choice and never one right answer', () => {
    render(<PriorityBoard />)
    for (const s of BOARD_SYSTEMS) {
      const group = screen.getByRole('radiogroup', { name: `Where to place: ${s.name}` })
      fireEvent.click(within(group).getByRole('radio', { name: 'Start now' }))
      expect(screen.getByText(s.feedback.now)).toBeInTheDocument()
    }
    expect(document.body.textContent).not.toMatch(/\b(Correct|Wrong)\b/)
    expect(screen.getByRole('button', { name: /Mark step complete/ })).toBeEnabled()
  })

  it('a vendor claim without evidence stays open', () => {
    expect(openItems(new Map())).toBe(CHECKLIST_ITEMS.length)
    expect(openItems(new Map(CHECKLIST_ITEMS.map((i) => [i.id, 'claim-only' as const])))).toBe(
      CHECKLIST_ITEMS.length
    )
    render(<VendorEvidenceChecklist />)
    fireEvent.click(screen.getAllByRole('radio', { name: 'Evidence received' })[0])
    expect(screen.getByText('7 of 8 questions are still open.')).toBeInTheDocument()
  })
})

describe('Telecom lesson: questions and answers', () => {
  const questions = lessonQaFor('telecom-pqc')
  it('every question points to a section of this lesson and appears once', () => {
    const sections = new Set(manifest.learnSections?.map((s) => s.id))
    expect(questions.length).toBeGreaterThan(20)
    expect(questions.filter((q) => !sections.has(q.sectionId)).map((q) => q.id)).toEqual([])
    expect(new Set(questions.map((q) => q.question)).size).toBe(questions.length)
    expect(new Set(questions.map((q) => q.sectionId)).size).toBe(sections.size)
  })

  // Fails until the Library holds the publisher documents that EXTERNAL_SOURCES links today.
  it('every answer names a Library source that exists', () => {
    expect(
      questions
        .filter((q) => !q.libraryRefs.length || q.libraryRefs.some((r) => !findLibraryItemByRef(r)))
        .map((q) => q.id)
    ).toEqual([])
  })
})

describe('Telecom lesson page', () => {
  it('renders the eight sections and the tabs', () => {
    window.history.replaceState(null, '', '/?tab=learn')
    render(
      <EmbedProvider>
        <MemoryRouter initialEntries={['/learn/telecom-pqc']}>
          <TelecomPqcModule />
        </MemoryRouter>
      </EmbedProvider>
    )
    for (const s of READING_SECTIONS)
      expect(
        screen.getByRole('heading', { level: 2, name: new RegExp(s.title) })
      ).toBeInTheDocument()
    for (const name of ['Learn', 'Workshop', 'Exercises', 'Q&A'])
      expect(screen.getByRole('tab', { name })).toBeInTheDocument()
  })
})
