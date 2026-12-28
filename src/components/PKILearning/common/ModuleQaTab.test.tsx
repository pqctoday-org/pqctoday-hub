// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync, readdirSync } from 'node:fs'
import Papa from 'papaparse'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { MANIFEST_BY_ID } from '../manifest/registry'
import { QA_INTENTS, lessonQa, lessonQaAnchor, lessonQaFor } from '@/data/lessonQa'
import { findLibraryItemByRef } from '@/data/libraryData'
import { ModuleQaTab } from './ModuleQaTab'

const show = (onOpenSection = vi.fn()) => {
  render(
    <MemoryRouter>
      <ModuleQaTab moduleId="vpn-pqc" onOpenSection={onOpenSection} />
    </MemoryRouter>
  )
  return onOpenSection
}
afterEach(() => window.history.replaceState(null, '', '/'))

describe('the questions file', () => {
  it('has rows for every lesson that names the tab, and only for those', () => {
    const named = Object.values(MANIFEST_BY_ID)
      .filter((m) => m.tabs?.some((t) => t.value === 'qa'))
      .map((m) => m.id)
    expect([...new Set(lessonQa.map((q) => q.moduleId))].sort()).toEqual(named.sort())
  })

  it('points every question at a real section and real Library records, and asks each once', () => {
    for (const q of lessonQa) {
      const sections = MANIFEST_BY_ID[q.sectionModuleId]?.learnSections?.map((s) => s.id)
      expect(sections, q.id).toContain(q.sectionId)
      for (const ref of q.libraryRefs)
        expect(findLibraryItemByRef(ref), `${q.id} ${ref}`).toBeTruthy()
      expect(q.question, q.id).toMatch(/\?$/)
      expect(q.answer.length, q.id).toBeGreaterThan(20)
    }
    expect(new Set(lessonQa.map((q) => q.id)).size).toBe(lessonQa.length)
    expect(new Set(lessonQa.map((q) => q.question.toLowerCase())).size).toBe(lessonQa.length)
  })
})

describe('the groups of the questions', () => {
  it('names one of the six groups in every row of the newest file', () => {
    const files = readdirSync('src/data').filter((f) => /^lesson_qa_\d{8}(_r\d+)?\.csv$/.test(f))
    const key = (f: string) => {
      const [, m, d, y, r] = /_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?/.exec(f)!
      return Number(`${y}${m}${d}`) * 1000 + Number(r ?? 0)
    }
    const newest = files.sort((a, b) => key(a) - key(b)).at(-1)!
    const rows = Papa.parse<Record<string, string>>(readFileSync(`src/data/${newest}`, 'utf8'), {
      header: true,
      skipEmptyLines: true,
    }).data
    const known = new Set<string>(QA_INTENTS.map((i) => i.id))
    expect(rows.filter((r) => !known.has(r.intent)).map((r) => r.qa_id)).toEqual([])
  })
})

describe('the Q&A tab', () => {
  it('shows every question once, under the heading of its group, in the fixed order', () => {
    show()
    const all = lessonQaFor('vpn-pqc')
    const groups = QA_INTENTS.map((g) => ({
      ...g,
      questions: all.filter((q) => q.intent === g.id).map((q) => q.question),
    })).filter((g) => g.questions.length > 0)
    expect(groups.length).toBeGreaterThan(2)
    const headings = screen.getAllByRole('heading', { level: 2 })
    expect(headings).toHaveLength(groups.length)
    groups.forEach((g, i) => {
      const n = g.questions.length
      expect(headings[i]).toHaveTextContent(g.label)
      expect(headings[i]).toHaveTextContent(`${n} ${n === 1 ? 'question' : 'questions'}`)
      const panel = document.getElementById(`qa-group-${g.id}-panel`)!
      expect(
        within(panel)
          .getAllByRole('button')
          .map((b) => b.textContent)
      ).toEqual(g.questions)
    })
  })

  it('shows every group open, and folds and opens one without touching the others', () => {
    show()
    const rows = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => within(h).getByRole('button'))
    const states = () => rows.map((r) => r.getAttribute('aria-expanded'))
    expect(new Set(states())).toEqual(new Set(['true']))
    const question = lessonQaFor('vpn-pqc').find((q) => q.intent === 'understand')!.question
    expect(screen.getByRole('button', { name: question })).toBeVisible()
    fireEvent.click(rows[0])
    expect(states()).toEqual(rows.map((_, i) => String(i !== 0)))
    expect(screen.queryByRole('button', { name: question })).toBeNull()
    fireEvent.click(rows[0])
    expect(screen.getByRole('button', { name: question })).toBeVisible()
  })

  it('lists the questions closed, and opens one to its answer and its section', () => {
    const opened = show()
    const qa = lessonQaFor('vpn-pqc')[0]
    const link = () => screen.getByRole('link', { name: /Read the section/ })
    const row = screen.getByRole('button', { name: qa.question })
    expect(row).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(link())
    expect(opened).toHaveBeenCalledTimes(1)
  })

  it('opens the question an address names', () => {
    const qa = lessonQaFor('vpn-pqc')[1]
    window.history.replaceState(null, '', `/#${lessonQaAnchor(qa.id)}`)
    show()
    expect(screen.getByRole('button', { name: qa.question })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
  })
})
