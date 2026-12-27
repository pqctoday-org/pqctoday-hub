// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LearnStepper } from '../LearnStepper'
import { SectionQuestions } from './SectionQuestions'
import { SectionQuestionsContext } from './sectionQuestionsContext'

const QUESTIONS = [
  { section: 'one', id: 'a', question: 'What is one?', answer: ['One is a number.'] },
  { section: 'two', id: 'b', question: 'What is two?', answer: ['Two follows one.'] },
]

describe('questions a lesson hands to its shared section renderers', () => {
  it('shows each question once, at the end of its own section', () => {
    render(
      <MemoryRouter>
        <SectionQuestionsContext.Provider value={QUESTIONS}>
          <LearnStepper
            steps={[
              // a renderer inside the step that would show its own questions too
              { id: 'one', label: 'One', content: <SectionQuestions section="one" /> },
              { id: 'two', label: 'Two', content: <p>Text</p> },
            ]}
          />
        </SectionQuestionsContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getAllByText('What is one?')).toHaveLength(1)
    expect(screen.getByText('What is two?').closest('[data-section-id]')).toHaveAttribute(
      'data-section-id',
      'two'
    )
  })

  it('shows nothing for a lesson without questions', () => {
    const { container } = render(<SectionQuestions section="one" />)
    expect(container).toBeEmptyDOMElement()
  })
})
