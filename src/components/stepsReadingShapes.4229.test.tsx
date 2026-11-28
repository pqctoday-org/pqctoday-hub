// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The step and reading pages sit on their shapes (owner decisions 114 to 116): each page is one
 * `data-page-shape` root and its first-screen slots hold only the grammar part named for them
 * (`checkFirstScreen` returns nothing). Assess and the quiz setup use the step shape. Migrate uses a list
 * with a labelled tab panel. Lessons, About, Terms, Editorial independence and FAQ use the reading shape.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import '@testing-library/jest-dom'
import { checkFirstScreen, type PageShape } from '@/components/grammar'
import { AssessViewRedesign } from '@/components/Assess/redesign/AssessViewRedesign'
import { QuizModule } from '@/components/PKILearning/modules/Quiz'
import { MigrationWorkbench } from '@/components/Migrate/Workbench/MigrationWorkbench'
import { TermsView } from '@/components/Terms/TermsView'
import { EditorialIndependenceView } from '@/components/Editorial/EditorialIndependenceView'
import { FAQPage } from '@/components/FAQ/FAQPage'
import { AboutView } from '@/components/About/AboutView'
import { ModuleShell } from '@/components/PKILearning/common/ModuleShell'
import { EmbedProvider } from '@/embed/EmbedProvider'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import type { ResolvedModuleManifest } from '@/components/PKILearning/manifest/types'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))
vi.mock('@/hooks/useRevisions', () => ({
  useRevisions: () => ({ revisions: [], isLoading: false, error: null }),
  byRecord: () => [],
}))

const lesson: ResolvedModuleManifest = {
  id: 'hsm-pqc',
  title: 'Test Module',
  description: 'Catalog description',
  duration: '10 min',
  frameworkPhase: 'p0',
}

function shapeOf(ui: React.ReactNode, path: string, shape: PageShape) {
  render(
    <EmbedProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="*" element={ui} />
        </Routes>
      </MemoryRouter>
    </EmbedProvider>
  )
  const root = document.querySelector(`[data-page-shape="${shape}"]`)
  expect(root, `a ${shape} page`).not.toBeNull()
  return root as Element
}

beforeEach(() => {
  useMigrateSelectionStore.setState({ plan: ['tls'], choice: {}, tab: 'plan' })
})

describe('step pages are on the step shape', () => {
  it('Assess', () => {
    const root = shapeOf(<AssessViewRedesign />, '/assess', 'step')
    expect(checkFirstScreen(root, 'step')).toEqual([])
    // header, notice band, the track tabs, then the one step
    expect(root.querySelector('[data-shape-slot="tabs"]')).not.toBeNull()
  })
  it('Quiz setup', () => {
    const root = shapeOf(<QuizModule />, '/learn/quiz', 'step')
    expect(checkFirstScreen(root, 'step')).toEqual([])
  })
})

it('keeps Migrate Plan & sequence in its labelled list tab panel', () => {
  const root = shapeOf(<MigrationWorkbench />, '/migrate?tab=plan-sequence', 'list')
  expect(checkFirstScreen(root, 'list')).toEqual([])
  const tab = root.querySelector('[role="tab"][aria-selected="true"]')
  const panel = root.querySelector('[role="tabpanel"]')
  expect(tab).toHaveTextContent(/Plan/)
  expect(panel).toHaveAttribute('aria-labelledby', tab?.id)
  expect(tab).toHaveAttribute('aria-controls', panel?.id)
})

describe('reading pages are on the reading shape', () => {
  it('Terms', () => {
    expect(checkFirstScreen(shapeOf(<TermsView />, '/terms', 'reading'), 'reading')).toEqual([])
  })
  it('Editorial independence', () => {
    expect(
      checkFirstScreen(shapeOf(<EditorialIndependenceView />, '/editorial', 'reading'), 'reading')
    ).toEqual([])
  })
  it('FAQ', () => {
    expect(checkFirstScreen(shapeOf(<FAQPage />, '/faq', 'reading'), 'reading')).toEqual([])
  })
  it('About', () => {
    expect(checkFirstScreen(shapeOf(<AboutView />, '/about', 'reading'), 'reading')).toEqual([])
  })
  it('a lesson', () => {
    const root = shapeOf(
      <ModuleShell manifest={lesson} learn={<div>LEARN BODY</div>} />,
      '/learn/hsm-pqc',
      'reading'
    )
    expect(checkFirstScreen(root, 'reading')).toEqual([])
    // the About this lesson section is the first closed section after the text
    expect(root.querySelector('[data-closed-section="about-this-lesson"]')).not.toBeNull()
  })
})
