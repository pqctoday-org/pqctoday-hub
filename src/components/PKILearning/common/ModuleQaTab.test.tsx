// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { MANIFEST_BY_ID } from '../manifest/registry'
import { lessonQa, lessonQaAnchor, lessonQaFor } from '@/data/lessonQa'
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

describe('the Q&A tab', () => {
  it('lists the questions closed, and opens one to its answer and its section', () => {
    const opened = show()
    const qa = lessonQaFor('vpn-pqc')[0]
    const row = screen.getByRole('button', { name: qa.question })
    expect(row).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(screen.getAllByRole('link', { name: /Read the section/ })[0])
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
